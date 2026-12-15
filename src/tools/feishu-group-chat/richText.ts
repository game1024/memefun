import type { FeishuGroupMember } from './types';

export type FeishuMessageSpan =
  | { type: 'text'; text: string }
  | { type: 'mention'; text: string; self: boolean }
  | { type: 'link'; text: string };

const URL_SOURCE = 'https?:\\/\\/[^\\s，。；！？、）】》」』]+';

/** Resolve a member letter (A-Z) to its nickname; other values pass through. */
export function resolveMemberToken(token: string, members: FeishuGroupMember[]): string {
  const trimmed = token.trim();
  if (/^[A-Za-z]$/.test(trimmed)) {
    const member = members.find((item) => item.letter === trimmed.toUpperCase());
    if (member) return member.name;
  }
  return trimmed;
}

/** Replace `@A` letter mentions inside a plain string (used by quote blocks). */
export function resolveMentionLettersText(
  text: string,
  members: FeishuGroupMember[],
): string {
  return text.replace(/@([A-Za-z])(?![A-Za-z])/g, (match, letter: string) => {
    const member = members.find((item) => item.letter === letter.toUpperCase());
    return member ? `@${member.name}` : match;
  });
}

/**
 * Split a message body into plain text, mentions and links.
 * - `@A` resolves to member A's nickname; mentioning the self member (A) is
 *   flagged so it can render as the blue pill style.
 * - `@昵称` / `@所有人` / unknown `@xxx` render as blue mention text.
 * - URLs render as blue links.
 */
export function tokenizeMessage(
  text: string,
  members: FeishuGroupMember[],
  selfLetter = 'A',
): FeishuMessageSpan[] {
  const spans: FeishuMessageSpan[] = [];
  const selfMember = members.find((member) => member.letter === selfLetter);
  const names = [...members]
    .map((member) => member.name.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  let buffer = '';
  let index = 0;

  const flush = () => {
    if (buffer) {
      spans.push({ type: 'text', text: buffer });
      buffer = '';
    }
  };

  while (index < text.length) {
    const rest = text.slice(index);

    // URLs
    const urlMatch = rest.match(new RegExp(`^${URL_SOURCE}`));
    if (urlMatch) {
      flush();
      spans.push({ type: 'link', text: urlMatch[0] });
      index += urlMatch[0].length;
      continue;
    }

    if (rest.startsWith('@')) {
      const afterAt = rest.slice(1);
      let raw = '';
      let consumed = 0;

      if (afterAt.startsWith('所有人')) {
        raw = '所有人';
        consumed = 4;
      } else {
        const name = names.find((candidate) => afterAt.startsWith(candidate));
        if (name) {
          raw = name;
          consumed = 1 + name.length;
        } else {
          const ascii = afterAt.match(/^[A-Za-z0-9_.()（）·-]+/);
          if (ascii) {
            raw = ascii[0];
            consumed = 1 + raw.length;
          } else {
            const chinese = afterAt.match(
              /^[一-龥·]+(?=$|\s|[，。！？、；：,.!?;:])/,
            );
            if (chinese) {
              raw = chinese[0];
              consumed = 1 + raw.length;
            }
          }
        }
      }

      if (raw && consumed > 0) {
        flush();
        let target = raw;
        let self = false;

        if (/^[A-Za-z]$/.test(raw)) {
          const member = members.find((item) => item.letter === raw.toUpperCase());
          if (member) {
            target = member.name;
            self = member.letter === selfLetter;
          }
        } else if (selfMember && raw === selfMember.name) {
          self = true;
        }

        spans.push({ type: 'mention', text: `@${target}`, self });
        index += consumed;
        continue;
      }
    }

    buffer += rest[0] ?? '';
    index += 1;
  }

  flush();
  return spans;
}

export interface LinkPart {
  text: string;
  link: boolean;
}

/** Split signature/meta text into plain parts and blue links (URLs + CN mobiles). */
export function splitMetaLinks(text: string): LinkPart[] {
  const regex = new RegExp(`(${URL_SOURCE}|1[3-9]\\d{9})`, 'g');
  const parts: LinkPart[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), link: false });
    }
    parts.push({ text: match[0], link: true });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), link: false });
  }
  return parts;
}

/** Default reaction reactor: first member other than the target sender. */
export function resolveReactorName(
  reactor: string | null,
  targetFrom: string,
  members: FeishuGroupMember[],
): string {
  if (reactor) return resolveMemberToken(reactor, members);
  const other = members.find((member) => member.letter !== targetFrom);
  if (other) return other.name;
  return members[0]?.name ?? '成员';
}
