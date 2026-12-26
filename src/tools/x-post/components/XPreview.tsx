import { tr } from '@/i18n';
import { Fragment, type ReactNode, type Ref } from 'react';

import PhoneFrame from '@/shared/components/PhoneFrame';
import { makePaletteAvatar } from '@/shared/lib/avatar';

import { MAX_MEDIA } from '../defaults';
import { formatHandle, showCount, tokenizeXText } from '../parser';
import type {
  XCounts,
  XMainPost,
  XMediaItem,
  XPostConfig,
  XQuote,
  XReply,
  XUser,
} from '../types';
import {
  BackIcon,
  BookmarkIcon,
  ChatFabIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  GrokIcon,
  ImagePlaceholderIcon,
  LikeIcon,
  MoreDotsIcon,
  MutedIcon,
  PinIcon,
  ReplyIcon,
  RepostIcon,
  ShareIcon,
  SparkleIcon,
  VerifiedBadge,
} from './XIcons';

import '../styles.css';

interface XPreviewProps {
  config: XPostConfig;
  ref?: Ref<HTMLDivElement>;
}

function resolveUser(
  users: Map<string, XUser>,
  userId: string,
  fallbackIndex = 0,
): XUser {
  return (
    users.get(userId) ?? {
      id: userId,
      name: tr('已移除用户'),
      handle: '',
      avatar: makePaletteAvatar(fallbackIndex),
      verified: 'none',
    }
  );
}

export default function XPreview({ config, ref }: XPreviewProps) {
  const users = new Map(config.users.map((user) => [user.id, user]));

  return (
    <PhoneFrame ref={ref} status={config.status}>
      <div className="x-page">
        <div className="x-nav">
          <span className="x-back">
            <BackIcon />
          </span>
          <span className="x-nav-title">Post</span>
        </div>

        <div className="x-body" data-export-scroll>
          <div className="x-body-inner" data-export-inner>
            <MainPost post={config.main} user={resolveUser(users, config.main.userId, 0)} />

            <div className="x-filter">
              <span className="x-filter-item">
                Relevant
                <ChevronDownIcon />
              </span>
              <span className="x-filter-item">
                View quotes
                <ChevronRightIcon />
              </span>
            </div>

            <div className="x-replies">
              {config.replies.length === 0 ? (
                <div className="x-empty">{tr('还没有回复，点击右侧「添加回复」开始编辑')}</div>
              ) : (
                config.replies.map((reply, index) => (
                  <Fragment key={reply.id}>
                    {index > 0 && !config.replies[index - 1]?.thread && (
                      <div className="x-divider" />
                    )}
                    <ReplyItem
                      reply={reply}
                      user={resolveUser(users, reply.userId, index + 1)}
                      quoteUser={
                        reply.quote ? resolveUser(users, reply.quote.userId, 0) : null
                      }
                      threadLine={reply.thread && index < config.replies.length - 1}
                    />
                  </Fragment>
                ))
              )}
            </div>

            <div className="x-body-end" />
          </div>
        </div>

        <div className="x-fab" aria-hidden="true">
          <ChatFabIcon />
        </div>
      </div>
    </PhoneFrame>
  );
}

function AvatarImage({ src, alt = '' }: { src: string; alt?: string }) {
  return <img src={src || makePaletteAvatar(0)} alt={alt} draggable={false} />;
}

function Avatar({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="x-avatar">
      <AvatarImage src={src} alt={alt} />
    </span>
  );
}

function XText({ text, className }: { text: string; className: string }) {
  const tokens = tokenizeXText(text);
  return (
    <div className={className}>
      {tokens.map((token, index) =>
        token.type === 'text' ? (
          <Fragment key={index}>{token.text}</Fragment>
        ) : (
          <span className={`x-token is-${token.type}`} key={index}>
            {token.text}
          </span>
        ),
      )}
    </div>
  );
}

