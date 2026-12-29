export type CollageExportFormat = 'png' | 'jpeg' | 'webp';

/** How an image is placed inside its cell. */
export type CollageFit = 'cover' | 'contain';

/** Top-level tool mode. */
export type CollageMode = 'collage' | 'stitch';

/** Long-image stitch direction. */
export type StitchDirection = 'vertical' | 'horizontal';

/** Canvas aspect ratio presets shown at the top of the layout panel. */
export type RatioId = '3:4' | '1:1' | '9:16' | '2:3' | '1:2' | '4:3' | '3:2' | '16:9';

export interface CanvasRatio {
  id: RatioId;
  /** Width units. */
  width: number;
  /** Height units. */
  height: number;
}

/** Clockwise rotation applied to a single image. */
export type ImageRotation = 0 | 90 | 180 | 270;

/** Custom resized rect cell: [x, y, w, h] in normalized canvas coordinates. */
export type CustomCellRect = [number, number, number, number];

export interface CollageImage {
  id: string;
  /** Monotonic creation index; sorting by it restores the original add order. */
  seq: number;
  /** Object URL kept alive for the thumbnail; revoked when the image is removed. */
  url: string;
  element: HTMLImageElement;
  name: string;
  type: string;
  /** File size in bytes. */
  size: number;
  /** Natural (EXIF-oriented) pixel dimensions. */
  width: number;
  height: number;
  /** Per-image adjustments (follow the image when it is reordered). */
  rotation: ImageRotation;
  flipX: boolean;
  flipY: boolean;
  /** In-cell pan, -1..1 relative to the available cover overflow on each local axis. */
  panX: number;
  panY: number;
}

export interface CollageSettings {
  mode: CollageMode;
  /** Canvas aspect ratio for the collage mode. */
  ratioId: RatioId;
  /** Remembered collage template id; falls back to the first template for the image count. */
  templateId: string;
  /** Gap between cells as a percentage (0-8) of the canvas short side. */
  gap: number;
  /** Outer margin as a percentage (0-10) of the canvas short side. */
  margin: number;
  /** Corner radius as a percentage (0-50) of a cell's shorter side (rect cells only). */
  radius: number;
  /** Canvas background color (hex). */
  background: string;
  fit: CollageFit;
  /** Collage output long-edge length in pixels. */
  resolution: number;
  format: CollageExportFormat;
  stitchDirection: StitchDirection;
  /** Resized cell geometry for the current template (null = template default). */
  customCells: CustomCellRect[] | null;
}

export interface Size {
  width: number;
  height: number;
}

/** Maximum number of images the tool can hold. */
export const MAX_COLLAGE_IMAGES = 9;

/** True when the image has a non-default rotation, flip or in-cell pan. */
export function isImageAdjusted(image: CollageImage): boolean {
  return (
    image.rotation !== 0 || image.flipX || image.flipY || image.panX !== 0 || image.panY !== 0
  );
}

/** Returns the same image when untouched, otherwise a copy with default transforms. */
export function resetImageAdjustments(image: CollageImage): CollageImage {
  if (!isImageAdjusted(image)) return image;
  return {
    ...image,
    rotation: 0,
    flipX: false,
    flipY: false,
    panX: 0,
    panY: 0,
  };
}
