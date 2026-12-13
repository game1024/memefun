import { useCallback, useEffect, useState } from 'react';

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

function load(): ExportSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed) return DEFAULTS;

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
      resolution: isResolution(parsed.resolution)
        ? parsed.resolution
        : DEFAULTS.resolution,
    };
  } catch {
    return DEFAULTS;
  }
}

/** Export preferences are shared across all tools and persisted globally. */
export function useExportSettings() {
  const [settings, setSettings] = useState<ExportSettings>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota or serialization errors.
    }
  }, [settings]);

  const setMode = useCallback((mode: ExportMode) => {
    setSettings((prev) => ({ ...prev, mode }));
  }, []);

  const setFormat = useCallback((format: ExportFormat) => {
    setSettings((prev) =>
      isImageFormat(format)
        ? { ...prev, imageFormat: format }
        : { ...prev, videoFormat: format },
    );
  }, []);

  const setResolution = useCallback((resolution: ExportResolution) => {
    setSettings((prev) => ({ ...prev, resolution }));
  }, []);

  return {
    mode: settings.mode,
    format: settings.mode === 'image' ? settings.imageFormat : settings.videoFormat,
    resolution: settings.resolution,
    setMode,
    setFormat,
    setResolution,
  };
}
