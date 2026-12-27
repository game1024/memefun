import { tr } from '@/i18n';
import { formatTimestamp } from '@/shared/lib/format';

import { FORMAT_EXTENSION, FORMAT_MIME, getRatio } from './defaults';
import type { DividerHighlight } from './resize';
import { HEART_PATH_DATA, type CollageTemplate, type HeartStyle, type TemplateCell } from './templates';
import type {
  CanvasRatio,
  CollageExportFormat,
  CollageFit,
  CollageImage,
  CollageMode,
  CollageSettings,
  ImageRotation,
  Size,
  StitchDirection,
} from './types';

/** Lossy formats encode at high quality; the collage mixes many photos. */
const EXPORT_QUALITY = 0.95;

/**
 * Selected-cell outline width relative to the canvas short side (preview only).
 * The stroke is clipped to the cell itself (inner outline), so cells touching
 * the canvas edge show the same visible width as interior edges.
 */
const SELECTION_LINE_RATIO = 0.0065;

/**
 * Divider grab-handle metrics (preview only): a wide pill centered on each
 * draggable interval, noticeably thicker than a cell border.
 * Thickness is relative to the canvas short side; length to the interval.
 */
export const DIVIDER_HANDLE_THICKNESS = 0.022;
const DIVIDER_HANDLE_LENGTH_FACTOR = 0.5;
const DIVIDER_HANDLE_MIN_LENGTH = 0.1;
const DIVIDER_HANDLE_MAX_LENGTH = 0.36;

/** Canvas safety limits for long-image stitch output. */
const MAX_STITCH_EDGE = 16384;
const MAX_STITCH_PIXELS = 36_000_000;

/** Heart silhouettes in a 100x100 box (stretched into each cell's bbox). */
const heartBasePaths: Partial<Record<HeartStyle, Path2D>> = {};

function getHeartBasePath(style: HeartStyle): Path2D {
  let path = heartBasePaths[style];
  if (!path) {
    path = new Path2D(HEART_PATH_DATA[style]);
    heartBasePaths[style] = path;
  }
  return path;
}

function buildHeartPath(style: HeartStyle, x: number, y: number, w: number, h: number): Path2D {
  const path = new Path2D();
  path.addPath(getHeartBasePath(style), new DOMMatrix([w / 100, 0, 0, h / 100, x, y]));
  return path;
}

function clampPan(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-1, Math.min(1, value));
}

export function normalizeRotation(value: number): ImageRotation {
  const normalized = ((Math.round(value / 90) * 90) % 360 + 360) % 360;
  return normalized as ImageRotation;
}

/* -------------------------------------------------------------------------- */
/* Collage geometry                                                            */
/* -------------------------------------------------------------------------- */

export interface CollageStyle {
  gap: number;
  margin: number;
  radius: number;
  background: string;
  fit: CollageFit;
}

export interface CellGeometry {
  path: Path2D;
  /** Bounding box in canvas pixels. */
  x: number;
  y: number;
  w: number;
  h: number;
}

const EDGE_EPSILON = 1e-6;

function addRoundedRect(
  path: Path2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  if (r <= 0) {
    path.rect(x, y, width, height);
    return;
  }
  path.moveTo(x + r, y);
  path.arcTo(x + width, y, x + width, y + height, r);
  path.arcTo(x + width, y + height, x, y + height, r);
  path.arcTo(x, y + height, x, y, r);
  path.arcTo(x, y, x + width, y, r);
  path.closePath();
}

/**
 * Builds clip paths / bounding boxes for every cell in canvas pixels. Margin
 * shrinks the whole layout into the canvas; gap insets rect cells on interior
 * edges; radius rounds rect cells. Polygon and heart cells follow margin only.
 */
