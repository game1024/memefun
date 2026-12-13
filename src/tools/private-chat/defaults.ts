import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { ChatConfig } from './types';

const DEFAULT_MY_AVATAR = getAvatarPreset('黑子');
const DEFAULT_OTHER_AVATAR = getAvatarPreset('火神');

export const STORAGE_KEY = 'memefun:wechat-chat-maker:v1';

export const SAMPLE_TEXT = `A说：火神君，你今天的训练迟到了
时间：9月3日 19:27
B说：抱歉，路上排队买汉堡了
A说：这已经是这周第三次了
B说：不吃饱哪有力气打球🍔
A说：那你的体重怎么办
B说：……别学赤司说话
A说：我什么都没说
B说：喂，周末来一场 1 on 1 吧
A说：可以，不过我有个条件
B说：什么条件？
A说：输的人请吃汉堡
B说：成交，你可别后悔
A说：我不会输的
B说：[红包：赢了给你买十个汉堡]
A说：谢谢，红包我先收了
B说：喂！那是有条件的！😤
A说：[转账：1000]
A说：那这几个月的饮料钱一起结给你
B说：喂，我什么时候成小卖部了
B说：[转账：520]
B说：算了，汉堡基金先转你，别说我赖账
A说：火神君，你果然是个好人
A说：[转账：0.01：未接收]
A说：先转一分钱，测试一下功能
B说：……你是认真的吗
撤回：火神撤回了一条消息
A说：别撤了，我都看到了`;

export const DEFAULT_CONFIG: ChatConfig = {
  otherName: '火神',
  myAvatar: DEFAULT_MY_AVATAR,
  otherAvatar: DEFAULT_OTHER_AVATAR,
  status: {
    time: '21:27',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  text: SAMPLE_TEXT,
};
