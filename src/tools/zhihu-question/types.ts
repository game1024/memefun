import type { PhoneStatus } from '@/shared/types/phone';

/** Author badge shown after the nickname on an answer. */
export type ZhihuAuthorBadge = 'gold' | 'quill' | 'laurel';

export interface ZhihuComment {
  id: string;
  name: string;
  avatar: string;
  /** Red badge shown after the comment author's nickname */
  badge: boolean;
  content: string;
  /** Date label, e.g. "11-21" */
  time: string;
  /** IP region, e.g. "安徽" */
  region: string;
  /** Gold "热评" label */
  hot: boolean;
  likes: number;
}

export interface ZhihuAnswer {
  id: string;
  name: string;
  avatar: string;
  /** Short author bio under the nickname */
  headline: string;
  badges: ZhihuAuthorBadge[];
  /** "N 人赞同了该回答" and the upvote count in the bottom bar */
  likes: number;
  /** "N 人听过"; 0 hides the label */
  listened: number;
  /** Star (favorite) count in the bottom bar */
  collects: number;
  /** Answer body; one paragraph per non-empty line, [[text]] adds dashed underline */
  content: string;
  /** e.g. "编辑于 2026-11-22 11:32 · 广东"; empty hides the line */
  editInfo: string;
  /** Related searches, one per line (max 6) */
  searches: string;
  /** Total comment count ("评论 N"); when 0, falls back to comments.length */
  commentCount: number;
  comments: ZhihuComment[];
}

export interface ZhihuConfig {
  status: PhoneStatus;
  title: string;
  answerCount: string;
  followCount: string;
  /** Avatar shown next to the "写评论" input */
  commentAvatar: string;
  commentPlaceholder: string;
  answers: ZhihuAnswer[];
}
