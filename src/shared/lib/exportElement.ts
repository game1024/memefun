import { toCanvas } from 'html-to-image';

import type { ExportFormat, ExportImageFormat, ExportResolution } from '../types/export';

import { canvasToBmpBlob } from './bmp';
import { getCaptureStyle } from './captureStyle';
import { exportChatVideo } from './exportVideo';

const FORMATS: Record<Exclude<ExportImageFormat, 'bmp'>, { mime: string; quality: number }> = {
  png: { mime: 'image/png', quality: 1 },
  jpeg: { mime: 'image/jpeg', quality: 0.92 },
  webp: { mime: 'image/webp', quality: 0.92 },
};

const RATIOS: Record<ExportResolution, number> = {
  standard: 2,
  hd: 3,
  ultra: 4,
  max: 5,
};

export interface ExportElementOptions {
  format: ExportFormat;
  resolution: ExportResolution;
  /** File name without extension */
  fileName: string;
  /** Reports 0-100 progress for video exports. */
  onProgress?: (progress: number) => void;
}

export interface ExportElementResult {
  fileName: string;
  /** MIME type actually produced (browsers may fall back to PNG) */
  mime: string;
  requestedMime: string;
}

/**
 * Capture a phone preview node to an image, or record it scrolling as a video.
 *
 * Any scroll container marked with `data-export-scroll` inside the node is
 * pinned to its current visible slice, with the inner element marked
 * `data-export-inner` translated by -scrollTop while capturing.
 */
export async function exportElement(
  node: HTMLElement,
  options: ExportElementOptions,
): Promise<ExportElementResult> {
  if (
    options.format === 'mp4' ||
    options.format === 'webm' ||
    options.format === 'mov' ||
    options.format === 'mkv' ||
    options.format === 'gif'
  ) {
    return exportChatVideo(node, {
      format: options.format,
      resolution: options.resolution,
      fileName: options.fileName,
      onProgress: options.onProgress,
    });
  }

  await document.fonts.ready.catch(() => undefined);

  const scrollContainer = node.querySelector<HTMLElement>('[data-export-scroll]');
  const scrollInner = node.querySelector<HTMLElement>('[data-export-inner]');
  const scrollTop = scrollContainer?.scrollTop ?? 0;
  const previousOverflow = scrollContainer?.style.overflow ?? '';
  const previousTransform = scrollInner?.style.transform ?? '';

  try {
    if (scrollContainer && scrollInner && scrollTop > 0) {
      scrollContainer.style.overflow = 'hidden';
      scrollInner.style.transform = `translateY(-${scrollTop}px)`;
    }

    const pixelRatio = Math.min(
      RATIOS[options.resolution],
      Math.max(1, 16000 / Math.max(node.offsetHeight, 1)),
    );
    const canvas = await toCanvas(node, {
      pixelRatio,
      cacheBust: true,
      backgroundColor: options.format === 'jpeg' ? '#ffffff' : undefined,
      style: getCaptureStyle(node),
    });

    if (options.format === 'bmp') {
      const blob = canvasToBmpBlob(canvas);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `${options.fileName}.bmp`;
      link.href = url;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);

      return { fileName: link.download, mime: 'image/bmp', requestedMime: 'image/bmp' };
    }

    const format = FORMATS[options.format];
    const dataUrl = canvas.toDataURL(format.mime, format.quality);

    const detectedMime = dataUrl.slice(5, dataUrl.indexOf(';'));
    const extension =
      detectedMime === 'image/jpeg' ? 'jpg' : detectedMime === 'image/webp' ? 'webp' : 'png';

    const link = document.createElement('a');
    link.download = `${options.fileName}.${extension}`;
    link.href = dataUrl;
    link.click();

    return { fileName: link.download, mime: detectedMime, requestedMime: format.mime };
  } finally {
    if (scrollContainer) {
      scrollContainer.style.overflow = previousOverflow;
      scrollContainer.scrollTop = scrollTop;
    }
    if (scrollInner) scrollInner.style.transform = previousTransform;
  }
}
