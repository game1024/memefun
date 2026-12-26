import { useMemo, useRef, useState } from 'react';
import { App as AntdApp } from 'antd';
import { useMemoizedFn } from 'ahooks';

import { useAppLanguage } from '@/i18n';
import ToolWorkspace from '@/shared/components/ToolWorkspace';
import { useExportAgreement } from '@/shared/hooks/useExportAgreement';
import { useExportSettings } from '@/shared/hooks/useExportSettings';
import { useConfigHistory } from '@/shared/hooks/useConfigHistory';
import { usePersistConfig } from '@/shared/hooks/usePersistConfig';
import { useScrollRange } from '@/shared/hooks/useScrollRange';
import { exportElement } from '@/shared/lib/exportElement';
import { formatTimestamp } from '@/shared/lib/format';

import GuidePanel from './components/GuidePanel';
import PhonePreview from './components/PhonePreview';
import SettingsPanel from './components/SettingsPanel';
import { DEFAULT_CONFIG, SAMPLE_TEXT, STORAGE_KEY } from './defaults';
import { parseChat } from './parser';
import type { ChatConfig } from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toFiniteNumber(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function loadConfig(): ChatConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    const storedStatus = (parsed.status ?? {}) as Record<string, unknown>;
    const network = storedStatus.network;

    return {
      otherName: asString(parsed.otherName, DEFAULT_CONFIG.otherName),
      myAvatar: asString(parsed.myAvatar, DEFAULT_CONFIG.myAvatar),
      otherAvatar: asString(parsed.otherAvatar, DEFAULT_CONFIG.otherAvatar),
      text: asString(parsed.text, DEFAULT_CONFIG.text),
      status: {
        time: asString(storedStatus.time, DEFAULT_CONFIG.status.time),
        signal: clamp(
          Math.round(toFiniteNumber(storedStatus.signal, DEFAULT_CONFIG.status.signal)),
          1,
          5,
        ),
        network:
          network === '3G' || network === '4G' || network === '5G'
            ? network
            : DEFAULT_CONFIG.status.network,
        battery: clamp(
          Math.round(toFiniteNumber(storedStatus.battery, DEFAULT_CONFIG.status.battery)),
          0,
          100,
        ),
      },
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function PrivateChatTool() {
  const { t } = useAppLanguage();
  const { state: config, setState: setConfig } = useConfigHistory<ChatConfig>(loadConfig);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const exportSettings = useExportSettings();
  const { ensureExportAgreed, agreementModal } = useExportAgreement();
  const scrollRange = useScrollRange(phoneRef);
  const { message } = AntdApp.useApp();

  const items = useMemo(() => parseChat(config.text), [config.text]);

  usePersistConfig(STORAGE_KEY, config);

  const updateConfig = useMemoizedFn((patch: Partial<ChatConfig>) => {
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
        fileName: `${t('微信对话')}-${formatTimestamp(new Date())}`,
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
      console.error('Failed to export chat', error);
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
        preview={<PhonePreview ref={phoneRef} config={config} items={items} />}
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
