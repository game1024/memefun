import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { MomentImage, MomentsConfig } from './types';

export const STORAGE_KEY = 'memefun:tool:moments:v1';

export const SAMPLE_TEXT = `C内容：训练结束后大家一起去野餐，天气超好，拍了几张照片～小黑子也来了✨
C图片：[1][2][3][4]
C时间：11分钟前
C点赞：[黑子][火神][绿间]
C评论：[火神]你到底是来训练的还是来拍照的？
C评论：[黑子]黄濑君，照片里没有我。
C评论：[绿间]尽人事以待天命。今天的幸运物是野餐垫。
C评论：[黄濑] 回复 [黑子]因为小黑子太没有存在感了，下次一定拍到你！
A内容：今天的天很蓝，适合投篮。
A图片：[5]
A时间：1小时前
A点赞：[火神][黄濑]
A评论：[火神]下次一对一，我不会输。
A评论：[黄濑]小黑子，照片拍得不错嘛。`;

function makePlaceholderImage(index: number): MomentImage {
  const palettes = [
    ['#A9D8F2', '#EDF8FF', '#FFE29A', '#A8D58A', '#6FB56A'],
    ['#F8C9A6', '#FFF3E8', '#FFD27A', '#E7B78C', '#C98A62'],
    ['#B8D8C8', '#EEF8F2', '#FFF0B8', '#9AC8A8', '#6E9F7C'],
    ['#C9C4EA', '#F4F1FF', '#FFE0A0', '#B6A8D9', '#8E7FBC'],
  ] as const;
  const [top, bottom, sun, hill1, hill2] = palettes[index % palettes.length] ?? palettes[0];

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">` +
    `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/>` +
    `</linearGradient></defs>` +
    `<rect width="800" height="800" fill="url(#sky)"/>` +
    `<circle cx="${600 - index * 45}" cy="${130 + index * 25}" r="86" fill="${sun}"/>` +
    `<path d="M0 560 Q200 430 400 540 T800 500 V800 H0Z" fill="${hill1}"/>` +
    `<path d="M0 670 Q240 560 480 650 T800 610 V800 H0Z" fill="${hill2}"/>` +
    `<ellipse cx="390" cy="700" rx="190" ry="54" fill="#FFF7EA" opacity="0.9"/>` +
    `<circle cx="300" cy="690" r="18" fill="#E4936A"/>` +
    `<circle cx="430" cy="710" r="14" fill="#F2C14E"/>` +
    `</svg>`;

  return {
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    width: 800,
    height: 800,
  };
}

export const DEFAULT_IMAGES = [0, 1, 2, 3, 4].map(makePlaceholderImage);

export const DEFAULT_MEMBERS = [
  { letter: 'A', name: '黑子', avatar: getAvatarPreset('黑子') },
  { letter: 'B', name: '火神', avatar: getAvatarPreset('火神') },
  { letter: 'C', name: '黄濑', avatar: getAvatarPreset('黄濑') },
  { letter: 'D', name: '绿间', avatar: getAvatarPreset('绿间') },
];

export const DEFAULT_CONFIG: MomentsConfig = {
  members: DEFAULT_MEMBERS,
  status: {
    time: '21:27',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  text: SAMPLE_TEXT,
  images: DEFAULT_IMAGES,
};
