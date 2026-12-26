import { applyPalette, GIFEncoder, quantize } from 'gifenc';
import { toCanvas } from 'html-to-image';
import {
  BufferTarget,
  CanvasSource,
  MkvOutputFormat,
  MovOutputFormat,
  Mp4OutputFormat,
  WebMOutputFormat,
  Output,
  Quality,
  canEncodeVideo,
} from 'mediabunny';

import { tr } from '@/i18n';

import type { ExportResolution, ExportVideoFormat } from '../types/export';

import { getCaptureStyle } from './captureStyle';
import {
  GIF_FPS,
  GIF_WIDTHS,
  VIDEO_BITRATES,
  VIDEO_FPS,
  getVideoTiming,
} from './videoEstimate';

const RATIOS: Record<ExportResolution, number> = {
  standard: 2,
  hd: 3,
  ultra: 4,
  max: 5,
};

const VIDEO_MIME_CANDIDATES: Record<ExportVideoFormat, string[]> = {
  mp4: ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4'],
  mov: ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4'],
  mkv: ['video/x-matroska;codecs=avc1', 'video/x-matroska'],
  gif: [],
  webm: ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'],
};

const FALLBACK_MIME_CANDIDATES = ['video/webm;codecs=vp9', 'video/webm'];

export interface VideoExportOptions {
  format: ExportVideoFormat;
  resolution: ExportResolution;
  /** File name without extension */
  fileName: string;
  /** Reports progress from 0 to 100 while the video is being generated. */
  onProgress?: (progress: number) => void;
}

export interface VideoExportResult {
  fileName: string;
  /** Container MIME type actually produced */
  mime: string;
  requestedMime: string;
}

function pickMimeType(format: ExportVideoFormat): string | null {
  const preferred = VIDEO_MIME_CANDIDATES[format].find((type) =>
    MediaRecorder.isTypeSupported(type),
  );
  if (preferred) return preferred;
  return FALLBACK_MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

/**
 * MediaRecorder can only produce MP4 as a fragmented file. When MOV is
 * requested on the fallback path, rebrand the ftyp box as QuickTime.
 */
async function brandAsQuickTime(blob: Blob): Promise<Blob> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const ftypSize = buffer.byteLength >= 20 ? new DataView(buffer).getUint32(0) : 0;

  if (
    buffer.byteLength >= 20 &&
    bytes[4] === 0x66 && // f
    bytes[5] === 0x74 && // t
    bytes[6] === 0x79 && // y
    bytes[7] === 0x70 && // p
    ftypSize <= buffer.byteLength
  ) {
    bytes.set([0x71, 0x74, 0x20, 0x20], 8); // major brand: 'qt  '
    if (ftypSize >= 24) {
      bytes.set([0x71, 0x74, 0x20, 0x20], ftypSize - 4); // compatible brand
    }
  }

  return new Blob([buffer], { type: 'video/quicktime' });
}

/**
 * Render the phone preview while its chat content scrolls from top to bottom.
 *
 * The phone shell and the full chat content are captured once, then every
 * video frame is composed from those two images. MP4/MOV are encoded offline
 * with WebCodecs through Mediabunny, so a long video no longer takes real time.
 * WebM (and browsers without WebCodecs) falls back to MediaRecorder.
 */
