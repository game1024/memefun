import { useRef, type ChangeEvent } from 'react';
import { App as AntdApp } from 'antd';

import { useAppLanguage } from '@/i18n';

import { AVATAR_PRESETS } from '../lib/avatarPresets';
import { readAvatarFile } from '../lib/image';

import '../styles/avatar.css';

interface AvatarRowProps {
  label: string;
  value: string;
  onChange: (avatar: string) => void;
}

export default function AvatarRow({ label, value, onChange }: AvatarRowProps) {
  const { t } = useAppLanguage();
  const { message } = AntdApp.useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      message.error(t('请选择图片文件'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      message.error(t('图片不能超过 10MB'));
      return;
    }

    readAvatarFile(file)
      .then(onChange)
      .catch(() => message.error(t('读取图片失败，请换一张试试')));
  };

  return (
    <div className="avatar-row">
      <span className="avatar-row-label">{label}</span>
      <div className="avatar-row-body">
        <button
          type="button"
          className="avatar-single"
          onClick={() => fileInputRef.current?.click()}
          title={t('上传自定义头像')}
        >
          <img src={value} alt={label} draggable={false} />
          <span className="avatar-single-mask">{t('更换')}</span>
        </button>

        <div className="avatar-presets-inline">
          {AVATAR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              className={`avatar-preset-thumb${value === preset.src ? ' selected' : ''}`}
              title={preset.name}
              onClick={() => onChange(preset.src)}
            >
              <img src={preset.src} alt={preset.name} draggable={false} />
            </button>
          ))}
        </div>
      </div>
      <input
        ref={fileInputRef}
        className="avatar-file-input"
        type="file"
        accept="image/*"
        onChange={handleFileChange}
      />
    </div>
  );
}
