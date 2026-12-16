export type XTextTokenType = 'text' | 'mention' | 'hashtag' | 'link';

export interface XTextToken {
  type: XTextTokenType;
  text: string;
}

/**
 * Matches links (http/https, www or domain/path), @mentions and #hashtags.
 * Only ASCII is accepted inside mentions, matching X handles.
 */
const TOKEN_PATTERN =
  /(https?:\/\/[^\s]+|(?:www\.)?[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+\/[^\s]*|@[A-Za-z0-9_]+|#[A-Za-z0-9_一-龥]+)/g;

export function tokenizeXText(text: string): XTextToken[] {
  const tokens: XTextToken[] = [];
  let lastIndex = 0;

  TOKEN_PATTERN.lastIndex = 0;
  let match = TOKEN_PATTERN.exec(text);
  while (match) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', text: text.slice(lastIndex, match.index) });
    }

    const value = match[0];
    let type: XTextTokenType = 'link';
    if (value.startsWith('@')) type = 'mention';
    else if (value.startsWith('#')) type = 'hashtag';
    tokens.push({ type, text: value });

    lastIndex = match.index + value.length;
    match = TOKEN_PATTERN.exec(text);
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', text: text.slice(lastIndex) });
  }

  return tokens;
}

/** Ensures a display handle starts with "@"; empty input stays empty. */
export function formatHandle(handle: string): string {
  const trimmed = handle.trim();
  if (!trimmed) return '';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

/** Hide action counts that are empty or zero, like X does. */
export function showCount(value: string): boolean {
  const trimmed = value.trim();
  return trimmed !== '' && trimmed !== '0';
}
