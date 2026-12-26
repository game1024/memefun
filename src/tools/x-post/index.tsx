import { useRef, useState } from 'react';
import { App as AntdApp } from 'antd';
import { useMemoizedFn } from 'ahooks';
import { arrayMove } from '@dnd-kit/sortable';

import { useAppLanguage } from '@/i18n';
import ToolWorkspace from '@/shared/components/ToolWorkspace';
import { useConfigHistory } from '@/shared/hooks/useConfigHistory';
import { useExportAgreement } from '@/shared/hooks/useExportAgreement';
import { useExportSettings } from '@/shared/hooks/useExportSettings';
import { usePersistConfig } from '@/shared/hooks/usePersistConfig';
import { useScrollRange } from '@/shared/hooks/useScrollRange';
import { makePaletteAvatar } from '@/shared/lib/avatar';
import { exportElement } from '@/shared/lib/exportElement';
import { formatTimestamp } from '@/shared/lib/format';
import type { PhoneStatus } from '@/shared/types/phone';

import GuidePanel from './components/GuidePanel';
import SettingsPanel from './components/SettingsPanel';
import XPreview from './components/XPreview';
import {
  DEFAULT_CONFIG,
  MAX_MEDIA,
  MAX_REPLIES,
  MAX_USERS,
  STORAGE_KEY,
  createXId,
  ensureSampleUsers,
  makeSampleReplies,
  makeSampleUsers,
} from './defaults';
import type {
  XCounts,
  XMainPost,
  XMediaItem,
  XPostConfig,
  XQuote,
  XReply,
  XUser,
  XVerified,
} from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toFiniteNumber(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function readString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function readStatus(value: unknown): PhoneStatus {
  const raw = (value ?? {}) as Record<string, unknown>;
  const network = raw.network;
  return {
    time: typeof raw.time === 'string' ? raw.time : DEFAULT_CONFIG.status.time,
    signal: clamp(Math.round(toFiniteNumber(raw.signal, DEFAULT_CONFIG.status.signal)), 1, 5),
    network:
      network === '3G' || network === '4G' || network === '5G'
        ? network
        : DEFAULT_CONFIG.status.network,
    battery: clamp(
      Math.round(toFiniteNumber(raw.battery, DEFAULT_CONFIG.status.battery)),
      0,
      100,
    ),
  };
}

function readVerified(value: unknown): XVerified {
  return value === 'blue' || value === 'gold' ? value : 'none';
}

function readCounts(value: unknown): XCounts {
  const raw = (value ?? {}) as Record<string, unknown>;
  return {
    replies: readString(raw.replies),
    reposts: readString(raw.reposts),
    likes: readString(raw.likes),
    bookmarks: readString(raw.bookmarks),
  };
}

function readMedia(value: unknown): XMediaItem[] {
  if (!Array.isArray(value)) return [];
  const media: XMediaItem[] = [];
  for (const item of value.slice(0, MAX_MEDIA)) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    media.push({
      image: readString(record.image),
      duration: readString(record.duration),
    });
  }
  return media;
}

function readUser(
  value: unknown,
  index: number,
  seen: Set<string>,
): XUser | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;

  let id = typeof raw.id === 'string' && raw.id ? raw.id : '';
  if (!id || seen.has(id)) {
    id = createXId('user');
    while (seen.has(id)) id = createXId('user');
  }
  seen.add(id);

  return normalizeAuthor({
    id,
    name: readString(raw.name),
    handle: readString(raw.handle),
    avatar: readString(raw.avatar) || makePaletteAvatar(index),
    verified: readVerified(raw.verified),
  });
}

function readUsers(value: unknown): XUser[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const users: XUser[] = [];
  for (const item of value.slice(0, MAX_USERS)) {
    const user = readUser(item, users.length, seen);
    if (user) users.push(user);
  }
  return users;
}

function readQuote(value: unknown): XQuote | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  return {
    userId: readString(raw.userId),
    time: readString(raw.time),
    replyTo: readString(raw.replyTo),
    text: readString(raw.text),
    media: readMedia(raw.media),
  };
}

function readReplies(value: unknown): XReply[] {
  if (!Array.isArray(value)) return DEFAULT_CONFIG.replies;

  const seen = new Set<string>();
  const replies: XReply[] = [];

  for (const item of value.slice(0, MAX_REPLIES)) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;

    let id = typeof raw.id === 'string' && raw.id ? raw.id : createXId('reply');
    while (seen.has(id)) id = createXId('reply');
    seen.add(id);

    replies.push({
      id,
      userId: readString(raw.userId),
      time: readString(raw.time),
      text: readString(raw.text),
      media: readMedia(raw.media),
      aiLabel: raw.aiLabel === true,
      adFrom: readString(raw.adFrom),
      thread: raw.thread === true,
      counts: readCounts(raw.counts),
      quote: readQuote(raw.quote),
    });
  }

  return replies;
}