export async function exportChatVideo(
  node: HTMLElement,
  options: VideoExportOptions,
): Promise<VideoExportResult> {
  let lastProgress = -1;
  const reportProgress = (value: number) => {
    const next = Math.max(0, Math.min(100, Math.round(value)));
    if (next === lastProgress) return;
    lastProgress = next;
    options.onProgress?.(next);
  };

  reportProgress(0);
  await document.fonts.ready.catch(() => undefined);

  const scrollContainer = node.querySelector<HTMLElement>('[data-export-scroll]');
  const scrollInner = node.querySelector<HTMLElement>('[data-export-inner]');
  if (!scrollContainer || !scrollInner) {
    throw new Error(tr('没有找到可滚动的聊天内容'));
  }

  const requestedMime =
    options.format === 'gif'
      ? 'image/gif'
      : options.format === 'webm'
        ? 'video/webm'
        : options.format === 'mov'
          ? 'video/quicktime'
          : options.format === 'mkv'
            ? 'video/x-matroska'
            : 'video/mp4';

  const ratio = Math.min(
    RATIOS[options.resolution],
    Math.max(1, 16000 / Math.max(node.offsetHeight, 1)),
  );

  const phoneCanvas = await toCanvas(node, {
    pixelRatio: ratio,
    cacheBust: true,
    style: getCaptureStyle(node),
  });
  reportProgress(5);
  const contentRatio = Math.min(
    ratio,
    Math.max(1, 16000 / Math.max(scrollInner.offsetHeight, 1)),
  );
  const contentCanvas = await toCanvas(scrollInner, {
    pixelRatio: contentRatio,
    cacheBust: true,
  });
  reportProgress(15);

  const videoCanvas = document.createElement('canvas');
  // H.264 encoders prefer even dimensions; crop at most one pixel.
  videoCanvas.width = Math.max(2, phoneCanvas.width - (phoneCanvas.width % 2));
  videoCanvas.height = Math.max(2, phoneCanvas.height - (phoneCanvas.height % 2));
  // Keep the recording canvas opaque: MediaRecorder can flatten alpha canvases
  // to white, which hides white bubbles and other light surfaces.
  const ctx = videoCanvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error(tr('当前浏览器不支持 Canvas'));

  const phoneRect = node.getBoundingClientRect();
  const bodyRect = scrollContainer.getBoundingClientRect();
  if (bodyRect.width <= 0 || bodyRect.height <= 0) {
    throw new Error(tr('聊天区域为空'));
  }

  const scale = videoCanvas.width / phoneRect.width;
  const bodyX = (bodyRect.left - phoneRect.left) * scale;
  const bodyY = (bodyRect.top - phoneRect.top) * scale;
  const bodyW = bodyRect.width * scale;
  const bodyH = bodyRect.height * scale;

  const screen = node.querySelector<HTMLElement>('.phone-screen') ?? node;
  const screenBackground = getComputedStyle(screen).backgroundColor || '#ededed';
  const scrollBackground = getComputedStyle(scrollContainer).backgroundColor;
  // Chats use the phone screen color while Moments paints the feed white.
  const backgroundColor =
    scrollBackground &&
    scrollBackground !== 'transparent' &&
    scrollBackground !== 'rgba(0, 0, 0, 0)'
      ? scrollBackground
      : screenBackground;
  const contentHeight = (contentCanvas.height / contentCanvas.width) * bodyW;
  const maxScroll = Math.max(0, scrollContainer.scrollHeight - scrollContainer.clientHeight);

  const drawFrame = (scrollTop: number) => {
    ctx.clearRect(0, 0, videoCanvas.width, videoCanvas.height);
    ctx.drawImage(phoneCanvas, 0, 0, videoCanvas.width, videoCanvas.height);

    ctx.save();
    ctx.beginPath();
    ctx.rect(bodyX, bodyY, bodyW, bodyH);
    ctx.clip();
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(bodyX, bodyY, bodyW, bodyH);
    ctx.drawImage(contentCanvas, bodyX, bodyY - scrollTop * scale, bodyW, contentHeight);
    ctx.restore();
  };

  const { holdStart, scrollSeconds, totalSeconds } = getVideoTiming(maxScroll);
  const scrollAt = (time: number) => {
    if (time <= holdStart) return 0;
    // Constant scroll speed from the first message to the last.
    const progress = Math.min(1, (time - holdStart) / scrollSeconds);
    return maxScroll * progress;
  };

  const downloadBlob = (blob: Blob, extension: string): string => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${options.fileName}.${extension}`;
    link.href = url;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    return link.download;
  };

  const tryEncodeOffline = async (): Promise<{
    blob: Blob;
    extension: string;
    mime: string;
  } | null> => {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
      return null;
    }

    const isWebm = options.format === 'webm';
    const codec = isWebm ? 'vp9' : 'avc';
    const quality = new Quality({ bitrate: VIDEO_BITRATES[options.resolution] });
    const supported = await canEncodeVideo(codec, {
      width: videoCanvas.width,
      height: videoCanvas.height,
      quality,
    }).catch(() => false);
    if (!supported) return null;

    const outputFormat = isWebm
      ? new WebMOutputFormat()
      : options.format === 'mov'
        ? new MovOutputFormat({ fastStart: 'in-memory' })
        : options.format === 'mkv'
          ? new MkvOutputFormat()
          : new Mp4OutputFormat({ fastStart: 'in-memory' });
    const target = new BufferTarget();
    const output = new Output({ format: outputFormat, target });
    const source = new CanvasSource(videoCanvas, {
      codec,
      quality,
      keyFrameInterval: 2,
    });
    output.addVideoTrack(source, { frameRate: VIDEO_FPS });

    try {
      await output.start();
      const totalFrames = Math.max(1, Math.ceil(totalSeconds * VIDEO_FPS));

      for (let index = 0; index < totalFrames; index += 1) {
        const time = Math.min(totalSeconds, index / VIDEO_FPS);
        drawFrame(scrollAt(time));
        await source.add(index / VIDEO_FPS, 1 / VIDEO_FPS);

        if (index % 10 === 9) {
          reportProgress(15 + ((index + 1) / totalFrames) * 84);
          // Let React paint the progress bar while encoding continues.
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }

      reportProgress(99);
      await output.finalize();
      if (!target.buffer) throw new Error(tr('视频生成失败'));

      return {
        blob: new Blob([target.buffer], { type: outputFormat.mimeType }),
        extension: outputFormat.fileExtension.replace(/^\./, ''),
        mime: outputFormat.mimeType,
      };
    } catch (error) {
      await output.cancel().catch(() => undefined);
      throw error;
    }
  };

  const encodeGif = async (): Promise<Blob> => {
    const gifWidth = GIF_WIDTHS[options.resolution];
    const gifHeight = Math.max(
      1,
      Math.round((gifWidth * videoCanvas.height) / videoCanvas.width),
    );
    const gifCanvas = document.createElement('canvas');
    gifCanvas.width = gifWidth;
    gifCanvas.height = gifHeight;
    const gifCtx = gifCanvas.getContext('2d', { willReadFrequently: true });
    if (!gifCtx) throw new Error(tr('当前浏览器不支持 Canvas'));

    const renderGifFrame = (time: number) => {
      drawFrame(scrollAt(time));
      gifCtx.clearRect(0, 0, gifWidth, gifHeight);
      gifCtx.drawImage(videoCanvas, 0, 0, gifWidth, gifHeight);
      return gifCtx.getImageData(0, 0, gifWidth, gifHeight).data;
    };

    // Build one shared palette from frames across the whole scroll.
    const frameBytes = gifWidth * gifHeight * 4;
    const sampleTimes = [0, totalSeconds / 2, totalSeconds];
    const samples = new Uint8ClampedArray(frameBytes * sampleTimes.length);
    sampleTimes.forEach((time, index) => {
      samples.set(renderGifFrame(time), index * frameBytes);
    });
    const palette = quantize(samples, 256, { format: 'rgb565' });

    const gif = GIFEncoder();
    const totalFrames = Math.max(1, Math.ceil(totalSeconds * GIF_FPS));
    const delay = Math.round(1000 / GIF_FPS);

    for (let index = 0; index < totalFrames; index += 1) {
      const time = Math.min(totalSeconds, index / GIF_FPS);
      const indexed = applyPalette(renderGifFrame(time), palette, 'rgb565');

      gif.writeFrame(indexed, gifWidth, gifHeight, {
        palette: index === 0 ? palette : undefined,
        delay,
        repeat: index === 0 ? 0 : undefined,
      });

      reportProgress(15 + ((index + 1) / totalFrames) * 84);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    gif.finish();
    const bytes = gif.bytes();
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return new Blob([copy], { type: 'image/gif' });
  };

  if (options.format === 'gif') {
    const blob = await encodeGif();
    reportProgress(100);
    const fileName = downloadBlob(blob, 'gif');
    return { fileName, mime: 'image/gif', requestedMime };
  }

  try {
    const offline = await tryEncodeOffline();
    if (offline) {
      reportProgress(100);
      const fileName = downloadBlob(offline.blob, offline.extension);
      return { fileName, mime: offline.mime, requestedMime };
    }
  } catch (error) {
    console.warn('WebCodecs video encoding failed, falling back to MediaRecorder', error);
    reportProgress(15);
  }

  const mimeType = pickMimeType(options.format);
  if (!mimeType) throw new Error(tr('当前浏览器不支持视频录制'));

  drawFrame(0);
  const stream = videoCanvas.captureStream(VIDEO_FPS);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: VIDEO_BITRATES[options.resolution],
  });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };
  const stopped = new Promise<void>((resolve, reject) => {
    recorder.onstop = () => resolve();
    recorder.onerror = () => reject(new Error(tr('视频录制失败')));
  });

  recorder.start();
  const startedAt = performance.now();

  await new Promise<void>((resolve) => {
    const tick = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      const time = Math.min(elapsed, totalSeconds);

      drawFrame(scrollAt(time));
      reportProgress(15 + (time / totalSeconds) * 84);

      if (elapsed < totalSeconds) {
        requestAnimationFrame(tick);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(tick);
  });

  recorder.stop();
  await stopped;
  stream.getTracks().forEach((track) => track.stop());
  reportProgress(100);

  let blob = new Blob(chunks, { type: mimeType });
  if (blob.size === 0) throw new Error(tr('视频内容为空'));

  const isMp4 = mimeType.startsWith('video/mp4');
  const isMatroska = mimeType.startsWith('video/x-matroska');
  const extension = isMp4
    ? options.format === 'mov'
      ? 'mov'
      : 'mp4'
    : isMatroska
      ? 'mkv'
      : 'webm';
  const containerMime =
    extension === 'mov'
      ? 'video/quicktime'
      : extension === 'mp4'
        ? 'video/mp4'
        : extension === 'mkv'
          ? 'video/x-matroska'
          : 'video/webm';
  if (extension === 'mov') blob = await brandAsQuickTime(blob);

  const fileName = downloadBlob(blob, extension);
  return { fileName, mime: containerMime, requestedMime };
}
