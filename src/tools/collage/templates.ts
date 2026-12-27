/**
 * Collage template library.
 *
 * Every template is defined in normalized canvas coordinates (0..1 on both axes),
 * so a single definition stretches to every supported aspect ratio (3:4, 1:1,
 * 9:16, 2:3, 1:2, 4:3, 3:2, 16:9). Cell order is the image order: `cells[i]`
 * receives `images[i]`. Templates were measured from the reference app; see
 * `.claude/skills/test-memefun/references/collage.md` for the full spec.
 */

export interface RectCell {
  kind: 'rect';
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PolyCell {
  kind: 'poly';
  /** Polygon vertices in normalized canvas coordinates. */
  points: Array<[number, number]>;
}

export type HeartStyle = 'A' | 'B';

/** Heart silhouettes in a 100x100 box (stretched into each cell's bbox). */
export const HEART_PATH_DATA: Record<HeartStyle, string> = {
  A: 'M50 94 C24 76 5 55 5 33 C5 15 18 4 34 4 C42 4 48 9 50 17 C52 9 58 4 66 4 C82 4 95 15 95 33 C95 55 76 76 50 94 Z',
  B: 'M50 97 C30 82 6 60 6 35 C6 16 19 4 35 4 C43 4 48 8 50 15 C52 8 57 4 65 4 C81 4 94 16 94 35 C94 60 70 82 50 97 Z',
};

export interface HeartCell {
  kind: 'heart';
  heart: HeartStyle;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type TemplateCell = RectCell | PolyCell | HeartCell;

export interface CollageTemplate {
  id: string;
  count: number;
  /** Index = image index. */
  cells: TemplateCell[];
}

/* -------------------------------------------------------------------------- */
/* Builders                                                                    */
/* -------------------------------------------------------------------------- */

function R(x0: number, y0: number, x1: number, y1: number): RectCell {
  return { kind: 'rect', x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

function P(points: Array<[number, number]>): PolyCell {
  return { kind: 'poly', points };
}

function H(heart: HeartStyle, x0: number, y0: number, x1: number, y1: number): HeartCell {
  return { kind: 'heart', heart, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Uniform grid, cells in row-major order. */
function G(cols: number, rows: number): RectCell[] {
  const cells: RectCell[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      cells.push(R(c / cols, r / rows, (c + 1) / cols, (r + 1) / rows));
    }
  }
  return cells;
}

/** Horizontal bands: `[yEnd, xBoundaries]`, stacked from top to bottom. */
function B(...bands: Array<[number, number[]]>): RectCell[] {
  const cells: RectCell[] = [];
  let y0 = 0;
  for (const [y1, xs] of bands) {
    for (let i = 0; i < xs.length - 1; i += 1) {
      cells.push(R(xs[i]!, y0, xs[i + 1]!, y1));
    }
    y0 = y1;
  }
  return cells;
}

/** Vertical columns: `[xEnd, yBoundaries]`, stacked from left to right. */
function C(...cols: Array<[number, number[]]>): RectCell[] {
  const cells: RectCell[] = [];
  let x0 = 0;
  for (const [x1, ys] of cols) {
    for (let i = 0; i < ys.length - 1; i += 1) {
      cells.push(R(x0, ys[i]!, x1, ys[i + 1]!));
    }
    x0 = x1;
  }
  return cells;
}

function row(y0: number, y1: number, ...spans: Array<[number, number]>): RectCell[] {
  return spans.map(([x0, x1]) => R(x0, y0, x1, y1));
}

function tpl(count: number, index: number, cells: TemplateCell[]): CollageTemplate {
  return { id: `${count}-${index}`, count, cells };
}

/* -------------------------------------------------------------------------- */
/* Shared geometry                                                             */
/* -------------------------------------------------------------------------- */

/** Three small cells across the top (4-image #2/#4, 5-image #2 corners). */
const TRIPLE_TOP: Array<[number, number]> = [
  [0.124, 0.349],
  [0.388, 0.615],
  [0.654, 0.879],
];

/** 2x2 block of small cells used by 5-image #2 (centered horizontally, high). */
const QUAD_BLOCK: Array<[number, number, number, number]> = [
  [0.288, 0.19, 0.481, 0.384],
  [0.524, 0.19, 0.716, 0.384],
  [0.29, 0.424, 0.482, 0.619],
  [0.524, 0.425, 0.715, 0.618],
];

/** Windmill-X quad vertices (4-image #1), measured from the rendered effect. */
const WINDMILL_E: Array<[number, number]> = [
  [0.8044, 0],
  [1, 0],
  [1, 0.7677],
  [0.5191, 0.4907],
];
const WINDMILL_N: Array<[number, number]> = [
  [0, 0],
  [0.7609, 0],
  [0.4879, 0.4727],
  [0, 0.1917],
];
const WINDMILL_S: Array<[number, number]> = [
  [1, 0.8115],
  [1, 1],
  [0.2231, 1],
  [0.5, 0.5236],
];
const WINDMILL_W: Array<[number, number]> = [
  [0, 0.2356],
  [0.469, 0.5056],
  [0.1835, 1],
  [0, 1],
];

/* -------------------------------------------------------------------------- */
/* Templates per image count                                                   */
/* -------------------------------------------------------------------------- */

const TWO: CollageTemplate[] = [
  // 1. Two round hearts on white
  tpl(2, 1, [H('A', 0.084, 0.19, 0.643, 0.597), H('A', 0.532, 0.521, 0.917, 0.801)]),
  // 2. Two tall hearts
  tpl(2, 2, [H('B', 0.071, 0.197, 0.649, 0.755), H('B', 0.622, 0.535, 0.935, 0.833)]),
  // 3. Small top + full-width bottom
  tpl(2, 3, [R(0, 0.449, 1, 1), R(0.295, 0.085, 0.702, 0.356)]),
  // 4. Full-bleed background + centered vertical picture-in-picture
  tpl(2, 4, [R(0, 0, 1, 1), R(0.252, 0.16, 0.748, 0.837)]),
  // 5. Equal horizontal halves
  tpl(2, 5, [R(0, 0, 1, 0.5), R(0, 0.5, 1, 1)]),
  // 6. Equal vertical halves
  tpl(2, 6, [R(0, 0, 0.5, 1), R(0.5, 0, 1, 1)]),
  // 7. Left 60 / right 40
  tpl(2, 7, [R(0, 0, 0.6, 1), R(0.6, 0, 1, 1)]),
  // 8. Top 60 / bottom 40
  tpl(2, 8, [R(0, 0, 1, 0.6), R(0, 0.6, 1, 1)]),
  // 9. Left 40 / right 60
  tpl(2, 9, [R(0, 0, 0.4, 1), R(0.4, 0, 1, 1)]),
  // 10. Top 40 / bottom 60
  tpl(2, 10, [R(0, 0, 1, 0.4), R(0, 0.4, 1, 1)]),
];

const THREE: CollageTemplate[] = [
  // 1. Scrapbook: tall main + two small overlays on the right
  tpl(3, 1, [
    R(0, 0, 0.749, 1),
    R(0.5, 0.162, 0.817, 0.479),
    R(0.5, 0.518, 0.817, 0.835),
  ]),
  // 2. Full background + two stacked small pictures
  tpl(3, 2, [R(0, 0, 1, 1), R(0.297, 0.144, 0.703, 0.46), R(0.297, 0.539, 0.703, 0.855)]),
  // 3. Two halves + centered overlay
  tpl(3, 3, [R(0, 0, 1, 0.5), R(0, 0.5, 1, 1), R(0.228, 0.274, 0.772, 0.726)]),
  // 4. Three equal rows
  tpl(3, 4, G(1, 3)),
  // 5. Three equal columns
  tpl(3, 5, G(3, 1)),
  // 6. Top 2/3 + bottom two
  tpl(3, 6, [R(0, 0, 1, 2 / 3), R(0, 2 / 3, 0.5, 1), R(0.5, 2 / 3, 1, 1)]),
  // 7. Left half + right two
  tpl(3, 7, [R(0, 0, 0.5, 1), R(0.5, 0, 1, 0.5), R(0.5, 0.5, 1, 1)]),
  // 8. Left two + right half
  tpl(3, 8, [R(0, 0, 0.5, 0.5), R(0, 0.5, 0.5, 1), R(0.5, 0, 1, 1)]),
  // 9. Top half + bottom two
  tpl(3, 9, [R(0, 0, 1, 0.5), R(0, 0.5, 0.5, 1), R(0.5, 0.5, 1, 1)]),
  // 10. Top two + bottom half
  tpl(3, 10, [R(0, 0, 0.5, 0.5), R(0.5, 0, 1, 0.5), R(0, 0.5, 1, 1)]),
  // 11. Left half + right 1/3 & 2/3
  tpl(3, 11, [R(0, 0, 0.5, 1), R(0.5, 0, 1, 1 / 3), R(0.5, 1 / 3, 1, 1)]),
  // 12. Narrow / wide / narrow columns
  tpl(3, 12, [R(0, 0, 0.2, 1), R(0.2, 0, 0.78, 1), R(0.78, 0, 1, 1)]),
  // 13. Narrow left column + right two
  tpl(3, 13, [R(0, 0, 0.3, 1), R(0.3, 0, 1, 0.5), R(0.3, 0.5, 1, 1)]),
];

const FOUR: CollageTemplate[] = [
  // 1. Windmill-X quads separated by white diagonal bands
  tpl(4, 1, [P(WINDMILL_E), P(WINDMILL_N), P(WINDMILL_S), P(WINDMILL_W)]),
  // 2. Three small pictures on top + big bottom (measured)
  tpl(4, 2, [
    R(0, 0.462, 1, 1),
    ...TRIPLE_TOP.map(([x0, x1]) => R(x0, 0.116, x1, 0.385)),
  ]),
  // 3. Three bands + centered pill overlay (measured pill)
  tpl(4, 3, [
    ...G(1, 3),
    R(0.229, 0.392, 0.771, 0.609),
  ]),
  // 4. Full background + the same three small pictures (measured)
  tpl(4, 4, [R(0, 0, 1, 1), ...TRIPLE_TOP.map(([x0, x1]) => R(x0, 0.115, x1, 0.386))]),
  // 5. Two halves + central vertical strip split in two (measured)
  tpl(4, 5, [
    R(0, 0, 1, 0.496),
    R(0, 0.496, 1, 1),
    R(0.316, 0.153, 0.679, 0.476),
    R(0.316, 0.478, 0.679, 0.839),
  ]),
  // 6. 2x2 grid
  tpl(4, 6, G(2, 2)),
  // 7. Four equal rows
  tpl(4, 7, G(1, 4)),
  // 8. Four equal columns
  tpl(4, 8, G(4, 1)),
  // 9. Left half + right three
  tpl(4, 9, C([0.5, [0, 1]], [1, [0, 1 / 3, 2 / 3, 1]])),
  // 10. Left three + right half
  tpl(4, 10, C([0.5, [0, 1 / 3, 2 / 3, 1]], [1, [0, 1]])),
  // 11. Top two staggered / bottom two staggered
  tpl(4, 11, [R(0, 0, 0.3, 0.5), R(0.3, 0, 1, 0.5), R(0, 0.5, 2 / 3, 1), R(2 / 3, 0.5, 1, 1)]),
  // 12. Top half + bottom (left two / right big)
  tpl(4, 12, [R(0, 0, 1, 0.5), R(0, 0.5, 0.5, 0.78), R(0, 0.78, 0.5, 1), R(0.5, 0.5, 1, 1)]),
  // 13. Top half + bottom three
  tpl(4, 13, [R(0, 0, 1, 0.5), ...row(0.5, 1, [0, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 1])]),
  // 14. Top single + middle two + bottom single
  tpl(4, 14, [R(0, 0, 1, 0.33), R(0, 0.33, 0.5, 0.68), R(0.5, 0.33, 1, 0.68), R(0, 0.68, 1, 1)]),
  // 15. Left column + right top big + bottom two
  tpl(4, 15, [R(0, 0, 0.37, 1), R(0.37, 0, 1, 0.622), R(0.37, 0.622, 0.704, 1), R(0.704, 0.622, 1, 1)]),
  // 16. Top three + bottom half
  tpl(4, 16, B([0.5, [0, 1 / 3, 2 / 3, 1]], [1, [0, 1]])),
  // 17. Top two + middle single + bottom single
  tpl(4, 17, [R(0, 0, 0.5, 0.32), R(0.5, 0, 1, 0.32), R(0, 0.32, 1, 0.68), R(0, 0.68, 1, 1)]),
  // 18. Top single + middle single + bottom two
  tpl(4, 18, [R(0, 0, 1, 0.32), R(0, 0.32, 1, 0.68), R(0, 0.68, 0.5, 1), R(0.5, 0.68, 1, 1)]),
  // 19. Three columns, middle split in two
  tpl(4, 19, C([1 / 3, [0, 1]], [2 / 3, [0, 0.5, 1]], [1, [0, 1]])),
  // 20. Top two (left narrow) / bottom two (right narrow)
  tpl(4, 20, [R(0, 0, 0.37, 0.5), R(0.37, 0, 1, 0.5), R(0, 0.5, 0.593, 1), R(0.593, 0.5, 1, 1)]),
  // 21. Two columns with staggered horizontal splits
  tpl(4, 21, [R(0, 0, 0.5, 0.378), R(0, 0.378, 0.5, 1), R(0.5, 0, 1, 0.622), R(0.5, 0.622, 1, 1)]),
  // 22. Top three small + big bottom
  tpl(4, 22, [R(0, 0, 1 / 3, 0.311), R(1 / 3, 0, 2 / 3, 0.311), R(2 / 3, 0, 1, 0.311), R(0, 0.311, 1, 1)]),
  // 23. Staggered cross split (left/right, top/bottom)
  tpl(4, 23, [R(0, 0, 0.593, 0.622), R(0.593, 0, 1, 0.622), R(0, 0.622, 0.593, 1), R(0.593, 0.622, 1, 1)]),
  // 24. Staggered cross split (reversed)
  tpl(4, 24, [R(0, 0, 0.37, 0.378), R(0.37, 0, 1, 0.378), R(0, 0.378, 0.37, 1), R(0.37, 0.378, 1, 1)]),
];

const FIVE: CollageTemplate[] = [
  // 1. 2x2 quadrants + centered overlay
  tpl(5, 1, [...G(2, 2), R(0.321, 0.274, 0.682, 0.726)]),
  // 2. Full background + 2x2 small block (offset upward)
  tpl(5, 2, [R(0, 0, 1, 1), ...QUAD_BLOCK.map(([x0, y0, x1, y1]) => R(x0, y0, x1, y1))]),
  // 3. Five equal rows
  tpl(5, 3, G(1, 5)),
  // 4. Five equal columns
  tpl(5, 4, G(5, 1)),
  // 5. Left two + right three
  tpl(5, 5, C([0.5, [0, 0.5, 1]], [1, [0, 1 / 3, 2 / 3, 1]])),
  // 6. Left three + right two
  tpl(5, 6, C([0.5, [0, 1 / 3, 2 / 3, 1]], [1, [0, 0.5, 1]])),
  // 7. Top four small + big bottom
  tpl(5, 7, [R(0, 0, 0.25, 0.26), R(0.25, 0, 0.5, 0.26), R(0.5, 0, 0.75, 0.26), R(0.75, 0, 1, 0.26), R(0, 0.26, 1, 1)]),
  // 8. Left four small + big right
  tpl(5, 8, [...C([0.26, [0, 0.25, 0.5, 0.75, 1]]), R(0.26, 0, 1, 1)]),
  // 9. Framed pinwheel collage (5 pieces)
  tpl(5, 9, [
    R(0, 0, 0.76, 0.24),
    R(0.76, 0, 1, 0.78),
    R(0, 0.24, 0.2, 1),
    R(0.2, 0.24, 0.76, 0.78),
    R(0.2, 0.78, 1, 1),
  ]),
  // 10. Top two + middle single + bottom two
  tpl(5, 10, B([0.32, [0, 0.5, 1]], [0.68, [0, 1]], [1, [0, 0.5, 1]])),
  // 11. Top three + bottom two
  tpl(5, 11, B([0.5, [0, 1 / 3, 2 / 3, 1]], [1, [0, 0.5, 1]])),
  // 12. Top two + bottom three
  tpl(5, 12, B([0.5, [0, 0.5, 1]], [1, [0, 1 / 3, 2 / 3, 1]])),
  // 13. Top big + bottom four
  tpl(5, 13, [R(0, 0, 1, 0.82), ...row(0.82, 1, [0, 0.25], [0.25, 0.5], [0.5, 0.75], [0.75, 1])]),
  // 14. Left column split low; right column split high & low
  tpl(5, 14, C([0.5, [0, 0.69, 1]], [1, [0, 0.32, 0.69, 1]])),
  // 15. Left column split low + right big top + bottom two
  tpl(5, 15, [
    R(0, 0, 0.3, 0.69),
    R(0.3, 0, 1, 0.69),
    R(0, 0.69, 0.3, 1),
    R(0.3, 0.69, 0.67, 1),
    R(0.67, 0.69, 1, 1),
  ]),
  // 16. Left big + right four rows
  tpl(5, 16, [
    R(0, 0, 0.8, 1),
    R(0.8, 0, 1, 0.25),
    R(0.8, 0.25, 1, 0.5),
    R(0.8, 0.5, 1, 0.75),
    R(0.8, 0.75, 1, 1),
  ]),
  // 17. Top two + middle two + bottom single
  tpl(5, 17, B([0.32, [0, 0.5, 1]], [0.68, [0, 0.5, 1]], [1, [0, 1]])),
  // 18. Three columns, left & right split in half
  tpl(5, 18, C([0.3, [0, 0.5, 1]], [0.67, [0, 1]], [1, [0, 0.5, 1]])),
  // 19. Three columns, middle & right split in half
  tpl(5, 19, C([0.3, [0, 1]], [0.67, [0, 0.5, 1]], [1, [0, 0.5, 1]])),
  // 20. Left column split low + right top two + right big bottom
  tpl(5, 20, [
    R(0, 0, 0.3, 0.68),
    R(0, 0.68, 0.3, 1),
    R(0.3, 0, 0.67, 0.32),
    R(0.67, 0, 1, 0.32),
    R(0.3, 0.32, 1, 1),
  ]),
  // 21. Left big + right two + bottom (narrow left / wide right)
  tpl(5, 21, [R(0, 0, 0.67, 0.68), R(0.67, 0, 1, 0.31), R(0.67, 0.31, 1, 0.68), R(0, 0.68, 0.3, 1), R(0.3, 0.68, 1, 1)]),
  // 22. Top single + middle two + bottom two
  tpl(5, 22, B([0.31, [0, 1]], [0.68, [0, 0.5, 1]], [1, [0, 0.5, 1]])),
  // 23. Three columns, left & middle split in half
  tpl(5, 23, C([0.3, [0, 0.5, 1]], [0.67, [0, 0.5, 1]], [1, [0, 1]])),
  // 24. Top two + bottom three
  tpl(5, 24, B([0.69, [0, 0.5, 1]], [1, [0, 0.3, 0.67, 1]])),
  // 25. Framed pinwheel collage (variant)
  tpl(5, 25, [
    R(0, 0, 0.67, 0.27),
    R(0.67, 0, 1, 0.72),
    R(0, 0.27, 0.26, 1),
    R(0.26, 0.27, 0.67, 0.72),
    R(0.26, 0.72, 1, 1),
  ]),
  // 26. Left column split in half + right column three rows
  tpl(5, 26, C([0.69, [0, 0.5, 1]], [1, [0, 0.32, 0.68, 1]])),
];

const SIX: CollageTemplate[] = [
  // 1. Two columns x three rows
  tpl(6, 1, G(2, 3)),
  // 2. Top three + bottom three
  tpl(6, 2, B([0.5, [0, 1 / 3, 2 / 3, 1]], [1, [0, 1 / 3, 2 / 3, 1]])),
  // 3. Top three + left big + right two
  tpl(6, 3, [R(0, 0, 0.3, 0.32), R(0.3, 0, 0.685, 0.32), R(0.685, 0, 1, 0.32), R(0, 0.32, 0.685, 1), R(0.685, 0.32, 1, 0.68), R(0.685, 0.68, 1, 1)]),
  // 4. Left four rows + right two
  tpl(6, 4, C([0.26, [0, 0.21, 0.5, 0.76, 1]], [1, [0, 0.5, 1]])),
  // 5. Left two + right four rows
  tpl(6, 5, C([0.72, [0, 0.5, 1]], [1, [0, 0.21, 0.5, 0.76, 1]])),
  // 6. Top four + bottom two
  tpl(6, 6, B([0.26, [0, 0.25, 0.5, 0.75, 1]], [1, [0, 0.5, 1]])),
  // 7. Top five small + big bottom
  tpl(6, 7, B([0.26, [0, 0.2, 0.4, 0.6, 0.8, 1]], [1, [0, 1]])),
  // 8. Top two + bottom four
  tpl(6, 8, B([0.737, [0, 0.5, 1]], [1, [0, 0.2, 0.48, 0.78, 1]])),
  // 9. Six equal rows
  tpl(6, 9, G(1, 6)),
  // 10. Staggered top / bottom halves
  tpl(6, 10, [
    R(0, 0, 0.667, 0.5),
    R(0.667, 0, 1, 0.237),
    R(0.667, 0.237, 1, 0.5),
    R(0, 0.5, 0.3, 0.789),
    R(0, 0.789, 0.3, 1),
    R(0.3, 0.5, 1, 1),
  ]),
  // 11. Top three + left two + right big
  tpl(6, 11, [
    R(0, 0, 0.3, 0.31),
    R(0.3, 0, 0.667, 0.31),
    R(0.667, 0, 1, 0.31),
    R(0, 0.31, 0.3, 0.69),
    R(0, 0.69, 0.3, 1),
    R(0.3, 0.31, 1, 1),
  ]),
  // 12. Top big + bottom five
  tpl(6, 12, [R(0, 0, 1, 0.82), ...row(0.82, 1, [0, 0.2], [0.2, 0.4], [0.4, 0.6], [0.6, 0.8], [0.8, 1])]),
  // 13. Left column split low + right four rows
  tpl(6, 13, C([0.72, [0, 0.689, 1]], [1, [0, 0.21, 0.5, 0.76, 1]])),
  // 14. Left four rows + right column split low
  tpl(6, 14, C([0.26, [0, 0.21, 0.5, 0.76, 1]], [1, [0, 0.689, 1]])),
  // 15. Left: two small on top + big below; right: big top + two small bottom
  tpl(6, 15, [
    R(0, 0, 0.2, 0.18),
    R(0.2, 0, 0.5, 0.18),
    R(0, 0.18, 0.5, 1),
    R(0.5, 0, 1, 0.689),
    R(0.5, 0.689, 0.778, 1),
    R(0.778, 0.689, 1, 1),
  ]),
  // 16. Top three + middle two + bottom single
  tpl(6, 16, B([0.33, [0, 1 / 3, 2 / 3, 1]], [0.68, [0, 0.5, 1]], [1, [0, 1]])),
  // 17. Top single + middle four + bottom single
  tpl(6, 17, B([0.32, [0, 1]], [0.68, [0, 0.25, 0.5, 0.75, 1]], [1, [0, 1]])),
  // 18. Three columns (splits at 0.69 / 0.5 / 0.32)
  tpl(6, 18, C([0.3, [0, 0.689, 1]], [0.667, [0, 0.5, 1]], [1, [0, 0.32, 1]])),
  // 19. Three bands split at 2/3 / 1/2 / 0.3
  tpl(6, 19, B([0.32, [0, 0.667, 1]], [0.68, [0, 0.5, 1]], [1, [0, 0.3, 1]])),
  // 20. Top single + middle two + bottom three
  tpl(6, 20, B([0.32, [0, 1]], [0.68, [0, 0.5, 1]], [1, [0, 0.3, 0.667, 1]])),
  // 21. Top five tiny + big bottom
  tpl(6, 21, B([0.18, [0, 0.2, 0.4, 0.6, 0.8, 1]], [1, [0, 1]])),
  // 22. Top two + bottom four
  tpl(6, 22, B([0.82, [0, 0.5, 1]], [1, [0, 0.2, 0.48, 0.78, 1]])),
];

const SEVEN: CollageTemplate[] = [
  // 1. Top four + bottom three
  tpl(7, 1, B([0.5, [0, 0.25, 0.5, 0.75, 1]], [1, [0, 1 / 3, 2 / 3, 1]])),
  // 2. Top three + middle two + bottom two
  tpl(7, 2, B([0.3, [0, 0.3, 0.667, 1]], [0.67, [0, 0.5, 1]], [1, [0, 0.5, 1]])),
  // 3. Top three + middle single + bottom three
  tpl(7, 3, B([0.32, [0, 1 / 3, 2 / 3, 1]], [0.68, [0, 1]], [1, [0, 1 / 3, 2 / 3, 1]])),
  // 4. 3 columns 25/50/25 with a central tall picture (image 1)
  tpl(7, 4, [
    R(0.25, 0.25, 0.75, 0.75),
    R(0, 0, 0.25, 0.5),
    R(0, 0.5, 0.25, 1),
    R(0.25, 0, 0.75, 0.25),
    R(0.25, 0.75, 0.75, 1),
    R(0.75, 0, 1, 0.5),
    R(0.75, 0.5, 1, 1),
  ]),
  // 5. Left four rows + right three
  tpl(7, 5, C([0.26, [0, 0.21, 0.5, 0.76, 1]], [1, [0, 1 / 3, 2 / 3, 1]])),
  // 6. Top three + bottom four
  tpl(7, 6, B([0.5, [0, 1 / 3, 2 / 3, 1]], [1, [0, 0.2, 0.48, 0.78, 1]])),
  // 7. Top big + middle three + bottom three
  tpl(7, 7, B([0.51, [0, 1]], [0.78, [0, 0.3, 0.667, 1]], [1, [0, 0.3, 0.667, 1]])),
  // 8. Left big + right 2 cols x 3 rows
  tpl(7, 8, C([0.48, [0, 1]], [0.76, [0, 0.33, 0.7, 1]], [1, [0, 0.33, 0.7, 1]])),
  // 9. Left 2x2 + right three rows (images 4-7 on the left, 1-3 on the right)
  tpl(7, 9, [
    R(0.5, 0, 1, 1 / 3),
    R(0.5, 1 / 3, 1, 2 / 3),
    R(0.5, 2 / 3, 1, 1),
    R(0, 0, 0.25, 0.5),
    R(0.25, 0, 0.5, 0.5),
    R(0, 0.5, 0.25, 1),
    R(0.25, 0.5, 0.5, 1),
  ]),
  // 10. Top three + middle two + bottom two (vertical split at 0.68)
  tpl(7, 10, [
    R(0, 0, 0.3, 0.32),
    R(0.3, 0, 0.685, 0.32),
    R(0.685, 0, 1, 0.32),
    R(0, 0.32, 0.685, 0.68),
    R(0.685, 0.32, 1, 0.68),
    R(0, 0.68, 0.685, 1),
    R(0.685, 0.68, 1, 1),
  ]),
  // 11. Left three + right four
  tpl(7, 11, C([0.76, [0, 0.32, 0.69, 1]], [1, [0, 0.22, 0.51, 0.78, 1]])),
  // 12. Top 3x2 grid + bottom single
  tpl(7, 12, B([0.31, [0, 0.3, 0.667, 1]], [0.69, [0, 0.3, 0.667, 1]], [1, [0, 1]])),
  // 13. Left two + right big top + bottom four
  tpl(7, 13, [
    R(0, 0, 0.48, 0.32),
    R(0, 0.32, 0.48, 0.82),
    R(0.48, 0, 1, 0.82),
    R(0, 0.82, 0.2, 1),
    R(0.2, 0.82, 0.48, 1),
    R(0.48, 0.82, 0.78, 1),
    R(0.78, 0.82, 1, 1),
  ]),
  // 14. Top two + middle two + bottom three
  tpl(7, 14, B([0.51, [0, 0.48, 1]], [0.78, [0, 0.48, 1]], [1, [0, 0.3, 0.667, 1]])),
  // 15. Top two + middle three + bottom two
  tpl(7, 15, B([0.32, [0, 0.68, 1]], [0.69, [0, 0.3, 0.68, 1]], [1, [0, 0.3, 1]])),
  // 16. Three columns (2 / 3 / 2)
  tpl(7, 16, C([0.3, [0, 0.68, 1]], [0.667, [0, 0.33, 0.68, 1]], [1, [0, 0.33, 1]])),
  // 17. Three columns (3 / 3 / 1)
  tpl(7, 17, C([0.3, [0, 0.32, 0.68, 1]], [0.667, [0, 0.32, 0.68, 1]], [1, [0, 1]])),
  // 18. Top three + middle two + bottom two
  tpl(7, 18, B([0.32, [0, 0.3, 0.667, 1]], [0.68, [0, 0.5, 1]], [1, [0, 0.667, 1]])),
  // 19. Three columns (3 / 2 / 2)
  tpl(7, 19, C([0.3, [0, 0.32, 0.67, 1]], [0.667, [0, 0.5, 1]], [1, [0, 0.67, 1]])),
  // 20. Left big + right two + bottom four
  tpl(7, 20, [
    R(0, 0, 0.48, 0.829),
    R(0.48, 0, 1, 0.316),
    R(0.48, 0.316, 1, 0.829),
    R(0, 0.829, 0.2, 1),
    R(0.2, 0.829, 0.48, 1),
    R(0.48, 0.829, 0.78, 1),
    R(0.78, 0.829, 1, 1),
  ]),
  // 21. Top big + bottom 3x2 grid
  tpl(7, 21, B([0.622, [0, 1]], [0.824, [0, 0.3, 0.667, 1]], [1, [0, 0.3, 0.667, 1]])),
  // 22. Top 3x2 grid + bottom big
  tpl(7, 22, B([0.149, [0, 0.3, 0.667, 1]], [0.378, [0, 0.3, 0.667, 1]], [1, [0, 1]])),
  // 23. Left tall + right 3 cols x 2 rows
  tpl(7, 23, C([0.28, [0, 1]], [0.54, [0, 0.5, 1]], [0.82, [0, 0.5, 1]], [1, [0, 0.5, 1]])),
];

const EIGHT: CollageTemplate[] = [
  // 1. Two columns x four rows
  tpl(8, 1, G(2, 4)),
  // 2. Four columns x two rows (measured column cuts 0.204 / 0.481 / 0.778)
  tpl(8, 2, B([0.5, [0, 0.204, 0.481, 0.778, 1]], [1, [0, 0.204, 0.481, 0.778, 1]])),
  // 3. Three columns (left 2 / middle 3 / right 3)
  tpl(8, 3, C([0.3, [0, 0.5, 1]], [0.667, [0, 0.3, 0.67, 1]], [1, [0, 0.3, 0.67, 1]])),
  // 4. Three columns (left 3 / middle 2 / right 3)
  tpl(8, 4, C([0.3, [0, 0.3, 0.67, 1]], [0.667, [0, 0.5, 1]], [1, [0, 0.3, 0.67, 1]])),
  // 5. Top four small + bottom 2x2
  tpl(8, 5, B([0.17, [0, 0.25, 0.5, 0.75, 1]], [0.67, [0, 0.5, 1]], [1, [0, 0.5, 1]])),
  // 6. Top three + middle two + bottom three
  tpl(8, 6, B([0.33, [0, 1 / 3, 2 / 3, 1]], [0.7, [0, 0.5, 1]], [1, [0, 1 / 3, 2 / 3, 1]])),
  // 7. Top two + middle three + bottom three
  tpl(8, 7, B([0.33, [0, 0.5, 1]], [0.7, [0, 1 / 3, 2 / 3, 1]], [1, [0, 1 / 3, 2 / 3, 1]])),
  // 8. Asymmetric halves (measured)
  tpl(8, 8, [
    R(0, 0, 0.5, 0.387),
    R(0, 0.387, 0.5, 0.773),
    R(0.5, 0.224, 1, 0.615),
    R(0.5, 0.615, 1, 1),
    R(0, 0.773, 0.25, 1),
    R(0.25, 0.773, 0.5, 1),
    R(0.5, 0, 0.75, 0.224),
    R(0.75, 0, 1, 0.224),
  ]),
  // 9. Three bands with mixed splits (measured)
  tpl(8, 9, [
    R(0, 0.249, 0.5, 0.751),
    R(0.5, 0.249, 1, 0.751),
    R(0, 0, 0.5, 0.249),
    R(0.5, 0.751, 1, 1),
    R(0, 0.751, 0.25, 1),
    R(0.25, 0.751, 0.5, 1),
    R(0.5, 0, 0.75, 0.249),
    R(0.75, 0, 1, 0.249),
  ]),
  // 10. Top three + middle three + bottom two
  tpl(8, 10, B([0.24, [0, 0.3, 0.667, 1]], [0.5, [0, 0.3, 0.667, 1]], [1, [0, 0.5, 1]])),
  // 11. Three columns (left 2 / middle 2 / right 4)
  tpl(8, 11, C([0.333, [0, 0.5, 1]], [0.87, [0, 0.5, 1]], [1, [0, 0.22, 0.5, 0.78, 1]])),
  // 12. Top three + middle two + bottom three
  tpl(8, 12, B([0.31, [0, 0.3, 0.685, 1]], [0.69, [0, 0.685, 1]], [1, [0, 0.3, 0.685, 1]])),
  // 13. Top single + middle two + bottom five
  tpl(8, 13, B([0.32, [0, 1]], [0.82, [0, 0.5, 1]], [1, [0, 0.2, 0.4, 0.6, 0.8, 1]])),
  // 14. Top 2x2 grid + bottom four
  tpl(8, 14, B([0.32, [0, 0.5, 1]], [0.82, [0, 0.5, 1]], [1, [0, 0.2, 0.48, 0.78, 1]])),
  // 15. Top big + middle three + bottom four
  tpl(8, 15, B([0.5, [0, 1]], [0.78, [0, 0.2, 0.48, 1]], [1, [0, 0.2, 0.48, 0.78, 1]])),
  // 16. Top two + middle three + bottom three
  tpl(8, 16, B([0.5, [0, 0.667, 1]], [0.78, [0, 0.3, 0.667, 1]], [1, [0, 0.3, 0.667, 1]])),
  // 17. Top two + middle three + bottom three (top split at 0.5)
  tpl(8, 17, B([0.5, [0, 0.5, 1]], [0.78, [0, 0.3, 0.667, 1]], [1, [0, 0.3, 0.667, 1]])),
  // 18. Three columns (left 3 / middle 3 / right 2)
  tpl(8, 18, C([0.3, [0, 0.32, 0.68, 1]], [0.667, [0, 0.32, 0.68, 1]], [1, [0, 0.5, 1]])),
  // 19. Top three + middle two + bottom three (narrow bands)
  tpl(8, 19, B([0.28, [0, 0.315, 0.685, 1]], [0.72, [0, 0.5, 1]], [1, [0, 0.315, 0.685, 1]])),
  // 20. Three columns (left 3 / middle 2 / right 3)
  tpl(8, 20, C([0.26, [0, 0.32, 0.68, 1]], [0.72, [0, 0.5, 1]], [1, [0, 0.32, 0.68, 1]])),
];

const NINE: CollageTemplate[] = [
  // 1. Top big + bottom 2x4 grid
  tpl(9, 1, B([0.5, [0, 1]], [0.75, [0, 0.25, 0.5, 0.75, 1]], [1, [0, 0.25, 0.5, 0.75, 1]])),
  // 2. Three columns (left 3 / middle 3 staggered / right 3)
  tpl(9, 2, C([0.2, [0, 0.32, 0.69, 1]], [0.76, [0, 0.22, 0.78, 1]], [1, [0, 0.32, 0.69, 1]])),
  // 3. Top two + middle three + bottom four
  tpl(9, 3, B([0.32, [0, 0.48, 1]], [0.82, [0, 0.24, 0.72, 1]], [1, [0, 0.24, 0.48, 0.72, 1]])),
  // 4. 3x3 grid
  tpl(9, 4, G(3, 3)),
  // 5. Top four small + middle single + bottom four small
  tpl(9, 5, B([0.118, [0, 0.2, 0.48, 0.78, 1]], [0.868, [0, 1]], [1, [0, 0.2, 0.48, 0.78, 1]])),
  // 6. Top single + middle four + bottom four
  tpl(9, 6, B([0.29, [0, 1]], [0.65, [0, 0.2, 0.48, 0.78, 1]], [1, [0, 0.2, 0.48, 0.78, 1]])),
  // 7. Left narrow column (4) + right top two + right big + right bottom two
  tpl(9, 7, [
    R(0, 0, 0.3, 0.24),
    R(0, 0.24, 0.3, 0.51),
    R(0, 0.51, 0.3, 0.81),
    R(0, 0.81, 0.3, 1),
    R(0.3, 0, 0.667, 0.24),
    R(0.667, 0, 1, 0.24),
    R(0.3, 0.24, 1, 0.81),
    R(0.3, 0.81, 0.667, 1),
    R(0.667, 0.81, 1, 1),
  ]),
  // 8. Top single + 3x3 staggered rows + bottom two
  tpl(9, 8, B([0.24, [0, 1]], [0.51, [0, 0.3, 0.667, 1]], [0.78, [0, 0.3, 0.667, 1]], [1, [0, 0.5, 1]])),
  // 9. Three rows of three (narrow top/bottom bands)
  tpl(9, 9, B([0.18, [0, 0.3, 0.667, 1]], [0.82, [0, 0.3, 0.667, 1]], [1, [0, 0.3, 0.667, 1]])),
  // 10. Top five small + 2x2 below
  tpl(9, 10, B([0.2, [0, 0.2, 0.4, 0.6, 0.8, 1]], [0.65, [0, 0.48, 1]], [1, [0, 0.48, 1]])),
  // 11. Top three + middle three + bottom three (offset rows)
  tpl(9, 11, B([0.32, [0, 0.48, 0.76, 1]], [0.68, [0, 0.2, 0.48, 1]], [1, [0, 0.48, 0.76, 1]])),
  // 12. Top three + middle two + bottom four
  tpl(9, 12, B([0.31, [0, 0.24, 0.72, 1]], [0.82, [0, 0.48, 1]], [1, [0, 0.24, 0.48, 0.72, 1]])),
  // 13. Top-left 2x2 small + top-right big + bottom-left big + right middle + right bottom two
  tpl(9, 13, [
    R(0, 0, 0.2, 0.22),
    R(0.2, 0, 0.48, 0.22),
    R(0, 0.22, 0.2, 0.49),
    R(0.2, 0.22, 0.48, 0.49),
    R(0.48, 0, 1, 0.49),
    R(0, 0.49, 0.48, 1),
    R(0.48, 0.49, 1, 0.78),
    R(0.48, 0.78, 0.76, 1),
    R(0.76, 0.78, 1, 1),
  ]),
  // 14. 3x3 grid (splits at 0.26/0.72 and 0.28/0.72)
  tpl(9, 14, B([0.28, [0, 0.26, 0.72, 1]], [0.72, [0, 0.26, 0.72, 1]], [1, [0, 0.26, 0.72, 1]])),
  // 15. Left narrow column (4) + central tall + right narrow column (4)
  tpl(9, 15, C([0.167, [0, 0.22, 0.5, 0.78, 1]], [0.815, [0, 1]], [1, [0, 0.22, 0.5, 0.78, 1]])),
  // 16. Left tall + right 4x2 grid
  tpl(9, 16, [
    R(0, 0, 0.2, 1),
    ...B([0.5, [0.2, 0.407, 0.63, 0.852, 1]], [1, [0.2, 0.407, 0.63, 0.852, 1]]),
  ]),
  // 17. Left 3 + middle (1 + 2) + right 3
  tpl(9, 17, [
    R(0, 0, 0.204, 0.324),
    R(0, 0.324, 0.204, 0.703),
    R(0.204, 0, 0.759, 0.703),
    R(0.759, 0, 1, 0.324),
    R(0.759, 0.324, 1, 0.703),
    R(0, 0.703, 0.204, 1),
    R(0.204, 0.703, 0.481, 1),
    R(0.481, 0.703, 0.759, 1),
    R(0.759, 0.703, 1, 1),
  ]),
  // 18. Three columns (2 / 3 / 4)
  tpl(9, 18, C([0.26, [0, 0.51, 1]], [0.69, [0, 0.32, 0.7, 1]], [1, [0, 0.24, 0.51, 0.78, 1]])),
  // 19. Top two + middle three + bottom four
  tpl(9, 19, B([0.29, [0, 0.5, 1]], [0.71, [0, 0.24, 0.667, 1]], [1, [0, 0.24, 0.5, 0.778, 1]])),
  // 20. 3x3 grid (columns 0.3/0.667, rows 0.224/0.5)
  tpl(9, 20, B([0.224, [0, 0.3, 0.667, 1]], [0.5, [0, 0.3, 0.667, 1]], [1, [0, 0.3, 0.667, 1]])),
];

const TEMPLATES_BY_COUNT: Record<number, CollageTemplate[]> = {
  2: TWO,
  3: THREE,
  4: FOUR,
  5: FIVE,
  6: SIX,
  7: SEVEN,
  8: EIGHT,
  9: NINE,
};

/** Single-image fallback used when exactly one image is loaded (no layout choice). */
export const SINGLE_TEMPLATE: CollageTemplate = {
  id: 'single',
  count: 1,
  cells: [R(0, 0, 1, 1)],
};

export const MIN_COLLAGE_IMAGES = 2;

export function getTemplatesForCount(count: number): CollageTemplate[] {
  return TEMPLATES_BY_COUNT[count] ?? [];
}

export function getTemplateById(count: number, id: string): CollageTemplate | null {
  return getTemplatesForCount(count).find((template) => template.id === id) ?? null;
}

/** Resolves the saved template id for a count, falling back to the first template. */
export function resolveTemplate(count: number, templateId: string): CollageTemplate | null {
  if (count === 1) return SINGLE_TEMPLATE;
  const templates = getTemplatesForCount(count);
  if (templates.length === 0) return null;
  return templates.find((template) => template.id === templateId) ?? templates[0]!;
}
