import app from './app';
import feishu from './feishu';
import other from './other';
import shared from './shared';
import wechat from './wechat';

/**
 * English translations keyed by the original Chinese UI copy. Chinese needs no
 * resource bundle: missing keys simply render as the source text.
 */
const en: Record<string, string> = {
  ...app,
  ...shared,
  ...wechat,
  ...feishu,
  ...other,
};

export default en;
