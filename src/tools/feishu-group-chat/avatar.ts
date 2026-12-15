import { AVATAR_PRESETS } from '@/shared/lib/avatarPresets';

const PRESET_AVATARS = new Set(AVATAR_PRESETS.map((preset) => preset.src));

/** Preset avatars need a slight zoom to fill circular Feishu avatars. */
export function isPresetAvatar(src: string): boolean {
  return PRESET_AVATARS.has(src);
}
