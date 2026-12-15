import { useEffect, useRef, type Ref } from 'react';

import FeishuEmoji from '@/shared/components/FeishuEmoji';
import PhoneFrame from '@/shared/components/PhoneFrame';

import { isPresetAvatar } from '../avatar';
import type { FeishuChatItem, FeishuMessageItem } from '../parser';
import type { FeishuChatConfig } from '../types';


import '../styles.css';

interface FeishuPreviewProps {
  config: FeishuChatConfig;
  items: FeishuChatItem[];
  ref?: Ref<HTMLDivElement>;
}

export default function FeishuPreview({ config, items, ref }: FeishuPreviewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemCountRef = useRef(items.length);

  // Keep the newest message in view when new items are appended.
  useEffect(() => {
    const body = scrollRef.current;
    if (!body) return;
    if (items.length > itemCountRef.current) {
      body.scrollTop = body.scrollHeight;
    }
    itemCountRef.current = items.length;
  }, [items.length]);

  const otherName = config.otherName.trim() || '对方';

  return (
    <PhoneFrame ref={ref} status={config.status}>
      <div className="fc-page">
        <div className="fc-header">
          <div className="fc-nav">
            <div className="fc-nav-side fc-nav-left">
              <span className="fc-back" aria-hidden>
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="#1f2329"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 4 7 12l8 8" />
                </svg>
              </span>
              <span className="fc-ellipsis-circle" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            </div>

            <div className="fc-nav-center">
              <div className="fc-title-row">
                <span className="fc-title">{otherName}</span>
                <svg
                  className="fc-title-chevron"
                  viewBox="0 0 24 24"
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="m9 5 7 7-7 7" />
                </svg>
              </div>
              {config.signature.trim() && <Signature text={config.signature.trim()} />}
            </div>

            <div className="fc-nav-side fc-nav-right">
              <span className="fc-call" aria-hidden>
                <CallIcon />
              </span>
              <span className="fc-more" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>

          <div className="fc-tabs">
            <span className="fc-tab is-active">
              <MessageTabIcon />
              消息
            </span>
            <span className="fc-tab">
              <DocTabIcon />
              云文档
            </span>
            <span className="fc-tab">
              <FolderTabIcon />
              文件
            </span>
            <span className="fc-tab">
              <PinTabIcon />
              Pin
            </span>
            <span className="fc-tab-plus" aria-hidden>
              +
            </span>
          </div>
        </div>

        <div className="fc-scroll" data-export-scroll ref={scrollRef}>
          <div className="fc-scroll-inner" data-export-inner>
            {items.map((item, index) => {
              if (item.type === 'date') {
                return (
                  <div className="fc-date-divider" key={index}>
                    <span>{item.text}</span>
                  </div>
                );
              }
              if (item.type === 'time') {
                return (
                  <div className="fc-time" key={index}>
                    {item.text}
                  </div>
                );
              }
              if (item.type === 'notice') {
                return (
                  <div className="fc-notice" key={index}>
                    {item.text}
                  </div>
                );
              }

              const prev = items[index - 1];
              const next = items[index + 1];
              const prevSame = prev?.type === 'message' && prev.from === item.from;
              const nextSame = next?.type === 'message' && next.from === item.from;

              const bubbleClasses = [
                'fc-bubble',
                !prevSame && nextSame ? 'is-first' : '',
                prevSame ? 'is-cont' : '',
                prevSame && !nextSame ? 'is-last' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <MessageRow
                  key={index}
                  item={item}
                  otherName={otherName}
                  avatar={item.from === 'me' ? config.myAvatar : config.otherAvatar}
                  showAvatar={!prevSame}
                  followedBySame={nextSame}
                  bubbleClassName={bubbleClasses}
                />
              );
            })}
          </div>
        </div>

        <div className="fc-inputbar">
          <div className="fc-inputbox">
            <span className="fc-input-placeholder">发送给 {otherName}</span>
            <span className="fc-input-expand" aria-hidden>
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
              </svg>
            </span>
          </div>
          <div className="fc-toolbar" aria-hidden>
            <span className="fc-tool">
              <SmileIcon />
            </span>
            <span className="fc-tool">
              <AtIcon />
            </span>
            <span className="fc-tool">
              <MicIcon />
            </span>
            <span className="fc-tool">
              <ImageIcon />
            </span>
            <span className="fc-tool fc-tool-text">Aa</span>
            <span className="fc-tool">
              <PlusCircleIcon />
            </span>
            <span className="fc-tool fc-tool-send">
              <SendIcon />
            </span>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

const URL_PART = /(https?:\/\/[^\s，。；！？、）】》」』]+)/g;

function Signature({ text }: { text: string }) {
  const parts = text.split(URL_PART).filter(Boolean);
  return (
    <div className="fc-signature">
      {parts.map((part, index) =>
        /^https?:\/\//.test(part) ? (
          <span className="fc-signature-link" key={index}>
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </div>
  );
}

function MessageRow({
  item,
  otherName,
  avatar,
  showAvatar,
  followedBySame,
  bubbleClassName,
}: {
  item: FeishuMessageItem;
  otherName: string;
  avatar: string;
  showAvatar: boolean;
  followedBySame: boolean;
  bubbleClassName: string;
}) {
  return (
    <div className={`fc-msg ${item.from}${followedBySame ? ' is-followed' : ''}`}>
      <div className="fc-avatar-slot">
        {showAvatar && (
          <div className="fc-avatar">
            <img
              className={isPresetAvatar(avatar) ? 'is-preset' : undefined}
              src={avatar}
              alt=""
              draggable={false}
            />
          </div>
        )}
      </div>

      <div className="fc-msg-content">
        <div className="fc-bubble-row">
          <div className={bubbleClassName}>
            <div className="fc-bubble-text">{item.text}</div>
            {item.reactions.length > 0 && (
              <div className="fc-reactions">
                {item.reactions.map((reaction, index) => (
                  <span className="fc-chip" key={index}>
                    <FeishuEmoji name={reaction.emoji} size={20} />
                    <i className="fc-chip-divider" />
                    <span className="fc-chip-name">
                      {reaction.reactor === 'other' ? otherName : '我'}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {item.from === 'me' && (
            <span className="fc-read-check" title="已读" aria-hidden>
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none">
                <circle cx="12" cy="12" r="10" fill="#ffffff" stroke="currentColor" strokeWidth="2" />
                <path
                  d="m7.6 12.2 3 3 5.8-6"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function CallIcon() {
  return (
    <svg
      viewBox="0 0 28 24"
      width="27"
      height="23"
      fill="none"
      stroke="#1f2329"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="#ffffff"
        d="M6.4 5.2c1.4-.7 3 .5 2.6 2l-.6 1.7c1.9 3 4.3 5.4 7.3 7.3l1.7-.6c1.5-.5 2.8 1.1 2 2.5l-.9 1.8c-.7 1.2-2.2 1.7-3.5 1.1C9.4 18.6 5 14.2 4 8.9c-.4-1.4.1-2.8 1.3-3.5z"
      />
      <rect x="16" y="3.6" width="6.8" height="5.4" rx="1.2" />
      <path d="m22.8 5.3 2.6-1.4v4.8l-2.6-1.4" />
    </svg>
  );
}

function MessageTabIcon() {
  return (
    <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden>
      <path
        fill="currentColor"
        d="M4.2 2.4h11.6a2.4 2.4 0 0 1 2.4 2.4v7.4a2.4 2.4 0 0 1-2.4 2.4h-4.5l-3.7 2.9a.6.6 0 0 1-1-.5v-2.4h-2.4a2.4 2.4 0 0 1-2.4-2.4V4.8a2.4 2.4 0 0 1 2.4-2.4Z"
      />
      <rect x="5.6" y="6" width="8.8" height="1.7" rx="0.85" fill="#ffffff" />
      <rect x="5.6" y="9" width="6" height="1.7" rx="0.85" fill="#ffffff" />
    </svg>
  );
}

function DocTabIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
      <path fill="#2f65e6" d="M4.6 2.4h7.6l3.6 3.6v11.6H4.6z" />
      <path fill="#7ea1f7" d="M12.2 2.4v3.6h3.6z" />
      <rect x="6.8" y="8.8" width="6.4" height="1.4" rx="0.7" fill="#ffffff" />
      <rect x="6.8" y="11.4" width="6.4" height="1.4" rx="0.7" fill="#ffffff" />
      <rect x="6.8" y="14" width="4" height="1.4" rx="0.7" fill="#ffffff" />
    </svg>
  );
}

function FolderTabIcon() {
  return (
    <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden>
      <path
        fill="#f3bf43"
        d="M2.3 5.3c0-1 .8-1.8 1.8-1.8h3.8l1.9 1.9h6.1c1 0 1.8.8 1.8 1.8v7.5c0 1-.8 1.8-1.8 1.8H4.1c-1 0-1.8-.8-1.8-1.8z"
      />
      <path fill="#ffd778" d="M2.3 7.2h15.4v1.1H2.3z" opacity="0.8" />
    </svg>
  );
}

function PinTabIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
      <path
        fill="#2ea98a"
        d="m12.8 2.3 4.9 4.9-1.2 1.2-2-.5-3.3 3.3.5 2-1.1 1.1-2.8-2.8-3.4 3.4-.8-.8 3.4-3.4-2.8-2.8 1.1-1.1 2 .5 3.3-3.3-.5-2z"
      />
    </svg>
  );
}

function SmileIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="25"
      height="25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="8.6" cy="9.6" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="9.6" r="1.1" fill="currentColor" stroke="none" />
      <path d="M8 14.2a4.6 3.6 0 0 0 8 0" />
    </svg>
  );
}

function AtIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="25"
      height="25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3.2" />
      <path d="M15.2 12v1a2.4 2.4 0 0 0 4.8 0v-1a8 8 0 1 0-3.1 6.3" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="25"
      height="25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.8 11.2a6.2 6.2 0 0 0 12.4 0M12 17.4V21M9 21h6" />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="25"
      height="25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <circle cx="8.4" cy="9.4" r="1.4" fill="currentColor" stroke="none" />
      <path d="m4.5 16.4 4.9-4.6 3.6 3.3 2.6-2.2 4 3.5" />
    </svg>
  );
}

function PlusCircleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="25"
      height="25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
      <path d="M2.8 4.2 21.7 12 2.8 19.8l2.9-6.5 7.9-1.3-7.9-1.3z" />
    </svg>
  );
}
