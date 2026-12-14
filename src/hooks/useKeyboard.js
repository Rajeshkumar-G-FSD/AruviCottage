import { useEffect } from 'react';

/** Binds key handlers, e.g. { Escape: close, ArrowLeft: prev } while `enabled`. */
export default function useKeyboard(map, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e) => map[e.key]?.(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [map, enabled]);
}
