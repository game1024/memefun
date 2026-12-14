import { useLocalStorageState, useMemoizedFn } from 'ahooks';

import type {
  ExportFormat,
  ExportImageFormat,
  ExportMode,
  ExportResolution,
  ExportVideoFormat,
} from '../types/export';

const STORAGE_KEY = 'memefun:app:export:v1';

interface ExportSettings {
  mode: ExportMode;
  imageFormat: ExportImageFormat;
  videoFormat: ExportVideoFormat;
  resolution: ExportResolution;
}

const DEFAULTS: ExportSettings = {
  mode: 'image',
  imageFormat: 'png',
  videoFormat: 'mp4',
  resolution: 'hd',
};

function isMode(value: unknown): value is ExportMode {
  return value === 'image' || value === 'video';
}

function isImageFormat(value: unknown): value is ExportImageFormat {
  return value === 'png' || value === 'jpeg' || value === 'webp' || value === 'bmp';
}

function isVideoFormat(value: unknown): value is ExportVideoFormat {
  return (
    value === 'mp4' ||
    value === 'webm' ||
    value === 'mov' ||
    value === 'mkv' ||
    value === 'gif'
  );
}

function isResolution(value: unknown): value is ExportResolution {
  return value === 'standard' || value === 'hd' || value === 'ultra' || value === 'max';
}

/** Normalizes both the current shape and the legacy `{ format }` shape. */
function normalize(value: unknown): ExportSettings {
  const parsed = (value && typeof value === 'object' ? value : {}) as Record<
    string,
    unknown
  >;

  let mode = isMode(parsed.mode) ? parsed.mode : DEFAULTS.mode;
  let imageFormat = isImageFormat(parsed.imageFormat)
    ? parsed.imageFormat
    : DEFAULTS.imageFormat;
  let videoFormat = isVideoFormat(parsed.videoFormat)
    ? parsed.videoFormat
    : DEFAULTS.videoFormat;

  // Older versions stored a single `format`; map it onto the new mode model.
  if (isImageFormat(parsed.format)) {
    mode = 'image';
    imageFormat = parsed.format;
  } else if (isVideoFormat(parsed.format)) {
    mode = 'video';
    videoFormat = parsed.format;
  }

  return {
    mode,
    imageFormat,
    videoFormat,
    resolution: isResolution(parsed.resolution) ? parsed.resolution : DEFAULTS.resolution,
  };
}

function deserialize(raw: string): ExportSettings {
  try {
    return normalize(JSON.parse(raw));
  } catch {
    return DEFAULTS;
  }
}

/** Export preferences are shared across all tools and persisted globally. */
export function useExportSettings() {
  const [settings, setSettings] = useLocalStorageState<ExportSettings>(STORAGE_KEY, {
    defaultValue: DEFAULTS,
    deserializer: deserialize,
  });
  const active = settings ?? DEFAULTS;

  const setMode = useMemoizedFn((mode: ExportMode) => {
    setSettings((prev) => ({ ...(prev ?? DEFAULTS), mode }));
  });

  const setFormat = useMemoizedFn((format: ExportFormat) => {
    setSettings((prev) => {
      const current = prev ?? DEFAULTS;
      return isImageFormat(format)
        ? { ...current, imageFormat: format }
        : { ...current, videoFormat: format };
    });
  });

  const setResolution = useMemoizedFn((resolution: ExportResolution) => {
    setSettings((prev) => ({ ...(prev ?? DEFAULTS), resolution }));
  });

  return {
    mode: active.mode,
    format: active.mode === 'image' ? active.imageFormat : active.videoFormat,
    imageFormat: active.imageFormat,
    resolution: active.resolution,
    setMode,
    setFormat,
    setResolution,
  };
}
