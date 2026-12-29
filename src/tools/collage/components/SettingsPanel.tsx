import { Button, Segmented, Slider } from 'antd';
import {
  CheckOutlined,
  CloseOutlined,
  DownloadOutlined,
  HolderOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { motion } from 'motion/react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { useAppLanguage } from '@/i18n';

import {
  BACKGROUND_PRESETS,
  FORMAT_LABEL,
  MAX_GAP,
  MAX_MARGIN,
  MAX_RADIUS,
  RATIO_OPTIONS,
  RESOLUTION_OPTIONS,
  getRatio,
  isCollageExportFormat,
} from '../defaults';
import type { StitchLayout } from '../render';
import { isResizableTemplate } from '../resize';
import {
  HEART_PATH_DATA,
  MIN_COLLAGE_IMAGES,
  type CollageTemplate,
} from '../templates';
import {
  MAX_COLLAGE_IMAGES,
  type CanvasRatio,
  type CollageFit,
  type CollageImage,
  type CollageSettings,
  type Size,
  type StitchDirection,
} from '../types';

const FORMAT_OPTIONS: Array<{ label: string; value: 'png' | 'jpeg' | 'webp' }> = [
  { label: 'PNG', value: 'png' },
  { label: 'JPG', value: 'jpeg' },
  { label: 'WebP', value: 'webp' },
];

const FIT_OPTIONS: Array<{ label: string; value: CollageFit }> = [
  { label: '填满格子', value: 'cover' },
  { label: '完整显示', value: 'contain' },
];

interface SettingsPanelProps {
  images: CollageImage[];
  template: CollageTemplate | null;
  templates: CollageTemplate[];
  stitchLayout: StitchLayout | null;
  settings: CollageSettings;
  outputSize: Size | null;
  selectedIndex: number | null;
  loading: boolean;
  exporting: boolean;
  onChooseFiles: () => void;
  onRemoveImage: (id: string) => void;
  onSelectImage: (index: number | null) => void;
  onReorderImages: (activeId: string, overId: string) => void;
  onSettingsChange: (patch: Partial<CollageSettings>) => void;
  onExport: () => void;
}

/** Miniature bracket-framed ratio icon (reference style). */
function RatioGlyph({ ratio }: { ratio: CanvasRatio }) {
  const maxW = 30;
  const maxH = 26;
  const w = Math.max(22, Math.min(maxW, Math.round(maxH * (ratio.width / ratio.height))));
  const h = Math.max(18, Math.min(maxH, Math.round(maxW * (ratio.height / ratio.width))));
  const c = 4.5;
  const d = [
    `M2 ${2 + c}V2h${c}`,
    `M${w - c - 2} 2h${c}v${c}`,
    `M${w - 2} ${h - 2 - c}v${c}h-${c}`,
    `M${c + 2} ${h - 2}H2v-${c}`,
  ].join(' ');
  return (
    <span className="collage-ratio-glyph" aria-hidden="true">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
        <path
          d={d}
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="collage-ratio-glyph-label">{ratio.id}</span>
    </span>
  );
}

/** Miniature wireframe of a template drawn from the same cells as the canvas. */
function TemplateGlyph({ template, ratio }: { template: CollageTemplate; ratio: CanvasRatio }) {
  const height = (100 * ratio.height) / ratio.width;
  return (
    <svg
      className="collage-template-svg"
      viewBox={`0 0 100 ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      {template.cells.map((cell, index) => {
        if (cell.kind === 'rect') {
          return (
            <rect
              key={index}
              className="collage-glyph-cell"
              x={cell.x * 100}
              y={cell.y * height}
              width={cell.w * 100}
              height={cell.h * height}
              rx={1.6}
            />
          );
        }
        if (cell.kind === 'poly') {
          return (
            <polygon
              key={index}
              className="collage-glyph-cell"
              points={cell.points.map(([x, y]) => `${x * 100},${y * height}`).join(' ')}
            />
          );
        }
        return (
          <path
            key={index}
            className="collage-glyph-cell collage-glyph-heart"
            d={HEART_PATH_DATA[cell.heart]}
            transform={`translate(${cell.x * 100} ${cell.y * height}) scale(${cell.w} ${(cell.h * height) / 100})`}
          />
        );
      })}
    </svg>
  );
}

function StitchGlyph({ direction }: { direction: StitchDirection }) {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" fill="none" aria-hidden="true">
      {direction === 'vertical' ? (
        <>
          <rect x="5" y="3" width="22" height="11" rx="3" fill="currentColor" opacity="0.9" />
          <rect x="5" y="18" width="22" height="11" rx="3" fill="currentColor" opacity="0.45" />
        </>
      ) : (
        <>
          <rect x="3" y="6" width="11" height="20" rx="3" fill="currentColor" opacity="0.9" />
          <rect x="18" y="6" width="11" height="20" rx="3" fill="currentColor" opacity="0.45" />
        </>
      )}
    </svg>
  );
}

interface SortableThumbProps {
  image: CollageImage;
  index: number;
  selected: boolean;
  onRemove: (id: string) => void;
  onSelect: (index: number | null) => void;
}

function SortableThumb({ image, index, selected, onRemove, onSelect }: SortableThumbProps) {
  const { t } = useAppLanguage();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: image.id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`collage-thumb${isDragging ? ' is-dragging' : ''}${selected ? ' is-selected' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        type="button"
        className="collage-thumb-select"
        aria-pressed={selected}
        aria-label={t('选中第 {{index}} 张图片', { index: index + 1 })}
        onClick={() => onSelect(selected ? null : index)}
      >
        <img
          className="collage-thumb-img"
          src={image.url}
          alt={t('第 {{index}} 张图片：{{name}}', { index: index + 1, name: image.name })}
          draggable={false}
        />
      </button>
      <span className="collage-thumb-index" aria-hidden="true">
        {index + 1}
      </span>
      <button
        type="button"
        className="collage-thumb-drag"
        aria-label={t('拖动排序：第 {{index}} 张图片', { index: index + 1 })}
        title={t('拖动调整顺序（聚焦后按空格 + 方向键）')}
        {...attributes}
        {...listeners}
      >
        <HolderOutlined />
      </button>
      <button
        type="button"
        className="collage-thumb-remove"
        aria-label={t('移除第 {{index}} 张图片', { index: index + 1 })}
        onClick={() => onRemove(image.id)}
      >
        <CloseOutlined />
      </button>
    </div>
  );
}

export default function SettingsPanel({
  images,
  template,
  templates,
  stitchLayout,
  settings,
  outputSize,
  selectedIndex,
  loading,
  exporting,
  onChooseFiles,
  onRemoveImage,
  onSelectImage,
  onReorderImages,
  onSettingsChange,
  onExport,
}: SettingsPanelProps) {
  const { t } = useAppLanguage();
  const imageIds = images.map((image) => image.id);
  const ratio = getRatio(settings.ratioId);
  const backgroundPreset = BACKGROUND_PRESETS.find(
    (preset) => preset.value === settings.background,
  );
  const isCollage = settings.mode === 'collage';
  const activeTemplateIndex = template
    ? templates.findIndex((item) => item.id === template.id)
    : -1;
  const resizableTemplate = template != null && isResizableTemplate(template);
  const customized =
    resizableTemplate && settings.customCells != null && template?.id === settings.templateId;

  const sensors = useSensors(
    // Require a small movement before dragging so clicks on the handle still work normally.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const imagePosition = (id: UniqueIdentifier) => imageIds.indexOf(String(id)) + 1;

  const accessibility = {
    screenReaderInstructions: {
      draggable: t('按空格键拿起图片，使用方向键移动，再次按空格键放下，按 Esc 键取消。'),
    },
    announcements: {
      onDragStart: ({ active }: { active: { id: UniqueIdentifier } }) =>
        t('已拿起第 {{index}} 张图片。', { index: imagePosition(active.id) }),
      onDragOver: ({
        active,
        over,
      }: {
        active: { id: UniqueIdentifier };
        over: { id: UniqueIdentifier } | null;
      }) =>
        over
          ? t('第 {{from}} 张图片移动到第 {{to}} 位。', {
              from: imagePosition(active.id),
              to: imagePosition(over.id),
            })
          : undefined,
      onDragEnd: ({
        active,
        over,
      }: {
        active: { id: UniqueIdentifier };
        over: { id: UniqueIdentifier } | null;
      }) =>
        over
          ? t('第 {{from}} 张图片已放到第 {{to}} 位。', {
              from: imagePosition(active.id),
              to: imagePosition(over.id),
            })
          : t('已放下第 {{index}} 张图片。', { index: imagePosition(active.id) }),
      onDragCancel: ({ active }: { active: { id: UniqueIdentifier } }) =>
        t('已取消移动第 {{index}} 张图片。', { index: imagePosition(active.id) }),
    },
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onReorderImages(String(active.id), String(over.id));
  };

  return (
    <aside className="form-panel collage-settings">
      <div className="form-scroll">
        <div className="collage-mode-switch">
          <Segmented
            block
            size="large"
            className="collage-mode-segmented"
            value={settings.mode}
            options={[
              { label: t('拼图'), value: 'collage' },
              { label: t('长图拼接'), value: 'stitch' },
            ]}
            onChange={(value) => {
              if (value === 'collage' || value === 'stitch') onSettingsChange({ mode: value });
            }}
          />
        </div>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('图片')}</span>
            <span className="collage-count-tag">
              {images.length} / {MAX_COLLAGE_IMAGES}
            </span>
          </div>
          {images.length === 0 ? (
            <div className="collage-empty-hint">
              {t('还没有图片，点击中间区域或右上角「选择图片」添加，支持一次选择多张。')}
            </div>
          ) : (
            <>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
                accessibility={accessibility}
              >
                <SortableContext items={imageIds} strategy={rectSortingStrategy}>
                  <div className="collage-thumbs">
                    {images.map((image, index) => (
                      <SortableThumb
                        key={image.id}
                        image={image}
                        index={index}
                        selected={selectedIndex === index}
                        onRemove={onRemoveImage}
                        onSelect={onSelectImage}
                      />
                    ))}
                    {images.length < MAX_COLLAGE_IMAGES && (
                      <button
                        type="button"
                        className="collage-thumb-add"
                        disabled={loading}
                        onClick={onChooseFiles}
                      >
                        <PlusOutlined />
                        <span>{t('添加')}</span>
                      </button>
                    )}
                  </div>
                </SortableContext>
              </DndContext>
              <div className="editor-note">
                {t(
                  '点击缩略图或画布中的格子可选中图片；拖动左下角手柄或在画布中拖动可调整顺序，点击右上角 × 移除；图片仅保留在当前页面。',
                )}
              </div>
            </>
          )}
        </section>

        {isCollage ? (
          <>
            <section className="panel-section">
              <div className="panel-section-head">
                <span className="panel-section-title">{t('比例')}</span>
              </div>
              <div className="collage-ratio-row" role="group" aria-label={t('比例')}>
                {RATIO_OPTIONS.map((option) => {
                  const active = settings.ratioId === option.id;
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      className={`collage-ratio-chip${active ? ' is-active' : ''}`}
                      aria-pressed={active}
                      aria-label={t('画布比例 {{ratio}}', { ratio: option.id })}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onSettingsChange({ ratioId: option.id })}
                    >
                      <RatioGlyph ratio={option} />
                    </motion.button>
                  );
                })}
              </div>
            </section>

            <section className="panel-section">
              <div className="panel-section-head">
                <span className="panel-section-title">{t('布局')}</span>
                <span className="collage-section-tools">
                  {customized && (
                    <Button
                      size="small"
                      className="collage-reset-split"
                      onClick={() => onSettingsChange({ customCells: null })}
                    >
                      {t('重置分割')}
                    </Button>
                  )}
                  {activeTemplateIndex >= 0 && templates.length > 0 && (
                    <span className="collage-section-tag">
                      {activeTemplateIndex + 1} / {templates.length}
                    </span>
                  )}
                </span>
              </div>
              {images.length === 0 ? (
                <div className="collage-empty-hint">
                  {t('添加图片后，这里会列出与图片数量对应的布局。')}
                </div>
              ) : images.length < MIN_COLLAGE_IMAGES ? (
                <div className="collage-empty-hint">
                  {t('当前只有 1 张图片，将直接铺满画布；再添加 1 张即可选择拼图布局。')}
                </div>
              ) : templates.length === 0 ? (
                <div className="collage-empty-hint">
                  {t('当前图片数量没有可用布局，请调整图片数量（支持 2–9 张）。')}
                </div>
              ) : (
                <>
                  <div
                    className="collage-template-grid"
                    role="group"
                    aria-label={t('布局')}
                  >
                    {templates.map((item, index) => {
                      const active = template?.id === item.id;
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          className={`collage-template-chip${active ? ' is-active' : ''}`}
                          aria-pressed={active}
                          aria-label={t('布局 {{index}}', { index: index + 1 })}
                          title={t('布局 {{index}}', { index: index + 1 })}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => onSettingsChange({ templateId: item.id, customCells: null })}
                        >
                          <span
                            className="collage-template-thumb"
                            style={{ aspectRatio: `${ratio.width} / ${ratio.height}` }}
                          >
                            <TemplateGlyph template={item} ratio={ratio} />
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                  {template && (
                    <div className="collage-layout-foot">
                      <div className="editor-note">
                        {resizableTemplate
                          ? customized
                            ? t('已调整格子尺寸：拖动格子之间的分割线可继续调整行高 / 列宽。')
                            : t('拖动格子之间的分割线可调整行高 / 列宽：同一行的格子高度同步变化，同一列的格子宽度同步变化。')
                          : t('当前模板包含叠加、爱心或风车格子，不支持调整格子尺寸。')}
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>

            <section className="panel-section">
              <div className="panel-section-head">
                <span className="panel-section-title">{t('样式')}</span>
              </div>
              <div className="field collage-slider-field">
                <label className="field-label">
                  {t('间距')}
                  <span className="field-value">{settings.gap}%</span>
                </label>
                <Slider
                  min={0}
                  max={MAX_GAP}
                  step={0.5}
                  value={settings.gap}
                  tooltip={{ formatter: (value) => `${value}%` }}
                  onChange={(value) => onSettingsChange({ gap: value })}
                />
              </div>
              <div className="field collage-slider-field">
                <label className="field-label">
                  {t('外边距')}
                  <span className="field-value">{settings.margin}%</span>
                </label>
                <Slider
                  min={0}
                  max={MAX_MARGIN}
                  step={0.5}
                  value={settings.margin}
                  tooltip={{ formatter: (value) => `${value}%` }}
                  onChange={(value) => onSettingsChange({ margin: value })}
                />
              </div>
              <div className="field collage-slider-field">
                <label className="field-label">
                  {t('圆角')}
                  <span className="field-value">{settings.radius}%</span>
                </label>
                <Slider
                  min={0}
                  max={MAX_RADIUS}
                  step={1}
                  value={settings.radius}
                  tooltip={{ formatter: (value) => `${value}%` }}
                  onChange={(value) => onSettingsChange({ radius: value })}
                />
              </div>
              <div className="field">
                <label className="field-label">
                  {t('背景色')}
                  <span className="field-value">
                    {backgroundPreset ? t(backgroundPreset.label) : ''}
                  </span>
                </label>
                <div className="collage-swatches" role="group" aria-label={t('背景色')}>
                  {BACKGROUND_PRESETS.map((preset) => {
                    const active = settings.background === preset.value;
                    return (
                      <motion.button
                        key={preset.value}
                        type="button"
                        className={`collage-swatch${active ? ' is-active' : ''}${preset.dark ? ' is-dark' : ''}`}
                        style={{ backgroundColor: preset.value }}
                        aria-label={t(preset.label)}
                        title={t(preset.label)}
                        aria-pressed={active}
                        whileTap={{ scale: 0.88 }}
                        onClick={() => onSettingsChange({ background: preset.value })}
                      >
                        {active && <CheckOutlined />}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
              <div className="field">
                <label className="field-label">{t('图片适应')}</label>
                <Segmented
                  block
                  size="middle"
                  value={settings.fit}
                  options={FIT_OPTIONS.map((option) => ({
                    label: t(option.label),
                    value: option.value,
                  }))}
                  onChange={(value) => {
                    if (value === 'cover' || value === 'contain') onSettingsChange({ fit: value });
                  }}
                />
                <div className="editor-note">
                  {t(
                    '「填满格子」会居中裁剪铺满格子，并可在画布中拖动图片调整位置；「完整显示」会保留整张图片，空白处显示背景色。',
                  )}
                </div>
              </div>
              <div className="editor-note">
                {t('间距与圆角作用于矩形分格模板；比例、布局与样式设置会自动保存在浏览器本地。')}
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="panel-section">
              <div className="panel-section-head">
                <span className="panel-section-title">{t('拼接方向')}</span>
              </div>
              <div className="collage-stitch-options" role="group" aria-label={t('拼接方向')}>
                {(
                  [
                    { value: 'vertical', label: t('纵向拼接') },
                    { value: 'horizontal', label: t('横向拼接') },
                  ] as Array<{ value: StitchDirection; label: string }>
                ).map((option) => {
                  const active = settings.stitchDirection === option.value;
                  return (
                    <motion.button
                      key={option.value}
                      type="button"
                      className={`collage-stitch-option${active ? ' is-active' : ''}`}
                      aria-pressed={active}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onSettingsChange({ stitchDirection: option.value })}
                    >
                      <StitchGlyph direction={option.value} />
                      <span>{option.label}</span>
                    </motion.button>
                  );
                })}
              </div>
              <div className="editor-note">
                {t(
                  '长图拼接会把图片按顺序无缝排列：纵向拼接统一宽度、从上到下；横向拼接统一高度、从左到右。也可以点击格子微调单张图片，或拖动交换顺序。',
                )}
              </div>
            </section>
            {stitchLayout && (
              <section className="panel-section">
                <div className="panel-section-head">
                  <span className="panel-section-title">{t('输出尺寸')}</span>
                  <span className="collage-section-tag">
                    {stitchLayout.width} × {stitchLayout.height}
                  </span>
                </div>
                <div className="editor-note">
                  {t('长图按原图分辨率等比拼接，不改动画质；超过画布尺寸上限时会自动等比缩小。')}
                </div>
              </section>
            )}
          </>
        )}

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('导出设置')}</span>
          </div>
          {isCollage && (
            <div className="field">
              <label className="field-label">
                {t('分辨率')}
                <span className="field-value">
                  {t('长边 {{px}}px', { px: settings.resolution })}
                </span>
              </label>
              <Segmented
                block
                size="middle"
                value={settings.resolution}
                options={RESOLUTION_OPTIONS.map((value) => ({ label: String(value), value }))}
                onChange={(value) => {
                  const next = Number(value);
                  if ((RESOLUTION_OPTIONS as readonly number[]).includes(next)) {
                    onSettingsChange({ resolution: next });
                  }
                }}
              />
            </div>
          )}
          <div className="field">
            <label className="field-label">{t('导出格式')}</label>
            <Segmented
              block
              size="middle"
              value={settings.format}
              options={FORMAT_OPTIONS}
              onChange={(value) => {
                if (isCollageExportFormat(value)) onSettingsChange({ format: value });
              }}
            />
            <div className="editor-note">{t('PNG 无损；JPG、WebP 文件体积更小。')}</div>
          </div>
        </section>
      </div>

      <div className="form-footer">
        {outputSize ? (
          <div className="collage-export-summary">
            <span>
              {t('输出')}{' '}
              <strong>
                {outputSize.width} × {outputSize.height}
              </strong>
            </span>
            <span>{FORMAT_LABEL[settings.format]}</span>
          </div>
        ) : (
          <div className="collage-export-summary">
            <span>
              {isCollage ? t('添加图片后即可导出拼图') : t('添加图片后即可导出长图')}
            </span>
            <span>{FORMAT_LABEL[settings.format]}</span>
          </div>
        )}
        <Button
          type="primary"
          size="large"
          block
          icon={<DownloadOutlined />}
          loading={exporting}
          disabled={!outputSize || images.length === 0}
          onClick={onExport}
        >
          {isCollage ? t('导出拼图') : t('导出长图')}
        </Button>
      </div>
    </aside>
  );
}
