import { makePaletteAvatar } from '@/shared/lib/avatar';
import { AVATAR_PRESETS, getAvatarPreset } from '@/shared/lib/avatarPresets';

import {
  X_POSTER_MAIN,
  X_POSTER_PHANTOM,
  X_POSTER_TACTICS,
  X_POSTER_WATCH,
  X_POSTER_WINTER,
} from './mediaPosters';
import type { XCounts, XMainPost, XPostConfig, XQuote, XReply } from './types';

export const STORAGE_KEY = 'memefun:tool:x-post:v1';

export const MAX_REPLIES = 20;
export const MAX_MEDIA = 2;
export const MAX_TEXT = 4000;

export const EMPTY_COUNTS: XCounts = {
  replies: '',
  reposts: '',
  likes: '',
  bookmarks: '',
};

export const SAMPLE_MAIN_TEXT = `《黑子的篮球》新企划今天上线！🏀

我们想把「团队篮球」装进你的手机。

冬季杯预选赛今天开打，我们想和你一起见证每一场比赛。

来看看首发阵容，然后告诉我们你最期待谁的表现 👇`;

export const SAMPLE_REPLY_LINKS = `大概一分钟，就能把比赛装进手机 ➡️📱

iOS: https://seirin.example/winter-cup
Android: play.seirin.example/app

喜欢吗？想看谁的比赛？告诉我们 👇
forms.example/kuroko-feedback`;

export const SAMPLE_QUOTE: XQuote = {
  name: '黑子哲也',
  handle: '@KurokoTetsuya',
  avatar: getAvatarPreset('黑子'),
  verified: 'gold',
  time: 'Nov 25',
  replyTo: '@KurokoTetsuya',
  text: `大概一分钟，就能在手机上看到整场比赛 ➡️📱

iOS: https://seirin.example/winter-cup
Android: play.seirin.example/app`,
  media: [
    { image: X_POSTER_WATCH, duration: '0:29' },
    { image: X_POSTER_WINTER, duration: '0:23' },
  ],
};

export const SAMPLE_MAIN: XMainPost = {
  pinned: true,
  name: '黑子哲也',
  handle: '@KurokoTetsuya',
  avatar: getAvatarPreset('黑子'),
  verified: 'gold',
  text: SAMPLE_MAIN_TEXT,
  media: [{ image: X_POSTER_MAIN, duration: '0:17' }],
  aiLabel: true,
  timeText: '2:00 PM · Nov 25, 2026',
  views: '128.6K',
  counts: { replies: '158', reposts: '226', likes: '824', bookmarks: '67' },
};

export const SAMPLE_REPLIES: XReply[] = [
  {
    id: 'sample-reply-1',
    name: '黑子哲也',
    handle: '@KurokoTetsuya',
    avatar: getAvatarPreset('黑子'),
    verified: 'gold',
    time: 'Nov 25',
    text: `来看看这次的观赛企划：

→ 奇迹世代全员登场，零帧误会
→ 诚凛 vs 海常练习赛全程回顾
→ 消失的运球、无定式投篮、天帝之眼一次看够
→ 在 @SeirinHigh，@KaijoHigh，@TooHigh 和 @TeikoMiddle 同步上线`,
    media: [{ image: X_POSTER_PHANTOM, duration: '' }],
    aiLabel: true,
    adFrom: '',
    thread: true,
    counts: { replies: '2', reposts: '5', likes: '41', bookmarks: '' },
    quote: null,
  },
  {
    id: 'sample-reply-2',
    name: '黑子哲也',
    handle: '@KurokoTetsuya',
    avatar: getAvatarPreset('黑子'),
    verified: 'gold',
    time: 'Nov 25',
    text: SAMPLE_REPLY_LINKS,
    media: [
      { image: X_POSTER_WATCH, duration: '0:28' },
      { image: X_POSTER_WINTER, duration: '0:23' },
    ],
    aiLabel: true,
    adFrom: '',
    thread: false,
    counts: { replies: '4', reposts: '7', likes: '43', bookmarks: '' },
    quote: null,
  },
  {
    id: 'sample-reply-3',
    name: 'TactiBoard',
    handle: '@tactiboard',
    avatar: getAvatarPreset('赤司'),
    verified: 'gold',
    time: 'Nov 25',
    text: `卫星视角看球场，3D 战术板一键生成。适用于任何一场比赛。

30 秒生成你的专属战术板`,
    media: [{ image: X_POSTER_TACTICS, duration: '' }],
    aiLabel: false,
    adFrom: 'tactiboard.example',
    thread: false,
    counts: { replies: '', reposts: '334', likes: '3.2K', bookmarks: '' },
    quote: null,
  },
  {
    id: 'sample-reply-4',
    name: '黄濑凉太',
    handle: '@KiseRyota',
    avatar: getAvatarPreset('黄濑'),
    verified: 'blue',
    time: 'Nov 25',
    text: '哇，已经等不及要用了',
    media: [],
    aiLabel: false,
    adFrom: '',
    thread: true,
    counts: { replies: '1', reposts: '', likes: '6', bookmarks: '' },
    quote: null,
  },
  {
    id: 'sample-reply-5',
    name: '黑子哲也',
    handle: '@KurokoTetsuya',
    avatar: getAvatarPreset('黑子'),
    verified: 'gold',
    time: 'Nov 25',
    text: '点这里：',
    media: [],
    aiLabel: false,
    adFrom: '',
    thread: false,
    counts: { replies: '', reposts: '', likes: '3', bookmarks: '' },
    quote: SAMPLE_QUOTE,
  },
];

export function makeSampleReplies(): XReply[] {
  return JSON.parse(JSON.stringify(SAMPLE_REPLIES)) as XReply[];
}

export function isSampleReplies(replies: XReply[]): boolean {
  return JSON.stringify(replies) === JSON.stringify(SAMPLE_REPLIES);
}

export const DEFAULT_CONFIG: XPostConfig = {
  status: {
    time: '21:46',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  main: SAMPLE_MAIN,
  replies: SAMPLE_REPLIES,
};

export function createXId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function makeNewReply(existing: XReply[], avatarIndex: number): XReply {
  const usedAvatars = new Set(existing.map((reply) => reply.avatar));
  const nextPreset = AVATAR_PRESETS.find((preset) => !usedAvatars.has(preset.src));

  return {
    id: createXId('reply'),
    name: '新用户',
    handle: '@new_user',
    avatar: nextPreset?.src ?? makePaletteAvatar(avatarIndex),
    verified: 'none',
    time: 'Nov 25',
    text: '',
    media: [],
    aiLabel: false,
    adFrom: '',
    thread: false,
    counts: { ...EMPTY_COUNTS },
    quote: null,
  };
}
