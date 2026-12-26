import { Button, Input } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import type { ExportFormat, ExportResolution } from '@/shared/types/export';

import type { WalletConfig } from '../types';

interface SettingsPanelProps {
  config: WalletConfig;
  onChange: (patch: Partial<WalletConfig>) => void;
  onExport: () => void;
  exporting: boolean;
  exportFormat: ExportFormat;
  exportResolution: ExportResolution;
  onExportFormatChange: (format: ExportFormat) => void;
  onExportResolutionChange: (resolution: ExportResolution) => void;
}

export default function SettingsPanel({
  config,
  onChange,
  onExport,
  exporting,
  exportFormat,
  exportResolution,
  onExportFormatChange,
  onExportResolutionChange,
}: SettingsPanelProps) {
  const { t } = useAppLanguage();

  return (
    <aside className="form-panel">
      <div className="form-scroll">
        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('零钱余额')}</span>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="wcb-balance-input">
              {t('余额')}
            </label>
            <Input
              id="wcb-balance-input"
              size="large"
              prefix="¥"
              value={config.balance}
              placeholder="100.00"
              inputMode="decimal"
              autoComplete="off"
              onChange={(event) => onChange({ balance: event.target.value })}
            />
          </div>
          <div className="editor-note">
            {t(
              '输入余额后实时更新预览，最多保留两位小数，大额会自动添加千分位；留空时显示 ¥0.00。',
            )}
          </div>
        </section>
      </div>

      <div className="form-footer">
        <ExportSettings
          imageOnly
          format={exportFormat}
          resolution={exportResolution}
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
          {t('导出图片')}
        </Button>
        <ImageEstimate format={exportFormat} resolution={exportResolution} />
      </div>
    </aside>
  );
}
