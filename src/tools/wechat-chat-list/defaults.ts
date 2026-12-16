import { getAvatarPreset } from '@/shared/lib/avatarPresets';

import type { ChatListConfig, ChatListItem } from './types';

export const STORAGE_KEY = 'memefun:tool:wechat-chat-list:v1';

export const MAX_CHATS = 40;

export const SAMPLE_CHATS: ChatListItem[] = [
  {
    id: 'sample-news',
    name: '腾讯新闻',
    preview: '快讯：本周冷空气来袭，多地迎来明显降温',
    time: '12:42',
    unread: 2,
    official: 'news',
    avatar: '',
  },
  {
    id: 'sample-file',
    name: '文件传输助手',
    preview: '-',
    time: '07:40',
    unread: 0,
    official: 'file-transfer',
    avatar: '',
  },
  {
    id: 'sample-friend',
    name: '黑子',
    preview: '周末的练习赛别忘了，老地方见！',
    time: '周日',
    unread: 0,
    official: null,
    avatar: getAvatarPreset('黑子'),
  },
  {
    id: 'sample-official',
    name: '公众号',
    preview: '快讯：本周精选文章推荐，点击查看完整内容，更多精彩请关注公众号',
    time: '11月18日',
    unread: 0,
    official: 'official-accounts',
    avatar: '',
  },
  {
    id: 'sample-team',
    name: '微信团队',
    preview: '微信团队欢迎你。很高兴你开启了微信生活，期待与你一起探索更多可能',
    time: '11月17日',
    unread: 0,
    official: 'wechat-team',
    avatar: '',
  },
];

export const DEFAULT_CONFIG: ChatListConfig = {
  status: {
    time: '12:42',
    signal: 5,
    network: '5G',
    battery: 86,
  },
  chats: SAMPLE_CHATS,
};

export function createChatId(): string {
  return `chat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function makeSampleChats(): ChatListItem[] {
  return SAMPLE_CHATS.map((chat) => ({ ...chat }));
}

export function isSampleChats(chats: ChatListItem[]): boolean {
  if (chats.length !== SAMPLE_CHATS.length) return false;
  return SAMPLE_CHATS.every((sample, index) => {
    const chat = chats[index];
    return (
      chat !== undefined &&
      chat.id === sample.id &&
      chat.name === sample.name &&
      chat.preview === sample.preview &&
      chat.time === sample.time &&
      chat.unread === sample.unread &&
      chat.official === sample.official &&
      chat.avatar === sample.avatar
    );
  });
}
