import type { PhoneStatus } from '@/shared/types/phone';

export interface GroupMember {
  /** A-Z, used as the sender key in the script */
  letter: string;
  name: string;
  avatar: string;
}

export interface GroupChatConfig {
  groupName: string;
  /** Member count shown in the chat header */
  memberCount: number;
  members: GroupMember[];
  status: PhoneStatus;
  text: string;
}
