import type { PhoneStatus } from '@/shared/types/phone';

export interface FeishuGroupMember {
  /** A-Z, used as the author key in the script; A is "me". */
  letter: string;
  name: string;
  avatar: string;
  /** Optional signature shown after "|" next to the sender name. */
  signature: string;
}

export interface FeishuGroupConfig {
  groupName: string;
  /** Total group member count shown in the header subtitle. */
  memberCount: number;
  /** Robot count shown after the member count when > 0. */
  robotCount: number;
  /** Pinned message banner text; empty hides the banner. */
  pinnedText: string;
  /** Who pinned the message: member letter or nickname. */
  pinnedBy: string;
  members: FeishuGroupMember[];
  status: PhoneStatus;
  /** Raw group chat script */
  text: string;
}
