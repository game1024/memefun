import type { PhoneStatus } from '@/shared/types/phone';

export interface FriendItem {
  id: string;
  name: string;
  /** Optional second line shown under the name, e.g. region or signature */
  subtitle: string;
  /** Preset or uploaded avatar image src */
  avatar: string;
}

export interface FriendsConfig {
  status: PhoneStatus;
  /** Unread badge on the bottom "微信" tab; 0 hides it */
  wechatUnread: number;
  friends: FriendItem[];
}
