import { useCallback, useEffect, useRef, useState, type Ref } from 'react';

import FeishuEmoji from '@/shared/components/FeishuEmoji';
import PhoneFrame from '@/shared/components/PhoneFrame';
import { makePaletteAvatar } from '@/shared/lib/avatar';

import { isPresetAvatar } from '../avatar';
import type { FeishuGroupChatItem, FeishuGroupMessageItem } from '../parser';
import {
  resolveMentionLettersText,
  resolveMemberToken,
  resolveReactorName,
  splitMetaLinks,
  tokenizeMessage,
} from '../richText';
import type { FeishuGroupConfig, FeishuGroupMember } from '../types';

import '../styles.css';

const SELF_LETTER = 'A';

interface FeishuGroupPreviewProps {
  config: FeishuGroupConfig;
  items: FeishuGroupChatItem[];
  ref?: Ref<HTMLDivElement>;
}

function buildMemberMap(config: FeishuGroupConfig): Map<string, FeishuGroupMember> {
  const members = new Map<string, FeishuGroupMember>();
  for (const member of config.members) {
    members.set(member.letter, member);
  }
  return members;
}

function resolveMember(
  members: Map<string, FeishuGroupMember>,
  letter: string,
  fallbackIndex: number,
): FeishuGroupMember {
  return (
    members.get(letter) ?? {
      letter,
      name: `成员${letter}`,
      avatar: makePaletteAvatar(fallbackIndex),
      signature: '',
    }
  );
}

