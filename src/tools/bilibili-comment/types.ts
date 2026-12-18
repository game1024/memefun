import type { PhoneStatus } from '@/shared/types/phone';

export interface BiliMember {
  /** A-Z, referenced by comments as their author */
  letter: string;
  name: string;
  avatar: string;
  /** Bilibili level badge, 1-6 */
  level: number;
  /** UP owner badge next to the name and a charging badge on the avatar */
  up: boolean;
  /** Premium member (大会员) badge */
  vip: boolean;
}

export interface BiliComment {
  id: string;
  /** Member letter (A-Z) used as the author */
  letter: string;
  /** Member letter or nickname this comment replies to; empty when not aimed at anyone */
  replyTo: string;
  content: string;
  /** e.g. "12月10日" or "3天前" */
  time: string;
  /** IP region, e.g. "贵州" */
  region: string;
  likes: number;
  dislikes: number;
}

export interface BiliConfig {
  members: BiliMember[];
  status: PhoneStatus;
  /** Main comment shown at the top of the detail page */
  root: BiliComment;
  /** Related replies shown in the "相关回复" list */
  replies: BiliComment[];
  /** Header title, e.g. "评论详情" */
  title: string;
  /** Hint shown when the reply list ends */
  endText: string;
  /** Placeholder in the bottom comment input */
  inputPlaceholder: string;
}
