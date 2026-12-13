export function makeAvatar(background: string, foreground: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">` +
    `<rect width="96" height="96" fill="${background}"/>` +
    `<circle cx="48" cy="37" r="17" fill="${foreground}"/>` +
    `<path d="M14 94c3.2-21 19-32 34-32s30.8 11 34 32z" fill="${foreground}"/>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const AVATAR_PALETTES = [
  ['#DCE9FF', '#7C9BC9'],
  ['#FFE2D4', '#D79575'],
  ['#DDF3E4', '#6FB98F'],
  ['#E8E0FF', '#9C8CD6'],
  ['#FFE9C7', '#C79A54'],
  ['#D8F3F8', '#62A9B8'],
] as const;

/** Deterministic placeholder avatar for a member index. */
export function makePaletteAvatar(index: number): string {
  const palette = AVATAR_PALETTES[index % AVATAR_PALETTES.length] ?? AVATAR_PALETTES[0];
  return makeAvatar(palette[0], palette[1]);
}
