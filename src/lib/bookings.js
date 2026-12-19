/**
 * Saving booking enquiries to Firestore (collection "bookings").
 * Visitors can only create documents; reading them needs an admin login
 * (see /firestore.rules).
 */
import { rooms } from '../data/siteConfig.js';
import { roomOption, stayByKey } from '../data/helpers.js';
import { syncToSheet } from './sheets.js';

export const BOOKING_STATUSES = ['new', 'confirmed', 'completed', 'cancelled'];

/** Turns a form / assistant enquiry into the stored record. */
export function bookingRecord(f, source) {
  const r = rooms.find((x) => x.number === f.room);
  const children = Number(f.children) || 0;
  return {
    name: f.name.trim(),
    dial: f.dial ?? f.country?.dial ?? '+91',
    phone: f.phone,
    checkIn: f.checkIn, // YYYY-MM-DD
    checkOut: f.checkOut,
    adults: Number(f.adults) || 1,
    children,
    childAges: (f.childAges ?? []).slice(0, children).map(Number),
    stay: stayByKey(f.stay)?.key ?? '', // e.g. 'valley-3'
    stayLabel: stayByKey(f.stay)?.label ?? '', // e.g. 'Valley View Room – 3 sharing'
    rooms: Math.max(1, Number(f.rooms) || 1),
    room: r ? r.number : '',
    roomLabel: r ? roomOption(r) : '',
    meals: f.meals ?? [],
    requests: (f.requests ?? '').trim().slice(0, 1000),
    rulesAccepted: true,
    source, // 'form' | 'assistant'
    status: 'new',
  };
}

/**
 * Saves the enquiry and, in the same write, its anonymous hold (room type,
 * rooms, dates, status) so the availability calendar updates at once.
 * Resolves to the new document id.
 */
export async function saveBooking(record) {
  // The id is made here, before Firebase loads, so the Google Sheet copy goes out
  // even if Firebase can't load or the Firestore save fails.
  const id = newBookingId();
  syncToSheet('upsert', id, record);
  const [{ app, BOOKINGS, HOLDS }, { doc, getFirestore, serverTimestamp, writeBatch }] = await Promise.all([
    import('./firebase.js'),
    import('firebase/firestore'),
  ]);
  const db = getFirestore(app);
  const ref = doc(db, BOOKINGS, id);
  const batch = writeBatch(db);
  batch.set(ref, { ...record, createdAt: serverTimestamp() });
  const hold = holdFrom(record);
  if (hold) batch.set(doc(db, HOLDS, ref.id), { ...hold, createdAt: serverTimestamp() });
  // Firestore retries forever when offline; give up after 15 s so the guest isn't left waiting.
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 15000));
  await Promise.race([batch.commit(), timeout]);
  return ref.id;
}

/** A 20-character id like Firestore's own auto ids (letters and digits). */
function newBookingId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

/** The public part of a booking used for availability (no personal details). */
export function holdFrom(b) {
  const type = (b.stay ?? '').split('-')[0];
  if (!type || !b.checkIn || !b.checkOut) return null;
  return { type, rooms: Number(b.rooms) || 1, checkIn: b.checkIn, checkOut: b.checkOut, status: b.status ?? 'new' };
}

/** Short reference shown to the guest and the admin, e.g. "AR-7K2Q9F". */
export const bookingRef = (id) => `AR-${id.slice(0, 6).toUpperCase()}`;
