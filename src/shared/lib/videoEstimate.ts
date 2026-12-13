import type {
  ExportImageFormat,
  ExportResolution,
  ExportVideoFormat,
} from '../types/export';

export const VIDEO_FPS = 30;

/** Scroll speed and duration bounds for the auto-generated video. */
export const SCROLL_PX_PER_SECOND = 40;
const HOLD_START_SECONDS = 0.5;
const HOLD_END_SECONDS = 0.9;
const MIN_SCROLL_SECONDS = 3;
const MAX_SCROLL_SECONDS = 120;

export const VIDEO_BITRATES: Record<ExportResolution, number> = {
  standard: 4_000_000,
  hd: 8_000_000,
  ultra: 14_000_000,
  max: 20_000_000,
};

const RATIOS: Record<ExportResolution, number> = {
  standard: 2,
  hd: 3,
  ultra: 4,
  max: 5,
};

export const GIF_FPS = 10;

export const GIF_WIDTHS: Record<ExportResolution, number> = {
  standard: 360,
  hd: 480,
  ultra: 600,
  max: 720,
};

export interface VideoTiming {
  holdStart: number;
  holdEnd: number;
  scrollSeconds: number;
  totalSeconds: number;
}

export function getVideoTiming(maxScroll: number): VideoTiming {
  const safeScroll = Math.max(0, maxScroll);
  const scrollSeconds =
    safeScroll === 0
      ? 1.2
      : Math.min(
          MAX_SCROLL_SECONDS,
          Math.max(MIN_SCROLL_SECONDS, safeScroll / SCROLL_PX_PER_SECOND),
        );

  return {
    holdStart: HOLD_START_SECONDS,
    holdEnd: HOLD_END_SECONDS,
    scrollSeconds,
    totalSeconds: HOLD_START_SECONDS + scrollSeconds + HOLD_END_SECONDS,
  };
}

/** Rough output size estimate for the export panel. */
export function getVideoSizeEstimateBytes(
  format: ExportVideoFormat,
  resolution: ExportResolution,
  durationSeconds: number,
): number {
  const bitrate = VIDEO_BITRATES[resolution];

  // Offline MP4/MOV encoding is VBR and typically lands well below the target
  // bitrate; MediaRecorder tracks its configured bitrate more closely.
  const factor = format === 'webm' ? 0.8 : 0.35;
  return (bitrate * factor * durationSeconds) / 8;
}

/** Rough image export size estimate for the selected format and resolution. */
export function getImageSizeEstimateBytes(
  format: ExportImageFormat,
  resolution: ExportResolution,
): number {
  const ratio = RATIOS[resolution];
  const width = 399 * ratio;
  const height = 836 * ratio;
  const bytesPerPixel: Record<ExportImageFormat, number> = {
    png: 0.2,
    jpeg: 0.06,
    webp: 0.055,
    bmp: 3.001,
  };
  return width * height * bytesPerPixel[format];
}

/** Rough animated GIF size estimate based on the chosen width and frame rate. */
export function getGifSizeEstimateBytes(
  resolution: ExportResolution,
  durationSeconds: number,
): number {
  const width = GIF_WIDTHS[resolution];
  const height = width * (836 / 399);
  const frames = Math.max(1, Math.ceil(durationSeconds * GIF_FPS));
  const bytesPerPixel = 0.09;
  return width * height * frames * bytesPerPixel;
}
