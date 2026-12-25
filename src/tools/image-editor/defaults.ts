import type { EditorSettings, ImageExportFormat } from './types';

export const SETTINGS_STORAGE_KEY = 'memefun:image-editor:settings:v1';

export const DEFAULT_SETTINGS: EditorSettings = {
  format: 'png',
};

export function isImageExportFormat(value: unknown): value is ImageExportFormat {
  return (
    value === 'png' ||
    value === 'jpeg' ||
    value === 'webp' ||
    value === 'avif' ||
    value === 'gif' ||
    value === 'bmp'
  );
}

/**
 * Loads the preferred export format. Older versions also stored a quality
 * value, which is ignored now that lossy formats always encode at 100%.
 */
export function loadSettings(): EditorSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SETTINGS;

    return {
      format: isImageExportFormat(parsed.format) ? parsed.format : DEFAULT_SETTINGS.format,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