export function buildCellGeometries(
  template: CollageTemplate,
  width: number,
  height: number,
  style: Pick<CollageStyle, 'gap' | 'margin' | 'radius'>,
): CellGeometry[] {
  const shortSide = Math.min(width, height);
  const marginPx = (style.margin / 100) * shortSide;
  const gapPx = (style.gap / 100) * shortSide;
  const innerWidth = Math.max(1, width - marginPx * 2);
  const innerHeight = Math.max(1, height - marginPx * 2);

  const mapX = (nx: number) => marginPx + nx * innerWidth;
  const mapY = (ny: number) => marginPx + ny * innerHeight;

  return template.cells.map((cell: TemplateCell) => {
    if (cell.kind === 'rect') {
      const insetLeft = cell.x <= EDGE_EPSILON ? 0 : gapPx / 2;
      const insetRight = cell.x + cell.w >= 1 - EDGE_EPSILON ? 0 : gapPx / 2;
      const insetTop = cell.y <= EDGE_EPSILON ? 0 : gapPx / 2;
      const insetBottom = cell.y + cell.h >= 1 - EDGE_EPSILON ? 0 : gapPx / 2;

      const x = mapX(cell.x) + insetLeft;
      const y = mapY(cell.y) + insetTop;
      const w = Math.max(1, cell.w * innerWidth - insetLeft - insetRight);
      const h = Math.max(1, cell.h * innerHeight - insetTop - insetBottom);
      const r = (style.radius / 100) * Math.min(w, h);
      const path = new Path2D();
      addRoundedRect(path, x, y, w, h, r);
      return { path, x, y, w, h };
    }

    if (cell.kind === 'poly') {
      const path = new Path2D();
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      cell.points.forEach(([nx, ny], index) => {
        const px = mapX(nx);
        const py = mapY(ny);
        if (index === 0) path.moveTo(px, py);
        else path.lineTo(px, py);
        minX = Math.min(minX, px);
        minY = Math.min(minY, py);
        maxX = Math.max(maxX, px);
        maxY = Math.max(maxY, py);
      });
      path.closePath();
      return { path, x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) };
    }

    const x = mapX(cell.x);
    const y = mapY(cell.y);
    const w = Math.max(1, cell.w * innerWidth);
    const h = Math.max(1, cell.h * innerHeight);
    const path = buildHeartPath(cell.heart, x, y, w, h);
    return { path, x, y, w, h };
  });
}

/* -------------------------------------------------------------------------- */
/* Image transforms                                                            */
/* -------------------------------------------------------------------------- */

export interface OrientedSize {
  width: number;
  height: number;
}

/** Natural image size after applying the per-image rotation. */
export function getOrientedSize(image: CollageImage): OrientedSize {
  const rotation = normalizeRotation(image.rotation);
  const quarter = rotation === 90 || rotation === 270;
  return quarter
    ? { width: image.height, height: image.width }
    : { width: image.width, height: image.height };
}

export interface PanSlack {
  /** Overflow of the drawn image beyond the cell (image-local axes), in pixels. */
  slackX: number;
  slackY: number;
}

/** Available cover overflow for the current cell box, in image-local axes. */
export function getPanSlack(
  image: CollageImage,
  boxWidth: number,
  boxHeight: number,
  fit: CollageFit,
): PanSlack {
  if (fit !== 'cover') return { slackX: 0, slackY: 0 };
  const iw = image.element.naturalWidth || image.width;
  const ih = image.element.naturalHeight || image.height;
  if (!iw || !ih) return { slackX: 0, slackY: 0 };
  const rotation = normalizeRotation(image.rotation);
  const quarter = rotation === 90 || rotation === 270;
  const localBoxW = quarter ? boxHeight : boxWidth;
  const localBoxH = quarter ? boxWidth : boxHeight;
  const scale = Math.max(localBoxW / iw, localBoxH / ih);
  return {
    slackX: Math.max(0, iw * scale - localBoxW),
    slackY: Math.max(0, ih * scale - localBoxH),
  };
}

/**
 * Converts a pointer delta (canvas / preview pixels) into the image's local
 * axes, undoing rotation and flips so dragging always follows the pointer.
 */
export function screenDeltaToImageLocal(
  dx: number,
  dy: number,
  image: Pick<CollageImage, 'rotation' | 'flipX' | 'flipY'>,
): { dx: number; dy: number } {
  const rotation = normalizeRotation(image.rotation);
  const cos = rotation === 0 ? 1 : rotation === 180 ? -1 : 0;
  const sin = rotation === 90 ? 1 : rotation === 270 ? -1 : 0;
  let lx = cos * dx + sin * dy;
  let ly = -sin * dx + cos * dy;
  if (image.flipX) lx = -lx;
  if (image.flipY) ly = -ly;
  return { dx: lx, dy: ly };
}

