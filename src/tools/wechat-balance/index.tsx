import { useRef, useState } from 'react';
import { App as AntdApp } from 'antd';
import { useMemoizedFn } from 'ahooks';

import { useAppLanguage } from '@/i18n';
import ToolWorkspace from '@/shared/components/ToolWorkspace';
import { useExportAgreement } from '@/shared/hooks/useExportAgreement';
import { useExportSettings } from '@/shared/hooks/useExportSettings';
import { useConfigHistory } from '@/shared/hooks/useConfigHistory';
import { usePersistConfig } from '@/shared/hooks/usePersistConfig';
import { exportElement } from '@/shared/lib/exportElement';
import { formatTimestamp } from '@/shared/lib/format';

import { sanitizeBalanceInput } from './balance';
import GuidePanel from './components/GuidePanel';
import SettingsPanel from './components/SettingsPanel';
import WalletPreview from './components/WalletPreview';
import { DEFAULT_CONFIG, STORAGE_KEY } from './defaults';
import type { WalletConfig } from './types';

function loadConfig(): WalletConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;

    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    const balance = parsed.balance;
    if (typeof balance === 'string' || typeof balance === 'number') {
      return { balance: sanitizeBalanceInput(String(balance)) };
    }
    return DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function WechatBalanceTool() {
  const { t } = useAppLanguage();
  const { state: config, setState: setConfig } = useConfigHistory<WalletConfig>(loadConfig);
  const [exporting, setExporting] = useState(false);
  const phoneRef = useRef<HTMLDivElement>(null);
  const exportSettings = useExportSettings();
  const { ensureExportAgreed, agreementModal } = useExportAgreement();
  const { message } = AntdApp.useApp();

  usePersistConfig(STORAGE_KEY, config);

  const updateConfig = useMemoizedFn((patch: Partial<WalletConfig>) => {
    setConfig((prev) => ({
      ...prev,
      ...patch,
      ...(patch.balance !== undefined
        ? { balance: sanitizeBalanceInput(patch.balance) }
        : null),
    }));
  });

  const handleExport = useMemoizedFn(async () => {
    const node = phoneRef.current;
    if (!node) return;
    if (!(await ensureExportAgreed())) return;

    setExporting(true);
    try {
      const result = await exportElement(node, {
        format: exportSettings.imageFormat,
        resolution: exportSettings.resolution,
        fileName: `${t('file.wechatBalance', { defaultValue: '微信零钱' })}-${formatTimestamp(new Date())}`,
      });

      if (result.mime !== result.requestedMime) {
        const actualFormat = result.fileName.split('.').pop()?.toUpperCase() ?? 'PNG';
        message.warning(t('当前浏览器不支持所选格式，已按 {{format}} 导出', { format: actualFormat }));
      } else {
        message.success(t('图片已导出'));
      }
    } catch (error) {
      console.error('Failed to export WeChat balance', error);
      message.error(t('导出失败，请重试'));
    } finally {
      setExporting(false);
    }
  });

  return (
    <>
      <ToolWorkspace
        guide={<GuidePanel />}
        preview={<WalletPreview ref={phoneRef} config={config} />}
        settings={
          <SettingsPanel
            config={config}
            onChange={updateConfig}
            onExport={handleExport}
            exporting={exporting}
            exportFormat={exportSettings.imageFormat}
            exportResolution={exportSettings.resolution}
            onExportFormatChange={exportSettings.setFormat}
            onExportResolutionChange={exportSettings.setResolution}
          />
        }
      />
      {agreementModal}
    </>
  );
}
