import { useId, type ReactNode } from 'react';

import type { XVerified } from '../types';

function Svg({
  children,
  size = 20,
  viewBox = '0 0 24 24',
  strokeWidth = 1.8,
  fill = 'none',
  className,
}: {
  children: ReactNode;
  size?: number;
  viewBox?: string;
  strokeWidth?: number;
  fill?: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox={viewBox}
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function BackIcon() {
  return (
    <Svg size={24} strokeWidth={2}>
      <path d="M19.5 12h-15M11 4.8 3.8 12l7.2 7.2" />
    </Svg>
  );
}

export function PinIcon({ size = 15 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <g transform="rotate(40 12 12)" fill="currentColor">
        <path d="M9.2 3h5.6v1.8L13.4 6.4v3.2l2.2 2.2v1.6h-2.8v6.4l-.8 1.6-.8-1.6v-6.4H8.4v-1.6l2.2-2.2V6.4L9.2 4.8Z" />
      </g>
    </svg>
  );
}

export function VerifiedBadge({
  kind,
  size = 17,
}: {
  kind: XVerified;
  size?: number;
}) {
  const gradientId = useId();

  if (kind === 'none') return null;

  if (kind === 'blue') {
    return (
      <svg
        className="x-verified"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="12" cy="12" r="10.2" fill="#1d9bf0" />
        <path
          d="m7.5 12.3 3 3 6-6.4"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      className="x-verified"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f8d76b" />
          <stop offset="0.55" stopColor="#e9b81f" />
          <stop offset="1" stopColor="#c8940c" />
        </linearGradient>
      </defs>
      <g fill={`url(#${gradientId})`}>
        <circle cx="12" cy="12" r="8.6" />
        <circle cx="19.8" cy="12" r="2.7" />
        <circle cx="17.52" cy="17.52" r="2.7" />
        <circle cx="12" cy="19.8" r="2.7" />
        <circle cx="6.48" cy="17.52" r="2.7" />
        <circle cx="4.2" cy="12" r="2.7" />
        <circle cx="6.48" cy="6.48" r="2.7" />
        <circle cx="12" cy="4.2" r="2.7" />
        <circle cx="17.52" cy="6.48" r="2.7" />
      </g>
      <path
        d="m7.6 12.2 2.9 2.9 5.9-6.1"
        fill="none"
        stroke="#2a1c00"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GrokIcon({ size = 21 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.8}>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M5.2 18.8 18.8 5.2" />
    </Svg>
  );
}

export function MoreDotsIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <circle cx="5.4" cy="12" r="1.65" />
      <circle cx="12" cy="12" r="1.65" />
      <circle cx="18.6" cy="12" r="1.65" />
    </svg>
  );
}

export function SparkleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M10 4.5 12 10l5.5 2-5.5 2-2 5.5L8 14l-5.5-2L8 10Z" />
      <path d="M18.6 3.2 19.5 6l2.8.9-2.8.9-.9 2.8-.9-2.8-2.8-.9 2.8-.9Z" />
    </svg>
  );
}

export function ReplyIcon({ size = 21 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.8}>
      <path d="M12.2 4.4a7.8 7.8 0 1 1-4.4 14.2l-3.4.8.9-3.1A7.8 7.8 0 0 1 12.2 4.4Z" />
    </Svg>
  );
}

export function RepostIcon({ size = 21 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.8}>
      <path d="M7 5.2 4 8.2l3 3" />
      <path d="M4 8.2h11.4a3.6 3.6 0 0 1 3.6 3.6v1.4" />
      <path d="m17 18.8 3-3-3-3" />
      <path d="M20 15.8H8.6A3.6 3.6 0 0 1 5 12.2v-1.4" />
    </Svg>
  );
}

export function LikeIcon({ size = 21 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.8}>
      <path d="M12 20.3S3.8 15.5 3.8 9.5A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.2 2.8c0 6-8.2 10.8-8.2 10.8Z" />
    </Svg>
  );
}

export function BookmarkIcon({ size = 21 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.8}>
      <path d="M6 4.2h12v16l-6-3.7-6 3.7Z" />
    </Svg>
  );
}

export function ShareIcon({ size = 21 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.8}>
      <path d="M12 15V4.5M8 8.5l4-4 4 4" />
      <path d="M5.5 11.5v7a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-7" />
    </Svg>
  );
}

export function MutedIcon({ size = 15 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
      <path
        d="M4.5 9.5v5h3l4 3.2V6.3l-4 3.2Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="m15.2 9.5 4.3 5m0-5-4.3 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ChevronDownIcon({ size = 14 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.7}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 14 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.7}>
      <path d="m9 6 6 6-6 6" />
    </Svg>
  );
}

export function ChatFabIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.7}>
      <path d="M12 4.2a7.8 7.8 0 1 1-4.3 14.3L4 19.4l.8-3.5A7.8 7.8 0 0 1 12 4.2Z" />
    </Svg>
  );
}

export function ImagePlaceholderIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.6}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="9.5" r="1.6" />
      <path d="m4.5 17 4.8-4.6 3.2 3 2.6-2.4 4.4 4" />
    </Svg>
  );
}
