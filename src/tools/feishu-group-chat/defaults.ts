import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { FeishuGroupConfig } from './types';

export const STORAGE_KEY = 'memefun:tool:feishu-group-chat:v1';

export const SAMPLE_TEXT = `日期：今天
时间：15:29
A说：@B 周末的练习赛可以开始报名了吗
加急：B
回复数：2
已读：7
B说：[引用：A：@B 周末的练习赛可以开始报名了吗] @A 可以，先确认大家的时间
C说：我周六下午都有空
C说：地点还是老地方吗
表情回复：OK
邀请：D 青峰
日期：昨天
时间：昨天 21:10
D说：@所有人 场馆已经约好了，周六下午两点集合
B说：[引用：C：我周六下午都有空] 收到，我会提前到场热身
B说：赛程表 https://example.com/schedule 大家记得看
表情回复[C]：THUMBSUP
A说：@D 好的，我带训练服`;

export const DEFAULT_MEMBERS = [
  {
    letter: 'A',
    name: '黑子',
    avatar: getAvatarPreset('黑子'),
    signature: '诚凛高中篮球部',
  },
  {
    letter: 'B',
    name: '火神',
    avatar: getAvatarPreset('火神'),
    signature: '篮球就是我的全部！',
  },
  {
    letter: 'C',
    name: '黄濑',
    avatar: getAvatarPreset('黄濑'),
    signature: '海常高校 · 模特',
  },
  {
    letter: 'D',
    name: '绿间',
    avatar: getAvatarPreset('绿间'),
    signature: '尽人事以待天命',
  },
];

export const DEFAULT_CONFIG: FeishuGroupConfig = {
  groupName: '奇迹的世代',
  memberCount: 10,
  robotCount: 0,
  pinnedText: '[群公告] 周末练习赛集合时间与场馆安排',
  pinnedBy: 'D',
  members: DEFAULT_MEMBERS,
  status: {
    time: '22:25',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  text: SAMPLE_TEXT,
};
