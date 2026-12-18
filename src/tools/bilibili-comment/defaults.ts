import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { BiliComment, BiliConfig, BiliMember } from './types';

export const STORAGE_KEY = 'memefun:tool:bilibili-comment:v1';

export const MAX_REPLIES = 50;
export const MAX_COUNT = 999999;

export const SAMPLE_ROOT: BiliComment = {
  id: 'sample-comment-root',
  letter: 'A',
  replyTo: '',
  content: '我才不是呢，我爸做菜的手艺我一点儿没传承。😂',
  time: '12月10日',
  region: '贵州',
  likes: 4,
  dislikes: 0,
};

export const SAMPLE_REPLIES: BiliComment[] = [
  {
    id: 'sample-comment-1',
    letter: 'B',
    replyTo: '',
    content: '没事，你会吃就是传承人🐶',
    time: '12月10日',
    region: '广东',
    likes: 1,
    dislikes: 0,
  },
  {
    id: 'sample-comment-2',
    letter: 'C',
    replyTo: '',
    content: '🤣🤣🤣快学习哈哈哈',
    time: '3天前',
    region: '青海',
    likes: 0,
    dislikes: 0,
  },
  {
    id: 'sample-comment-3',
    letter: 'D',
    replyTo: '',
    content: '[搜索：烹饪及享用]，你传承了享用🐶',
    time: '3天前',
    region: '广东',
    likes: 0,
    dislikes: 0,
  },
];

export function makeSampleRoot(): BiliComment {
  return { ...SAMPLE_ROOT };
}

export function makeSampleReplies(): BiliComment[] {
  return SAMPLE_REPLIES.map((reply) => ({ ...reply }));
}

export function isSampleComments(root: BiliComment, replies: BiliComment[]): boolean {
  return (
    JSON.stringify(root) === JSON.stringify(SAMPLE_ROOT) &&
    JSON.stringify(replies) === JSON.stringify(SAMPLE_REPLIES)
  );
}

export function isCommentsEmpty(root: BiliComment, replies: BiliComment[]): boolean {
  return (
    replies.length === 0 &&
    root.content.trim() === '' &&
    root.replyTo.trim() === '' &&
    root.time.trim() === '' &&
    root.region.trim() === '' &&
    root.likes === 0 &&
    root.dislikes === 0
  );
}

export function createBiliId(prefix = 'comment'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function makeEmptyRoot(letter = 'A'): BiliComment {
  return {
    id: createBiliId('comment'),
    letter,
    replyTo: '',
    content: '',
    time: '',
    region: '',
    likes: 0,
    dislikes: 0,
  };
}

export function makeNewReply(members: BiliMember[], rootLetter = 'A'): BiliComment {
  const preferred =
    members.find((member) => member.letter !== rootLetter)?.letter ??
    members[0]?.letter ??
    'A';

  return {
    id: createBiliId('comment'),
    letter: preferred,
    replyTo: '',
    content: '',
    time: '刚刚',
    region: '',
    likes: 0,
    dislikes: 0,
  };
}

export const DEFAULT_MEMBERS: BiliMember[] = [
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
  root: SAMPLE_ROOT,
  replies: SAMPLE_REPLIES,
  title: '评论详情',
  endText: 'ヾ(´3｀)ﾉ 再怎么找也没有啦',
  inputPlaceholder: '不发没关系，请继续友善哦~',
};
