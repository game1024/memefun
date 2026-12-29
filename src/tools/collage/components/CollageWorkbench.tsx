import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Button, Popconfirm, Spin } from 'antd';
import { useSize } from 'ahooks';
import { AnimatePresence, motion } from 'motion/react';
import {
  AppstoreOutlined,
  DeleteOutlined,
  PlusOutlined,
  RotateRightOutlined,
  SwapOutlined,
  UndoOutlined,
} from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';

import {
  DIVIDER_HANDLE_THICKNESS,
  buildCellGeometries,
  computeStitchLayout,
  drawCollage,
  drawStitch,
  getCollageOutputSize,
  getPanSlack,
  hitTestCollage,
  hitTestStitch,
  normalizeRotation,
  screenDeltaToImageLocal,
  type StitchLayout,
} from '../render';
import {
  applyLineDelta,
  getDividerLines,
  getLineDeltaBounds,
  hitTestDivider,
  isResizableTemplate,
  roundCoord,
  type DividerAxis,
  type DividerHighlight,
  type DividerLines,
} from '../resize';
import type { CollageTemplate, RectCell } from '../templates';
import {
  MAX_COLLAGE_IMAGES,
  isImageAdjusted,
  type CanvasRatio,
  type CollageImage,
  type CollageSettings,
  type ImageRotation,
  type StitchDirection,
} from '../types';

/** Must match `.collage-stage` padding so the canvas fits inside the content box. */
const STAGE_PADDING = 22;

/** Pointer travel (CSS px) before a press turns into a drag. */
const DRAG_THRESHOLD = 5;

/** Minimum hit area (CSS px) around internal divider lines for resize drags. */
const DIVIDER_HIT_SLOP = 9;

const SELECTION_COLOR = '#9bd926';

interface CollageWorkbenchProps {
  mode: CollageSettings['mode'];
  template: CollageTemplate | null;
  images: CollageImage[];
  ratio: CanvasRatio;
  stitchDirection: StitchDirection;
  settings: CollageSettings;
  selectedIndex: number | null;
  loading: boolean;
  /** Whether any image order / transform or settings differ from the defaults. */
  canReset: boolean;
  onSelect: (index: number | null) => void;
  onSwap: (from: number, to: number) => void;
  /** Commits a finished in-cell pan gesture as one undoable change. */
  onPanCommit: (index: number, panX: number, panY: number) => void;
  onResizeCells: (cells: RectCell[]) => void;
  onRotate: () => void;
  onFlipX: () => void;
  onFlipY: () => void;
  onResetImage: (index: number) => void;
  onResetAll: () => void;
  /** Called on canvas pointerdown so a new drag gesture gets its own undo step. */
  onGestureStart: () => void;
  onReplace: () => void;
  onChooseFiles: () => void;
  onDropFiles: (files: File[]) => void;
  onClear: () => void;
}

interface DragSession {
  pointerId: number;
  index: number;
  startClientX: number;
  startClientY: number;
  mode: 'idle' | 'pan' | 'swap';
  panStartX: number;
  panStartY: number;
  /** Cover overflow in canvas pixels (image-local axes). */
  slackX: number;
  slackY: number;
  rotation: ImageRotation;
  flipX: boolean;
  flipY: boolean;
  /** Canvas pixels per CSS pixel. */
  scaleX: number;
  scaleY: number;
  overIndex: number | null;
  lastPanX: number;
  lastPanY: number;
  moved: boolean;
}

interface ResizeSession {
  pointerId: number;
  axis: DividerAxis;
  /** Normalized line coordinate at drag start. */
  coord: number;
  startCells: RectCell[];
  startClientX: number;
  startClientY: number;
  /** Normalized content units per CSS pixel on each axis. */
  normPerCssX: number;
  normPerCssY: number;
  minDelta: number;
  maxDelta: number;
  lastDelta: number;
}

function hasDraggedFiles(event: DragEvent<HTMLElement>): boolean {
  return Array.from(event.dataTransfer.types).includes('Files');
}

