import { useState } from 'react';
import { Button, Popover } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';
import { AVATAR_PRESETS } from '@/shared/lib/avatarPresets';

import type { ChatListItem, OfficialAvatarId } from '../types';
import { OFFICIAL_AVATAR_PRESETS, OfficialAvatar } from './officialAvatars';

interface ChatAvatarPickerProps {
  chat: ChatListItem;
  onSelectOfficial: (id: OfficialAvatarId) => void;
  onSelectAvatar: (src: string) => void;
  onUpload: () => void;
}

export default function ChatAvatarPicker({
  chat,
  onSelectOfficial,
  onSelectAvatar,
  onUpload,
}: ChatAvatarPickerProps) {
  const { t } = useAppLanguage();
  const [open, setOpen] = useState(false);

  const content = (
    <div className="wcl-avatar-popover">
      <div className="wcl-avatar-popover-title">{t('官方预置')}</div>
      <div className="wcl-official-grid">
        {OFFICIAL_AVATAR_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`wcl-official-item${chat.official === preset.id ? ' is-selected' : ''}`}
            title={preset.name}
            onClick={() => {
              onSelectOfficial(preset.id);
              setOpen(false);
            }}
          >
            <span className="wcl-official-thumb">
              <OfficialAvatar id={preset.id} />
            </span>
            <span className="wcl-official-name">{preset.name}</span>
          </button>
        ))}
      </div>

      <div className="wcl-avatar-popover-title is-second">{t('角色头像')}</div>
      <div className="wcl-preset-grid">
        {AVATAR_PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            className={`wcl-preset-item${
              !chat.official && chat.avatar === preset.src ? ' is-selected' : ''
            }`}
            title={preset.name}
            onClick={() => {
              onSelectAvatar(preset.src);
              setOpen(false);
            }}
          >
            <img src={preset.src} alt={preset.name} draggable={false} />
          </button>
        ))}
      </div>

      <Button
        type="text"
        size="small"
        block
        icon={<UploadOutlined />}
        className="wcl-avatar-upload"
        onClick={() => {
          setOpen(false);
          onUpload();
        }}
      >
        {t('上传图片')}
      </Button>
    </div>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      placement="bottomLeft"
      arrow={false}
      open={open}
      onOpenChange={setOpen}
    >
      <button
        type="button"
        className="wcl-chat-avatar"
        title={t('选择头像（官方预置 / 角色头像 / 上传）')}
        aria-label={t('更换 {{name}} 的头像', { name: chat.name || t('会话') })}
      >
        {chat.official ? (
          <OfficialAvatar id={chat.official} />
        ) : (
          <img src={chat.avatar} alt="" draggable={false} />
        )}
        <span className="wcl-chat-avatar-mask">{t('换')}</span>
      </button>
    </Popover>
  );
}
