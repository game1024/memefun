import { AVATAR_PRESETS } from '@/shared/lib/avatarPresets';

const PRESET_AVATARS = new Set(AVATAR_PRESETS.map((preset) => preset.src));

/** Preset avatars already have a white margin; X avatars are rounded squares so no zoom is needed. */
export function isPresetAvatar(src: string): boolean {
  return PRESET_AVATARS.has(src);
}
