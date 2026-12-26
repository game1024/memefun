import { useAppLanguage } from '@/i18n';
import { formatFileSize } from '../lib/format';
import { getImageSizeEstimateBytes } from '../lib/videoEstimate';
import type { ExportFormat, ExportImageFormat, ExportResolution } from '../types/export';

import '../styles/export.css';

interface ImageEstimateProps {
  format: ExportFormat;
  resolution: ExportResolution;
}

export default function ImageEstimate({ format, resolution }: ImageEstimateProps) {
  const { t } = useAppLanguage();
  const estimatedSize = getImageSizeEstimateBytes(
    format as ExportImageFormat,
    resolution,
  );

  return (
    <div className="export-estimate">
      <span>{t('预计体积')}</span>
      <strong>{t('约 {{size}}', { size: formatFileSize(estimatedSize) })}</strong>
    </div>
  );
}
