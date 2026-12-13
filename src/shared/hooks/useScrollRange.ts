import { useEffect, useState, type RefObject } from 'react';

/**
 * Tracks the scrollable distance of the chat body inside a phone preview.
 * Used to estimate the generated video length before exporting.
 */
export function useScrollRange<T extends HTMLElement>(ref: RefObject<T | null>): number {
  const [range, setRange] = useState(0);

  useEffect(() => {
    const scroller = ref.current?.querySelector<HTMLElement>('[data-export-scroll]');
    if (!scroller) return;

    const inner = scroller.querySelector<HTMLElement>('[data-export-inner]');
    const update = () => {
      setRange(Math.max(0, scroller.scrollHeight - scroller.clientHeight));
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    if (inner) observer.observe(inner);

    return () => observer.disconnect();
  }, [ref]);

  return range;
}
