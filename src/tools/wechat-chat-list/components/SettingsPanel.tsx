import { useRef, type ChangeEvent } from 'react';
import { App as AntdApp, Button, Input, InputNumber, Popconfirm, Progress } from 'antd';
import {
  CloseOutlined,
  DownloadOutlined,
  HolderOutlined,
  PlusOutlined,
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
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { useAppLanguage } from '@/i18n';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import PhoneStatusFields from '@/shared/components/PhoneStatusFields';
import VideoEstimate from '@/shared/components/VideoEstimate';
import { makePaletteAvatar } from '@/shared/lib/avatar';
import { readAvatarFile } from '@/shared/lib/image';
import type { ExportFormat, ExportMode, ExportResolution } from '@/shared/types/export';

import { MAX_CHATS, createChatId, isSampleChats } from '../defaults';
import type { ChatListConfig, ChatListItem } from '../types';
import ChatAvatarPicker from './ChatAvatarPicker';

interface SettingsPanelProps {
  config: ChatListConfig;
  onChange: (patch: Partial<ChatListConfig>) => void;
  onExport: () => void;
  exporting: boolean;
  exportProgress: number | null;
  onFillSample: () => void;
  onClearChats: () => void;
  /** Move the dragged chat card to the target card's position. */
  onReorder: (activeId: string, overId: string) => void;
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
  onClearChats,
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
  const sensors = useSensors(
    // Require a small movement before dragging so clicks on the handle still work normally.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const chatIds = config.chats.map((chat) => chat.id);
  const chatLabel = (id: UniqueIdentifier) =>
    config.chats.find((chat) => chat.id === id)?.name || t('会话');

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onReorder(String(active.id), String(over.id));
  };

  const accessibility = {
    screenReaderInstructions: {
      draggable: t('按空格键拿起会话卡片，使用上下方向键移动，再次按空格键放下，按 Esc 键取消。'),
    },
    announcements: {
      onDragStart: ({ active }: { active: { id: UniqueIdentifier } }) =>
        t('已拿起「{{name}}」。', { name: chatLabel(active.id) }),
      onDragOver: ({
        active,
        over,
      }: {
        active: { id: UniqueIdentifier };
        over: { id: UniqueIdentifier } | null;
      }) =>
        over
          ? t('「{{active}}」移动到「{{over}}」的位置。', { active: chatLabel(active.id), over: chatLabel(over.id) })
          : undefined,
      onDragEnd: ({
        active,
        over,
      }: {
        active: { id: UniqueIdentifier };
        over: { id: UniqueIdentifier } | null;
      }) =>
        over
          ? t('「{{active}}」已放到「{{over}}」的位置。', { active: chatLabel(active.id), over: chatLabel(over.id) })
          : t('已放下「{{name}}」。', { name: chatLabel(active.id) }),
      onDragCancel: ({ active }: { active: { id: UniqueIdentifier } }) =>
        t('已取消移动「{{name}}」。', { name: chatLabel(active.id) }),
    },
  };

  const updateChat = (id: string, patch: Partial<ChatListItem>) => {
    onChange({
      chats: config.chats.map((chat) => (chat.id === id ? { ...chat, ...patch } : chat)),
    });
  };

  const removeChat = (id: string) => {
    onChange({ chats: config.chats.filter((chat) => chat.id !== id) });
  };

  const addChat = () => {
    if (config.chats.length >= MAX_CHATS) return;

    onChange({
      chats: [
        ...config.chats,
        {
          id: createChatId(),
          name: '新聊天',
          preview: '',
          time: '',
          unread: 0,
          official: null,
          avatar: makePaletteAvatar(config.chats.length),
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
            <span className="panel-section-title">{t('聊天列表')}</span>
            <span className="field-value">{t('共 {{count}} 条', { count: config.chats.length })}</span>
          </div>
          <div className="editor-toolbar">
            <span className="editor-hint">{t('未读数自动汇总到标题与底部角标')}</span>
            <span className="editor-actions">
              <Popconfirm
                title={t('用示例列表替换当前聊天？')}
                okText={t('替换')}
                cancelText={t('取消')}
                onConfirm={onFillSample}
                disabled={isSampleChats(config.chats)}
              >
                <Button type="link" size="small">
                  {t('填入示例')}
                </Button>
              </Popconfirm>
              <Popconfirm
                title={t('清空全部聊天？')}
                okText={t('清空')}
                cancelText={t('取消')}
                onConfirm={onClearChats}
                disabled={config.chats.length === 0}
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
            <SortableContext items={chatIds} strategy={verticalListSortingStrategy}>
              <div className="wcl-chat-list">
                {config.chats.map((chat, index) => (
                  <ChatEditor
                    key={chat.id}
                    index={index}
                    chat={chat}
                    onChange={(patch) => updateChat(chat.id, patch)}
                    onRemove={() => removeChat(chat.id)}
                  />
                ))}
                {config.chats.length === 0 && (
                  <div className="wcl-empty-hint">{t('列表为空，点击下方按钮添加会话。')}</div>
                )}
              </div>
            </SortableContext>
          </DndContext>

          <Button
            className="wcl-add-chat"
            type="dashed"
            block
            icon={<PlusOutlined />}
            disabled={config.chats.length >= MAX_CHATS}
            onClick={addChat}
          >
            {t('添加会话')}
          </Button>
          <div className="wcl-add-hint">
            {t(
              '拖动卡片左侧手柄可调整会话顺序（聚焦手柄后按空格 + 上下方向键也可排序）；点击头像可选择官方预置（腾讯新闻、文件传输助手、公众号、服务号、客服消息、微信团队、折叠的聊天、微信支付）、角色头像或上传图片；未读填 0 不显示角标。',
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

function ChatEditor({
  index,
  chat,
  onChange,
  onRemove,
}: {
  index: number;
  chat: ChatListItem;
  onChange: (patch: Partial<ChatListItem>) => void;
  onRemove: () => void;
}) {
  const { t } = useAppLanguage();
  const { message } = AntdApp.useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: chat.id });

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
      .then((avatar) => onChange({ avatar, official: null }))
      .catch(() => message.error(t('读取图片失败，请换一张试试')));
  };

  return (
    <div
      ref={setNodeRef}
      className={`wcl-chat-card${isDragging ? ' is-dragging' : ''}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      <div className="wcl-chat-card-head">
        <button
          type="button"
          className="wcl-drag-handle"
          aria-label={t('拖动排序：{{name}}', { name: chat.name || String(index + 1) })}
          title={t('拖动调整顺序（也可聚焦后按空格 + 上下方向键）')}
          {...attributes}
          {...listeners}
        >
          <HolderOutlined />
        </button>
        <ChatAvatarPicker
          chat={chat}
          onSelectOfficial={(official) => onChange({ official })}
          onSelectAvatar={(avatar) => onChange({ avatar, official: null })}
          onUpload={() => fileInputRef.current?.click()}
        />
        <Input
          className="wcl-chat-name"
          size="small"
          value={chat.name}
          maxLength={24}
          placeholder={t('会话名称')}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <Button
          type="text"
          size="small"
          danger
          icon={<CloseOutlined />}
          aria-label={t('移除会话 {{name}}', { name: chat.name || String(index + 1) })}
          onClick={onRemove}
        />
      </div>

      <Input
        size="small"
        value={chat.preview}
        maxLength={120}
        placeholder={t('消息预览文本')}
        onChange={(event) => onChange({ preview: event.target.value })}
      />

      <div className="wcl-chat-fields">
        <Input
          size="small"
          prefix={<span className="wcl-field-prefix">{t('时间')}</span>}
          value={chat.time}
          maxLength={16}
          placeholder="12:42 / 周日"
          onChange={(event) => onChange({ time: event.target.value })}
        />
        <InputNumber
          size="small"
          prefix={<span className="wcl-field-prefix">{t('未读')}</span>}
          value={chat.unread}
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
            onChange({ unread: next });
          }}
        />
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
