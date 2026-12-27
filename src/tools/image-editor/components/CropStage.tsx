import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useSize } from 'ahooks';

import { tr } from '@/i18n';
import { motion } from 'motion/react';
import { Image as KonvaImage, Layer, Line, Rect, Shape, Stage } from 'react-konva';

import {
  clamp,
  cursorForMode,
  getMinCropSize,
  hitTestCrop,
  moveCrop,
  nudgeCrop,
  resizeCrop,
  type DragMode,
  type HandleId,
  type NudgeDirection,
} from '../crop';
import { traceCropShape } from '../shapes';
import { IMAGE_ACCENT } from '../theme';
import type { CropRect, CropShape, LoadedImage } from '../types';

/** Space kept around the fitted image so edge handles stay inside the viewport. */
const FIT_PADDING = 20;
const HANDLE_SIZE = 10;
const HIT_RADIUS = 13;
const MASK_COLOR = 'rgba(15, 23, 42, 0.56)';
const NUDGE_STEP = 1;
const NUDGE_LARGE_STEP = 10;
/** W/A/S/D move the selection (physical key codes, plus letter fallback for other layouts). */
const MOVE_CODE_DIRECTIONS: Record<string, NudgeDirection> = {
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};
const MOVE_KEY_DIRECTIONS: Record<string, NudgeDirection> = {
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};
/** Ctrl / Cmd + arrow keys resize. Ctrl/Cmd + W/A/S/D are reserved by browsers. */
const RESIZE_ARROW_DIRECTIONS: Record<string, NudgeDirection> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/** Text-entry fields own their arrow keys; buttons, switches and radios do not. */
function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (target as HTMLInputElement).type;
    return type !== 'radio' && type !== 'checkbox' && type !== 'button';
  }
  return (
    target.closest('[role="textbox"], [role="spinbutton"], .ant-input-number, .ant-select') !== null
  );
}

interface CropStageProps {
  image: LoadedImage;
  crop: CropRect;
  /** Locked crop aspect ratio (width / height), or null for free resizing. */
  ratio: number | null;
  shape: CropShape;
  /** Rounded-rectangle radius as a percentage (0-50) of the shorter side. */
  cornerRadius: number;
  onCropChange: (crop: CropRect) => void;
}

/** Konva's Context wraps the native 2D context; custom paths need the latter. */
function nativeContextOf(context: unknown): CanvasRenderingContext2D {
  return (context as { _context: CanvasRenderingContext2D })._context;
}

interface DragSession {
  pointerId: number;
  mode: DragMode;
  startCrop: CropRect;
  startPointer: { x: number; y: number };
}

/**
 * Interactive crop canvas built on react-konva. The Konva layer is purely
 * visual; pointer handling lives on the wrapper div so mouse, touch and pen
 * drags share one deterministic hit-test / resize path.
 */