/**
 * Draws an image inside a box (unclipped; the caller sets the clip) applying
 * rotation, flips and the in-cell pan offset.
 */
function drawImageTransformed(
  ctx: CanvasRenderingContext2D,
  image: CollageImage,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  fit: CollageFit,
): void {
  const element = image.element;
  const iw = element.naturalWidth || element.width;
  const ih = element.naturalHeight || element.height;
  if (!iw || !ih) return;

  const rotation = normalizeRotation(image.rotation);
  const quarter = rotation === 90 || rotation === 270;
  const localBoxW = quarter ? boxH : boxW;
  const localBoxH = quarter ? boxW : boxH;

  ctx.save();
  ctx.translate(boxX + boxW / 2, boxY + boxH / 2);
  if (rotation !== 0) ctx.rotate((rotation * Math.PI) / 180);
  if (image.flipX || image.flipY) ctx.scale(image.flipX ? -1 : 1, image.flipY ? -1 : 1);

  const x = -localBoxW / 2;
  const y = -localBoxH / 2;

  if (fit === 'cover') {
    const scale = Math.max(localBoxW / iw, localBoxH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const slackX = Math.max(0, dw - localBoxW);
    const slackY = Math.max(0, dh - localBoxH);
    const dx = x - slackX / 2 + (clampPan(image.panX) * slackX) / 2;
    const dy = y - slackY / 2 + (clampPan(image.panY) * slackY) / 2;
    ctx.drawImage(element, dx, dy, dw, dh);
  } else {
    const scale = Math.min(localBoxW / iw, localBoxH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(element, x + (localBoxW - dw) / 2, y + (localBoxH - dh) / 2, dw, dh);
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Collage drawing                                                             */
/* -------------------------------------------------------------------------- */

export interface DrawCollageOptions {
  ctx: CanvasRenderingContext2D;
  template: CollageTemplate;
  images: CollageImage[];
  width: number;
  height: number;
  style: CollageStyle;
  /** Preview-only highlight of the selected cell. */
  selectedIndex?: number | null;
  /** Preview-only highlight of the drop target while dragging to swap. */
  dropTargetIndex?: number | null;
  /** Preview-only highlight of the divider line being hovered / dragged. */
  highlightDivider?: DividerHighlight | null;
  /** Accent color for the selection outlines. */
  selectionColor?: string;
}

function strokeCellGeometry(
  ctx: CanvasRenderingContext2D,
  geometry: CellGeometry,
  color: string,
  lineWidth: number,
  dashed = false,
): void {
  ctx.save();
  // Clip to the cell path: the stroke becomes an inner outline of uniform
  // visible width on all edges. Without this, half of the stroke on edges
  // lying on the canvas boundary is clipped away and looks thinner than
  // interior edges (which straddle into the neighbouring cell).
  ctx.clip(geometry.path);
  ctx.lineJoin = 'round';
  if (dashed) ctx.setLineDash([lineWidth * 2.2, lineWidth * 1.6]);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = lineWidth * 2;
  ctx.stroke(geometry.path);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke(geometry.path);
  ctx.restore();
}

/**
 * Draws the collage onto a 2D context. Shared by the live preview canvas and
 * the high-resolution export so both always match.
 */
export function drawCollage(options: DrawCollageOptions): void {
  const {
    ctx,
    template,
    images,
    width,
    height,
    style,
    selectedIndex = null,
    dropTargetIndex = null,
    highlightDivider = null,
    selectionColor = '#9bd926',
  } = options;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = style.background;
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const geometries = buildCellGeometries(template, width, height, style);

  geometries.forEach((geometry, index) => {
    const image = images[index];
    if (!image) return;
    ctx.save();
    ctx.clip(geometry.path);
    drawImageTransformed(ctx, image, geometry.x, geometry.y, geometry.w, geometry.h, style.fit);
    ctx.restore();
  });

  const lineWidth = Math.max(1.5, Math.min(width, height) * SELECTION_LINE_RATIO);
  if (dropTargetIndex != null && dropTargetIndex !== selectedIndex) {
    const target = geometries[dropTargetIndex];
    if (target) strokeCellGeometry(ctx, target, selectionColor, lineWidth, true);
  }
  if (selectedIndex != null) {
    const selected = geometries[selectedIndex];
    if (selected) strokeCellGeometry(ctx, selected, selectionColor, lineWidth);
  }

  if (highlightDivider) {
    // The divider handle lives in normalized content coordinates (inside margin).
    const shortSide = Math.min(width, height);
    const marginPx = (style.margin / 100) * shortSide;
    const contentWidth = Math.max(1, width - marginPx * 2);
    const contentHeight = Math.max(1, height - marginPx * 2);
    const mapX = (nx: number) => marginPx + nx * contentWidth;
    const mapY = (ny: number) => marginPx + ny * contentHeight;
    // Wide pill handle: clearly thicker than a cell border, centered on each
    // draggable edge interval so long dividers get one grab bar in the middle.
    const thickness = Math.max(3, shortSide * DIVIDER_HANDLE_THICKNESS);
    const handlePath = new Path2D();
    for (const [a, b] of highlightDivider.intervals) {
      const length = b - a;
      if (length <= 0) continue;
      const handleLength = Math.min(
        length,
        Math.min(
          DIVIDER_HANDLE_MAX_LENGTH,
          Math.max(DIVIDER_HANDLE_MIN_LENGTH, length * DIVIDER_HANDLE_LENGTH_FACTOR),
        ),
      );
      const center = (a + b) / 2;
      const startNorm = center - handleLength / 2;
      const endNorm = center + handleLength / 2;
      if (highlightDivider.axis === 'vertical') {
        const cx = mapX(highlightDivider.coord);
        const y0 = mapY(startNorm);
        const y1 = mapY(endNorm);
        addRoundedRect(
          handlePath,
          cx - thickness / 2,
          y0,
          thickness,
          Math.max(thickness, y1 - y0),
          thickness / 2,
        );
      } else {
        const cy = mapY(highlightDivider.coord);
        const x0 = mapX(startNorm);
        const x1 = mapX(endNorm);
        addRoundedRect(
          handlePath,
          x0,
          cy - thickness / 2,
          Math.max(thickness, x1 - x0),
          thickness,
          thickness / 2,
        );
      }
    }
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.32)';
    ctx.shadowBlur = thickness * 0.6;
    ctx.shadowOffsetY = thickness * 0.08;
    ctx.fillStyle = selectionColor;
    ctx.fill(handlePath);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = Math.max(1, thickness * 0.09);
    ctx.stroke(handlePath);
    ctx.restore();
  }

  ctx.restore();
}

let hitContext: CanvasRenderingContext2D | null = null;

function getHitContext(): CanvasRenderingContext2D {
  if (!hitContext) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    hitContext = ctx;
  }
  return hitContext;
}

/** Returns the index of the cell under a canvas-pixel point, overlay cells first. */
export function hitTestCollage(
  template: CollageTemplate,
  width: number,
  height: number,
  style: Pick<CollageStyle, 'gap' | 'margin' | 'radius'>,
  x: number,
  y: number,
): number | null {
  const geometries = buildCellGeometries(template, width, height, style);
  const ctx = getHitContext();
  for (let i = geometries.length - 1; i >= 0; i -= 1) {
    const geometry = geometries[i]!;
    if (x < geometry.x || x > geometry.x + geometry.w || y < geometry.y || y > geometry.y + geometry.h) {
      continue;
    }
    if (ctx.isPointInPath(geometry.path, x, y)) return i;
  }
  return null;
}

/** Output pixel size for a canvas ratio at the chosen long-edge resolution. */
export function getCollageOutputSize(ratio: CanvasRatio, resolution: number): Size {
  if (ratio.width <= ratio.height) {
    return {
      width: Math.max(1, Math.round((resolution * ratio.width) / ratio.height)),
      height: resolution,
    };
  }
  return {
    width: resolution,
    height: Math.max(1, Math.round((resolution * ratio.height) / ratio.width)),
  };
}

export interface RenderCollageOptions {
  template: CollageTemplate;
  images: CollageImage[];
  settings: Pick<
    CollageSettings,
    'gap' | 'margin' | 'radius' | 'background' | 'fit' | 'resolution' | 'format' | 'ratioId'
  >;
}

export interface RenderedImage {
  blob: Blob;
  /** MIME actually produced (canvas formats fall back to PNG if unsupported). */
  mime: string;
  width: number;
  height: number;
}

async function encodeCanvas(
  canvas: HTMLCanvasElement,
  format: CollageExportFormat,
): Promise<{ blob: Blob; mime: string }> {
  const mime = FORMAT_MIME[format];
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error('Image encoding failed'));
      },
      mime,
      format === 'png' ? undefined : EXPORT_QUALITY,
    );
  });
  return { blob, mime: blob.type || mime };
}