function MediaGrid({ media, className = '' }: { media: XMediaItem[]; className?: string }) {
  const items = media.slice(0, MAX_MEDIA);
  if (items.length === 0) return null;

  return (
    <div
      className={`x-media-grid${items.length > 1 ? ' is-multi' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      {items.map((item, index) => (
        <div className="x-media" key={index}>
          {item.image ? (
            <img src={item.image} alt="" draggable={false} />
          ) : (
            <span className="x-media-placeholder">
              <ImagePlaceholderIcon />
            </span>
          )}
          {item.duration.trim() && (
            <>
              <span className="x-media-duration">{item.duration.trim()}</span>
              <span className="x-media-mute">
                <MutedIcon />
              </span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function ActionRow({
  counts,
  showGrok,
  variant,
}: {
  counts: XCounts;
  showGrok: boolean;
  variant: 'main' | 'reply';
}) {
  const iconSize = variant === 'main' ? 21 : 19;

  const item = (icon: ReactNode, value: string) => (
    <span className="x-action">
      {icon}
      {showCount(value) && <span className="x-action-count">{value.trim()}</span>}
    </span>
  );

  return (
    <div className={`x-actions is-${variant}`}>
      {item(<ReplyIcon size={iconSize} />, counts.replies)}
      {item(<RepostIcon size={iconSize} />, counts.reposts)}
      {item(<LikeIcon size={iconSize} />, counts.likes)}
      {showGrok && (
        <span className="x-action x-action-grok">
          <GrokIcon size={iconSize - 1} />
        </span>
      )}
      {item(<BookmarkIcon size={iconSize} />, counts.bookmarks)}
      <span className="x-action x-action-share">
        <ShareIcon size={iconSize} />
      </span>
    </div>
  );
}

function MainPost({ post, user }: { post: XMainPost; user: XUser }) {
  const name = user.name.trim() || tr('匿名用户');
  const handle = formatHandle(user.handle);
  const timeText = post.timeText.trim();
  const views = post.views.trim();

  return (
    <article className="x-main">
      {post.pinned && (
        <div className="x-pinned">
          <PinIcon />
          <span>Pinned</span>
        </div>
      )}

      <header className="x-post-head">
        <Avatar src={user.avatar} alt={name} />
        <div className="x-post-head-main">
          <div className="x-post-name-row">
            <span className="x-post-name">{name}</span>
            <VerifiedBadge kind={user.verified} />
          </div>
          {handle && <div className="x-post-handle">{handle}</div>}
        </div>
        <div className="x-post-head-actions">
          <span className="x-follow-btn">Follow</span>
          <span className="x-head-icon">
            <GrokIcon />
          </span>
          <span className="x-head-icon x-head-more">
            <MoreDotsIcon />
          </span>
        </div>
      </header>

      {post.text.trim() && <XText className="x-main-text" text={post.text} />}

      <MediaGrid media={post.media} className="x-main-media" />

      {post.aiLabel && (
        <div className="x-label">
          <SparkleIcon />
          Made with AI
        </div>
      )}

      {(timeText || views) && (
        <div className="x-meta">
          {timeText && <span>{timeText}</span>}
          {views && (
            <>
              {timeText && <span className="x-dot">·</span>}
              <strong className="x-meta-views">{views}</strong>
              <span>{' Views'}</span>
            </>
          )}
        </div>
      )}

      <div className="x-main-rule" />
      <ActionRow counts={post.counts} showGrok={false} variant="main" />
    </article>
  );
}

function QuoteCard({ quote, user }: { quote: XQuote; user: XUser }) {
  const name = user.name.trim() || tr('匿名用户');
  const handle = formatHandle(user.handle);
  const replyTo = formatHandle(quote.replyTo);
  const time = quote.time.trim();

  return (
    <div className="x-quote">
      <div className="x-quote-head">
        <span className="x-quote-avatar">
          <AvatarImage src={user.avatar} alt={name} />
        </span>
        <span className="x-quote-name">{name}</span>
        <VerifiedBadge kind={user.verified} size={16} />
        {handle && <span className="x-quote-handle">{handle}</span>}
        {time && (
          <>
            <span className="x-dot">·</span>
            <span className="x-quote-time">{time}</span>
          </>
        )}
      </div>
      {replyTo && <div className="x-quote-replyto">Replying to {replyTo}</div>}
      {quote.text.trim() && <XText className="x-quote-text" text={quote.text} />}
      <MediaGrid media={quote.media} className="x-quote-media" />
    </div>
  );
}

function ReplyItem({
  reply,
  user,
  quoteUser,
  threadLine,
}: {
  reply: XReply;
  user: XUser;
  quoteUser: XUser | null;
  threadLine: boolean;
}) {
  const name = user.name.trim() || tr('匿名用户');
  const handle = formatHandle(user.handle);
  const isAd = Boolean(reply.adFrom.trim());
  const time = reply.time.trim();

  return (
    <article className={`x-reply${threadLine ? ' is-thread' : ''}`}>
      <Avatar src={user.avatar} alt={name} />
      <div className="x-reply-main">
        <div className="x-reply-head">
          <span className="x-reply-name">{name}</span>
          <VerifiedBadge kind={user.verified} size={17} />
          {handle && <span className="x-reply-handle">{handle}</span>}
          {!isAd && time && (
            <>
              <span className="x-dot">·</span>
              <span className="x-reply-time">{time}</span>
            </>
          )}
          <span className="x-reply-more">
            <MoreDotsIcon />
          </span>
        </div>

        {reply.text.trim() && <XText className="x-reply-text" text={reply.text} />}

        <MediaGrid media={reply.media} />

        {isAd && <div className="x-label">Ad from {reply.adFrom.trim()}</div>}
        {!isAd && reply.aiLabel && (
          <div className="x-label">
            <SparkleIcon />
            Made with AI
          </div>
        )}

        {reply.quote && quoteUser && <QuoteCard quote={reply.quote} user={quoteUser} />}

        <ActionRow counts={reply.counts} showGrok={!isAd} variant="reply" />
      </div>
    </article>
  );
}
