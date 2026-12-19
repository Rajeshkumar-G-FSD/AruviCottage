# Aruvi Cottages — saving every enquiry to Google Sheets

Every enquiry from the website (booking form and chat assistant) is saved to your Google Sheet automatically,
whether or not it becomes a booking.

| Tab | What goes there |
|---|---|
| **Enquiries** | New enquiries that are not confirmed yet |
| **Confirmed** | Enquiries you mark **Confirmed** or **Completed** in the website admin (`/admin`) — the row moves here |
| **Cancelled** | Enquiries you mark **Cancelled** in `/admin` — the row moves here |

Columns: Reference · Month · Check-in · Check-out · Nights · Name · Mobile · Room type & occupancy · Rooms · Adults ·
Children · Children's ages · Meals · Special requests · Status · Source · Enquired on · Updated on · ID.
Rows are sorted by check-in date, so each tab reads month by month.

Sheet: https://docs.google.com/spreadsheets/d/1woTJifIKpAy251av7DeNLudp8b8LjdTxwO8B2n6t98o/edit

## Part 1 — Install the script in the sheet (about 5 minutes)

Do this signed in to Google as the **owner of the sheet**, on a computer (not the phone app).

1. Open the sheet.
2. Menu **Extensions → Apps Script**. A new tab opens with a file called `Code.gs`.
3. Select everything in `Code.gs` and delete it.
4. Paste the **whole script** (below, or `google-apps-script/Code.gs` in the project).
5. Click the **Save** icon (💾). If asked for a project name, type `Aruvi Enquiries`.
6. In the toolbar, the function drop-down next to **▶ Run** — choose **setup**. Click **▶ Run**.
7. Google asks for permission:
   - **Review permissions** → choose your account.
   - "Google hasn't verified this app" → **Advanced** → **Go to Aruvi Enquiries (unsafe)**.
     (This is your own script; the warning appears for every personal script.)
   - **Allow**.
8. Go back to the sheet: you now have three tabs — **Enquiries**, **Confirmed**, **Cancelled** — with green headers.
   (You can delete the empty "Sheet1" tab.)

## Part 2 — Publish the script as a web app

1. In Apps Script, top right: **Deploy → New deployment**.
2. Click the ⚙ gear next to "Select type" → **Web app**.
3. Fill in:
   - Description: `Aruvi website`
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy** (allow permissions again if asked).
5. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy…/exec`.
6. Check it: open the URL in a new browser tab. It should say
   **"Aruvi Cottages enquiry sheet is connected."**
7. Send this URL to the website developer.

## Part 3 — Connect the website (developer)

1. Paste the URL into `SHEET_WEBHOOK_URL` in `src/lib/sheets.js`.
2. Build and upload the site (`release/aruvi-cottages-cpanel.zip` → cPanel `public_html`).
3. Send a test enquiry from the website → a row appears in **Enquiries** within a few seconds.
4. Log in to `/admin` and click **Sync to sheet** once — this copies the enquiries received before the sheet was connected.

## Daily use

- **New enquiry** → appears in **Enquiries** automatically.
- **Confirm a booking** → in `/admin`, change its status to **Confirmed** → the row moves to **Confirmed**.
- **Guest cancels** → status **Cancelled** → row moves to **Cancelled** (and the dates open up again in the website calendar).
- **Spam / test enquiry** → **Delete** in `/admin` → the row is removed from the sheet.
- Always change statuses in `/admin`, not in the sheet: the sheet follows the website, not the other way round.
  You can add your own notes in extra columns to the right, but rows move between tabs when the status changes,
  so keep important notes in `/admin` or in the **Special requests** text.

## Troubleshooting

| Problem | Fix |
|---|---|
| The URL shows "Sorry, unable to open the file" | Deployment access must be **Anyone**. Deploy → Manage deployments → ✏ Edit → Who has access: Anyone. |
| No new rows appear | Open the web app URL — if it doesn't say "connected", redeploy (Part 2). Check the URL in `src/lib/sheets.js` ends in `/exec`. |
| Script was edited but nothing changed | Deploy → Manage deployments → ✏ Edit → Version: **New version** → Deploy. The URL stays the same. |
| Rows in the wrong tab | Change the status again in `/admin`; the row moves. |
| Want to stop the sheet sync | Deploy → Manage deployments → **Archive**. The website keeps working (WhatsApp and Firebase are unaffected). |

## Good to know

- Guests never wait for the sheet: WhatsApp opens and the booking is saved in Firebase even if Google Sheets is slow or down.
- Anything a guest types is stored as plain text, never as a formula.
- The web app address must be public for the website to reach it. It only accepts enquiries in the website's format.
  Don't post the URL publicly; if junk rows ever appear, create a new deployment and give the developer the new URL.
- Share the sheet only with people who should see guests' names and phone numbers.

## The script (`Code.gs`)

```javascript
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
```
