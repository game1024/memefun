import { tr } from '@/i18n';

import type { CropRect, RatioPresetId } from './types';

export type HandleId = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
export type DragMode = 'move' | HandleId;
export type NudgeDirection = 'left' | 'right' | 'up' | 'down';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RatioOption {
  id: RatioPresetId;
  label: string;
  ratio: number | null;
}

/** Minimum crop edge length in on-screen pixels so the handles stay usable. */
const MIN_CROP_DISPLAY_PX = 24;

export const MAX_OUTPUT_DIMENSION = 16384;
/** Roughly 40 megapixels keeps canvas memory within a few hundred MB. */
export const MAX_OUTPUT_PIXELS = 40_000_000;

export const RATIO_OPTIONS: RatioOption[] = [
  { id: 'free', label: '自由', ratio: null },
  { id: 'original', label: '原始', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Returns the locked aspect ratio (width / height) for a preset, or null when free. */
export function getRatioValue(
  id: RatioPresetId,
  imageWidth: number,
  imageHeight: number,
): number | null {
  if (id === 'free') return null;
  if (id === 'original') return imageHeight > 0 ? imageWidth / imageHeight : null;
  const option = RATIO_OPTIONS.find((item) => item.id === id);
  return option?.ratio ?? null;
}

export function normalizeCrop(crop: Rect, imageWidth: number, imageHeight: number): CropRect {
  const width = clamp(Math.round(crop.width), 1, imageWidth);
  const height = clamp(Math.round(crop.height), 1, imageHeight);
  const x = clamp(Math.round(crop.x), 0, imageWidth - width);
  const y = clamp(Math.round(crop.y), 0, imageHeight - height);
  return { x, y, width, height };
}

export function isFullCrop(crop: CropRect, imageWidth: number, imageHeight: number): boolean {
  return crop.x === 0 && crop.y === 0 && crop.width === imageWidth && crop.height === imageHeight;
}

/** Largest centered rectangle with `ratio` that fits inside `crop`. */
export function fitRatio(
  crop: CropRect,
  ratio: number,
  imageWidth: number,
  imageHeight: number,
): CropRect {
  let width = crop.width;
  let height = width / ratio;
  if (height > crop.height) {
    height = crop.height;
    width = height * ratio;
  }
  const roundedWidth = Math.max(1, Math.round(width));
  const roundedHeight = Math.max(1, Math.round(height));
  return normalizeCrop(
    {
      x: crop.x + (crop.width - roundedWidth) / 2,
      y: crop.y + (crop.height - roundedHeight) / 2,
      width: roundedWidth,
      height: roundedHeight,
    },
    imageWidth,
    imageHeight,
  );
}

export function moveCrop(
  start: CropRect,
  deltaX: number,
  deltaY: number,
  imageWidth: number,
  imageHeight: number,
): CropRect {
  return {
    x: clamp(Math.round(start.x + deltaX), 0, imageWidth - start.width),
    y: clamp(Math.round(start.y + deltaY), 0, imageHeight - start.height),
    width: start.width,
    height: start.height,
  };
}

export function getMinCropSize(
  imageWidth: number,
  imageHeight: number,
  viewScale: number,
): { minWidth: number; minHeight: number } {
  const scale = viewScale > 0 ? viewScale : 1;
  return {
    minWidth: Math.min(imageWidth, Math.max(1, Math.ceil(MIN_CROP_DISPLAY_PX / scale))),
    minHeight: Math.min(imageHeight, Math.max(1, Math.ceil(MIN_CROP_DISPLAY_PX / scale))),
  };
}

/**
 * Keyboard nudge/resize in source-image pixels.
 *
 * - 'move' shifts the whole selection by `step` in the arrow direction,
 *   clamped to the image.
 * - 'resize' keeps the top-left corner fixed: left/right change the width and
 *   up/down change the height. With a locked `ratio` the other dimension is
 *   derived so the aspect ratio is preserved; shrinking respects the same
 *   minimum size as pointer resizing.
 */
export function nudgeCrop(
  start: CropRect,
  direction: NudgeDirection,
  step: number,
  mode: 'move' | 'resize',
  imageWidth: number,
  imageHeight: number,
  ratio: number | null,
  minWidth: number,
  minHeight: number,
): CropRect {
  const delta = Math.max(1, Math.round(Number.isFinite(step) ? step : 1));
  const horizontal = direction === 'left' || direction === 'right';
  const sign = direction === 'right' || direction === 'down' ? 1 : -1;

  if (mode === 'move') {
    return moveCrop(
      start,
      horizontal ? sign * delta : 0,
      horizontal ? 0 : sign * delta,
      imageWidth,
      imageHeight,
    );
  }

  const maxW = Math.max(1, imageWidth - start.x);
  const maxH = Math.max(1, imageHeight - start.y);
  const minW = Math.min(minWidth, start.width);
  const minH = Math.min(minHeight, start.height);

  if (ratio === null) {
    const width = horizontal
      ? clamp(start.width + sign * delta, minW, maxW)
      : start.width;
    const height = horizontal
      ? start.height
      : clamp(start.height + sign * delta, minH, maxH);
    return { x: start.x, y: start.y, width: Math.round(width), height: Math.round(height) };
  }

  const loW = Math.min(start.width, Math.max(minW, minH * ratio));
  const loH = Math.min(start.height, Math.max(minH, minW / ratio));
  const hiW = Math.max(start.width, Math.min(maxW, maxH * ratio));
  const hiH = Math.max(start.height, Math.min(maxH, maxW / ratio));

  let width: number;
  let height: number;
  if (horizontal) {
    width = clamp(start.width + sign * delta, loW, hiW);
    height = width / ratio;
  } else {
    height = clamp(start.height + sign * delta, loH, hiH);
    width = height * ratio;
  }

  let w = Math.max(1, Math.round(width));
  let h = Math.max(1, Math.round(height));
  // Rounding may push past the image edge; shrink the other axis to fit.
  if (w > maxW) {
    w = Math.max(1, Math.floor(maxW));
    h = Math.max(1, Math.round(w / ratio));
  }
  if (h > maxH) {
    h = Math.max(1, Math.floor(maxH));
    w = Math.max(1, Math.round(h * ratio));
  }
  if (w > maxW) w = Math.max(1, Math.floor(maxW));
  if (h > maxH) h = Math.max(1, Math.floor(maxH));
  return { x: start.x, y: start.y, width: w, height: h };
}

/**
 * Resizes the crop rectangle for a pointer drag in source-image coordinates.
 *
 * - Corner handles are anchored at the opposite corner.
 * - Edge handles keep the opposite edge fixed; with a locked ratio they scale
 *   proportionally around the perpendicular center.
 * - With `centered` (Alt held) every handle scales symmetrically around the
 *   crop center instead: the opposite edge / corner moves by the same amount,
 *   the center stays put, and growth stops at the nearer image edge. Edge
 *   handles only change their own axis unless `ratio` is locked.
 * - `ratio` locks the width / height ratio; null allows free resizing.
 */
export function resizeCrop(
  start: CropRect,
  handle: HandleId,
  pointerX: number,
  pointerY: number,
  imageWidth: number,
  imageHeight: number,
  ratio: number | null,
  minWidth: number,
  minHeight: number,
  centered = false,
): CropRect {
  const px = clamp(pointerX, 0, imageWidth);
  const py = clamp(pointerY, 0, imageHeight);
  // Never force a crop larger than it already is when growing is not intended.
  const minW = Math.min(minWidth, start.width);
  const minH = Math.min(minHeight, start.height);

  const horizontal = handle.includes('e') ? 'e' : handle.includes('w') ? 'w' : null;
  const vertical = handle.includes('s') ? 's' : handle.includes('n') ? 'n' : null;

  if (centered) {
    const centerX = start.x + start.width / 2;
    const centerY = start.y + start.height / 2;
    // Symmetric growth is capped by the nearer of the two opposite image edges.
    const maxW = Math.max(1, 2 * Math.min(centerX, imageWidth - centerX));
    const maxH = Math.max(1, 2 * Math.min(centerY, imageHeight - centerY));
    const wantW =
      horizontal === null ? 0 : 2 * (horizontal === 'e' ? px - centerX : centerX - px);
    const wantH = vertical === null ? 0 : 2 * (vertical === 's' ? py - centerY : centerY - py);

    if (ratio === null) {
      const width =
        horizontal === null ? start.width : Math.round(clamp(wantW, Math.min(minW, maxW), maxW));
      const height =
        vertical === null ? start.height : Math.round(clamp(wantH, Math.min(minH, maxH), maxH));
      return normalizeCrop(
        {
          x: horizontal === null ? start.x : centerX - width / 2,
          y: vertical === null ? start.y : centerY - height / 2,
          width,
          height,
        },
        imageWidth,
        imageHeight,
      );
    }

    const lo = Math.max(minW, minH * ratio);
    const hi = Math.max(1, Math.min(maxW, maxH * ratio));
    // Corners follow whichever axis demands the larger size; edge handles only
    // their own axis. A vertical edge handle drives the height via width = h * ratio.
    let wanted: number;
    if (horizontal !== null && vertical !== null) {
      wanted = Math.max(wantW, wantH * ratio);
    } else if (horizontal !== null) {
      wanted = wantW;
    } else {
      wanted = wantH * ratio;
    }
    const width = Math.round(clamp(wanted, Math.min(lo, hi), hi));
    const height = Math.max(1, Math.round(width / ratio));
    return normalizeCrop(
      { x: centerX - width / 2, y: centerY - height / 2, width, height },
      imageWidth,
      imageHeight,
    );
  }

  if (horizontal !== null && vertical !== null) {
    const east = horizontal === 'e';
    const south = vertical === 's';
    const anchorX = east ? start.x : start.x + start.width;
    const anchorY = south ? start.y : start.y + start.height;
    const maxW = Math.max(1, east ? imageWidth - anchorX : anchorX);
    const maxH = Math.max(1, south ? imageHeight - anchorY : anchorY);
    const wantW = east ? px - anchorX : anchorX - px;
    const wantH = south ? py - anchorY : anchorY - py;

    if (ratio !== null) {
      const lo = Math.max(minW, minH * ratio);
      const hi = Math.max(1, Math.min(maxW, maxH * ratio));
      const width = Math.round(clamp(Math.max(wantW, wantH * ratio), Math.min(lo, hi), hi));
      const height = Math.max(1, Math.round(width / ratio));
      return normalizeCrop(
        {
          x: east ? anchorX : anchorX - width,
          y: south ? anchorY : anchorY - height,
          width,
          height,
        },
        imageWidth,
        imageHeight,
      );
    }

    const width = Math.round(clamp(wantW, Math.min(minW, maxW), maxW));
    const height = Math.round(clamp(wantH, Math.min(minH, maxH), maxH));
    return normalizeCrop(
      {
        x: east ? anchorX : anchorX - width,
        y: south ? anchorY : anchorY - height,
        width,
        height,
      },
      imageWidth,
      imageHeight,
    );
  }

  if (horizontal !== null) {
    if (ratio === null) {
      if (horizontal === 'e') {
        const maxW = Math.max(1, imageWidth - start.x);
        const width = Math.round(clamp(px - start.x, Math.min(minW, maxW), maxW));
        return normalizeCrop({ ...start, width }, imageWidth, imageHeight);
      }
      const right = start.x + start.width;
      const width = Math.round(clamp(right - px, Math.min(minW, right), right));
      return normalizeCrop(
        { x: right - width, y: start.y, width, height: start.height },
        imageWidth,
        imageHeight,
      );
    }

    const centerY = start.y + start.height / 2;
    const maxHByCenter = 2 * Math.min(centerY, imageHeight - centerY);
    const lo = Math.max(minW, minH * ratio);

    if (horizontal === 'e') {
      const left = start.x;
      const hi = Math.max(1, Math.min(imageWidth - left, maxHByCenter * ratio));
      const width = Math.round(clamp(px - left, Math.min(lo, hi), hi));
      const height = Math.max(1, Math.round(width / ratio));
      return normalizeCrop(
        { x: left, y: centerY - height / 2, width, height },
        imageWidth,
        imageHeight,
      );
    }

    const right = start.x + start.width;
    const hi = Math.max(1, Math.min(right, maxHByCenter * ratio));
    const width = Math.round(clamp(right - px, Math.min(lo, hi), hi));
    const height = Math.max(1, Math.round(width / ratio));
    return normalizeCrop(
      { x: right - width, y: centerY - height / 2, width, height },
      imageWidth,
      imageHeight,
    );
  }

  // Vertical edge handles ('n' / 's').
  if (ratio === null) {
    if (vertical === 's') {
      const maxH = Math.max(1, imageHeight - start.y);
      const height = Math.round(clamp(py - start.y, Math.min(minH, maxH), maxH));
      return normalizeCrop({ ...start, height }, imageWidth, imageHeight);
    }
    const bottom = start.y + start.height;
    const height = Math.round(clamp(bottom - py, Math.min(minH, bottom), bottom));
    return normalizeCrop(
      { x: start.x, y: bottom - height, width: start.width, height },
      imageWidth,
      imageHeight,
    );
  }

  const centerX = start.x + start.width / 2;
  const maxWByCenter = 2 * Math.min(centerX, imageWidth - centerX);
  const lo = Math.max(minH, minW / ratio);

  if (vertical === 's') {
    const top = start.y;
    const hi = Math.max(1, Math.min(imageHeight - top, maxWByCenter / ratio));
    const height = Math.round(clamp(py - top, Math.min(lo, hi), hi));
    const width = Math.max(1, Math.round(height * ratio));
    return normalizeCrop(
      { x: centerX - width / 2, y: top, width, height },
      imageWidth,
      imageHeight,
    );
  }

  const bottom = start.y + start.height;
  const hi = Math.max(1, Math.min(bottom, maxWByCenter / ratio));
  const height = Math.round(clamp(bottom - py, Math.min(lo, hi), hi));
  const width = Math.max(1, Math.round(height * ratio));
  return normalizeCrop(
    { x: centerX - width / 2, y: bottom - height, width, height },
    imageWidth,
    imageHeight,
  );
}

/** Hit-tests stage-space coordinates against crop handles first, then the crop body. */
export function hitTestCrop(
  px: number,
  py: number,
  rect: Rect,
  hitRadius = 13,
): DragMode | null {
  const right = rect.x + rect.width;
  const bottom = rect.y + rect.height;
  const midX = rect.x + rect.width / 2;
  const midY = rect.y + rect.height / 2;
  const anchors: Array<[HandleId, number, number]> = [
    ['nw', rect.x, rect.y],
    ['ne', right, rect.y],
    ['se', right, bottom],
    ['sw', rect.x, bottom],
    ['n', midX, rect.y],
    ['e', right, midY],
    ['s', midX, bottom],
    ['w', rect.x, midY],
  ];
  for (const [id, x, y] of anchors) {
    if (Math.abs(px - x) <= hitRadius && Math.abs(py - y) <= hitRadius) return id;
  }
  if (px >= rect.x && px <= right && py >= rect.y && py <= bottom) return 'move';
  return null;
}

export function cursorForMode(mode: DragMode | null): string {
  switch (mode) {
    case 'move':
      return 'grab';
    case 'n':
    case 's':
      return 'ns-resize';
    case 'e':
    case 'w':
      return 'ew-resize';
    case 'nw':
    case 'se':
      return 'nwse-resize';
    case 'ne':
    case 'sw':
      return 'nesw-resize';
    default:
      return 'default';
  }
}

export function clampOutputDimension(value: number): number {
  return clamp(Math.round(Number.isFinite(value) ? value : 1), 1, MAX_OUTPUT_DIMENSION);
}

export function deriveOutputHeight(width: number, crop: CropRect): number {
  return clampOutputDimension((width * crop.height) / crop.width);
}

export function deriveOutputWidth(height: number, crop: CropRect): number {
  return clampOutputDimension((height * crop.width) / crop.height);
}

export function validateOutputSize(width: number, height: number): string | null {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    return tr('输出尺寸需大于 0');
  }
  if (width > MAX_OUTPUT_DIMENSION || height > MAX_OUTPUT_DIMENSION) {
    return tr('单边最大支持 {{max}}px', { max: MAX_OUTPUT_DIMENSION });
  }
  if (width * height > MAX_OUTPUT_PIXELS) {
    return tr('image.maxPixels', {
      defaultValue: `输出总像素不能超过 ${MAX_OUTPUT_PIXELS / 10_000} 万像素，请调小尺寸`,
      mp: MAX_OUTPUT_PIXELS / 1_000_000,
    });
  }
  return null;
}
