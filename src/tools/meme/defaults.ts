import {
  getRichTextPlain,
  hasCustomStyle,
  normalizeRichText,
  richTextFromString,
} from './richText';
import {
  DEFAULT_MEME_TEMPLATE_ID,
  MEME_TEMPLATES,
  getMemeTemplate,
} from './templates';
import type {
  MemeConfig,
  MemePoint,
  MemePositionsByTemplate,
  MemeRichText,
  MemeTextField,
  MemeTextsByTemplate,
} from './types';

export const STORAGE_KEY = 'memefun:meme:config:v1';

/**
 * Previous preset values from earlier builds. Saved configs that still hold
 * these untouched presets are upgraded to the current template defaults, while
 * user-edited text, fonts and dragged positions are kept as-is.
 */
const LEGACY_TEXT_DEFAULTS: Record<string, Record<string, string>> = {
  liziju: {
    upstairsSpeech: '你们立字据',
    upstairsName: '火神',
    downstairsSpeech: '一言为定！',
    downstairsCrowdName: '楼下众人',
  },
};

const LEGACY_POSITION_DEFAULTS: Record<string, Record<string, MemePoint[]>> = {
  liziju: {
    upstairsSpeech: [
      { x: 25, y: 16 },
      { x: 79, y: 14 },
    ],
  },
};

export function getFieldDefaultRuns(field: MemeTextField): MemeRichText {
  if (field.defaultRuns?.length) {
    return field.defaultRuns.map((run) => ({ ...run }));
  }
  return richTextFromString(field.defaultText);
}

export function getDefaultTexts(templateId: string): Record<string, MemeRichText> {
  const template = getMemeTemplate(templateId);
  return Object.fromEntries(
    template.fields.map((field) => [field.id, getFieldDefaultRuns(field)]),
  );
}

export function getDefaultPositions(templateId: string): Record<string, MemePoint> {
  const template = getMemeTemplate(templateId);
  return Object.fromEntries(
    template.fields.map((field) => [field.id, { x: field.x, y: field.y }]),
  );
}

export function createDefaultConfig(): MemeConfig {
  const texts: MemeTextsByTemplate = {};
  const positions: MemePositionsByTemplate = {};
  for (const template of MEME_TEMPLATES) {
    texts[template.id] = getDefaultTexts(template.id);
    positions[template.id] = getDefaultPositions(template.id);
  }
  return { templateId: DEFAULT_MEME_TEMPLATE_ID, texts, positions };
}

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

function parseRuns(value: unknown[]): MemeRichText {
  const runs: MemeRichText = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    if (typeof record.text !== 'string' || !record.text) continue;
    const run: MemeRichText[number] = { text: record.text };
    if (typeof record.font === 'string' && record.font) run.font = record.font;
    if (typeof record.fontSize === 'number' && Number.isFinite(record.fontSize)) {
      run.fontSize = record.fontSize;
    }
    if (typeof record.bold === 'boolean') run.bold = record.bold;
    if (record.italic === true) run.italic = true;
    if (record.underline === true) run.underline = true;
    if (record.strike === true) run.strike = true;
    runs.push(run);
  }
  return runs;
}

function readStoredText(
  stored: unknown,
  field: MemeTextField,
  templateId: string,
): MemeRichText {
  let runs: MemeRichText | null = null;
  if (typeof stored === 'string') {
    runs = richTextFromString(stored);
  } else if (Array.isArray(stored)) {
    runs = parseRuns(stored);
  }
  if (!runs) return getFieldDefaultRuns(field);

  const legacyDefault = LEGACY_TEXT_DEFAULTS[templateId]?.[field.id];
  if (
    legacyDefault !== undefined &&
    !hasCustomStyle(runs) &&
    getRichTextPlain(runs) === legacyDefault
  ) {
    return getFieldDefaultRuns(field);
  }
  return normalizeRichText(runs);
}

export function loadMemeConfig(): MemeConfig {
  const fallback = createDefaultConfig();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const templateId =
      typeof parsed.templateId === 'string' &&
      MEME_TEMPLATES.some((template) => template.id === parsed.templateId)
        ? parsed.templateId
        : fallback.templateId;

    const storedTexts =
      parsed.texts && typeof parsed.texts === 'object'
        ? (parsed.texts as Record<string, unknown>)
        : {};
    const storedPositions =
      parsed.positions && typeof parsed.positions === 'object'
        ? (parsed.positions as Record<string, unknown>)
        : {};

    const texts: MemeTextsByTemplate = {};
    const positions: MemePositionsByTemplate = {};
    for (const template of MEME_TEMPLATES) {
      const storedTemplateTexts =
        storedTexts[template.id] && typeof storedTexts[template.id] === 'object'
          ? (storedTexts[template.id] as Record<string, unknown>)
          : {};
      texts[template.id] = Object.fromEntries(
        template.fields.map((field) => [
          field.id,
          readStoredText(storedTemplateTexts[field.id], field, template.id),
        ]),
      );

      const storedTemplatePositions =
        storedPositions[template.id] && typeof storedPositions[template.id] === 'object'
          ? (storedPositions[template.id] as Record<string, unknown>)
          : {};
      positions[template.id] = Object.fromEntries(
        template.fields.map((field) => {
          const stored = storedTemplatePositions[field.id];
          if (stored && typeof stored === 'object') {
            const point = stored as Record<string, unknown>;
            const x = typeof point.x === 'number' && Number.isFinite(point.x) ? point.x : field.x;
            const y = typeof point.y === 'number' && Number.isFinite(point.y) ? point.y : field.y;
            const legacyPoints = LEGACY_POSITION_DEFAULTS[template.id]?.[field.id];
            if (legacyPoints?.some((legacy) => legacy.x === x && legacy.y === y)) {
              return [field.id, { x: field.x, y: field.y }];
            }
            return [field.id, { x: clampPercent(x), y: clampPercent(y) }];
          }
          return [field.id, { x: field.x, y: field.y }];
        }),
      );
    }

    return { templateId, texts, positions };
  } catch {
    return fallback;
  }
}
