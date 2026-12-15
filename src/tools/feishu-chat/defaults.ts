import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { FeishuChatConfig } from './types';

const DEFAULT_MY_AVATAR = getAvatarPreset('黑子');
const DEFAULT_OTHER_AVATAR = getAvatarPreset('火神');

export const STORAGE_KEY = 'memefun:tool:feishu-chat:v1';

export const SAMPLE_TEXT = `日期：11月27日
时间：11月27日 14:15
B说：黑子，周末的练习赛你来看了吗
B说：青峰那家伙又放我们鸽子了
A说：去了，火神君最后那个灌篮很帅
A说：不过诚凛的防守还是有点乱
表情回复：OK
A说：下周对海常，要不要加练一下
日期：12月10日
时间：12月10日 14:00
A说：周六上午体育馆有空位吗
B说：能进吗
B说：我带上篮球和运动饮料
表情回复：赞
A说：好，我再叫上绿间一起`;

export const DEFAULT_CONFIG: FeishuChatConfig = {
  otherName: '火神',
  signature: '篮球就是我的全部！',
  myAvatar: DEFAULT_MY_AVATAR,
  otherAvatar: DEFAULT_OTHER_AVATAR,
  status: {
    time: '22:01',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  text: SAMPLE_TEXT,
};
