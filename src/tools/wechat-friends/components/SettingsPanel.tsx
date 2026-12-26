import { useRef, type ChangeEvent } from 'react';
import { App as AntdApp, Button, Input, InputNumber, Popconfirm, Progress } from 'antd';
import { CloseOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import PhoneStatusFields from '@/shared/components/PhoneStatusFields';
import VideoEstimate from '@/shared/components/VideoEstimate';
import { makePaletteAvatar } from '@/shared/lib/avatar';
import { readAvatarFile } from '@/shared/lib/image';
import type { ExportFormat, ExportMode, ExportResolution } from '@/shared/types/export';

import {
  MAX_FRIENDS,
  NEW_FRIEND_NAME,
  createFriendId,
  isSampleFriends,
} from '../defaults';
import { getFriendGroup } from '../pinyin';
import type { FriendItem, FriendsConfig } from '../types';
import FriendAvatarPicker from './FriendAvatarPicker';

interface SettingsPanelProps {
  config: FriendsConfig;
  onChange: (patch: Partial<FriendsConfig>) => void;
  onExport: () => void;
  exporting: boolean;
  exportProgress: number | null;
  onFillSample: () => void;
  onClearFriends: () => void;
  exportMode: ExportMode;
  exportFormat: ExportFormat;
  exportResolution: ExportResolution;
  scrollRange: number;
  onExportModeChange: (mode: ExportMode) => void;
  onExportFormatChange: (format: ExportFormat) => void;
  onExportResolutionChange: (resolution: ExportResolution) => void;
}

export default function SettingsPanel({
  config,
  onChange,
  onExport,
  exporting,
  exportProgress,
  onFillSample,
  onClearFriends,
  exportMode,
  exportFormat,
  exportResolution,
  scrollRange,
  onExportModeChange,
  onExportFormatChange,
  onExportResolutionChange,
}: SettingsPanelProps) {
  const { t } = useAppLanguage();

  const updateFriend = (id: string, patch: Partial<FriendItem>) => {
    onChange({
      friends: config.friends.map((friend) =>
        friend.id === id ? { ...friend, ...patch } : friend,
      ),
    });
  };

  const removeFriend = (id: string) => {
    onChange({ friends: config.friends.filter((friend) => friend.id !== id) });
  };

  const addFriend = () => {
    if (config.friends.length >= MAX_FRIENDS) return;

    onChange({
      friends: [
        ...config.friends,
        {
          id: createFriendId(),
          name: NEW_FRIEND_NAME,
          subtitle: '',
          avatar: makePaletteAvatar(config.friends.length),
        },
      ],
    });
  };

  return (
    <aside className="form-panel">
      <div className="form-scroll">
        <PhoneStatusFields
          status={config.status}
          onChange={(patch) => onChange({ status: { ...config.status, ...patch } })}
        />

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('页面信息')}</span>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="wfr-wechat-unread-input">
              <span>{t('底部「微信」标签未读数')}</span>
            </label>
            <InputNumber
              id="wfr-wechat-unread-input"
              prefix={<span className="wfr-field-prefix">{t('未读')}</span>}
              value={config.wechatUnread}
              min={0}
              max={999}
              step={1}
              precision={0}
              style={{ width: '100%' }}
              onChange={(value) => {
                const next =
                  typeof value === 'number' && Number.isFinite(value)
                    ? Math.min(999, Math.max(0, Math.round(value)))
                    : 0;
                onChange({ wechatUnread: next });
              }}
            />
          </div>
          <div className="editor-note">
            {t('显示在底部「微信」图标右上角；填 0 不显示角标，超过 99 显示 99+。')}
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('好友列表')}</span>
            <span className="field-value">{t('共 {{count}} 位', { count: config.friends.length })}</span>
          </div>
          <div className="editor-toolbar">
            <span className="editor-hint">{t('按首字拼音首字母自动归类')}</span>
            <span className="editor-actions">
              <Popconfirm
                title={t('用示例好友替换当前列表？')}
                okText={t('替换')}
                cancelText={t('取消')}
                onConfirm={onFillSample}
                disabled={isSampleFriends(config.friends)}
              >
                <Button type="link" size="small">
                  {t('填入示例')}
                </Button>
              </Popconfirm>
              <Popconfirm
                title={t('清空全部好友？')}
                okText={t('清空')}
                cancelText={t('取消')}
                onConfirm={onClearFriends}
                disabled={config.friends.length === 0}
              >
                <Button type="link" size="small" danger>
                  {t('清空')}
                </Button>
              </Popconfirm>
            </span>
          </div>

          <div className="wfr-friend-list">
            {config.friends.map((friend, index) => (
              <FriendEditor
                key={friend.id}
                index={index}
                friend={friend}
                onChange={(patch) => updateFriend(friend.id, patch)}
                onRemove={() => removeFriend(friend.id)}
              />
            ))}
            {config.friends.length === 0 && (
              <div className="wfr-empty-hint">{t('列表为空，点击下方按钮添加好友。')}</div>
            )}
          </div>

          <Button
            className="wfr-add-friend"
            type="dashed"
            block
            icon={<PlusOutlined />}
            disabled={config.friends.length >= MAX_FRIENDS}
            onClick={addFriend}
          >
            {t('添加好友')}
          </Button>
          <div className="wfr-add-hint">
            {t(
              '好友按名称首字拼音首字母自动归入 A–Z 分组（跳过开头的标点/表情，数字或纯符号归入 #）；名称右侧的字母标签会实时显示分组结果。',
            )}
          </div>
        </section>
      </div>

      <div className="form-footer">
        <ExportSettings
          mode={exportMode}
          format={exportFormat}
          resolution={exportResolution}
          onModeChange={onExportModeChange}
          onFormatChange={onExportFormatChange}
          onResolutionChange={onExportResolutionChange}
        />
        <Button
          type="primary"
          size="large"
          block
          loading={exporting}
          icon={<DownloadOutlined />}
          onClick={onExport}
        >
          {exportFormat === 'gif'
            ? t('导出 GIF')
            : exportMode === 'video'
              ? t('导出视频')
              : t('导出图片')}
        </Button>
        {exportMode === 'video' ? (
          exporting && exportProgress !== null ? (
            <div className="export-progress">
              <Progress
                percent={exportProgress}
                size="small"
                status="active"
                strokeColor="#07c160"
              />
              <span className="export-progress-hint">
                {exportFormat === 'gif'
                  ? t('正在生成 GIF，请保持页面在前台')
                  : t('正在生成视频，请保持页面在前台')}
              </span>
            </div>
          ) : (
            <VideoEstimate
              format={exportFormat}
              resolution={exportResolution}
              scrollRange={scrollRange}
            />
          )
        ) : (
          <ImageEstimate format={exportFormat} resolution={exportResolution} />
        )}
      </div>
    </aside>
  );
}