function clampPanValue(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

/** Mirror icon used for horizontal / vertical flip (rotate 90° for vertical). */
function FlipIcon({ vertical = false }: { vertical?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden="true"
      style={vertical ? { transform: 'rotate(90deg)' } : undefined}
    >
      <path d="M12 3v18" strokeLinecap="round" strokeDasharray="2.2 2.4" />
      <path d="M9.5 7.5 4 16.5h5.5z" />
      <path d="M14.5 7.5 20 16.5h-5.5z" />
    </svg>
  );
}

export default function CollageWorkbench({
  mode,
  template,
  images,
  ratio,
  stitchDirection,
  settings,
  selectedIndex,
  loading,
  canReset,
  onSelect,
  onSwap,
  onPanCommit,
  onResizeCells,
  onRotate,
  onFlipX,
  onFlipY,
  onResetImage,
  onResetAll,
  onGestureStart,
  onReplace,
  onChooseFiles,
  onDropFiles,
  onClear,
}: CollageWorkbenchProps) {
  const { t } = useAppLanguage();
  const dragDepthRef = useRef(0);
  const [dragOver, setDragOver] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageSize = useSize(stageRef);
  const dragSessionRef = useRef<DragSession | null>(null);
  const resizeSessionRef = useRef<ResizeSession | null>(null);
  const [ghost, setGhost] = useState<{ index: number; x: number; y: number } | null>(null);
  const [dropTarget, setDropTarget] = useState<number | null>(null);
  const [hoverDivider, setHoverDivider] = useState<{ axis: DividerAxis; coord: number } | null>(
    null,
  );
  const [resizingDivider, setResizingDivider] = useState<{
    axis: DividerAxis;
    coord: number;
  } | null>(null);
  /** Transient in-cell pan preview; committed to history once the drag ends. */
  const [livePan, setLivePan] = useState<{
    index: number;
    panX: number;
    panY: number;
  } | null>(null);

  const resizable = mode === 'collage' && template != null && isResizableTemplate(template);
  const dividerLines: DividerLines | null = useMemo(() => {
    if (!resizable || !template) return null;
    return getDividerLines(template.cells as RectCell[]);
  }, [resizable, template]);

  const activeDivider = resizingDivider ?? hoverDivider;
  const highlightDivider: DividerHighlight | null = useMemo(() => {
    if (!activeDivider || !dividerLines) return null;
    const list: typeof dividerLines.vertical =
      activeDivider.axis === 'vertical' ? dividerLines.vertical : dividerLines.horizontal;
    const line = list.find((item) => Math.abs(item.coord - activeDivider.coord) <= 1e-3);
    if (!line) return null;
    return { axis: activeDivider.axis, coord: line.coord, intervals: line.intervals };
  }, [activeDivider, dividerLines]);

  // Drop any stale divider hover / drag state when the layout itself changes.
  useEffect(() => {
    setHoverDivider(null);
    setResizingDivider(null);
    resizeSessionRef.current = null;
    setLivePan(null);
  }, [mode, template?.id]);

  const renderImages = useMemo(
    () =>
      livePan
        ? images.map((image, index) =>
            index === livePan.index ? { ...image, panX: livePan.panX, panY: livePan.panY } : image,
          )
        : images,
    [images, livePan],
  );

  const stitchLayout: StitchLayout | null = useMemo(
    () => (mode === 'stitch' ? computeStitchLayout(images, stitchDirection) : null),
    [mode, images, stitchDirection],
  );

  const collageSize =
    mode === 'collage' && template ? getCollageOutputSize(ratio, settings.resolution) : null;
  const outputSize =
    mode === 'collage'
      ? collageSize
      : stitchLayout
        ? { width: stitchLayout.width, height: stitchLayout.height }
        : null;

  const hasImages =
    images.length > 0 && (mode === 'collage' ? template !== null : stitchLayout !== null);
  const selectedImage =
    selectedIndex != null && selectedIndex >= 0 && selectedIndex < images.length
      ? images[selectedIndex]
      : null;
  const selectedAdjusted = selectedImage != null && isImageAdjusted(selectedImage);

  useEffect(() => {
    if (selectedIndex != null && selectedIndex >= images.length) onSelect(null);
  }, [images.length, selectedIndex, onSelect]);

  // Escape clears the selected cell.
  useEffect(() => {
    if (selectedIndex == null) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onSelect(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, onSelect]);

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current += 1;
    setDragOver(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) return;
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragOver(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current = 0;
    setDragOver(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) onDropFiles(files);
  };

  // Redraw the preview whenever the template, ratio, images, style or stage size changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !hasImages || stageSize == null) return;

    const availableWidth = stageSize.width - STAGE_PADDING * 2;
    const availableHeight = stageSize.height - STAGE_PADDING * 2;
    if (availableWidth <= 0 || availableHeight <= 0) return;

    const logicalWidth = mode === 'collage' ? ratio.width : (stitchLayout?.width ?? 1);
    const logicalHeight = mode === 'collage' ? ratio.height : (stitchLayout?.height ?? 1);
    const fitScale = Math.min(availableWidth / logicalWidth, availableHeight / logicalHeight);
    const cssWidth = Math.max(1, Math.floor(logicalWidth * fitScale));
    const cssHeight = Math.max(1, Math.floor(logicalHeight * fitScale));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
    const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));

    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (mode === 'collage' && template) {
      drawCollage({
        ctx,
        template,
        images: renderImages,
        width: pixelWidth,
        height: pixelHeight,
        style: {
          gap: settings.gap,
          margin: settings.margin,
          radius: settings.radius,
          background: settings.background,
          fit: settings.fit,
        },
        selectedIndex,
        dropTargetIndex: dropTarget,
        highlightDivider,
        selectionColor: SELECTION_COLOR,
      });
    } else if (stitchLayout) {
      drawStitch({
        ctx,
        layout: stitchLayout,
        images: renderImages,
        width: pixelWidth,
        height: pixelHeight,
        selectedIndex,
        dropTargetIndex: dropTarget,
        selectionColor: SELECTION_COLOR,
      });
    }
  }, [
    mode,
    template,
    ratio,
    stitchLayout,
    renderImages,
    settings.gap,
    settings.margin,
    settings.radius,
    settings.background,
    settings.fit,
    settings.resolution,
    selectedIndex,
    dropTarget,
    highlightDivider,
    hasImages,
    stageSize,
  ]);

  /**
   * Canvas metrics for divider hit-testing / dragging: margin shrinks the
   * content box, so normalized coordinates map to the inner rectangle.
   */
  const getCanvasMetrics = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const shortSide = Math.min(canvas.width, canvas.height);
    const marginPx = (settings.margin / 100) * shortSide;
    const innerW = Math.max(1, canvas.width - marginPx * 2);
    const innerH = Math.max(1, canvas.height - marginPx * 2);
    const pxPerCssX = canvas.width / rect.width;
    const pxPerCssY = canvas.height / rect.height;
    const normPerCssX = pxPerCssX / innerW;
    const normPerCssY = pxPerCssY / innerH;
    // Hit area matches the wide pill handle (half thickness + a few px padding).
    const cssShortSide = Math.min(rect.width, rect.height);
    const slopCss = Math.max(
      DIVIDER_HIT_SLOP,
      (cssShortSide * DIVIDER_HANDLE_THICKNESS) / 2 + 4,
    );
    return {
      rect,
      marginPx,
      innerW,
      innerH,
      pxPerCssX,
      pxPerCssY,
      normPerCssX,
      normPerCssY,
      tolX: slopCss * normPerCssX,
      tolY: slopCss * normPerCssY,
    };
  };

  const getNormalizedPoint = (
    clientX: number,
    clientY: number,
    metrics: NonNullable<ReturnType<typeof getCanvasMetrics>>,
  ) => ({
    nx: ((clientX - metrics.rect.left) * metrics.pxPerCssX - metrics.marginPx) / metrics.innerW,
    ny: ((clientY - metrics.rect.top) * metrics.pxPerCssY - metrics.marginPx) / metrics.innerH,
  });

  const hitTestClient = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const fx = (clientX - rect.left) / rect.width;
    const fy = (clientY - rect.top) / rect.height;
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return null;
    const px = fx * canvas.width;
    const py = fy * canvas.height;

    let index: number | null = null;
    if (mode === 'collage' && template) {
      index = hitTestCollage(template, canvas.width, canvas.height, settings, px, py);
    } else if (stitchLayout) {
      index = hitTestStitch(stitchLayout, canvas.width, canvas.height, px, py);
    }
    if (index == null) return null;
    return {
      index,
      scaleX: canvas.width / rect.width,
      scaleY: canvas.height / rect.height,
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
    };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    onGestureStart();

    // Internal divider resize takes priority over selecting / panning a cell.
    if (resizable && dividerLines) {
      const metrics = getCanvasMetrics();
      if (metrics) {
        const { nx, ny } = getNormalizedPoint(event.clientX, event.clientY, metrics);
        const divider = hitTestDivider(dividerLines, nx, ny, metrics.tolX, metrics.tolY);
        if (divider) {
          const startCells = template!.cells as RectCell[];
          const bounds = getLineDeltaBounds(divider.axis, divider.coord, startCells);
          event.preventDefault();
          resizeSessionRef.current = {
            pointerId: event.pointerId,
            axis: divider.axis,
            coord: divider.coord,
            startCells,
            startClientX: event.clientX,
            startClientY: event.clientY,
            normPerCssX: metrics.normPerCssX,
            normPerCssY: metrics.normPerCssY,
            minDelta: bounds.min,
            maxDelta: bounds.max,
            lastDelta: 0,
          };
          setHoverDivider(null);
          setResizingDivider({ axis: divider.axis, coord: divider.coord });
          try {
            canvas.setPointerCapture(event.pointerId);
          } catch {
            // Pointer capture can fail if the pointer was already released.
          }
          return;
        }
      }
    }
    setHoverDivider(null);

    const hit = hitTestClient(event.clientX, event.clientY);
    if (!hit) {
      onSelect(null);
      return;
    }
    const image = images[hit.index];
    if (!image) return;

    event.preventDefault();
    onSelect(hit.index);

    let slackX = 0;
    let slackY = 0;
    if (mode === 'collage' && template) {
      const geometry = buildCellGeometries(template, hit.canvasWidth, hit.canvasHeight, settings)[
        hit.index
      ];
      if (geometry) {
        const slack = getPanSlack(image, geometry.w, geometry.h, settings.fit);
        slackX = slack.slackX;
        slackY = slack.slackY;
      }
    }
    // Stitch cells are exact-aspect, so there is no cover overflow to pan.

    dragSessionRef.current = {
      pointerId: event.pointerId,
      index: hit.index,
      startClientX: event.clientX,
      startClientY: event.clientY,
      mode: 'idle',
      panStartX: image.panX,
      panStartY: image.panY,
      slackX,
      slackY,
      rotation: normalizeRotation(image.rotation),
      flipX: image.flipX,
      flipY: image.flipY,
      scaleX: hit.scaleX,
      scaleY: hit.scaleY,
      overIndex: null,
      lastPanX: image.panX,
      lastPanY: image.panY,
      moved: false,
    };
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture can fail if the pointer was already released; dragging still works.
    }
  };

  /** Drops the uncommitted pan preview (drag turned into a swap or was cancelled). */
  const discardLivePan = (session: DragSession) => {
    session.lastPanX = session.panStartX;
    session.lastPanY = session.panStartY;
    setLivePan(null);
  };

  const enterSwapMode = (session: DragSession, clientX: number, clientY: number, overIndex: number | null) => {
    discardLivePan(session);
    session.mode = 'swap';
    session.overIndex = overIndex;
    setDropTarget(overIndex);
    const stageRect = stageRef.current?.getBoundingClientRect();
    if (stageRect) {
      setGhost({
        index: session.index,
        x: clientX - stageRect.left,
        y: clientY - stageRect.top,
      });
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const resizeSession = resizeSessionRef.current;
    if (resizeSession && event.pointerId === resizeSession.pointerId) {
      const dx = event.clientX - resizeSession.startClientX;
      const dy = event.clientY - resizeSession.startClientY;
      const raw =
        resizeSession.axis === 'vertical'
          ? dx * resizeSession.normPerCssX
          : dy * resizeSession.normPerCssY;
      const delta = roundCoord(
        Math.max(resizeSession.minDelta, Math.min(resizeSession.maxDelta, raw)),
      );
      if (delta !== resizeSession.lastDelta) {
        resizeSession.lastDelta = delta;
        const nextCells = applyLineDelta(
          resizeSession.startCells,
          resizeSession.axis,
          resizeSession.coord,
          delta,
        );
        onResizeCells(nextCells);
        setResizingDivider({
          axis: resizeSession.axis,
          coord: roundCoord(resizeSession.coord + delta),
        });
      }
      return;
    }

    const session = dragSessionRef.current;
    if (!session) {
      // No active drag: track the divider under the pointer for hover feedback.
      if (resizable && dividerLines) {
        const metrics = getCanvasMetrics();
        if (metrics) {
          const { nx, ny } = getNormalizedPoint(event.clientX, event.clientY, metrics);
          const nextHit = hitTestDivider(dividerLines, nx, ny, metrics.tolX, metrics.tolY);
          setHoverDivider((prev) =>
            prev?.axis === nextHit?.axis && (prev?.coord ?? -1) === (nextHit?.coord ?? -1)
              ? prev
              : nextHit,
          );
          return;
        }
      }
      if (hoverDivider) setHoverDivider(null);
      return;
    }
    if (event.pointerId !== session.pointerId) return;

    const dxClient = event.clientX - session.startClientX;
    const dyClient = event.clientY - session.startClientY;

    if (session.mode === 'idle') {
      if (!session.moved && Math.hypot(dxClient, dyClient) < DRAG_THRESHOLD) return;
      session.moved = true;
      const hit = hitTestClient(event.clientX, event.clientY);
      if (hit && hit.index !== session.index) {
        enterSwapMode(session, event.clientX, event.clientY, hit.index);
        return;
      }
      session.mode = 'pan';
    }

    if (session.mode === 'pan') {
      const hit = hitTestClient(event.clientX, event.clientY);
      if (hit && hit.index !== session.index) {
        // Dragged out of the cell: undo the in-cell pan and switch to swap mode.
        enterSwapMode(session, event.clientX, event.clientY, hit.index);
        return;
      }

      if (session.slackX > 0 || session.slackY > 0) {
        const local = screenDeltaToImageLocal(
          dxClient * session.scaleX,
          dyClient * session.scaleY,
          { rotation: session.rotation, flipX: session.flipX, flipY: session.flipY },
        );
        const panX =
          session.slackX > 0
            ? clampPanValue(session.panStartX + local.dx / (session.slackX / 2))
            : session.panStartX;
        const panY =
          session.slackY > 0
            ? clampPanValue(session.panStartY + local.dy / (session.slackY / 2))
            : session.panStartY;
        if (panX !== session.lastPanX || panY !== session.lastPanY) {
          session.lastPanX = panX;
          session.lastPanY = panY;
          setLivePan({ index: session.index, panX, panY });
        }
      }
      return;
    }

    // swap mode: track the hovered target cell and move the ghost.
    const hit = hitTestClient(event.clientX, event.clientY);
    if (hit && hit.index === session.index) {
      // Back inside the original cell: return to in-cell panning.
      session.mode = 'pan';
      session.overIndex = null;
      setDropTarget(null);
      setGhost(null);
      return;
    }
    const over = hit && hit.index !== session.index ? hit.index : null;
    if (over !== session.overIndex) {
      session.overIndex = over;
      setDropTarget(over);
    }
    const stageRect = stageRef.current?.getBoundingClientRect();
    if (stageRect) {
      setGhost({
        index: session.index,
        x: event.clientX - stageRect.left,
        y: event.clientY - stageRect.top,
      });
    }
  };

  const finishDrag = (event: ReactPointerEvent<HTMLCanvasElement>, allowSwap: boolean) => {
    const resizeSession = resizeSessionRef.current;
    if (resizeSession && event.pointerId === resizeSession.pointerId) {
      resizeSessionRef.current = null;
      setResizingDivider(null);
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore: capture may already be released.
      }
      // Revert the live resize when the pointer gesture was cancelled.
      if (!allowSwap && resizeSession.lastDelta !== 0) {
        onResizeCells(resizeSession.startCells);
      }
      return;
    }

    const session = dragSessionRef.current;
    if (!session || event.pointerId !== session.pointerId) return;
    dragSessionRef.current = null;
    setGhost(null);
    setDropTarget(null);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore: capture may already be released.
    }
    if (allowSwap && session.mode === 'swap') {
      setLivePan(null);
      if (session.overIndex != null && session.overIndex !== session.index) {
        // The parent moves the dragged image into the target slot and keeps it selected.
        onSwap(session.index, session.overIndex);
      }
      return;
    }
    // A finished pan commits once; a cancelled gesture simply drops the preview.
    if (allowSwap && session.mode === 'pan') {
      if (session.lastPanX !== session.panStartX || session.lastPanY !== session.panStartY) {
        onPanCommit(session.index, session.lastPanX, session.lastPanY);
      }
    }
    setLivePan(null);
  };

  return (
    <div
      className={`collage-workbench${dragOver ? ' is-dragover' : ''}`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="collage-workbench-bar">
        <div className="collage-workbench-meta">
          {hasImages ? (
            <>
              <span className="collage-file-name">
                {mode === 'stitch' ? t('长图拼接') : t('拼图')}
              </span>
              <span className="collage-file-tag">
                {t('{{count}} 张图片', { count: images.length })}
              </span>
              {mode === 'collage' ? (
                <span className="collage-file-tag">{ratio.id}</span>
              ) : (
                <span className="collage-file-tag">
                  {stitchDirection === 'vertical' ? t('纵向拼接') : t('横向拼接')}
                </span>
              )}
              {outputSize && (
                <span className="collage-file-tag">
                  {outputSize.width} × {outputSize.height}
                </span>
              )}
            </>
          ) : (
            <span className="collage-file-name is-empty">{t('宫格拼图')}</span>
          )}
        </div>
        <div className="collage-workbench-actions">
          {images.length > 0 && (
            <Popconfirm
              title={t('清空全部图片？')}
              description={t('清空后需要重新添加图片。')}
              okText={t('清空')}
              cancelText={t('取消')}
              onConfirm={() => {
                onSelect(null);
                onClear();
              }}
              disabled={loading}
            >
              <Button size="small" icon={<DeleteOutlined />} disabled={loading}>
                {t('清空')}
              </Button>
            </Popconfirm>
          )}
          {images.length > 0 && (
            <Popconfirm
              title={t('重置为默认设置？')}
              description={t(
                '图片顺序、位置、旋转、翻转、格子分割以及比例、布局、样式和导出设置都会恢复默认；图片会保留。',
              )}
              okText={t('重置')}
              cancelText={t('取消')}
              onConfirm={onResetAll}
              disabled={loading || !canReset}
            >
              <Button
                size="small"
                className="collage-reset-all"
                icon={<UndoOutlined />}
                disabled={loading || !canReset}
              >
                {t('重置')}
              </Button>
            </Popconfirm>
          )}
          <Button
            size="small"
            icon={<PlusOutlined />}
            disabled={loading || images.length >= MAX_COLLAGE_IMAGES}
            onClick={onChooseFiles}
          >
            {images.length > 0 ? t('添加图片') : t('选择图片')}
          </Button>
        </div>
      </div>

      <div className="collage-stage" ref={stageRef}>
        {hasImages ? (
          <>
            <canvas
              ref={canvasRef}
              className={`collage-canvas collage-canvas-interactive${ghost ? ' is-dragging' : ''}${
                !ghost && activeDivider
                  ? activeDivider.axis === 'vertical'
                    ? ' is-resize-v'
                    : ' is-resize-h'
                  : ''
              }`}
              role="img"
              aria-label={mode === 'stitch' ? t('长图预览') : t('拼图预览')}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={(event) => finishDrag(event, true)}
              onPointerCancel={(event) => finishDrag(event, false)}
              onPointerLeave={() => {
                if (!dragSessionRef.current && !resizeSessionRef.current) setHoverDivider(null);
              }}
            />
            {ghost && images[ghost.index] && (
              <img
                className="collage-drag-ghost"
                src={images[ghost.index]!.url}
                alt=""
                aria-hidden="true"
                draggable={false}
                style={{
                  left: ghost.x,
                  top: ghost.y,
                  transform: `translate(-50%, -50%) rotate(${normalizeRotation(images[ghost.index]!.rotation)}deg)`,
                }}
              />
            )}
            <AnimatePresence>
              {selectedImage && !ghost && selectedIndex != null && (
                <motion.div
                  key="cell-toolbar"
                  className="collage-cell-toolbar"
                  role="toolbar"
                  aria-label={t('图片微调')}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                >
                  <div className="collage-cell-toolbar-head">
                    <span className="collage-cell-toolbar-info">
                      {t('第 {{index}} 张图片已选中', { index: selectedIndex + 1 })}
                    </span>
                    <span className="collage-cell-toolbar-hint">
                      {t('拖动可调整位置，拖到其他格子可交换')}
                    </span>
                  </div>
                  <div className="collage-cell-toolbar-actions">
                    <button type="button" className="collage-cell-tool" onClick={onReplace}>
                      <SwapOutlined />
                      <span>{t('替换图片')}</span>
                    </button>
                    <button
                      type="button"
                      className="collage-cell-tool"
                      aria-label={t('顺时针旋转 90°')}
                      onClick={onRotate}
                    >
                      <RotateRightOutlined />
                      <span>{t('旋转')}</span>
                    </button>
                    <button
                      type="button"
                      className={`collage-cell-tool${selectedImage.flipX ? ' is-active' : ''}`}
                      aria-pressed={selectedImage.flipX}
                      onClick={onFlipX}
                    >
                      <FlipIcon />
                      <span>{t('水平翻转')}</span>
                    </button>
                    <button
                      type="button"
                      className={`collage-cell-tool${selectedImage.flipY ? ' is-active' : ''}`}
                      aria-pressed={selectedImage.flipY}
                      onClick={onFlipY}
                    >
                      <FlipIcon vertical />
                      <span>{t('垂直翻转')}</span>
                    </button>
                    <button
                      type="button"
                      className="collage-cell-tool collage-cell-reset"
                      title={t('恢复默认位置、旋转和翻转')}
                      disabled={!selectedAdjusted}
                      onClick={() => onResetImage(selectedIndex)}
                    >
                      <UndoOutlined />
                      <span>{t('重置')}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <motion.button
            type="button"
            className={`collage-dropzone${dragOver ? ' is-dragover' : ''}`}
            onClick={onChooseFiles}
            whileHover={{ scale: 1.006 }}
            whileTap={{ scale: 0.995 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          >
            <motion.span
              className="collage-dropzone-icon"
              animate={
                dragOver
                  ? { y: -6, scale: 1.14, rotate: -6 }
                  : { y: [0, -5, 0], scale: 1, rotate: 0 }
              }
              transition={
                dragOver
                  ? { type: 'spring', stiffness: 480, damping: 13 }
                  : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
              }
            >
              <AppstoreOutlined />
            </motion.span>
            <span className="collage-dropzone-title">{t('点击、拖拽或粘贴图片到这里')}</span>
            <span className="collage-dropzone-desc">
              {t('支持常见图片格式，最多可添加 9 张图片')}
            </span>
            <span className="collage-dropzone-cta">{t('选择图片')}</span>
            <span className="collage-dropzone-hint">
              {t('也可以直接按 Ctrl / Cmd + V 粘贴剪贴板中的图片')}
            </span>
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {dragOver && images.length > 0 && (
          <motion.div
            key="drop-overlay"
            className="collage-drop-overlay"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          >
            <motion.span
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            >
              <SwapOutlined />
            </motion.span>
            <span>{t('松开以添加图片')}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {loading && (
          <motion.div
            key="loading-overlay"
            className="collage-loading-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Spin size="large" />
            <span>{t('正在读取图片…')}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
