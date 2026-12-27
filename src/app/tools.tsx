import type { ComponentType, ReactNode } from 'react';
import {
  AppstoreOutlined,
  CommentOutlined,
  ContactsOutlined,
  MessageOutlined,
  PictureOutlined,
  QuestionCircleOutlined,
  SendOutlined,
  SmileOutlined,
  TeamOutlined,
  UnorderedListOutlined,
  UsergroupAddOutlined,
  WalletOutlined,
  XOutlined,
} from '@ant-design/icons';

import momentsIcon from '@/assets/朋友圈.svg';

export type ToolStatus = 'ready' | 'coming-soon';

export type ToolCategoryId = 'wechat' | 'feishu' | 'other';

export interface ToolCategory {
  id: ToolCategoryId;
  label: string;
  description: string;
}

/** Sections shown on the tool launcher, in display order. */
export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'wechat',
    label: '微信',
    description: '私聊、群聊、朋友圈、零钱、会话列表与通讯录',
  },
  {
    id: 'feishu',
    label: '飞书',
    description: '一对一私聊与多人群聊',
  },
  {
    id: 'other',
    label: '其他平台',
    description: 'B 站评论、知乎提问、X 帖子、表情包、图片处理与宫格拼图',
  },
];

export interface ToolDefinition {
  id: string;
  title: string;
  description: string;
  /** Hash route path, e.g. "/private-chat" */
  path: string;
  icon: ReactNode;
  status: ToolStatus;
  /** Launcher section this tool belongs to. */
  category: ToolCategoryId;
  /** Lazy entry for ready tools; each tool module default-exports its page. */
  load?: () => Promise<{ default: ComponentType }>;
}

export const TOOLS: ToolDefinition[] = [
  {
    id: 'private-chat',
    category: 'wechat',
    title: '微信私聊',
    description: '生成一对一聊天截图，支持红包、时间分隔与自定义状态栏',
    path: '/private-chat',
    icon: <MessageOutlined />,
    status: 'ready',
    load: () => import('@/tools/private-chat'),
  },
  {
    id: 'group-chat',
    category: 'wechat',
    title: '微信群聊',
    description: '生成群聊对话截图，支持多人头像、昵称与撤回消息',
    path: '/group-chat',
    icon: <TeamOutlined />,
    status: 'ready',
    load: () => import('@/tools/group-chat'),
  },
  {
    id: 'moments',
    category: 'wechat',
    title: '微信朋友圈',
    description: '生成多成员朋友圈动态截图，支持图片、文字与点赞评论',
    path: '/moments',
    icon: <img className="tool-card-icon-img" src={momentsIcon} alt="" />,
    status: 'ready',
    load: () => import('@/tools/moments'),
  },
  {
    id: 'wechat-balance',
    category: 'wechat',
    title: '微信零钱',
    description: '设置零钱余额，生成微信「我的零钱」页面截图',
    path: '/wechat-balance',
    icon: <WalletOutlined />,
    status: 'ready',
    load: () => import('@/tools/wechat-balance'),
  },
  {
    id: 'wechat-chat-list',
    category: 'wechat',
    title: '微信聊天列表',
    description: '生成微信首页聊天列表截图，支持官方预置头像、未读角标与消息预览',
    path: '/wechat-chat-list',
    icon: <UnorderedListOutlined />,
    status: 'ready',
    load: () => import('@/tools/wechat-chat-list'),
  },
  {
    id: 'wechat-friends',
    category: 'wechat',
    title: '微信好友列表',
    description: '生成微信通讯录页面截图，好友按首字拼音首字母自动归类',
    path: '/wechat-friends',
    icon: <ContactsOutlined />,
    status: 'ready',
    load: () => import('@/tools/wechat-friends'),
  },
  {
    id: 'feishu-chat',
    category: 'feishu',
    title: '飞书私聊',
    description: '生成飞书风格私聊截图，支持个性签名、连续气泡与表情回复',
    path: '/feishu-chat',
    icon: <SendOutlined />,
    status: 'ready',
    load: () => import('@/tools/feishu-chat'),
  },
  {
    id: 'feishu-group-chat',
    category: 'feishu',
    title: '飞书群聊',
    description: '生成飞书风格群聊截图，支持 @ 成员、加急、引用、入群提示与群置顶消息',
    path: '/feishu-group-chat',
    icon: <UsergroupAddOutlined />,
    status: 'ready',
    load: () => import('@/tools/feishu-group-chat'),
  },
  {
    id: 'bilibili-comment',
    category: 'other',
    title: 'B站评论',
    description: '生成B站评论详情截图，表单编辑主评论与相关回复，支持等级、UP 标识与点赞点踩',
    path: '/bilibili-comment',
    icon: <CommentOutlined />,
    status: 'ready',
    load: () => import('@/tools/bilibili-comment'),
  },
  {
    id: 'zhihu-question',
    category: 'other',
    title: '知乎提问',
    description: '生成知乎问题详情页截图，支持多回答、相关搜索与评论',
    path: '/zhihu-question',
    icon: <QuestionCircleOutlined />,
    status: 'ready',
    load: () => import('@/tools/zhihu-question'),
  },
  {
    id: 'x-post',
    category: 'other',
    title: 'X 帖子',
    description: '生成 X 帖子详情页截图，用户池下拉选择作者，支持媒体图片、线程回复、引用与广告回复',
    path: '/x-post',
    icon: <XOutlined />,
    status: 'ready',
    load: () => import('@/tools/x-post'),
  },
  {
    id: 'meme',
    category: 'other',
    title: '表情包',
    description: '选择表情包模板，自定义文字生成专属表情包',
    path: '/meme',
    icon: <SmileOutlined />,
    status: 'ready',
    load: () => import('@/tools/meme'),
  },
  {
    id: 'image-editor',
    category: 'other',
    title: '图片处理',
    description: '裁剪、缩放与格式转换，支持 PNG、JPG、WebP、AVIF、GIF、BMP 本地导出',
    path: '/image-editor',
    icon: <PictureOutlined />,
    status: 'ready',
    load: () => import('@/tools/image-editor'),
  },
  {
    id: 'collage',
    category: 'other',
    title: '宫格拼图',
    description: '将多张图片拼成宫格或长图，支持多种布局与比例、长图拼接和单图微调',
    path: '/collage',
    icon: <AppstoreOutlined />,
    status: 'ready',
    load: () => import('@/tools/collage'),
  },
];
