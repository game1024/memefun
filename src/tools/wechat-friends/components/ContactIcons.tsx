export type ContactEntryId =
  | 'new-friends'
  | 'chat-only'
  | 'group-chat'
  | 'tags'
  | 'official-accounts'
  | 'service-accounts'
  | 'enterprise-contact';

export interface ContactEntryDefinition {
  id: ContactEntryId;
  label: string;
}

/** Fixed functional entries shown at the top of the WeChat contacts page. */
export const TOP_CONTACT_ENTRIES: ContactEntryDefinition[] = [
  { id: 'new-friends', label: '新的朋友' },
  { id: 'chat-only', label: '仅聊天的朋友' },
  { id: 'group-chat', label: '群聊' },
  { id: 'tags', label: '标签' },
  { id: 'official-accounts', label: '公众号' },
  { id: 'service-accounts', label: '服务号' },
];

export function ContactEntryIcon({ id }: { id: ContactEntryId }) {
  switch (id) {
    case 'new-friends':
      return <NewFriendsIcon />;
    case 'chat-only':
      return <ChatOnlyFriendsIcon />;
    case 'group-chat':
      return <GroupChatIcon />;
    case 'tags':
      return <TagIcon />;
    case 'official-accounts':
      return <OfficialAccountsIcon />;
    case 'service-accounts':
      return <ServiceAccountsIcon />;
    case 'enterprise-contact':
      return <EnterpriseContactIcon />;
    default:
      return <NewFriendsIcon />;
  }
}

/* ---------- 新的朋友：橙色底 + 白色人像 + 加号徽标 ---------- */

function NewFriendsIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#eea650" />
      <circle cx="29" cy="24.8" r="8" fill="#fff" />
      <path
        d="M15.8 47.8c0-8.2 4.8-12.8 13.2-12.8s13.2 4.6 13.2 12.8c0 .7-.5 1.2-1.2 1.2H17c-.7 0-1.2-.5-1.2-1.2Z"
        fill="#fff"
      />
      <circle cx="43.5" cy="40.5" r="8.8" fill="#fff" stroke="#eea650" strokeWidth="2.4" />
      <path
        d="M43.5 36.3v8.4M39.3 40.5h8.4"
        fill="none"
        stroke="#eea650"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ---------- 仅聊天的朋友：橙色底 + 白色气泡内嵌人像 ---------- */

function ChatOnlyFriendsIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#ee9e52" />
      <path
        d="M31.5 14.5c-9.4 0-17 6.3-17 14.2 0 4.4 2.4 8.4 6.2 11l-2 6.4 7.2-4c1.8.5 3.7.8 5.6.8 9.4 0 17-6.3 17-14.2s-7.6-14.2-17-14.2Z"
        fill="#fff"
      />
      <circle cx="31.5" cy="26.2" r="5.6" fill="#ee9e52" />
      <path
        d="M20.8 39.5c0-4.2 4.3-6.9 10.7-6.9s10.7 2.7 10.7 6.9c0 1.1-.8 1.7-2 1.7H22.8c-1.2 0-2-.6-2-1.7Z"
        fill="#ee9e52"
      />
    </svg>
  );
}

/* ---------- 群聊：绿色底 + 白色双人像 ---------- */

function GroupChatIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#58bc6c" />
      <g fill="#fff" stroke="#58bc6c" strokeWidth="2.6" strokeLinejoin="round">
        <circle cx="36.8" cy="23.2" r="6.4" />
        <path d="M27.2 47.8c0-7.6 4.4-12 10.8-12 4.2 0 7.4 1.8 9.3 5.1.9 1.6.4 3.5-1.1 4.4-1.6.9-3.5.5-4.7-.9-1.1-1.3-2.5-2-4.4-2-3 0-4.8 1.7-4.8 5.4Z" />
      </g>
      <g fill="#fff" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round">
        <circle cx="27.2" cy="24.8" r="7.2" />
        <path d="M14.6 47.6c0-7.7 4.8-12.2 12.8-12.2s12.8 4.5 12.8 12.2c0 .6-.5 1-1.1 1H15.7c-.6 0-1.1-.4-1.1-1Z" />
      </g>
    </svg>
  );
}

/* ---------- 标签：蓝色底 + 白色吊牌 ---------- */

function TagIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#4480d8" />
      <path
        d="M31.5 18.2h11.1a4.2 4.2 0 0 1 4.2 4.2v10.8a4.2 4.2 0 0 1-1.2 3L35 48.8a4.1 4.1 0 0 1-5.9 0L18 37.5a4.1 4.1 0 0 1 0-5.8Z"
        fill="#fff"
      />
      <circle cx="39.8" cy="26.6" r="2.7" fill="#4480d8" />
    </svg>
  );
}

/* ---------- 公众号：蓝色底 + 白色双叶 ---------- */

function OfficialAccountsIcon() {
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

/* ---------- 服务号：浅蓝底 + 白色双菱形 ---------- */

function ServiceAccountsIcon() {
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

/* ---------- 企业微信联系人：蓝色底 + 白色气泡与节点网络 ---------- */

function EnterpriseContactIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="10" fill="#4480d4" />
      <path
        d="M47.6 28.6C45.6 21.8 39.6 16.9 32 16.9 22.9 16.9 15.6 23.2 15.6 31.4c0 5.4 3.1 9.8 7.7 12.4L20.9 50.6l8.8-4.4c1.4.3 2.9.5 4.4.5"
        fill="none"
        stroke="#fff"
        strokeWidth="3.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M41.8 36 49.2 38.4 41.8 45.6 36.2 41.2Z"
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <g fill="#fff">
        <circle cx="41.8" cy="36" r="3" />
        <circle cx="49.2" cy="38.4" r="2.5" />
        <circle cx="41.8" cy="45.6" r="3" />
        <circle cx="36.2" cy="41.2" r="2.3" />
      </g>
    </svg>
  );
}

/* ---------- Index bar icons ---------- */

export function IndexArrowIcon() {
  return (
    <svg
      viewBox="0 0 12 12"
      width="10"
      height="10"
      fill="none"
      stroke="#191919"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" />
    </svg>
  );
}

export function IndexStarIcon() {
  return (
    <svg
      viewBox="0 0 12 12"
      width="10"
      height="10"
      fill="none"
      stroke="#191919"
      strokeWidth="1.1"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 1.6 7.45 4.55 10.7 5 8.35 7.3 8.9 10.5 6 8.98 3.1 10.5 3.65 7.3 1.3 5 4.55 4.55Z" />
    </svg>
  );
}

/* ---------- Bottom tab bar icons (通讯录 active) ---------- */

export function WechatOutlineTabIcon() {
  return (
    <svg viewBox="0 0 28 28" width="26" height="26" fill="none" aria-hidden="true">
      <path
        d="M13.6 4C7.4 4 2.4 8.1 2.4 13.2c0 2.9 1.5 5.4 4 7.1l-1.1 3.8 4.3-2.4c1.3.4 2.6.5 4 .5 6.2 0 11.2-4.1 11.2-9.2S19.8 4 13.6 4Z"
        fill="none"
        stroke="#191919"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ContactsFilledTabIcon() {
  return (
    <svg viewBox="0 0 28 28" width="26" height="26" fill="none" aria-hidden="true">
      <g fill="#58be6a">
        <circle cx="10.6" cy="8.8" r="4.6" />
        <path d="M2.8 22.8v-1.4c0-4 3.5-6.5 7.8-6.5s7.8 2.5 7.8 6.5v1.4c0 .6-.5 1-1.1 1H3.9c-.6 0-1.1-.4-1.1-1Z" />
        <rect x="19.2" y="8.4" width="6.2" height="2.2" rx="1.1" />
        <rect x="19.2" y="13.2" width="6.8" height="2.2" rx="1.1" />
        <rect x="19.2" y="18" width="4.4" height="2.2" rx="1.1" />
      </g>
    </svg>
  );
}

export function DiscoverTabIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      width="26"
      height="26"
      fill="none"
      stroke="#191919"
      strokeWidth="1.85"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="10.6" />
      <path d="M19.3 8.7 16 16l-7.3 3.3L12 12Z" />
    </svg>
  );
}

export function MeTabIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      width="26"
      height="26"
      fill="none"
      stroke="#191919"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="14" cy="9.2" r="4.7" />
      <path d="M4.8 23.2v-1.5c0-4.3 3.8-6.9 9.2-6.9s9.2 2.6 9.2 6.9v1.5Z" />
    </svg>
  );
}
