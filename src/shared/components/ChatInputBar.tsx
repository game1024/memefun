import '../styles/chat.css';

export default function ChatInputBar({ placeholder = '输入' }: { placeholder?: string }) {
  return (
    <div className="chat-input-bar" aria-hidden>
      <span className="bar-icon">
        <VoiceIcon />
      </span>
      <div className="input-pill">{placeholder}</div>
      <span className="bar-icon">
        <EmojiIcon />
      </span>
      <span className="bar-icon">
        <PlusIcon />
      </span>
    </div>
  );
}

function VoiceIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="#4a4a4a"
      strokeWidth="1.3"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path
        d="M7.9 12.1 9.35 10.65a2.05 2.05 0 0 1 0 2.9L7.9 12.1Z"
        fill="#4a4a4a"
        stroke="none"
      />
      <path d="M10.97 9.09a4.06 4.06 0 0 1 0 6.05" strokeWidth="1.1" />
      <path d="M13.09 7.21a7.51 7.51 0 0 1 0 9.81" strokeWidth="1.1" />
    </svg>
  );
}

function EmojiIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="#4a4a4a"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="8.61" cy="9.08" r="1.4" fill="#4a4a4a" stroke="none" />
      <circle cx="15.39" cy="9.08" r="1.4" fill="#4a4a4a" stroke="none" />
      <path d="M6.85 13.28H17.15A5.15 4.44 0 0 1 6.85 13.28Z" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="#4a4a4a"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}
