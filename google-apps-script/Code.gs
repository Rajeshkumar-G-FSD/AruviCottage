/**
 * Aruvi Cottages — enquiry sheet.
 *
 * Every website enquiry (booking form and chat assistant) is written here:
 *   Enquiries  – new enquiries, not confirmed yet
 *   Confirmed  – marked Confirmed or Completed in the website's /admin dashboard
 *   Cancelled  – marked Cancelled in /admin
 * When the status changes in /admin, the row moves to the matching tab.
 * Each tab is sorted by check-in date, with a Month column (e.g. "Jan 2027").
 *
 * Setup (once, by the sheet's owner):
 *   1. In the sheet: Extensions → Apps Script. Delete what is there, paste this file, Save.
 *   2. Run the "setup" function once (▶ Run) and allow the permissions it asks for.
 *   3. Deploy → New deployment → type "Web app".
 *        Execute as: Me      Who has access: Anyone
 *      Deploy, then copy the Web app URL (ends in /exec).
 *   4. Paste that URL into SHEET_WEBHOOK_URL in src/lib/sheets.js, rebuild and upload the site.
 * After editing this script later: Deploy → Manage deployments → Edit → Version "New version".
 */

/** Must match SHEET_KEY in src/lib/sheets.js. */
const KEY = 'aruvi-enquiries';
const TZ = 'Asia/Kolkata';

const TAB_FOR_STATUS = { new: 'Enquiries', confirmed: 'Confirmed', completed: 'Confirmed', cancelled: 'Cancelled' };
const TABS = ['Enquiries', 'Confirmed', 'Cancelled'];

const HEADERS = [
  'Reference', 'Month', 'Check-in', 'Check-out', 'Nights', 'Name', 'Mobile', 'Room type & occupancy', 'Rooms',
  'Adults', 'Children', "Children's ages", 'Meals', 'Special requests', 'Status', 'Source', 'Enquired on', 'Updated on', 'ID',
];
const COL = Object.fromEntries(HEADERS.map((h, i) => [h, i + 1]));
const STATUS_LABEL = { new: 'New enquiry', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' };

/** Run once from the editor: creates the three tabs with headers. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  TABS.forEach((name) => sheet_(ss, name));
}

/** Opening the web app URL in a browser shows this, to check it is live. */
function doGet() {
  return ContentService.createTextOutput('Aruvi Cottages enquiry sheet is connected.');
}

function doPost(e) {
  let data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad request' }); }
  if (!data || data.key !== KEY || !/^[A-Za-z0-9]{10,40}$/.test(String(data.id || ''))) return json_({ ok: false, error: 'denied' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActive();
    const old = removeRow_(ss, data.id); // a booking lives in exactly one tab
    if (data.action === 'delete') return json_({ ok: true });

    const b = data.booking || {};
    const tab = sheet_(ss, TAB_FOR_STATUS[b.status] || 'Enquiries');
    tab.appendRow(row_(data.id, b, old));
    sort_(tab);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

/* ── helpers ─────────────────────────────────────────────────────────── */

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Text a guest typed must never run as a formula in the sheet. */
function text_(v, max) {
  let s = String(v == null ? '' : v).slice(0, max || 500);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return s;
}

function date_(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : '';
}

function row_(id, b, old) {
  const inDate = date_(b.checkIn);
  const outDate = date_(b.checkOut);
  const nights = inDate && outDate ? Math.round((outDate - inDate) / 86400000) : '';
  const ages = (b.childAges || []).map((a) => `${Number(a)} yrs`).join(', ');
  const created = b.createdAt ? new Date(b.createdAt) : new Date();
  return [
    'AR-' + String(id).slice(0, 6).toUpperCase(),
    inDate ? Utilities.formatDate(inDate, TZ, 'MMM yyyy') : '',
    inDate,
    outDate,
    nights,
    text_(b.name, 80),
    "'" + text_(b.dial, 6).replace(/^'/, '') + ' ' + text_(b.phone, 20).replace(/^'/, ''),
    text_(b.stayLabel, 80),
    Number(b.rooms) || 1,
    Number(b.adults) || 0,
    Number(b.children) || 0,
    ages,
    text_((b.meals || []).join(', '), 100),
    text_(b.requests, 1000),
    STATUS_LABEL[b.status] || 'New enquiry',
    b.source === 'assistant' ? 'Chat assistant' : 'Booking form',
    old && old.created ? old.created : created,
    new Date(),
    id,
  ];
}

function sheet_(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#173f2e').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.getRange('C:D').setNumberFormat('dd mmm yyyy');
    sh.getRange('Q:R').setNumberFormat('dd mmm yyyy, hh:mm');
    sh.getRange('G:G').setNumberFormat('@');
    sh.setColumnWidth(COL['Special requests'], 260);
    sh.setColumnWidth(COL['Room type & occupancy'], 220);
  }
  return sh;
}

/** Deletes the booking's row from whichever tab holds it; returns its "Enquired on" date. */
function removeRow_(ss, id) {
  for (const name of TABS) {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) continue;
    const ids = sh.getRange(2, COL.ID, sh.getLastRow() - 1, 1).getValues();
    for (let i = ids.length - 1; i >= 0; i--) {
      if (String(ids[i][0]) === String(id)) {
        const created = sh.getRange(i + 2, COL['Enquired on']).getValue();
        sh.deleteRow(i + 2);
        return { created };
      }
    }
  }
  return null;
}

/** Month-wise order: by check-in date, then by enquiry time. */
function sort_(sh) {
  const n = sh.getLastRow() - 1;
  if (n < 2) return;
  sh.getRange(2, 1, n, HEADERS.length).sort([
    { column: COL['Check-in'], ascending: true },
    { column: COL['Enquired on'], ascending: true },
  ]);
}
