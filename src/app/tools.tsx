import type { ComponentType, ReactNode } from 'react';
import {
  CommentOutlined,
  MessageOutlined,
  SmileOutlined,
  TeamOutlined,
} from '@ant-design/icons';

import momentsIcon from '@/assets/朋友圈.svg';

export type ToolStatus = 'ready' | 'coming-soon';

export interface ToolDefinition {
  id: string;
  title: string;
  description: string;
  /** Hash route path, e.g. "/private-chat" */
  path: string;
  icon: ReactNode;
  status: ToolStatus;
  /** Lazy entry for ready tools; each tool module default-exports its page. */
  load?: () => Promise<{ default: ComponentType }>;
}

export const TOOLS: ToolDefinition[] = [
  {
    id: 'private-chat',
    title: '微信私聊',
    description: '生成一对一聊天截图，支持红包、时间分隔与自定义状态栏',
    path: '/private-chat',
    icon: <MessageOutlined />,
    status: 'ready',
    load: () => import('@/tools/private-chat'),
  },
  {
    id: 'group-chat',
    title: '微信群聊',
    description: '生成群聊对话截图，支持多人头像、昵称与撤回消息',
    path: '/group-chat',
    icon: <TeamOutlined />,
    status: 'ready',
    load: () => import('@/tools/group-chat'),
  },
  {
    id: 'moments',
    title: '微信朋友圈',
    description: '生成多成员朋友圈动态截图，支持图片、文字与点赞评论',
    path: '/moments',
    icon: <img className="tool-card-icon-img" src={momentsIcon} alt="" />,
    status: 'ready',
    load: () => import('@/tools/moments'),
  },
  {
    id: 'bilibili-comment',
    title: 'B站评论',
    description: '生成B站评论详情截图，支持等级、UP 标识、点赞点踩与相关回复',
    path: '/bilibili-comment',
    icon: <CommentOutlined />,
    status: 'ready',
    load: () => import('@/tools/bilibili-comment'),
  },
  {
    id: 'meme',
    title: '表情包',
    description: '选择表情包模板，自定义文字生成专属表情包',
    path: '/meme',
    icon: <SmileOutlined />,
    status: 'ready',
    load: () => import('@/tools/meme'),
  },
];
