import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { BiliConfig, BiliMember } from './types';

export const STORAGE_KEY = 'memefun:tool:bilibili-comment:v1';

export const SAMPLE_TEXT = `A评论：我才不是呢，我爸做菜的手艺我一点儿没传承。😂
A时间：12月10日
A地区：贵州
A点赞：4
B回复：没事，你会吃就是传承人🐶
B时间：12月10日
B地区：广东
B点赞：1
C回复：🤣🤣🤣快学习哈哈哈
C时间：3天前
C地区：青海
D回复：[搜索：烹饪及享用]，你传承了享用🐶
D时间：3天前
D地区：广东`;

export const DEFAULT_MEMBERS = [
  {
    letter: 'A',
    name: '黑子',
    avatar: getAvatarPreset('黑子'),
    level: 4,
    up: false,
    vip: false,
  },
  {
    letter: 'B',
    name: '火神',
    avatar: getAvatarPreset('火神'),
    level: 2,
    up: false,
    vip: false,
  },
  {
    letter: 'C',
    name: '黄濑',
    avatar: getAvatarPreset('黄濑'),
    level: 3,
    up: true,
    vip: false,
  },
  {
    letter: 'D',
    name: '绿间',
    avatar: getAvatarPreset('绿间'),
    level: 6,
    up: false,
    vip: true,
  },
];

/** Previous built-in members (design-reference nicknames), swapped for DEFAULT_MEMBERS on load. */
const LEGACY_MEMBER_KEYS: Pick<BiliMember, 'letter' | 'name' | 'level' | 'up' | 'vip'>[] = [
  { letter: 'A', name: '最好的喷口水十三世', level: 4, up: false, vip: false },
  { letter: 'B', name: '杨枝甘露呀12138', level: 2, up: false, vip: false },
  { letter: 'C', name: '我的养生故事', level: 3, up: true, vip: false },
  { letter: 'D', name: '我-新鲜萝卜皮', level: 6, up: false, vip: true },
];

export function isLegacyDefaultMembers(members: BiliMember[]): boolean {
  return (
    members.length === LEGACY_MEMBER_KEYS.length &&
    members.every((member, index) => {
      const legacy = LEGACY_MEMBER_KEYS[index];
      return (
        legacy !== undefined &&
        member.letter === legacy.letter &&
        member.name === legacy.name &&
        member.level === legacy.level &&
        member.up === legacy.up &&
        member.vip === legacy.vip
      );
    })
  );
}

export const DEFAULT_CONFIG: BiliConfig = {
  members: DEFAULT_MEMBERS,
  status: {
    time: '18:57',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  text: SAMPLE_TEXT,
  title: '评论详情',
  endText: 'ヾ(´3｀)ﾉ 再怎么找也没有啦',
  inputPlaceholder: '不发没关系，请继续友善哦~',
};
