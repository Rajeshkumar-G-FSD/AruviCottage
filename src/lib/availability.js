/**
 * Room availability for the booking calendars.
 *
 * Every booking also writes an anonymous "hold" to Firestore (collection
 * "holds": room type, number of rooms, dates and status — no name or phone).
 * Holds are public, so the website can count how many rooms of each type are
 * taken on each night and hide the dates that are sold out.
 * A hold stops counting once the admin marks the booking "cancelled".
 */
import { useEffect, useMemo, useState } from 'react';
import { rooms } from '../data/siteConfig.js';
import { todayISO } from '../data/helpers.js';

/** Statuses that keep a room taken. */
export const isBlocking = (status) => status !== 'cancelled';
/** Number of rooms of a type, e.g. deluxe → 7, valley → 5. */
export const roomsOfType = (type) => rooms.filter((r) => r.type === type).length;

const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (iso, n) => { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); };

/** Map of night (YYYY-MM-DD) → rooms taken per type, e.g. { deluxe: 3, valley: 5 }. */
export function usageFrom(holds) {
  const map = new Map();
  for (const h of holds) {
    if (!isBlocking(h.status) || !h.type || !h.checkIn || !h.checkOut) continue;
    for (let d = h.checkIn; d < h.checkOut; d = addDays(d, 1)) {
      const u = map.get(d) ?? {};
      u[h.type] = (u[h.type] ?? 0) + (Number(h.rooms) || 1);
      map.set(d, u);
    }
  }
  return map;
}

/** Rooms of a type still free on a night. */
export const freeOn = (usage, type, night) => Math.max(0, roomsOfType(type) - (usage.get(night)?.[type] ?? 0));

/** First night in [checkIn, checkOut) with fewer than `need` rooms free, or null. */
export function firstShortage(usage, type, checkIn, checkOut, need = 1) {
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) {
    const free = freeOn(usage, type, d);
    if (free < need) return { night: d, free };
  }
  return null;
}

/* ── One shared live listener for the whole page ─────────────────────── */
let state = { holds: [], ready: false, error: null };
const listeners = new Set();
let started = false;
const emit = (next) => { state = next; listeners.forEach((l) => l(state)); };

async function start() {
  started = true;
  try {
    const [{ app, HOLDS }, { collection, getFirestore, onSnapshot, query, where }] = await Promise.all([
      import('./firebase.js'),
      import('firebase/firestore'),
    ]);
    onSnapshot(
      query(collection(getFirestore(app), HOLDS), where('checkOut', '>', todayISO())),
      (snap) => emit({ holds: snap.docs.map((d) => d.data()), ready: true, error: null }),
      (err) => { console.warn('Availability unavailable:', err.code ?? err.message); emit({ ...state, ready: true, error: err.code ?? 'error' }); },
    );
  } catch (err) {
    console.warn('Availability unavailable:', err);
    emit({ ...state, ready: true, error: 'load' });
  }
}

/** Live room usage: { usage, ready, error }. If it can't load, nothing is hidden. */
export function useAvailability(enabled = true) {
  const [s, setS] = useState(state);
  useEffect(() => {
    if (!enabled) return undefined;
    listeners.add(setS);
    setS(state);
    if (!started) start();
    return () => { listeners.delete(setS); };
  }, [enabled]);
  const usage = useMemo(() => usageFrom(s.holds), [s.holds]);
  return { usage, ready: s.ready, error: s.error };
}

/** Readable sold-out message, e.g. "Only 1 Valley View Room is free on 18 Dec 2026." */
export function shortageMessage(short, label, fmt) {
  return short.free === 0
    ? `${label}s are fully booked on the night of ${fmt(short.night)}. Please choose other dates.`
    : `Only ${short.free} ${label}${short.free === 1 ? ' is' : 's are'} free on the night of ${fmt(short.night)}. Please choose fewer rooms or other dates.`;
}
