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

import FriendsPreview from './components/FriendsPreview';
import GuidePanel from './components/GuidePanel';
import SettingsPanel from './components/SettingsPanel';
import {
  DEFAULT_CONFIG,
  MAX_FRIENDS,
  STORAGE_KEY,
  createFriendId,
  makeSampleFriends,
} from './defaults';
import type { FriendItem, FriendsConfig } from './types';

import './styles.css';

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

function readFriends(value: unknown): FriendItem[] {
  if (!Array.isArray(value)) return DEFAULT_CONFIG.friends;

  const seen = new Set<string>();
  const friends: FriendItem[] = [];

  for (const item of value.slice(0, MAX_FRIENDS)) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;

    let id = typeof record.id === 'string' && record.id ? record.id : createFriendId();
    while (seen.has(id)) id = createFriendId();
    seen.add(id);

    friends.push({
      id,
      name: typeof record.name === 'string' ? record.name : '',
      subtitle: typeof record.subtitle === 'string' ? record.subtitle : '',
      avatar:
        typeof record.avatar === 'string' && record.avatar
          ? record.avatar
          : makePaletteAvatar(friends.length),
    });
  }

  return friends;
}

function loadConfig(): FriendsConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    return {
      status: readStatus(parsed.status),
      wechatUnread: clamp(
        Math.round(toFiniteNumber(parsed.wechatUnread, DEFAULT_CONFIG.wechatUnread)),
        0,
        999,
      ),
      friends: readFriends(parsed.friends),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function WechatFriendsTool() {
  const { t } = useAppLanguage();
  const { state: config, setState: setConfig } = useConfigHistory<FriendsConfig>(loadConfig);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const exportSettings = useExportSettings();
  const { ensureExportAgreed, agreementModal } = useExportAgreement();
  const scrollRange = useScrollRange(phoneRef);
  const { message } = AntdApp.useApp();

  usePersistConfig(STORAGE_KEY, config);

  const updateConfig = useMemoizedFn((patch: Partial<FriendsConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  });

  const fillSample = useMemoizedFn(() => {
    setConfig((prev) => ({ ...prev, friends: makeSampleFriends() }), {
      coalesce: false,
      label: t('填入示例'),
    });
  });

  const clearFriends = useMemoizedFn(() => {
    setConfig((prev) => ({ ...prev, friends: [] }), {
      coalesce: false,
      label: t('清空列表'),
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
        fileName: `${t('file.wechatContacts', { defaultValue: '微信好友列表' })}-${formatTimestamp(new Date())}`,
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
      console.error('Failed to export WeChat friends list', error);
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
        preview={<FriendsPreview ref={phoneRef} config={config} />}
        settings={
          <SettingsPanel
            config={config}
            onChange={updateConfig}
            onExport={handleExport}
            exporting={exporting}
            exportProgress={exportProgress}
            onFillSample={fillSample}
            onClearFriends={clearFriends}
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
