import { Button, InputNumber, Segmented, Switch } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';

import { formatFileSize } from '@/shared/lib/format';

import {
  MAX_OUTPUT_DIMENSION,
  RATIO_OPTIONS,
  isFullCrop,
  validateOutputSize,
} from '../crop';
import { isImageExportFormat } from '../defaults';
import {
  FORMAT_LABEL,
  describeImageType,
  formatQualitySummary,
} from '../exportImage';
import type {
  CropRect,
  ImageExportFormat,
  LoadedImage,
  RatioPresetId,
  Size,
} from '../types';

const FORMAT_OPTIONS: Array<{ label: string; value: ImageExportFormat }> = [
  { label: 'PNG', value: 'png' },
  { label: 'JPG', value: 'jpeg' },
  { label: 'WebP', value: 'webp' },
  { label: 'AVIF', value: 'avif' },
  { label: 'GIF', value: 'gif' },
  { label: 'BMP', value: 'bmp' },
];

const FORMAT_NOTES: Record<ImageExportFormat, string> = {
  png: 'PNG 无损压缩，支持透明背景，文件体积通常较大。',
  jpeg: 'JPG 以 100% 质量导出，文件体积小；不支持透明，透明区域会填充为白色。',
  webp: 'WebP 以 100% 质量导出，文件体积更小并支持透明背景。',
  avif: 'AVIF 以 100% 质量导出，压缩率最高并支持透明背景；首次导出需加载 WebAssembly 编码器，大图编码可能需要几秒。',
  gif: 'GIF 为静态单帧、最多 256 色（支持 1 位透明），适合扁平图形或表情包，照片可能出现色带。',
  bmp: 'BMP 为未压缩 24 位位图，文件体积较大，不支持透明，透明区域会填充为白色。',
};

const SCALE_PRESETS = [1, 0.75, 0.5, 0.25];

interface SettingsPanelProps {
  image: LoadedImage | null;
  crop: CropRect;
  ratioId: RatioPresetId;
  output: Size;
  lockOutputRatio: boolean;
  format: ImageExportFormat;
  exporting: boolean;
  onRatioChange: (id: RatioPresetId) => void;
  onResetCrop: () => void;
  onOutputWidthChange: (width: number) => void;
  onOutputHeightChange: (height: number) => void;
  onLockOutputRatioChange: (locked: boolean) => void;
  onScalePreset: (scale: number) => void;
  onFormatChange: (format: ImageExportFormat) => void;
  onExport: () => void;
}

function toNumber(value: number | string | null): number | null {
  if (value === null || value === '') return null;
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : null;
}

