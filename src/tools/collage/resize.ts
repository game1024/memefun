/**
 * Smart cell resizing for non-overlay collage templates.
 *
 * Templates are stored as normalized cell rectangles that tile the canvas.
 * Every internal boundary coordinate (e.g. y = 1/3) is a draggable divider
 * "line":
 *  - dragging a horizontal line moves the bottom edge of every cell above it
 *    and the top edge of every cell below it, so all cells in the same row
 *    change height together (and rows below shift);
 *  - dragging a vertical line moves the right edge of every cell on its left
 *    and the left edge of every cell on its right, so all cells in the same
 *    column change width together.
 *
 * Lines are global per coordinate: staggered layouts still sync cells that
 * share the same boundary y / x even when another tall cell sits between them.
 * Only the edge intervals where a cell actually has a border are hit-testable
 * (and highlighted); dragging any of those intervals moves the whole line.
 */
import type { CollageTemplate, RectCell } from './templates';
import type { CustomCellRect } from './types';

/** Minimum cell size (height or width) as a fraction of the canvas dimension. */
export const MIN_CELL_SIZE = 0.04;
/** Minimum distance kept between neighbouring divider lines (and canvas edges). */
export const MIN_LINE_GAP = 0.02;

const COORD_DECIMALS = 4;
const EDGE_EPS = 1e-3;

export type DividerAxis = 'vertical' | 'horizontal';

export interface DividerLine {
  coord: number;
  /** Edge intervals along the line (normalized), merged when touching/overlapping. */
  intervals: Array<[number, number]>;
}

export interface DividerLines {
  horizontal: DividerLine[];
  vertical: DividerLine[];
}

export interface DividerHit {
  axis: DividerAxis;
  coord: number;
}

export interface DividerHighlight {
  axis: DividerAxis;
  coord: number;
  intervals: Array<[number, number]>;
}

export function roundCoord(value: number): number {
  const factor = 10 ** COORD_DECIMALS;
  return Math.round(value * factor) / factor;
}

/** Rect-only, non-overlapping templates with at least two cells can be resized. */
export function isResizableTemplate(template: CollageTemplate | null): boolean {
  if (!template || template.cells.length < 2) return false;
  const cells = template.cells;
  if (!cells.every((cell) => cell.kind === 'rect')) return false;
  const rects = cells as RectCell[];
  for (let i = 0; i < rects.length; i += 1) {
    for (let j = i + 1; j < rects.length; j += 1) {
      const a = rects[i]!;
      const b = rects[j]!;
      const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (overlapX > EDGE_EPS && overlapY > EDGE_EPS) return false;
    }
  }
  return true;
}

/** Applies persisted custom cell geometry when it belongs to the resolved template. */
export function applyCustomCells(
  template: CollageTemplate | null,
  customCells: CustomCellRect[] | null,
  templateId: string,
): CollageTemplate | null {
  if (!template || !customCells) return template;
  if (template.id !== templateId) return template;
  if (!isResizableTemplate(template)) return template;
  if (customCells.length !== template.cells.length) return template;
  return {
    ...template,
    cells: customCells.map(([x, y, w, h]) => ({ kind: 'rect', x, y, w, h })),
  };
}

function mergeIntervals(intervals: Array<[number, number]>): Array<[number, number]> {
  const sorted = intervals
    .map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as [number, number])
    .sort((left, right) => left[0] - right[0]);
  const merged: Array<[number, number]> = [];
  for (const [a, b] of sorted) {
    const last = merged[merged.length - 1];
    if (last && a <= last[1] + EDGE_EPS) {
      last[1] = Math.max(last[1], b);
    } else {
      merged.push([a, b]);
    }
  }
  return merged;
}

/** Collects all internal horizontal / vertical divider lines of rect cells. */
export function getDividerLines(cells: RectCell[]): DividerLines {
  const horizontalMap = new Map<number, Array<[number, number]>>();
  const verticalMap = new Map<number, Array<[number, number]>>();

  const addHorizontal = (y: number, x0: number, x1: number) => {
    const coord = roundCoord(y);
    if (coord <= EDGE_EPS || coord >= 1 - EDGE_EPS) return;
    const list = horizontalMap.get(coord);
    if (list) list.push([x0, x1]);
    else horizontalMap.set(coord, [[x0, x1]]);
  };
  const addVertical = (x: number, y0: number, y1: number) => {
    const coord = roundCoord(x);
    if (coord <= EDGE_EPS || coord >= 1 - EDGE_EPS) return;
    const list = verticalMap.get(coord);
    if (list) list.push([y0, y1]);
    else verticalMap.set(coord, [[y0, y1]]);
  };

  for (const cell of cells) {
    addHorizontal(cell.y, cell.x, cell.x + cell.w);
    addHorizontal(cell.y + cell.h, cell.x, cell.x + cell.w);
    addVertical(cell.x, cell.y, cell.y + cell.h);
    addVertical(cell.x + cell.w, cell.y, cell.y + cell.h);
  }

  const toLines = (map: Map<number, Array<[number, number]>>): DividerLine[] =>
    Array.from(map.entries())
      .map(([coord, intervals]) => ({ coord, intervals: mergeIntervals(intervals) }))
      .sort((left, right) => left.coord - right.coord);

  return { horizontal: toLines(horizontalMap), vertical: toLines(verticalMap) };
}

