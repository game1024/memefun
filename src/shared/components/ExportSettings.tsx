import { PictureOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { Segmented } from 'antd';

import { useAppLanguage } from '@/i18n';
import type {
  ExportFormat,
  ExportImageFormat,
  ExportMode,
  ExportResolution,
  ExportVideoFormat,
} from '../types/export';

import '../styles/export.css';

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

const RESOLUTION_VALUES: { labelKey: string; value: ExportResolution }[] = [
  { labelKey: '普清', value: 'standard' },
  { labelKey: '高清', value: 'hd' },
  { labelKey: '超清', value: 'ultra' },
  { labelKey: '原图', value: 'max' },
];

interface ExportSettingsProps {
  mode?: ExportMode;
  /** Show image formats only and hide the image/video mode switch. */
  imageOnly?: boolean;
  format: ExportFormat;
  resolution: ExportResolution;
  onModeChange?: (mode: ExportMode) => void;
  onFormatChange: (format: ExportFormat) => void;
  onResolutionChange: (resolution: ExportResolution) => void;
}

export default function ExportSettings({
  mode,
  imageOnly = false,
  format,
  resolution,
  onModeChange,
  onFormatChange,
  onResolutionChange,
}: ExportSettingsProps) {
  const { t } = useAppLanguage();
  const formatOptions =
    imageOnly || mode === 'image' ? IMAGE_FORMAT_OPTIONS : VIDEO_FORMAT_OPTIONS;
  const modeOptions = [
    {
      value: 'image',
      label: (
        <span className="export-mode-label">
          <PictureOutlined />
          <span>{t('图片')}</span>
        </span>
      ),
    },
    {
      value: 'video',
      label: (
        <span className="export-mode-label">
          <VideoCameraOutlined />
          <span>{t('视频')}</span>
        </span>
      ),
    },
  ];
  const resolutionOptions = RESOLUTION_VALUES.map((option) => ({
    label: t(option.labelKey),
    value: option.value,
  }));

  return (
    <div className="export-settings">
      {!imageOnly && (
        <div className="export-setting-field export-mode-field">
          <span className="export-setting-label">{t('导出类型')}</span>
          <Segmented
            block
            size="large"
            options={modeOptions}
            value={mode}
            onChange={(value) => onModeChange?.(value as ExportMode)}
          />
        </div>
      )}
      <div className="export-setting-field">
        <span className="export-setting-label">{t('格式')}</span>
        <Segmented
          block
          size="middle"
          options={formatOptions}
          value={format}
          onChange={(value) =>
            onFormatChange(value as ExportImageFormat | ExportVideoFormat)
          }
        />
      </div>
      <div className="export-setting-field">
        <span className="export-setting-label">{t('清晰度')}</span>
        <Segmented
          block
          size="middle"
          options={resolutionOptions}
          value={resolution}
          onChange={(value) => onResolutionChange(value as ExportResolution)}
        />
      </div>
    </div>
  );
}