export default function FeishuGroupPreview({ config, items, ref }: FeishuGroupPreviewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemCountRef = useRef(items.length);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const memberMap = buildMemberMap(config);
  const memberList = [...memberMap.values()];

  const updateScrollButton = useCallback(() => {
    const body = scrollRef.current;
    if (!body) return;
    setShowScrollDown(body.scrollHeight - body.clientHeight - body.scrollTop > 24);
  }, []);

  // Keep the newest message in view when new items are appended.
  useEffect(() => {
    const body = scrollRef.current;
    if (!body) return;
    if (items.length > itemCountRef.current) {
      body.scrollTop = body.scrollHeight;
    }
    itemCountRef.current = items.length;
    updateScrollButton();
  }, [items, updateScrollButton]);

  useEffect(() => {
    const body = scrollRef.current;
    if (!body) return;
    updateScrollButton();
    const observer = new ResizeObserver(updateScrollButton);
    observer.observe(body);
    const inner = body.firstElementChild;
    if (inner) observer.observe(inner);
    return () => observer.disconnect();
  }, [updateScrollButton]);

  const scrollToBottom = () => {
    const body = scrollRef.current;
    if (!body) return;
    body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
  };

  const groupName = config.groupName.trim() || '群聊';
  const subtitle = `${config.memberCount} 名群成员${
    config.robotCount > 0 ? ` | ${config.robotCount} 个机器人` : ''
  }`;
  const pinnedText = config.pinnedText.trim();
  const pinnedBy = config.pinnedBy.trim()
    ? resolveMemberToken(config.pinnedBy.trim(), memberList)
    : '管理员';
  const defaultReadTotal = Math.max(1, config.memberCount);

  return (
    <PhoneFrame ref={ref} status={config.status}>
      <div className="fg-page">
        <div className="fg-header">
          <div className="fg-nav">
            <div className="fg-nav-side fg-nav-left">
              <span className="fg-back" aria-hidden>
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
              <span className="fg-ellipsis-circle" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            </div>

            <div className="fg-nav-center">
              <div className="fg-title-row">
                <span className="fg-title">{groupName}</span>
                <svg
                  className="fg-title-chevron"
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
              <div className="fg-subtitle">{subtitle}</div>
            </div>

            <div className="fg-nav-side fg-nav-right">
              <span className="fg-cam" aria-hidden>
                <CamcorderIcon />
              </span>
              <span className="fg-more" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>

          <div className="fg-tabs">
            <span className="fg-tab is-active">
              <MessageTabIcon />
              消息
            </span>
            <span className="fg-tab">
              <DocTabIcon />
              云文档
            </span>
            <span className="fg-tab">
              <FolderTabIcon />
              文件
            </span>
            <span className="fg-tab">
              <PinTabIcon />
              Pin
            </span>
            <span className="fg-tab-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </div>
        </div>

        {pinnedText && (
          <div className="fg-pinned">
            <span className="fg-pinned-icon" aria-hidden>
              <PinTopIcon />
            </span>
            <div className="fg-pinned-body">
              <div className="fg-pinned-title">{pinnedText}</div>
              <div className="fg-pinned-by">
                由 <span className="fg-pinned-name">{pinnedBy}</span> 置顶
              </div>
            </div>
            <span className="fg-pinned-close" aria-hidden>
              <CloseIcon />
            </span>
          </div>
        )}

        <div
          className="fg-scroll"
          data-export-scroll
          ref={scrollRef}
          onScroll={updateScrollButton}
        >
          <div className="fg-scroll-inner" data-export-inner>
            {items.map((item, index) => {
              if (item.type === 'date') {
                return (
                  <div className="fg-date-divider" key={index}>
                    <span>{item.text}</span>
                  </div>
                );
              }
              if (item.type === 'time') {
                return (
                  <div className="fg-time" key={index}>
                    {item.text}
                  </div>
                );
              }
              if (item.type === 'notice') {
                return (
                  <div className="fg-notice" key={index}>
                    {item.text}
                  </div>
                );
              }
              if (item.type === 'invite') {
                return (
                  <div className="fg-invite" key={index}>
                    <span className="fg-invite-name">
                      {resolveMemberToken(item.inviter, memberList) || '管理员'}
                    </span>{' '}
                    邀请{' '}
                    <span className="fg-invite-name">{item.invitee || '新成员'}</span>{' '}
                    加入此群，新成员入群可查看所有历史消息
                  </div>
                );
              }

              const prev = items[index - 1];
              const next = items[index + 1];
              const prevSame = prev?.type === 'message' && prev.from === item.from;
              const nextSame = next?.type === 'message' && next.from === item.from;

              const bubbleClasses = [
                'fg-bubble',
                !prevSame && nextSame ? 'is-first' : '',
                prevSame ? 'is-cont' : '',
                prevSame && !nextSame ? 'is-last' : '',
                item.urgent ? 'has-urgent' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <GroupMessageRow
                  key={index}
                  item={item}
                  members={memberList}
                  member={resolveMember(memberMap, item.from, index)}
                  showHeader={!prevSame}
                  followedBySame={nextSame}
                  bubbleClassName={bubbleClasses}
                  defaultReadTotal={defaultReadTotal}
                />
              );
            })}
          </div>
        </div>

        {showScrollDown && (
          <div
            className="fg-scroll-down"
            role="button"
            aria-label="回到底部"
            onClick={scrollToBottom}
          >
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 6 6 6 6-6M6 12l6 6 6-6" />
            </svg>
          </div>
        )}

        <div className="fg-inputbar">
          <div className="fg-inputbox">
            <span className="fg-input-placeholder">发送给 {groupName}</span>
            <span className="fg-input-expand" aria-hidden>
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
          <div className="fg-toolbar" aria-hidden>
            <span className="fg-tool">
              <SmileIcon />
            </span>
            <span className="fg-tool">
              <AtIcon />
            </span>
            <span className="fg-tool">
              <MicIcon />
            </span>
            <span className="fg-tool">
              <ImageIcon />
            </span>
            <span className="fg-tool fg-tool-text">Aa</span>
            <span className="fg-tool">
              <PlusCircleIcon />
            </span>
            <span className="fg-tool fg-tool-send">
              <SendIcon />
            </span>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

function GroupMessageRow({
  item,
  members,
  member,
  showHeader,
  followedBySame,
  bubbleClassName,
  defaultReadTotal,
}: {
  item: FeishuGroupMessageItem;
  members: FeishuGroupMember[];
  member: FeishuGroupMember;
  showHeader: boolean;
  followedBySame: boolean;
  bubbleClassName: string;
  defaultReadTotal: number;
}) {
  const isSelf = item.from === SELF_LETTER;
  const spans = tokenizeMessage(item.text, members, SELF_LETTER);
  const signature = member.signature.trim();
  const readTotal = item.readTotal ?? defaultReadTotal;
  const readCount = item.readCount;
  const isPartialRead = readCount !== null && readCount < readTotal;
  const readFraction = isPartialRead
    ? Math.max(0, Math.min(1, readCount / Math.max(1, readTotal)))
    : 1;

  const quoteAuthor = item.quote
    ? resolveMemberToken(item.quote.author, members)
    : '';
  const quoteText = item.quote
    ? resolveMentionLettersText(item.quote.text, members)
    : '';
  const urgentTarget = item.urgentTo ? resolveMemberToken(item.urgentTo, members) : '';

  return (
    <div className={`fg-msg ${isSelf ? 'me' : 'other'}${followedBySame ? ' is-followed' : ''}`}>
      <div className="fg-avatar-slot">
        {showHeader && (
          <div className="fg-avatar">
            <img
              className={isPresetAvatar(member.avatar) ? 'is-preset' : undefined}
              src={member.avatar}
              alt=""
              draggable={false}
            />
          </div>
        )}
      </div>

      <div className="fg-msg-content">
        {showHeader && (
          <div className="fg-sender-line">
            <span className="fg-sender-name">{member.name || member.letter}</span>
            {signature && (
              <>
                <span className="fg-sender-sep">|</span>
                <span className="fg-sender-sig">
                  <MetaText text={signature} />
                </span>
              </>
            )}
          </div>
        )}

        <div className="fg-bubble-row">
          <div className={bubbleClassName}>
            {item.urgent && (
              <span className="fg-urgent-flag" aria-hidden>
                <UrgentRibbonIcon />
              </span>
            )}

            {item.quote && (
              <div className="fg-quote">
                <span className="fg-quote-bar" />
                <span className="fg-quote-text">
                  {quoteAuthor ? `${quoteAuthor}: ` : ''}
                  {quoteText}
                </span>
              </div>
            )}

            <div className="fg-bubble-text">
              {spans.map((span, index) => {
                if (span.type === 'mention') {
                  return (
                    <span
                      key={index}
                      className={`fg-mention${span.self ? ' is-self' : ''}`}
                    >
                      {span.text}
                    </span>
                  );
                }
                if (span.type === 'link') {
                  return (
                    <span className="fg-link" key={index}>
                      {span.text}
                    </span>
                  );
                }
                return <span key={index}>{span.text}</span>;
              })}
            </div>

            {item.reactions.length > 0 && (
              <div className="fg-reactions">
                {item.reactions.map((reaction, index) => (
                  <span className="fg-chip" key={index}>
                    <FeishuEmoji name={reaction.emoji} size={20} />
                    <i className="fg-chip-divider" />
                    <span className="fg-chip-name">
                      {resolveReactorName(reaction.reactor, item.from, members)}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {isSelf &&
            (isPartialRead ? (
              <ReadProgress
                fraction={readFraction}
                count={readCount}
                total={readTotal}
              />
            ) : (
              <span className="fg-read-check" title="已读" aria-hidden>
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
            ))}
        </div>

        {item.urgent && urgentTarget && (
          <div className="fg-urgent-line">
            <span className="fg-urgent-line-icon" aria-hidden>
              <UrgentBoltIcon />
            </span>
            <span className="fg-urgent-label">加急给</span>
            <span className="fg-urgent-target">{urgentTarget}</span>
          </div>
        )}

        {item.replyCount > 0 && (
          <div className="fg-thread-reply">
            <ReplyThreadIcon />
            <span>{item.replyCount} 条回复</span>
          </div>
        )}
      </div>
    </div>
  );
}

function MetaText({ text }: { text: string }) {
  return (
    <>
      {splitMetaLinks(text).map((part, index) =>
        part.link ? (
          <span className="fg-meta-link" key={index}>
            {part.text}
          </span>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}

/** Partial-read indicator: green ring + pie sector from 12 o'clock clockwise. */
function ReadProgress({
  fraction,
  count,
  total,
}: {
  fraction: number;
  count: number;
  total: number;
}) {
  const clamped = Math.max(0, Math.min(1, fraction));
  const radius = 6;
  const angle = clamped * Math.PI * 2;
  const endX = 12 + radius * Math.sin(angle);
  const endY = 12 - radius * Math.cos(angle);
  const largeArc = clamped > 0.5 ? 1 : 0;

  return (
    <span
      className="fg-read-check fg-read-progress"
      role="img"
      aria-label={`已读 ${count}/${total}`}
      title={`已读 ${count}/${total}`}
    >
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none">
        <circle cx="12" cy="12" r="10" fill="#ffffff" stroke="currentColor" strokeWidth="2" />
        {clamped > 0 && (
          <path
            d={`M12 12 L12 ${12 - radius} A${radius} ${radius} 0 ${largeArc} 1 ${endX.toFixed(3)} ${endY.toFixed(3)} Z`}
            fill="currentColor"
          />
        )}
      </svg>
    </span>
  );
}

function UrgentRibbonIcon() {
  return (
    <svg viewBox="0 0 32 32" width="24" height="24">
      <path d="M0 12A12 12 0 0 1 12 0h20L0 32Z" fill="#de5b4f" />
      <path d="M11.6 5.2 5.8 15.4h4.4l-1.8 8.2 8.6-11.4h-5.4l2.2-7z" fill="#ffffff" />
    </svg>
  );
}

function UrgentBoltIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
      <path d="M9.2 1 2.6 9.1h4.2L5.4 15l6.9-8.6H7.6L9.2 1z" />
    </svg>
  );
}

function ReplyThreadIcon() {
  return (
    <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden>
      <path
        fill="currentColor"
        d="M3.4 2.6h13.2a1.6 1.6 0 0 1 1.6 1.6v8.4a1.6 1.6 0 0 1-1.6 1.6h-5l-3.8 3-.6.1a.5.5 0 0 1-.5-.5v-2.6H3.4a1.6 1.6 0 0 1-1.6-1.6V4.2a1.6 1.6 0 0 1 1.6-1.6Z"
      />
      <circle cx="6.2" cy="8.4" r="1" fill="#ffffff" />
      <circle cx="10" cy="8.4" r="1" fill="#ffffff" />
      <circle cx="13.8" cy="8.4" r="1" fill="#ffffff" />
    </svg>
  );
}

function PinTopIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 19V6M7 11l5-5 5 5M5 4h14" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function CamcorderIcon() {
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
      <rect x="3" y="6" width="15.5" height="12" rx="2.4" />
      <path d="m18.5 10.4 5.6-2.9v8.8l-5.6-2.9" />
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
