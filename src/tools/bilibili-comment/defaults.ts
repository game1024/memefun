import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { BiliConfig } from './types';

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
    name: '最好的喷口水十三世',
    avatar: getAvatarPreset('黄濑'),
    level: 4,
    up: false,
    vip: false,
  },
  {
    letter: 'B',
    name: '杨枝甘露呀12138',
    avatar: getAvatarPreset('绿间'),
    level: 2,
    up: false,
    vip: false,
  },
  {
    letter: 'C',
    name: '我的养生故事',
    avatar: getAvatarPreset('赤司'),
    level: 3,
    up: true,
    vip: false,
  },
  {
    letter: 'D',
    name: '我-新鲜萝卜皮',
    avatar: getAvatarPreset('青峰'),
    level: 6,
    up: false,
    vip: true,
  },
];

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
