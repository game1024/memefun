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
import type { ChatConfig } from '../types';

interface SettingsPanelProps {
  config: ChatConfig;
  onChange: (patch: Partial<ChatConfig>) => void;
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
              maxLength={20}
              allowClear
              placeholder={t('对方昵称（显示在聊天顶栏）')}
              onChange={(event) => onChange({ otherName: event.target.value })}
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
            <span className="editor-hint">{t('A ＝ 我 · B ＝ 对方')}</span>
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
            placeholder={'A说：火神君，你迟到了\n时间：9月3日 19:27\nB说：[转账：520]'}
            autoSize={{ minRows: 10, maxRows: 18 }}
            spellCheck={false}
          />
          <div className="editor-note">
            {t('每行一条：')}
            <b>A说：</b> / <b>B说：</b> / <b>时间：</b> / <b>撤回：</b> /{' '}
            <b>[红包：标题]</b> / <b>[转账：金额]</b> /{' '}
            <b>[转账：金额：未接收]</b>
            {t('，中英文冒号均可。对话过长时可在预览中上下滑动，导出的是当前可见屏幕。')}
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
