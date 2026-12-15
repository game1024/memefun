import type { PhoneStatus } from '@/shared/types/phone';

export interface FeishuChatConfig {
  /** Nickname of the other person, shown in the chat header */
  otherName: string;
  /** Signature shown under the nickname in the header */
  signature: string;
  /** Avatar of "me" (A) */
  myAvatar: string;
  /** Avatar of the other person (B) */
  otherAvatar: string;
  status: PhoneStatus;
  /** Raw chat script */
  text: string;
}
