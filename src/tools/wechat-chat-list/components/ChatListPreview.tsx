import type { Ref } from 'react';

import PhoneFrame from '@/shared/components/PhoneFrame';

import type { ChatListConfig } from '../types';
import { OfficialAvatar } from './officialAvatars';

import '../styles.css';

interface ChatListPreviewProps {
  config: ChatListConfig;
  ref?: Ref<HTMLDivElement>;
}

function formatUnreadCount(count: number): string {
  return count > 99 ? '99+' : String(count);
}

export default function ChatListPreview({ config, ref }: ChatListPreviewProps) {
  const totalUnread = config.chats.reduce(
    (sum, chat) => sum + Math.max(0, Math.round(chat.unread)),
    0,
  );
  const totalLabel = formatUnreadCount(totalUnread);
  const headerTitle = totalUnread > 0 ? `微信(${totalLabel})` : '微信';

  return (
    <PhoneFrame ref={ref} status={config.status}>
      <div className="wcl-page">
        <div className="wcl-nav">
          <h1 className="wcl-nav-title">{headerTitle}</h1>
          <div className="wcl-nav-actions" aria-hidden="true">
            <span className="wcl-nav-icon">
              <SearchIcon />
            </span>
            <span className="wcl-nav-icon is-add">
              <PlusCircleIcon />
            </span>
          </div>
        </div>

        <div className="wcl-list" data-export-scroll>
          <div className="wcl-list-inner" data-export-inner>
            {config.chats.map((chat) => (
              <div className="wcl-row" key={chat.id}>
                <div className="wcl-avatar-wrap">
                  <div className="wcl-avatar" data-official={chat.official ?? undefined}>
                    {chat.official ? (
                      <OfficialAvatar id={chat.official} />
                    ) : (
                      <img src={chat.avatar} alt="" draggable={false} />
                    )}
                  </div>
                  {chat.unread > 0 && (
                    <span className="wcl-badge">{formatUnreadCount(chat.unread)}</span>
                  )}
                </div>
                <div className="wcl-row-main">
                  <div className="wcl-row-top">
                    <span className="wcl-row-name">{chat.name}</span>
                    <span className="wcl-row-time">{chat.time}</span>
                  </div>
                  <div className="wcl-row-preview">{chat.preview}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="wcl-tabbar">
          <div className="wcl-tab is-active">
            <span className="wcl-tab-icon">
              <WechatTabIcon />
              {totalUnread > 0 && <span className="wcl-tab-badge">{totalLabel}</span>}
            </span>
            <span className="wcl-tab-label">微信</span>
          </div>
          <div className="wcl-tab">
            <span className="wcl-tab-icon">
              <ContactsTabIcon />
            </span>
            <span className="wcl-tab-label">通讯录</span>
          </div>
          <div className="wcl-tab">
            <span className="wcl-tab-icon">
              <DiscoverTabIcon />
            </span>
            <span className="wcl-tab-label">发现</span>
          </div>
          <div className="wcl-tab">
            <span className="wcl-tab-icon">
              <MeTabIcon />
            </span>
            <span className="wcl-tab-label">我</span>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="10.6" cy="10.6" r="6.9" />
      <path d="M15.8 15.8 20.8 20.8" />
    </svg>
  );
}

function PlusCircleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.8" />
      <path d="M12 7.2v9.6M7.2 12h9.6" />
    </svg>
  );
}

function WechatTabIcon() {
  return (
    <svg viewBox="0 0 28 28" width="26" height="26" fill="none" aria-hidden="true">
      <path
        d="M13.6 4C7.4 4 2.4 8.1 2.4 13.2c0 2.9 1.5 5.4 4 7.1l-1.1 3.8 4.3-2.4c1.3.4 2.6.5 4 .5 6.2 0 11.2-4.1 11.2-9.2S19.8 4 13.6 4Z"
        fill="#58be6a"
      />
    </svg>
  );
}

function ContactsTabIcon() {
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
      <circle cx="11.2" cy="9.2" r="4.4" />
      <path d="M3.9 23.2v-1.6c0-3.9 3.2-6.3 7.3-6.3s7.3 2.4 7.3 6.3v1.6Z" />
      <path d="M20 10h5M20.7 14.2h4.3M21 18.4h2.8" />
    </svg>
  );
}

function DiscoverTabIcon() {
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

function MeTabIcon() {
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
