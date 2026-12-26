import { tr } from '@/i18n';
import { Fragment, type ReactNode, type Ref } from 'react';

import PhoneFrame from '@/shared/components/PhoneFrame';
import { makePaletteAvatar } from '@/shared/lib/avatar';

import { isPresetAvatar } from '../avatar';
import { parseAnswerParagraphs, parseSearchLines } from '../parser';
import type { ZhihuAnswer, ZhihuAuthorBadge, ZhihuComment, ZhihuConfig } from '../types';
import { AuthorBadgeIcon, CommentBadgeIcon } from './ZhihuBadges';

import '../styles.css';

interface ZhihuPreviewProps {
  config: ZhihuConfig;
  ref?: Ref<HTMLDivElement>;
}

const BADGE_ORDER: ZhihuAuthorBadge[] = ['gold', 'quill', 'laurel'];

function commentTotal(answer: ZhihuAnswer): number {
  const count = Math.max(0, Math.round(answer.commentCount));
  return count > 0 ? count : answer.comments.length;
}

export default function ZhihuPreview({ config, ref }: ZhihuPreviewProps) {
  const firstAnswer = config.answers[0];

  return (
    <PhoneFrame ref={ref} status={config.status}>
      <div className="zh-page">
        <div className="zh-nav">
          <span className="zh-back">
            <BackIcon />
          </span>
          <div className="zh-nav-actions">
            <span className="zh-nav-link">
              <InviteIcon />
              邀请回答
            </span>
            <span className="zh-nav-link">
              <WriteIcon />
              写回答
            </span>
            <span className="zh-nav-search">
              <SearchIcon size={21} />
            </span>
          </div>
        </div>

        <div className="zh-body" data-export-scroll>
          <div className="zh-body-inner" data-export-inner>
            <header className="zh-question">
              <h1 className="zh-q-title">{config.title}</h1>
              <div className="zh-q-meta">
                <span className="zh-q-meta-text">
                  {`知乎 · ${config.answerCount.trim() || '0'} 个回答 · ${
                    config.followCount.trim() || '0'
                  } 个关注`}
                </span>
                <ChevronIcon size={13} />
              </div>
            </header>

            {config.answers.length === 0 ? (
              <div className="zh-empty">{tr('还没有回答，点击右侧「添加回答」开始编辑')}</div>
            ) : (
              config.answers.map((answer, index) => (
                <Fragment key={answer.id}>
                  {index > 0 && <div className="zh-answer-gap" />}
                  <AnswerBlock
                    answer={answer}
                    commentAvatar={config.commentAvatar || makePaletteAvatar(0)}
                    commentPlaceholder={config.commentPlaceholder.trim() || '写评论'}
                  />
                </Fragment>
              ))
            )}
          </div>
        </div>

        {firstAnswer && <BottomBar answer={firstAnswer} />}
      </div>
    </PhoneFrame>
  );
}

function AvatarImage({ src, alt = '' }: { src: string; alt?: string }) {
  return (
    <img
      className={isPresetAvatar(src) ? 'is-preset' : undefined}
      src={src || makePaletteAvatar(0)}
      alt={alt}
      draggable={false}
    />
  );
}

function AnswerBlock({
  answer,
  commentAvatar,
  commentPlaceholder,
}: {
  answer: ZhihuAnswer;
  commentAvatar: string;
  commentPlaceholder: string;
}) {
  const name = answer.name.trim() || '匿名用户';
  const paragraphs = parseAnswerParagraphs(answer.content);
  const searches = parseSearchLines(answer.searches);
  const totalComments = commentTotal(answer);
  const showComments = totalComments > 0 || answer.comments.length > 0;
  const badges = BADGE_ORDER.filter((badge) => answer.badges.includes(badge));

  return (
    <article className="zh-answer">
      <header className="zh-author">
        <span className="zh-avatar is-lg">
          <AvatarImage src={answer.avatar} alt={name} />
        </span>
        <div className="zh-author-main">
          <div className="zh-author-name-row">
            <span className="zh-author-name">{name}</span>
            {badges.map((badge) => (
              <span className="zh-badge" key={badge}>
                <AuthorBadgeIcon type={badge} />
              </span>
            ))}
          </div>
          {answer.headline.trim() && (
            <div className="zh-author-headline">{answer.headline.trim()}</div>
          )}
        </div>
        <div className="zh-author-actions">
          <span className="zh-follow-btn">+ 关注</span>
          <span className="zh-share" aria-hidden="true">
            <ShareIcon />
          </span>
        </div>
      </header>

      <div className="zh-agreed-row">
        <span className="zh-agreed">
          {answer.likes} 人赞同了该回答
          <ChevronIcon size={13} />
        </span>
        {answer.listened > 0 && (
          <span className="zh-listened">
            <HeadphoneIcon />
            {answer.listened} 人听过
          </span>
        )}
      </div>

      {paragraphs.length > 0 && (
        <div className="zh-content">
          {paragraphs.map((segments, paragraphIndex) => (
            <p key={paragraphIndex}>
              {segments.map((segment, segmentIndex) =>
                segment.type === 'underline' ? (
                  <span className="zh-underline" key={segmentIndex}>
                    {segment.text}
                    <span className="zh-underline-icon">
                      <BubbleQuestionIcon />
                    </span>
                  </span>
                ) : (
                  <Fragment key={segmentIndex}>{segment.text}</Fragment>
                ),
              )}
            </p>
          ))}
        </div>
      )}

      {answer.editInfo.trim() && <div className="zh-edit-info">{answer.editInfo.trim()}</div>}

      {searches.length > 0 && (
        <div className="zh-searches">
          {searches.map((word, index) => (
            <div className="zh-search-chip" key={`${word}-${index}`}>
              <SearchIcon size={13} />
              <span>{word}</span>
            </div>
          ))}
        </div>
      )}

      {showComments && (
        <section className="zh-comments">
          <div className="zh-comments-title">评论 {totalComments}</div>

          <div className="zh-comment-input-row">
            <span className="zh-avatar is-sm">
              <AvatarImage src={commentAvatar} />
            </span>
            <div className="zh-comment-pill">
              <span className="zh-comment-placeholder">{commentPlaceholder}</span>
              <span className="zh-pill-icon" aria-hidden="true">
                <SmileIcon />
              </span>
              <span className="zh-pill-icon" aria-hidden="true">
                <AtIcon />
              </span>
            </div>
          </div>

          {answer.comments.length > 0 && (
            <div className="zh-comment-list">
              {answer.comments.map((comment) => (
                <CommentItem key={comment.id} comment={comment} />
              ))}
            </div>
          )}

          <div className="zh-view-all">
            查看全部评论
            <ChevronIcon size={13} />
          </div>
        </section>
      )}
    </article>
  );
}

