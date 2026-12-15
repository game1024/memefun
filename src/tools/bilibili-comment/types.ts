import type { PhoneStatus } from '@/shared/types/phone';

export interface BiliMember {
  /** A-Z, used as the author key in the script */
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

export interface BiliConfig {
  members: BiliMember[];
  status: PhoneStatus;
  /** Raw comment thread script */
  text: string;
  /** Header title, e.g. "评论详情" */
  title: string;
  /** Hint shown when the reply list ends */
  endText: string;
  /** Placeholder in the bottom comment input */
  inputPlaceholder: string;
}
