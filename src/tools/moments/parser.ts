export interface MomentsComment {
  author: string;
  replyTo?: string;
  text: string;
}

export interface MomentsPost {
  letter: string;
  content: string;
  imageIndices: number[];
  time: string;
  likes: string[];
  comments: MomentsComment[];
}

interface DraftPost extends MomentsPost {
  contentParts: string[];
}

/** `C内容：…` / `C图片：[1][2]` / `C评论：…` — letters map to configured members. */
const LINE = /^([A-Za-z])\s*(内容|图片|时间|点赞|评论)\s*[：:]\s*(.*)$/;
const COMMENT = /^\[([^\]]+)\]\s*(?:回复\s*\[([^\]]+)\]\s*)?([\s\S]*)$/;
const BRACKETS = /\[([^\]]+)\]/g;

function parseBracketedNames(value: string): string[] {
  return [...value.matchAll(BRACKETS)]
    .map((match) => (match[1] ?? '').trim())
    .filter(Boolean);
}

function makeDraftPost(letter: string): DraftPost {
  return {
    letter,
    content: '',
    contentParts: [],
    imageIndices: [],
    time: '',
    likes: [],
    comments: [],
  };
}

/**
 * Parse a Moments feed script.
 *
 * Every `X内容：` line starts a new post. Other lines (images/time/likes/comments)
 * attach to the most recent post by that letter, so one member can publish
 * several posts in the same feed.
 */
export function parseMoments(source: string): MomentsPost[] {
  const posts: DraftPost[] = [];
  const latestByLetter = new Map<string, DraftPost>();

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const match = line.match(LINE);
    if (!match) continue;

    const letter = (match[1] ?? 'A').toUpperCase();
    const kind = match[2];
    const value = (match[3] ?? '').trim();

    if (kind === '内容') {
      if (!value) continue;
      const post = makeDraftPost(letter);
      post.contentParts.push(value);
      posts.push(post);
      latestByLetter.set(letter, post);
      continue;
    }

    let post = latestByLetter.get(letter);
    if (!post) {
      post = makeDraftPost(letter);
      posts.push(post);
      latestByLetter.set(letter, post);
    }

    if (kind === '图片') {
      for (const imageMatch of value.matchAll(/\[(\d+)\]/g)) {
        const index = Number(imageMatch[1]);
        if (Number.isInteger(index) && index > 0 && !post.imageIndices.includes(index)) {
          post.imageIndices.push(index);
        }
      }
      continue;
    }

    if (kind === '时间') {
      post.time = value;
      continue;
    }

    if (kind === '点赞') {
      post.likes = parseBracketedNames(value);
      continue;
    }

    if (kind === '评论') {
      const commentMatch = value.match(COMMENT);
      if (!commentMatch) continue;

      const author = (commentMatch[1] ?? '').trim();
      const replyTo = (commentMatch[2] ?? '').trim();
      const text = (commentMatch[3] ?? '').trim();
      if (!author || !text) continue;

      post.comments.push({
        author,
        ...(replyTo ? { replyTo } : {}),
        text,
      });
    }
  }

  return posts.map((post) => {
    const { contentParts, ...rest } = post;
    return { ...rest, content: contentParts.join('\n') };
  });
}
