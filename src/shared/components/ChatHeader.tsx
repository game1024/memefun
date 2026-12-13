import '../styles/chat.css';

export default function ChatHeader({ title }: { title: string }) {
  return (
    <div className="chat-header">
      <span className="chat-back" aria-hidden>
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
      <span className="chat-title">{title}</span>
      <span className="chat-more" aria-hidden>
        <i className="chat-dot" />
        <i className="chat-dot" />
        <i className="chat-dot" />
      </span>
    </div>
  );
}
