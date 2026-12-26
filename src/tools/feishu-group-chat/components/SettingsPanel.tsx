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

import { isPresetAvatar } from '../avatar';
import { SAMPLE_TEXT } from '../defaults';
import type { FeishuGroupConfig, FeishuGroupMember } from '../types';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface SettingsPanelProps {
  config: FeishuGroupConfig;
  onChange: (patch: Partial<FeishuGroupConfig>) => void;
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

  const updateMember = (letter: string, patch: Partial<FeishuGroupMember>) => {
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
          signature: '',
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
          <div className="field">
            <label className="field-label">{t('群名称')}</label>
            <Input
              value={config.groupName}
              maxLength={40}
              allowClear
              placeholder="奇迹的世代"
              onChange={(event) => onChange({ groupName: event.target.value })}
            />
          </div>
          <div className="field-row-2">
            <div className="field">
              <label className="field-label">{t('群成员数')}</label>
              <InputNumber
                min={1}
                max={500}
                value={config.memberCount}
                style={{ width: '100%' }}
                onChange={(value) => {
                  if (typeof value === 'number') {
                    onChange({
                      memberCount: Math.max(1, Math.min(500, Math.round(value))),
                    });
                  }
                }}
              />
            </div>
            <div className="field">
              <label className="field-label">{t('机器人数')}</label>
              <InputNumber
                min={0}
                max={50}
                value={config.robotCount}
                style={{ width: '100%' }}
                onChange={(value) => {
                  if (typeof value === 'number') {
                    onChange({
                      robotCount: Math.max(0, Math.min(50, Math.round(value))),
                    });
                  }
                }}
              />
            </div>
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('群置顶消息')}</span>
          </div>
          <div className="field">
            <label className="field-label">{t('置顶内容')}</label>
            <Input
              value={config.pinnedText}
              maxLength={60}
              allowClear
              placeholder={t('留空则不显示置顶栏')}
              onChange={(event) => onChange({ pinnedText: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">{t('置顶人')}</label>
            <Input
              value={config.pinnedBy}
              maxLength={24}
              allowClear
              placeholder={t('成员字母或昵称，如 D / 绿间')}
              onChange={(event) => onChange({ pinnedBy: event.target.value })}
            />
          </div>
          <div className="editor-note">
            {t(
              '置顶栏显示在标签栏下方，包含橙色置顶图标、置顶内容与「由 X 置顶」；置顶内容清空后整条置顶消息隐藏。',
            )}
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('群成员')}</span>
            <span className="field-value">{t('{{count}} 人可发言', { count: config.members.length })}</span>
          </div>
          <div className="fg-member-list">
            {config.members.map((member) => (
              <MemberEditor
                key={member.letter}
                member={member}
                onChange={(patch) => updateMember(member.letter, patch)}
                onRemove={
                  member.letter === 'A' ? undefined : () => removeMember(member.letter)
                }
              />
            ))}
          </div>
          <Button
            className="fg-member-add"
            type="dashed"
            block
            icon={<PlusOutlined />}
            disabled={config.members.length >= LETTERS.length}
            onClick={addMember}
          >
            {t('添加成员')}
          </Button>
          <div className="fg-member-hint">
            {t(
              '语法里用 A、B、C… 对应成员；A 为我（蓝色气泡，显示已读勾选）。每位成员可设置昵称、头像与签名，签名显示在昵称后（网址与手机号自动显示为蓝色）。',
            )}
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('对话内容')}</span>
          </div>
          <div className="editor-toolbar">
            <span className="editor-hint">{t('A ＝ 我 · B–Z ＝ 其他群成员')}</span>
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
              '日期：今天\n时间：15:29\nA说：@B 周末的练习赛可以开始报名了吗\n加急：B\n回复数：2\n已读：7\nB说：[引用：A：@B 周末的练习赛可以开始报名了吗] @A 可以'
            }
            autoSize={{ minRows: 10, maxRows: 18 }}
            spellCheck={false}
          />
          <div className="editor-note">
            {t('每行一条：')}
            <b>A说：</b> / <b>加急：B</b>{' '}
            {t('（给上一条气泡加红色闪电加急角标与加急提示）')} / <b>回复数：1</b> /{' '}
            <b>已读：7</b> {t('或')} <b>已读：7/10</b>{' '}
            {t(
              '（我发出的消息：达到总人数显示绿色对勾，部分已读显示圆形进度条，不写默认全部已读；分母省略时取群成员数）',
            )}{' '}
            / <b>表情回复：OK</b> {t('（或')} <b>C表情回复：赞</b>
            {t('、')}
            <b>表情回复[D]：DONE</b>
            {t('；不写回复人时默认由另一位成员回复）')} / <b>邀请：B 新成员</b> /{' '}
            <b>日期：</b> / <b>时间：</b> / <b>撤回：</b>
            {t('。消息里可直接写')} <b>@A</b>
            {t('、')}
            <b>@昵称</b>
            {t('、')}
            <b>@所有人</b>
            {t('（@ 我 显示为蓝底胶囊，@ 其他人显示为蓝色文字）；气泡开头可写')}{' '}
            <b>[引用：A：原消息]</b> {t('生成引用回复块。')}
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

function MemberEditor({
  member,
  onChange,
  onRemove,
}: {
  member: FeishuGroupMember;
  onChange: (patch: Partial<FeishuGroupMember>) => void;
  onRemove?: () => void;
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
    <div className="fg-member">
      <div className="fg-member-row">
        <span className="fg-member-letter">{member.letter}</span>
        <AvatarPresetPopover
          onSelect={(avatar) => onChange({ avatar })}
          onUpload={() => fileInputRef.current?.click()}
        >
          <button type="button" className="fg-member-avatar" title={t('选择或上传头像')}>
            <img
              className={isPresetAvatar(member.avatar) ? 'is-preset' : undefined}
              src={member.avatar}
              alt={member.name || member.letter}
              draggable={false}
            />
            <span className="fg-member-avatar-mask">{t('换')}</span>
          </button>
        </AvatarPresetPopover>
        <Input
          className="fg-member-name"
          value={member.name}
          maxLength={24}
          placeholder={t('昵称')}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <span className="fg-member-trailing">
          {onRemove ? (
            <Button
              type="text"
              size="small"
              danger
              icon={<CloseOutlined />}
              aria-label={t('移除成员 {{letter}}', { letter: member.letter })}
              onClick={onRemove}
            />
          ) : null}
        </span>
      </div>
      <Input
        className="fg-member-signature"
        value={member.signature}
        maxLength={60}
        allowClear
        placeholder={t('个性签名（可选，显示在昵称后）')}
        onChange={(event) => onChange({ signature: event.target.value })}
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
