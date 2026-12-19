import manifest from './imageManifest.json';
import { ADULT_AGE, FREE_CHILD_MAX_AGE, contact, countries, foodContact, location, property, rooms, roomTitle, roomTypes, stayOptions } from './siteConfig.js';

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
/** Guests see two room types, never individual room numbers. */
export const roomCategories = Object.keys(roomTypes).map((type) => ({
  id: type, type, count: rooms.filter((r) => r.type === type).length,
}));
/** 'deluxe' / 'valley' from a page id — also accepts old room ids such as 'a4'. */
export const roomTypeOf = (id) => (roomTypes[id] ? id : rooms.find((r) => r.id === id)?.type ?? null);
export const roomById = (id) => roomCategories.find((c) => c.id === roomTypeOf(id)) ?? null;
/** Photos of a room type: each room's main photo first, then window views, then the rest (no duplicates). */
export const roomImages = (cat) => {
  const list = rooms.filter((r) => r.type === cat.type);
  const all = [
    ...list.map((r) => folderCover(r.folder, r.cover)),
    ...(cat.type === 'valley' ? folderImages('Valley View Windows') : []),
    ...list.flatMap((r) => folderImages(r.folder)),
  ].filter(Boolean);
  const seen = new Set();
  return all.filter((k) => { const n = k.split('-').pop(); if (seen.has(n)) return false; seen.add(n); return true; });
};
export const roomLabel = (r) => roomTypes[r.type].plural;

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

/* ── Rooms, sharing & tariffs ──────────────────────────────────────────── */
export const formatPrice = (n) => (n == null ? '' : `₹${Number(n).toLocaleString('en-IN')}`);
/** Tariff text: the price, or "On request" while it isn't set in siteConfig.js. */
export const tariff = (price) => (price == null ? 'On request' : formatPrice(price));
/** The regular rate shown crossed out above the price ('' when there is none). */
export const wasTariff = (o) => (o?.was && o.price != null && o.was > o.price ? formatPrice(o.was) : '');
/** Strike-through for plain text (chat messages): "₹3,000" → "₹̶3̶,̶0̶0̶0̶". */
export const strike = (s) => [...s].map((ch) => `${ch}\u0336`).join('');
/** Guests never see the actual tariff: only the crossed-out regular rate and this. */
export const PRICE_CTA = 'Best price on enquiry';
/** "₹̶3̶,̶0̶0̶0̶ · best price on enquiry" for plain text (chat). */
export const tariffText = (o) => (wasTariff(o) ? `${strike(wasTariff(o))} · best price on enquiry` : 'price on enquiry');
/** "Deluxe Room" (older enquiries that stored a room). */
export const roomOption = (r) => roomTitle(r);
export const stayByKey = (key) => stayOptions.find((o) => o.key === key) ?? null;
/** "2 adults + 2 kids" */
export const occupancyText = (o) => `${o.adults} adult${o.adults === 1 ? '' : 's'} + ${o.kids} kid${o.kids === 1 ? '' : 's'}`;
/** "Valley View Room – 3 sharing (max 3 adults + 2 kids) · On request" */
export const stayOptionText = (o) => `${o.label} (max ${occupancyText(o)})`;
/** Sharing summary of a room type, e.g. "2 / 3 / 4 sharing". */
export const sharingSummary = (type) => `${roomTypes[type].sharing.map((o) => o.guests).join(' / ')} sharing`;
export const CHILD_CHARGE_NOTE = `Children above ${FREE_CHILD_MAX_AGE} years are charged.`;
/** How many of the given ages are charged (above 8 years). */
export const chargedChildren = (ages = []) => ages.filter((a) => a !== '' && a != null && Number(a) > FREE_CHILD_MAX_AGE).length;
/** " – 1 charged (above 8 yrs)" or '' */
export const chargedSuffix = (ages) => {
  const n = chargedChildren(ages);
  return n ? ` – ${n} charged (above ${FREE_CHILD_MAX_AGE} yrs)` : '';
};
export const TARIFF_NOTE = `Tariffs are per room, per night, without breakfast. Children above ${FREE_CHILD_MAX_AGE} years are chargeable.`;
export const KIDS_NOTE = `Kids are children below ${ADULT_AGE} years; from ${ADULT_AGE} years they count as adults.`;

/**
 * Checks the guests fit the chosen stay. Children aged 12+ count as adults.
 * With no stay chosen, the largest room (4 sharing) is used. Returns an error message or null.
 */
export function occupancyError({ adults, children, childAges = [], stay, rooms: roomCount = 1 }) {
  const n = Math.max(1, Number(roomCount) || 1);
  const ages = childAges.slice(0, Number(children) || 0).map(Number);
  const kids = ages.filter((a) => a < ADULT_AGE).length;
  const grown = (Number(adults) || 0) + ages.filter((a) => a >= ADULT_AGE).length;
  const o = stayByKey(stay) ?? stayOptions.reduce((a, b) => (b.adults > a.adults ? b : a));
  const maxA = o.adults * n;
  const maxK = o.kids * n;
  if (grown <= maxA && kids <= maxK) return null;
  const need = Math.max(Math.ceil(grown / o.adults), Math.ceil(kids / o.kids));
  const what = stayByKey(stay) ? o.label : 'one room';
  const counted = ages.some((a) => a >= ADULT_AGE) ? ` (children ${ADULT_AGE}+ count as adults, so that’s ${grown} adults)` : '';
  return `${n} × ${what} fits at most ${occupancyText({ adults: maxA, kids: maxK })}${counted}. Please choose ${need} rooms or a bigger sharing option.`;
}

export const defaultEnquiry = (roomName) =>
  `Hello ${property.fullName}, I would like to enquire about${roomName ? ` ${roomName}` : ' accommodation'}. Please confirm availability and tariff.`;

/** The formatted enquiry message sent to WhatsApp (booking form + assistant). */
export function enquiryMessage(f) {
  const ages = (f.childAges ?? []).filter((a) => a !== '' && a != null);
  const kids = Number(f.children) > 0 && ages.length ? `${f.children} (ages: ${ages.map(ageLabel).join(', ')})${chargedSuffix(ages)}` : f.children;
  return [
    `Hello ${property.fullName}, I would like to enquire about accommodation.`,
    '',
    `Name: ${f.name.trim()}`,
    `Mobile: ${f.dial ? `${f.dial} ` : ''}${f.phone}`,
    `Check-in: ${f.checkIn}`,
    `Check-out: ${f.checkOut}`,
    `Adults: ${f.adults}`,
    `Children: ${kids}`,
    `Room Type: ${roomTypes[stayByKey(f.stay)?.type]?.plural ?? 'Any'}`,
    `Occupancy: ${stayByKey(f.stay) ? `${stayByKey(f.stay).guests} sharing (max ${occupancyText(stayByKey(f.stay))})` : 'Any'}`,
    `Number of Rooms: ${f.rooms || 1}`,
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
