export type ImageExportFormat = 'png' | 'jpeg' | 'webp' | 'avif' | 'gif' | 'bmp';

/** Shape of the cropped area; everything outside it becomes transparent. */
export type CropShape = 'rect' | 'rounded' | 'circle' | 'ellipse' | 'heart';

/** Crop rectangle in source-image pixel coordinates. */
export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type RatioPresetId = 'free' | 'original' | '1:1' | '4:3' | '3:4' | '16:9' | '9:16';

export interface LoadedImage {
  element: HTMLImageElement;
  name: string;
  type: string;
  /** File size in bytes. */
  size: number;
  /** Natural (EXIF-oriented) pixel dimensions. */
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface EditorSettings {
  format: ImageExportFormat;
  shape: CropShape;
  /** Corner radius for the 'rounded' shape, as a percentage (0-50) of the shorter side. */
  cornerRadius: number;
}
