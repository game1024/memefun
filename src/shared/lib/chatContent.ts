import type { MessageSegment, TransferStatus } from '../types/chat';

export const DEFAULT_RED_PACKET_TITLE = '恭喜发财，大吉大利';

/** `[红包：标题]` or `[转账：金额]` / `[转账：金额：未接收]` — the colon and content are optional */
const CARD_SOURCE = /\[(红包|转账)\s*(?:[：:]\s*([^\]]*))?\]/;

/** Words after the amount that mark a transfer as not accepted yet. */
const PENDING_TRANSFER_STATES = new Set([
  '未接收',
  '未被接收',
  '待接收',
  '待领取',
  '未领取',
  '未被领取',
]);

function normalizeAmount(value: string): string {
  const clean = value.replace(/^[¥￥]\s*/, '').trim();
  if (/^\d+(\.\d+)?$/.test(clean)) {
    return Number(clean).toFixed(2);
  }
  return clean || '0.00';
}

/** Split a message line into text, red packet and transfer segments. */
export function splitMessageSegments(content: string): MessageSegment[] {
  const segments: MessageSegment[] = [];
  const regex = new RegExp(CARD_SOURCE.source, 'g');
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    const before = content.slice(lastIndex, match.index).trim();
    if (before) segments.push({ type: 'text', text: before });

    const kind = match[1];
    const value = (match[2] ?? '').trim();

    if (kind === '转账') {
      const [rawAmount = '', rawState = ''] = value.split(/[：:]/);
      const status: TransferStatus = PENDING_TRANSFER_STATES.has(rawState.trim())
        ? 'pending'
        : 'accepted';
      segments.push({ type: 'transfer', amount: normalizeAmount(rawAmount), status });
    } else {
      segments.push({ type: 'redpacket', title: value || DEFAULT_RED_PACKET_TITLE });
    }

    lastIndex = regex.lastIndex;
  }

  const after = content.slice(lastIndex).trim();
  if (after) segments.push({ type: 'text', text: after });

  return segments;
}
