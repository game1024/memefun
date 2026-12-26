import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { App as AntdApp, Button, Input, Popconfirm, Progress, Select } from 'antd';
import {
  CloseOutlined,
  DownloadOutlined,
  HolderOutlined,
  PlusOutlined,
  UploadOutlined,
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

import { useAppLanguage, tr } from '@/i18n';
import AvatarPresetPopover from '@/shared/components/AvatarPresetPopover';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import PhoneStatusFields from '@/shared/components/PhoneStatusFields';
import VideoEstimate from '@/shared/components/VideoEstimate';
import { readAvatarFile } from '@/shared/lib/image';
import { createCenteredKeyboardCoordinates } from '@/shared/lib/keyboardSort';
import type { ExportFormat, ExportMode, ExportResolution } from '@/shared/types/export';

import { isPresetAvatar } from '../avatar';
import {
  MAX_MEDIA,
  MAX_REPLIES,
  MAX_USERS,
  isSampleReplies,
  makeNewReply,
  makeNewUser,
} from '../defaults';
import { readMediaFile } from '../media';
import { formatHandle } from '../parser';
import type {
  XCounts,
  XMainPost,
  XMediaItem,
  XPostConfig,
  XQuote,
  XReply,
  XUser,
  XVerified,
} from '../types';
import {
  BookmarkIcon,
  ChevronDownIcon,
  LikeIcon,
  ReplyIcon,
  RepostIcon,
  VerifiedBadge,
} from './XIcons';

interface SettingsPanelProps {
  config: XPostConfig;
  onChange: (patch: Partial<XPostConfig>) => void;
  onExport: () => void;
  exporting: boolean;
  exportProgress: number | null;
  onExportModeChange: (mode: ExportMode) => void;
  onExportFormatChange: (format: ExportFormat) => void;
  onExportResolutionChange: (resolution: ExportResolution) => void;
  onFillSample: () => void;
  onClearReplies: () => void;
  /** Move the dragged reply card to the target reply's position. */
  onReorder: (activeId: string, overId: string) => void;
  exportMode: ExportMode;
  exportFormat: ExportFormat;
  exportResolution: ExportResolution;
  scrollRange: number;
}

function findUser(users: XUser[], userId: string): XUser | undefined {
  return users.find((user) => user.id === userId);
}

function userDisplayName(users: XUser[], userId: string): string {
  const user = findUser(users, userId);
  return user?.name.trim() || tr('匿名用户');
}

function userSelectOptions(users: XUser[], currentId: string) {
  const options = users.map((user) => {
    const name = user.name.trim() || tr('匿名用户');
    const handle = formatHandle(user.handle) || tr('无账号');
    return {
      value: user.id,
      label: (
        <span className="x-user-option">
          <img className="x-user-option-avatar" src={user.avatar} alt="" draggable={false} />
          <span className="x-user-option-name">{name}</span>
          <span className="x-user-option-handle">{handle}</span>
        </span>
      ),
      searchText: `${name} ${handle}`,
    };
  });
  if (!options.some((option) => option.value === currentId)) {
    options.push({
      value: currentId,
      label: (
        <span className="x-user-option">
          <span className="x-user-option-avatar is-empty" aria-hidden>
            <UserOutlined />
          </span>
          <span className="x-user-option-name">{tr('已移除用户')}</span>
        </span>
      ),
      searchText: tr('已移除用户'),
    });
  }
  return options;
}

function SelectedUserLabel({ user }: { user: XUser | undefined }) {
  if (!user) {
    return (
      <span className="x-user-option is-selected">
        <span className="x-user-option-avatar is-empty" aria-hidden>
          <UserOutlined />
        </span>
        <span className="x-user-option-name">{tr('已移除用户')}</span>
      </span>
    );
  }
  return (
    <span className="x-user-option is-selected">
      <img className="x-user-option-avatar" src={user.avatar} alt="" draggable={false} />
      <span className="x-user-option-name">{user.name.trim() || tr('匿名用户')}</span>
    </span>
  );
}

export default function SettingsPanel({
  config,
  onChange,
  onExport,
  exporting,
  exportProgress,
  onExportModeChange,
  onExportFormatChange,
  onExportResolutionChange,
  onFillSample,
  onClearReplies,
  onReorder,
  exportMode,
  exportFormat,
  exportResolution,
  scrollRange,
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
    return reply ? userDisplayName(config.users, reply.userId) : t('回复');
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

  const updateUser = (id: string, patch: Partial<XUser>) => {
    onChange({
      users: config.users.map((user) => (user.id === id ? { ...user, ...patch } : user)),
    });
  };

  const removeUser = (id: string) => {
    if (config.users.length <= 1) return;
    onChange({ users: config.users.filter((user) => user.id !== id) });
  };

  const addUser = () => {
    if (config.users.length >= MAX_USERS) return;
    onChange({ users: [...config.users, makeNewUser(config.users)] });
  };

  const updateMain = (patch: Partial<XMainPost>) => {
    onChange({ main: { ...config.main, ...patch } });
  };

  const updateMainCounts = (patch: Partial<XCounts>) => {
    updateMain({ counts: { ...config.main.counts, ...patch } });
  };

  const updateReply = (id: string, patch: Partial<XReply>) => {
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
    const reply = makeNewReply(config.users, config.main.userId);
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

  const handleClearReplies = () => {
    setExpandedIds(new Set());
    onClearReplies();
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
            <span className="panel-section-title">{t('用户')}</span>
            <span className="field-value">{t('{{count}} 位可发言', { count: config.users.length })}</span>
          </div>
          <div className="x-user-list">
            {config.users.map((user) => (
              <UserEditor
                key={user.id}
                user={user}
                onChange={(patch) => updateUser(user.id, patch)}
                onRemove={
                  config.users.length > 1 ? () => removeUser(user.id) : undefined
                }
              />
            ))}
          </div>
          <Button
            className="x-add-user"
            type="dashed"
            block
            icon={<PlusOutlined />}
            disabled={config.users.length >= MAX_USERS}
            onClick={addUser}
          >
            {t('添加用户')}
          </Button>
          <div className="x-user-hint">
            {t(
              '主帖、回复与引用帖子通过「用户」下拉选择作者；修改昵称、@账号、头像或蓝标 / 金标认证会同步到该用户的全部内容。',
            )}
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('主帖')}</span>
          </div>
          <div className="x-edit-card">
            <UserSelect
              value={config.main.userId}
              users={config.users}
              ariaLabel={t('主帖作者')}
              onChange={(userId) => updateMain({ userId })}
            />
            <div className="x-card-row-wrap">
              <ToggleChip
                active={config.main.pinned}
                onClick={() => updateMain({ pinned: !config.main.pinned })}
              >
                {t('置顶 Pinned')}
              </ToggleChip>
              <ToggleChip
                active={config.main.aiLabel}
                onClick={() => updateMain({ aiLabel: !config.main.aiLabel })}
              >
                Made with AI
              </ToggleChip>
            </div>
            <div className="x-mini-field">
              <span className="x-mini-label">
                {t('帖子正文（保留换行与空行；@提及、#话题、链接自动显示为蓝色）')}
              </span>
              <Input.TextArea
                className="chat-editor"
                value={config.main.text}
                placeholder={t('帖子正文…')}
                autoSize={{ minRows: 5, maxRows: 16 }}
                spellCheck={false}
                onChange={(event) => updateMain({ text: event.target.value })}
              />
            </div>
            <MediaEditor
              media={config.main.media}
              onChange={(media) => updateMain({ media })}
            />
            <div className="x-card-row-2">
              <Input
                size="small"
                prefix={<span className="x-field-prefix">{t('时间')}</span>}
                value={config.main.timeText}
                maxLength={40}
                placeholder="2:00 PM · Nov 25, 2026"
                onChange={(event) => updateMain({ timeText: event.target.value })}
              />
              <Input
                size="small"
                prefix={<span className="x-field-prefix">{t('浏览')}</span>}
                value={config.main.views}
                maxLength={16}
                placeholder="128.6K"
                onChange={(event) => updateMain({ views: event.target.value })}
              />
            </div>
            <CountsEditor counts={config.main.counts} onChange={updateMainCounts} />
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('x.replies', { defaultValue: '回复' })}</span>
            <span className="editor-actions">
              <Popconfirm
                title={t('用示例回复替换当前全部回复？')}
                okText={t('替换')}
                cancelText={t('取消')}
                onConfirm={handleFillSample}
                disabled={isSampleReplies(config.replies)}
              >
                <Button type="link" size="small">
                  {t('填入示例')}
                </Button>
              </Popconfirm>
              <Popconfirm
                title={t('清空全部回复？')}
                okText={t('清空')}
                cancelText={t('取消')}
                onConfirm={handleClearReplies}
                disabled={config.replies.length === 0}
              >
                <Button type="link" size="small" danger>
                  {t('清空')}
                </Button>
              </Popconfirm>
            </span>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            accessibility={accessibility}
          >
            <SortableContext items={replyIds} strategy={verticalListSortingStrategy}>
              <div className="x-reply-list">
                {config.replies.map((reply, index) => (
                  <ReplyEditor
                    key={reply.id}
                    index={index}
                    reply={reply}
                    users={config.users}
                    expanded={expandedIds.has(reply.id)}
                    onToggle={() => toggleExpanded(reply.id)}
                    onChange={(patch) => updateReply(reply.id, patch)}
                    onRemove={() => removeReply(reply.id)}
                  />
                ))}
                {config.replies.length === 0 && (
                  <div className="x-empty-hint">{t('还没有回复，点击下方「添加回复」开始编辑。')}</div>
                )}
              </div>
            </SortableContext>
          </DndContext>

          <Button
            className="x-add-reply"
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
              '拖动回复卡片左侧手柄可调整顺序（聚焦手柄后按空格 + 上下方向键也可排序），预览实时同步，Ctrl + Z 可撤销；点击卡片可展开编辑。回复作者与引用帖子作者都从上方「用户」下拉选择，新增回复默认使用主帖作者。「线程线」开启后头像下方会显示连接线连到下一条回复，关闭则与下一条之间显示分割线。「广告」填写域名后显示为 Ad from … 并隐藏时间与 Grok 图标；可为回复附加「引用帖子」卡片。',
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
                strokeColor="#1d9bf0"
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

function UserEditor({
  user,
  onChange,
  onRemove,
}: {
  user: XUser;
  onChange: (patch: Partial<XUser>) => void;
  onRemove?: () => void;
}) {
  const { t } = useAppLanguage();

  return (
    <div className="x-user">
      <div className="x-user-row">
        <AvatarButton
          src={user.avatar}
          size={32}
          label={t('{{name}}头像', { name: user.name.trim() || t('用户') })}
          onChange={(avatar) => onChange({ avatar })}
        />
        <Input
          className="x-user-name"
          size="small"
          value={user.name}
          maxLength={24}
          placeholder={t('昵称')}
          prefix={<span className="x-field-prefix">{t('昵称')}</span>}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <span className="x-user-trailing">
          {onRemove ? (
            <Button
              type="text"
              size="small"
              danger
              icon={<CloseOutlined />}
              aria-label={t('移除用户 {{name}}', { name: user.name.trim() || t('未命名') })}
              onClick={onRemove}
            />
          ) : null}
        </span>
      </div>
      <div className="x-user-opts">
        <Input
          className="x-user-handle"
          size="small"
          value={user.handle}
          maxLength={24}
          placeholder="@handle"
          prefix={<span className="x-field-prefix">{t('账号')}</span>}
          onChange={(event) => onChange({ handle: event.target.value })}
        />
        <VerifyToggles
          value={user.verified}
          onChange={(verified) => onChange({ verified })}
        />
      </div>
    </div>
  );
}

function UserSelect({
  value,
  users,
  onChange,
  ariaLabel,
}: {
  value: string;
  users: XUser[];
  onChange: (userId: string) => void;
  ariaLabel?: string;
}) {
  return (
    <Select
      className="x-user-select"
      size="small"
      value={value}
      prefix={<span className="x-field-prefix">{tr('x.userField', { defaultValue: '用户' })}</span>}
      options={userSelectOptions(users, value)}
      showSearch={{
        filterOption: (input, option) =>
          String(option?.searchText ?? '')
            .toLowerCase()
            .includes(input.trim().toLowerCase()),
      }}
      popupMatchSelectWidth={false}
      labelRender={(props) => (
        <SelectedUserLabel user={findUser(users, String(props.value))} />
      )}
      aria-label={ariaLabel ?? tr('选择用户')}
      onChange={(userId: string) => onChange(userId)}
    />
  );
}

function ReplyEditor({
  index,
  reply,
  users,
  expanded,
  onToggle,
  onChange,
  onRemove,
}: {
  index: number;
  reply: XReply;
  users: XUser[];
  expanded: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<XReply>) => void;
  onRemove: () => void;
}) {
  const { t } = useAppLanguage();
  const summary = userDisplayName(users, reply.userId);
  const author = findUser(users, reply.userId);
  const isAd = Boolean(reply.adFrom.trim());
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
      className={`x-reply-card${expanded ? ' is-open' : ''}${isDragging ? ' is-dragging' : ''}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      <div className="x-reply-card-head">
        <button
          type="button"
          className="x-drag-handle"
          aria-label={t('拖动排序：回复 {{index}} {{summary}}', { index: index + 1, summary })}
          title={t('拖动调整顺序（也可聚焦后按空格 + 上下方向键）')}
          {...attributes}
          {...listeners}
        >
          <HolderOutlined />
        </button>
        <button
          type="button"
          className="x-reply-card-toggle"
          aria-expanded={expanded}
          onClick={onToggle}
        >
          <span className={`x-chevron${expanded ? ' is-open' : ''}`}>
            <ChevronDownIcon size={14} />
          </span>
          <span className="x-reply-card-index">{t('回复 {{index}}', { index: index + 1 })}</span>
          <span className="x-reply-card-summary">{summary}</span>
          {isAd && <span className="x-mini-tag is-ad">{t('广告')}</span>}
          {reply.quote && <span className="x-mini-tag">{t('引用')}</span>}
          {reply.media.length > 0 && <span className="x-mini-tag">{t('媒体')}</span>}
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
        <div className="x-reply-card-body">
          <div className="x-card-row-2">
            <UserSelect
              value={reply.userId}
              users={users}
              ariaLabel={t('回复作者')}
              onChange={(userId) => onChange({ userId })}
            />
            <Input
              size="small"
              prefix={<span className="x-field-prefix">{t('时间')}</span>}
              value={reply.time}
              maxLength={16}
              placeholder="Nov 25"
              onChange={(event) => onChange({ time: event.target.value })}
            />
          </div>
          <div className="x-card-row-wrap">
            <ToggleChip
              active={reply.thread}
              title={t('在头像下方显示连接到下一条回复的线程线')}
              onClick={() => onChange({ thread: !reply.thread })}
            >
              {t('线程线')}
            </ToggleChip>
            <ToggleChip
              active={reply.aiLabel}
              onClick={() => onChange({ aiLabel: !reply.aiLabel })}
            >
              Made with AI
            </ToggleChip>
          </div>
          <div className="x-mini-field">
            <span className="x-mini-label">{t('回复正文')}</span>
            <Input.TextArea
              className="chat-editor"
              value={reply.text}
              placeholder={t('回复正文…')}
              autoSize={{ minRows: 3, maxRows: 12 }}
              spellCheck={false}
              onChange={(event) => onChange({ text: event.target.value })}
            />
          </div>
          <MediaEditor media={reply.media} onChange={(media) => onChange({ media })} />
          <Input
            size="small"
            prefix={<span className="x-field-prefix">{t('广告')}</span>}
            value={reply.adFrom}
            maxLength={40}
            placeholder={t('留空为普通回复；填域名显示 Ad from，如 tactiboard.example')}
            onChange={(event) => onChange({ adFrom: event.target.value })}
          />
          <div className="x-quote-block">
            <ToggleChip
              active={reply.quote !== null}
              onClick={() =>
                onChange({
                  quote: reply.quote
                    ? null
                    : {
                        userId: reply.userId,
                        time: 'Nov 25',
                        replyTo: author?.handle ?? '',
                        text: '',
                        media: [],
                      },
                })
              }
            >
              {t('引用帖子')}
            </ToggleChip>
            {reply.quote && (
              <QuoteEditor
                quote={reply.quote}
                users={users}
                onChange={(patch) =>
                  onChange({ quote: { ...(reply.quote as XQuote), ...patch } })
                }
              />
            )}
          </div>
          <CountsEditor
            counts={reply.counts}
            onChange={(patch) => onChange({ counts: { ...reply.counts, ...patch } })}
          />
        </div>
      )}
    </div>
  );
}

function QuoteEditor({
  quote,
  users,
  onChange,
}: {
  quote: XQuote;
  users: XUser[];
  onChange: (patch: Partial<XQuote>) => void;
}) {
  const { t } = useAppLanguage();

  return (
    <div className="x-quote-editor">
      <div className="x-card-row-2">
        <UserSelect
          value={quote.userId}
          users={users}
          ariaLabel={t('引用帖子作者')}
          onChange={(userId) => onChange({ userId })}
        />
        <Input
          size="small"
          prefix={<span className="x-field-prefix">{t('时间')}</span>}
          value={quote.time}
          maxLength={16}
          placeholder="Nov 25"
          onChange={(event) => onChange({ time: event.target.value })}
        />
      </div>
      <Input
        size="small"
        prefix={<span className="x-field-prefix">{t('x.replyTo', { defaultValue: '回复' })}</span>}
        value={quote.replyTo}
        maxLength={24}
        placeholder="Replying to @handle"
        onChange={(event) => onChange({ replyTo: event.target.value })}
      />
      <div className="x-mini-field">
        <span className="x-mini-label">{t('引用正文')}</span>
        <Input.TextArea
          className="chat-editor"
          value={quote.text}
          placeholder={t('引用帖子的正文…')}
          autoSize={{ minRows: 2, maxRows: 8 }}
          spellCheck={false}
          onChange={(event) => onChange({ text: event.target.value })}
        />
      </div>
      <MediaEditor media={quote.media} onChange={(media) => onChange({ media })} />
    </div>
  );
}

function VerifyToggles({
  value,
  onChange,
}: {
  value: XVerified;
  onChange: (value: XVerified) => void;
}) {
  const { t } = useAppLanguage();

  return (
    <div className="x-verify-toggles">
      <button
        type="button"
        className={`x-verify-btn is-blue${value === 'blue' ? ' is-active' : ''}`}
        aria-pressed={value === 'blue'}
        aria-label={t('蓝标认证')}
        title={t('蓝标认证')}
        onClick={() => onChange(value === 'blue' ? 'none' : 'blue')}
      >
        <VerifiedBadge kind="blue" size={15} />
        {t('蓝标')}
      </button>
      <button
        type="button"
        className={`x-verify-btn is-gold${value === 'gold' ? ' is-active' : ''}`}
        aria-pressed={value === 'gold'}
        aria-label={t('金标认证')}
        title={t('金标认证')}
        onClick={() => onChange(value === 'gold' ? 'none' : 'gold')}
      >
        <VerifiedBadge kind="gold" size={16} />
        {t('金标')}
      </button>
    </div>
  );
}

function ToggleChip({
  active,
  onClick,
  children,
  title,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      className={`x-chip-toggle${active ? ' is-active' : ''}`}
      aria-pressed={active}
      title={title}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function CountsEditor({
  counts,
  onChange,
}: {
  counts: XCounts;
  onChange: (patch: Partial<XCounts>) => void;
}) {
  const { t } = useAppLanguage();
  const field = (key: keyof XCounts, label: string, icon: ReactNode) => (
    <Input
      size="small"
      prefix={
        <span className="x-field-prefix x-count-prefix">
          <span className="x-count-prefix-icon">{icon}</span>
          {label}
        </span>
      }
      value={counts[key]}
      maxLength={12}
      placeholder="0"
      onChange={(event) => onChange({ [key]: event.target.value })}
    />
  );

  return (
    <div className="x-counts-grid">
      {field('replies', t('x.countReplies', { defaultValue: '回复' }), <ReplyIcon size={14} />)}
      {field('reposts', t('转发'), <RepostIcon size={14} />)}
      {field('likes', t('喜欢', { defaultValue: '喜欢' }), <LikeIcon size={14} />)}
      {field('bookmarks', t('书签'), <BookmarkIcon size={14} />)}
    </div>
  );
}

function MediaEditor({
  media,
  onChange,
  compact = false,
}: {
  media: XMediaItem[];
  onChange: (media: XMediaItem[]) => void;
  compact?: boolean;
}) {
  const { t } = useAppLanguage();
  const { message } = AntdApp.useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const targetIndexRef = useRef<number>(-1);

  const pickImage = (index: number) => {
    targetIndexRef.current = index;
    fileInputRef.current?.click();
  };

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

    const index = targetIndexRef.current;
    readMediaFile(file)
      .then((image) => {
        if (index < 0) {
          onChange([...media, { image, duration: '' }]);
        } else {
          onChange(media.map((item, i) => (i === index ? { ...item, image } : item)));
        }
      })
      .catch(() => message.error(t('读取图片失败，请换一张试试')));
  };

  return (
    <div className={`x-media-editor${compact ? ' is-compact' : ''}`}>
      <div className="x-media-editor-head">
        <span className="x-mini-label">{t('媒体图片（最多 {{max}} 张，2 张时双列展示）', { max: MAX_MEDIA })}</span>
        <Button
          type="dashed"
          size="small"
          icon={<PlusOutlined />}
          disabled={media.length >= MAX_MEDIA}
          onClick={() => pickImage(-1)}
        >
          {t('添加媒体')}
        </Button>
      </div>

      {media.map((item, index) => (
        <div className="x-media-item" key={index}>
          <div className="x-media-thumb">
            {item.image ? <img src={item.image} alt="" draggable={false} /> : <span>{t('无图')}</span>}
          </div>
          <div className="x-media-item-main">
            <Input
              size="small"
              prefix={<span className="x-field-prefix">{t('时长')}</span>}
              value={item.duration}
              maxLength={8}
              placeholder={t('如 0:17（留空为静态图片）')}
              onChange={(event) =>
                onChange(
                  media.map((entry, i) =>
                    i === index ? { ...entry, duration: event.target.value } : entry,
                  ),
                )
              }
            />
            <div className="x-media-item-actions">
              <Button
                size="small"
                icon={<UploadOutlined />}
                onClick={() => pickImage(index)}
              >
                {t('更换图片')}
              </Button>
              <Button
                size="small"
                type="text"
                danger
                icon={<CloseOutlined />}
                onClick={() => onChange(media.filter((_, i) => i !== index))}
              >
                {t('移除')}
              </Button>
            </div>
          </div>
        </div>
      ))}

      {media.length === 0 && (
        <div className="x-media-empty">{t('暂无媒体，点击「添加媒体」上传图片。')}</div>
      )}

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

function AvatarButton({
  src,
  onChange,
  label,
  size = 32,
}: {
  src: string;
  onChange: (src: string) => void;
  label: string;
  size?: number;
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
      .then((avatar) => onChange(avatar))
      .catch(() => message.error(t('读取图片失败，请换一张试试')));
  };

  return (
    <>
      <AvatarPresetPopover onSelect={onChange} onUpload={() => fileInputRef.current?.click()}>
        <button
          type="button"
          className="x-avatar-btn"
          style={{ width: size, height: size }}
          title={tr('更换{{label}}', { label })}
          aria-label={tr('更换{{label}}', { label })}
        >
          <img
            className={isPresetAvatar(src) ? 'is-preset' : undefined}
            src={src}
            alt={label}
            draggable={false}
          />
          <span className="x-avatar-btn-mask">{tr('换')}</span>
        </button>
      </AvatarPresetPopover>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />
    </>
  );
}