function FriendEditor({
  index,
  friend,
  onChange,
  onRemove,
}: {
  index: number;
  friend: FriendItem;
  onChange: (patch: Partial<FriendItem>) => void;
  onRemove: () => void;
}) {
  const { t } = useAppLanguage();
  const { message } = AntdApp.useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const group = getFriendGroup(friend.name);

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
      .then((avatar) => onChange({ avatar }))
      .catch(() => message.error(t('读取图片失败，请换一张试试')));
  };

  return (
    <div className="wfr-friend-card">
      <div className="wfr-friend-card-head">
        <FriendAvatarPicker
          friend={friend}
          onSelect={(avatar) => onChange({ avatar })}
          onUpload={() => fileInputRef.current?.click()}
        />
        <Input
          className="wfr-friend-name"
          value={friend.name}
          maxLength={32}
          placeholder={t('好友名称')}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <span
          className={`wfr-group-chip${group === '#' ? ' is-symbol' : ''}`}
          title={t('按首字拼音归入 {{group}} 组', { group })}
          data-group={group}
        >
          {group}
        </span>
        <Button
          type="text"
          size="small"
          danger
          icon={<CloseOutlined />}
          aria-label={t('移除好友 {{name}}', { name: friend.name || String(index + 1) })}
          onClick={onRemove}
        />
      </div>

      <Input
        prefix={<span className="wfr-field-prefix">{t('备注')}</span>}
        value={friend.subtitle}
        maxLength={24}
        placeholder={t('副标题（可选，如：河南）')}
        onChange={(event) => onChange({ subtitle: event.target.value })}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />
    </div>
  );
}
