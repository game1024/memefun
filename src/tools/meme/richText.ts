import type { MemeRichText, MemeTextRun } from './types';

export type MemeRunStyle = Omit<MemeTextRun, 'text'>;

export function richTextFromString(text: string): MemeRichText {
  return text ? [{ text }] : [];
}

export function getRichTextPlain(runs: MemeRichText): string {
  return runs.map((run) => run.text).join('');
}

export function normalizeRunStyle(style: MemeRunStyle): MemeRunStyle {
  const out: MemeRunStyle = {};
  if (style.font) out.font = style.font;
  if (
    typeof style.fontSize === 'number' &&
    Number.isFinite(style.fontSize) &&
    style.fontSize > 0 &&
    style.fontSize !== 1
  ) {
    out.fontSize = Math.round(style.fontSize * 100) / 100;
  }
  if (typeof style.bold === 'boolean') out.bold = style.bold;
  if (style.italic) out.italic = true;
  if (style.underline) out.underline = true;
  if (style.strike) out.strike = true;
  return out;
}

export function hasCustomStyle(runs: MemeRichText): boolean {
  return runs.some((run) => Object.keys(normalizeRunStyle(run)).length > 0);
}

function sameRunStyle(a: MemeRunStyle, b: MemeRunStyle): boolean {
  return (
    (a.font || undefined) === (b.font || undefined) &&
    a.fontSize === b.fontSize &&
    a.bold === b.bold &&
    Boolean(a.italic) === Boolean(b.italic) &&
    Boolean(a.underline) === Boolean(b.underline) &&
    Boolean(a.strike) === Boolean(b.strike)
  );
}

/** Merge adjacent runs with the same style and drop empty / nbsp-only artifacts. */
export function normalizeRichText(runs: MemeRichText): MemeRichText {
  const merged: MemeRichText = [];
  for (const run of runs) {
    const text = run.text.replace(/\u00a0/g, ' ').replace(/\r/g, '');
    if (!text) continue;
    const style = normalizeRunStyle(run);
    const last = merged[merged.length - 1];
    if (last && sameRunStyle(last, style)) {
      last.text += text;
    } else {
      merged.push({ ...style, text });
    }
  }
  return merged;
}

export function sliceRichText(runs: MemeRichText, maxLength?: number): MemeRichText {
  if (!maxLength) return runs;
  let remaining = maxLength;
  const out: MemeRichText = [];
  for (const run of runs) {
    if (remaining <= 0) break;
    const text = run.text.slice(0, remaining);
    remaining -= text.length;
    if (text) out.push({ ...run, text });
  }
  return out;
}

/** Remove trailing newline characters across the end of the runs. */
export function trimRichTextEndNewlines(runs: MemeRichText): MemeRichText {
  const out = runs.map((run) => ({ ...run }));
  while (out.length > 0) {
    const last = out[out.length - 1]!;
    const trimmed = last.text.replace(/\n+$/, '');
    if (trimmed) {
      if (trimmed !== last.text) {
        out[out.length - 1] = { ...last, text: trimmed };
      }
      break;
    }
    out.pop();
  }
  return out;
}

/** Apply a style change to every run segment overlapping [start, end). */
export function applyStyleToRange(
  runs: MemeRichText,
  start: number,
  end: number,
  updater: (style: MemeRunStyle) => MemeRunStyle,
): MemeRichText {
  const out: MemeRichText = [];
  let pos = 0;
  for (const run of runs) {
    const { text, ...style } = run;
    const runStart = pos;
    const runEnd = pos + text.length;
    pos = runEnd;
    if (runEnd <= start || runStart >= end) {
      out.push({ ...style, text });
      continue;
    }
    const localStart = Math.max(start, runStart) - runStart;
    const localEnd = Math.min(end, runEnd) - runStart;
    if (localStart > 0) {
      out.push({ ...style, text: text.slice(0, localStart) });
    }
    const middle = text.slice(localStart, localEnd);
    if (middle) {
      out.push({ ...updater({ ...style }), text: middle });
    }
    if (localEnd < text.length) {
      out.push({ ...style, text: text.slice(localEnd) });
    }
  }
  return normalizeRichText(out);
}

/** Style of the run covering the character at offset (or the last run at the end). */
export function getRunStyleAtOffset(runs: MemeRichText, offset: number): MemeRunStyle {
  if (runs.length === 0) return {};
  let pos = 0;
  for (const run of runs) {
    const { text, ...style } = run;
    const end = pos + text.length;
    if (offset < end) return style;
    pos = end;
  }
  const { text: _text, ...lastStyle } = runs[runs.length - 1]!;
  return lastStyle;
}

export function areRichTextEqual(a: MemeRichText, b: MemeRichText): boolean {
  const left = normalizeRichText(a);
  const right = normalizeRichText(b);
  if (left.length !== right.length) return false;
  return left.every((run, index) => {
    const other = right[index]!;
    return run.text === other.text && sameRunStyle(run, other);
  });
}
