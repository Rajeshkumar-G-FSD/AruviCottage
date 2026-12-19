/**
 * Admin "Export Excel": one .xlsx file with a tab per stage —
 *   Enquiries (not confirmed yet) · Confirmed (confirmed + completed) · Cancelled · All
 * Each tab is sorted by check-in date and has a Month column, so it reads month by month.
 * The Excel library is loaded only when the button is clicked.
 */
import { ageLabel } from '../data/helpers.js';
import { bookingRef } from './bookings.js';

const STATUS_LABEL = { new: 'New enquiry', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' };
const TABS = [
  { sheet: 'Enquiries', test: (b) => (b.status ?? 'new') === 'new' },
  { sheet: 'Confirmed', test: (b) => b.status === 'confirmed' || b.status === 'completed' },
  { sheet: 'Cancelled', test: (b) => b.status === 'cancelled' },
  { sheet: 'All', test: () => true },
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 'YYYY-MM-DD' → Date. Excel has no time zones and the library writes dates as UTC, so use UTC midnight. */
const day = (iso) => { const [y, m, d] = String(iso ?? '').split('-').map(Number); return y ? new Date(Date.UTC(y, m - 1, d)) : null; };
/** A real moment (enquiry time) → the same wall-clock time in UTC, so Excel shows local (IST) time. */
const wallClock = (t) => (t ? new Date(t.getTime() - t.getTimezoneOffset() * 60000) : null);
const createdAt = (b) => (b.createdAt?.toDate ? b.createdAt.toDate() : b.createdAt instanceof Date ? b.createdAt : null);

// [header, width, value(b)]  — Date values get a date format
const COLUMNS = [
  ['Reference', 12, (b) => bookingRef(b.id)],
  ['Month', 10, (b) => { const d = day(b.checkIn); return d ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : ''; }],
  ['Check-in', 13, (b) => day(b.checkIn)],
  ['Check-out', 13, (b) => day(b.checkOut)],
  ['Nights', 8, (b) => { const a = day(b.checkIn); const z = day(b.checkOut); return a && z ? Math.round((z - a) / 864e5) : null; }],
  ['Name', 24, (b) => b.name ?? ''],
  ['Mobile', 18, (b) => `${b.dial ?? ''} ${b.phone ?? ''}`.trim()],
  ['Room type & occupancy', 30, (b) => b.stayLabel || ''],
  ['Rooms', 8, (b) => Number(b.rooms) || 1],
  ['Adults', 8, (b) => Number(b.adults) || 0],
  ['Children', 9, (b) => Number(b.children) || 0],
  ["Children's ages", 18, (b) => (b.childAges ?? []).map(ageLabel).join(', ')],
  ['Meals', 22, (b) => (b.meals ?? []).join(', ')],
  ['Special requests', 40, (b) => b.requests ?? ''],
  ['Status', 13, (b) => STATUS_LABEL[b.status] ?? 'New enquiry'],
  ['Source', 14, (b) => (b.source === 'assistant' ? 'Chat assistant' : 'Booking form')],
  ['Enquired on', 18, (b) => wallClock(createdAt(b))],
];

const header = COLUMNS.map(([h]) => ({ value: h, fontWeight: 'bold', textColor: '#ffffff', backgroundColor: '#173f2e' }));

const cell = (v) => {
  if (v instanceof Date) return { value: v, type: Date, format: 'dd mmm yyyy' };
  if (typeof v === 'number') return { value: v, type: Number };
  return { value: String(v ?? ''), type: String }; // String type: text is never treated as a formula
};

/** Builds and downloads the workbook. `bookings` = the admin dashboard's list. */
export async function exportBookingsExcel(bookings, fileDate) {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const byCheckIn = [...bookings].sort((a, b) => (a.checkIn ?? '').localeCompare(b.checkIn ?? '') || (createdAt(a) ?? 0) - (createdAt(b) ?? 0));
  const sheets = TABS.map(({ sheet, test }) => ({
    sheet,
    data: [header, ...byCheckIn.filter(test).map((b) => COLUMNS.map(([h, , get]) => {
      const c = cell(get(b));
      return h === 'Enquired on' && c.type === Date ? { ...c, format: 'dd mmm yyyy hh:mm' } : c;
    }))],
    columns: COLUMNS.map(([, width]) => ({ width })),
    stickyRowsCount: 1,
  }));
  await writeExcelFile(sheets).toFile(`aruvi-enquiries-${fileDate}.xlsx`);
}