export default function CropStage({
  image,
  crop,
  ratio,
  shape,
  cornerRadius,
  onCropChange,
}: CropStageProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const size = useSize(wrapperRef);
  const dragRef = useRef<DragSession | null>(null);
  const [hoverMode, setHoverMode] = useState<DragMode | null>(null);
  const [activeMode, setActiveMode] = useState<DragMode | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const showHint = (text: string) => {
    setHint(text);
    if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      hintTimerRef.current = null;
      setHint(null);
    }, 2200);
  };

  const clearHint = () => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    setHint(null);
  };

  useEffect(
    () => () => {
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    },
    [],
  );

  const stageWidth = Math.floor(size?.width ?? 0);
  const stageHeight = Math.floor(size?.height ?? 0);
  const hasStage = stageWidth > 0 && stageHeight > 0;

  // Fit the image inside the viewport; small images may scale up for easier cropping.
  const fitWidth = Math.max(1, stageWidth - FIT_PADDING * 2);
  const fitHeight = Math.max(1, stageHeight - FIT_PADDING * 2);
  const viewScale = Math.min(fitWidth / image.width, fitHeight / image.height);
  const displayWidth = image.width * viewScale;
  const displayHeight = image.height * viewScale;
  const imageX = (stageWidth - displayWidth) / 2;
  const imageY = (stageHeight - displayHeight) / 2;

  const selection = {
    x: imageX + crop.x * viewScale,
    y: imageY + crop.y * viewScale,
    width: crop.width * viewScale,
    height: crop.height * viewScale,
  };

  const toSource = (clientX: number, clientY: number) => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    return {
      x: (clientX - (rect?.left ?? 0) - imageX) / viewScale,
      y: (clientY - (rect?.top ?? 0) - imageY) / viewScale,
    };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!hasStage || !event.isPrimary) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mode = hitTestCrop(
      event.clientX - rect.left,
      event.clientY - rect.top,
      selection,
      HIT_RADIUS,
    );
    if (!mode) return;

    // preventDefault keeps focus where it was (e.g. an output-width input);
    // release it so arrow-key nudging works right after dragging on the canvas.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    event.preventDefault();
    dragRef.current = {
      pointerId: event.pointerId,
      mode,
      startCrop: crop,
      startPointer: toSource(event.clientX, event.clientY),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setActiveMode(mode);
    setHoverMode(mode);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!hasStage) return;
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;

    const session = dragRef.current;
    if (!session) {
      setHoverMode(
        hitTestCrop(
          event.clientX - rect.left,
          event.clientY - rect.top,
          selection,
          HIT_RADIUS,
        ),
      );
      return;
    }
    if (event.pointerId !== session.pointerId) return;

    const pointer = toSource(event.clientX, event.clientY);
    const { minWidth, minHeight } = getMinCropSize(image.width, image.height, viewScale);
    const next =
      session.mode === 'move'
        ? moveCrop(
            session.startCrop,
            pointer.x - session.startPointer.x,
            pointer.y - session.startPointer.y,
            image.width,
            image.height,
          )
        : resizeCrop(
            session.startCrop,
            session.mode,
            pointer.x,
            pointer.y,
            image.width,
            image.height,
            ratio,
            minWidth,
            minHeight,
            // Alt / Option: resize symmetrically around the crop center.
            event.altKey,
          );

    if (
      next.x !== crop.x ||
      next.y !== crop.y ||
      next.width !== crop.width ||
      next.height !== crop.height
    ) {
      onCropChange(next);
    }
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const session = dragRef.current;
    if (!session || event.pointerId !== session.pointerId) return;
    dragRef.current = null;
    setActiveMode(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (event.type === 'pointerup' && rect) {
      setHoverMode(
        hitTestCrop(
          event.clientX - rect.left,
          event.clientY - rect.top,
          selection,
          HIT_RADIUS,
        ),
      );
    }
  };

  const handleLostPointerCapture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
      setActiveMode(null);
    }
  };

  const handlePointerLeave = () => {
    if (!dragRef.current) setHoverMode(null);
  };

  // Keyboard shortcuts: W/A/S/D move the selection, Shift multiplies the step
  // by 10, Ctrl/Cmd + arrow keys resize it. Ctrl/Cmd + W/A/S/D are browser
  // shortcuts (close tab / select all / save / bookmark), so resizing stays on
  // the arrow keys and those modifier combos are left to the browser.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.altKey) return;
      const hasModifier = event.ctrlKey || event.metaKey;
      const moveDirection = hasModifier
        ? undefined
        : (MOVE_CODE_DIRECTIONS[event.code] ?? MOVE_KEY_DIRECTIONS[event.key.toLowerCase()]);
      const resizeDirection = hasModifier
        ? RESIZE_ARROW_DIRECTIONS[event.key]
        : undefined;
      const direction = moveDirection ?? resizeDirection;
      if (!direction) return;
      if (isTextEntryTarget(event.target) || dragRef.current) return;

      // Capture phase: handle before React/antd widgets (e.g. the format
      // Segmented radio group) can react to the same keys.
      event.preventDefault();
      event.stopPropagation();
      const step = event.shiftKey ? NUDGE_LARGE_STEP : NUDGE_STEP;
      const mode = moveDirection ? 'move' : 'resize';
      const { minWidth, minHeight } = getMinCropSize(image.width, image.height, viewScale);
      const next = nudgeCrop(
        crop,
        direction,
        step,
        mode,
        image.width,
        image.height,
        ratio,
        minWidth,
        minHeight,
      );

      if (
        next.x === crop.x &&
        next.y === crop.y &&
        next.width === crop.width &&
        next.height === crop.height
      ) {
        // Explain why nothing moved instead of failing silently.
        if (mode === 'move') {
          const fillsImage = crop.width === image.width && crop.height === image.height;
          showHint(
            fillsImage
              ? tr('当前选区铺满整张图片，先用 Ctrl / ⌘ + ← ↑ ↓ → 或拖动手柄缩小后再移动')
              : tr('选区已到达图片边缘'),
          );
        } else {
          const growing = direction === 'right' || direction === 'down';
          showHint(growing ? tr('选区已到达图片边缘') : tr('选区已达到最小尺寸'));
        }
        return;
      }

      clearHint();
      onCropChange(next);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [crop, image.width, image.height, ratio, viewScale, onCropChange]);

  const cursor = activeMode
    ? activeMode === 'move'
      ? 'grabbing'
      : cursorForMode(activeMode)
    : cursorForMode(hoverMode);

  const right = selection.x + selection.width;
  const bottom = selection.y + selection.height;
  const midX = selection.x + selection.width / 2;
  const midY = selection.y + selection.height / 2;

  const handles: Array<{ id: HandleId; x: number; y: number }> = [
    { id: 'nw', x: selection.x, y: selection.y },
    { id: 'n', x: midX, y: selection.y },
    { id: 'ne', x: right, y: selection.y },
    { id: 'e', x: right, y: midY },
    { id: 'se', x: right, y: bottom },
    { id: 's', x: midX, y: bottom },
    { id: 'sw', x: selection.x, y: bottom },
    { id: 'w', x: selection.x, y: midY },
  ];

  const showGrid = shape === 'rect' && selection.width >= 48 && selection.height >= 48;
  const cornerRatio = clamp(cornerRadius / 100, 0, 0.5);
  const badgeLeft = clamp(selection.x + 8, 6, Math.max(6, stageWidth - 104));
  const badgeTop = clamp(selection.y + 8, 6, Math.max(6, stageHeight - 32));

  // Custom canvas paths for the mask and outline (shared with the exporter).
  const drawMask = (context: unknown) => {
    const native = nativeContextOf(context);
    native.save();
    native.beginPath();
    native.rect(0, 0, stageWidth, stageHeight);
    traceCropShape(native, selection.x, selection.y, selection.width, selection.height, shape, cornerRatio);
    native.fillStyle = MASK_COLOR;
    native.fill('evenodd');
    native.restore();
  };

  const drawOutline = (context: unknown) => {
    const native = nativeContextOf(context);
    native.save();
    native.beginPath();
    traceCropShape(native, selection.x, selection.y, selection.width, selection.height, shape, cornerRatio);
    native.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    native.lineWidth = 3;
    native.stroke();
    native.beginPath();
    traceCropShape(native, selection.x, selection.y, selection.width, selection.height, shape, cornerRatio);
    native.strokeStyle = '#ffffff';
    native.lineWidth = 1.5;
    native.stroke();
    native.restore();
  };

  return (
    <div
      ref={wrapperRef}
      className="image-crop-viewport"
      style={{ cursor }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerLeave={handlePointerLeave}
      onLostPointerCapture={handleLostPointerCapture}
    >
      {hasStage && (
        <>
          <Stage width={stageWidth} height={stageHeight}>
            <Layer listening={false}>
              <KonvaImage
                image={image.element}
                x={imageX}
                y={imageY}
                width={displayWidth}
                height={displayHeight}
              />

              {/* Dimmed area outside the crop shape (even-odd hole across the stage). */}
              <Shape sceneFunc={drawMask} />
              {/* Shape outline: dark halo + crisp white line for contrast. */}
              <Shape sceneFunc={drawOutline} />

              {showGrid && (
                <>
                  <Line
                    points={[
                      selection.x + selection.width / 3,
                      selection.y,
                      selection.x + selection.width / 3,
                      bottom,
                    ]}
                    stroke="rgba(255, 255, 255, 0.6)"
                    strokeWidth={1}
                  />
                  <Line
                    points={[
                      selection.x + (selection.width * 2) / 3,
                      selection.y,
                      selection.x + (selection.width * 2) / 3,
                      bottom,
                    ]}
                    stroke="rgba(255, 255, 255, 0.6)"
                    strokeWidth={1}
                  />
                  <Line
                    points={[
                      selection.x,
                      selection.y + selection.height / 3,
                      right,
                      selection.y + selection.height / 3,
                    ]}
                    stroke="rgba(255, 255, 255, 0.6)"
                    strokeWidth={1}
                  />
                  <Line
                    points={[
                      selection.x,
                      selection.y + (selection.height * 2) / 3,
                      right,
                      selection.y + (selection.height * 2) / 3,
                    ]}
                    stroke="rgba(255, 255, 255, 0.6)"
                    strokeWidth={1}
                  />
                </>
              )}

              {handles.map((handle) => (
                <Rect
                  key={handle.id}
                  x={handle.x - HANDLE_SIZE / 2}
                  y={handle.y - HANDLE_SIZE / 2}
                  width={HANDLE_SIZE}
                  height={HANDLE_SIZE}
                  fill="#ffffff"
                  stroke={IMAGE_ACCENT}
                  strokeWidth={2}
                  cornerRadius={2}
                  shadowColor="rgba(15, 23, 42, 0.35)"
                  shadowBlur={3}
                  shadowOffsetY={1}
                />
              ))}
            </Layer>
          </Stage>
          <div className="image-crop-badge" style={{ left: badgeLeft, top: badgeTop }}>
            {crop.width} × {crop.height}
          </div>
          {hint && (
            <div className="image-crop-hint-anchor">
              <motion.div
                className="image-crop-hint"
                role="status"
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 26 }}
              >
                {hint}
              </motion.div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
