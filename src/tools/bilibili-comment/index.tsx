import { useRef, useState } from 'react';
import { App as AntdApp } from 'antd';
import { useMemoizedFn } from 'ahooks';
import { arrayMove } from '@dnd-kit/sortable';

import { useAppLanguage } from '@/i18n';
import ToolWorkspace from '@/shared/components/ToolWorkspace';
import { useExportAgreement } from '@/shared/hooks/useExportAgreement';
import { useExportSettings } from '@/shared/hooks/useExportSettings';
import { useConfigHistory } from '@/shared/hooks/useConfigHistory';
import { usePersistConfig } from '@/shared/hooks/usePersistConfig';
import { useScrollRange } from '@/shared/hooks/useScrollRange';
import { makePaletteAvatar } from '@/shared/lib/avatar';
import { exportElement } from '@/shared/lib/exportElement';
import { formatTimestamp } from '@/shared/lib/format';
import type { PhoneStatus } from '@/shared/types/phone';

import BilibiliPreview from './components/BilibiliPreview';
import GuidePanel from './components/GuidePanel';
import SettingsPanel from './components/SettingsPanel';
import {
  DEFAULT_CONFIG,
  MAX_COUNT,
  MAX_REPLIES,
  STORAGE_KEY,
  createBiliId,
  isLegacyDefaultMembers,
  makeEmptyRoot,
  makeSampleReplies,
  makeSampleRoot,
} from './defaults';
import { parseThread, type ParsedComment } from './parser';
import type { BiliComment, BiliConfig, BiliMember } from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toFiniteNumber(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function readCount(value: unknown): number {
  return clamp(Math.round(toFiniteNumber(value, 0)), 0, MAX_COUNT);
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

function readMembers(value: unknown): BiliMember[] {
  if (!Array.isArray(value)) return DEFAULT_CONFIG.members;

  const seen = new Set<string>();
  const members: BiliMember[] = [];

  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    const letter = typeof record.letter === 'string' ? record.letter.toUpperCase() : '';
    if (!/^[A-Z]$/.test(letter) || seen.has(letter)) continue;

    seen.add(letter);
    members.push({
      letter,
      name: typeof record.name === 'string' ? record.name : `成员${letter}`,
      avatar:
        typeof record.avatar === 'string'
          ? record.avatar
          : makePaletteAvatar(members.length),
      level: clamp(Math.round(toFiniteNumber(record.level, 3)), 1, 6),
      up: record.up === true,
      vip: record.vip === true,
    });
  }

  return members.length > 0 ? members : DEFAULT_CONFIG.members;
}

function readText(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function nextCommentId(seen: Set<string>): string {
  let id = createBiliId('comment');
  while (seen.has(id)) id = createBiliId('comment');
  seen.add(id);
  return id;
}

function readComment(value: unknown, seen: Set<string>): BiliComment | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;

  const rawLetter =
    typeof record.letter === 'string' ? record.letter.trim().toUpperCase() : '';
  const letter = /^[A-Z]$/.test(rawLetter) ? rawLetter : 'A';
  let id = typeof record.id === 'string' && record.id ? record.id : '';
  if (!id || seen.has(id)) {
    id = nextCommentId(seen);
  } else {
    seen.add(id);
  }

  return {
    id,
    letter,
    replyTo: readText(record.replyTo, '').trim().replace(/^@/, ''),
    content: readText(record.content, ''),
    time: readText(record.time, ''),
    region: readText(record.region, ''),
    likes: readCount(record.likes),
    dislikes: readCount(record.dislikes),
  };
}

function readRoot(value: unknown, seen: Set<string>): BiliComment {
  return readComment(value, seen) ?? makeEmptyRoot();
}

function readReplies(value: unknown, seen: Set<string>): BiliComment[] {
  if (!Array.isArray(value)) return [];

  const replies: BiliComment[] = [];
  for (const item of value.slice(0, MAX_REPLIES)) {
    const comment = readComment(item, seen);
    if (comment) replies.push(comment);
  }
  return replies;
}

function commentFromParsed(comment: ParsedComment, seen: Set<string>): BiliComment {
  return {
    id: nextCommentId(seen),
    letter: /^[A-Z]$/.test(comment.letter) ? comment.letter : 'A',
    replyTo: comment.replyTo.trim().replace(/^@/, ''),
    content: comment.content,
    time: comment.time,
    region: comment.region,
    likes: clamp(Math.round(comment.likes), 0, MAX_COUNT),
    dislikes: clamp(Math.round(comment.dislikes), 0, MAX_COUNT),
  };
}

function loadConfig(): BiliConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    const members = readMembers(parsed.members);
    const base = {
      members: isLegacyDefaultMembers(members) ? DEFAULT_CONFIG.members : members,
      status: readStatus(parsed.status),
      title: readText(parsed.title, DEFAULT_CONFIG.title),
      endText: readText(parsed.endText, DEFAULT_CONFIG.endText),
      inputPlaceholder: readText(
        parsed.inputPlaceholder,
        DEFAULT_CONFIG.inputPlaceholder,
      ),
    };

    // Structured form config.
    if ('root' in parsed || 'replies' in parsed) {
      const seen = new Set<string>();
      return {
        ...base,
        root: readRoot(parsed.root, seen),
        replies: readReplies(parsed.replies, seen),
      };
    }

    // Migrate the legacy script (`text`) from the old textarea editor.
    if (typeof parsed.text === 'string') {
      const thread = parseThread(parsed.text);
      const seen = new Set<string>();
      return {
        ...base,
        root: thread.root
          ? commentFromParsed(thread.root, seen)
          : makeEmptyRoot(),
        replies: thread.replies
          .slice(0, MAX_REPLIES)
          .map((reply) => commentFromParsed(reply, seen)),
      };
    }

    return {
      ...base,
      root: makeSampleRoot(),
      replies: makeSampleReplies(),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function BilibiliCommentTool() {
  const { t } = useAppLanguage();
  const { state: config, setState: setConfig } = useConfigHistory<BiliConfig>(loadConfig);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const exportSettings = useExportSettings();
  const { ensureExportAgreed, agreementModal } = useExportAgreement();
  const scrollRange = useScrollRange(phoneRef);
  const { message } = AntdApp.useApp();

  usePersistConfig(STORAGE_KEY, config);

  const updateConfig = useMemoizedFn((patch: Partial<BiliConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  });

  const fillSample = useMemoizedFn(() => {
    setConfig(
      (prev) => ({ ...prev, root: makeSampleRoot(), replies: makeSampleReplies() }),
      {
        coalesce: false,
        label: t('填入示例'),
      },
    );
  });

  const clearComments = useMemoizedFn(() => {
    setConfig(
      (prev) => ({ ...prev, root: makeEmptyRoot(), replies: [] }),
      {
        coalesce: false,
        label: t('清空评论'),
      },
    );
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
        fileName: `${t('file.bilibiliComments', { defaultValue: 'B站评论' })}-${formatTimestamp(new Date())}`,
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
      console.error('Failed to export Bilibili comments', error);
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
        preview={<BilibiliPreview ref={phoneRef} config={config} />}
        settings={
          <SettingsPanel
            config={config}
            onChange={updateConfig}
            onExport={handleExport}
            exporting={exporting}
            exportProgress={exportProgress}
            onFillSample={fillSample}
            onClearComments={clearComments}
            onReorder={reorderReplies}
            exportMode={exportSettings.mode}
            exportFormat={exportSettings.format}
            exportResolution={exportSettings.resolution}
            scrollRange={scrollRange}
            onExportModeChange={exportSettings.setMode}
            onExportFormatChange={exportSettings.setFormat}
            onExportResolutionChange={exportSettings.setResolution}
          />
        }
      />
      {agreementModal}
    </>
  );
}
