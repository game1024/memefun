import { useEffect, useRef, type ReactNode } from 'react';

import '../styles/chat.css';

interface ChatBodyProps {
  itemCount: number;
  children: ReactNode;
}

export default function ChatBody({ itemCount, children }: ChatBodyProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const itemCountRef = useRef(itemCount);

  // When new messages are appended, keep the newest one in view. Editing an
  // existing item keeps the current scroll position.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (itemCount > itemCountRef.current) {
      body.scrollTop = body.scrollHeight;
    }
    itemCountRef.current = itemCount;
  }, [itemCount]);

  return (
    <div className="chat-body" data-export-scroll ref={bodyRef}>
      <div className="chat-body-inner" data-export-inner>
        {children}
      </div>
    </div>
  );
}
