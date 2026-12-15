export interface FeishuGroupQuote {
  /** Quoted author: member letter or literal nickname. */
  author: string;
  text: string;
}

export interface FeishuGroupReaction {
  emoji: string;
  /** Member letter, literal nickname, or null for the default reactor. */
  reactor: string | null;
}

export interface FeishuGroupMessageItem {
  type: 'message';
  /** Member letter A-Z; A is "me". */
  from: string;
  text: string;
  quote: FeishuGroupQuote | null;
  reactions: FeishuGroupReaction[];
  urgent: boolean;
  /** Who the urgent message was sent to; null when omitted. */
  urgentTo: string | null;
  replyCount: number;
  /** Read count for my (A) messages; null means all read (green check). */
  readCount: number | null;
  /** Explicit read total; null falls back to the group member count. */
  readTotal: number | null;
}

export interface FeishuGroupDateItem {
  type: 'date';
  text: string;
}

export interface FeishuGroupTimeItem {
  type: 'time';
  text: string;
}

export interface FeishuGroupNoticeItem {
  type: 'notice';
  text: string;
}

export interface FeishuGroupInviteItem {
  type: 'invite';
  /** Inviter: member letter or literal nickname. */
  inviter: string;
  /** Invitee nickname. */
  invitee: string;
}

export type FeishuGroupChatItem =
  | FeishuGroupMessageItem
  | FeishuGroupDateItem
  | FeishuGroupTimeItem
  | FeishuGroupNoticeItem
  | FeishuGroupInviteItem;

/** `X说：内容` (any member letter, full-width and half-width colons both work) */
const SENDER_LINE = /^([A-Za-z])\s*说\s*[：:]\s*(.*)$/;
/** Leading quote block inside a message: `[引用：A：原消息] 正文` */
const QUOTE_PREFIX = /^\[引用\s*[:：]\s*([\s\S]*?)\]\s*([\s\S]*)$/;
/** `表情回复：OK` / `C表情回复：OK` / `表情回复[C]：OK` */
const REACTION_LINE =
  /^(?:([A-Za-z])\s*)?表情回复(?:\s*[\[【]\s*([^\]】]+?)\s*[\]】])?\s*[：:]\s*(.*)$/;
/** `加急：B` / `加急：火神` — attaches the urgent badge to the latest message */
const URGENT_LINE = /^加急\s*(?:[：:]\s*(.*))?$/;
/** `回复数：2` — thread reply count under the latest message */
const REPLY_COUNT_LINE = /^回复数\s*[：:]\s*(\d+)\s*条?$/;
/** `已读：7` / `已读：7/10` / `已读：全部` — read receipt for my latest message */
const READ_LINE = /^已读\s*[：:]\s*(全部|(\d+)(?:\s*\/\s*(\d+))?)\s*人?\s*$/;
/** `邀请：B 新成员` — inviter + invitee, generates the standard invite notice */
const INVITE_LINE = /^邀请\s*[：:]\s*(.*)$/;
const DATE_LINE = /^日期\s*[：:]\s*(.*)$/;
const TIME_LINE = /^时间\s*[：:]\s*(.*)$/;
const NOTICE_LINE = /^撤回\s*[：:]\s*(.*)$/;

function lastMessage(items: FeishuGroupChatItem[]): FeishuGroupMessageItem | undefined {
  const last = items[items.length - 1];
  return last?.type === 'message' ? last : undefined;
}

function parseQuote(content: string): { quote: FeishuGroupQuote | null; body: string } {
  const match = content.match(QUOTE_PREFIX);
  if (!match) return { quote: null, body: content };

  const raw = (match[1] ?? '').trim();
  const body = (match[2] ?? '').trim();
  const colonIndex = raw.search(/[：:]/);
  const author = colonIndex >= 0 ? raw.slice(0, colonIndex).trim() : '';
  const text = colonIndex >= 0 ? raw.slice(colonIndex + 1).trim() : raw;

  if (!text) return { quote: null, body: body || content };
  return { quote: { author, text }, body };
}

/**
 * Parse the plain-text Feishu group chat script into renderable items.
 * Unknown lines are ignored.
 */
export function parseFeishuGroupChat(source: string): FeishuGroupChatItem[] {
  const items: FeishuGroupChatItem[] = [];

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

    const inviteMatch = line.match(INVITE_LINE);
    if (inviteMatch) {
      const value = (inviteMatch[1] ?? '').trim();
      if (!value) continue;
      const tokens = value.split(/\s+/);
      const inviter = tokens[0] ?? '';
      const invitee = tokens.slice(1).join(' ').trim() || '新成员';
      items.push({ type: 'invite', inviter, invitee });
      continue;
    }

    const urgentMatch = line.match(URGENT_LINE);
    if (urgentMatch) {
      const target = lastMessage(items);
      if (!target) continue;
      target.urgent = true;
      target.urgentTo = (urgentMatch[1] ?? '').trim() || null;
      continue;
    }

    const replyCountMatch = line.match(REPLY_COUNT_LINE);
    if (replyCountMatch) {
      const target = lastMessage(items);
      if (!target) continue;
      const count = Number(replyCountMatch[1] ?? 0);
      target.replyCount = Number.isFinite(count) ? Math.max(0, Math.min(999, Math.round(count))) : 0;
      continue;
    }

    const readMatch = line.match(READ_LINE);
    if (readMatch) {
      const target = lastMessage(items);
      if (!target) continue;

      if (readMatch[1] === '全部') {
        target.readCount = null;
        target.readTotal = null;
        continue;
      }

      const count = Number(readMatch[2] ?? 0);
      const totalRaw = readMatch[3];
      const total = totalRaw !== undefined ? Number(totalRaw) : null;
      target.readCount = Number.isFinite(count) ? Math.max(0, Math.round(count)) : 0;
      target.readTotal =
        total !== null && Number.isFinite(total) && total > 0 ? Math.round(total) : null;
      continue;
    }

    const reactionMatch = line.match(REACTION_LINE);
    if (reactionMatch) {
      const emoji = (reactionMatch[3] ?? '').trim();
      const target = lastMessage(items);
      if (!emoji || !target) continue;

      const bracketReactor = (reactionMatch[2] ?? '').trim();
      const letterReactor = (reactionMatch[1] ?? '').trim().toUpperCase();
      const reactor = bracketReactor || letterReactor || null;

      if (
        !target.reactions.some(
          (item) => item.emoji === emoji && item.reactor === reactor,
        )
      ) {
        target.reactions.push({ emoji, reactor });
      }
      continue;
    }

    const senderMatch = line.match(SENDER_LINE);
    if (!senderMatch) continue;

    const parsed = parseQuote((senderMatch[2] ?? '').trim());
    if (!parsed.body) continue;

    items.push({
      type: 'message',
      from: (senderMatch[1] ?? 'A').toUpperCase(),
      text: parsed.body,
      quote: parsed.quote,
      reactions: [],
      urgent: false,
      urgentTo: null,
      replyCount: 0,
      readCount: null,
      readTotal: null,
    });
  }

  return items;
}
