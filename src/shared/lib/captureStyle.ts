/**
 * Style overrides applied only to the cloned root node while html-to-image
 * captures it.
 *
 * The capture is cropped to the node's bounding box, so the preview's outer
 * drop shadow on `.phone-frame` bleeds into the rounded corner cut-outs and
 * shows up as a faint dark gradient in the corners of exported images and
 * videos. Keep only `inset` shadow layers (the bezel highlight) while
 * capturing so those corners stay clean.
 */
export function getCaptureStyle(node: HTMLElement): Partial<CSSStyleDeclaration> | undefined {
  const boxShadow = getComputedStyle(node).boxShadow;
  if (!boxShadow || boxShadow === 'none') return undefined;

  // Split on top-level commas only, so commas inside rgb()/rgba() stay intact.
  const layers: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < boxShadow.length; index += 1) {
    const char = boxShadow[index];
    if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if (char === ',' && depth === 0) {
      layers.push(boxShadow.slice(start, index).trim());
      start = index + 1;
    }
  }
  layers.push(boxShadow.slice(start).trim());

  const insetLayers = layers.filter((layer) => /\binset\b/.test(layer));
  return { boxShadow: insetLayers.length > 0 ? insetLayers.join(', ') : 'none' };
}
