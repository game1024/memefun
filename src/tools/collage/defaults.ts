import {
  MAX_COLLAGE_IMAGES,
  type CanvasRatio,
  type CollageExportFormat,
  type CollageFit,
  type CollageMode,
  type CollageSettings,
  type CustomCellRect,
  type RatioId,
  type StitchDirection,
} from './types';

export const SETTINGS_STORAGE_KEY = 'memefun:collage:settings:v2';

/** Ratio presets in the reference panel order (3:4 is the default). */
export const RATIO_OPTIONS: CanvasRatio[] = [
  { id: '3:4', width: 3, height: 4 },
  { id: '1:1', width: 1, height: 1 },
  { id: '9:16', width: 9, height: 16 },
  { id: '2:3', width: 2, height: 3 },
  { id: '1:2', width: 1, height: 2 },
  { id: '4:3', width: 4, height: 3 },
  { id: '3:2', width: 3, height: 2 },
  { id: '16:9', width: 16, height: 9 },
];

export const RESOLUTION_OPTIONS = [1080, 1440, 2048, 2880] as const;

export const MAX_GAP = 8;
export const MAX_MARGIN = 10;
export const MAX_RADIUS = 50;

export interface BackgroundPreset {
  value: string;
  /** Chinese source copy used as the translation key. */
  label: string;
  /** Dark swatches need a light check mark when selected. */
  dark?: boolean;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  { value: '#ffffff', label: '白色' },
  { value: '#f2f4f7', label: '浅灰' },
  { value: '#f5efe6', label: '米色' },
  { value: '#fce7f3', label: '粉色' },
  { value: '#dbeafe', label: '蓝色' },
  { value: '#dcfce7', label: '绿色' },
  { value: '#ede9fe', label: '紫色' },
  { value: '#111827', label: '黑色', dark: true },
];

export const FORMAT_MIME: Record<CollageExportFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

export const FORMAT_LABEL: Record<CollageExportFormat, string> = {
  png: 'PNG',
  jpeg: 'JPG',
  webp: 'WebP',
};

export const FORMAT_EXTENSION: Record<CollageExportFormat, string> = {
  png: 'png',
  jpeg: 'jpg',
  webp: 'webp',
};

export const DEFAULT_SETTINGS: CollageSettings = {
  mode: 'collage',
  ratioId: '3:4',
  templateId: '',
  gap: 0,
  margin: 0,
  radius: 0,
  background: '#ffffff',
  fit: 'cover',
  resolution: 1440,
  format: 'png',
  stitchDirection: 'vertical',
  customCells: null,
};

/** True when every persisted setting still matches DEFAULT_SETTINGS. */
export function isDefaultSettings(settings: CollageSettings): boolean {
  return (
    settings.mode === DEFAULT_SETTINGS.mode &&
    settings.ratioId === DEFAULT_SETTINGS.ratioId &&
    settings.templateId === DEFAULT_SETTINGS.templateId &&
    settings.gap === DEFAULT_SETTINGS.gap &&
    settings.margin === DEFAULT_SETTINGS.margin &&
    settings.radius === DEFAULT_SETTINGS.radius &&
    settings.background === DEFAULT_SETTINGS.background &&
    settings.fit === DEFAULT_SETTINGS.fit &&
    settings.resolution === DEFAULT_SETTINGS.resolution &&
    settings.format === DEFAULT_SETTINGS.format &&
    settings.stitchDirection === DEFAULT_SETTINGS.stitchDirection &&
    settings.customCells === null
  );
}

export function isCollageExportFormat(value: unknown): value is CollageExportFormat {
  return value === 'png' || value === 'jpeg' || value === 'webp';
}

export function isRatioId(value: unknown): value is RatioId {
  return RATIO_OPTIONS.some((option) => option.id === value);
}

export function getRatio(id: RatioId): CanvasRatio {
  return RATIO_OPTIONS.find((option) => option.id === id) ?? RATIO_OPTIONS[0]!;
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function parseCustomCells(value: unknown): CustomCellRect[] | null {
  if (!Array.isArray(value) || value.length < 2 || value.length > MAX_COLLAGE_IMAGES) return null;
  const cells: CustomCellRect[] = [];
  for (const item of value) {
    if (!Array.isArray(item) || item.length !== 4) return null;
    const nums = item.map((entry) => Number(entry));
    if (nums.some((entry) => !Number.isFinite(entry))) return null;
    const [x, y, w, h] = nums as CustomCellRect;
    if (
      x < -1e-4 ||
      y < -1e-4 ||
      w <= 0.001 ||
      h <= 0.001 ||
      x + w > 1.0002 ||
      y + h > 1.0002
    ) {
      return null;
    }
    cells.push([x, y, w, h]);
  }
  return cells;
}

/** Loads persisted collage settings, falling back to defaults per field. */
export function loadCollageSettings(): CollageSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SETTINGS;

    const resolution = Number(parsed.resolution);
    const background = BACKGROUND_PRESETS.find((preset) => preset.value === parsed.background);
    const fit: CollageFit = parsed.fit === 'contain' ? 'contain' : 'cover';
    const mode: CollageMode = parsed.mode === 'stitch' ? 'stitch' : 'collage';
    const stitchDirection: StitchDirection =
      parsed.stitchDirection === 'horizontal' ? 'horizontal' : 'vertical';

    return {
      mode,
      ratioId: isRatioId(parsed.ratioId) ? parsed.ratioId : DEFAULT_SETTINGS.ratioId,
      templateId: typeof parsed.templateId === 'string' ? parsed.templateId : '',
      gap: Math.round(clampNumber(parsed.gap, 0, MAX_GAP, DEFAULT_SETTINGS.gap) * 2) / 2,
      margin: Math.round(clampNumber(parsed.margin, 0, MAX_MARGIN, DEFAULT_SETTINGS.margin) * 2) / 2,
      radius: Math.round(clampNumber(parsed.radius, 0, MAX_RADIUS, DEFAULT_SETTINGS.radius)),
      background: background?.value ?? DEFAULT_SETTINGS.background,
      fit,
      resolution: (RESOLUTION_OPTIONS as readonly number[]).includes(resolution)
        ? resolution
        : DEFAULT_SETTINGS.resolution,
      format: isCollageExportFormat(parsed.format) ? parsed.format : DEFAULT_SETTINGS.format,
      stitchDirection,
      customCells: parseCustomCells(parsed.customCells),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
