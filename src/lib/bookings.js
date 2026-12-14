/**
 * Saving booking enquiries to Firestore (collection "bookings").
 * Visitors can only create documents; reading them needs an admin login
 * (see /firestore.rules).
 */
import { rooms } from '../data/siteConfig.js';
import { roomOption, stayByKey } from '../data/helpers.js';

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

/** Saves the enquiry; resolves to the new document id. */
export async function saveBooking(record) {
  const [{ app, BOOKINGS }, { addDoc, collection, getFirestore, serverTimestamp }] = await Promise.all([
    import('./firebase.js'),
    import('firebase/firestore'),
  ]);
  const save = addDoc(collection(getFirestore(app), BOOKINGS), { ...record, createdAt: serverTimestamp() });
  // Firestore retries forever when offline; give up after 15 s so the guest isn't left waiting.
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 15000));
  const ref = await Promise.race([save, timeout]);
  return ref.id;
}

/** Short reference shown to the guest and the admin, e.g. "AR-7K2Q9F". */
export const bookingRef = (id) => `AR-${id.slice(0, 6).toUpperCase()}`;