function CommentItem({ comment }: { comment: ZhihuComment }) {
  const name = comment.name.trim() || '匿名用户';
  const metaParts = [comment.time.trim(), comment.region.trim()].filter(Boolean);

  return (
    <article className="zh-comment">
      <span className="zh-avatar is-sm">
        <AvatarImage src={comment.avatar} alt={name} />
      </span>
      <div className="zh-comment-main">
        <div className="zh-comment-name-row">
          <span className="zh-comment-name">{name}</span>
          {comment.badge && (
            <span className="zh-comment-badge">
              <CommentBadgeIcon />
            </span>
          )}
        </div>
        {comment.content.trim() && (
          <div className="zh-comment-content">{comment.content}</div>
        )}
        <div className="zh-comment-meta-row">
          <div className="zh-comment-meta-left">
            {metaParts.length > 0 && <span>{metaParts.join(' · ')}</span>}
            {comment.hot && <span className="zh-comment-hot">热评</span>}
            <span className="zh-comment-reply">回复</span>
          </div>
          <div className="zh-comment-likes">
            <span className="zh-comment-like">
              <HeartIcon />
              {comment.likes > 0 && <span>{comment.likes}</span>}
            </span>
            <BrokenHeartIcon />
          </div>
        </div>
      </div>
    </article>
  );
}

function BottomBar({ answer }: { answer: ZhihuAnswer }) {
  const name = answer.name.trim() || '匿名用户';
  const totalComments = commentTotal(answer);

  return (
    <div className="zh-bottombar">
      <div className="zh-bar-author">
        <span className="zh-avatar is-sm">
          <AvatarImage src={answer.avatar} alt={name} />
        </span>
        <span className="zh-bar-name">{name}</span>
      </div>
      <div className="zh-bar-actions">
        <span className="zh-bar-action" aria-hidden="true">
          <UpvoteIcon />
          {answer.likes > 0 && <span className="zh-bar-count">{answer.likes}</span>}
        </span>
        <span className="zh-bar-action" aria-hidden="true">
          <DownvoteIcon />
        </span>
        <span className="zh-bar-action" aria-hidden="true">
          <StarIcon />
          {answer.collects > 0 && <span className="zh-bar-count">{answer.collects}</span>}
        </span>
        <span className="zh-bar-action" aria-hidden="true">
          <CommentBubbleIcon />
          {totalComments > 0 && <span className="zh-bar-count">{totalComments}</span>}
        </span>
        <span className="zh-bar-action zh-bar-more" aria-hidden="true">
          <MoreDotsIcon />
        </span>
      </div>
    </div>
  );
}

/* ---------- Inline icons ---------- */

