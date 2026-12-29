import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { App as AntdApp, ConfigProvider } from 'antd';
import { useMemoizedFn } from 'ahooks';
import { arrayMove } from '@dnd-kit/sortable';

import { useAppLanguage } from '@/i18n';
import ToolWorkspace from '@/shared/components/ToolWorkspace';
import { useConfigHistory } from '@/shared/hooks/useConfigHistory';
import { usePersistConfig } from '@/shared/hooks/usePersistConfig';
import { formatFileSize } from '@/shared/lib/format';

import CollageWorkbench from './components/CollageWorkbench';
import SettingsPanel from './components/SettingsPanel';
import {
  DEFAULT_SETTINGS,
  FORMAT_LABEL,
  SETTINGS_STORAGE_KEY,
  getRatio,
  isDefaultSettings,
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
import {
  MAX_COLLAGE_IMAGES,
  isImageAdjusted,
  resetImageAdjustments,
  type CollageImage,
  type CollageSettings,
} from './types';

import './styles.css';

function createImageItem(
  decoded: Awaited<ReturnType<typeof loadCollageImage>>,
  seq: number,
): CollageImage {
  return {
    ...decoded,
    id: `collage-img-${seq}`,
    seq,
    rotation: 0,
    flipX: false,
    flipY: false,
    panX: 0,
    panY: 0,
  };
}

/** Images keep their creation index while being swapped or reordered. */
function isOriginalOrder(images: CollageImage[]): boolean {
  for (let index = 1; index < images.length; index += 1) {
    if (images[index]!.seq < images[index - 1]!.seq) return false;
  }
  return true;
}

/** Undo/redo snapshot: images (shared references) plus the persisted settings. */
interface CollageState {
  images: CollageImage[];
  settings: CollageSettings;
}

/** Settings changed through a slider coalesce into one undo step per drag. */
const SLIDER_SETTING_KEYS = new Set(['gap', 'margin', 'radius']);

/** Undo depth; snapshots share unchanged image objects, so extra steps stay cheap. */
const HISTORY_LIMIT = 40;

export default function CollageTool() {
  const { t } = useAppLanguage();
  const { message } = AntdApp.useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceTargetRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);
  const loadingRef = useRef(false);
  const unmountedRef = useRef(false);
  /** Every object URL created in this session, revoked once no snapshot references it. */
  const createdUrlsRef = useRef<Set<string>>(new Set());
  /** URLs decoded but not yet committed to state (kept alive while files finish loading). */
  const pendingUrlsRef = useRef<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const releaseUnusedUrls = useMemoizedFn((states: CollageState[]) => {
    const live = new Set<string>(pendingUrlsRef.current);
    for (const state of states) {
      for (const image of state.images) live.add(image.url);
    }
    for (const url of Array.from(createdUrlsRef.current)) {
      if (!live.has(url)) {
        URL.revokeObjectURL(url);
        createdUrlsRef.current.delete(url);
      }
    }
  });

  const {
    state: collageState,
    setState: setCollageState,
    seal,
  } = useConfigHistory<CollageState>(
    () => ({ images: [], settings: loadCollageSettings() }),
    { limit: HISTORY_LIMIT, onLiveStatesChange: releaseUnusedUrls },
  );
  const { images, settings } = collageState;

  const imagesRef = useRef(images);
  const selectedIndex = useMemo(() => {
    if (selectedId == null) return null;
    const index = images.findIndex((image) => image.id === selectedId);
    return index >= 0 ? index : null;
  }, [images, selectedId]);

  usePersistConfig(SETTINGS_STORAGE_KEY, settings);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  // Release every object URL (current, history and in-flight) when leaving the tool.
  // The mount body resets the flag because StrictMode runs the cleanup once on mount.
  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      for (const url of createdUrlsRef.current) URL.revokeObjectURL(url);
      for (const url of pendingUrlsRef.current) URL.revokeObjectURL(url);
      createdUrlsRef.current.clear();
      pendingUrlsRef.current.clear();
    };
  }, []);

  // Leaving collage mode drops the cell selection.
  useEffect(() => {
    setSelectedId(null);
  }, [settings.mode]);

  // Drop a selection whose image is gone (removed, cleared or undone).
  useEffect(() => {
    if (selectedId != null && !images.some((image) => image.id === selectedId)) {
      setSelectedId(null);
    }
  }, [images, selectedId]);

  /** Selection follows the image id, so reorder / swap / undo keep it on the same image. */
  const selectImage = useMemoizedFn((index: number | null) => {
    if (index == null) {
      setSelectedId(null);
      return;
    }
    setSelectedId(images[index]?.id ?? null);
  });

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
          if (unmountedRef.current) {
            URL.revokeObjectURL(decoded.url);
            break;
          }
          pendingUrlsRef.current.add(decoded.url);
          loaded.push(createImageItem(decoded, nextIdRef.current++));
          if (decoded.type === 'image/gif') {
            message.info(t('动图（GIF）仅会保留当前一帧'));
          }
        } catch (error) {
          // Invalid files are an expected user error; only log unexpected failures.
          if (!(error instanceof CollageImageError)) console.error('Failed to load image', error);
          message.error(describeCollageImageError(error));
        }
      }
      if (loaded.length > 0 && !unmountedRef.current) {
        for (const image of loaded) {
          pendingUrlsRef.current.delete(image.url);
          createdUrlsRef.current.add(image.url);
        }
        setCollageState(
          (prev) => ({
            ...prev,
            images: [...prev.images, ...loaded].slice(0, MAX_COLLAGE_IMAGES),
          }),
          { coalesce: false, label: '添加图片' },
        );
      }
    } finally {
      for (const url of Array.from(pendingUrlsRef.current)) {
        URL.revokeObjectURL(url);
        pendingUrlsRef.current.delete(url);
      }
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
      if (unmountedRef.current) {
        URL.revokeObjectURL(decoded.url);
        return;
      }
      createdUrlsRef.current.add(decoded.url);
      setCollageState(
        (prev) => {
          const current = prev.images[targetIndex];
          if (!current || current.id !== previous.id) return prev;
          return {
            ...prev,
            images: prev.images.map((image, index) =>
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
          };
        },
        { coalesce: false, label: '替换图片' },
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
    if (!imagesRef.current.some((image) => image.id === id)) return;
    setCollageState(
      (prev) => ({ ...prev, images: prev.images.filter((image) => image.id !== id) }),
      { coalesce: false, label: '移除图片' },
    );
  });

  const clearImages = useMemoizedFn(() => {
    setSelectedId(null);
    setCollageState(
      (prev) => (prev.images.length === 0 ? prev : { ...prev, images: [] }),
      { coalesce: false, label: '清空' },
    );
  });

  const reorderImages = useMemoizedFn((activeId: string, overId: string) => {
    const current = imagesRef.current;
    const from = current.findIndex((image) => image.id === activeId);
    const to = current.findIndex((image) => image.id === overId);
    if (from < 0 || to < 0 || from === to) return;
    setCollageState(
      (prev) => ({ ...prev, images: arrayMove(prev.images, from, to) }),
      { coalesce: false, label: '调整顺序' },
    );
  });

  /** Swaps two slots in place; each image keeps its own rotation / flip / pan. */
  const swapImages = useMemoizedFn((from: number, to: number) => {
    const current = imagesRef.current;
    if (from === to || from < 0 || to < 0 || from >= current.length || to >= current.length) {
      return;
    }
    const moved = current[from];
    setCollageState(
      (prev) => {
        if (from >= prev.images.length || to >= prev.images.length) return prev;
        const next = [...prev.images];
        next[from] = prev.images[to]!;
        next[to] = prev.images[from]!;
        return { ...prev, images: next };
      },
      { coalesce: false, label: '交换图片' },
    );
    // Selection follows the dragged image into its new slot.
    if (moved) setSelectedId(moved.id);
  });

  /** One finished in-cell drag = one undo step (the workbench previews pan locally). */
  const panImage = useMemoizedFn((index: number, panX: number, panY: number) => {
    setCollageState(
      (prev) => {
        const image = prev.images[index];
        if (!image || (image.panX === panX && image.panY === panY)) return prev;
        return {
          ...prev,
          images: prev.images.map((item, current) =>
            current === index ? { ...item, panX, panY } : item,
          ),
        };
      },
      { coalesce: false, label: '移动图片' },
    );
  });

  const rotateSelected = useMemoizedFn(() => {
    if (selectedIndex == null) return;
    const index = selectedIndex;
    setCollageState(
      (prev) => ({
        ...prev,
        images: prev.images.map((image, current) =>
          current === index
            ? { ...image, rotation: normalizeRotation(image.rotation + 90) }
            : image,
        ),
      }),
      { coalesce: false, label: '旋转' },
    );
  });

  const flipSelectedHorizontal = useMemoizedFn(() => {
    if (selectedIndex == null) return;
    const index = selectedIndex;
    setCollageState(
      (prev) => ({
        ...prev,
        images: prev.images.map((image, current) =>
          current === index ? { ...image, flipX: !image.flipX } : image,
        ),
      }),
      { coalesce: false, label: '水平翻转' },
    );
  });

  const flipSelectedVertical = useMemoizedFn(() => {
    if (selectedIndex == null) return;
    const index = selectedIndex;
    setCollageState(
      (prev) => ({
        ...prev,
        images: prev.images.map((image, current) =>
          current === index ? { ...image, flipY: !image.flipY } : image,
        ),
      }),
      { coalesce: false, label: '垂直翻转' },
    );
  });

  /** Clears one image's pan, rotation and flips without touching anything else. */
  const resetImage = useMemoizedFn((index: number) => {
    const target = imagesRef.current[index];
    if (!target || !isImageAdjusted(target)) return;
    setCollageState(
      (prev) => ({
        ...prev,
        images: prev.images.map((image, current) =>
          current === index ? resetImageAdjustments(image) : image,
        ),
      }),
      { coalesce: false, label: '重置图片' },
    );
  });

  /** Restores image order / transforms and every setting to the defaults; images stay loaded. */
  const resetAll = useMemoizedFn(() => {
    setSelectedId(null);
    setCollageState(
      (prev) => ({
        images: [...prev.images].sort((a, b) => a.seq - b.seq).map(resetImageAdjustments),
        settings: { ...DEFAULT_SETTINGS },
      }),
      { coalesce: false, label: '重置为默认设置' },
    );
    message.success(t('已重置为默认设置'));
  });

  const updateSettings = useMemoizedFn((patch: Partial<CollageSettings>) => {
    const keys = Object.keys(patch);
    const sliderKey =
      keys.length === 1 && SLIDER_SETTING_KEYS.has(keys[0]!) ? keys[0]! : null;
    if (patch.mode && patch.mode !== settings.mode) {
      setSelectedId(null);
    }
    setCollageState(
      (prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }),
      // Sliders coalesce while dragging (<600ms apart); every click is its own step.
      sliderKey ? { key: `setting:${sliderKey}` } : { coalesce: false, label: keys.join(',') },
    );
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
    setCollageState(
      (prev) => ({ ...prev, settings: { ...prev.settings, templateId, customCells } }),
      // One drag = one undo step (pointerdown seals the previous gesture).
      { key: `resize:${templateId}` },
    );
  });
  const stitchLayout = useMemo(
    () => computeStitchLayout(images, settings.stitchDirection),
    [images, settings.stitchDirection],
  );
  const canReset =
    images.length > 0 &&
    (!isOriginalOrder(images) || images.some(isImageAdjusted) || !isDefaultSettings(settings));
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
                canReset={canReset}
                onSelect={selectImage}
                onSwap={swapImages}
                onPanCommit={panImage}
                onResizeCells={resizeCells}
                onRotate={rotateSelected}
                onFlipX={flipSelectedHorizontal}
                onFlipY={flipSelectedVertical}
                onResetImage={resetImage}
                onResetAll={resetAll}
                onGestureStart={seal}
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
              onSelectImage={selectImage}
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
