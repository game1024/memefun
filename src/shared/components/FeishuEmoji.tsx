import emojiSprite from '@/assets/feishu/emoji-sprite.png';

import { FEISHU_EMOJI_SPRITE, resolveFeishuEmoji } from '../lib/feishuEmoji';

import '../styles/feishu-emoji.css';

interface FeishuEmojiProps {
  /** Emoji key ("OK", "THUMBSUP") or Chinese name ("赞"); resolved case-insensitively. */
  name: string;
  /** Rendered height in px. */
  size?: number;
}

/**
 * Renders one Feishu emoji from the shared sprite sheet using an overflow-clipped
 * `<img>` window (so the emoji survives html-to-image exports).
 */
export default function FeishuEmoji({ name, size = 20 }: FeishuEmojiProps) {
  const emoji = resolveFeishuEmoji(name);

  if (!emoji) {
    return (
      <span className="fc-emoji fc-emoji-fallback" style={{ fontSize: Math.max(12, size - 4) }}>
        {name}
      </span>
    );
  }

  const scale = size / FEISHU_EMOJI_SPRITE.baseSize;
  const width = emoji.width * scale;
  const height = emoji.height * scale;

  return (
    <span className="fc-emoji" style={{ width, height }} aria-hidden>
      <img
        src={emojiSprite}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          left: -emoji.x * scale,
          top: -emoji.y * scale,
          width: FEISHU_EMOJI_SPRITE.width * scale,
          height: FEISHU_EMOJI_SPRITE.height * scale,
          maxWidth: 'none',
        }}
      />
    </span>
  );
}