function Svg({
  children,
  size = 20,
  viewBox = '0 0 24 24',
  strokeWidth = 1.8,
}: {
  children: ReactNode;
  size?: number;
  viewBox?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      fill="none"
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

function BackIcon() {
  return (
    <Svg size={24} strokeWidth={2.1}>
      <path d="M14.8 4.6 7.4 12l7.4 7.4" />
    </Svg>
  );
}

function InviteIcon() {
  return (
    <Svg size={17} strokeWidth={1.9}>
      <circle cx="9.8" cy="7.4" r="3.6" />
      <path d="M3.2 19.4c0-3.5 2.8-5.8 6.6-5.8 1.2 0 2.3.2 3.2.7" />
      <path d="M17.4 12.4v6.8M14 15.8h6.8" />
    </Svg>
  );
}

function WriteIcon() {
  return (
    <Svg size={18} strokeWidth={1.9}>
      <path d="M12.4 5.2H6.4A2.4 2.4 0 0 0 4 7.6v10a2.4 2.4 0 0 0 2.4 2.4h10a2.4 2.4 0 0 0 2.4-2.4v-6" />
      <path d="m17.6 4.3 2.1 2.1-7.3 7.3-2.7.6.6-2.7Z" />
    </Svg>
  );
}

function SearchIcon({ size = 21 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={2}>
      <circle cx="10.7" cy="10.7" r="6.9" />
      <path d="m15.8 15.8 4.6 4.6" />
    </Svg>
  );
}

function ChevronIcon({ size = 13 }: { size?: number }) {
  return (
    <Svg size={size} viewBox="0 0 12 12" strokeWidth={1.5}>
      <path d="M4.2 2.4 7.8 6l-3.6 3.6" />
    </Svg>
  );
}

function ShareIcon() {
  return (
    <Svg size={22} strokeWidth={1.9}>
      <path d="M13.6 4.8 20.4 11l-6.8 6.2v-3.7c-4.3 0-7.4 1.3-9.7 4.5.4-5.6 3.5-9.4 9.7-10.3Z" />
    </Svg>
  );
}

function HeadphoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
      <path
        d="M4.4 13.8v-2.2a7.6 7.6 0 0 1 15.2 0v2.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="2.8" y="12.2" width="3.8" height="6" rx="1.8" fill="currentColor" />
      <rect x="17.4" y="12.2" width="3.8" height="6" rx="1.8" fill="currentColor" />
    </svg>
  );
}

function BubbleQuestionIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
      <path
        d="M6.6 3.8h10.8a4 4 0 0 1 4 4v5.4a4 4 0 0 1-4 4h-4.6L8 20.6l.7-3.4H6.6a4 4 0 0 1-4-4V7.8a4 4 0 0 1 4-4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M10.2 8.9c.2-.9.9-1.4 1.8-1.4 1.1 0 1.9.7 1.9 1.6 0 .8-.5 1.2-1 1.5-.5.3-.8.6-.8 1.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="12.1" cy="14" r="0.9" fill="currentColor" />
    </svg>
  );
}

function SmileIcon() {
  return (
    <Svg size={25} strokeWidth={1.8}>
      <circle cx="12" cy="12" r="9.1" />
      <circle cx="8.7" cy="9.9" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="15.3" cy="9.9" r="1.15" fill="currentColor" stroke="none" />
      <path d="M8.1 14.3c.9 1.4 2.3 2.1 3.9 2.1s3-.7 3.9-2.1" />
    </Svg>
  );
}

function AtIcon() {
  return (
    <Svg size={25} strokeWidth={1.9}>
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
    </Svg>
  );
}

function HeartIcon() {
  return (
    <Svg size={17} strokeWidth={1.7}>
      <path d="M12 20.1S4.3 15.6 4.3 9.8A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.7 2.5c0 5.8-7.7 10.3-7.7 10.3Z" />
    </Svg>
  );
}

function BrokenHeartIcon() {
  return (
    <Svg size={16} strokeWidth={1.7}>
      <path d="M12 20.1S4.3 15.6 4.3 9.8A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.7 2.5c0 5.8-7.7 10.3-7.7 10.3Z" />
      <path d="m11.8 7.4-1.6 3 2.7 1.7-2.1 2.5 1.4 1.8" strokeWidth={1.5} />
    </Svg>
  );
}

function UpvoteIcon() {
  return (
    <Svg size={24} strokeWidth={1.8}>
      <path d="M10.6 5.2a1.6 1.6 0 0 1 2.8 0l8 13.9a1.6 1.6 0 0 1-1.4 2.4H4a1.6 1.6 0 0 1-1.4-2.4Z" />
    </Svg>
  );
}

function DownvoteIcon() {
  return (
    <Svg size={24} strokeWidth={1.8}>
      <path d="M13.4 18.8a1.6 1.6 0 0 1-2.8 0l-8-13.9A1.6 1.6 0 0 1 4 2.5h16a1.6 1.6 0 0 1 1.4 2.4Z" />
    </Svg>
  );
}

function StarIcon() {
  return (
    <Svg size={24} strokeWidth={1.8}>
      <path d="M12 3.5 14.6 8.9l5.9.8-4.3 4.2 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.2 5.9-.8Z" />
    </Svg>
  );
}

function CommentBubbleIcon() {
  return (
    <Svg size={24} strokeWidth={1.8}>
      <path d="M12 4.2A7.9 7.9 0 1 0 16.4 18.7L19.9 20l-1.2-3.4A7.9 7.9 0 0 0 12 4.2Z" />
    </Svg>
  );
}

function MoreDotsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="5.4" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="12" cy="18.6" r="1.75" />
    </svg>
  );
}
