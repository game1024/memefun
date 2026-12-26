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
import { makePaletteAvatar } from '@/shared/lib/avatar';
import { exportElement } from '@/shared/lib/exportElement';
import { formatTimestamp } from '@/shared/lib/format';
import type { PhoneStatus } from '@/shared/types/phone';

import GuidePanel from './components/GuidePanel';
import GroupPreview from './components/GroupPreview';
import SettingsPanel from './components/SettingsPanel';
import {
  DEFAULT_CONFIG,
  SAMPLE_TEXT,
  STORAGE_KEY,
  migrateLegacyDefaults,
} from './defaults';
import { parseGroupChat } from './parser';
import type { GroupChatConfig, GroupMember } from './types';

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

function readMembers(value: unknown): GroupMember[] {
  if (!Array.isArray(value)) return DEFAULT_CONFIG.members;

  const seen = new Set<string>();
  const members: GroupMember[] = [];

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

  if (members.length === 0) return DEFAULT_CONFIG.members;
  if (!members.some((member) => member.letter === 'A')) {
    members.unshift({ letter: 'A', name: '我', avatar: makePaletteAvatar(0) });
  }
  return members;
}

function loadConfig(): GroupChatConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    return migrateLegacyDefaults({
      groupName:
        typeof parsed.groupName === 'string' ? parsed.groupName : DEFAULT_CONFIG.groupName,
      memberCount: clamp(
        Math.round(toFiniteNumber(parsed.memberCount, DEFAULT_CONFIG.memberCount)),
        1,
        500,
      ),
      members: readMembers(parsed.members),
      status: readStatus(parsed.status),
      text: typeof parsed.text === 'string' ? parsed.text : DEFAULT_CONFIG.text,
    });
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function GroupChatTool() {
  const { t } = useAppLanguage();
  const { state: config, setState: setConfig } = useConfigHistory<GroupChatConfig>(loadConfig);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const exportSettings = useExportSettings();
  const { ensureExportAgreed, agreementModal } = useExportAgreement();
  const scrollRange = useScrollRange(phoneRef);
  const { message } = AntdApp.useApp();

  const items = useMemo(() => parseGroupChat(config.text), [config.text]);

  usePersistConfig(STORAGE_KEY, config);

  const updateConfig = useMemoizedFn((patch: Partial<GroupChatConfig>) => {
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
        fileName: `${t('file.wechatGroupChat', { defaultValue: '微信群聊' })}-${formatTimestamp(new Date())}`,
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
      console.error('Failed to export group chat', error);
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
        preview={<GroupPreview ref={phoneRef} config={config} items={items} />}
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
