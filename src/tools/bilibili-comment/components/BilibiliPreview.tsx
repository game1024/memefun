import type { ReactNode, Ref } from 'react';

import PhoneFrame from '@/shared/components/PhoneFrame';
import { makePaletteAvatar } from '@/shared/lib/avatar';

import { isPresetAvatar } from '../avatar';
import { parseContentSegments } from '../parser';
import type { BiliComment, BiliConfig, BiliMember } from '../types';

import '../styles.css';

interface BilibiliPreviewProps {
  config: BiliConfig;
  ref?: Ref<HTMLDivElement>;
}

function resolveMember(
  members: Map<string, BiliMember>,
  letter: string,
  index: number,
): BiliMember {
  return (
    members.get(letter) ?? {
      letter,
      name: `成员${letter}`,
      avatar: makePaletteAvatar(index),
      level: 1,
      up: false,
      vip: false,
    }
  );
}

function clampLevel(level: number): number {
  return Math.min(6, Math.max(1, Math.round(level) || 1));
}

/** Resolve a member letter (e.g. `B`) to that member's nickname; otherwise show the typed nickname as-is. */
function resolveReplyTarget(target: string, members: Map<string, BiliMember>): string {
  const trimmed = target.trim().replace(/^@/, '');
  if (/^[A-Za-z]$/.test(trimmed)) {
    const member = members.get(trimmed.toUpperCase());
    const name = member?.name.trim();
    if (name) return name;
  }
  return trimmed;
}

