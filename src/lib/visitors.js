/**
 * Website visitor counter, shown in the footer.
 *
 * One Firestore document (stats/visitors) holds { count }. Each browser adds 1
 * the first time it opens the site (remembered in localStorage), so the number
 * is unique visitors, not page views. The security rules only allow the count
 * to go up by exactly one at a time, and anyone may read it.
 */
import { useEffect, useState } from 'react';

const KEY = 'aruvi-visitor-counted';

async function countAndRead() {
  const [{ app }, fs] = await Promise.all([import('./firebase.js'), import('firebase/firestore')]);
  const db = fs.getFirestore(app);
  const ref = fs.doc(db, 'stats', 'visitors');
  let counted = false;
  try { counted = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }
  if (!counted) {
    try {
      await fs.setDoc(ref, { count: fs.increment(1) }, { merge: true });
      try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    } catch { /* rules not deployed yet, or offline: still try to show the count */ }
  }
  const snap = await fs.getDoc(ref);
  return snap.exists() ? Number(snap.data().count) || 0 : null;
}

/** Visitor total, or null until it has loaded (or if it can't be loaded). */
export function useVisitorCount() {
  const [count, setCount] = useState(null);
  useEffect(() => {
    let alive = true;
    const run = () => countAndRead().then((n) => alive && setCount(n)).catch(() => {});
    // wait until the page is idle so the counter never slows the first paint
    const id = window.requestIdleCallback ? requestIdleCallback(run, { timeout: 4000 }) : setTimeout(run, 2500);
    return () => {
      alive = false;
      if (window.cancelIdleCallback) cancelIdleCallback(id); else clearTimeout(id);
    };
  }, []);
  return count;
}
