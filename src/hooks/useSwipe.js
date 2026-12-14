import { useRef } from 'react';

/**
 * Touch swipe detection. Returns handlers to spread on an element.
 * axis: 'x' | 'y' | 'both'
 */
export default function useSwipe({ onNext, onPrev, axis = 'both', threshold = 45 }) {
  const start = useRef(null);
  return {
    onTouchStart: (e) => {
      const t = e.touches[0];
      start.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e) => {
      if (!start.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.current.x;
      const dy = t.clientY - start.current.y;
      start.current = null;
      const horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal && axis !== 'y' && Math.abs(dx) > threshold) (dx < 0 ? onNext : onPrev)();
      else if (!horizontal && axis !== 'x' && Math.abs(dy) > threshold) (dy < 0 ? onNext : onPrev)();
    },
  };
}
