import { useMemo, useRef, useState } from 'react';
import { App as AntdApp } from 'antd';
import { useMemoizedFn } from 'ahooks';

import { useAppLanguage } from '@/i18n';
import ToolWorkspace from '@/shared/components/ToolWorkspace';
import { useExportAgreement } from '@/shared/hooks/useExportAgreement';
import { useExportSettings } from '@/shared/hooks/useExportSettings';
import { useConfigHistory } from '@/shared/hooks/useConfigHistory';
import { usePersistConfig } from '@/shared/hooks/usePersistConfig';
import { exportElement } from '@/shared/lib/exportElement';
import { formatTimestamp } from '@/shared/lib/format';

import ExportPanel from './components/ExportPanel';
import GuidePanel from './components/GuidePanel';
import MemePreview from './components/MemePreview';
import TemplatePicker from './components/TemplatePicker';
import {
  STORAGE_KEY,
  getDefaultPositions,
  getDefaultTexts,
  getFieldDefaultRuns,
  loadMemeConfig,
} from './defaults';
import { areRichTextEqual, normalizeRichText } from './richText';
import { MEME_TEMPLATES, getMemeTemplate } from './templates';
import type { MemeConfig, MemeRichText } from './types';

import './styles.css';

export default function MemeTool() {
  const { t } = useAppLanguage();
  const { state: config, setState: setConfig } = useConfigHistory<MemeConfig>(loadMemeConfig);
  const [exporting, setExporting] = useState(false);
  const memeRef = useRef<HTMLDivElement>(null);
  const exportSettings = useExportSettings();
  const { ensureExportAgreed, agreementModal } = useExportAgreement();
  const { message } = AntdApp.useApp();

  usePersistConfig(STORAGE_KEY, config);

  const template = useMemo(() => getMemeTemplate(config.templateId), [config.templateId]);
  const values = config.texts[template.id] ?? {};
  const positions = config.positions[template.id] ?? {};

  const isDefault = template.fields.every((field) => {
    const runs = normalizeRichText(values[field.id] ?? []);
    const textDefault = areRichTextEqual(runs, getFieldDefaultRuns(field));
    const point = positions[field.id];
    const positionDefault = !point || (point.x === field.x && point.y === field.y);
    return textDefault && positionDefault;
  });

  const updateText = useMemoizedFn((fieldId: string, runs: MemeRichText) => {
    setConfig(
      (prev) => ({
        ...prev,
        texts: {
          ...prev.texts,
          [prev.templateId]: {
            ...(prev.texts[prev.templateId] ?? {}),
            [fieldId]: runs,
          },
        },
      }),
      { coalesce: false, label: t('编辑文字') },
    );
  });

  const moveText = useMemoizedFn((fieldId: string, x: number, y: number) => {
    setConfig((prev) => ({
      ...prev,
      positions: {
        ...prev.positions,
        [prev.templateId]: {
          ...(prev.positions[prev.templateId] ?? {}),
          [fieldId]: { x, y },
        },
      },
    }));
  });

  const changeTemplate = useMemoizedFn((templateId: string) => {
    setConfig(
      (prev) => ({
        ...prev,
        templateId,
        texts: {
          ...prev.texts,
          [templateId]: {
            ...getDefaultTexts(templateId),
            ...(prev.texts[templateId] ?? {}),
          },
        },
        positions: {
          ...prev.positions,
          [templateId]: {
            ...getDefaultPositions(templateId),
            ...(prev.positions[templateId] ?? {}),
          },
        },
      }),
      { coalesce: false, label: t('切换模板') },
    );
  });

  const resetTemplate = useMemoizedFn(() => {
    setConfig(
      (prev) => ({
        ...prev,
        texts: {
          ...prev.texts,
          [prev.templateId]: getDefaultTexts(prev.templateId),
        },
        positions: {
          ...prev.positions,
          [prev.templateId]: getDefaultPositions(prev.templateId),
        },
      }),
      { coalesce: false, label: t('恢复默认') },
    );
  });

  const handleExport = useMemoizedFn(async () => {
    const node = memeRef.current;
    if (!node) return;
    if (!(await ensureExportAgreed())) return;

    // Finish any inline edit first so the exported image contains the final text.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    setExporting(true);
    node.classList.add('is-exporting');
    try {
      const result = await exportElement(node, {
        format: exportSettings.imageFormat,
        resolution: exportSettings.resolution,
        fileName: `${t('meme-file-prefix', { defaultValue: '表情包' })}-${template.name}-${formatTimestamp(new Date())}`,
      });

      if (result.mime !== result.requestedMime) {
        const actualFormat = result.fileName.split('.').pop()?.toUpperCase() ?? 'PNG';
        message.warning(t('当前浏览器不支持所选格式，已按 {{format}} 导出', { format: actualFormat }));
      } else {
        message.success(t('表情包已导出'));
      }
    } catch (error) {
      console.error('Failed to export meme', error);
      message.error(t('导出失败，请重试'));
    } finally {
      node.classList.remove('is-exporting');
      setExporting(false);
    }
  });

  return (
    <>
      <ToolWorkspace
        guide={<GuidePanel template={template} />}
        preview={
          <div className="meme-workbench">
            <TemplatePicker
              templates={MEME_TEMPLATES}
              activeTemplateId={template.id}
              onSelect={changeTemplate}
            />
            <div className="meme-workbench-preview">
              <MemePreview
                ref={memeRef}
                template={template}
                values={values}
                positions={positions}
                onChangeText={updateText}
                onMoveField={moveText}
                onReset={resetTemplate}
                isDefault={isDefault}
              />
            </div>
          </div>
        }
        settings={
          <ExportPanel
            exporting={exporting}
            exportFormat={exportSettings.imageFormat}
            exportResolution={exportSettings.resolution}
            onExport={handleExport}
            onExportFormatChange={exportSettings.setFormat}
            onExportResolutionChange={exportSettings.setResolution}
          />
        }
      />
      {agreementModal}
    </>
  );
}
