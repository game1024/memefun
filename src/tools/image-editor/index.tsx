import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { App as AntdApp } from 'antd';
import { useMemoizedFn } from 'ahooks';

import ToolWorkspace from '@/shared/components/ToolWorkspace';
import { usePersistConfig } from '@/shared/hooks/usePersistConfig';
import { formatFileSize } from '@/shared/lib/format';

import GuidePanel from './components/GuidePanel';
import ImageWorkbench from './components/ImageWorkbench';
import SettingsPanel from './components/SettingsPanel';
import {
  clampOutputDimension,
  deriveOutputHeight,
  deriveOutputWidth,
  fitRatio,
  getRatioValue,
  isFullCrop,
  validateOutputSize,
} from './crop';
import { SETTINGS_STORAGE_KEY, loadSettings } from './defaults';
import {
  FORMAT_LABEL,
  buildOutputFileName,
  downloadBlob,
  formatFromMime,
  renderProcessedImage,
} from './exportImage';
import { ImageLoadError, describeImageLoadError, loadImageFile } from './imageFile';
import type {
  CropRect,
  EditorSettings,
  ImageExportFormat,
  LoadedImage,
  RatioPresetId,
  Size,
} from './types';

import './styles.css';

export default function ImageEditorTool() {
  const { message } = AntdApp.useApp();
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, width: 1, height: 1 });
  const [ratioId, setRatioId] = useState<RatioPresetId>('free');
  const [output, setOutput] = useState<Size>({ width: 1, height: 1 });
  /** False until the user explicitly edits output size; keeps output synced to crop. */
  const [sizeTouched, setSizeTouched] = useState(false);
  const [lockOutputRatio, setLockOutputRatio] = useState(true);
  const [settings, setSettings] = useState<EditorSettings>(loadSettings);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadSeqRef = useRef(0);

  usePersistConfig(SETTINGS_STORAGE_KEY, settings);

  const applyCrop = useMemoizedFn((next: CropRect) => {
    setCrop(next);
    if (!sizeTouched) {
      setOutput({ width: next.width, height: next.height });
    } else if (lockOutputRatio) {
      setOutput((prev) => ({ width: prev.width, height: deriveOutputHeight(prev.width, next) }));
    }
  });

  const openFile = useMemoizedFn(async (file: File) => {
    const seq = loadSeqRef.current + 1;
    loadSeqRef.current = seq;
    setLoading(true);
    try {
      const loaded = await loadImageFile(file);
      if (loadSeqRef.current !== seq) return;

      setImage(loaded);
      setCrop({ x: 0, y: 0, width: loaded.width, height: loaded.height });
      setRatioId('free');
      setOutput({ width: loaded.width, height: loaded.height });
      setSizeTouched(false);
      setLockOutputRatio(true);

      if (loaded.type === 'image/gif') {
        message.info('动图（GIF）仅会导出当前一帧');
      }
    } catch (error) {
      if (loadSeqRef.current !== seq) return;
      // Invalid files are an expected user error; only log unexpected failures.
      if (!(error instanceof ImageLoadError)) console.error('Failed to load image', error);
      message.error(describeImageLoadError(error));
    } finally {
      if (loadSeqRef.current === seq) setLoading(false);
    }
  });

  const chooseFile = useMemoizedFn(() => {
    fileInputRef.current?.click();
  });

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) void openFile(file);
  };

  // Support pasting screenshots / copied images anywhere on the tool page.
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable) return;
      }
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            void openFile(file);
          }
          break;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [openFile]);

  const changeRatio = useMemoizedFn((next: RatioPresetId) => {
    if (!image) return;
    setRatioId(next);
    const ratio = getRatioValue(next, image.width, image.height);
    if (ratio === null) return;
    // Always fit the new ratio inside the full image instead of the previous
    // crop, otherwise toggling between presets keeps shrinking the selection.
    const fullImage: CropRect = { x: 0, y: 0, width: image.width, height: image.height };
    applyCrop(fitRatio(fullImage, ratio, image.width, image.height));
  });

  const resetCrop = useMemoizedFn(() => {
    if (!image) return;
    setRatioId('free');
    applyCrop({ x: 0, y: 0, width: image.width, height: image.height });
  });

  const resetAll = useMemoizedFn(() => {
    if (!image) return;
    setRatioId('free');
    setLockOutputRatio(true);
    setSizeTouched(false);
    setCrop({ x: 0, y: 0, width: image.width, height: image.height });
    setOutput({ width: image.width, height: image.height });
  });

  const changeOutputWidth = useMemoizedFn((value: number) => {
    const width = clampOutputDimension(value);
    setSizeTouched(true);
    setOutput((prev) => ({
      width,
      height: lockOutputRatio ? deriveOutputHeight(width, crop) : prev.height,
    }));
  });

  const changeOutputHeight = useMemoizedFn((value: number) => {
    const height = clampOutputDimension(value);
    setSizeTouched(true);
    setOutput((prev) => ({
      width: lockOutputRatio ? deriveOutputWidth(height, crop) : prev.width,
      height,
    }));
  });

  const changeLockOutputRatio = useMemoizedFn((locked: boolean) => {
    setLockOutputRatio(locked);
    if (locked) {
      setOutput((prev) => ({ width: prev.width, height: deriveOutputHeight(prev.width, crop) }));
    }
  });

  const applyScalePreset = useMemoizedFn((scale: number) => {
    if (scale === 1) {
      setSizeTouched(false);
      setOutput({ width: crop.width, height: crop.height });
      return;
    }
    const width = clampOutputDimension(crop.width * scale);
    setSizeTouched(true);
    setOutput({
      width,
      height: lockOutputRatio ? deriveOutputHeight(width, crop) : clampOutputDimension(crop.height * scale),
    });
  });

  const changeFormat = useMemoizedFn((format: ImageExportFormat) => {
    setSettings((prev) => ({ ...prev, format }));
  });

  const handleExport = useMemoizedFn(async () => {
    if (!image) return;
    const sizeError = validateOutputSize(output.width, output.height);
    if (sizeError) {
      message.error(sizeError);
      return;
    }

    setExporting(true);
    try {
      // Give the button's loading state a frame to paint before canvas work starts.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      const { blob, mime } = await renderProcessedImage({
        image: image.element,
        crop,
        width: output.width,
        height: output.height,
        format: settings.format,
      });
      const actualFormat = formatFromMime(mime, settings.format);
      const fileName = buildOutputFileName(image.name, output.width, output.height, actualFormat);
      downloadBlob(blob, fileName);

      if (actualFormat !== settings.format) {
        message.warning(
          `当前浏览器不支持 ${FORMAT_LABEL[settings.format]} 编码，已按 ${FORMAT_LABEL[actualFormat]} 导出`,
        );
      } else {
        message.success(`已导出 ${output.width} × ${output.height} · ${formatFileSize(blob.size)}`);
      }
    } catch (error) {
      console.error('Failed to export image', error);
      message.error('导出失败，请重试');
    } finally {
      setExporting(false);
    }
  });

  const canReset =
    image !== null &&
    (ratioId !== 'free' ||
      sizeTouched ||
      !lockOutputRatio ||
      !isFullCrop(crop, image.width, image.height));

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif,image/*"
        hidden
        onChange={handleInputChange}
      />
      <ToolWorkspace
        guide={<GuidePanel />}
        preview={
          <ImageWorkbench
            image={image}
            crop={crop}
            ratio={image ? getRatioValue(ratioId, image.width, image.height) : null}
            loading={loading}
            canReset={canReset}
            onCropChange={applyCrop}
            onChooseFile={chooseFile}
            onDropFile={(file) => {
              void openFile(file);
            }}
            onReset={resetAll}
          />
        }
        settings={
          <SettingsPanel
            image={image}
            crop={crop}
            ratioId={ratioId}
            output={output}
            lockOutputRatio={lockOutputRatio}
            format={settings.format}
            exporting={exporting}
            onRatioChange={changeRatio}
            onResetCrop={resetCrop}
            onOutputWidthChange={changeOutputWidth}
            onOutputHeightChange={changeOutputHeight}
            onLockOutputRatioChange={changeLockOutputRatio}
            onScalePreset={applyScalePreset}
            onFormatChange={changeFormat}
            onExport={handleExport}
          />
        }
      />
    </>
  );
}
