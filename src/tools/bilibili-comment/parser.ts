export interface ParsedComment {
  /** Member letter (uppercased) */
  letter: string;
  /** Nickname (or member letter) this comment replies to, from `C回复[昵称]：` */
  replyTo: string;
  content: string;
  time: string;
  region: string;
  likes: number;
  dislikes: number;
}

export interface ParsedThread {
  root: ParsedComment | null;
  replies: ParsedComment[];
}

const COMMENT_RE =
  /^([A-Za-z])\s*(评论|回复)(?:\s*[\[【]\s*([^\]】]*?)\s*[\]】])?\s*[:：]\s*(.*)$/;
const ATTR_RE = /^(?:[A-Za-z]\s*)?(时间|地区|点赞|点踩)\s*[:：]\s*(.*)$/;

function parseCount(raw: string): number {
  const digits = raw.replace(/[^\d]/g, '');
  return digits ? Math.min(999999, Number(digits)) : 0;
}

/**
 * Parse the legacy Bilibili comment-detail script.
 *
 * Only used to migrate configs saved before the tool switched to form cards
 * (the old `text` field). New edits are stored as structured root/replies.
 *
 * - `A评论：内容` starts the main comment (the first one; any later 评论 line
 *   is treated as a reply so no content is silently dropped).
 * - `B回复：内容` starts a reply under the main comment.
 * - `B回复[昵称]：内容` (or `B回复[成员字母]：内容`) marks the reply as aimed
 *   at another user, rendered as `回复 @昵称 :内容`.
 * - `时间：` / `地区：` / `点赞：` / `点踩：` (letter prefix optional) configure
 *   the most recent comment.
 */
export function parseThread(text: string): ParsedThread {
  const blocks: { kind: 'comment' | 'reply'; comment: ParsedComment }[] = [];
  let current: ParsedComment | null = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const commentMatch = COMMENT_RE.exec(line);
    if (commentMatch) {
      const comment: ParsedComment = {
        letter: (commentMatch[1] ?? 'A').toUpperCase(),
        replyTo: (commentMatch[3] ?? '').trim().replace(/^@/, ''),
        content: (commentMatch[4] ?? '').trim(),
        time: '',
        region: '',
        likes: 0,
        dislikes: 0,
      };
      blocks.push({ kind: commentMatch[2] === '评论' ? 'comment' : 'reply', comment });
      current = comment;
      continue;
    }

    const attrMatch = ATTR_RE.exec(line);
    if (attrMatch && current) {
      const key = attrMatch[1];
      const value = (attrMatch[2] ?? '').trim();
      if (key === '时间') current.time = value;
      else if (key === '地区') current.region = value;
      else if (key === '点赞') current.likes = parseCount(value);
      else if (key === '点踩') current.dislikes = parseCount(value);
    }
  }

  let root: ParsedComment | null = null;
  const replies: ParsedComment[] = [];
  for (const block of blocks) {
    if (block.kind === 'comment' && !root) {
      root = block.comment;
    } else {
      replies.push(block.comment);
    }
  }

  // Without an explicit main comment, promote the first block so the thread
  // still renders something instead of an empty page.
  if (!root && replies.length > 0) {
    root = replies.shift() ?? null;
  }

  return { root, replies };
}

export type ContentSegment =
  | { type: 'text'; text: string }
  | { type: 'search'; text: string };

const SEARCH_RE = /\[搜索\s*[:：]\s*([^\]]*)\]/g;

/** Split comment content into plain text and blue `[搜索：关键词]` segments. */
export function parseContentSegments(content: string): ContentSegment[] {
  const segments: ContentSegment[] = [];
  let lastIndex = 0;
  SEARCH_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = SEARCH_RE.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', text: content.slice(lastIndex, match.index) });
    }
    const keyword = (match[1] ?? '').trim();
    if (keyword) segments.push({ type: 'search', text: keyword });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push({ type: 'text', text: content.slice(lastIndex) });
  }

  return segments;
}
