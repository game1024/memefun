import { useState, type ReactNode } from 'react';
import { Button, Popover } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';

import { AVATAR_PRESETS } from '../lib/avatarPresets';

import '../styles/avatar.css';

interface AvatarPresetPopoverProps {
  onSelect: (src: string) => void;
  onUpload: () => void;
  children: ReactNode;
}

export default function AvatarPresetPopover({
  onSelect,
  onUpload,
  children,
}: AvatarPresetPopoverProps) {
  const { t } = useAppLanguage();
  const [open, setOpen] = useState(false);

  const content = (
    <div className="avatar-preset-popover">
      <div className="avatar-preset-title">{t('预置头像')}</div>
      <div className="avatar-preset-grid">
        {AVATAR_PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            className="avatar-preset-item"
            title={preset.name}
            onClick={() => {
              onSelect(preset.src);
              setOpen(false);
            }}
          >
            <img src={preset.src} alt={preset.name} />
          </button>
        ))}
      </div>
      <Button
        type="text"
        size="small"
        block
        icon={<UploadOutlined />}
        className="avatar-preset-upload"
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
      {children}
    </Popover>
  );
}
