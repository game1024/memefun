import { useEffect, useRef, useState } from 'react';
import type {
  ClipboardEvent as ReactClipboardEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  Ref,
} from 'react';
import { Button, Popconfirm } from 'antd';
import { UndoOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';

import {
  applyStyleToRange,
  getRunStyleAtOffset,
  normalizeRichText,
  sliceRichText,
  trimRichTextEndNewlines,
} from '../richText';
import type { MemeRunStyle } from '../richText';
import { getRunCssStyle } from '../runStyle';
import { getMemeTextStyle } from '../textStyle';
import type {
  MemePositionValues,
  MemeRichText,
  MemeTemplate,
  MemeTextField,
  MemeTextRun,
  MemeTextValues,
} from '../types';

import '../styles.css';

const FONT_OPTIONS: { label: string; value: string }[] = [
  { label: '默认', value: '' },
  { label: '雅黑', value: '"Microsoft YaHei", "PingFang SC", sans-serif' },
  { label: '黑体', value: 'SimHei, "Heiti SC", sans-serif' },
  { label: '楷体', value: 'KaiTi, "Kaiti SC", serif' },
  { label: '宋体', value: 'SimSun, "Songti SC", serif' },
  { label: '仿宋', value: 'FangSong, STFangsong, serif' },
  { label: '幼圆', value: 'YouYuan, "Microsoft YaHei", sans-serif' },
  { label: '隶书', value: 'LiSu, "Microsoft YaHei", serif' },
  { label: '行楷', value: 'STXingkai, KaiTi, cursive' },
  { label: 'Impact', value: 'Impact, "Arial Black", sans-serif' },
];

const MIN_FONT_SIZE = 0.5;
const MAX_FONT_SIZE = 3;
const FONT_SIZE_STEP = 0.1;

interface ActiveStyle {
  font: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
}

const DEFAULT_ACTIVE_STYLE: ActiveStyle = {
  font: '',
  fontSize: 1,
  bold: true,
  italic: false,
  underline: false,
  strike: false,
};

interface MemePreviewProps {
  template: MemeTemplate;
  values: MemeTextValues;
  positions: MemePositionValues;
  /** Commit edited rich text for a field. */
  onChangeText: (fieldId: string, runs: MemeRichText) => void;
  /** Called while dragging a text region, with its new center position in percent. */
  onMoveField: (fieldId: string, x: number, y: number) => void;
  /** Reset the current template to its default text, styles and positions. */
  onReset: () => void;
  isDefault: boolean;
  ref?: Ref<HTMLDivElement>;
}

interface DragState {
  fieldId: string;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  moved: boolean;
}

function renderRuns(runs: MemeRichText): ReactNode {
  return runs.map((run, index) => {
    const style = getRunCssStyle(run);
    return style ? (
      <span key={index} style={style}>
        {run.text}
      </span>
    ) : (
      <span key={index}>{run.text}</span>
    );
  });
}

function buildEditorFragment(runs: MemeRichText): DocumentFragment {
  const fragment = document.createDocumentFragment();
  for (const run of runs) {
    if (!run.text) continue;
    const style = getRunCssStyle(run);
    if (!style) {
      fragment.appendChild(document.createTextNode(run.text));
      continue;
    }
    const span = document.createElement('span');
    if (run.font) span.dataset.font = run.font;
    if (typeof run.fontSize === 'number' && run.fontSize !== 1) {
      span.dataset.fontSize = String(run.fontSize);
    }
    if (typeof run.bold === 'boolean') span.dataset.bold = run.bold ? '1' : '0';
    if (run.italic) span.dataset.italic = '1';
    if (run.underline) span.dataset.underline = '1';
    if (run.strike) span.dataset.strike = '1';
    Object.assign(span.style, style);
    span.textContent = run.text;
    fragment.appendChild(span);
  }
  return fragment;
}

function getSelectionOffsets(
  root: HTMLElement,
  range: Range,
): { start: number; end: number } | null {
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) {
    return null;
  }
  const measure = document.createRange();
  measure.selectNodeContents(root);
  measure.setEnd(range.startContainer, range.startOffset);
  const start = measure.toString().length;
  measure.setEnd(range.endContainer, range.endOffset);
  const end = measure.toString().length;
  return { start, end };
}

