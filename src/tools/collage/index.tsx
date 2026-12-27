import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { App as AntdApp, ConfigProvider } from 'antd';
import { useMemoizedFn } from 'ahooks';
import { arrayMove } from '@dnd-kit/sortable';

import { useAppLanguage } from '@/i18n';
import ToolWorkspace from '@/shared/components/ToolWorkspace';
import { usePersistConfig } from '@/shared/hooks/usePersistConfig';
import { formatFileSize } from '@/shared/lib/format';

import CollageWorkbench from './components/CollageWorkbench';
import SettingsPanel from './components/SettingsPanel';
import {
  FORMAT_LABEL,
  SETTINGS_STORAGE_KEY,
  getRatio,
  loadCollageSettings,
} from './defaults';
import {
  CollageImageError,
  describeCollageImageError,
  loadCollageImage,
} from './imageFile';
import {
  buildExportFileName,
  computeStitchLayout,
  downloadBlob,
  formatFromMime,
  getCollageOutputSize,
  normalizeRotation,
  renderCollage,
  renderStitch,
} from './render';
import { applyCustomCells, isResizableTemplate, roundCoord } from './resize';
import { getTemplatesForCount, resolveTemplate, type RectCell } from './templates';
import {
  COLLAGE_ACCENT,
  COLLAGE_ACCENT_ACTIVE,
  COLLAGE_ACCENT_HOVER,
  COLLAGE_ACCENT_STRONG,
  COLLAGE_ON_ACCENT,
} from './theme';
import { MAX_COLLAGE_IMAGES, type CollageImage, type CollageSettings } from './types';

import './styles.css';

function createImageItem(
  decoded: Awaited<ReturnType<typeof loadCollageImage>>,
  id: string,
): CollageImage {
  return {
    ...decoded,
    id,
    rotation: 0,
    flipX: false,
    flipY: false,
    panX: 0,
    panY: 0,
  };
}

