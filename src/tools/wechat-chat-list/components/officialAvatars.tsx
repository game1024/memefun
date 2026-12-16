import type { OfficialAvatarId } from '../types';

export interface OfficialAvatarPreset {
  id: OfficialAvatarId;
  name: string;
}

/** Built-in official-style avatars shared by the chat list preview and picker. */
export const OFFICIAL_AVATAR_PRESETS: OfficialAvatarPreset[] = [
  { id: 'news', name: '腾讯新闻' },
  { id: 'file-transfer', name: '文件传输助手' },
  { id: 'official-accounts', name: '公众号' },
  { id: 'service-accounts', name: '服务号' },
  { id: 'customer-service', name: '客服消息' },
  { id: 'wechat-team', name: '微信团队' },
  { id: 'folded-chats', name: '折叠的聊天' },
  { id: 'wechat-pay', name: '微信支付' },
];

const OFFICIAL_AVATAR_IDS = new Set<string>(OFFICIAL_AVATAR_PRESETS.map((preset) => preset.id));

export function isOfficialAvatarId(value: unknown): value is OfficialAvatarId {
  return typeof value === 'string' && OFFICIAL_AVATAR_IDS.has(value);
}

/* ---------- 腾讯新闻：三色环形笔触 + 蓝色企鹅剪影 ---------- */

const NEWS_CENTER = 32;
const NEWS_RADIUS = 25.8;

function polar(radius: number, angle: number): [number, number] {
  const rad = (angle * Math.PI) / 180;
  return [
    NEWS_CENTER + radius * Math.cos(rad),
    NEWS_CENTER + radius * Math.sin(rad),
  ];
}

interface BrushArcOptions {
  /** Start angle in degrees (screen coordinates: 0 = right, 90 = down) */
  start: number;
  end: number;
  /** Brush width at `start`; tapers toward `end` */
  thickWidth: number;
  thinWidth: number;
}

/** Tapered crescent brush stroke along the ring, thick at `start` and thin at `end`. */
function brushArc({ start, end, thickWidth, thinWidth }: BrushArcOptions): string {
  const steps = 28;
  const outer: string[] = [];
  const inner: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = start + (end - start) * t;
    const width = thinWidth + (thickWidth - thinWidth) * (1 - Math.pow(t, 1.35));
    const [ox, oy] = polar(NEWS_RADIUS + width / 2, angle);
    const [ix, iy] = polar(NEWS_RADIUS - width / 2, angle);
    outer.push(`${i === 0 ? 'M' : 'L'} ${ox.toFixed(2)} ${oy.toFixed(2)}`);
    inner.push(`L ${ix.toFixed(2)} ${iy.toFixed(2)}`);
  }

  return `${outer.join(' ')} ${inner.reverse().join(' ')} Z`;
}

function BrushCap({ angle, width, fill }: { angle: number; width: number; fill: string }) {
  const [cx, cy] = polar(NEWS_RADIUS, angle);
  return <circle cx={cx.toFixed(2)} cy={cy.toFixed(2)} r={width / 2} fill={fill} />;
}

const NEWS_YELLOW_BRUSH = brushArc({ start: 150, end: 236, thickWidth: 8.2, thinWidth: 1.1 });
const NEWS_GREEN_BRUSH = brushArc({ start: 278, end: 394, thickWidth: 7.4, thinWidth: 1.1 });
const NEWS_RED_BRUSH = brushArc({ start: 46, end: 130, thickWidth: 8.6, thinWidth: 1.1 });

function NewsAvatar() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d={NEWS_YELLOW_BRUSH} fill="#fcd454" />
      <BrushCap angle={150} width={8.2} fill="#fcd454" />
      <path d={NEWS_GREEN_BRUSH} fill="#6cd4ac" />
      <BrushCap angle={278} width={7.4} fill="#6cd4ac" />
      <path d={NEWS_RED_BRUSH} fill="#ec345c" />
      <BrushCap angle={46} width={8.6} fill="#ec345c" />
      <g fill="#2454d4">
        <ellipse cx="32" cy="34" rx="10.2" ry="11.6" />
        <ellipse cx="32" cy="26.2" rx="8" ry="8.4" />
        <path d="M23 29.5c-2.6 2.6-3.8 7-2.9 10.9.5 2 2.6 1.9 3.4.1l2.3-5.4z" />
        <path d="M41 29.5c2.6 2.6 3.8 7 2.9 10.9-.5 2-2.6 1.9-3.4.1l-2.3-5.4z" />
        <ellipse cx="26.8" cy="45.3" rx="4.3" ry="2.2" />
        <ellipse cx="37.2" cy="45.3" rx="4.3" ry="2.2" />
      </g>
    </svg>
  );
}

/* ---------- 文件传输助手：绿色圆角方形 + 白色文件夹与箭头 ---------- */

function FileTransferAvatar() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#58c070" />
      <path
        d="M13 21.2a3 3 0 0 1 3-3h9.1a3 3 0 0 1 2.32 1.1l1.78 2.3H48a3 3 0 0 1 3 3V44a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3Z"
        fill="#fff"
      />
      <path d="M23.8 31.5h9.7v-3.3l8.3 5.4-8.3 5.4v-3.3h-9.7Z" fill="#58c070" />
    </svg>
  );
}

