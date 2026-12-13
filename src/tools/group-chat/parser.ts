import { splitMessageSegments } from '@/shared/lib/chatContent';
import type { MessageSegment } from '@/shared/types/chat';

export interface GroupMessageItem {
  type: 'message';
  /** A-Z sender key */
  letter: string;
  segments: MessageSegment[];
}

export interface GroupTimeItem {
  type: 'time';
  text: string;
}

export interface GroupNoticeItem {
  type: 'notice';
  text: string;
}

export type GroupChatItem = GroupMessageItem | GroupTimeItem | GroupNoticeItem;

/** `A说：内容` / `b说: 内容` — letters map to configured members */
const SENDER_LINE = /^([A-Za-z])\s*说\s*[：:]\s*(.*)$/;
/** `时间：9月3日 19:27` */
const TIME_LINE = /^时间\s*[：:]\s*(.*)$/;
/** `撤回：绿间撤回了一条消息` */
const NOTICE_LINE = /^撤回\s*[：:]\s*(.*)$/;

/** Parse a group chat script; unknown lines are ignored. */
export function parseGroupChat(source: string): GroupChatItem[] {
  const items: GroupChatItem[] = [];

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
      letter: (senderMatch[1] ?? 'A').toUpperCase(),
      segments,
    });
  }

  return items;
}
