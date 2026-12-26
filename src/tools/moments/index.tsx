import { useRef, useState } from 'react';
import { App as AntdApp } from 'antd';
import { useMemoizedFn } from 'ahooks';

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

import GuidePanel from './components/GuidePanel';
import MomentsPreview from './components/MomentsPreview';
import SettingsPanel from './components/SettingsPanel';
import { DEFAULT_CONFIG, SAMPLE_TEXT, STORAGE_KEY } from './defaults';
import type { MomentImage, MomentMember, MomentsConfig } from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toFiniteNumber(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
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

function readMembers(value: unknown): MomentMember[] {
  if (!Array.isArray(value)) return DEFAULT_CONFIG.members;

  const seen = new Set<string>();
  const members: MomentMember[] = [];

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
    });
  }

  return members.length > 0 ? members : DEFAULT_CONFIG.members;
}

function readImages(value: unknown): MomentImage[] {
  if (!Array.isArray(value)) return DEFAULT_CONFIG.images;

  const images: MomentImage[] = [];
  for (const item of value.slice(0, 9)) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    if (typeof record.src !== 'string' || !record.src) continue;
    const width = toFiniteNumber(record.width, 0);
    const height = toFiniteNumber(record.height, 0);
    if (width <= 0 || height <= 0) continue;
    images.push({ src: record.src, width, height });
  }

  return images;
}

function loadConfig(): MomentsConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    return {
      members: readMembers(parsed.members),
      status: readStatus(parsed.status),
      text: typeof parsed.text === 'string' ? parsed.text : DEFAULT_CONFIG.text,
      images: readImages(parsed.images),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function MomentsTool() {
  const { t } = useAppLanguage();
  const { state: config, setState: setConfig } = useConfigHistory<MomentsConfig>(loadConfig);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const exportSettings = useExportSettings();
  const { ensureExportAgreed, agreementModal } = useExportAgreement();
  const scrollRange = useScrollRange(phoneRef);
  const { message } = AntdApp.useApp();

  usePersistConfig(STORAGE_KEY, config);

  const updateConfig = useMemoizedFn((patch: Partial<MomentsConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  });

  const fillSample = useMemoizedFn(() => {
    setConfig((prev) => ({ ...prev, text: SAMPLE_TEXT }), {
      coalesce: false,
      label: t('填入示例'),
    });
  });

  const clearText = useMemoizedFn(() => {
    setConfig((prev) => ({ ...prev, text: '' }), {
      coalesce: false,
      label: t('清空内容'),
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
        fileName: `${t('file.wechatMoments', { defaultValue: '朋友圈' })}-${formatTimestamp(new Date())}`,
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
      console.error('Failed to export moments post', error);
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
        preview={<MomentsPreview ref={phoneRef} config={config} />}
        settings={
          <SettingsPanel
            config={config}
            onChange={updateConfig}
            onExport={handleExport}
            exporting={exporting}
            exportProgress={exportProgress}
            onFillSample={fillSample}
            onClearText={clearText}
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
