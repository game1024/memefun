import { useRef, type ChangeEvent } from 'react';
import { App as AntdApp, Button, Input, Popconfirm, Progress, Select } from 'antd';
import { CloseOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons';

import AvatarPresetPopover from '@/shared/components/AvatarPresetPopover';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import PhoneStatusFields from '@/shared/components/PhoneStatusFields';
import VideoEstimate from '@/shared/components/VideoEstimate';
import { makePaletteAvatar } from '@/shared/lib/avatar';
import { AVATAR_PRESETS } from '@/shared/lib/avatarPresets';
import { readAvatarFile } from '@/shared/lib/image';
import type { ExportFormat, ExportMode, ExportResolution } from '@/shared/types/export';

import { isPresetAvatar } from '../avatar';
import { SAMPLE_TEXT } from '../defaults';
import type { BiliConfig, BiliMember } from '../types';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const LEVEL_OPTIONS = [1, 2, 3, 4, 5, 6].map((level) => ({
  value: level,
  label: `LV${level}`,
}));

interface SettingsPanelProps {
  config: BiliConfig;
  onChange: (patch: Partial<BiliConfig>) => void;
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
  const updateMember = (letter: string, patch: Partial<BiliMember>) => {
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

    const usedAvatars = new Set(config.members.map((member) => member.avatar));
    const nextPreset = AVATAR_PRESETS.find((preset) => !usedAvatars.has(preset.src));

    onChange({
      members: [
        ...config.members,
        {
          letter,
          name: `成员${letter}`,
          avatar: nextPreset?.src ?? makePaletteAvatar(config.members.length),
          level: 3,
          up: false,
          vip: false,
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
            <span className="panel-section-title">成员</span>
            <span className="field-value">{config.members.length} 人可发言</span>
          </div>
          <div className="bili-member-list">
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
            className="bili-member-add"
            type="dashed"
            block
            icon={<PlusOutlined />}
            disabled={config.members.length >= LETTERS.length}
            onClick={addMember}
          >
            添加成员
          </Button>
          <div className="bili-member-hint">
            语法里用 A、B、C… 对应成员。可设置每位成员的等级（LV1–LV6）与「UP」「大会员」标识，开启后昵称显示为粉色并出现对应徽标。
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">评论内容</span>
          </div>
          <div className="editor-toolbar">
            <span className="editor-hint">A评论 ＝ 主评论 · B回复 ＝ 回复</span>
            <span className="editor-actions">
              <Popconfirm
                title="用示例内容替换当前内容？"
                okText="替换"
                cancelText="取消"
                onConfirm={onFillSample}
                disabled={config.text === SAMPLE_TEXT}
              >
                <Button type="link" size="small">
                  填入示例
                </Button>
              </Popconfirm>
              <Popconfirm
                title="清空全部评论？"
                okText="清空"
                cancelText="取消"
                onConfirm={onClearText}
                disabled={!config.text}
              >
                <Button type="link" size="small" danger>
                  清空
                </Button>
              </Popconfirm>
            </span>
          </div>
          <Input.TextArea
            className="chat-editor"
            value={config.text}
            onChange={(event) => onChange({ text: event.target.value })}
            placeholder={
              'A评论：我才不是呢，我爸做菜的手艺我一点儿没传承。😂\nA时间：12月10日\nA地区：贵州\nA点赞：4\nB回复：没事，你会吃就是传承人🐶\nB时间：12月10日\nB地区：广东\nB点赞：1'
            }
            autoSize={{ minRows: 10, maxRows: 18 }}
            spellCheck={false}
          />
          <div className="editor-note">
            每条评论以 <b>A评论：</b> 或 <b>B回复：</b> 开头（A/B/C… 对应成员，回复可在后面加{' '}
            <b>[昵称]</b> 指定回复对象，如 <b>C回复[黑子]：</b>）；随后跟 <b>时间：</b> /{' '}
            <b>地区：</b> / <b>点赞：</b> / <b>点踩：</b>。评论内容中可用 <b>[搜索：关键词]</b>{' '}
            生成蓝色搜索词，中英文冒号均可。
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">界面文案</span>
          </div>
          <div className="field">
            <label className="field-label">顶部标题</label>
            <Input
              value={config.title}
              maxLength={12}
              placeholder="评论详情"
              onChange={(event) => onChange({ title: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">回复区底部提示</label>
            <Input
              value={config.endText}
              maxLength={40}
              placeholder="说明文字"
              onChange={(event) => onChange({ endText: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">输入框占位文案</label>
            <Input
              value={config.inputPlaceholder}
              maxLength={40}
              placeholder="不发没关系，请继续友善哦~"
              onChange={(event) => onChange({ inputPlaceholder: event.target.value })}
            />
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
            ? '导出 GIF'
            : exportMode === 'video'
              ? '导出视频'
              : '导出图片'}
        </Button>
        {exportMode === 'video' ? (
          exporting && exportProgress !== null ? (
            <div className="export-progress">
              <Progress
                percent={exportProgress}
                size="small"
                status="active"
                strokeColor="#ed7098"
              />
              <span className="export-progress-hint">
                {exportFormat === 'gif'
                  ? '正在生成 GIF，请保持页面在前台'
                  : '正在生成视频，请保持页面在前台'}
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
  member: BiliMember;
  onChange: (patch: Partial<BiliMember>) => void;
  onRemove?: () => void;
}) {
  const { message } = AntdApp.useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      message.error('请选择图片文件');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      message.error('图片不能超过 10MB');
      return;
    }

    readAvatarFile(file)
      .then((avatar) => onChange({ avatar }))
      .catch(() => message.error('读取图片失败，请换一张试试'));
  };

  return (
    <div className="bili-member">
      <div className="bili-member-row">
        <span className="bili-member-letter">{member.letter}</span>
        <AvatarPresetPopover
          onSelect={(avatar) => onChange({ avatar })}
          onUpload={() => fileInputRef.current?.click()}
        >
          <button type="button" className="bili-member-avatar" title="选择或上传头像">
            <img
              className={isPresetAvatar(member.avatar) ? 'is-preset' : undefined}
              src={member.avatar}
              alt={member.name || member.letter}
              draggable={false}
            />
            <span className="bili-member-avatar-mask">换</span>
          </button>
        </AvatarPresetPopover>
        <Input
          className="bili-member-name"
          value={member.name}
          maxLength={20}
          placeholder="昵称"
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <span className="bili-member-trailing">
          {onRemove ? (
            <Button
              type="text"
              size="small"
              danger
              icon={<CloseOutlined />}
              aria-label={`移除成员 ${member.letter}`}
              onClick={onRemove}
            />
          ) : null}
        </span>
      </div>
      <div className="bili-member-opts">
        <Select
          className="bili-level-select"
          size="small"
          value={member.level}
          options={LEVEL_OPTIONS}
          aria-label={`${member.name || member.letter} 的等级`}
          onChange={(level) => onChange({ level })}
        />
        <button
          type="button"
          className={`bili-flag${member.up ? ' is-active' : ''}`}
          aria-pressed={member.up}
          title="UP 主标识"
          onClick={() => onChange({ up: !member.up })}
        >
          UP
        </button>
        <button
          type="button"
          className={`bili-flag${member.vip ? ' is-active' : ''}`}
          aria-pressed={member.vip}
          title="大会员标识"
          onClick={() => onChange({ vip: !member.vip })}
        >
          大会员
        </button>
      </div>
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