/** Renders the collage at full output resolution and encodes it. */
export async function renderCollage(options: RenderCollageOptions): Promise<RenderedImage> {
  const { template, images, settings } = options;
  const ratio = getRatio(settings.ratioId);
  const { width, height } = getCollageOutputSize(ratio, settings.resolution);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');

  drawCollage({
    ctx,
    template,
    images,
    width,
    height,
    style: {
      gap: settings.gap,
      margin: settings.margin,
      radius: settings.radius,
      background: settings.background,
      fit: settings.fit,
    },
  });

  const { blob, mime } = await encodeCanvas(canvas, settings.format);
  return { blob, mime, width, height };
}

/* -------------------------------------------------------------------------- */
/* Long-image stitch                                                           */
/* -------------------------------------------------------------------------- */

export interface StitchSegment {
  /** Image index. */
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StitchLayout {
  width: number;
  height: number;
  segments: StitchSegment[];
}

/**
 * Stitch geometry: vertical stacks images at a unified width (proportional
 * heights); horizontal lines them up at a unified height (proportional widths).
 * Nothing is cropped; the whole strip is only scaled down if it would exceed
 * canvas limits.
 */
export function computeStitchLayout(
  images: CollageImage[],
  direction: StitchDirection,
): StitchLayout | null {
  if (images.length === 0) return null;
  const sizes = images.map(getOrientedSize);

  if (direction === 'vertical') {
    const width = Math.max(...sizes.map((size) => size.width), 1);
    const heights = sizes.map((size) => (width * size.height) / Math.max(1, size.width));
    const total = heights.reduce((sum, value) => sum + value, 0);
    const scale = Math.min(
      1,
      MAX_STITCH_EDGE / Math.max(1, total),
      Math.sqrt(MAX_STITCH_PIXELS / Math.max(1, width * total)),
    );
    const outWidth = Math.max(1, Math.floor(width * scale));
    const segments: StitchSegment[] = [];
    let y = 0;
    images.forEach((_, index) => {
      const h = Math.max(1, Math.round(heights[index]! * scale));
      segments.push({ index, x: 0, y, w: outWidth, h });
      y += h;
    });
    return { width: outWidth, height: Math.max(1, y), segments };
  }

  const height = Math.max(...sizes.map((size) => size.height), 1);
  const widths = sizes.map((size) => (height * size.width) / Math.max(1, size.height));
  const total = widths.reduce((sum, value) => sum + value, 0);
  const scale = Math.min(
    1,
    MAX_STITCH_EDGE / Math.max(1, total),
    Math.sqrt(MAX_STITCH_PIXELS / Math.max(1, height * total)),
  );
  const outHeight = Math.max(1, Math.floor(height * scale));
  const segments: StitchSegment[] = [];
  let x = 0;
  images.forEach((_, index) => {
    const w = Math.max(1, Math.round(widths[index]! * scale));
    segments.push({ index, x, y: 0, w, h: outHeight });
    x += w;
  });
  return { width: Math.max(1, x), height: outHeight, segments };
}

export interface DrawStitchOptions {
  ctx: CanvasRenderingContext2D;
  layout: StitchLayout;
  images: CollageImage[];
  width: number;
  height: number;
  selectedIndex?: number | null;
  dropTargetIndex?: number | null;
  selectionColor?: string;
}

/** Draws the stitch strip scaled into the given canvas pixel size. */
export function drawStitch(options: DrawStitchOptions): void {
  const {
    ctx,
    layout,
    images,
    width,
    height,
    selectedIndex = null,
    dropTargetIndex = null,
    selectionColor = '#9bd926',
  } = options;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const sx = width / layout.width;
  const sy = height / layout.height;

  for (const segment of layout.segments) {
    const image = images[segment.index];
    if (!image) continue;
    const x = segment.x * sx;
    const y = segment.y * sy;
    const w = segment.w * sx;
    const h = segment.h * sy;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    drawImageTransformed(ctx, image, x, y, w, h, 'cover');
    ctx.restore();
  }

  const lineWidth = Math.max(2, Math.min(width, height) * 0.012);
  const strokeSegment = (segment: StitchSegment, dashed: boolean) => {
    const x = segment.x * sx;
    const y = segment.y * sy;
    const w = segment.w * sx;
    const h = segment.h * sy;
    const inset = lineWidth;
    ctx.save();
    ctx.lineJoin = 'round';
    if (dashed) ctx.setLineDash([lineWidth * 2.2, lineWidth * 1.6]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = lineWidth * 2;
    ctx.strokeRect(x + inset, y + inset, Math.max(0, w - inset * 2), Math.max(0, h - inset * 2));
    ctx.strokeStyle = selectionColor;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(x + inset, y + inset, Math.max(0, w - inset * 2), Math.max(0, h - inset * 2));
    ctx.restore();
  };

  if (dropTargetIndex != null && dropTargetIndex !== selectedIndex) {
    const segment = layout.segments.find((item) => item.index === dropTargetIndex);
    if (segment) strokeSegment(segment, true);
  }
  if (selectedIndex != null) {
    const segment = layout.segments.find((item) => item.index === selectedIndex);
    if (segment) strokeSegment(segment, false);
  }

  ctx.restore();
}

/** Returns the image index under a canvas-pixel point. */
export function hitTestStitch(
  layout: StitchLayout,
  width: number,
  height: number,
  x: number,
  y: number,
): number | null {
  const px = (x / Math.max(1, width)) * layout.width;
  const py = (y / Math.max(1, height)) * layout.height;
  for (let i = layout.segments.length - 1; i >= 0; i -= 1) {
    const segment = layout.segments[i]!;
    if (
      px >= segment.x &&
      px <= segment.x + segment.w &&
      py >= segment.y &&
      py <= segment.y + segment.h
    ) {
      return segment.index;
    }
  }
  return null;
}

/** Renders the stitch strip at full output resolution and encodes it. */
export async function renderStitch(options: {
  images: CollageImage[];
  direction: StitchDirection;
  format: CollageExportFormat;
}): Promise<RenderedImage> {
  const { images, direction, format } = options;
  const layout = computeStitchLayout(images, direction);
  if (!layout) throw new Error('No images to stitch');

  const canvas = document.createElement('canvas');
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');

  drawStitch({ ctx, layout, images, width: layout.width, height: layout.height });

  const { blob, mime } = await encodeCanvas(canvas, format);
  return { blob, mime, width: layout.width, height: layout.height };
}

/* -------------------------------------------------------------------------- */
/* Export helpers                                                              */
/* -------------------------------------------------------------------------- */

export function formatFromMime(mime: string, fallback: CollageExportFormat): CollageExportFormat {
  if (mime === 'image/jpeg') return 'jpeg';
  if (mime === 'image/webp') return 'webp';
  if (mime === 'image/png') return 'png';
  return fallback;
}

export function buildExportFileName(format: CollageExportFormat, mode: CollageMode): string {
  const prefix =
    mode === 'stitch'
      ? tr('stitch-file-prefix', { defaultValue: '长图' })
      : tr('collage-file-prefix', { defaultValue: '拼图' });
  return `${prefix}-${formatTimestamp(new Date())}.${FORMAT_EXTENSION[format]}`;
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
