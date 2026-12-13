import type { MessageSegment } from '../types/chat';

import '../styles/chat.css';

interface ChatMessageProps {
  side: 'me' | 'other';
  avatar: string;
  segments: MessageSegment[];
  /** Group chats show the sender name above the bubble. */
  senderName?: string;
}

export default function ChatMessage({ side, avatar, segments, senderName }: ChatMessageProps) {
  const isMe = side === 'me';
  const withTail = segments.length === 1;

  return (
    <div className={`msg-row ${isMe ? 'me' : 'other'}`}>
      {!isMe && <img className="msg-avatar" src={avatar} alt="" draggable={false} />}
      <div className="msg-stack">
        {!isMe && senderName && <span className="msg-sender">{senderName}</span>}
        {segments.map((segment, index) =>
          segment.type === 'redpacket' ? (
            <RedPacketBubble key={index} title={segment.title} withTail={withTail} />
          ) : segment.type === 'transfer' ? (
            <TransferBubble
              key={index}
              amount={segment.amount}
              pending={segment.status === 'pending'}
              isMe={isMe}
              withTail={withTail}
            />
          ) : (
            <div key={index} className={`text-bubble ${withTail ? 'with-tail' : ''}`}>
              {segment.text}
            </div>
          ),
        )}
      </div>
      {isMe && <img className="msg-avatar" src={avatar} alt="" draggable={false} />}
    </div>
  );
}

function RedPacketBubble({ title, withTail }: { title: string; withTail: boolean }) {
  return (
    <div className={`rp-bubble${withTail ? ' with-tail' : ''}`}>
      <div className="rp-top">
        <svg className="rp-icon" viewBox="0 0 32 40" width="30" height="38" aria-hidden>
          <rect x="1" y="1" width="30" height="38" rx="4.5" fill="#DE4A33" />
          <path d="M1 1h30v12.5C22.5 18.5 9.5 18.5 1 13.5Z" fill="#EA634B" />
          <path d="M1 13.5c8.5 5 21.5 5 30 0" stroke="#F6C98A" strokeWidth="1.4" fill="none" />
          <circle cx="16" cy="23.5" r="5.6" fill="#F5C451" />
          <rect x="14.4" y="20.8" width="3.2" height="5.4" rx="1" fill="#C43A25" />
        </svg>
        <span className="rp-title">{title}</span>
      </div>
      <div className="rp-bottom">微信红包</div>
    </div>
  );
}

function TransferBubble({
  amount,
  pending,
  isMe,
  withTail,
}: {
  amount: string;
  pending: boolean;
  isMe: boolean;
  withTail: boolean;
}) {
  const status = pending
    ? isMe
      ? '你发起了一笔转账'
      : '转账给你'
    : isMe
      ? '已被接收'
      : '已收款';

  return (
    <div
      className={`transfer-bubble${pending ? ' is-pending' : ''}${withTail ? ' with-tail' : ''}`}
    >
      <div className="transfer-main">
        <span className="transfer-icon" aria-hidden>
          <svg
            viewBox="0 0 48 48"
            fill="none"
            stroke="#ffffff"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="24" cy="24" r="21" strokeWidth="2.4" />
            {pending ? (
              <>
                <path
                  d="M20 14.5 14 20.5H35"
                  strokeWidth="2.4"
                  strokeLinecap="butt"
                  strokeLinejoin="miter"
                />
                <path
                  d="M28 33.5 34 27.5H13"
                  strokeWidth="2.4"
                  strokeLinecap="butt"
                  strokeLinejoin="miter"
                />
              </>
            ) : (
              <path d="M14 25l7 7 14-15" strokeWidth="2.8" />
            )}
          </svg>
        </span>
        <span className="transfer-info">
          <span className="transfer-amount">¥{amount}</span>
          <span className="transfer-status">{status}</span>
        </span>
      </div>
      <div className="transfer-kind">转账</div>
    </div>
  );
}
