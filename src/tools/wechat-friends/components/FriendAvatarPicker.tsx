import { useState } from 'react';
import { Button, Popover } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';
import { AVATAR_PRESETS } from '@/shared/lib/avatarPresets';

import type { FriendItem } from '../types';

interface FriendAvatarPickerProps {
  friend: FriendItem;
  onSelect: (src: string) => void;
  onUpload: () => void;
}

export default function FriendAvatarPicker({
  friend,
  onSelect,
  onUpload,
}: FriendAvatarPickerProps) {
  const { t } = useAppLanguage();
  const [open, setOpen] = useState(false);

  const content = (
    <div className="wfr-avatar-popover">
      <div className="wfr-avatar-popover-title">{t('角色头像')}</div>
      <div className="wfr-preset-grid">
        {AVATAR_PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            className={`wfr-preset-item${friend.avatar === preset.src ? ' is-selected' : ''}`}
            title={preset.name}
            onClick={() => {
              onSelect(preset.src);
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
        className="wfr-avatar-upload"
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
        className="wfr-friend-avatar"
        title={t('选择或上传头像')}
        aria-label={t('更换 {{name}} 的头像', { name: friend.name || t('好友') })}
      >
        <img src={friend.avatar} alt="" draggable={false} />
        <span className="wfr-friend-avatar-mask">{t('换')}</span>
      </button>
    </Popover>
  );
}
