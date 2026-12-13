import { formatFileSize } from '../lib/format';
import { getImageSizeEstimateBytes } from '../lib/videoEstimate';
import type { ExportFormat, ExportImageFormat, ExportResolution } from '../types/export';

import '../styles/export.css';

interface ImageEstimateProps {
  format: ExportFormat;
  resolution: ExportResolution;
}

export default function ImageEstimate({ format, resolution }: ImageEstimateProps) {
  const estimatedSize = getImageSizeEstimateBytes(
    format as ExportImageFormat,
    resolution,
  );

  return (
    <div className="export-estimate">
      <span>预计体积</span>
      <strong>约 {formatFileSize(estimatedSize)}</strong>
    </div>
  );
}