export default function SettingsPanel({
  image,
  crop,
  ratioId,
  output,
  lockOutputRatio,
  format,
  exporting,
  onRatioChange,
  onResetCrop,
  onOutputWidthChange,
  onOutputHeightChange,
  onLockOutputRatioChange,
  onScalePreset,
  onFormatChange,
  onExport,
}: SettingsPanelProps) {
  const sizeError = image ? validateOutputSize(output.width, output.height) : null;
  const cropIsDefault = !image || (ratioId === 'free' && isFullCrop(crop, image.width, image.height));

  const matchesScale = (scale: number): boolean => {
    if (!image) return false;
    if (output.width !== Math.max(1, Math.round(crop.width * scale))) return false;
    if (lockOutputRatio) return true;
    return output.height === Math.max(1, Math.round(crop.height * scale));
  };

  return (
    <aside className="form-panel">
      <div className="form-scroll">
        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">原图</span>
          </div>
          {image ? (
            <dl className="image-info-list">
              <dt>文件名</dt>
              <dd title={image.name}>{image.name}</dd>
              <dt>尺寸</dt>
              <dd>
                {image.width} × {image.height} px
              </dd>
              <dt>格式</dt>
              <dd>{describeImageType(image.type, image.name)}</dd>
              <dt>大小</dt>
              <dd>{formatFileSize(image.size)}</dd>
            </dl>
          ) : (
            <div className="image-empty-hint">
              还没有选择图片。点击中间区域上传，或把图片拖拽、粘贴到画布中，即可开始裁剪。
            </div>
          )}
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">裁剪</span>
            <Button
              type="link"
              size="small"
              disabled={!image || cropIsDefault}
              onClick={onResetCrop}
            >
              重置裁剪
            </Button>
          </div>
          <div className="field">
            <label className="field-label">比例</label>
            <div className="image-ratio-grid">
              {RATIO_OPTIONS.map((option) => {
                const active = ratioId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`image-chip${active ? ' is-active' : ''}`}
                    disabled={!image}
                    aria-pressed={active}
                    onClick={() => onRatioChange(option.id)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="image-crop-stats">
            <span>
              选区{' '}
              <b>
                {image ? `${crop.width} × ${crop.height}` : '—'}
              </b>
            </span>
            <span>
              位置 <b>{image ? `(${crop.x}, ${crop.y})` : '—'}</b>
            </span>
          </div>
          <div className="editor-note">
            在画布中拖动选区内部移动位置，拖动 8 个手柄改变大小，也可用 ← ↑ ↓ → 微调（快捷键说明见预览区右侧）；选区铺满整图时需先缩小才能移动；切换比例会在整张图片内居中取最大选区，固定比例下缩放自动保持比例。
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">输出尺寸</span>
            <span className="image-lock-toggle">
              <Switch
                size="small"
                checked={lockOutputRatio}
                disabled={!image}
                onChange={onLockOutputRatioChange}
              />
              <span>锁定比例</span>
            </span>
          </div>
          <div className="image-size-row">
            <InputNumber
              prefix={<span className="image-field-prefix">宽</span>}
              min={1}
              max={MAX_OUTPUT_DIMENSION}
              step={1}
              precision={0}
              changeOnWheel={false}
              disabled={!image}
              value={image ? output.width : null}
              placeholder={image ? undefined : '—'}
              aria-label="输出宽度"
              onChange={(value) => {
                const num = toNumber(value);
                if (num !== null) onOutputWidthChange(num);
              }}
            />
            <span className="image-size-x">×</span>
            <InputNumber
              prefix={<span className="image-field-prefix">高</span>}
              min={1}
              max={MAX_OUTPUT_DIMENSION}
              step={1}
              precision={0}
              changeOnWheel={false}
              disabled={!image}
              value={image ? output.height : null}
              placeholder={image ? undefined : '—'}
              aria-label="输出高度"
              onChange={(value) => {
                const num = toNumber(value);
                if (num !== null) onOutputHeightChange(num);
              }}
            />
          </div>
          <div className="image-scale-row">
            {SCALE_PRESETS.map((scale) => {
              const active = image !== null && matchesScale(scale);
              return (
                <button
                  key={scale}
                  type="button"
                  className={`image-chip${active ? ' is-active' : ''}`}
                  disabled={!image}
                  aria-pressed={active}
                  onClick={() => onScalePreset(scale)}
                >
                  {Math.round(scale * 100)}%
                </button>
              );
            })}
          </div>
          <div className="editor-note">
            默认输出尺寸等于裁剪区域（<b>100%</b>）；百分比按裁剪区域的像素尺寸缩放，放大超过 100% 会损失清晰度。
          </div>
          {sizeError && <div className="image-error-note">{sizeError}</div>}
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">导出格式</span>
          </div>
          <Segmented
            block
            size="middle"
            options={FORMAT_OPTIONS}
            value={format}
            onChange={(value) => {
              if (isImageExportFormat(value)) onFormatChange(value);
            }}
          />
          <div className="editor-note">{FORMAT_NOTES[format]}</div>
        </section>
      </div>

      <div className="form-footer">
        {image ? (
          <div className="image-export-summary">
            <span>
              输出{' '}
              <strong>
                {output.width} × {output.height}
              </strong>
            </span>
            <span>
              {FORMAT_LABEL[format]} · {formatQualitySummary(format)}
            </span>
          </div>
        ) : (
          <div className="image-export-summary">
            <span>上传图片后即可导出</span>
            <span>{FORMAT_LABEL[format]}</span>
          </div>
        )}
        <Button
          type="primary"
          size="large"
          block
          icon={<DownloadOutlined />}
          loading={exporting}
          disabled={!image || !!sizeError}
          onClick={onExport}
        >
          导出 {FORMAT_LABEL[format]}
        </Button>
      </div>
    </aside>
  );
}
