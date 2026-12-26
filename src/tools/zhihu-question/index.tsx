import { useRef, useState } from 'react';
import { App as AntdApp } from 'antd';
import { useMemoizedFn } from 'ahooks';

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
import ZhihuPreview from './components/ZhihuPreview';
import {
  DEFAULT_CONFIG,
  MAX_ANSWERS,
  MAX_COMMENTS,
  MAX_COUNT,
  STORAGE_KEY,
  createZhihuId,
  makeSampleAnswers,
} from './defaults';
import type { ZhihuAnswer, ZhihuAuthorBadge, ZhihuComment, ZhihuConfig } from './types';

const AUTHOR_BADGES: ZhihuAuthorBadge[] = ['gold', 'quill', 'laurel'];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toFiniteNumber(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function readCount(value: unknown, fallback = 0): number {
  return clamp(Math.round(toFiniteNumber(value, fallback)), 0, MAX_COUNT);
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

function readBadges(value: unknown): ZhihuAuthorBadge[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<ZhihuAuthorBadge>();
  for (const item of value) {
    if (typeof item === 'string' && (AUTHOR_BADGES as string[]).includes(item)) {
      seen.add(item as ZhihuAuthorBadge);
    }
  }
  return AUTHOR_BADGES.filter((badge) => seen.has(badge));
}

function readComments(value: unknown): ZhihuComment[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const comments: ZhihuComment[] = [];

  for (const item of value.slice(0, MAX_COMMENTS)) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;

    let id = typeof record.id === 'string' && record.id ? record.id : createZhihuId('comment');
    while (seen.has(id)) id = createZhihuId('comment');
    seen.add(id);

    comments.push({
      id,
      name: typeof record.name === 'string' ? record.name : '',
      avatar:
        typeof record.avatar === 'string' && record.avatar
          ? record.avatar
          : makePaletteAvatar(comments.length),
      badge: record.badge === true,
      content: typeof record.content === 'string' ? record.content : '',
      time: typeof record.time === 'string' ? record.time : '',
      region: typeof record.region === 'string' ? record.region : '',
      hot: record.hot === true,
      likes: readCount(record.likes),
    });
  }

  return comments;
}

function readAnswers(value: unknown): ZhihuAnswer[] {
  if (!Array.isArray(value)) return DEFAULT_CONFIG.answers;

  const seen = new Set<string>();
  const answers: ZhihuAnswer[] = [];

  for (const item of value.slice(0, MAX_ANSWERS)) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;

    let id = typeof record.id === 'string' && record.id ? record.id : createZhihuId('answer');
    while (seen.has(id)) id = createZhihuId('answer');
    seen.add(id);

    answers.push({
      id,
      name: typeof record.name === 'string' ? record.name : '',
      avatar:
        typeof record.avatar === 'string' && record.avatar
          ? record.avatar
          : makePaletteAvatar(answers.length),
      headline: typeof record.headline === 'string' ? record.headline : '',
      badges: readBadges(record.badges),
      likes: readCount(record.likes),
      listened: readCount(record.listened),
      collects: readCount(record.collects),
      content: typeof record.content === 'string' ? record.content : '',
      editInfo: typeof record.editInfo === 'string' ? record.editInfo : '',
      searches:
        typeof record.searches === 'string'
          ? record.searches
          : Array.isArray(record.searches)
            ? record.searches.filter((line): line is string => typeof line === 'string').join('\n')
            : '',
      commentCount: readCount(record.commentCount),
      comments: readComments(record.comments),
    });
  }

  return answers;
}

function readText(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function loadConfig(): ZhihuConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    return {
      status: readStatus(parsed.status),
      title: readText(parsed.title, DEFAULT_CONFIG.title),
      answerCount: readText(parsed.answerCount, DEFAULT_CONFIG.answerCount),
      followCount: readText(parsed.followCount, DEFAULT_CONFIG.followCount),
      commentAvatar: readText(parsed.commentAvatar, DEFAULT_CONFIG.commentAvatar) ||
        DEFAULT_CONFIG.commentAvatar,
      commentPlaceholder: readText(
        parsed.commentPlaceholder,
        DEFAULT_CONFIG.commentPlaceholder,
      ),
      answers: readAnswers(parsed.answers),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function ZhihuQuestionTool() {
  const { t } = useAppLanguage();
  const { state: config, setState: setConfig } = useConfigHistory<ZhihuConfig>(loadConfig);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const exportSettings = useExportSettings();
  const { ensureExportAgreed, agreementModal } = useExportAgreement();
  const scrollRange = useScrollRange(phoneRef);
  const { message } = AntdApp.useApp();

  usePersistConfig(STORAGE_KEY, config);

  const updateConfig = useMemoizedFn((patch: Partial<ZhihuConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  });

  const fillSample = useMemoizedFn(() => {
    setConfig((prev) => ({ ...prev, answers: makeSampleAnswers() }), {
      coalesce: false,
      label: t('填入示例'),
    });
  });

  const clearAnswers = useMemoizedFn(() => {
    setConfig((prev) => ({ ...prev, answers: [] }), {
      coalesce: false,
      label: t('清空回答'),
    });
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
        fileName: `${t('file.zhihuQuestion', { defaultValue: '知乎提问' })}-${formatTimestamp(new Date())}`,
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
      console.error('Failed to export Zhihu question', error);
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
        preview={<ZhihuPreview ref={phoneRef} config={config} />}
        settings={
          <SettingsPanel
            config={config}
            onChange={updateConfig}
            onExport={handleExport}
            exporting={exporting}
            exportProgress={exportProgress}
            onFillSample={fillSample}
            onClearAnswers={clearAnswers}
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
