import akashi from '@/assets/avatars/赤司.png';
import aomine from '@/assets/avatars/青峰.png';
import fukuda from '@/assets/avatars/福田.png';
import kagami from '@/assets/avatars/火神.png';
import kise from '@/assets/avatars/黄濑.png';
import kuroko from '@/assets/avatars/黑子.png';
import midorima from '@/assets/avatars/绿间.png';
import momoi from '@/assets/avatars/桃井.png';
import murasakibara from '@/assets/avatars/紫原.png';
import shuihubu from '@/assets/avatars/水户部.png';

export interface AvatarPreset {
  name: string;
  src: string;
}

/** Preset avatars shared by the private and group chat tools. */
export const AVATAR_PRESETS: AvatarPreset[] = [
  { name: '黄濑', src: kise },
  { name: '绿间', src: midorima },
  { name: '黑子', src: kuroko },
  { name: '火神', src: kagami },
  { name: '紫原', src: murasakibara },
  { name: '赤司', src: akashi },
  { name: '青峰', src: aomine },
  { name: '桃井', src: momoi },
  { name: '水户部', src: shuihubu },
  { name: '福田', src: fukuda },
];

const FALLBACK_AVATAR = kuroko;

export function getAvatarPreset(name: string): string {
  return AVATAR_PRESETS.find((preset) => preset.name === name)?.src ?? FALLBACK_AVATAR;
}
