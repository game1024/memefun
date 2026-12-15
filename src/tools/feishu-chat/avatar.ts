import { AVATAR_PRESETS } from '@/shared/lib/avatarPresets';

const PRESET_AVATARS = new Set(AVATAR_PRESETS.map((preset) => preset.src));

/**
 * Preset avatars are square drawings with a white margin around a rounded
 * artwork. Inside a circular Feishu avatar that margin reads as a rounded
 * square, so they get a slight zoom to fill the circle.
 */
export function isPresetAvatar(src: string): boolean {
  return PRESET_AVATARS.has(src);
}
