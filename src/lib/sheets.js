/**
 * Copies every enquiry to the Google Sheet (Enquiries / Confirmed / Cancelled tabs).
 *
 * The sheet runs a small Apps Script web app (google-apps-script/Code.gs in this
 * repo — see README "Enquiries in Google Sheets"). Paste its web app URL below;
 * while it is empty nothing is sent.
 */
export const SHEET_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbxCggevUXcK7IT46xfRzfNTCmmtHUzR4rSzMxoXb1QUSrdN2klPs5CHAmq2ui0-TKVA/exec';
/** Must match KEY in google-apps-script/Code.gs. */
const SHEET_KEY = 'aruvi-enquiries';

const FIELDS = ['name', 'dial', 'phone', 'checkIn', 'checkOut', 'adults', 'children', 'childAges', 'stay', 'stayLabel',
  'rooms', 'meals', 'requests', 'source', 'status'];

const toISO = (t) => (t?.toDate ? t.toDate() : t instanceof Date ? t : new Date()).toISOString();

/**
 * Fire-and-forget: the guest never waits for the sheet, and a failure here
 * never blocks WhatsApp or Firestore.
 * action 'upsert' (new enquiry or status change) | 'delete'.
 */
export function syncToSheet(action, id, booking = {}) {
  if (!SHEET_WEBHOOK_URL || !id) return Promise.resolve();
  const data = Object.fromEntries(FIELDS.map((k) => [k, booking[k]]));
  data.createdAt = toISO(booking.createdAt);
  // text/plain + no-cors: a "simple" request, so Apps Script needs no CORS setup
  return fetch(SHEET_WEBHOOK_URL, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ key: SHEET_KEY, action, id, booking: data }),
  }).catch(() => {});
}
