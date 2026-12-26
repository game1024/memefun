import { makePaletteAvatar } from '@/shared/lib/avatar';
import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import { getFriendGroup } from './pinyin';
import type { FriendItem, FriendsConfig } from './types';

export const STORAGE_KEY = 'memefun:tool:wechat-friends:v1';

export const MAX_FRIENDS = 200;

export const SAMPLE_FRIENDS: FriendItem[] = [
  // Characters without their own preset avatar use the default placeholder
  // instead of borrowing another character's avatar.
  { id: 'sample-01', name: '安藤', subtitle: '', avatar: makePaletteAvatar(0) },
  { id: 'sample-02', name: '白井', subtitle: '', avatar: makePaletteAvatar(6) },
  { id: 'sample-03', name: '坂本', subtitle: '', avatar: makePaletteAvatar(7) },
  { id: 'sample-04', name: '柏木', subtitle: '', avatar: makePaletteAvatar(8) },
  { id: 'sample-05', name: '赤司', subtitle: '', avatar: getAvatarPreset('赤司') },
  { id: 'sample-06', name: '川上', subtitle: '', avatar: makePaletteAvatar(1) },
  { id: 'sample-07', name: '大野', subtitle: '', avatar: makePaletteAvatar(9) },
  { id: 'sample-08', name: '福田', subtitle: '', avatar: getAvatarPreset('福田') },
  { id: 'sample-09', name: '宫城', subtitle: '', avatar: makePaletteAvatar(10) },
  { id: 'sample-10', name: '黑子', subtitle: '', avatar: getAvatarPreset('黑子') },
  { id: 'sample-11', name: '火神', subtitle: '', avatar: getAvatarPreset('火神') },
  { id: 'sample-12', name: '黄濑', subtitle: '', avatar: getAvatarPreset('黄濑') },
  { id: 'sample-13', name: '降旗', subtitle: '', avatar: makePaletteAvatar(2) },
  { id: 'sample-14', name: '木村', subtitle: '', avatar: makePaletteAvatar(11) },
  { id: 'sample-15', name: '绿间', subtitle: '京都', avatar: getAvatarPreset('绿间') },
  { id: 'sample-16', name: '铃木', subtitle: '', avatar: makePaletteAvatar(12) },
  { id: 'sample-17', name: '森山', subtitle: '', avatar: makePaletteAvatar(3) },
  { id: 'sample-18', name: '青峰', subtitle: '', avatar: getAvatarPreset('青峰') },
  { id: 'sample-19', name: 'Riko', subtitle: '', avatar: makePaletteAvatar(4) },
  { id: 'sample-20', name: '水户部', subtitle: '', avatar: getAvatarPreset('水户部') },
  { id: 'sample-21', name: '桃井', subtitle: '', avatar: getAvatarPreset('桃井') },
  { id: 'sample-22', name: '小林', subtitle: '', avatar: makePaletteAvatar(13) },
  { id: 'sample-23', name: '樱井', subtitle: '', avatar: makePaletteAvatar(14) },
  { id: 'sample-24', name: '紫原', subtitle: '', avatar: getAvatarPreset('紫原') },
  { id: 'sample-25', name: '佐藤', subtitle: '', avatar: makePaletteAvatar(5) },
];

export const DEFAULT_CONFIG: FriendsConfig = {
  status: {
    time: '12:59',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  wechatUnread: 36,
  friends: SAMPLE_FRIENDS,
};

export function createFriendId(): string {
  return `friend-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function makeSampleFriends(): FriendItem[] {
  return SAMPLE_FRIENDS.map((friend) => ({ ...friend }));
}

export function isSampleFriends(friends: FriendItem[]): boolean {
  if (friends.length !== SAMPLE_FRIENDS.length) return false;
  return SAMPLE_FRIENDS.every((sample, index) => {
    const friend = friends[index];
    return (
      friend !== undefined &&
      friend.id === sample.id &&
      friend.name === sample.name &&
      friend.subtitle === sample.subtitle &&
      friend.avatar === sample.avatar
    );
  });
}

/** Default names picked when adding a new friend (kept neutral so the group chip is obvious). */
export const NEW_FRIEND_NAME = '新好友';

export { getFriendGroup };
