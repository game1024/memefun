import { tr, useAppLanguage } from '@/i18n';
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
  const { t } = useAppLanguage();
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
        {t(isGif ? '动画时长' : '视频时长')}{' '}
        <strong>{formatDuration(timing.totalSeconds)}</strong>
      </span>
      <span>
        {t('预计体积')}{' '}
        <strong>{t('约 {{size}}', { size: formatFileSize(estimatedSize) })}</strong>
      </span>
    </div>
  );
}

function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(1, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes > 0
    ? tr('{{minutes}} 分 {{seconds}} 秒', { minutes, seconds: rest })
    : tr('{{seconds}} 秒', { seconds });
}
