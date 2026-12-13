import type { Ref } from 'react';

import ChatBody from '@/shared/components/ChatBody';
import ChatHeader from '@/shared/components/ChatHeader';
import ChatInputBar from '@/shared/components/ChatInputBar';
import ChatMessage from '@/shared/components/ChatMessage';
import PhoneFrame from '@/shared/components/PhoneFrame';
import { makePaletteAvatar } from '@/shared/lib/avatar';

import type { GroupChatItem } from '../parser';
import type { GroupChatConfig } from '../types';

const FALLBACK_AVATAR = makePaletteAvatar(5);
const SELF_LETTER = 'A';

interface GroupPreviewProps {
  config: GroupChatConfig;
  items: GroupChatItem[];
  ref?: Ref<HTMLDivElement>;
}

export default function GroupPreview({ config, items, ref }: GroupPreviewProps) {
  const members = new Map(config.members.map((member) => [member.letter, member]));
  const title = `${config.groupName.trim() || '群聊'} (${config.memberCount})`;

  return (
    <PhoneFrame ref={ref} status={config.status}>
      <ChatHeader title={title} />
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

          const isMe = item.letter === SELF_LETTER;
          const member = members.get(item.letter) ?? {
            letter: item.letter,
            name: `成员${item.letter}`,
            avatar: FALLBACK_AVATAR,
          };

          return (
            <ChatMessage
              key={index}
              side={isMe ? 'me' : 'other'}
              avatar={member.avatar}
              senderName={isMe ? undefined : member.name}
              segments={item.segments}
            />
          );
        })}
      </ChatBody>
      <ChatInputBar />
    </PhoneFrame>
  );
}