function readMain(value: unknown): XMainPost {
  if (!value || typeof value !== 'object') return DEFAULT_CONFIG.main;
  const raw = value as Record<string, unknown>;
  return {
    pinned: raw.pinned === true,
    userId: readString(raw.userId, DEFAULT_CONFIG.main.userId),
    text: readString(raw.text, DEFAULT_CONFIG.main.text),
    media: readMedia(raw.media),
    aiLabel: raw.aiLabel === true,
    timeText: readString(raw.timeText, DEFAULT_CONFIG.main.timeText),
    views: readString(raw.views, DEFAULT_CONFIG.main.views),
    counts: readCounts(raw.counts),
  };
}

interface LegacyAuthor {
  name: string;
  handle: string;
  avatar: string;
  verified: XVerified;
}

/** The old built-in sample ad account (TactiBoard) is now 赤司征十郎. */
function normalizeAuthor<T extends { name: string; handle: string }>(author: T): T {
  const handle = author.handle.trim().replace(/^@/, '').toLowerCase();
  if (author.name.trim() === 'TactiBoard' && handle === 'tactiboard') {
    return { ...author, name: '赤司征十郎', handle: '@AkashiSeijuro' };
  }
  return author;
}

function readLegacyAuthor(raw: Record<string, unknown>, index: number): LegacyAuthor {
  return normalizeAuthor({
    name: readString(raw.name),
    handle: readString(raw.handle),
    avatar: readString(raw.avatar) || makePaletteAvatar(index),
    verified: readVerified(raw.verified),
  });
}

/** Collect legacy embedded authors into a deduplicated user pool (matched by handle, or name + avatar). */
function createLegacyUserResolver(users: XUser[]): (author: LegacyAuthor) => string {
  return (author) => {
    const handleKey = author.handle.trim().toLowerCase();
    const nameKey = author.name.trim().toLowerCase();

    const existing = users.find((user) => {
      const userHandle = user.handle.trim().toLowerCase();
      if (handleKey && userHandle) return userHandle === handleKey;
      if (handleKey && !userHandle) return false;
      return (
        user.name.trim().toLowerCase() === nameKey && user.avatar === author.avatar
      );
    });
    if (existing) return existing.id;

    const user: XUser = {
      id: createXId('user'),
      name: author.name,
      handle: author.handle,
      avatar: author.avatar,
      verified: author.verified,
    };
    users.push(user);
    return user.id;
  };
}

/** Migrate the old config shape (author name/handle/avatar/verified embedded on posts) to user ids. */
function migrateLegacyConfig(parsed: Record<string, unknown>): XPostConfig {
  const mainRaw =
    parsed.main && typeof parsed.main === 'object'
      ? (parsed.main as Record<string, unknown>)
      : null;

  if (!mainRaw) {
    return {
      status: readStatus(parsed.status),
      users: makeSampleUsers(),
      main: DEFAULT_CONFIG.main,
      replies: makeSampleReplies(),
    };
  }

  const users: XUser[] = [];
  const resolveUser = createLegacyUserResolver(users);
  const mainUserId = resolveUser(readLegacyAuthor(mainRaw, 0));

  const replies: XReply[] = [];
  if (Array.isArray(parsed.replies)) {
    const seen = new Set<string>();

    for (const item of parsed.replies.slice(0, MAX_REPLIES)) {
      if (!item || typeof item !== 'object') continue;
      const raw = item as Record<string, unknown>;

      let id = typeof raw.id === 'string' && raw.id ? raw.id : createXId('reply');
      while (seen.has(id)) id = createXId('reply');
      seen.add(id);

      const userId = resolveUser(readLegacyAuthor(raw, users.length));

      let quote: XQuote | null = null;
      if (raw.quote && typeof raw.quote === 'object') {
        const quoteRaw = raw.quote as Record<string, unknown>;
        quote = {
          userId: resolveUser(readLegacyAuthor(quoteRaw, users.length)),
          time: readString(quoteRaw.time),
          replyTo: readString(quoteRaw.replyTo),
          text: readString(quoteRaw.text),
          media: readMedia(quoteRaw.media),
        };
      }

      replies.push({
        id,
        userId,
        time: readString(raw.time),
        text: readString(raw.text),
        media: readMedia(raw.media),
        aiLabel: raw.aiLabel === true,
        adFrom: readString(raw.adFrom),
        thread: raw.thread === true,
        counts: readCounts(raw.counts),
        quote,
      });
    }
  }

  return {
    status: readStatus(parsed.status),
    users,
    main: {
      pinned: mainRaw.pinned === true,
      userId: mainUserId,
      text: readString(mainRaw.text, DEFAULT_CONFIG.main.text),
      media: readMedia(mainRaw.media),
      aiLabel: mainRaw.aiLabel === true,
      timeText: readString(mainRaw.timeText, DEFAULT_CONFIG.main.timeText),
      views: readString(mainRaw.views, DEFAULT_CONFIG.main.views),
      counts: readCounts(mainRaw.counts),
    },
    replies,
  };
}

