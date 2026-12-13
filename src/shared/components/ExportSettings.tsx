import { PictureOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { Segmented } from 'antd';

import type {
  ExportFormat,
  ExportImageFormat,
  ExportMode,
  ExportResolution,
  ExportVideoFormat,
} from '../types/export';

import '../styles/export.css';

const MODE_OPTIONS = [
  {
    value: 'image',
    label: (
      <span className="export-mode-label">
        <PictureOutlined />
        <span>图片</span>
      </span>
    ),
  },
  {
    value: 'video',
    label: (
      <span className="export-mode-label">
        <VideoCameraOutlined />
        <span>视频</span>
      </span>
    ),
  },
];

const IMAGE_FORMAT_OPTIONS = [
  { label: 'PNG', value: 'png' },
  { label: 'JPG', value: 'jpeg' },
  { label: 'WebP', value: 'webp' },
  { label: 'BMP', value: 'bmp' },
];

const VIDEO_FORMAT_OPTIONS = [
  { label: 'MP4', value: 'mp4' },
  { label: 'MOV', value: 'mov' },
  { label: 'MKV', value: 'mkv' },
  { label: 'GIF', value: 'gif' },
  { label: 'WebM', value: 'webm' },
];

const RESOLUTION_OPTIONS = [
  { label: '普清', value: 'standard' },
  { label: '高清', value: 'hd' },
  { label: '超清', value: 'ultra' },
  { label: '原图', value: 'max' },
];

interface ExportSettingsProps {
  mode: ExportMode;
  format: ExportFormat;
  resolution: ExportResolution;
  onModeChange: (mode: ExportMode) => void;
  onFormatChange: (format: ExportFormat) => void;
  onResolutionChange: (resolution: ExportResolution) => void;
}

export default function ExportSettings({
  mode,
  format,
  resolution,
  onModeChange,
  onFormatChange,
  onResolutionChange,
}: ExportSettingsProps) {
  const formatOptions = mode === 'image' ? IMAGE_FORMAT_OPTIONS : VIDEO_FORMAT_OPTIONS;

  return (
    <div className="export-settings">
      <div className="export-setting-field export-mode-field">
        <span className="export-setting-label">导出类型</span>
        <div className="export-mode-control">
          <Segmented
            block
            size="large"
            options={MODE_OPTIONS}
            value={mode}
            onChange={(value) => onModeChange(value as ExportMode)}
          />
          <span className="export-promo-tag export-promo-tag--corner">限时免费</span>
        </div>
      </div>
      <div className="export-setting-field">
        <span className="export-setting-label">格式</span>
        <Segmented
          block
          size="small"
          options={formatOptions}
          value={format}
          onChange={(value) =>
            onFormatChange(value as ExportImageFormat | ExportVideoFormat)
          }
        />
      </div>
      <div className="export-setting-field">
        <span className="export-setting-label">清晰度</span>
        <Segmented
          block
          size="small"
          options={RESOLUTION_OPTIONS}
          value={resolution}
          onChange={(value) => onResolutionChange(value as ExportResolution)}
        />
      </div>
    </div>
  );
}
