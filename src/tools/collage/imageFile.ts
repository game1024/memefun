import { tr } from '@/i18n';

export const MAX_IMAGE_FILE_BYTES = 50 * 1024 * 1024;

export type CollageImageErrorCode = 'unsupported-type' | 'too-large' | 'decode-failed';

export class CollageImageError extends Error {
  readonly code: CollageImageErrorCode;

  constructor(code: CollageImageErrorCode) {
    super(code);
    this.name = 'CollageImageError';
    this.code = code;
  }
}

/** SVG is excluded: it can lack an intrinsic pixel size and is not a collage photo target. */
export function isSupportedImageType(type: string): boolean {
  const normalized = type.toLowerCase();
  return (
    normalized.startsWith('image/') &&
    normalized !== 'image/svg+xml' &&
    normalized !== 'image/svg'
  );
}

export function describeCollageImageError(error: unknown): string {
  if (error instanceof CollageImageError) {
    if (error.code === 'unsupported-type') {
      return tr('仅支持 PNG、JPG、WebP、GIF、BMP、AVIF 等位图格式');
    }
    if (error.code === 'too-large') return tr('图片不能超过 50MB');
    return tr('无法解析这张图片，请换一张试试（暂不支持 HEIC 等格式）');
  }
  return tr('读取图片失败，请重试');
}

export interface DecodedImage {
  element: HTMLImageElement;
  /** Object URL of the decoded image; the caller owns it and must revoke it. */
  url: string;
  name: string;
  type: string;
  size: number;
  width: number;
  height: number;
}

/**
 * Decodes a local image file for canvas drawing. `decode()` waits for pixels
 * to be ready and applies EXIF orientation, so the element can be drawn right
 * away. The object URL stays alive for the thumbnail and is revoked by the
 * caller when the image is removed.
 */
export async function loadCollageImage(file: File): Promise<DecodedImage> {
  const type = file.type.toLowerCase();
  // Some dragged files have an empty MIME type; let the decoder be the judge.
  if (type && !isSupportedImageType(type)) throw new CollageImageError('unsupported-type');
  if (file.size > MAX_IMAGE_FILE_BYTES) throw new CollageImageError('too-large');

  const objectUrl = URL.createObjectURL(file);
  try {
    const element = new Image();
    element.decoding = 'async';
    element.src = objectUrl;

    try {
      await element.decode();
    } catch {
      throw new CollageImageError('decode-failed');
    }
    if (!element.naturalWidth || !element.naturalHeight) {
      throw new CollageImageError('decode-failed');
    }

    return {
      element,
      url: objectUrl,
      name: file.name || 'image',
      type: type || 'image/*',
      size: file.size,
      width: element.naturalWidth,
      height: element.naturalHeight,
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}
