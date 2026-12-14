import type { CSSProperties } from 'react';

import type { MemeTextField } from './types';

/** Build the absolute-positioned style for a text field at a given render scale. */
export function getMemeTextStyle(field: MemeTextField, scale: number): CSSProperties {
  return {
    left: `${field.x}%`,
    top: `${field.y}%`,
    width: `${field.width}%`,
    transform: `translate(-50%, -50%) rotate(${field.rotation ?? 0}deg)`,
    fontSize: `${field.fontSize * scale}px`,
    fontWeight: field.fontWeight ?? 800,
    color: field.color ?? '#111111',
    lineHeight: field.lineHeight ?? 1.15,
    letterSpacing: field.letterSpacing ? `${field.letterSpacing * scale}px` : undefined,
    textAlign: field.align ?? 'center',
    WebkitTextStroke: field.strokeWidth
      ? `${field.strokeWidth * scale}px ${field.strokeColor ?? '#ffffff'}`
      : undefined,
    paintOrder: field.strokeWidth ? 'stroke fill' : undefined,
  };
}
