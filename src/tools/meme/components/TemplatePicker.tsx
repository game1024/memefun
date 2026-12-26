import { useEffect, useRef, useState } from 'react';

import { useAppLanguage } from '@/i18n';

import { getRunCssStyle } from '../runStyle';
import { getMemeTextStyle } from '../textStyle';
import type { MemeTemplate } from '../types';

import '../styles.css';

interface TemplatePickerProps {
  templates: MemeTemplate[];
  activeTemplateId: string;
  onSelect: (templateId: string) => void;
}

/** Vertical template picker placed on the left side of the preview area. */
export default function TemplatePicker({
  templates,
  activeTemplateId,
  onSelect,
}: TemplatePickerProps) {
  const { t } = useAppLanguage();

  return (
    <aside className="meme-template-picker" aria-label={t('表情包模板')}>
      <div className="meme-template-picker-title">{t('表情包模板')}</div>
      <div className="meme-template-list" role="group" aria-label={t('表情包模板')}>
        {templates.map((template) => {
          const active = template.id === activeTemplateId;
          return (
            <button
              key={template.id}
              type="button"
              className={`meme-template-option${active ? ' is-active' : ''}`}
              aria-pressed={active}
              title={template.description}
              onClick={() => onSelect(template.id)}
            >
              <TemplateThumbnail template={template} />
              <span className="meme-template-option-name">{template.name}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

/** Small preview of the template with its preset text overlaid. */
function TemplateThumbnail({ template }: { template: MemeTemplate }) {
  const thumbRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = thumbRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = width > 0 ? width / template.width : 0;

  return (
    <span className="meme-template-option-thumb" ref={thumbRef}>
      <img src={template.image} alt="" draggable={false} />
      {scale > 0 &&
        template.fields.map((field) => {
          const runs = field.defaultRuns?.length
            ? field.defaultRuns
            : [{ text: field.defaultText }];
          const plain = runs.map((run) => run.text).join('');
          if (!plain.trim()) return null;
          return (
            <span
              key={field.id}
              className="meme-text"
              style={getMemeTextStyle(field, scale)}
            >
              {runs.map((run, index) => {
                const style = getRunCssStyle(run);
                return style ? (
                  <span key={index} style={style}>
                    {run.text}
                  </span>
                ) : (
                  <span key={index}>{run.text}</span>
                );
              })}
            </span>
          );
        })}
    </span>
  );
}
