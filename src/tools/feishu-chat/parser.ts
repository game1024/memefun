export type FeishuSender = 'me' | 'other';

export interface FeishuReaction {
  /** Raw emoji input (key like OK / 赞); resolved against the Feishu sprite. */
  emoji: string;
  /** Who reacted: A = me, B = other. */
  reactor: FeishuSender;
}

export interface FeishuMessageItem {
  type: 'message';
  from: FeishuSender;
  text: string;
  reactions: FeishuReaction[];
}

export interface FeishuDateItem {
  type: 'date';
  text: string;
}

export interface FeishuTimeItem {
  type: 'time';
  text: string;
}

export interface FeishuNoticeItem {
  type: 'notice';
  text: string;
}

export type FeishuChatItem =
  | FeishuMessageItem
  | FeishuDateItem
  | FeishuTimeItem
  | FeishuNoticeItem;

/** `A说：内容` / `B说: 内容` (full-width and half-width colons both work) */
const SENDER_LINE = /^([AaBb])\s*说\s*[：:]\s*(.*)$/;
/** `表情回复：OK` or `A表情回复：OK` / `B表情回复：OK` */
const REACTION_LINE = /^(?:([AaBb])\s*)?表情回复\s*[：:]\s*(.*)$/;
/** `日期：11月27日` — date divider with side lines */
const DATE_LINE = /^日期\s*[：:]\s*(.*)$/;
/** `时间：11月27日 14:15` — plain centered timestamp */
const TIME_LINE = /^时间\s*[：:]\s*(.*)$/;
/** `撤回：火神撤回了一条消息` */
const NOTICE_LINE = /^撤回\s*[：:]\s*(.*)$/;

function lastMessage(items: FeishuChatItem[]): FeishuMessageItem | undefined {
  const last = items[items.length - 1];
  return last?.type === 'message' ? last : undefined;
}

/**
 * Parse the plain-text Feishu chat script into renderable items.
 * Unknown lines are ignored.
 */
export function parseFeishuChat(source: string): FeishuChatItem[] {
  const items: FeishuChatItem[] = [];

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const dateMatch = line.match(DATE_LINE);
    if (dateMatch) {
      const text = (dateMatch[1] ?? '').trim();
      if (text) items.push({ type: 'date', text });
      continue;
    }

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

    const reactionMatch = line.match(REACTION_LINE);
    if (reactionMatch) {
      const emoji = (reactionMatch[2] ?? '').trim();
      const target = lastMessage(items);
      if (!emoji || !target) continue;

      const explicit = reactionMatch[1]?.toUpperCase();
      const reactor: FeishuSender =
        explicit === 'A'
          ? 'me'
          : explicit === 'B'
            ? 'other'
            : target.from === 'me'
              ? 'other'
              : 'me';

      if (!target.reactions.some((item) => item.emoji === emoji && item.reactor === reactor)) {
        target.reactions.push({ emoji, reactor });
      }
      continue;
    }

    const senderMatch = line.match(SENDER_LINE);
    if (!senderMatch) continue;

    const text = (senderMatch[2] ?? '').trim();
    if (!text) continue;

    items.push({
      type: 'message',
      from: (senderMatch[1] ?? '').toLowerCase() === 'a' ? 'me' : 'other',
      text,
      reactions: [],
    });
  }

  return items;
}