function setSelectionByOffsets(root: HTMLElement, start: number, end: number): Range | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let current: Node | null;
  while ((current = walker.nextNode())) {
    const textNode = current as Text;
    if (textNode.data.length > 0) nodes.push(textNode);
  }
  if (nodes.length === 0) return null;

  const total = nodes.reduce((sum, node) => sum + node.data.length, 0);
  const from = Math.min(Math.max(0, start), total);
  const to = Math.min(Math.max(from, end), total);

  const locate = (offset: number, forEnd: boolean): [Text, number] => {
    let acc = 0;
    for (let i = 0; i < nodes.length; i += 1) {
      const textNode = nodes[i]!;
      const length = textNode.data.length;
      if (offset < acc + length) return [textNode, offset - acc];
      if (offset === acc + length) {
        if (forEnd || i === nodes.length - 1) return [textNode, length];
        return [nodes[i + 1]!, 0];
      }
      acc += length;
    }
    const last = nodes[nodes.length - 1]!;
    return [last, last.data.length];
  };

  const [startNode, startOffset] = locate(from, false);
  const [endNode, endOffset] = locate(to, true);
  const range = document.createRange();
  range.setStart(startNode, startOffset);
  range.setEnd(endNode, endOffset);
  return range;
}

function readRunsFromElement(root: HTMLElement): MemeRichText {
  const runs: MemeRichText = [];
  const pushRun = (text: string, style: MemeRunStyle) => {
    if (!text) return;
    runs.push({ ...style, text });
  };
  const endsWithNewline = () => {
    const last = runs[runs.length - 1];
    return Boolean(last && last.text.endsWith('\n'));
  };

  const walkChildren = (parent: Node, inherited: MemeRunStyle) => {
    let prevWasBlock = false;
    for (const child of Array.from(parent.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent ?? '';
        if (text) {
          if (prevWasBlock && !text.startsWith('\n')) pushRun('\n', inherited);
          pushRun(text, inherited);
        }
        prevWasBlock = false;
        continue;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) continue;
      const element = child as HTMLElement;
      if (element.tagName === 'BR') {
        pushRun('\n', inherited);
        prevWasBlock = false;
        continue;
      }

      const style: MemeRunStyle = { ...inherited };
      if (element.dataset.font) style.font = element.dataset.font;
      if (element.dataset.fontSize) {
        const size = Number(element.dataset.fontSize);
        if (Number.isFinite(size)) style.fontSize = size;
      }
      if (element.dataset.bold === '1') style.bold = true;
      else if (element.dataset.bold === '0') style.bold = false;
      if (element.dataset.italic === '1') style.italic = true;
      if (element.dataset.underline === '1') style.underline = true;
      if (element.dataset.strike === '1') style.strike = true;

      const isBlock =
        element.tagName === 'DIV' ||
        element.tagName === 'P' ||
        element.tagName === 'LI';
      if (isBlock) {
        if (runs.length > 0 && !endsWithNewline()) pushRun('\n', inherited);
        walkChildren(element, style);
        if (element.childNodes.length === 0) pushRun('\n', style);
        prevWasBlock = true;
      } else {
        walkChildren(element, style);
        prevWasBlock = false;
      }
    }
  };

  walkChildren(root, {});
  return runs;
}

function getActiveStyle(runs: MemeRichText, offset: number, baseBold: boolean): ActiveStyle {
  const style = getRunStyleAtOffset(runs, offset);
  return {
    font: style.font ?? '',
    fontSize: style.fontSize ?? 1,
    bold: style.bold ?? baseBold,
    italic: Boolean(style.italic),
    underline: Boolean(style.underline),
    strike: Boolean(style.strike),
  };
}

