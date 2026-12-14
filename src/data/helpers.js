import manifest from './imageManifest.json';
import { contact, countries, foodContact, location, property, rooms, roomTitle } from './siteConfig.js';

const BASE = import.meta.env.BASE_URL;

export const hasImage = (name) => Boolean(name && manifest[name]);
export const imageMeta = (name) => manifest[name];

/** URL of the optimized image closest to (but not smaller than) the requested width. */
export function imageUrl(name, width = 1600, format = 'webp') {
  const m = manifest[name];
  if (!m) return '';
  const w = m.widths.find((x) => x >= width) ?? m.widths[m.widths.length - 1];
  return `${BASE}images/optimized/${name}-${w}.${format}`;
}

/* ── Photo folders ─────────────────────────────────────────────────────────
 * Photos are grouped by their real folder names on disk (see npm run images).
 * A folder matches itself and all its sub-folders ("ABlock" → "ABlock/…").
 */
const ALL = Object.entries(manifest).map(([key, m]) => ({ key, ...m }));
const inFolder = (folder, f) => folder === f || folder.startsWith(`${f}/`);

/** Image keys in the given folder(s), optionally with a cover file first. */
export function folderImages(folders, cover) {
  const list = [].concat(folders);
  const keys = ALL.filter((img) => list.some((f) => inFolder(img.folder, f))).map((img) => img.key);
  if (!cover) return keys;
  const first = keys.find((k) => k.endsWith(`-${cover}`));
  return first ? [first, ...keys.filter((k) => k !== first)] : keys;
}

/** The cover image key of a folder. */
export const folderCover = (folder, cover) => folderImages(folder, cover)[0];

/** Every property photo (not the attraction photos). */
export const propertyImages = () => ALL.filter((img) => img.folder !== 'Destinations' && img.folder !== 'Menu').map((img) => img.key);
export const folderOf = (key) => manifest[key]?.folder ?? '';

/* ── Rooms ─────────────────────────────────────────────────────────────── */
export const roomImages = (room) => folderImages(room.folder, room.cover);
export const roomById = (id) => rooms.find((r) => r.id === id) ?? null;
export const roomLabel = (r) => `Room ${r.number} · ${roomTitle(r)}`;

/* ── Links ─────────────────────────────────────────────────────────────── */
const cottageOrigin = () => (location.lat && location.lng ? `${location.lat},${location.lng}` : location.mapsQuery);

export const directionsUrl = (destName, region = 'Nilgiris, Tamil Nadu') =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(cottageOrigin())}&destination=${encodeURIComponent(`${destName}, ${region}`)}`;
export const cottageDirectionsUrl = () =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(cottageOrigin())}`;
export const mapEmbedUrl = () => `https://www.google.com/maps?q=${encodeURIComponent(cottageOrigin())}&z=15&output=embed`;

export const fullAddress = () =>
  [property.streetAddress, property.locality, property.state].filter(Boolean).join(', ') + ` – ${property.postalCode}`;

export const whatsappUrl = (message = '') =>
  `https://wa.me/${contact.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
export const telUrl = (phone = contact.phone) => `tel:${phone.replace(/\s/g, '')}`;
export const foodWhatsappUrl = (message = '') =>
  `https://wa.me/${foodContact.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

/* ── Prices ────────────────────────────────────────────────────────────── */
export const formatPrice = (n) => (n == null ? '' : `₹${Number(n).toLocaleString('en-IN')}`);
/** "A1 – Family Room · ₹3,000" (room pickers in the form and assistant). */
export const roomOption = (r) => `${r.number} – ${roomTitle(r)}${r.price ? ` · ${formatPrice(r.price)}` : ''}`;

export const defaultEnquiry = (roomName) =>
  `Hello ${property.fullName}, I would like to enquire about${roomName ? ` ${roomName}` : ' accommodation'}. Please confirm availability and tariff.`;

/** The formatted enquiry message sent to WhatsApp (booking form + assistant). */
export function enquiryMessage(f) {
  const ages = (f.childAges ?? []).filter((a) => a !== '' && a != null);
  const kids = Number(f.children) > 0 && ages.length ? `${f.children} (ages: ${ages.map(ageLabel).join(', ')})` : f.children;
  return [
    `Hello ${property.fullName}, I would like to enquire about accommodation.`,
    '',
    `Name: ${f.name.trim()}`,
    `Mobile: ${f.dial ? `${f.dial} ` : ''}${f.phone}`,
    `Check-in: ${f.checkIn}`,
    `Check-out: ${f.checkOut}`,
    `Adults: ${f.adults}`,
    `Children: ${kids}`,
    `Preferred Block: ${f.block || 'Any'}`,
    `Preferred Room: ${f.room || 'Any'}`,
    `Meals: ${f.meals?.length ? f.meals.join(', ') : 'None'}`,
    `Special Requests: ${f.requests?.trim() || 'None'}`,
    '',
    'Please confirm availability and tariff.',
  ].join('\n');
}

/** Child ages: 0 = under 1 year. */
export const CHILD_AGES = Array.from({ length: 18 }, (_, i) => String(i));
export const ageLabel = (a) => (String(a) === '0' ? 'under 1' : `${a} yrs`);

export const fmtDate = (iso) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/* ── Form input rules ──────────────────────────────────────────────────── */
export const DEFAULT_COUNTRY = countries[0];
export const countryByCode = (code) => countries.find((c) => c.code === code) ?? DEFAULT_COUNTRY;
/** Letters only: digits and symbols are dropped as the guest types. */
export const cleanName = (v) => v.replace(/[^\p{L}\p{M}\s.'-]/gu, '').replace(/\s{2,}/g, ' ').replace(/^\s+/, '');
export const isValidName = (v) => /\p{L}.*\p{L}/u.test(v.trim());
/** Digits only, without the country code, capped at the country's number length. */
export const cleanPhone = (v, country = DEFAULT_COUNTRY) => {
  let d = String(v).replace(/\D/g, '');
  const cc = country.dial.slice(1);
  if (d.length > country.digits && d.startsWith(cc)) d = d.slice(cc.length);
  else if (d.length > country.digits && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, country.digits);
};
export const isValidPhone = (v, country = DEFAULT_COUNTRY) =>
  v.length === country.digits && (country.code !== 'IN' || /^[6-9]/.test(v));
export const phoneError = (country = DEFAULT_COUNTRY) =>
  `Please enter a valid ${country.digits}-digit mobile number${country.code === 'IN' ? ' (starting with 6, 7, 8 or 9)' : ''}.`;
export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/* ── Attractions (no distances are shown: none are verified) ───────────── */
export const destinationImage = (dest) => dest.image;
export const formatDistance = () => null;
