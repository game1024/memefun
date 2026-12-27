import { Button, InputNumber, Segmented, Slider, Switch } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { motion } from 'motion/react';

import { useAppLanguage } from '@/i18n';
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
import { CROP_SHAPE_OPTIONS } from '../shapes';
import { IMAGE_ACCENT } from '../theme';
import type {
  CropRect,
  CropShape,
  ImageExportFormat,
  LoadedImage,
  RatioPresetId,
  Size,
} from '../types';

const BURST_COLORS = [IMAGE_ACCENT, '#a78bfa', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#c084fc'];

/** Playful one-shot confetti burst fired from the export button on success. */
function ExportBurst() {
  const particles = Array.from({ length: 16 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 16;
    const distance = 44 + (index % 4) * 12;
    const size = index % 3 === 0 ? 7 : 5;
    return {
      id: index,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance - 10,
      rotate: (index % 2 === 0 ? 1 : -1) * (80 + (index % 5) * 40),
      color: BURST_COLORS[index % BURST_COLORS.length] ?? IMAGE_ACCENT,
      size,
      round: index % 4 === 0,
      delay: (index % 4) * 0.02,
    };
  });

  return (
    <div className="image-export-burst" aria-hidden="true">
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className={`image-export-burst-particle${particle.round ? ' is-round' : ''}`}
          style={{
            width: particle.size,
            height: particle.size,
            marginLeft: -particle.size / 2,
            marginTop: -particle.size / 2,
            backgroundColor: particle.color,
          }}
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
          animate={{
            x: particle.dx,
            y: [0, particle.dy, particle.dy + 28],
            scale: [0.5, 1, 0.7],
            opacity: [1, 1, 0],
            rotate: particle.rotate,
          }}
          transition={{ duration: 0.8, delay: particle.delay, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
    </div>
  );
}

/** Minimal outline icon matching each crop shape. */
function ShapeIcon({ shape }: { shape: CropShape }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shape === 'rect' && <rect x="3.5" y="5.5" width="17" height="13" rx="0.5" />}
      {shape === 'rounded' && <rect x="3.5" y="5.5" width="17" height="13" rx="4" />}
      {shape === 'circle' && <circle cx="12" cy="12" r="7.8" />}
      {shape === 'ellipse' && <ellipse cx="12" cy="12" rx="8.8" ry="6.2" />}
      {shape === 'heart' && (
        <path d="M12 20.3C7.2 16.8 3 13.5 3 9.2 3 6.2 5.3 4 8.1 4c1.7 0 3.1 1 3.9 2.5C12.8 5 14.2 4 15.9 4 18.7 4 21 6.2 21 9.2c0 4.3-4.2 7.6-9 11.1Z" />
      )}
    </svg>
  );
}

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
  shape: CropShape;
  cornerRadius: number;
  /** Incremented after each successful export to replay the confetti burst. */
  burstKey: number;
  exporting: boolean;
  onRatioChange: (id: RatioPresetId) => void;
  onResetCrop: () => void;
  onOutputWidthChange: (width: number) => void;
  onOutputHeightChange: (height: number) => void;
  onLockOutputRatioChange: (locked: boolean) => void;
  onScalePreset: (scale: number) => void;
  onFormatChange: (format: ImageExportFormat) => void;
  onShapeChange: (shape: CropShape) => void;
  onCornerRadiusChange: (value: number) => void;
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
  shape,
  cornerRadius,
  burstKey,
  exporting,
  onRatioChange,
  onResetCrop,
  onOutputWidthChange,
  onOutputHeightChange,
  onLockOutputRatioChange,
  onScalePreset,
  onFormatChange,
  onShapeChange,
  onCornerRadiusChange,
  onExport,
}: SettingsPanelProps) {
  const { t } = useAppLanguage();
  const sizeError = image ? validateOutputSize(output.width, output.height) : null;
  const cropIsDefault = !image || (ratioId === 'free' && isFullCrop(crop, image.width, image.height));

  const matchesScale = (scale: number): boolean => {
    if (!image) return false;
    if (output.width !== Math.max(1, Math.round(crop.width * scale))) return false;
    if (lockOutputRatio) return true;
    return output.height === Math.max(1, Math.round(crop.height * scale));
  };

  return (
    <aside className="form-panel image-settings">
      <div className="form-scroll">
        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('image.sourceImage', { defaultValue: '原图' })}</span>
          </div>
          {image ? (
            <div className="image-origin">
              <div className="image-origin-name" title={image.name}>
                {image.name}
              </div>
              <div className="image-origin-meta">
                <span className="image-file-tag">{describeImageType(image.type, image.name)}</span>
                <span className="image-file-tag">
                  {image.width} × {image.height} px
                </span>
                <span className="image-file-tag">{formatFileSize(image.size)}</span>
              </div>
            </div>
          ) : (
            <div className="image-empty-hint">
              {t('还没有选择图片。点击中间区域上传，或把图片拖拽、粘贴到画布中，即可开始裁剪。')}
            </div>
          )}
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('裁剪')}</span>
            <Button
              type="link"
              size="small"
              disabled={!image || cropIsDefault}
              onClick={onResetCrop}
            >
              {t('重置裁剪')}
            </Button>
          </div>
          <div className="field">
            <label className="field-label">{t('比例')}</label>
            <div className="image-ratio-grid">
              {RATIO_OPTIONS.map((option) => {
                const active = ratioId === option.id;
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    className={`image-chip${active ? ' is-active' : ''}`}
                    disabled={!image}
                    aria-pressed={active}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                    onClick={() => onRatioChange(option.id)}
                  >
                    {t(option.label)}
                  </motion.button>
                );
              })}
            </div>
          </div>
          <div className="field">
            <label className="field-label">{t('形状')}</label>
            <div className="image-shape-grid">
              {CROP_SHAPE_OPTIONS.map((option) => {
                const active = shape === option.id;
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    className={`image-chip image-shape-chip${active ? ' is-active' : ''}`}
                    disabled={!image}
                    title={t(option.label)}
                    aria-label={t(option.label)}
                    aria-pressed={active}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                    onClick={() => onShapeChange(option.id)}
                  >
                    <motion.span
                      className="image-shape-chip-icon"
                      animate={{ scale: active ? 1.14 : 1 }}
                      transition={{ type: 'spring', stiffness: 480, damping: 13 }}
                    >
                      <ShapeIcon shape={option.id} />
                    </motion.span>
                    <span className="image-shape-chip-label">{t(option.label)}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
          {shape === 'rounded' && (
            <div className="field image-corner-field">
              <label className="field-label">
                {t('圆角大小')}
                <span className="field-value">{cornerRadius}%</span>
              </label>
              <Slider
                min={0}
                max={50}
                value={cornerRadius}
                disabled={!image}
                tooltip={{ formatter: (value) => `${value}%` }}
                onChange={onCornerRadiusChange}
              />
            </div>
          )}
          <div className="image-crop-stats">
            <span>
              {t('选区')}{' '}
              <b>
                {image ? `${crop.width} × ${crop.height}` : '—'}
              </b>
            </span>
            <span>
              {t('位置')} <b>{image ? `(${crop.x}, ${crop.y})` : '—'}</b>
            </span>
          </div>
          <div className="editor-note">
            {t(
              '拖动选区或手柄调整裁剪，按住 Alt（Mac 为 Option）拖动手柄可从选区中心对称缩放；非矩形形状内切于选区，形状外区域导出为透明（JPG / BMP 为白色）；圆形自动锁定 1:1 比例，切换到其他比例会改为椭圆。',
            )}
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('输出尺寸')}</span>
            <span className="image-lock-toggle">
              <Switch
                size="small"
                checked={lockOutputRatio}
                disabled={!image}
                onChange={onLockOutputRatioChange}
              />
              <span>{t('锁定比例')}</span>
            </span>
          </div>
          <div className="image-size-row">
            <InputNumber
              prefix={<span className="image-field-prefix">{t('宽')}</span>}
              min={1}
              max={MAX_OUTPUT_DIMENSION}
              step={1}
              precision={0}
              changeOnWheel={false}
              disabled={!image}
              value={image ? output.width : null}
              placeholder={image ? undefined : '—'}
              aria-label={t('输出宽度')}
              onChange={(value) => {
                const num = toNumber(value);
                if (num !== null) onOutputWidthChange(num);
              }}
            />
            <span className="image-size-x">×</span>
            <InputNumber
              prefix={<span className="image-field-prefix">{t('高')}</span>}
              min={1}
              max={MAX_OUTPUT_DIMENSION}
              step={1}
              precision={0}
              changeOnWheel={false}
              disabled={!image}
              value={image ? output.height : null}
              placeholder={image ? undefined : '—'}
              aria-label={t('输出高度')}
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
                <motion.button
                  key={scale}
                  type="button"
                  className={`image-chip${active ? ' is-active' : ''}`}
                  disabled={!image}
                  aria-pressed={active}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                  onClick={() => onScalePreset(scale)}
                >
                  {Math.round(scale * 100)}%
                </motion.button>
              );
            })}
          </div>
          <div className="editor-note">
            {t('默认输出等于裁剪尺寸（')}
            <b>100%</b>
            {t('）；百分比按裁剪尺寸缩放，放大超过 100% 会变模糊。')}
          </div>
          {sizeError && <div className="image-error-note">{sizeError}</div>}
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('导出格式')}</span>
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
          <div className="editor-note">{t(FORMAT_NOTES[format])}</div>
        </section>
      </div>

      <div className="form-footer">
        {burstKey > 0 && <ExportBurst key={burstKey} />}
        {image ? (
          <div className="image-export-summary">
            <span>
              {t('输出')}{' '}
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
            <span>{t('上传图片后即可导出')}</span>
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
          {t('导出 {{format}}', { format: FORMAT_LABEL[format] })}
        </Button>
      </div>
    </aside>
  );
}
