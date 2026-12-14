export type MemeTextAlign = 'left' | 'center' | 'right';

export interface MemeTextField {
  id: string;
  label: string;
  /** Placeholder shown when the field is empty. */
  hint?: string;
  defaultText: string;
  /** Optional styled default runs; falls back to plain defaultText when omitted. */
  defaultRuns?: MemeRichText;
  /** Center position as a percentage of the template image. */
  x: number;
  y: number;
  /** Max text box width as a percentage of the template image width. */
  width: number;
  /** Font size measured in template pixels (the template's natural size). */
  fontSize: number;
  fontWeight?: number;
  color?: string;
  strokeColor?: string;
  /** Outline width in template pixels, drawn behind the fill. */
  strokeWidth?: number;
  /** Rotation in degrees around the text box center. */
  rotation?: number;
  lineHeight?: number;
  letterSpacing?: number;
  align?: MemeTextAlign;
  maxLength?: number;
  /** Allow line breaks in this field (edited with a textarea). */
  multiline?: boolean;
}

export interface MemeTemplate {
  id: string;
  name: string;
  description: string;
  image: string;
  width: number;
  height: number;
  fields: MemeTextField[];
}

export interface MemeTextRun {
  text: string;
  /** CSS font-family applied to this run; undefined means the default font. */
  font?: string;
  /** Font size multiplier relative to the field's base size (1 = base, 1.2 = 120%). */
  fontSize?: number;
  /** true = bold, false = explicitly normal, undefined = inherit the field weight. */
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
}

export type MemeRichText = MemeTextRun[];

export type MemeTextValues = Record<string, MemeRichText>;

export interface MemePoint {
  x: number;
  y: number;
}

export type MemePositionValues = Record<string, MemePoint>;

/** template id -> field id -> text */
export type MemeTextsByTemplate = Record<string, MemeTextValues>;

/** template id -> field id -> position */
export type MemePositionsByTemplate = Record<string, MemePositionValues>;

export interface MemeConfig {
  templateId: string;
  texts: MemeTextsByTemplate;
  positions: MemePositionsByTemplate;
}
