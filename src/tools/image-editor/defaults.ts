import { isCropShape } from './shapes';
import type { EditorSettings, ImageExportFormat } from './types';

export const SETTINGS_STORAGE_KEY = 'memefun:image-editor:settings:v1';

export const DEFAULT_SETTINGS: EditorSettings = {
  format: 'png',
  shape: 'rect',
  cornerRadius: 20,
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
 * Loads the preferred export format and crop shape. Older versions only
 * stored a format (and before that a quality value); missing fields fall back
 * to defaults so old stored settings keep working.
 */
export function loadSettings(): EditorSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SETTINGS;

    const format = isImageExportFormat(parsed.format) ? parsed.format : DEFAULT_SETTINGS.format;
    const shape = isCropShape(parsed.shape) ? parsed.shape : DEFAULT_SETTINGS.shape;
    const radiusValue =
      typeof parsed.cornerRadius === 'number' ? parsed.cornerRadius : Number(parsed.cornerRadius);
    const cornerRadius = Number.isFinite(radiusValue)
      ? Math.min(50, Math.max(0, Math.round(radiusValue)))
      : DEFAULT_SETTINGS.cornerRadius;

    return { format, shape, cornerRadius };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
