import { useRef, useState, type ChangeEvent } from 'react';
import { App as AntdApp, Button, Input, Popconfirm, Progress } from 'antd';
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
import { readMomentImage } from '../image';
import type { MomentImage, MomentMember, MomentsConfig } from '../types';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface SettingsPanelProps {
  config: MomentsConfig;
  onChange: (patch: Partial<MomentsConfig>) => void;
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

  const updateMember = (letter: string, patch: Partial<MomentMember>) => {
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
            <span className="panel-section-title">{t('成员')}</span>
            <span className="field-value">{t('{{count}} 人可发布', { count: config.members.length })}</span>
          </div>
          <div className="member-list">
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
              '语法里用 A、B、C… 对应成员；每个 X内容： 会开始一条新动态，后续同字母的图片、时间、点赞和评论归入最近一条。',
            )}
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('朋友圈图片')}</span>
          </div>
          <MomentImageUploader
            images={config.images}
            onChange={(images) => onChange({ images })}
          />
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('朋友圈内容')}</span>
          </div>
          <div className="editor-toolbar">
            <span className="editor-hint">{t('A/B/C… ＝ 成员')}</span>
            <span className="editor-actions">
              <Popconfirm
                title={t('用示例内容替换当前内容？')}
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
                title={t('清空全部内容？')}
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
              'A内容：今天天气真好，适合出去野炊。\nA图片：[1][2][3]\nA时间：11分钟前\nA点赞：[孙悟空][猪八戒]\nA评论：[孙悟空]带我一个！'
            }
            autoSize={{ minRows: 10, maxRows: 18 }}
            spellCheck={false}
          />
          <div className="editor-note">
            {t('每行一条：')}
            <b>A内容：</b> / <b>A图片：[1][2]</b> / <b>A时间：</b> /{' '}
            <b>A点赞：[昵称][昵称]</b> / <b>A评论：[昵称]内容</b> /{' '}
            <b>A评论：[昵称] 回复 [昵称]内容</b>
            {t('，A/B/C… 对应成员，中英文冒号均可。')}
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
  onChange,
  onRemove,
}: {
  member: MomentMember;
  onChange: (patch: Partial<MomentMember>) => void;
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

function MomentImageUploader({
  images,
  onChange,
}: {
  images: MomentImage[];
  onChange: (images: MomentImage[]) => void;
}) {
  const { t } = useAppLanguage();
  const { message } = AntdApp.useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    const remaining = 9 - images.length;
    if (remaining <= 0) {
      message.warning(t('最多上传 9 张图片'));
      return;
    }

    setProcessing(true);
    const additions: MomentImage[] = [];

    for (const file of files.slice(0, remaining)) {
      if (!file.type.startsWith('image/')) {
        message.error(t('请选择图片文件'));
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        message.error(t('{{name}} 超过 10MB', { name: file.name }));
        continue;
      }
      try {
        additions.push(await readMomentImage(file));
      } catch {
        message.error(t('读取图片失败，请换一张试试'));
      }
    }

    if (additions.length > 0) {
      onChange([...images, ...additions]);
    }
    if (files.length > remaining) {
      message.warning(t('最多上传 9 张图片'));
    }
    setProcessing(false);
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div className="field">
      <label className="field-label">
        <span>{t('图片列表')}</span>
        <span className="field-value">{images.length} / 9</span>
      </label>
      <div className="moment-image-uploader">
        {images.map((image, index) => (
          <div className="moment-image-tile" key={index}>
            <img src={image.src} alt="" draggable={false} />
            <span className="moment-image-index">{index + 1}</span>
            <button
              type="button"
              className="moment-image-remove"
              aria-label={t('移除第 {{index}} 张图片', { index: index + 1 })}
              onClick={() => removeImage(index)}
            >
              <CloseOutlined />
            </button>
          </div>
        ))}

        {images.length < 9 && (
          <button
            type="button"
            className="moment-image-add"
            disabled={processing}
            onClick={() => inputRef.current?.click()}
          >
            <PlusOutlined />
            <span>{processing ? t('处理中') : t('添加')}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />
      <div className="moment-image-hint">
        {t(
          '语法中用 [1]…[9] 引用对应图片；删除后序号会重新排列。单张图片保留原比例，2–9 张显示为 1:1 方图。',
        )}
      </div>
    </div>
  );
}
