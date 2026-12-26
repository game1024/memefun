import { useRef, useState, type ChangeEvent } from 'react';
import {
  App as AntdApp,
  Button,
  Input,
  InputNumber,
  Popconfirm,
  Progress,
  Select,
} from 'antd';
import {
  CloseOutlined,
  DownloadOutlined,
  HolderOutlined,
  PlusOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { useAppLanguage } from '@/i18n';
import AvatarPresetPopover from '@/shared/components/AvatarPresetPopover';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import PhoneStatusFields from '@/shared/components/PhoneStatusFields';
import VideoEstimate from '@/shared/components/VideoEstimate';
import { makePaletteAvatar } from '@/shared/lib/avatar';
import { readAvatarFile } from '@/shared/lib/image';
import { createCenteredKeyboardCoordinates } from '@/shared/lib/keyboardSort';
import type { ExportFormat, ExportMode, ExportResolution } from '@/shared/types/export';

import { isPresetAvatar } from '../avatar';
import {
  MAX_COUNT,
  MAX_REPLIES,
  isCommentsEmpty,
  isSampleComments,
  makeNewReply,
} from '../defaults';
import type { BiliComment, BiliConfig, BiliMember } from '../types';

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
  onClearComments: () => void;
  /** Move the dragged reply card to the target reply's position. */
  onReorder: (activeId: string, overId: string) => void;
  exportMode: ExportMode;
  exportFormat: ExportFormat;
  exportResolution: ExportResolution;
  scrollRange: number;
  onExportModeChange: (mode: ExportMode) => void;
  onExportFormatChange: (format: ExportFormat) => void;
  onExportResolutionChange: (resolution: ExportResolution) => void;
}

function memberName(members: BiliMember[], letter: string): string {
  const member = members.find((item) => item.letter === letter);
  return member?.name.trim() || `成员${letter}`;
}

function replyTargetName(replyTo: string, members: BiliMember[]): string {
  const trimmed = replyTo.trim().replace(/^@/, '');
  if (!trimmed) return '';
  if (/^[A-Za-z]$/.test(trimmed)) {
    const member = members.find((item) => item.letter === trimmed.toUpperCase());
    const name = member?.name.trim();
    if (name) return name;
  }
  return trimmed;
}

function replySummary(reply: BiliComment, members: BiliMember[]): string {
  const name = memberName(members, reply.letter);
  const content = reply.content.trim().replace(/\s+/g, ' ');
  return content ? `${name}：${content}` : name;
}

