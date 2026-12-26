import type { CropShape } from './types';

export interface CropShapeOption {
  id: CropShape;
  label: string;
}

export const CROP_SHAPE_OPTIONS: CropShapeOption[] = [
  { id: 'rect', label: '矩形' },
  { id: 'rounded', label: '圆角矩形' },
  { id: 'circle', label: '圆形' },
  { id: 'ellipse', label: '椭圆' },
  { id: 'heart', label: '心形' },
];

export function isCropShape(value: unknown): value is CropShape {
  return (
    value === 'rect' ||
    value === 'rounded' ||
    value === 'circle' ||
    value === 'ellipse' ||
    value === 'heart'
  );
}

/**
 * Traces the crop shape into a 2D canvas context. The caller owns beginPath();
 * this only adds one subpath so it can be reused for clipping, outlines and
 * even-odd mask holes in both the Konva preview and the export canvas.
 *
 * `cornerRatio` is the rounded-rectangle radius as a fraction (0-0.5) of the
 * shorter side; it is ignored by other shapes.
 */
export function traceCropShape(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  shape: CropShape,
  cornerRatio = 0,
): void {
  if (width <= 0 || height <= 0) return;

  if (shape === 'rect') {
    context.rect(x, y, width, height);
    return;
  }

  if (shape === 'rounded') {
    const radius = Math.max(0, Math.min(0.5, cornerRatio)) * Math.min(width, height);
    if (radius < 0.5) {
      context.rect(x, y, width, height);
      return;
    }
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.arcTo(x + width, y, x + width, y + radius, radius);
    context.lineTo(x + width, y + height - radius);
    context.arcTo(x + width, y + height, x + width - radius, y + height, radius);
    context.lineTo(x + radius, y + height);
    context.arcTo(x, y + height, x, y + height - radius, radius);
    context.lineTo(x, y + radius);
    context.arcTo(x, y, x + radius, y, radius);
    context.closePath();
    return;
  }

  if (shape === 'circle') {
    // Always a true circle, centered in the box (the crop is locked to 1:1).
    const radius = Math.min(width, height) / 2;
    context.arc(x + width / 2, y + height / 2, radius, 0, Math.PI * 2);
    context.closePath();
    return;
  }

  if (shape === 'ellipse') {
    context.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
    context.closePath();
    return;
  }

  // Heart: symmetric cubic Bézier outline normalized to [0, 1] and mapped to the box.
  const px = (value: number) => x + value * width;
  const py = (value: number) => y + value * height;
  context.moveTo(px(0.5), py(0.96));
  context.bezierCurveTo(px(0.18), py(0.72), px(0), py(0.53), px(0), py(0.33));
  context.bezierCurveTo(px(0), py(0.14), px(0.13), py(0.01), px(0.29), py(0.01));
  context.bezierCurveTo(px(0.41), py(0.01), px(0.48), py(0.08), px(0.5), py(0.17));
  context.bezierCurveTo(px(0.52), py(0.08), px(0.59), py(0.01), px(0.71), py(0.01));
  context.bezierCurveTo(px(0.87), py(0.01), px(1), py(0.14), px(1), py(0.33));
  context.bezierCurveTo(px(1), py(0.53), px(0.82), py(0.72), px(0.5), py(0.96));
  context.closePath();
}