/* ---------- 公众号：蓝色圆角方形 + 白色双叶 ---------- */

function OfficialAccountsAvatar() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#3c84e4" />
      <path
        d="M30.9 44.8C26.8 44.6 21.4 42.2 18.4 35 16.8 31.2 16.1 26 16.2 20.6c.05-1.9 1.5-2.8 3.2-2.1 6.4 2.7 11.5 8.7 11.5 16.7Z"
        fill="#fff"
      />
      <path
        d="M33.1 44.8C37.2 44.6 42.6 42.2 45.6 35 47.2 31.2 47.9 26 47.8 20.6c-.05-1.9-1.5-2.8-3.2-2.1-6.4 2.7-11.5 8.7-11.5 16.7Z"
        fill="#fff"
      />
    </svg>
  );
}

/* ---------- 服务号：浅蓝圆角方形 + 白色双菱形 ---------- */

function ServiceAccountsAvatar() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#50acfc" />
      <g fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round">
        <path d="M24.5 17.5 32.5 29.5 24.5 46.5 16.5 32Z" />
        <path d="M39.5 17.5 47.5 32 39.5 46.5 31.5 29.5Z" />
      </g>
    </svg>
  );
}

/* ---------- 客服消息：蓝色圆角方形 + 白色气泡 ---------- */

function CustomerServiceAvatar() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#3e84e4" />
      <path
        d="M32 16C22.4 16 15 22.3 15 30c0 3.9 1.7 7.4 4.7 9.9l-.8 6.7c-.1.9.8 1.5 1.6 1l6.2-3.6c1.7.4 3.4.6 5.3.6 9.6 0 17-6.3 17-14s-7.4-14-17-14Z"
        fill="#fff"
      />
    </svg>
  );
}

/* ---------- 微信团队：绿色圆角方形 + 白色双气泡 ---------- */

function WechatTeamAvatar() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#58bc68" />
      <path
        d="M26.5 15.5C18.6 15.5 12.5 20.6 12.5 27c0 3.4 1.7 6.5 4.6 8.6l-1.9 6 6.7-3.3c1.6.4 3.1.6 4.6.6 7.9 0 14-5.1 14-11.9s-6.1-11.5-14-11.5Z"
        fill="#fff"
      />
      <path
        d="M39.5 27.5C32.9 27.5 27.5 32 27.5 37.5S32.9 47.5 39.5 47.5c1.5 0 2.9-.2 4.2-.6l6.1 3.1-1.6-5.7c2.3-1.9 3.3-4.3 3.3-6.8 0-5.5-5.4-10-12-10Z"
        fill="#fff"
        stroke="#58bc68"
        strokeWidth="2.4"
      />
      <circle cx="22.5" cy="25.5" r="1.8" fill="#58bc68" />
      <circle cx="30.5" cy="25.5" r="1.8" fill="#58bc68" />
      <circle cx="35.5" cy="36.4" r="1.6" fill="#58bc68" />
      <circle cx="43.5" cy="36.4" r="1.6" fill="#58bc68" />
    </svg>
  );
}

/* ---------- 折叠的聊天：浅灰圆角方形 + 橙色气泡与减号徽标 ---------- */

function FoldedChatsAvatar() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#f4f4f4" />
      <path
        d="M31 13.5C21.6 13.5 14 19.9 14 27.8c0 4.2 2 8 5.4 10.7L17 45.8l7.8-3.8c2 .5 4.1.8 6.2.8 9.4 0 17-6.4 17-14.3 0-8.6-7.6-15-17-15Z"
        fill="#eca450"
      />
      <circle cx="43.5" cy="43" r="9.6" fill="#eca450" stroke="#f4f4f4" strokeWidth="2.6" />
      <rect x="39" y="41.4" width="9" height="3.2" rx="1.6" fill="#ffffff" />
    </svg>
  );
}

/* ---------- 微信支付：绿色圆角方形 + 白色气泡与对勾 ---------- */

function WechatPayAvatar() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#07c160" />
      <path
        d="M33 14.5C22 14.5 13.5 21.4 13.5 30.6c0 5.4 2.9 10.2 7.7 13.4L18 51l10.4-4.3c1.6.3 3.1.4 4.6.4 11 0 19.5-6.9 19.5-16.1 0-8.6-8.5-16.5-19.5-16.5Z"
        fill="#fff"
      />
      <path
        d="M24.5 31.2 30.5 37l11.3-11.2"
        fill="none"
        stroke="#07c160"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OfficialAvatar({ id }: { id: OfficialAvatarId }) {
  switch (id) {
    case 'news':
      return <NewsAvatar />;
    case 'file-transfer':
      return <FileTransferAvatar />;
    case 'official-accounts':
      return <OfficialAccountsAvatar />;
    case 'service-accounts':
      return <ServiceAccountsAvatar />;
    case 'customer-service':
      return <CustomerServiceAvatar />;
    case 'wechat-team':
      return <WechatTeamAvatar />;
    case 'folded-chats':
      return <FoldedChatsAvatar />;
    case 'wechat-pay':
      return <WechatPayAvatar />;
    default:
      return <NewsAvatar />;
  }
}