/**
 * Finds the divider line under a normalized pointer position (tolerances are
 * expressed in the same normalized units). Edges count only where a cell
 * actually has a border along the line.
 */
export function hitTestDivider(
  lines: DividerLines,
  nx: number,
  ny: number,
  tolX: number,
  tolY: number,
): DividerHit | null {
  let best: { hit: DividerHit; score: number } | null = null;

  for (const line of lines.vertical) {
    const distance = Math.abs(nx - line.coord);
    if (distance > tolX || tolX <= 0) continue;
    if (!line.intervals.some(([a, b]) => ny >= a - tolY && ny <= b + tolY)) continue;
    const score = distance / tolX;
    if (!best || score < best.score) {
      best = { hit: { axis: 'vertical', coord: line.coord }, score };
    }
  }

  for (const line of lines.horizontal) {
    const distance = Math.abs(ny - line.coord);
    if (distance > tolY || tolY <= 0) continue;
    if (!line.intervals.some(([a, b]) => nx >= a - tolX && nx <= b + tolX)) continue;
    const score = distance / tolY;
    if (!best || score < best.score) {
      best = { hit: { axis: 'horizontal', coord: line.coord }, score };
    }
  }

  return best?.hit ?? null;
}

/** Allowed delta range for moving a divider line, keeping every cell valid. */
export function getLineDeltaBounds(
  axis: DividerAxis,
  coord: number,
  cells: RectCell[],
): { min: number; max: number } {
  const edges = new Set<number>([0, 1]);
  for (const cell of cells) {
    if (axis === 'vertical') {
      edges.add(roundCoord(cell.x));
      edges.add(roundCoord(cell.x + cell.w));
    } else {
      edges.add(roundCoord(cell.y));
      edges.add(roundCoord(cell.y + cell.h));
    }
  }
  const sorted = Array.from(edges).sort((left, right) => left - right);
  const index = sorted.findIndex((value) => Math.abs(value - coord) <= EDGE_EPS);

  let min = -Infinity;
  let max = Infinity;
  if (index >= 0) {
    const prev = index > 0 ? sorted[index - 1]! : 0;
    const next = index < sorted.length - 1 ? sorted[index + 1]! : 1;
    min = prev + MIN_LINE_GAP - coord;
    max = next - MIN_LINE_GAP - coord;
  }

  for (const cell of cells) {
    if (axis === 'vertical') {
      if (Math.abs(roundCoord(cell.x + cell.w) - coord) <= EDGE_EPS) {
        min = Math.max(min, MIN_CELL_SIZE - cell.w);
      }
      if (Math.abs(roundCoord(cell.x) - coord) <= EDGE_EPS) {
        max = Math.min(max, cell.w - MIN_CELL_SIZE);
      }
    } else {
      if (Math.abs(roundCoord(cell.y + cell.h) - coord) <= EDGE_EPS) {
        min = Math.max(min, MIN_CELL_SIZE - cell.h);
      }
      if (Math.abs(roundCoord(cell.y) - coord) <= EDGE_EPS) {
        max = Math.min(max, cell.h - MIN_CELL_SIZE);
      }
    }
  }

  if (!Number.isFinite(min)) min = 0;
  if (!Number.isFinite(max)) max = 0;
  if (min > max) return { min: 0, max: 0 };
  return { min, max };
}

function rectFromEdges(x0: number, y0: number, x1: number, y1: number): RectCell {
  return {
    kind: 'rect',
    x: roundCoord(x0),
    y: roundCoord(y0),
    w: roundCoord(x1 - x0),
    h: roundCoord(y1 - y0),
  };
}

/**
 * Moves a divider line by `delta` (normalized): cells above / left of the
 * line grow or shrink with it, cells below / right of it shift and resize.
 */
export function applyLineDelta(
  cells: RectCell[],
  axis: DividerAxis,
  coord: number,
  delta: number,
): RectCell[] {
  const target = roundCoord(coord + delta);

  return cells.map((cell) => {
    const x0 = roundCoord(cell.x);
    const x1 = roundCoord(cell.x + cell.w);
    const y0 = roundCoord(cell.y);
    const y1 = roundCoord(cell.y + cell.h);

    if (axis === 'vertical') {
      if (Math.abs(x1 - coord) <= EDGE_EPS) return rectFromEdges(x0, y0, target, y1);
      if (Math.abs(x0 - coord) <= EDGE_EPS) return rectFromEdges(target, y0, x1, y1);
      return cell;
    }

    if (Math.abs(y1 - coord) <= EDGE_EPS) return rectFromEdges(x0, y0, x1, target);
    if (Math.abs(y0 - coord) <= EDGE_EPS) return rectFromEdges(x0, target, x1, y1);
    return cell;
  });
}
