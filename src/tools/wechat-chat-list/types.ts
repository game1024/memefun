import type { PhoneStatus } from '@/shared/types/phone';

export type OfficialAvatarId =
  | 'news'
  | 'file-transfer'
  | 'official-accounts'
  | 'service-accounts'
  | 'customer-service'
  | 'wechat-team'
  | 'folded-chats'
  | 'wechat-pay';

export interface ChatListItem {
  id: string;
  /** Conversation name shown on the first line */
  name: string;
  /** Message preview shown below the name */
  preview: string;
  /** Time label on the right of the name, e.g. "12:42" / "周日" / "11月18日" */
  time: string;
  /** Unread badge count; 0 hides the badge */
  unread: number;
  /** Built-in official avatar; when null, `avatar` image is rendered instead */
  official: OfficialAvatarId | null;
  /** Preset or uploaded avatar image src */
  avatar: string;
}

export interface ChatListConfig {
  status: PhoneStatus;
  chats: ChatListItem[];
}