export default function SettingsPanel({
  config,
  onChange,
  onExport,
  exporting,
  exportProgress,
  onFillSample,
  onClearComments,
  onReorder,
  exportMode,
  exportFormat,
  exportResolution,
  scrollRange,
  onExportModeChange,
  onExportFormatChange,
  onExportResolutionChange,
}: SettingsPanelProps) {
  const { t } = useAppLanguage();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const replyIds = config.replies.map((reply) => reply.id);
  const sensors = useSensors(
    // Require a small movement before dragging so clicks on the handle still work normally.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: createCenteredKeyboardCoordinates(replyIds),
    }),
  );
  const replyLabel = (id: UniqueIdentifier) => {
    const reply = config.replies.find((item) => item.id === id);
    return reply ? replySummary(reply, config.members) : t('回复');
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onReorder(String(active.id), String(over.id));
  };

  const accessibility = {
    screenReaderInstructions: {
      draggable: t('按空格键拿起回复卡片，使用上下方向键移动，再次按空格键放下，按 Esc 键取消。'),
    },
    announcements: {
      onDragStart: ({ active }: { active: { id: UniqueIdentifier } }) =>
        t('已拿起「{{name}}」。', { name: replyLabel(active.id) }),
      onDragOver: ({
        active,
        over,
      }: {
        active: { id: UniqueIdentifier };
        over: { id: UniqueIdentifier } | null;
      }) =>
        over
          ? t('「{{active}}」移动到「{{over}}」的位置。', { active: replyLabel(active.id), over: replyLabel(over.id) })
          : undefined,
      onDragEnd: ({
        active,
        over,
      }: {
        active: { id: UniqueIdentifier };
        over: { id: UniqueIdentifier } | null;
      }) =>
        over
          ? t('「{{active}}」已放到「{{over}}」的位置。', { active: replyLabel(active.id), over: replyLabel(over.id) })
          : t('已放下「{{name}}」。', { name: replyLabel(active.id) }),
      onDragCancel: ({ active }: { active: { id: UniqueIdentifier } }) =>
        t('已取消移动「{{name}}」。', { name: replyLabel(active.id) }),
    },
  };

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

    onChange({
      members: [
        ...config.members,
        {
          letter,
          name: `成员${letter}`,
          avatar: makePaletteAvatar(config.members.length),
          level: 3,
          up: false,
          vip: false,
        },
      ],
    });
  };

  const updateRoot = (patch: Partial<BiliComment>) => {
    onChange({ root: { ...config.root, ...patch } });
  };

  const updateReply = (id: string, patch: Partial<BiliComment>) => {
    onChange({
      replies: config.replies.map((reply) =>
        reply.id === id ? { ...reply, ...patch } : reply,
      ),
    });
  };

  const removeReply = (id: string) => {
    onChange({ replies: config.replies.filter((reply) => reply.id !== id) });
  };

  const addReply = () => {
    if (config.replies.length >= MAX_REPLIES) return;
    const reply = makeNewReply(config.members, config.root.letter);
    onChange({ replies: [...config.replies, reply] });
    setExpandedIds((prev) => new Set(prev).add(reply.id));
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleFillSample = () => {
    setExpandedIds(new Set());
    onFillSample();
  };

  const handleClearComments = () => {
    setExpandedIds(new Set());
    onClearComments();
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
            <span className="field-value">{t('{{count}} 人可发言', { count: config.members.length })}</span>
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
            {t('添加成员')}
          </Button>
          <div className="bili-member-hint">
            {t(
              '评论的作者与回复对象从成员中选择。可设置每位成员的等级（LV1–LV6）与「UP」「大会员」标识，开启后昵称显示为粉色并出现对应徽标。',
            )}
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('评论内容')}</span>
            <span className="editor-actions">
              <Popconfirm
                title={t('用示例内容替换当前主评论与全部回复？')}
                okText={t('替换')}
                cancelText={t('取消')}
                onConfirm={handleFillSample}
                disabled={isSampleComments(config.root, config.replies)}
              >
                <Button type="link" size="small">
                  {t('填入示例')}
                </Button>
              </Popconfirm>
              <Popconfirm
                title={t('清空主评论与全部回复？')}
                okText={t('清空')}
                cancelText={t('取消')}
                onConfirm={handleClearComments}
                disabled={isCommentsEmpty(config.root, config.replies)}
              >
                <Button type="link" size="small" danger>
                  {t('清空')}
                </Button>
              </Popconfirm>
            </span>
          </div>

          <div className="bili-comment-card is-root">
            <div className="bili-card-head">
              <span className="bili-card-title">{t('主评论')}</span>
              <span className="bili-card-hint">{t('显示在「评论详情」顶部')}</span>
            </div>
            <CommentFields
              comment={config.root}
              members={config.members}
              onChange={updateRoot}
            />
          </div>

          <div className="bili-form-replies">
            <div className="bili-form-replies-head">
              <span className="bili-form-replies-title">
                {t('相关回复 · {{count}} 条', { count: config.replies.length })}
              </span>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              accessibility={accessibility}
            >
              <SortableContext items={replyIds} strategy={verticalListSortingStrategy}>
                <div className="bili-reply-list">
                  {config.replies.map((reply, index) => (
                    <ReplyEditor
                      key={reply.id}
                      index={index}
                      reply={reply}
                      members={config.members}
                      expanded={expandedIds.has(reply.id)}
                      onToggle={() => toggleExpanded(reply.id)}
                      onChange={(patch) => updateReply(reply.id, patch)}
                      onRemove={() => removeReply(reply.id)}
                    />
                  ))}
                  {config.replies.length === 0 && (
                    <div className="bili-empty-hint">
                      {t('还没有回复，点击下方「添加回复」开始编辑。')}
                    </div>
                  )}
                </div>
              </SortableContext>
            </DndContext>

            <Button
              className="bili-add-reply"
              type="dashed"
              block
              icon={<PlusOutlined />}
              disabled={config.replies.length >= MAX_REPLIES}
              onClick={addReply}
            >
              {t('添加回复')}
            </Button>
            <div className="editor-note">
              {t(
                '主评论显示在详情页顶部，相关回复按卡片顺序显示在「相关回复共 N 条」中。拖动回复卡片左侧手柄可调整顺序（聚焦手柄后按空格 + 上下方向键也可排序），点击卡片展开编辑；在「回复」一栏填写成员字母（如 B）或任意昵称可指定回复对象，留空则直接显示评论。评论内容中可用',
              )}{' '}
              <b>[搜索：关键词]</b> {t('生成蓝色搜索词。')}
            </div>
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('界面文案')}</span>
          </div>
          <div className="field">
            <label className="field-label">{t('顶部标题')}</label>
            <Input
              value={config.title}
              maxLength={12}
              placeholder="评论详情"
              onChange={(event) => onChange({ title: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">{t('回复区底部提示')}</label>
            <Input
              value={config.endText}
              maxLength={40}
              placeholder={t('说明文字')}
              onChange={(event) => onChange({ endText: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">{t('输入框占位文案')}</label>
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
                strokeColor="#ed7098"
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

function authorName(member: BiliMember): string {
  return member.name.trim() || `成员${member.letter}`;
}

function AuthorOption({
  letter,
  name,
  avatar,
}: {
  letter: string;
  name: string;
  avatar?: string;
}) {
  return (
    <span className="bili-author-option">
      {avatar ? (
        <img
          className={`bili-author-option-avatar${isPresetAvatar(avatar) ? ' is-preset' : ''}`}
          src={avatar}
          alt=""
          draggable={false}
        />
      ) : (
        <span className="bili-author-option-avatar is-empty" aria-hidden>
          <UserOutlined />
        </span>
      )}
      <span className="bili-author-option-letter">{letter} ·</span>
      <span className="bili-author-option-name">{name}</span>
    </span>
  );
}

function authorOptions(members: BiliMember[], currentLetter: string) {
  const options = members.map((member) => {
    const name = authorName(member);
    return {
      value: member.letter,
      label: <AuthorOption letter={member.letter} name={name} avatar={member.avatar} />,
      searchText: `${member.letter} ${name}`,
    };
  });
  if (!options.some((option) => option.value === currentLetter)) {
    const name = `成员${currentLetter}`;
    options.push({
      value: currentLetter,
      label: <AuthorOption letter={currentLetter} name={name} />,
      searchText: `${currentLetter} ${name}`,
    });
  }
  return options;
}

function CommentFields({
  comment,
  members,
  onChange,
}: {
  comment: BiliComment;
  members: BiliMember[];
  onChange: (patch: Partial<BiliComment>) => void;
}) {
  const { t } = useAppLanguage();

  return (
    <>
      <div className="bili-card-row-2">
        <Select
          className="bili-author-select"
          size="small"
          value={comment.letter}
          prefix={<span className="bili-field-prefix">{t('bili.memberField', { defaultValue: '成员' })}</span>}
          options={authorOptions(members, comment.letter)}
          showSearch={{
            filterOption: (input, option) =>
              String(option?.searchText ?? '')
                .toLowerCase()
                .includes(input.trim().toLowerCase()),
          }}
          aria-label={t('发布成员')}
          popupMatchSelectWidth={false}
          labelRender={(props) => {
            const letter = String(props.value);
            const member = members.find((item) => item.letter === letter);
            return member ? (
              <AuthorOption
                letter={member.letter}
                name={authorName(member)}
                avatar={member.avatar}
              />
            ) : (
              <AuthorOption letter={letter} name={`成员${letter}`} />
            );
          }}
          onChange={(letter: string) => onChange({ letter })}
        />
        <Input
          size="small"
          prefix={<span className="bili-field-prefix">{t('回复')}</span>}
          value={comment.replyTo}
          maxLength={20}
          placeholder={t('对象（可留空）')}
          aria-label={t('回复对象')}
          onChange={(event) => onChange({ replyTo: event.target.value })}
        />
      </div>
      <div className="bili-mini-field">
        <span className="bili-mini-label">
          {t('评论内容（用 [搜索：关键词] 显示为蓝色搜索词）')}
        </span>
        <Input.TextArea
          className="chat-editor"
          value={comment.content}
          placeholder={t('评论内容…')}
          autoSize={{ minRows: 2, maxRows: 10 }}
          spellCheck={false}
          aria-label={t('评论内容')}
          onChange={(event) => onChange({ content: event.target.value })}
        />
      </div>
      <div className="bili-card-row-2">
        <Input
          size="small"
          prefix={<span className="bili-field-prefix">{t('时间')}</span>}
          value={comment.time}
          maxLength={20}
          placeholder="12月10日"
          onChange={(event) => onChange({ time: event.target.value })}
        />
        <Input
          size="small"
          prefix={<span className="bili-field-prefix">{t('地区')}</span>}
          value={comment.region}
          maxLength={20}
          placeholder="贵州"
          onChange={(event) => onChange({ region: event.target.value })}
        />
      </div>
      <div className="bili-card-row-2">
        <InputNumber
          size="small"
          prefix={<span className="bili-field-prefix">{t('点赞')}</span>}
          value={comment.likes}
          min={0}
          max={MAX_COUNT}
          step={1}
          precision={0}
          style={{ width: '100%' }}
          aria-label={t('点赞数')}
          onChange={(next) => onChange({ likes: clampCount(next) })}
        />
        <InputNumber
          size="small"
          prefix={<span className="bili-field-prefix">{t('点踩')}</span>}
          value={comment.dislikes}
          min={0}
          max={MAX_COUNT}
          step={1}
          precision={0}
          style={{ width: '100%' }}
          aria-label={t('点踩数')}
          onChange={(next) => onChange({ dislikes: clampCount(next) })}
        />
      </div>
    </>
  );
}

function clampCount(value: number | null): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.min(MAX_COUNT, Math.max(0, Math.round(value)));
}

function ReplyEditor({
  index,
  reply,
  members,
  expanded,
  onToggle,
  onChange,
  onRemove,
}: {
  index: number;
  reply: BiliComment;
  members: BiliMember[];
  expanded: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<BiliComment>) => void;
  onRemove: () => void;
}) {
  const { t } = useAppLanguage();
  const summary = replySummary(reply, members);
  const author = memberName(members, reply.letter);
  const target = replyTargetName(reply.replyTo, members);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: reply.id });

  return (
    <div
      ref={setNodeRef}
      className={`bili-reply-card${expanded ? ' is-open' : ''}${isDragging ? ' is-dragging' : ''}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      <div className="bili-reply-card-head">
        <button
          type="button"
          className="bili-drag-handle"
          aria-label={t('拖动排序：回复 {{index}} {{author}}', { index: index + 1, author })}
          title={t('拖动调整顺序（也可聚焦后按空格 + 上下方向键）')}
          {...attributes}
          {...listeners}
        >
          <HolderOutlined />
        </button>
        <button
          type="button"
          className="bili-reply-card-toggle"
          aria-expanded={expanded}
          onClick={onToggle}
        >
          <span className={`bili-chevron${expanded ? ' is-open' : ''}`}>
            <ChevronDownIcon />
          </span>
          <span className="bili-reply-card-index">{t('回复 {{index}}', { index: index + 1 })}</span>
          <span className="bili-reply-card-summary">{summary}</span>
          {target && <span className="bili-mini-tag">{t('回复 {{target}}', { target })}</span>}
        </button>
        <Button
          type="text"
          size="small"
          danger
          icon={<CloseOutlined />}
          aria-label={t('移除回复 {{index}}', { index: index + 1 })}
          onClick={onRemove}
        />
      </div>

      {expanded && (
        <div className="bili-reply-card-body">
          <CommentFields comment={reply} members={members} onChange={onChange} />
        </div>
      )}
    </div>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m3.5 6 4.5 4.5L12.5 6" />
    </svg>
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
    <div className="bili-member">
      <div className="bili-member-row">
        <span className="bili-member-letter">{member.letter}</span>
        <AvatarPresetPopover
          onSelect={(avatar) => onChange({ avatar })}
          onUpload={() => fileInputRef.current?.click()}
        >
          <button type="button" className="bili-member-avatar" title={t('选择或上传头像')}>
            <img
              className={isPresetAvatar(member.avatar) ? 'is-preset' : undefined}
              src={member.avatar}
              alt={member.name || member.letter}
              draggable={false}
            />
            <span className="bili-member-avatar-mask">{t('换')}</span>
          </button>
        </AvatarPresetPopover>
        <Input
          className="bili-member-name"
          value={member.name}
          maxLength={20}
          placeholder={t('昵称')}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <span className="bili-member-trailing">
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
      <div className="bili-member-opts">
        <Select
          className="bili-level-select"
          size="small"
          value={member.level}
          options={LEVEL_OPTIONS}
          aria-label={t('{{name}} 的等级', { name: member.name || member.letter })}
          onChange={(level) => onChange({ level })}
        />
        <button
          type="button"
          className={`bili-flag${member.up ? ' is-active' : ''}`}
          aria-pressed={member.up}
          title={t('UP 主标识')}
          onClick={() => onChange({ up: !member.up })}
        >
          UP
        </button>
        <button
          type="button"
          className={`bili-flag${member.vip ? ' is-active' : ''}`}
          aria-pressed={member.vip}
          title={t('大会员标识')}
          onClick={() => onChange({ vip: !member.vip })}
        >
          {t('大会员')}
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
