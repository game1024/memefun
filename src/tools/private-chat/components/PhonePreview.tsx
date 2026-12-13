import type { Ref } from 'react';

import ChatBody from '@/shared/components/ChatBody';
import ChatHeader from '@/shared/components/ChatHeader';
import ChatInputBar from '@/shared/components/ChatInputBar';
import ChatMessage from '@/shared/components/ChatMessage';
import PhoneFrame from '@/shared/components/PhoneFrame';

import type { ChatItem } from '../parser';
import type { ChatConfig } from '../types';

interface PhonePreviewProps {
  config: ChatConfig;
  items: ChatItem[];
  ref?: Ref<HTMLDivElement>;
}

export default function PhonePreview({ config, items, ref }: PhonePreviewProps) {
  return (
    <PhoneFrame ref={ref} status={config.status}>
      <ChatHeader title={config.otherName.trim() || '对方'} />
      <ChatBody itemCount={items.length}>
        {items.map((item, index) => {
          if (item.type === 'time') {
            return (
              <div className="chat-time" key={index}>
                {item.text}
              </div>
            );
          }
          if (item.type === 'notice') {
            return (
              <div className="chat-notice" key={index}>
                {item.text}
              </div>
            );
          }

          return (
            <ChatMessage
              key={index}
              side={item.from}
              avatar={item.from === 'me' ? config.myAvatar : config.otherAvatar}
              segments={item.segments}
            />
          );
        })}
      </ChatBody>
      <ChatInputBar />
    </PhoneFrame>
  );
}
