import type { Ref } from 'react';

import PhoneFrame from '@/shared/components/PhoneFrame';
import { makePaletteAvatar } from '@/shared/lib/avatar';

import { parseMoments, type MomentsPost } from '../parser';
import type { MomentImage, MomentMember, MomentsConfig } from '../types';

import '../styles.css';

interface MomentsPreviewProps {
  config: MomentsConfig;
  ref?: Ref<HTMLDivElement>;
}

export default function MomentsPreview({ config, ref }: MomentsPreviewProps) {
  const posts = parseMoments(config.text);
  const members = new Map(config.members.map((member) => [member.letter, member]));

  return (
    <PhoneFrame ref={ref} status={config.status} overlayHomeIndicator>
      <div className="moments-header">
        <span className="moments-back" aria-hidden>
          <svg
            viewBox="0 0 24 24"
            width="21"
            height="21"
            fill="none"
            stroke="#181818"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 4 7 12l8 8" />
          </svg>
        </span>
        <span className="moments-title">朋友圈</span>
        <span className="moments-camera" aria-hidden>
          <svg
            viewBox="0 0 24 24"
            width="21"
            height="21"
            fill="none"
            stroke="#181818"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 8.5h3.1L8.7 6h6.6l1.6 2.5H20v10H4z" />
            <circle cx="12" cy="13.2" r="3.2" />
          </svg>
        </span>
      </div>

      <div className="moments-body" data-export-scroll>
        <div className="moments-inner" data-export-inner>
          {posts.map((post, index) => {
            const member =
              members.get(post.letter) ??
              ({
                letter: post.letter,
                name: `成员${post.letter}`,
                avatar: makePaletteAvatar(index),
              } satisfies MomentMember);

            return (
              <MomentPostCard
                key={`${post.letter}-${index}`}
                post={post}
                member={member}
                images={config.images}
              />
            );
          })}
        </div>
      </div>
    </PhoneFrame>
  );
}

function MomentPostCard({
  post,
  member,
  images,
}: {
  post: MomentsPost;
  member: MomentMember;
  images: MomentImage[];
}) {
  const postImages = post.imageIndices
    .map((index) => images[index - 1])
    .filter((image): image is MomentImage => Boolean(image));
  const columns = postImages.length === 2 || postImages.length === 4 ? 2 : 3;

  return (
    <article className="moment-post">
      <img
        className="moment-avatar"
        src={member.avatar}
        alt={member.name}
        draggable={false}
      />
      <div className="moment-main">
        <div className="moment-author">{member.name.trim() || member.letter}</div>

        {post.content && <p className="moment-content">{post.content}</p>}

        {postImages.length === 1 ? (
          <img
            className="moment-image-single"
            src={postImages[0]?.src}
            width={postImages[0]?.width}
            height={postImages[0]?.height}
            alt=""
            draggable={false}
          />
        ) : postImages.length > 1 ? (
          <div
            className={`moment-image-grid${columns === 3 ? ' is-three-column' : ''}`}
            style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
          >
            {postImages.slice(0, 9).map((image, index) => (
              <img
                key={index}
                className="moment-image-cell"
                src={image.src}
                alt=""
                draggable={false}
              />
            ))}
          </div>
        ) : null}

        <div className="moment-meta">
          {post.time ? <span className="moment-time">{post.time}</span> : <span />}
          <span className="moment-action" aria-hidden>
            <i />
            <i />
          </span>
        </div>

        {(post.likes.length > 0 || post.comments.length > 0) && (
          <div className="moment-interactions">
            {post.likes.length > 0 && (
              <div className="moment-likes">
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="#576b95"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
                </svg>
                <span className="moment-like-names">{post.likes.join('，')}</span>
              </div>
            )}

            {post.likes.length > 0 && post.comments.length > 0 && (
              <div className="moment-divider" />
            )}

            {post.comments.map((comment, index) => (
              <div className="moment-comment" key={index}>
                <span className="moment-name">{comment.author}</span>
                {comment.replyTo && (
                  <>
                    {' 回复 '}
                    <span className="moment-name">{comment.replyTo}</span>
                  </>
                )}
                ：{comment.text}
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