export default function CollageTool() {
  const { t } = useAppLanguage();
  const { message } = AntdApp.useApp();
  const [images, setImages] = useState<CollageImage[]>([]);
  const [settings, setSettings] = useState<CollageSettings>(loadCollageSettings);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceTargetRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);
  const loadingRef = useRef(false);
  const imagesRef = useRef(images);

  usePersistConfig(SETTINGS_STORAGE_KEY, settings);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  // Release any thumbnail object URLs still alive when leaving the tool.
  useEffect(
    () => () => {
      for (const image of imagesRef.current) URL.revokeObjectURL(image.url);
    },
    [],
  );

  // Leaving collage mode or switching ratio/layout drops the cell selection.
  useEffect(() => {
    setSelectedIndex(null);
  }, [settings.mode]);

  // Keep the selection inside the image list when images are removed.
  useEffect(() => {
    setSelectedIndex((prev) => {
      if (prev == null) return prev;
      if (images.length === 0) return null;
      return prev >= images.length ? null : prev;
    });
  }, [images.length]);

  const chooseFiles = useMemoizedFn(() => {
    replaceTargetRef.current = null;
    fileInputRef.current?.click();
  });

  const chooseReplacementFile = useMemoizedFn(() => {
    if (selectedIndex == null) return;
    replaceTargetRef.current = selectedIndex;
    fileInputRef.current?.click();
  });

  const addFiles = useMemoizedFn(async (files: File[]) => {
    if (files.length === 0 || loadingRef.current) return;
    const room = MAX_COLLAGE_IMAGES - imagesRef.current.length;
    if (room <= 0) {
      message.warning(t('最多支持 9 张图片，请先移除部分图片'));
      return;
    }
    const accepted = files.slice(0, room);
    if (files.length > room) {
      message.warning(t('最多支持 9 张图片，已添加前 {{count}} 张', { count: room }));
    }

    loadingRef.current = true;
    setLoading(true);
    try {
      const loaded: CollageImage[] = [];
      for (const file of accepted) {
        try {
          const decoded = await loadCollageImage(file);
          loaded.push(createImageItem(decoded, `collage-img-${nextIdRef.current++}`));
          if (decoded.type === 'image/gif') {
            message.info(t('动图（GIF）仅会保留当前一帧'));
          }
        } catch (error) {
          // Invalid files are an expected user error; only log unexpected failures.
          if (!(error instanceof CollageImageError)) console.error('Failed to load image', error);
          message.error(describeCollageImageError(error));
        }
      }
      if (loaded.length > 0) {
        setImages((prev) => [...prev, ...loaded].slice(0, MAX_COLLAGE_IMAGES));
      }
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  });

  const replaceImage = useMemoizedFn(async (targetIndex: number, file: File) => {
    const previous = imagesRef.current[targetIndex];
    if (!previous || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const decoded = await loadCollageImage(file);
      URL.revokeObjectURL(previous.url);
      setImages((prev) =>
        prev.map((image, index) =>
          index === targetIndex
            ? {
                ...image,
                element: decoded.element,
                url: decoded.url,
                name: decoded.name,
                type: decoded.type,
                size: decoded.size,
                width: decoded.width,
                height: decoded.height,
                rotation: 0,
                flipX: false,
                flipY: false,
                panX: 0,
                panY: 0,
              }
            : image,
        ),
      );
      if (decoded.type === 'image/gif') {
        message.info(t('动图（GIF）仅会保留当前一帧'));
      }
      message.success(t('已替换第 {{index}} 张图片', { index: targetIndex + 1 }));
    } catch (error) {
      if (!(error instanceof CollageImageError)) console.error('Failed to replace image', error);
      message.error(describeCollageImageError(error));
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  });

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    const replaceIndex = replaceTargetRef.current;
    replaceTargetRef.current = null;
    if (replaceIndex != null) {
      if (files[0]) void replaceImage(replaceIndex, files[0]);
      return;
    }
    if (files.length > 0) void addFiles(files);
  };

  // Support pasting one or more screenshots / copied images anywhere on the page.
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable) return;
      }
      const items = event.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) files.push(file);
        }
      }
      if (files.length > 0) {
        event.preventDefault();
        void addFiles(files);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [addFiles]);

  const removeImage = useMemoizedFn((id: string) => {
    const targetIndex = imagesRef.current.findIndex((image) => image.id === id);
    if (targetIndex < 0) return;
    const target = imagesRef.current[targetIndex];
    if (target) URL.revokeObjectURL(target.url);
    setSelectedIndex((prev) => {
      if (prev == null) return prev;
      if (prev === targetIndex) return null;
      return prev > targetIndex ? prev - 1 : prev;
    });
    setImages((prev) => prev.filter((image) => image.id !== id));
  });

  const clearImages = useMemoizedFn(() => {
    for (const image of imagesRef.current) URL.revokeObjectURL(image.url);
    setSelectedIndex(null);
    setImages([]);
  });

  const reorderImages = useMemoizedFn((activeId: string, overId: string) => {
    const current = imagesRef.current;
    const from = current.findIndex((image) => image.id === activeId);
    const to = current.findIndex((image) => image.id === overId);
    if (from < 0 || to < 0 || from === to) return;
    setSelectedIndex((prev) => {
      if (prev == null) return prev;
      if (prev === from) return to;
      if (from < to && prev > from && prev <= to) return prev - 1;
      if (from > to && prev >= to && prev < from) return prev + 1;
      return prev;
    });
    setImages((prev) => arrayMove(prev, from, to));
  });

  /** Swaps two slots in place; each image keeps its own rotation / flip / pan. */
  const swapImages = useMemoizedFn((from: number, to: number) => {
    if (from === to) return;
    setImages((prev) => {
      if (
        from < 0 ||
        to < 0 ||
        from >= prev.length ||
        to >= prev.length ||
        from === to
      ) {
        return prev;
      }
      const next = [...prev];
      const a = next[from]!;
      const b = next[to]!;
      next[from] = b;
      next[to] = a;
      return next;
    });
  });

  const panImage = useMemoizedFn((index: number, panX: number, panY: number) => {
    setImages((prev) =>
      prev.map((image, current) =>
        current === index && (image.panX !== panX || image.panY !== panY)
          ? { ...image, panX, panY }
          : image,
      ),
    );
  });

  const rotateSelected = useMemoizedFn(() => {
    if (selectedIndex == null) return;
    const index = selectedIndex;
    setImages((prev) =>
      prev.map((image, current) =>
        current === index
          ? { ...image, rotation: normalizeRotation(image.rotation + 90) }
          : image,
      ),
    );
  });

  const flipSelectedHorizontal = useMemoizedFn(() => {
    if (selectedIndex == null) return;
    const index = selectedIndex;
    setImages((prev) =>
      prev.map((image, current) =>
        current === index ? { ...image, flipX: !image.flipX } : image,
      ),
    );
  });

  const flipSelectedVertical = useMemoizedFn(() => {
    if (selectedIndex == null) return;
    const index = selectedIndex;
    setImages((prev) =>
      prev.map((image, current) =>
        current === index ? { ...image, flipY: !image.flipY } : image,
      ),
    );
  });

  const updateSettings = useMemoizedFn((patch: Partial<CollageSettings>) => {
    if (patch.mode && patch.mode !== settings.mode) {
      setSelectedIndex(null);
    }
    setSettings((prev) => ({ ...prev, ...patch }));
  });

  const ratio = useMemo(() => getRatio(settings.ratioId), [settings.ratioId]);
  const templates = useMemo(() => getTemplatesForCount(images.length), [images.length]);
  const baseTemplate = useMemo(
    () => resolveTemplate(images.length, settings.templateId),
    [images.length, settings.templateId],
  );
  const template = useMemo(
    () => applyCustomCells(baseTemplate, settings.customCells, settings.templateId),
    [baseTemplate, settings.customCells, settings.templateId],
  );

  /** Commits drag-resized cell geometry for the current (resizable) template. */
  const resizeCells = useMemoizedFn((cells: RectCell[]) => {
    if (!template || !isResizableTemplate(template)) return;
    const templateId = template.id;
    const customCells = cells.map(
      ({ x, y, w, h }) =>
        [roundCoord(x), roundCoord(y), roundCoord(w), roundCoord(h)] as [
          number,
          number,
          number,
          number,
        ],
    );
    setSettings((prev) => ({ ...prev, templateId, customCells }));
  });
  const stitchLayout = useMemo(
    () => computeStitchLayout(images, settings.stitchDirection),
    [images, settings.stitchDirection],
  );
  const outputSize = useMemo(() => {
    if (settings.mode === 'stitch') {
      return stitchLayout ? { width: stitchLayout.width, height: stitchLayout.height } : null;
    }
    return template ? getCollageOutputSize(ratio, settings.resolution) : null;
  }, [settings.mode, settings.resolution, stitchLayout, template, ratio]);

  const handleExport = useMemoizedFn(async () => {
    if (images.length === 0 || exporting) return;
    if (settings.mode === 'collage' && !template) return;
    if (settings.mode === 'stitch' && !stitchLayout) return;

    setExporting(true);
    try {
      // Give the button's loading state a frame to paint before canvas work starts.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      const rendered =
        settings.mode === 'stitch'
          ? await renderStitch({
              images,
              direction: settings.stitchDirection,
              format: settings.format,
            })
          : await renderCollage({ template: template!, images, settings });

      const actualFormat = formatFromMime(rendered.mime, settings.format);
      downloadBlob(rendered.blob, buildExportFileName(actualFormat, settings.mode));

      if (actualFormat !== settings.format) {
        message.warning(
          t('当前浏览器不支持 {{requested}} 编码，已按 {{actual}} 导出', {
            requested: FORMAT_LABEL[settings.format],
            actual: FORMAT_LABEL[actualFormat],
          }),
        );
      } else {
        message.success(
          t('已导出 {{width}} × {{height}} · {{size}}', {
            width: rendered.width,
            height: rendered.height,
            size: formatFileSize(rendered.blob.size),
          }),
        );
      }
    } catch (error) {
      console.error('Failed to export', error);
      message.error(t('导出失败，请重试'));
    } finally {
      setExporting(false);
    }
  });

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: COLLAGE_ACCENT,
          colorPrimaryHover: COLLAGE_ACCENT_HOVER,
          colorPrimaryActive: COLLAGE_ACCENT_ACTIVE,
          // Lime fills are bright, so primary buttons use dark ink instead of white.
          colorTextLightSolid: COLLAGE_ON_ACCENT,
          colorLink: COLLAGE_ACCENT_STRONG,
          colorInfo: '#65a30d',
        },
        components: {
          Button: {
            primaryColor: COLLAGE_ON_ACCENT,
            // Default buttons would otherwise hover to light lime text on white.
            defaultHoverColor: COLLAGE_ACCENT_STRONG,
            defaultHoverBorderColor: '#9bd926',
            defaultActiveColor: COLLAGE_ACCENT_STRONG,
            defaultActiveBorderColor: COLLAGE_ACCENT_STRONG,
          },
        },
      }}
    >
      <div className="collage-theme">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif,image/*"
          multiple
          hidden
          onChange={handleInputChange}
        />
        <ToolWorkspace
          preview={
            <div className="collage-preview-layout">
              <CollageWorkbench
                mode={settings.mode}
                template={template}
                images={images}
                ratio={ratio}
                stitchDirection={settings.stitchDirection}
                settings={settings}
                selectedIndex={selectedIndex}
                loading={loading}
                onSelect={setSelectedIndex}
                onSwap={swapImages}
                onPan={panImage}
                onResizeCells={resizeCells}
                onRotate={rotateSelected}
                onFlipX={flipSelectedHorizontal}
                onFlipY={flipSelectedVertical}
                onReplace={chooseReplacementFile}
                onChooseFiles={chooseFiles}
                onDropFiles={(files) => {
                  void addFiles(files);
                }}
                onClear={clearImages}
              />
            </div>
          }
          settings={
            <SettingsPanel
              images={images}
              template={template}
              templates={templates}
              stitchLayout={stitchLayout}
              settings={settings}
              outputSize={outputSize}
              selectedIndex={selectedIndex}
              loading={loading}
              exporting={exporting}
              onChooseFiles={chooseFiles}
              onRemoveImage={removeImage}
              onSelectImage={setSelectedIndex}
              onReorderImages={reorderImages}
              onSettingsChange={updateSettings}
              onExport={handleExport}
            />
          }
        />
      </div>
    </ConfigProvider>
  );
}
