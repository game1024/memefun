import { useRef, type ChangeEvent } from 'react';
import { App as AntdApp, Button, Input, InputNumber, Popconfirm, Progress } from 'antd';
import { CloseOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';
import AvatarPresetPopover from '@/shared/components/AvatarPresetPopover';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import PhoneStatusFields from '@/shared/components/PhoneStatusFields';
import VideoEstimate from '@/shared/components/VideoEstimate';
import { makePaletteAvatar } from '@/shared/lib/avatar';
import { readAvatarFile } from '@/shared/lib/image';
import type { ExportFormat, ExportMode, ExportResolution } from '@/shared/types/export';

import { SAMPLE_TEXT } from '../defaults';
import type { GroupChatConfig, GroupMember } from '../types';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface SettingsPanelProps {
  config: GroupChatConfig;
  onChange: (patch: Partial<GroupChatConfig>) => void;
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

  const updateMember = (letter: string, patch: Partial<GroupMember>) => {
    onChange({
      members: config.members.map((member) =>
        member.letter === letter ? { ...member, ...patch } : member,
      ),
    });
  };

  const removeMember = (letter: string) => {
    onChange({ members: config.members.filter((member) => member.letter !== letter) });
  };

  const addMember = () => {
    const letter = LETTERS.find(
      (candidate) => !config.members.some((member) => member.letter === candidate),
    );
    if (!letter) return;

    onChange({
      members: [
        ...config.members,
        {
          letter,
          name: `成员${letter}`,
          avatar: makePaletteAvatar(config.members.length),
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
            <span className="panel-section-title">{t('群聊信息')}</span>
          </div>
          <div className="field-row-2">
            <div className="field">
              <label className="field-label">{t('群名称')}</label>
              <Input
                value={config.groupName}
                maxLength={20}
                placeholder="奇迹一家人"
                onChange={(event) => onChange({ groupName: event.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">{t('群聊人数')}</label>
              <InputNumber
                min={1}
                max={500}
                value={config.memberCount}
                style={{ width: '100%' }}
                onChange={(value) => {
                  if (typeof value === 'number') {
                    onChange({ memberCount: Math.max(1, Math.min(500, Math.round(value))) });
                  }
                }}
              />
            </div>
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('群成员')}</span>
            <span className="field-value">{t('{{count}} 人可发言', { count: config.members.length })}</span>
          </div>

          <div className="member-list">
            {config.members.map((member) => (
              <MemberEditor
                key={member.letter}
                member={member}
                isSelf={member.letter === 'A'}
                onChange={(patch) => updateMember(member.letter, patch)}
                onRemove={() => removeMember(member.letter)}
              />
            ))}
          </div>

          <Button
            className="member-add"
            type="dashed"
            block
            icon={<PlusOutlined />}
            disabled={config.members.length >= LETTERS.length}
            onClick={addMember}
          >
            {t('添加成员')}
          </Button>
          <div className="member-hint">
            {t(
              'A 代表我（右侧绿色气泡），其余成员会显示昵称和头像；对话里用 A、B、C… 对应成员。',
            )}
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('对话内容')}</span>
          </div>
          <div className="editor-toolbar">
            <span className="editor-hint">{t('A ＝ 我 · B/C/D… ＝ 群成员')}</span>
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
            placeholder={'A说：今天的练习赛，大家辛苦了\n时间：9月3日 19:27\n撤回：绿间撤回了一条消息\nB说：[转账：500]'}
            autoSize={{ minRows: 10, maxRows: 18 }}
            spellCheck={false}
          />
          <div className="editor-note">
            {t('每行一条：')}
            <b>A说：</b> / <b>B说：</b> / <b>时间：</b> / <b>撤回：</b> /{' '}
            <b>[红包：标题]</b> / <b>[转账：金额]</b> /{' '}
            <b>[转账：金额：未接收]</b>
            {t('，中英文冒号均可。')}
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

function MemberEditor({
  member,
  isSelf,
  onChange,
  onRemove,
}: {
  member: GroupMember;
  isSelf: boolean;
  onChange: (patch: Partial<GroupMember>) => void;
  onRemove: () => void;
}) {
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
      .then((avatar) => onChange({ avatar }))
      .catch(() => message.error(t('读取图片失败，请换一张试试')));
  };

  return (
    <div className="member-row">
      <span className="member-letter">{member.letter}</span>
      <AvatarPresetPopover
        onSelect={(avatar) => onChange({ avatar })}
        onUpload={() => fileInputRef.current?.click()}
      >
        <button type="button" className="member-avatar" title={t('选择或上传头像')}>
          <img src={member.avatar} alt={member.name || member.letter} draggable={false} />
          <span className="member-avatar-mask">{t('换')}</span>
        </button>
      </AvatarPresetPopover>
      <Input
        className="member-name"
        value={member.name}
        maxLength={12}
        placeholder={t('昵称')}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      <span className="member-trailing">
        {isSelf ? (
          <span className="member-self">{t('我')}</span>
        ) : (
          <Button
            type="text"
            size="small"
            danger
            icon={<CloseOutlined />}
            aria-label={t('移除成员 {{letter}}', { letter: member.letter })}
            onClick={onRemove}
          />
        )}
      </span>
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
