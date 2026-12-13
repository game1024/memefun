import { formatFileSize } from '../lib/format';
import {
  getGifSizeEstimateBytes,
  getVideoSizeEstimateBytes,
  getVideoTiming,
} from '../lib/videoEstimate';
import type { ExportFormat, ExportResolution, ExportVideoFormat } from '../types/export';

import '../styles/export.css';

interface VideoEstimateProps {
  format: ExportFormat;
  resolution: ExportResolution;
  /** Chat body scroll distance in CSS pixels. */
  scrollRange: number;
}

export default function VideoEstimate({
  format,
  resolution,
  scrollRange,
}: VideoEstimateProps) {
  const timing = getVideoTiming(scrollRange);
  const isGif = format === 'gif';
  const estimatedSize = isGif
    ? getGifSizeEstimateBytes(resolution, timing.totalSeconds)
    : getVideoSizeEstimateBytes(
        format as ExportVideoFormat,
        resolution,
        timing.totalSeconds,
      );

  return (
    <div className="export-estimate">
      <span>
        {isGif ? '动画时长' : '视频时长'}{' '}
        <strong>{formatDuration(timing.totalSeconds)}</strong>
      </span>
      <span>
        预计体积 <strong>约 {formatFileSize(estimatedSize)}</strong>
      </span>
    </div>
  );
}

function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(1, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes > 0 ? `${minutes} 分 ${rest} 秒` : `${seconds} 秒`;
}

