import { useRef, useState, type DragEvent } from 'react';
import { Button, Spin } from 'antd';
import {
  FileImageOutlined,
  MacCommandOutlined,
  ReloadOutlined,
  SwapOutlined,
} from '@ant-design/icons';

import { formatFileSize } from '@/shared/lib/format';

import type { CropRect, LoadedImage } from '../types';
import CropStage from './CropStage';

interface ImageWorkbenchProps {
  image: LoadedImage | null;
  crop: CropRect;
  /** Locked crop aspect ratio, or null for free resizing. */
  ratio: number | null;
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
  return (
    <span className="image-arrow-keys" role="img" aria-label="箭头键：上、左、下、右">
      <kbd className="image-keys image-arrow-key">↑</kbd>
      <span className="image-arrow-row">
        <kbd className="image-keys image-arrow-key">←</kbd>
        <kbd className="image-keys image-arrow-key">↓</kbd>
        <kbd className="image-keys image-arrow-key">→</kbd>
      </span>
    </span>
  );
}

export default function ImageWorkbench({
  image,
  crop,
  ratio,
  loading,
  canReset,
  onCropChange,
  onChooseFile,
  onDropFile,
  onReset,
}: ImageWorkbenchProps) {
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
                <span className="image-file-name is-empty">图片处理</span>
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
                  还原
                </Button>
              )}
              <Button size="small" icon={<SwapOutlined />} disabled={loading} onClick={onChooseFile}>
                {image ? '更换图片' : '选择图片'}
              </Button>
            </div>
          </div>

          {image ? (
            <CropStage image={image} crop={crop} ratio={ratio} onCropChange={onCropChange} />
          ) : (
            <button
              type="button"
              className={`image-dropzone${dragOver ? ' is-dragover' : ''}`}
              onClick={onChooseFile}
            >
              <span className="image-dropzone-icon">
                <FileImageOutlined />
              </span>
              <span className="image-dropzone-title">点击、拖拽或粘贴图片到这里</span>
              <span className="image-dropzone-desc">
                支持 PNG、JPG、WebP、GIF、BMP、AVIF，单张不超过 50MB
              </span>
              <span className="image-dropzone-cta">选择图片</span>
              <span className="image-dropzone-hint">
                也可以直接按 Ctrl / Cmd + V 粘贴剪贴板中的图片
              </span>
            </button>
          )}

          {dragOver && image && (
            <div className="image-drop-overlay">
              <SwapOutlined />
              <span>松开以替换当前图片</span>
            </div>
          )}

          {loading && (
            <div className="image-loading-overlay">
              <Spin size="large" />
              <span>正在读取图片…</span>
            </div>
          )}
        </div>
      </div>

      {image && (
        <aside className="image-shortcut-rail" role="note" aria-label="键盘快捷键">
          <div className="image-shortcut-rail-title">
            <MacCommandOutlined />
            <span>快捷键</span>
          </div>
          <div className="image-shortcut-rail-divider" aria-hidden="true" />
          <div className="image-shortcut-row">
            <span className="image-shortcut-label">移动选区 1px</span>
            <span className="image-shortcut-combo">
              <ArrowKeyCluster />
            </span>
          </div>
          <div className="image-shortcut-separator" aria-hidden="true" />
          <div className="image-shortcut-row">
            <span className="image-shortcut-label">移动 10px</span>
            <span className="image-shortcut-combo">
              <kbd className="image-keys">Shift</kbd>
              <span className="image-shortcut-plus">+</span>
              <ArrowKeyCluster />
            </span>
          </div>
          <div className="image-shortcut-separator" aria-hidden="true" />
          <div className="image-shortcut-row">
            <span className="image-shortcut-label">调整大小</span>
            <span className="image-shortcut-combo">
              <kbd className="image-keys">Ctrl / ⌘</kbd>
              <span className="image-shortcut-plus">+</span>
              <ArrowKeyCluster />
            </span>
          </div>
        </aside>
      )}
    </div>
  );
}
