import type { PhoneStatus } from '@/shared/types/phone';

export interface ChatConfig {
  /** Nickname of the other person, shown in the chat header */
  otherName: string;
  /** Avatar of "me" (A), as a data URL */
  myAvatar: string;
  /** Avatar of the other person (B), as a data URL */
  otherAvatar: string;
  status: PhoneStatus;
  /** Raw chat script */
  text: string;
}
