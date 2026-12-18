import type { KeyboardCoordinateGetter } from '@dnd-kit/core';

const ARROW_CODES = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'];

/**
 * Keyboard sorting that centres the dragged collision rect on the target card.
 *
 * dnd-kit's `sortableKeyboardCoordinates` bottom-aligns the dragged rect with
 * the target. Reply cards change height a lot when expanded, so a tall dragged
 * card keeps its collision centre on itself and arrow keys silently do nothing.
 * Centring on the target rect picks the neighbouring card regardless of height.
 */
export function createCenteredKeyboardCoordinates(ids: string[]): KeyboardCoordinateGetter {
  return (event, { context }) => {
    if (!ARROW_CODES.includes(event.code)) return undefined;
    const { active, collisionRect, droppableRects, over } = context;
    if (!active || !collisionRect) return undefined;

    event.preventDefault();

    const direction = event.code === 'ArrowDown' || event.code === 'ArrowRight' ? 1 : -1;
    const currentIndex = ids.indexOf(String(over?.id ?? active.id));
    if (currentIndex < 0) return undefined;

    const targetId = ids[currentIndex + direction];
    const targetRect = targetId ? droppableRects.get(targetId) : undefined;
    if (!targetRect) return undefined;

    return {
      x: targetRect.left + (targetRect.width - collisionRect.width) / 2,
      y: targetRect.top + (targetRect.height - collisionRect.height) / 2,
    };
  };
}
