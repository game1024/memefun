import { tr } from '@/i18n';

import type { LoadedImage } from './types';

export const MAX_IMAGE_FILE_BYTES = 50 * 1024 * 1024;

export type ImageLoadErrorCode = 'unsupported-type' | 'too-large' | 'decode-failed';

export class ImageLoadError extends Error {
  readonly code: ImageLoadErrorCode;

  constructor(code: ImageLoadErrorCode) {
    super(code);
    this.name = 'ImageLoadError';
    this.code = code;
  }
}

/** SVG is excluded: it can lack an intrinsic pixel size and is not a raster editing target. */
export function isSupportedImageType(type: string): boolean {
  const normalized = type.toLowerCase();
  return (
    normalized.startsWith('image/') &&
    normalized !== 'image/svg+xml' &&
    normalized !== 'image/svg'
  );
}

export function describeImageLoadError(error: unknown): string {
  if (error instanceof ImageLoadError) {
    if (error.code === 'unsupported-type') {
      return tr('仅支持 PNG、JPG、WebP、GIF、BMP、AVIF 等位图格式');
    }
    if (error.code === 'too-large') return tr('图片不能超过 50MB');
    return tr('无法解析这张图片，请换一张试试（暂不支持 HEIC 等格式）');
  }
  return tr('读取图片失败，请重试');
}

/**
 * Decodes a local image file into an HTMLImageElement. `decode()` waits for
 * pixels to be ready (and applies EXIF orientation), so the object URL can be
 * revoked right away and the element stays usable for Konva and canvas draws.
 */
export async function loadImageFile(file: File): Promise<LoadedImage> {
  const type = file.type.toLowerCase();
  // Some dragged files have an empty MIME type; let the decoder be the judge.
  if (type && !isSupportedImageType(type)) throw new ImageLoadError('unsupported-type');
  if (file.size > MAX_IMAGE_FILE_BYTES) throw new ImageLoadError('too-large');

  const objectUrl = URL.createObjectURL(file);
  try {
    const element = new Image();
    element.decoding = 'async';
    element.src = objectUrl;

    try {
      await element.decode();
    } catch {
      throw new ImageLoadError('decode-failed');
    }
    if (!element.naturalWidth || !element.naturalHeight) {
      throw new ImageLoadError('decode-failed');
    }

    return {
      element,
      name: file.name || 'image',
      type: type || 'image/*',
      size: file.size,
      width: element.naturalWidth,
      height: element.naturalHeight,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
