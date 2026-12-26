import { tr } from '@/i18n';

import { GIFEncoder, applyPalette, quantize } from 'gifenc';

import { canvasToBmpBlob } from '@/shared/lib/bmp';

import { traceCropShape } from './shapes';
import type { CropRect, CropShape, ImageExportFormat } from './types';

export const FORMAT_MIME: Record<ImageExportFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  bmp: 'image/bmp',
};

export const FORMAT_LABEL: Record<ImageExportFormat, string> = {
  png: 'PNG',
  jpeg: 'JPG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
};

export const FORMAT_EXTENSION: Record<ImageExportFormat, string> = {
  png: 'png',
  jpeg: 'jpg',
  webp: 'webp',
  avif: 'avif',
  gif: 'gif',
  bmp: 'bmp',
};

/** Formats encoded by the browser canvas. */
const CANVAS_ENCODED_FORMATS: ReadonlySet<ImageExportFormat> = new Set(['png', 'jpeg', 'webp']);

/** Lossy formats always encode at the highest quality (100%). */
const EXPORT_QUALITY = 100;

export function formatQualitySummary(format: ImageExportFormat): string {
  if (format === 'png') return tr('无损');
  if (format === 'gif') return tr('256 色');
  if (format === 'bmp') return tr('24 位');
  return tr('质量 {{quality}}%', { quality: EXPORT_QUALITY });
}

export interface RenderImageOptions {
  image: HTMLImageElement;
  crop: CropRect;
  width: number;
  height: number;
  format: ImageExportFormat;
  shape: CropShape;
  /** Rounded-rectangle radius as a percentage (0-50) of the shorter side. */
  cornerRadius: number;
}

export interface RenderedImage {
  blob: Blob;
  /** MIME actually produced (canvas formats fall back to PNG if unsupported). */
  mime: string;
}

/**
 * Draws the cropped, resized source onto a fresh canvas. Drawing the source
 * directly instead of the scaled Konva stage keeps the export at full output
 * resolution. Formats without an alpha channel get a white background.
 */
function createProcessedCanvas(options: RenderImageOptions): HTMLCanvasElement {
  const { image, crop, width, height, format, shape, cornerRadius } = options;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas 2D is not available');

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  if (format === 'jpeg' || format === 'bmp') {
    // JPEG and 24-bit BMP have no alpha channel: flatten transparent pixels onto white.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
  }

  if (shape !== 'rect') {
    // Clip to the chosen shape: pixels outside stay transparent (or white for JPG/BMP).
    context.save();
    context.beginPath();
    traceCropShape(context, 0, 0, width, height, shape, cornerRadius / 100);
    context.clip();
    context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);
    context.restore();
  } else {
    context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);
  }
  return canvas;
}

/** Single-frame, 256-color GIF with 1-bit transparency when the image has alpha. */
function encodeGif(canvas: HTMLCanvasElement): Blob {
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas 2D is not available');
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data, width, height } = imageData;

  let hasTransparency = false;
  for (let index = 3; index < data.length; index += 4) {
    if ((data[index] ?? 255) < 128) {
      hasTransparency = true;
      break;
    }
  }

  const gif = GIFEncoder();
  if (hasTransparency) {
    const palette = quantize(data, 256, { format: 'rgba4444', oneBitAlpha: true });
    const transparentIndex = palette.findIndex((color) => (color[3] ?? 255) < 128);
    const indexed = applyPalette(data, palette, 'rgba4444');
    gif.writeFrame(indexed, width, height, {
      palette,
      transparent: transparentIndex >= 0,
      transparentIndex: Math.max(0, transparentIndex),
    });
  } else {
    const palette = quantize(data, 256, { format: 'rgb565' });
    const indexed = applyPalette(data, palette, 'rgb565');
    gif.writeFrame(indexed, width, height, { palette });
  }
  gif.finish();

  const bytes = gif.bytes();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: 'image/gif' });
}

/**
 * AVIF encoding needs a WebAssembly encoder (~3.4MB), so it is imported on
 * demand the first time the user exports AVIF and cached afterwards.
 */
async function encodeAvif(canvas: HTMLCanvasElement): Promise<Blob> {
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas 2D is not available');
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const encode = (await import('@jsquash/avif/encode.js')).default;
  const buffer = await encode(imageData, {
    quality: EXPORT_QUALITY,
    speed: 6,
    // 4:4:4 chroma keeps fine color detail intact at quality 100.
    subsample: 3,
  });
  return new Blob([buffer], { type: 'image/avif' });
}

export async function renderProcessedImage(options: RenderImageOptions): Promise<RenderedImage> {
  const { format } = options;
  const canvas = createProcessedCanvas(options);

  let blob: Blob;
  if (format === 'bmp') {
    blob = canvasToBmpBlob(canvas);
  } else if (format === 'gif') {
    blob = encodeGif(canvas);
  } else if (format === 'avif') {
    blob = await encodeAvif(canvas);
  } else if (CANVAS_ENCODED_FORMATS.has(format)) {
    const mime = FORMAT_MIME[format];
    blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Image encoding failed'));
        },
        mime,
        format === 'png' ? undefined : EXPORT_QUALITY / 100,
      );
    });
  } else {
    throw new Error(`Unsupported export format: ${String(format)}`);
  }

  return { blob, mime: blob.type || FORMAT_MIME[format] };
}

export function formatFromMime(mime: string, fallback: ImageExportFormat): ImageExportFormat {
  if (mime === 'image/jpeg') return 'jpeg';
  if (mime === 'image/webp') return 'webp';
  if (mime === 'image/png') return 'png';
  if (mime === 'image/avif') return 'avif';
  if (mime === 'image/gif') return 'gif';
  if (mime === 'image/bmp') return 'bmp';
  return fallback;
}

export function describeImageType(type: string, name: string): string {
  const normalized = type.toLowerCase();
  const byMime: Record<string, string> = {
    'image/png': 'PNG',
    'image/jpeg': 'JPG',
    'image/jpg': 'JPG',
    'image/webp': 'WebP',
    'image/gif': 'GIF',
    'image/bmp': 'BMP',
    'image/avif': 'AVIF',
    'image/heic': 'HEIC',
  };
  const known = byMime[normalized];
  if (known) return known;
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toUpperCase() : tr('图片');
}

export function buildOutputFileName(
  originalName: string,
  width: number,
  height: number,
  format: ImageExportFormat,
): string {
  const dot = originalName.lastIndexOf('.');
  const base = (dot > 0 ? originalName.slice(0, dot) : originalName).trim() || 'image';
  return `${base}-${width}x${height}.${FORMAT_EXTENSION[format]}`;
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
