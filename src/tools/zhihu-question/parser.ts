import { MAX_SEARCHES } from './defaults';

export interface ZhihuTextSegment {
  type: 'text' | 'underline';
  text: string;
}

const UNDERLINE_PATTERN = /\[\[([^[\]\n]+?)\]\]/g;

/**
 * Split answer content into paragraphs (one per non-empty line) and parse
 * `[[text]]` markers into underlined highlight segments.
 */
export function parseAnswerParagraphs(content: string): ZhihuTextSegment[][] {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const segments: ZhihuTextSegment[] = [];
      let lastIndex = 0;

      UNDERLINE_PATTERN.lastIndex = 0;
      let match = UNDERLINE_PATTERN.exec(line);
      while (match) {
        if (match.index > lastIndex) {
          segments.push({ type: 'text', text: line.slice(lastIndex, match.index) });
        }
        const inner = match[1]?.trim() ?? '';
        if (inner) segments.push({ type: 'underline', text: inner });
        lastIndex = match.index + match[0].length;
        match = UNDERLINE_PATTERN.exec(line);
      }

      if (lastIndex < line.length) {
        segments.push({ type: 'text', text: line.slice(lastIndex) });
      }
      return segments;
    })
    .filter((segments) => segments.length > 0);
}

export function parseSearchLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_SEARCHES);
}
