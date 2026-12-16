import { makePaletteAvatar } from '@/shared/lib/avatar';
import { AVATAR_PRESETS, getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { ZhihuAnswer, ZhihuComment, ZhihuConfig } from './types';

export const STORAGE_KEY = 'memefun:tool:zhihu-question:v1';

export const MAX_ANSWERS = 8;
export const MAX_COMMENTS = 20;
export const MAX_SEARCHES = 6;
export const MAX_COUNT = 999999;

export const SAMPLE_TITLE = '《黑子的篮球》奇迹世代谁最强？';
export const SAMPLE_ANSWER_COUNT = '1,610';
export const SAMPLE_FOLLOW_COUNT = '2070';
export const SAMPLE_COMMENT_PLACEHOLDER = '写评论';

export const SAMPLE_ANSWER_TEXT = `如果只看个人能力，青峰大辉毫无疑问是最强的那个。他的无定式投篮和不讲理突破，几乎没有人能在一对一里拦住他。

但篮球从来不是一个人的运动。赤司征十郎的天帝之眼可以看穿对手的重心与呼吸，提前半步做出判断，把队友的能力全部激发出来。

而黑子哲也的存在更特殊。他没有出众的身体天赋，却用消失的运球和视线诱导，把球送到最该出现的位置，让整个诚凛都变得更强。

火神的跳跃力、绿间的全场三分、黄濑的完美模仿，每个人都在自己的位置上发光。奇迹世代之所以是奇迹世代，不是因为他们某一个人无敌，而是因为凑在一起时无人能挡。

[[所以谁才是真正的第一？]]

评论区来说说你的答案。`;

export const SAMPLE_EDIT_INFO = '编辑于 2026-11-22 11:32 · 广东';

export const SAMPLE_SEARCHES = `奇迹世代谁最强
青峰大辉有多强
赤司的天帝之眼
黑子消失的运球
火神的zone
绿间三分球`;

export const SAMPLE_ANSWERS: ZhihuAnswer[] = [
  {
    id: 'sample-answer-1',
    name: '黑子哲也',
    avatar: getAvatarPreset('黑子'),
    headline: '幻之第六人',
    badges: ['gold', 'quill'],
    likes: 1233,
    listened: 9,
    collects: 149,
    content: SAMPLE_ANSWER_TEXT,
    editInfo: SAMPLE_EDIT_INFO,
    searches: SAMPLE_SEARCHES,
    commentCount: 341,
    comments: [
      {
        id: 'sample-comment-1',
        name: '火神大我',
        avatar: getAvatarPreset('火神'),
        badge: true,
        content: '别说青峰了，我也想要黑子这样的搭档',
        time: '11-21',
        region: '安徽',
        hot: true,
        likes: 1008,
      },
      {
        id: 'sample-comment-2',
        name: '黄濑凉太',
        avatar: getAvatarPreset('黄濑'),
        badge: false,
        content: '我也想要这种搭档，不用抢球权，还能一起赢下比赛',
        time: '11-21',
        region: '安徽',
        hot: true,
        likes: 438,
      },
    ],
  },
];

export function makeSampleAnswers(): ZhihuAnswer[] {
  return SAMPLE_ANSWERS.map((answer) => ({
    ...answer,
    badges: [...answer.badges],
    comments: answer.comments.map((comment) => ({ ...comment })),
  }));
}

export function isSampleAnswers(answers: ZhihuAnswer[]): boolean {
  return JSON.stringify(answers) === JSON.stringify(SAMPLE_ANSWERS);
}

export const DEFAULT_CONFIG: ZhihuConfig = {
  status: {
    time: '21:46',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  title: SAMPLE_TITLE,
  answerCount: SAMPLE_ANSWER_COUNT,
  followCount: SAMPLE_FOLLOW_COUNT,
  commentAvatar: getAvatarPreset('绿间'),
  commentPlaceholder: SAMPLE_COMMENT_PLACEHOLDER,
  answers: SAMPLE_ANSWERS,
};

export function createZhihuId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function makeNewAnswer(existing: ZhihuAnswer[]): ZhihuAnswer {
  const usedAvatars = new Set(existing.map((answer) => answer.avatar));
  const nextPreset = AVATAR_PRESETS.find((preset) => !usedAvatars.has(preset.src));

  return {
    id: createZhihuId('answer'),
    name: '新答主',
    avatar: nextPreset?.src ?? makePaletteAvatar(existing.length),
    headline: '',
    badges: [],
    likes: 0,
    listened: 0,
    collects: 0,
    content: '',
    editInfo: '',
    searches: '',
    commentCount: 0,
    comments: [],
  };
}

export function makeNewComment(existing: ZhihuComment[]): ZhihuComment {
  const usedAvatars = new Set(existing.map((comment) => comment.avatar));
  const nextPreset = AVATAR_PRESETS.find((preset) => !usedAvatars.has(preset.src));

  return {
    id: createZhihuId('comment'),
    name: '新评论',
    avatar: nextPreset?.src ?? makePaletteAvatar(existing.length),
    badge: false,
    content: '',
    time: '刚刚',
    region: '',
    hot: false,
    likes: 0,
  };
}
