import type { PhoneStatus } from '@/shared/types/phone';

/** Verification badge style shown after an account name. */
export type XVerified = 'none' | 'blue' | 'gold';

/** A reusable X account selected as the author of the main post, replies and quotes. */
export interface XUser {
  id: string;
  name: string;
  /** e.g. "@KurokoTetsuya"; leading @ optional */
  handle: string;
  avatar: string;
  verified: XVerified;
}

export interface XMediaItem {
  image: string;
  /** Video duration badge, e.g. "0:17"; empty renders a plain image */
  duration: string;
}

export interface XCounts {
  replies: string;
  reposts: string;
  likes: string;
  bookmarks: string;
}

export interface XQuote {
  /** Author user id */
  userId: string;
  time: string;
  /** Shown as "Replying to @handle"; empty hides the line */
  replyTo: string;
  text: string;
  media: XMediaItem[];
}

export interface XMainPost {
  pinned: boolean;
  /** Author user id */
  userId: string;
  text: string;
  media: XMediaItem[];
  aiLabel: boolean;
  /** e.g. "2:00 PM · Nov 25, 2026" */
  timeText: string;
  /** e.g. "128.6K" */
  views: string;
  counts: XCounts;
}

export interface XReply {
  id: string;
  /** Author user id */
  userId: string;
  time: string;
  text: string;
  media: XMediaItem[];
  aiLabel: boolean;
  /** When non-empty renders as a promoted reply: "Ad from {adFrom}", hides time & Grok icon */
  adFrom: string;
  /** Draw the vertical thread line under the avatar down to the next reply */
  thread: boolean;
  counts: XCounts;
  quote: XQuote | null;
}

export interface XPostConfig {
  status: PhoneStatus;
  users: XUser[];
  main: XMainPost;
  replies: XReply[];
}
