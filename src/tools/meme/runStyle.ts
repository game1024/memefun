import type { CSSProperties } from 'react';

import type { MemeTextRun } from './types';

/** CSS for a styled run; font-size is relative (em) to the field's base size. */
export function getRunCssStyle(run: Omit<MemeTextRun, 'text'>): CSSProperties | undefined {
  const style: CSSProperties = {};
  if (run.font) style.fontFamily = run.font;
  if (typeof run.fontSize === 'number' && run.fontSize !== 1) {
    style.fontSize = `${run.fontSize}em`;
  }
  if (typeof run.bold === 'boolean') style.fontWeight = run.bold ? 800 : 400;
  if (run.italic) style.fontStyle = 'italic';
  const decorations = [
    run.underline ? 'underline' : '',
    run.strike ? 'line-through' : '',
  ]
    .filter(Boolean)
    .join(' ');
  if (decorations) style.textDecorationLine = decorations;
  return Object.keys(style).length > 0 ? style : undefined;
}
