import { useRef, useState } from 'react';
import { App as AntdApp } from 'antd';
import { useMemoizedFn } from 'ahooks';
import { arrayMove } from '@dnd-kit/sortable';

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
  STORAGE_KEY,
  createXId,
  makeSampleReplies,
} from './defaults';
import type {
  XCounts,
  XMainPost,
  XMediaItem,
  XPostConfig,
  XQuote,
  XReply,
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

function readQuote(value: unknown): XQuote | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  return {
    name: readString(raw.name),
    handle: readString(raw.handle),
    avatar: readString(raw.avatar) || makePaletteAvatar(0),
    verified: readVerified(raw.verified),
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
      name: readString(raw.name),
      handle: readString(raw.handle),
      avatar: readString(raw.avatar) || makePaletteAvatar(replies.length),
      verified: readVerified(raw.verified),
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
    name: readString(raw.name, DEFAULT_CONFIG.main.name),
    handle: readString(raw.handle, DEFAULT_CONFIG.main.handle),
    avatar: readString(raw.avatar) || DEFAULT_CONFIG.main.avatar,
    verified: readVerified(raw.verified),
    text: readString(raw.text, DEFAULT_CONFIG.main.text),
    media: readMedia(raw.media),
    aiLabel: raw.aiLabel === true,
    timeText: readString(raw.timeText, DEFAULT_CONFIG.main.timeText),
    views: readString(raw.views, DEFAULT_CONFIG.main.views),
    counts: readCounts(raw.counts),
  };
}

function loadConfig(): XPostConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    return {
      status: readStatus(parsed.status),
      main: readMain(parsed.main),
      replies: readReplies(parsed.replies),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function XPostTool() {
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
    setConfig((prev) => ({ ...prev, replies: makeSampleReplies() }), {
      coalesce: false,
      label: '填入示例',
    });
  });

  const clearReplies = useMemoizedFn(() => {
    setConfig((prev) => ({ ...prev, replies: [] }), {
      coalesce: false,
      label: '清空回复',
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
      { coalesce: false, key: 'replies:reorder', label: '调整回复顺序' },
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
        fileName: `X帖子-${formatTimestamp(new Date())}`,
        onProgress: isVideo ? setExportProgress : undefined,
      });

      if (result.mime !== result.requestedMime) {
        const actualFormat = result.fileName.split('.').pop()?.toUpperCase() ?? 'PNG';
        message.warning(`当前浏览器不支持所选格式，已按 ${actualFormat} 导出`);
      } else {
        message.success(
          exportSettings.format === 'gif'
            ? 'GIF 已导出'
            : exportSettings.mode === 'video'
              ? '视频已导出'
              : '图片已导出',
        );
      }
    } catch (error) {
      console.error('Failed to export X post', error);
      message.error('导出失败，请重试');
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