export default function BilibiliPreview({ config, ref }: BilibiliPreviewProps) {
  const { root, replies } = config;
  const members = new Map(config.members.map((member) => [member.letter, member]));
  const rootVisible = Boolean(root.content.trim() || root.replyTo.trim());
  const hasReplies = replies.length > 0;

  return (
    <PhoneFrame ref={ref} status={config.status}>
      <div className="bili-page">
        <div className="bili-appbar">
          <span className="bili-appbar-left">
            <span className="bili-appbar-icon">
              <BackIcon />
            </span>
            <span className="bili-appbar-icon">
              <HomeIcon />
            </span>
          </span>
          <span className="bili-appbar-center">
            <PlayIcon />
            <span>继续播放</span>
          </span>
          <span className="bili-appbar-icon bili-appbar-more">
            <MoreIcon />
          </span>
        </div>

        <div className="bili-titlebar">
          <span className="bili-title">{config.title.trim() || '评论详情'}</span>
          <span className="bili-close">
            <CloseIcon />
          </span>
        </div>

        <div className="bili-body" data-export-scroll>
          <div className="bili-body-inner" data-export-inner>
            {rootVisible ? (
              <RootComment
                comment={root}
                member={resolveMember(members, root.letter, 0)}
                replyTo={resolveReplyTarget(root.replyTo, members)}
              />
            ) : !hasReplies ? (
              <div className="bili-empty">暂无评论内容</div>
            ) : null}

            {hasReplies && (
              <>
                {rootVisible && <div className="bili-band" />}
                <div className="bili-replies-head">
                  <span>相关回复共{replies.length}条</span>
                  <span className="bili-sort">
                    <SortIcon />
                    按时间
                  </span>
                </div>
                <div className="bili-replies">
                  {replies.map((reply, index) => (
                    <ReplyItem
                      key={reply.id}
                      comment={reply}
                      member={resolveMember(members, reply.letter, index + 1)}
                      replyTo={resolveReplyTarget(reply.replyTo, members)}
                    />
                  ))}
                </div>
                {config.endText.trim() && (
                  <div className="bili-end">{config.endText}</div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="bili-inputbar">
          <div className="bili-input">{config.inputPlaceholder}</div>
          <span className="bili-emoji-btn">
            <EmojiIcon />
          </span>
        </div>
      </div>
    </PhoneFrame>
  );
}

function CommentAuthor({ member }: { member: BiliMember }) {
  const highlighted = member.up || member.vip;
  const level = clampLevel(member.level);
  return (
    <div className="bili-name-row">
      <span className={`bili-name${highlighted ? ' is-pink' : ''}`}>
        {member.name.trim() || `成员${member.letter}`}
      </span>
      <span className={`bili-level lv-${level}`}>LV{level}</span>
      {member.up && <span className="bili-up-badge">UP</span>}
    </div>
  );
}

function MemberAvatar({ member }: { member: BiliMember }) {
  return (
    <span className="bili-avatar-wrap">
      <span className={`bili-avatar-frame${isPresetAvatar(member.avatar) ? ' is-preset' : ''}`}>
        <img className="bili-avatar" src={member.avatar} alt="" draggable={false} />
      </span>
      {member.up && (
        <span className={`bili-avatar-badge is-up${member.vip ? ' is-left' : ''}`}>
          <LightningIcon />
        </span>
      )}
      {member.vip && <span className="bili-avatar-badge is-vip">大</span>}
    </span>
  );
}

function CommentContent({
  content,
  replyTo,
}: {
  content: string;
  replyTo?: string;
}) {
  if (!content && !replyTo) return null;
  const segments = parseContentSegments(content);
  return (
    <div className="bili-content">
      {replyTo && (
        <span className="bili-reply-to">
          {'回复 '}
          <span className="bili-reply-target">{replyTo}</span>
          {': '}
        </span>
      )}
      {segments.map((segment, index) =>
        segment.type === 'search' ? (
          <span className="bili-search-word" key={index}>
            {segment.text}
            <SearchIcon />
          </span>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </div>
  );
}

function CommentMeta({ comment }: { comment: BiliComment }) {
  const place = [comment.time, comment.region].filter(Boolean).join(' ');
  return (
    <div className="bili-meta">
      <div className="bili-meta-left">
        {place && <span className="bili-meta-place">{place}</span>}
        <span className="bili-meta-reply">回复</span>
      </div>
      <div className="bili-actions">
        <span className="bili-action">
          <ThumbIcon />
          {comment.likes > 0 && <span className="bili-action-count">{comment.likes}</span>}
        </span>
        <span className="bili-action">
          <ThumbIcon down />
          {comment.dislikes > 0 && (
            <span className="bili-action-count">{comment.dislikes}</span>
          )}
        </span>
        <span className="bili-action bili-action-more">
          <MoreDotsIcon />
        </span>
      </div>
    </div>
  );
}

function RootComment({
  comment,
  member,
  replyTo,
}: {
  comment: BiliComment;
  member: BiliMember;
  replyTo?: string;
}) {
  return (
    <article className="bili-root">
      <MemberAvatar member={member} />
      <div className="bili-root-main">
        <CommentAuthor member={member} />
        <CommentContent content={comment.content} replyTo={replyTo} />
        <CommentMeta comment={comment} />
      </div>
    </article>
  );
}

function ReplyItem({
  comment,
  member,
  replyTo,
}: {
  comment: BiliComment;
  member: BiliMember;
  replyTo?: string;
}) {
  return (
    <article className="bili-reply">
      <MemberAvatar member={member} />
      <div className="bili-reply-main">
        <CommentAuthor member={member} />
        <CommentContent content={comment.content} replyTo={replyTo} />
        <CommentMeta comment={comment} />
      </div>
    </article>
  );
}

/* ---------- Inline icons ---------- */

function Svg({
  children,
  size = 20,
  viewBox = '0 0 24 24',
}: {
  children: ReactNode;
  size?: number;
  viewBox?: string;
}) {
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

function BackIcon() {
  return (
    <Svg size={24}>
      <path d="M15 4.5 7.5 12l7.5 7.5" strokeWidth="2.1" />
    </Svg>
  );
}

function HomeIcon() {
  return (
    <Svg size={25}>
      <path
        d="M4.2 11 12 4.2 19.8 11v7a1.6 1.6 0 0 1-1.6 1.6H5.8A1.6 1.6 0 0 1 4.2 18z"
        strokeWidth="1.9"
      />
      <path d="M9.1 14.2c1.6 1.4 4.2 1.4 5.8 0" strokeWidth="1.9" />
    </Svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden>
      <path
        d="M6.8 4.9v14.2a1.1 1.1 0 0 0 1.66.94l11.7-7.1a1.1 1.1 0 0 0 0-1.88L8.46 3.96A1.1 1.1 0 0 0 6.8 4.9z"
        fill="#ffffff"
      />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="#ffffff" aria-hidden>
      <circle cx="12" cy="5.2" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="12" cy="18.8" r="1.7" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <Svg size={20}>
      <path d="m5.5 5.5 13 13M18.5 5.5l-13 13" strokeWidth="1.7" />
    </Svg>
  );
}

function ThumbIcon({ down = false }: { down?: boolean }) {
  return (
    <span
      className={`bili-thumb${down ? ' is-down' : ''}`}
      style={down ? { transform: 'rotate(180deg)' } : undefined}
    >
      <Svg size={19}>
        <path d="M7 10.4v9.1H4.8A1.8 1.8 0 0 1 3 17.7v-5.5a1.8 1.8 0 0 1 1.8-1.8H7z" strokeWidth="1.7" />
        <path
          d="M7 10.4 10.9 4a2.2 2.2 0 0 1 3.1 2v3.2h4.3a2 2 0 0 1 2 2.4l-1.3 6a2 2 0 0 1-2 1.6H7"
          strokeWidth="1.7"
        />
      </Svg>
    </span>
  );
}

function MoreDotsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
      <circle cx="12" cy="5.5" r="1.55" />
      <circle cx="12" cy="12" r="1.55" />
      <circle cx="12" cy="18.5" r="1.55" />
    </svg>
  );
}

function SortIcon() {
  return (
    <Svg size={15}>
      <path d="M4 7h16M4 12h11M4 17h11" strokeWidth="1.8" />
    </Svg>
  );
}

function SearchIcon() {
  return (
    <Svg size={13}>
      <circle cx="10.5" cy="10.5" r="5.8" strokeWidth="2.1" />
      <path d="m15 15 4.5 4.5" strokeWidth="2.1" />
    </Svg>
  );
}

function EmojiIcon() {
  return (
    <Svg size={27}>
      <circle cx="12" cy="12" r="9.3" strokeWidth="1.7" />
      <path d="m7.3 9.3 2.1 1.8-2.1 1.8M16.7 9.3l-2.1 1.8 2.1 1.8" strokeWidth="1.7" />
      <path d="M8.3 15.3c.9 1 2.2 1.5 3.7 1.5s2.8-.5 3.7-1.5" strokeWidth="1.7" />
    </Svg>
  );
}

function LightningIcon() {
  return (
    <svg viewBox="0 0 24 24" width="9" height="9" aria-hidden>
      <path d="M13.6 2.5 5.2 13.4h5.2l-1 8.1 8.6-11.1h-5.3z" fill="#ffffff" />
    </svg>
  );
}
