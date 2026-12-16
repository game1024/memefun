import { useId } from 'react';

import type { ZhihuAuthorBadge } from '../types';

export const AUTHOR_BADGE_OPTIONS: { id: ZhihuAuthorBadge; label: string }[] = [
  { id: 'gold', label: '优秀答主' },
  { id: 'quill', label: '盐选作者' },
  { id: 'laurel', label: '认证徽章' },
];

export function AuthorBadgeIcon({ type }: { type: ZhihuAuthorBadge }) {
  switch (type) {
    case 'gold':
      return <GoldBadgeIcon />;
    case 'quill':
      return <QuillBadgeIcon />;
    case 'laurel':
      return <LaurelBadgeIcon />;
    default:
      return null;
  }
}

/* ---------- 优秀答主：金色六边形 + 皇冠 ---------- */

function GoldBadgeIcon() {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient
          id={gradientId}
          x1="4"
          y1="2"
          x2="20"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#e9cd8c" />
          <stop offset="0.5" stopColor="#cfa157" />
          <stop offset="1" stopColor="#b2823a" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.9 20.2 6.5v11L12 22.1 3.8 17.5v-11Z"
        fill={`url(#${gradientId})`}
        stroke={`url(#${gradientId})`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M12 4.7 17.6 7.9v7.2L12 18.3l-5.6-3.2V7.9Z" fill="#fff" opacity="0.95" />
      <path
        d="M7.9 14.9h8.2v-1l-1.1-3.1-2.1 1.7L12 8.7l-.95 3.8-2.1-1.7-1.05 3.1Z"
        fill="#c79a4e"
      />
    </svg>
  );
}

/* ---------- 盐选作者：紫色圆形 + 白色钢笔尖 ---------- */

function QuillBadgeIcon() {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={gradientId} cx="0.35" cy="0.3" r="0.9">
          <stop stopColor="#b79bf0" />
          <stop offset="1" stopColor="#7a55cc" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="10.7" fill="#4a3a86" />
      <circle cx="12" cy="12" r="8.5" fill={`url(#${gradientId})`} />
      <path
        d="M16.5 6.3 18.4 8.2 10.7 15.9 5.9 17.7l1.8-4.8Z"
        fill="#fff"
        stroke="#fff"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
      <circle cx="12.3" cy="11.9" r="1.05" fill="#5b3ea8" />
    </svg>
  );
}

/* ---------- 认证徽章：蓝色圆形 + 月桂枝与对勾气泡 ---------- */

function LaurelBadgeIcon() {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={gradientId} cx="0.35" cy="0.3" r="0.9">
          <stop stopColor="#8fb4f5" />
          <stop offset="1" stopColor="#4a78dd" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="10.7" fill="#1f3a70" />
      <circle cx="12" cy="12" r="8.6" fill={`url(#${gradientId})`} />
      <g fill="#eaf2ff">
        <path d="M4.5 9.3c1.5.2 2.7 1 3.3 2.2-1.6.2-2.9-.5-3.3-2.2Z" />
        <path d="M4.9 12.8c1.4 0 2.6.6 3.3 1.7-1.5.4-2.9-.1-3.3-1.7Z" />
        <path d="M19.5 9.3c-1.5.2-2.7 1-3.3 2.2 1.6.2 2.9-.5 3.3-2.2Z" />
        <path d="M19.1 12.8c-1.4 0-2.6.6-3.3 1.7 1.5.4 2.9-.1 3.3-1.7Z" />
      </g>
      <rect x="7.4" y="7.4" width="9.2" height="7.5" rx="1.4" fill="#fff" />
      <path d="M10.1 14.9 9.2 17.4l2.9-1.4Z" fill="#fff" />
      <path
        d="m9.9 11.1 1.7 1.6 3-3"
        fill="none"
        stroke="#4a78dd"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------- 评论红标：红色圆形 + 白色小杯子 ---------- */

export function CommentBadgeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10.8" fill="#7e2b33" />
      <circle cx="12" cy="12" r="8.6" fill="#d26469" />
      <path
        d="M9.1 8.4c0-1.7 1.2-2.9 2.8-2.9h.2c1.6 0 2.8 1.2 2.8 2.9v.4H9.1Z"
        fill="#fff"
      />
      <rect x="8.2" y="9.9" width="7.6" height="1.5" rx="0.75" fill="#fff" />
      <path
        d="M9.4 12.5h5.2l-.8 4.2c-.15.8-.8 1.3-1.6 1.3h-.4c-.8 0-1.45-.5-1.6-1.3Z"
        fill="#fff"
      />
    </svg>
  );
}
