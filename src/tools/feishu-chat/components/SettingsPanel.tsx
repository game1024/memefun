import { Button, Input, Popconfirm, Progress } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';
import AvatarRow from '@/shared/components/AvatarRow';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import PhoneStatusFields from '@/shared/components/PhoneStatusFields';
import VideoEstimate from '@/shared/components/VideoEstimate';
import type { ExportFormat, ExportMode, ExportResolution } from '@/shared/types/export';

import { SAMPLE_TEXT } from '../defaults';
import type { FeishuChatConfig } from '../types';

interface SettingsPanelProps {
  config: FeishuChatConfig;
  onChange: (patch: Partial<FeishuChatConfig>) => void;
  onExport: () => void;
  exporting: boolean;
  exportProgress: number | null;
  onFillSample: () => void;
  onClearText: () => void;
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
  onClearText,
  exportMode,
  exportFormat,
  exportResolution,
  scrollRange,
  onExportModeChange,
  onExportFormatChange,
  onExportResolutionChange,
}: SettingsPanelProps) {
  const { t } = useAppLanguage();

  return (
    <aside className="form-panel">
      <div className="form-scroll">
        <PhoneStatusFields
          status={config.status}
          onChange={(patch) => onChange({ status: { ...config.status, ...patch } })}
        />

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('人物设置')}</span>
          </div>
          <div className="field">
            <label className="field-label">{t('对方昵称')}</label>
            <Input
              value={config.otherName}
              maxLength={24}
              allowClear
              placeholder={t('对方昵称（显示在聊天顶栏）')}
              onChange={(event) => onChange({ otherName: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">{t('个性签名')}</label>
            <Input
              value={config.signature}
              maxLength={60}
              allowClear
              placeholder={t('显示在昵称下方，可填写网址')}
              onChange={(event) => onChange({ signature: event.target.value })}
            />
          </div>
          <div className="avatar-rows">
            <AvatarRow
              label={t('对方头像')}
              value={config.otherAvatar}
              onChange={(avatar) => onChange({ otherAvatar: avatar })}
            />
            <AvatarRow
              label={t('我的头像')}
              value={config.myAvatar}
              onChange={(avatar) => onChange({ myAvatar: avatar })}
            />
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('对话内容')}</span>
          </div>
          <div className="editor-toolbar">
            <span className="editor-hint">{t('A ＝ 我（蓝色）· B ＝ 对方（灰色）')}</span>
            <span className="editor-actions">
              <Popconfirm
                title={t('用示例对话替换当前内容？')}
                okText={t('替换')}
                cancelText={t('取消')}
                onConfirm={onFillSample}
                disabled={config.text === SAMPLE_TEXT}
              >
                <Button type="link" size="small">
                  {t('填入示例')}
                </Button>
              </Popconfirm>
              <Popconfirm
                title={t('清空全部对话？')}
                okText={t('清空')}
                cancelText={t('取消')}
                onConfirm={onClearText}
                disabled={!config.text}
              >
                <Button type="link" size="small" danger>
                  {t('清空')}
                </Button>
              </Popconfirm>
            </span>
          </div>
          <Input.TextArea
            className="chat-editor"
            value={config.text}
            onChange={(event) => onChange({ text: event.target.value })}
            placeholder={
              '日期：11月27日\n时间：11月27日 14:15\nA说：火神君，周末加练吗\nB说：能进吗\n表情回复：OK'
            }
            autoSize={{ minRows: 10, maxRows: 18 }}
            spellCheck={false}
          />
          <div className="editor-note">
            {t('每行一条：')}
            <b>A说：</b> / <b>B说：</b> / <b>日期：</b> {t('（带横线分隔）')} /{' '}
            <b>时间：</b> / <b>撤回：</b> / <b>表情回复：OK</b>{' '}
            {t(
              '（给上一条气泡添加底部表情回复，可用 OK、赞、THUMBSUP 等飞书表情 key 或中文名）。同一人连续发言会自动合并气泡圆角，仅第一条显示头像。',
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
                strokeColor="#3370ff"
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
