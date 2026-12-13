import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { GroupChatConfig } from './types';

export const STORAGE_KEY = 'memefun:tool:group-chat:v1';

export const SAMPLE_TEXT = `A说：今天的练习赛，大家辛苦了
时间：9月3日 19:27
B说：黄濑，你怎么也在群里
C说：好过分啊火神君，我可是专门来看小黑子的✨
D说：我是来确认火神的投篮姿势的
B说：我的姿势怎么了
D说：太粗糙了，简直是在亵渎篮球
A说：绿间君说话还是这么不留情面
C说：算了算了，练习赛赢了，去吃汉堡吧
B说：这个我赞成
D说：我不要汉堡，我要去年糕店
A说：年糕店在车站另一边，走过去要二十分钟
D说：尽人事，以待天命。我已经查过今天的幸运物了
B说：你的幸运物不会又是年糕吧
D说：[红包：年糕基金，每人一份]
C说：绿间竟然发红包了，今天太阳从西边出来了
撤回：绿间撤回了一条消息
A说：我已经看到了
B说：[转账：500]
B说：汉堡钱先转你，订位就交给你了
C说：那小黑子输定了
A说：[转账：0.01：未接收]
A说：先转一分钱试试群收款
C说：小黑子，一分钱也太可爱了吧
D说：毫无意义
A说：这就是影子的存在感
B说：完全没懂！`;

export const DEFAULT_MEMBERS = [
  { letter: 'A', name: '黑子', avatar: getAvatarPreset('黑子') },
  { letter: 'B', name: '火神', avatar: getAvatarPreset('火神') },
  { letter: 'C', name: '黄濑', avatar: getAvatarPreset('黄濑') },
  { letter: 'D', name: '绿间', avatar: getAvatarPreset('绿间') },
];

export const DEFAULT_CONFIG: GroupChatConfig = {
  groupName: '奇迹一家人',
  memberCount: 7,
  members: DEFAULT_MEMBERS,
  status: {
    time: '21:27',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  text: SAMPLE_TEXT,
};

/** Previous default content, used to upgrade group data saved before the rebrand. */
const LEGACY_GROUP_NAME = '取经一家人';

const LEGACY_MEMBER_NAMES: Record<string, string> = {
  A: '师父',
  B: '孙悟空',
  C: '猪八戒',
  D: '沙僧',
};

const LEGACY_SAMPLE_TEXT = `A说：老子真生气了😠
时间：9月3日 19:27
撤回：猪八戒撤回了一条消息
C说：咋了？师傅
A说：还没下班
A说：谁特么把厕所门锁了？
D说：哈哈哈😃
B说：不好意思，师父，下班着急了...
A说：你个死猴子
A说：锁厕所，你怕我偷粑粑😠
A说：关的时候也不问一哈，里面有没有人
B说：Ծ‸Ծ 尴尬
A说：快点给我打开
B说：不好意思，师傅，我到家了😅
A说：卧槽😱
B说：钥匙在前台，你自己找人拿下
A说：......
A说：谁去帮贫僧拿下？
C说：师父，我去😃
A说：关键时刻，还是八戒靠得住👍
C说：不过，有个条件
A说：￣へ￣
C说：借点钱
A说：你好，我现在有事不在，一会再和你练习
A说：联系
C说：😅
D说：[红包：上帝奖励，八戒快拿]
撤回：下面的小编也没词了`;

/**
 * Upgrade data saved with the old Journey to the West defaults.
 * Only values that still match the old defaults are replaced, so custom edits survive.
 */
export function migrateLegacyDefaults(config: GroupChatConfig): GroupChatConfig {
  const usesDefaultGroupName =
    config.groupName === LEGACY_GROUP_NAME || config.groupName === DEFAULT_CONFIG.groupName;
  const groupName = usesDefaultGroupName ? DEFAULT_CONFIG.groupName : config.groupName;
  const memberCount =
    usesDefaultGroupName && config.memberCount === 4
      ? DEFAULT_CONFIG.memberCount
      : config.memberCount;
  const text = config.text === LEGACY_SAMPLE_TEXT ? DEFAULT_CONFIG.text : config.text;
  const members = config.members.map((member) => {
    if (LEGACY_MEMBER_NAMES[member.letter] !== member.name) return member;
    const replacement = DEFAULT_CONFIG.members.find((item) => item.letter === member.letter);
    return replacement
      ? { ...member, name: replacement.name, avatar: replacement.avatar }
      : member;
  });

  return { ...config, groupName, memberCount, text, members };
}
