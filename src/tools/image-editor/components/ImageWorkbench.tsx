import { useRef, useState, type DragEvent } from 'react';
import { Button, Spin } from 'antd';
import { AnimatePresence, motion } from 'motion/react';
import {
  FileImageOutlined,
  MacCommandOutlined,
  ReloadOutlined,
  SwapOutlined,
} from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';
import { formatFileSize } from '@/shared/lib/format';

import type { CropRect, CropShape, LoadedImage } from '../types';
import CropStage from './CropStage';

interface ImageWorkbenchProps {
  image: LoadedImage | null;
  crop: CropRect;
  /** Locked crop aspect ratio, or null for free resizing. */
  ratio: number | null;
  shape: CropShape;
  cornerRadius: number;
  loading: boolean;
  canReset: boolean;
  onCropChange: (crop: CropRect) => void;
  onChooseFile: () => void;
  onDropFile: (file: File) => void;
  onReset: () => void;
}

function hasDraggedFiles(event: DragEvent<HTMLElement>): boolean {
  return Array.from(event.dataTransfer.types).includes('Files');
}

/** Inverted-T arrow cluster laid out like the arrow keys on a physical keyboard. */
function ArrowKeyCluster() {
  const { t } = useAppLanguage();

  return (
    <span className="image-arrow-keys" role="img" aria-label={t('箭头键：上、左、下、右')}>
      <kbd className="image-keys image-arrow-key">↑</kbd>
      <span className="image-arrow-row">
        <kbd className="image-keys image-arrow-key">←</kbd>
        <kbd className="image-keys image-arrow-key">↓</kbd>
        <kbd className="image-keys image-arrow-key">→</kbd>
      </span>
    </span>
  );
}

/** W / A S D cluster for moving the selection, laid out like the keys on a keyboard. */
function WasdKeyCluster() {
  const { t } = useAppLanguage();

  return (
    <span className="image-arrow-keys" role="img" aria-label={t('WASD 键：上、左、下、右')}>
      <kbd className="image-keys image-arrow-key">W</kbd>
      <span className="image-arrow-row">
        <kbd className="image-keys image-arrow-key">A</kbd>
        <kbd className="image-keys image-arrow-key">S</kbd>
        <kbd className="image-keys image-arrow-key">D</kbd>
      </span>
    </span>
  );
}

export default function ImageWorkbench({
  image,
  crop,
  ratio,
  shape,
  cornerRadius,
  loading,
  canReset,
  onCropChange,
  onChooseFile,
  onDropFile,
  onReset,
}: ImageWorkbenchProps) {
  const { t } = useAppLanguage();
  const dragDepthRef = useRef(0);
  const [dragOver, setDragOver] = useState(false);

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current += 1;
    setDragOver(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) return;
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragOver(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current = 0;
    setDragOver(false);
    const file = event.dataTransfer.files[0];
    if (file) onDropFile(file);
  };

  return (
    <div className={`image-preview-layout${image ? ' has-rail' : ''}`}>
      <div className="image-workbench-host">
        <div
          className={`image-workbench${dragOver ? ' is-dragover' : ''}`}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="image-workbench-bar">
            <div className="image-workbench-meta">
              {image ? (
                <>
                  <span className="image-file-name" title={image.name}>
                    {image.name}
                  </span>
                  <span className="image-file-tag">
                    {image.width} × {image.height}
                  </span>
                  <span className="image-file-tag">{formatFileSize(image.size)}</span>
                </>
              ) : (
                <span className="image-file-name is-empty">{t('图片处理')}</span>
              )}
            </div>
            <div className="image-workbench-actions">
              {image && (
                <Button
                  size="small"
                  icon={<ReloadOutlined />}
                  disabled={!canReset || loading}
                  onClick={onReset}
                >
                  {t('还原')}
                </Button>
              )}
              <Button size="small" icon={<SwapOutlined />} disabled={loading} onClick={onChooseFile}>
                {image ? t('更换图片') : t('选择图片')}
              </Button>
            </div>
          </div>

          {image ? (
            <CropStage
              image={image}
              crop={crop}
              ratio={ratio}
              shape={shape}
              cornerRadius={cornerRadius}
              onCropChange={onCropChange}
            />
          ) : (
            <motion.button
              type="button"
              className={`image-dropzone${dragOver ? ' is-dragover' : ''}`}
              onClick={onChooseFile}
              whileHover={{ scale: 1.008 }}
              whileTap={{ scale: 0.995 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            >
              <motion.span
                className="image-dropzone-icon"
                animate={
                  dragOver
                    ? { y: -6, scale: 1.14, rotate: -6 }
                    : { y: [0, -5, 0], scale: 1, rotate: 0 }
                }
                transition={
                  dragOver
                    ? { type: 'spring', stiffness: 480, damping: 13 }
                    : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
                }
              >
                <FileImageOutlined />
              </motion.span>
              <span className="image-dropzone-title">{t('点击、拖拽或粘贴图片到这里')}</span>
              <span className="image-dropzone-desc">
                {t('支持 PNG、JPG、WebP、GIF、BMP、AVIF，单张不超过 50MB')}
              </span>
              <span className="image-dropzone-cta">{t('选择图片')}</span>
              <span className="image-dropzone-hint">
                {t('也可以直接按 Ctrl / Cmd + V 粘贴剪贴板中的图片')}
              </span>
            </motion.button>
          )}

          <AnimatePresence>
            {dragOver && image && (
              <motion.div
                key="drop-overlay"
                className="image-drop-overlay"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              >
                <motion.span
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <SwapOutlined />
                </motion.span>
                <span>{t('松开以替换当前图片')}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {loading && (
              <motion.div
                key="loading-overlay"
                className="image-loading-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <Spin size="large" />
                <span>{t('正在读取图片…')}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {image && (
        <motion.aside
          className="image-shortcut-rail"
          role="note"
          aria-label={t('键盘快捷键')}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28, delay: 0.05 }}
        >
          <div className="image-shortcut-rail-title">
            <MacCommandOutlined />
            <span>{t('快捷键')}</span>
          </div>
          <div className="image-shortcut-rail-divider" aria-hidden="true" />
          <div className="image-shortcut-row">
            <span className="image-shortcut-label">{t('移动选区 1px')}</span>
            <span className="image-shortcut-combo">
              <WasdKeyCluster />
            </span>
          </div>
          <div className="image-shortcut-separator" aria-hidden="true" />
          <div className="image-shortcut-row">
            <span className="image-shortcut-label">{t('移动 10px')}</span>
            <span className="image-shortcut-combo">
              <kbd className="image-keys">Shift</kbd>
              <span className="image-shortcut-plus">+</span>
              <WasdKeyCluster />
            </span>
          </div>
          <div className="image-shortcut-separator" aria-hidden="true" />
          <div className="image-shortcut-row">
            <span className="image-shortcut-label">{t('调整大小')}</span>
            <span className="image-shortcut-combo">
              <kbd className="image-keys">Ctrl / ⌘</kbd>
              <span className="image-shortcut-plus">+</span>
              <ArrowKeyCluster />
            </span>
          </div>
        </motion.aside>
      )}
    </div>
  );
}