function loadConfig(): XPostConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    // Old configs embedded author fields on every post; migrate them into users.
    if (!Array.isArray(parsed.users)) {
      return migrateLegacyConfig(parsed);
    }

    return {
      status: readStatus(parsed.status),
      users: readUsers(parsed.users),
      main: readMain(parsed.main),
      replies: readReplies(parsed.replies),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function XPostTool() {
  const { t } = useAppLanguage();
  const { state: config, setState: setConfig } = useConfigHistory<XPostConfig>(loadConfig);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const exportSettings = useExportSettings();
  const { ensureExportAgreed, agreementModal } = useExportAgreement();
  const scrollRange = useScrollRange(phoneRef);
  const { message } = AntdApp.useApp();

  usePersistConfig(STORAGE_KEY, config);

  const updateConfig = useMemoizedFn((patch: Partial<XPostConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  });

  const fillSample = useMemoizedFn(() => {
    setConfig(
      (prev) => ({
        ...prev,
        users: ensureSampleUsers(prev.users),
        replies: makeSampleReplies(),
      }),
      {
        coalesce: false,
        label: t('填入示例'),
      },
    );
  });

  const clearReplies = useMemoizedFn(() => {
    setConfig((prev) => ({ ...prev, replies: [] }), {
      coalesce: false,
      label: t('清空回复'),
    });
  });

  const reorderReplies = useMemoizedFn((activeId: string, overId: string) => {
    setConfig(
      (prev) => {
        const from = prev.replies.findIndex((reply) => reply.id === activeId);
        const to = prev.replies.findIndex((reply) => reply.id === overId);
        if (from < 0 || to < 0 || from === to) return prev;
        return { ...prev, replies: arrayMove(prev.replies, from, to) };
      },
      { coalesce: false, key: 'replies:reorder', label: t('调整回复顺序') },
    );
  });

  const handleExport = useMemoizedFn(async () => {
    const node = phoneRef.current;
    if (!node) return;
    if (!(await ensureExportAgreed())) return;

    const isVideo = exportSettings.mode === 'video';
    setExporting(true);
    if (isVideo) setExportProgress(0);
    try {
      const result = await exportElement(node, {
        format: exportSettings.format,
        resolution: exportSettings.resolution,
        fileName: `${t('X帖子')}-${formatTimestamp(new Date())}`,
        onProgress: isVideo ? setExportProgress : undefined,
      });

      if (result.mime !== result.requestedMime) {
        const actualFormat = result.fileName.split('.').pop()?.toUpperCase() ?? 'PNG';
        message.warning(t('当前浏览器不支持所选格式，已按 {{format}} 导出', { format: actualFormat }));
      } else {
        message.success(
          exportSettings.format === 'gif'
            ? t('GIF 已导出')
            : exportSettings.mode === 'video'
              ? t('视频已导出')
              : t('图片已导出'),
        );
      }
    } catch (error) {
      console.error('Failed to export X post', error);
      message.error(t('导出失败，请重试'));
    } finally {
      setExportProgress(null);
      setExporting(false);
    }
  });

  return (
    <>
      <ToolWorkspace
        guide={<GuidePanel />}
        preview={<XPreview ref={phoneRef} config={config} />}
        settings={
          <SettingsPanel
            config={config}
            onChange={updateConfig}
            onExport={handleExport}
            exporting={exporting}
            exportProgress={exportProgress}
            onExportModeChange={exportSettings.setMode}
            onExportFormatChange={exportSettings.setFormat}
            onExportResolutionChange={exportSettings.setResolution}
            onFillSample={fillSample}
            onClearReplies={clearReplies}
            onReorder={reorderReplies}
            exportMode={exportSettings.mode}
            exportFormat={exportSettings.format}
            exportResolution={exportSettings.resolution}
            scrollRange={scrollRange}
          />
        }
      />
      {agreementModal}
    </>
  );
}