export default function MemePreview({
  template,
  values,
  positions,
  onChangeText,
  onMoveField,
  onReset,
  isDefault,
  ref,
}: MemePreviewProps) {
  const { t } = useAppLanguage();
  const stageRef = useRef<HTMLDivElement>(null);
  const [canvasWidth, setCanvasWidth] = useState(0);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeStyle, setActiveStyle] = useState<ActiveStyle>(DEFAULT_ACTIVE_STYLE);
  const [hasSelection, setHasSelection] = useState(false);

  const dragRef = useRef<DragState | null>(null);
  const editRef = useRef<HTMLDivElement>(null);
  const editingIdRef = useRef<string | null>(null);
  const editingOriginalRef = useRef<MemeRichText>([]);
  const pendingCaretRef = useRef<{ x: number; y: number } | null>(null);
  const savedRangeRef = useRef<Range | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => setCanvasWidth(stage.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const scale = canvasWidth > 0 ? canvasWidth / template.width : 0;

  const getBaseBold = (fieldId: string | null) => {
    const field = template.fields.find((item) => item.id === fieldId);
    return (field?.fontWeight ?? 800) >= 600;
  };

  const commitEditing = (cancel = false) => {
    const fieldId = editingIdRef.current;
    if (!fieldId) return;
    const el = editRef.current;
    const field = template.fields.find((item) => item.id === fieldId);
    const original = editingOriginalRef.current;

    editingIdRef.current = null;
    savedRangeRef.current = null;
    setEditingId(null);
    setHasSelection(false);
    setActiveStyle(DEFAULT_ACTIVE_STYLE);
    if (!field) return;

    if (cancel) {
      onChangeText(fieldId, original);
      return;
    }
    if (!el) return;

    let runs = readRunsFromElement(el);
    if (!field.multiline) {
      runs = runs.map((run) => ({ ...run, text: run.text.replace(/\n+/g, ' ') }));
    } else {
      runs = trimRichTextEndNewlines(runs);
    }
    runs = normalizeRichText(runs);
    runs = sliceRichText(runs, field.maxLength);
    runs = normalizeRichText(runs);
    if (runs.every((run) => run.text.trim() === '')) {
      runs = [];
    }
    onChangeText(fieldId, runs);
  };

  const beginEdit = (fieldId: string, clientX: number, clientY: number) => {
    if (editingIdRef.current) commitEditing();
    editingOriginalRef.current = values[fieldId] ?? [];
    editingIdRef.current = fieldId;
    pendingCaretRef.current = { x: clientX, y: clientY };
    savedRangeRef.current = null;
    setHasSelection(false);
    setActiveStyle(DEFAULT_ACTIVE_STYLE);
    setEditingId(fieldId);
  };

  // Populate the contentEditable element imperatively so React re-renders never
  // reset the DOM while the user is typing.
  useEffect(() => {
    if (!editingId) return;
    const el = editRef.current;
    if (!el) return;

    const runs = normalizeRichText(values[editingId] ?? []);
    el.replaceChildren(buildEditorFragment(runs));
    el.focus({ preventScroll: true });

    const selection = window.getSelection();
    let placed = false;
    const point = pendingCaretRef.current;
    const caretFromPoint = (
      document as Document & {
        caretRangeFromPoint?: (x: number, y: number) => Range | null;
      }
    ).caretRangeFromPoint;
    if (point && caretFromPoint) {
      const range = caretFromPoint.call(document, point.x, point.y);
      if (range && el.contains(range.startContainer)) {
        selection?.removeAllRanges();
        selection?.addRange(range);
        placed = true;
      }
    }
    if (!placed) {
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    if (selection && selection.rangeCount > 0) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
      const offsets = getSelectionOffsets(el, selection.getRangeAt(0));
      setActiveStyle(getActiveStyle(runs, offsets?.start ?? 0, getBaseBold(editingId)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId]);

  // Remember the latest selection inside the editing text and its style, so the
  // toolbar can apply formatting without stealing focus.
  useEffect(() => {
    if (!editingId) return;
    const handleSelectionChange = () => {
      const el = editRef.current;
      const selection = window.getSelection();
      if (!el || !selection || selection.rangeCount === 0) return;
      const range = selection.getRangeAt(0);
      if (!el.contains(range.commonAncestorContainer)) return;
      savedRangeRef.current = range.cloneRange();

      const offsets = getSelectionOffsets(el, range);
      if (offsets) {
        const runs = normalizeRichText(readRunsFromElement(el));
        setActiveStyle(
          getActiveStyle(runs, offsets.start, getBaseBold(editingIdRef.current)),
        );
      }
      setHasSelection(!range.collapsed);
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId]);

  const insertTextAtSelection = (text: string) => {
    const el = editRef.current;
    const selection = window.getSelection();
    if (!el || !selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (!el.contains(range.commonAncestorContainer)) return;
    range.deleteContents();
    const node = document.createTextNode(text);
    range.insertNode(node);
    const caret = document.createRange();
    caret.setStartAfter(node);
    caret.collapse(true);
    selection.removeAllRanges();
    selection.addRange(caret);
    savedRangeRef.current = caret.cloneRange();
    setHasSelection(false);
  };

  const applyStyleChange = (updater: (style: MemeRunStyle) => MemeRunStyle) => {
    const el = editRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const selection = window.getSelection();
    let range = savedRangeRef.current;
    if (!range || range.collapsed || !el.contains(range.commonAncestorContainer)) {
      if (
        selection &&
        selection.rangeCount > 0 &&
        !selection.getRangeAt(0).collapsed &&
        el.contains(selection.getRangeAt(0).commonAncestorContainer)
      ) {
        range = selection.getRangeAt(0).cloneRange();
      } else {
        return;
      }
    }
    const offsets = getSelectionOffsets(el, range);
    if (!offsets || offsets.start === offsets.end) return;

    const currentRuns = normalizeRichText(readRunsFromElement(el));
    const nextRuns = applyStyleToRange(currentRuns, offsets.start, offsets.end, updater);
    el.replaceChildren(buildEditorFragment(nextRuns));
    el.focus({ preventScroll: true });
    const restored = setSelectionByOffsets(el, offsets.start, offsets.end);
    if (restored) {
      selection?.removeAllRanges();
      selection?.addRange(restored);
      savedRangeRef.current = restored.cloneRange();
    }
    setActiveStyle(
      getActiveStyle(nextRuns, offsets.start, getBaseBold(editingIdRef.current)),
    );
    setHasSelection(true);
  };

  const applyFont = (font: string) => {
    applyStyleChange((style) => {
      const next = { ...style };
      if (font) next.font = font;
      else delete next.font;
      return next;
    });
  };

  const adjustFontSize = (delta: number) => {
    const next = Math.round(
      Math.min(
        MAX_FONT_SIZE,
        Math.max(MIN_FONT_SIZE, (activeStyle.fontSize || 1) + delta),
      ) * 10,
    ) / 10;
    applyStyleChange((style) => ({ ...style, fontSize: next === 1 ? undefined : next }));
  };

  const toggleStyle = (key: 'bold' | 'italic' | 'underline' | 'strike') => {
    const nextValue = !activeStyle[key];
    applyStyleChange((style) => ({ ...style, [key]: nextValue }));
  };

  const handleEditKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
    field: MemeTextField,
  ) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      commitEditing(true);
      return;
    }
    if (event.key === 'Enter') {
      if (!field.multiline) {
        event.preventDefault();
        commitEditing();
      } else {
        event.preventDefault();
        document.execCommand('insertLineBreak');
      }
    }
  };

  const handleEditPaste = (
    event: ReactClipboardEvent<HTMLDivElement>,
    field: MemeTextField,
  ) => {
    event.preventDefault();
    let text = event.clipboardData.getData('text/plain').replace(/\r/g, '');
    if (!field.multiline) text = text.replace(/\n+/g, ' ');
    if (text) insertTextAtSelection(text);
  };

  const keepSelection = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const startDrag =
    (fieldId: string, originX: number, originY: number) =>
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        fieldId,
        startX: event.clientX,
        startY: event.clientY,
        originX,
        originY,
        moved: false,
      };
    };

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || canvasWidth <= 0) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      setDraggingId(drag.fieldId);
    }
    const canvasHeight = canvasWidth * (template.height / template.width);
    const nextX = drag.originX + (dx / canvasWidth) * 100;
    const nextY = drag.originY + (dy / canvasHeight) * 100;
    const x = Math.min(100, Math.max(0, nextX));
    const y = Math.min(100, Math.max(0, nextY));
    onMoveField(drag.fieldId, Math.round(x * 100) / 100, Math.round(y * 100) / 100);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setDraggingId(null);
    if (!drag.moved) {
      beginEdit(drag.fieldId, event.clientX, event.clientY);
    }
  };

  const handleCanvasPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!editingIdRef.current) return;
    const target = event.target as HTMLElement;
    if (target.closest('.meme-text')) return;
    commitEditing();
  };

  const controlsDisabled = !hasSelection;

  const resetControl = (
    <Popconfirm
      title={t('恢复当前模板的预设文案、样式和位置？')}
      okText={t('恢复')}
      cancelText={t('取消')}
      onConfirm={onReset}
      disabled={isDefault}
    >
      <Button
        size="small"
        className="meme-preview-reset"
        icon={<UndoOutlined />}
        aria-label={t('恢复默认')}
        title={t('恢复默认文案、样式与位置')}
        disabled={isDefault}
      />
    </Popconfirm>
  );

  return (
    <div className="meme-preview">
      <div className="meme-preview-toolbar">
        {editingId ? (
          <>
            <div className="meme-toolbar-row">
              <span className="meme-font-label">{t('字体')}</span>
              <div className="meme-font-options">
                {FONT_OPTIONS.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    className={`meme-font-chip${activeStyle.font === option.value ? ' is-active' : ''}`}
                    style={option.value ? { fontFamily: option.value } : undefined}
                    disabled={controlsDisabled}
                    title={t('将选中的文字设为 {{font}}', { font: t(option.label) })}
                    onMouseDown={keepSelection}
                    onClick={() => applyFont(option.value)}
                  >
                    {t(option.label)}
                  </button>
                ))}
              </div>
            </div>
            <div className="meme-toolbar-row">
              <span className="meme-font-label">{t('字号')}</span>
              <button
                type="button"
                className="meme-style-btn"
                disabled={controlsDisabled}
                title={t('减小字号')}
                onMouseDown={keepSelection}
                onClick={() => adjustFontSize(-FONT_SIZE_STEP)}
              >
                A-
              </button>
              <span className="meme-size-value">
                {Math.round(activeStyle.fontSize * 100)}%
              </span>
              <button
                type="button"
                className="meme-style-btn"
                disabled={controlsDisabled}
                title={t('增大字号')}
                onMouseDown={keepSelection}
                onClick={() => adjustFontSize(FONT_SIZE_STEP)}
              >
                A+
              </button>
              <span className="meme-toolbar-divider" />
              <button
                type="button"
                className={`meme-style-btn meme-style-bold${activeStyle.bold ? ' is-active' : ''}`}
                disabled={controlsDisabled}
                title={t('粗体')}
                onMouseDown={keepSelection}
                onClick={() => toggleStyle('bold')}
              >
                B
              </button>
              <button
                type="button"
                className={`meme-style-btn meme-style-italic${activeStyle.italic ? ' is-active' : ''}`}
                disabled={controlsDisabled}
                title={t('斜体')}
                onMouseDown={keepSelection}
                onClick={() => toggleStyle('italic')}
              >
                I
              </button>
              <button
                type="button"
                className={`meme-style-btn meme-style-underline${activeStyle.underline ? ' is-active' : ''}`}
                disabled={controlsDisabled}
                title={t('下划线')}
                onMouseDown={keepSelection}
                onClick={() => toggleStyle('underline')}
              >
                U
              </button>
              <button
                type="button"
                className={`meme-style-btn meme-style-strike${activeStyle.strike ? ' is-active' : ''}`}
                disabled={controlsDisabled}
                title={t('删除线')}
                onMouseDown={keepSelection}
                onClick={() => toggleStyle('strike')}
              >
                S
              </button>
              <span className="meme-toolbar-tip">{t('先拖选文字再设置样式')}</span>
            </div>
          </>
        ) : (
          <div className="meme-toolbar-row">
            <span className="meme-preview-hint">
              {t('点击文字直接编辑 · 选中文字可设置字体、字号、粗体、斜体、下划线、删除线 · 按住文字拖动调整位置')}
            </span>
          </div>
        )}
      </div>

      <div className="meme-preview-stage-row">
        <div className="meme-preview-body">
          <div className="meme-preview-frame">
            <div className="meme-preview-stage" ref={stageRef}>
              <div
                className="meme-canvas"
                ref={ref}
                style={{ aspectRatio: `${template.width} / ${template.height}` }}
                onPointerDown={handleCanvasPointerDown}
              >
                <img
                  className="meme-canvas-image"
                  src={template.image}
                  alt={template.name}
                  draggable={false}
                />
                {scale > 0 &&
                  template.fields.map((field) => {
                    const runs = values[field.id] ?? [];
                    const plain = runs.map((run) => run.text).join('');
                    const editing = editingId === field.id;
                    const placeholder = !editing && plain.trim() === '';
                    const x = positions[field.id]?.x ?? field.x;
                    const y = positions[field.id]?.y ?? field.y;
                    const style = getMemeTextStyle({ ...field, x, y }, scale);

                    let className = 'meme-text is-movable';
                    if (editing) className += ' is-editing';
                    else if (placeholder) className += ' is-placeholder';
                    if (draggingId === field.id) className += ' is-dragging';

                    if (editing) {
                      return (
                        <div
                          key={`${field.id}:edit`}
                          ref={editRef}
                          className={className}
                          style={style}
                          contentEditable
                          suppressContentEditableWarning
                          spellCheck={false}
                          data-placeholder={t('点击输入')}
                          onBlur={() => commitEditing()}
                          onKeyDown={(event) => handleEditKeyDown(event, field)}
                          onPaste={(event) => handleEditPaste(event, field)}
                        />
                      );
                    }

                    return (
                      <div
                        key={field.id}
                        className={className}
                        style={style}
                        title={t('点击编辑 · 拖动调整位置')}
                        onPointerDown={startDrag(field.id, x, y)}
                        onPointerMove={moveDrag}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                      >
                        {placeholder ? t('点击输入') : renderRuns(runs)}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
          <div className="meme-preview-caption">
            <span>{template.name}</span>
            <span>
              {template.width} × {template.height}
            </span>
          </div>
        </div>
        {resetControl}
      </div>
    </div>
  );
}
