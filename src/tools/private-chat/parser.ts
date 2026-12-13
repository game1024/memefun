import { splitMessageSegments } from '@/shared/lib/chatContent';
import type { MessageSegment } from '@/shared/types/chat';

export interface ChatMessageItem {
  type: 'message';
  /** A = me (right, green); B = other (left, white) */
  from: 'me' | 'other';
  segments: MessageSegment[];
}

export interface ChatTimeItem {
  type: 'time';
  text: string;
}

export interface ChatNoticeItem {
  type: 'notice';
  text: string;
}

export type ChatItem = ChatMessageItem | ChatTimeItem | ChatNoticeItem;

/** `A说：内容` / `B说: 内容` (full-width and half-width colons both work) */
const SENDER_LINE = /^([AaBb])\s*说\s*[：:]\s*(.*)$/;
/** `时间：9月3日 19:27` */
const TIME_LINE = /^时间\s*[：:]\s*(.*)$/;
/** `撤回：火神撤回了一条消息` */
const NOTICE_LINE = /^撤回\s*[：:]\s*(.*)$/;

/**
 * Parse the plain-text chat script into renderable items.
 * Unknown lines are ignored.
 */
export function parseChat(source: string): ChatItem[] {
  const items: ChatItem[] = [];

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const timeMatch = line.match(TIME_LINE);
    if (timeMatch) {
      const text = (timeMatch[1] ?? '').trim();
      if (text) items.push({ type: 'time', text });
      continue;
    }

    const noticeMatch = line.match(NOTICE_LINE);
    if (noticeMatch) {
      const text = (noticeMatch[1] ?? '').trim();
      if (text) items.push({ type: 'notice', text });
      continue;
    }

    const senderMatch = line.match(SENDER_LINE);
    if (!senderMatch) continue;

    const segments = splitMessageSegments(senderMatch[2] ?? '');
    if (segments.length === 0) continue;

    items.push({
      type: 'message',
      from: (senderMatch[1] ?? '').toLowerCase() === 'a' ? 'me' : 'other',
      segments,
    });
  }

  return items;
}
