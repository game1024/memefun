import { Button } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import type {
  ExportFormat,
  ExportImageFormat,
  ExportResolution,
} from '@/shared/types/export';

import '../styles.css';

interface ExportPanelProps {
  exporting: boolean;
  exportFormat: ExportImageFormat;
  exportResolution: ExportResolution;
  onExport: () => void;
  onExportFormatChange: (format: ExportFormat) => void;
  onExportResolutionChange: (resolution: ExportResolution) => void;
}

export default function ExportPanel({
  exporting,
  exportFormat,
  exportResolution,
  onExport,
  onExportFormatChange,
  onExportResolutionChange,
}: ExportPanelProps) {
  const { t } = useAppLanguage();

  return (
    <aside className="form-panel meme-export-panel">
      <div className="form-scroll">
        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('导出设置')}</span>
          </div>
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
            {t('导出表情包')}
          </Button>
          <ImageEstimate format={exportFormat} resolution={exportResolution} />
        </section>

        <div className="editor-note">
          {t(
            '点击预览中的文字即可直接编辑；选中部分文字后，可在预览上方设置字体、字号、粗体、斜体、下划线和删除线；按住文字拖动可调整位置。修改会自动保存在浏览器本地。',
          )}
        </div>
      </div>
    </aside>
  );
}
