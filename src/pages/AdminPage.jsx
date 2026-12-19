import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, BedDouble, CalendarCheck2, CalendarDays, Download, Sheet, Inbox, KeyRound, Loader2, LogOut, Phone, Search, ShieldAlert, Trash2, Users, UtensilsCrossed,
} from 'lucide-react';
import { onAuthStateChanged, getAuth, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, doc, getDoc, getFirestore, limit, onSnapshot, orderBy, query, serverTimestamp, writeBatch } from 'firebase/firestore';
import Logo from '../components/Logo.jsx';
import WhatsAppIcon from '../components/WhatsAppIcon.jsx';
import { ADMINS, app, BOOKINGS, HOLDS } from '../lib/firebase.js';
import { BOOKING_STATUSES, bookingRef, holdFrom } from '../lib/bookings.js';
import { SHEET_WEBHOOK_URL, syncToSheet } from '../lib/sheets.js';
import { ageLabel, chargedSuffix, fmtDate, todayISO } from '../data/helpers.js';
import { property } from '../data/siteConfig.js';

const auth = getAuth(app);
const db = getFirestore(app);

const STATUS_STYLE = {
  new: 'bg-gold/15 text-[#8a6412] ring-gold/30',
  confirmed: 'bg-[#1f8a4c]/10 text-[#1f8a4c] ring-[#1f8a4c]/25',
  completed: 'bg-forest-900/5 text-forest-800 ring-forest-900/15',
  cancelled: 'bg-red-50 text-red-700 ring-red-200',
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const nights = (b) => Math.max(0, Math.round((new Date(b.checkOut) - new Date(b.checkIn)) / 864e5));
const created = (b) => (b.createdAt?.toDate ? b.createdAt.toDate() : null);
const fmtCreated = (b) => created(b)?.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) ?? 'just now';
const guestWhatsApp = (b) =>
  `https://wa.me/${`${b.dial}${b.phone}`.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${b.name}, this is ${property.fullName} about your booking enquiry ${bookingRef(b.id)} (${fmtDate(b.checkIn)} – ${fmtDate(b.checkOut)}).`)}`;

/** Sets <meta name="robots" content="noindex"> while the admin page is open. */
function useNoIndex() {
  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.appendChild(m);
    const title = document.title;
    document.title = `Admin · ${property.fullName}`;
    return () => { m.remove(); document.title = title; };
  }, []);
}

export default function AdminPage() {
  useNoIndex();
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [isAdmin, setIsAdmin] = useState(null);

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    setUser(u);
    setIsAdmin(null);
    if (!u) return;
    try { setIsAdmin((await getDoc(doc(db, ADMINS, u.uid))).exists()); } catch { setIsAdmin(false); }
  }), []);

  return (
    <div className="min-h-screen bg-forest-50/60 text-charcoal">
      {user === undefined || (user && isAdmin === null) ? (
        <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-forest-700" /></div>
      ) : !user ? (
        <Login />
      ) : !isAdmin ? (
        <NotAdmin user={user} />
      ) : (
        <Dashboard user={user} />
      )}
    </div>
  );
}

function Shell({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-5">
      <div className="w-full max-w-sm rounded-[2rem] bg-white p-8 shadow-xl shadow-forest-950/5 ring-1 ring-forest-900/5">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo size={72} />
          <h1 className="mt-4 font-display text-2xl text-forest-900">Admin login</h1>
          <p className="mt-1 text-sm text-charcoal/60">{property.fullName} bookings dashboard</p>
        </div>
        {children}
        <Link to="/" className="mt-6 flex items-center justify-center gap-1.5 text-xs text-charcoal/55 hover:text-forest-800"><ArrowLeft className="h-3.5 w-3.5" /> Back to website</Link>
      </div>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { type: 'error' | 'info', text }

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const bad = ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email'].includes(err.code);
      setMsg({ type: 'error', text: bad ? 'Wrong email or password.' : err.code === 'auth/too-many-requests' ? 'Too many attempts. Please wait a few minutes.' : `Login failed (${err.code ?? err.message}).` });
    } finally { setBusy(false); }
  };
  const reset = async () => {
    if (!email.trim()) { setMsg({ type: 'error', text: 'Type your email first, then tap “Forgot password”.' }); return; }
    try { await sendPasswordResetEmail(auth, email.trim()); } catch { /* same message either way */ }
    setMsg({ type: 'info', text: 'If that email is an admin account, a reset link is on its way.' });
  };

  return (
    <Shell>
      <form onSubmit={login} className="space-y-4">
        <div>
          <label htmlFor="ad-email" className="label">Email</label>
          <input id="ad-email" type="email" required autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ad-pass" className="label">Password</label>
          <input id="ad-pass" type="password" required autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {msg && <p role="alert" className={`text-sm ${msg.type === 'error' ? 'text-red-600' : 'text-forest-700'}`}>{msg.text}</p>}
        <button disabled={busy} className="btn-primary w-full py-3.5 disabled:opacity-60">
          {busy ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <KeyRound className="h-4.5 w-4.5" />} Log in
        </button>
        <button type="button" onClick={reset} className="w-full text-center text-xs font-medium text-forest-700 underline">Forgot password</button>
      </form>
    </Shell>
  );
}

function NotAdmin({ user }) {
  return (
    <Shell>
      <div className="rounded-2xl bg-gold/10 p-4 text-sm text-charcoal/80">
        <p className="flex items-center gap-2 font-semibold text-forest-900"><ShieldAlert className="h-4.5 w-4.5 text-gold" /> Not an admin account</p>
        <p className="mt-2"><strong>{user.email}</strong> is signed in but has no admin access.</p>
        <p className="mt-2">To allow it, add a document with this ID to the <code>admins</code> collection in Firestore:</p>
        <code className="mt-2 block break-all rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-forest-900/10">{user.uid}</code>
      </div>
      <button onClick={() => signOut(auth)} className="btn-outline mt-5 w-full py-3"><LogOut className="h-4 w-4" /> Sign out</button>
    </Shell>
  );
}

function Dashboard({ user }) {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('all');
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => onSnapshot(
    query(collection(db, BOOKINGS), orderBy('createdAt', 'desc'), limit(1000)),
    (snap) => setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => setError(err.code === 'permission-denied' ? 'This account can’t read bookings. Check the Firestore rules and the admins collection.' : err.message),
  ), []);

  const today = todayISO();
  const stats = useMemo(() => {
    const list = bookings ?? [];
    const live = list.filter((b) => b.status !== 'cancelled');
    return [
      { label: 'New enquiries', value: list.filter((b) => b.status === 'new').length, icon: Inbox, hint: 'Awaiting reply' },
      { label: 'Confirmed', value: list.filter((b) => b.status === 'confirmed').length, icon: CalendarCheck2, hint: 'Bookings confirmed' },
      { label: 'Upcoming stays', value: live.filter((b) => b.checkOut >= today).length, icon: CalendarDays, hint: 'Check-out today or later' },
      { label: 'Total', value: list.length, icon: Users, hint: `${live.reduce((n, b) => n + (b.adults || 0) + (b.children || 0), 0)} guests in all` },
    ];
  }, [bookings, today]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (bookings ?? [])
      .filter((b) => status === 'all' || b.status === status)
      .filter((b) => !upcomingOnly || b.checkOut >= today)
      .filter((b) => !t || [b.name, b.phone, `${b.dial}${b.phone}`, bookingRef(b.id), b.room, b.stayLabel, b.requests].join(' ').toLowerCase().includes(t))
      .sort(upcomingOnly ? (a, b) => a.checkIn.localeCompare(b.checkIn) : () => 0);
  }, [bookings, status, upcomingOnly, q, today]);

  // The booking and its public hold change together, so "Cancelled" frees the dates in the calendar.
  const setBookingStatus = (b, s) => {
    const batch = writeBatch(db);
    batch.update(doc(db, BOOKINGS, b.id), { status: s, updatedAt: serverTimestamp() });
    const hold = holdFrom({ ...b, status: s });
    if (hold) batch.set(doc(db, HOLDS, b.id), hold, { merge: true });
    batch.commit().then(() => syncToSheet('upsert', b.id, { ...b, status: s })).catch((e) => alert(`Could not update: ${e.message}`));
  };
  const remove = (b) => {
    if (!window.confirm(`Delete the enquiry from ${b.name} (${bookingRef(b.id)})? This can’t be undone.`)) return;
    const batch = writeBatch(db);
    batch.delete(doc(db, BOOKINGS, b.id));
    batch.delete(doc(db, HOLDS, b.id)); // frees the dates in the calendar
    batch.commit().then(() => syncToSheet('delete', b.id)).catch((e) => alert(`Could not delete: ${e.message}`));
  };
  // Copies every enquiry (e.g. ones from before the sheet was connected) to the Google Sheet.
  const [syncing, setSyncing] = useState(null);
  const syncAll = async () => {
    const list = bookings ?? [];
    if (!list.length || !window.confirm(`Copy all ${list.length} enquiries to the Google Sheet? Rows already there are updated, not duplicated.`)) return;
    for (let i = 0; i < list.length; i++) {
      setSyncing(`${i + 1}/${list.length}`);
      await syncToSheet('upsert', list[i].id, list[i]);
      await new Promise((r) => setTimeout(r, 400)); // keep within Apps Script limits
    }
    setSyncing(null);
    alert('Done — all enquiries were sent to the Google Sheet.');
  };

  // Excel with Enquiries / Confirmed / Cancelled / All tabs (every booking, not just the filtered list)
  const [exporting, setExporting] = useState(false);
  const exportExcel = async () => {
    setExporting(true);
    try {
      const { exportBookingsExcel } = await import('../lib/exportExcel.js');
      await exportBookingsExcel(bookings ?? [], today);
    } catch (e) {
      alert(`Could not create the Excel file: ${e.message}`);
    } finally {
      setExporting(false);
    }
  };

  const exportCsv = () => {
    const cols = ['Reference', 'Received', 'Status', 'Name', 'Mobile', 'Check-in', 'Check-out', 'Nights', 'Adults', 'Children', 'Child ages', 'Room type & occupancy', 'Rooms', 'Meals', 'Requests', 'Source'];
    const rows = shown.map((b) => [bookingRef(b.id), created(b)?.toISOString() ?? '', b.status, b.name, `${b.dial} ${b.phone}`, b.checkIn, b.checkOut, nights(b), b.adults, b.children,
      (b.childAges ?? []).map(ageLabel).join('; '), b.stayLabel || 'Any', b.rooms ?? 1, (b.meals ?? []).join('; '), b.requests, b.source]);
    const csv = [cols, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv' }));
    a.download = `aruvi-bookings-${today}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <header className="sticky top-0 z-10 bg-forest-950 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-3 sm:px-8">
          <Logo size={40} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-tight">Bookings dashboard</p>
            <p className="truncate text-xs text-white/60">{user.email}</p>
          </div>
          <Link to="/" className="hidden rounded-full px-3 py-2 text-xs text-white/70 hover:bg-white/10 hover:text-white sm:block">View website</Link>
          <button onClick={() => signOut(auth)} className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold hover:bg-white/20"><LogOut className="h-3.5 w-3.5" /> Sign out</button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-5 ring-1 ring-forest-900/5">
              <s.icon className="h-5 w-5 text-forest-600" />
              <p className="mt-3 font-display text-3xl text-forest-900">{bookings ? s.value : '–'}</p>
              <p className="text-sm font-medium text-forest-900">{s.label}</p>
              <p className="text-xs text-charcoal/50">{s.hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 lg:mx-0 lg:px-0">
            {['all', ...BOOKING_STATUSES].map((s) => (
              <button key={s} onClick={() => setStatus(s)} aria-pressed={status === s}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${status === s ? 'bg-forest-800 text-white' : 'bg-white text-forest-900 ring-1 ring-forest-900/10 hover:ring-forest-800'}`}>
                {cap(s)}{bookings && s !== 'all' ? ` (${bookings.filter((b) => b.status === s).length})` : ''}
              </button>
            ))}
          </div>
          <label className="flex shrink-0 items-center gap-2 text-sm text-charcoal/75">
            <input type="checkbox" checked={upcomingOnly} onChange={(e) => setUpcomingOnly(e.target.checked)} className="h-4 w-4 accent-forest-800" /> Upcoming only
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, mobile, reference, room…" className="field !rounded-full !pl-10" aria-label="Search bookings" />
          </div>
          <button onClick={exportExcel} disabled={!bookings?.length || exporting} className="btn-outline shrink-0 py-2.5 disabled:opacity-40"
            title="Excel file with Enquiries, Confirmed, Cancelled and All tabs">
            <Download className="h-4 w-4" /> {exporting ? 'Preparing…' : 'Export Excel'}
          </button>
          <button onClick={exportCsv} disabled={!shown.length} className="btn-outline shrink-0 px-4 py-2.5 text-xs disabled:opacity-40" title="CSV of the list shown below">CSV</button>
          {SHEET_WEBHOOK_URL && (
            <button onClick={syncAll} disabled={!bookings?.length || !!syncing} className="btn-outline shrink-0 py-2.5 disabled:opacity-40">
              <Sheet className="h-4 w-4" /> {syncing ? `Syncing ${syncing}…` : 'Sync to sheet'}
            </button>
          )}
        </div>

        {error && <p className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
        {!bookings && !error && <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-forest-700" /></div>}
        {bookings && !shown.length && (
          <p className="mt-6 rounded-2xl bg-white p-10 text-center text-sm text-charcoal/60 ring-1 ring-forest-900/5">
            {bookings.length ? 'No enquiries match these filters.' : 'No enquiries yet. They’ll appear here the moment a guest sends one.'}
          </p>
        )}

        <ul className="mt-6 space-y-3">
          {shown.map((b) => (
            <li key={b.id} className="rounded-2xl bg-white p-5 ring-1 ring-forest-900/5">
              <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-forest-900">{b.name}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${STATUS_STYLE[b.status] ?? STATUS_STYLE.new}`}>{cap(b.status ?? 'new')}</span>
                    {b.checkIn === today && <span className="rounded-full bg-forest-800 px-2.5 py-0.5 text-[11px] font-semibold text-white">Arrives today</span>}
                  </p>
                  <p className="mt-0.5 text-xs text-charcoal/50">{bookingRef(b.id)} · received {fmtCreated(b)} · via {b.source === 'assistant' ? 'assistant' : 'booking form'}</p>
                </div>
                <select value={b.status ?? 'new'} onChange={(e) => setBookingStatus(b, e.target.value)} className="field !w-auto !py-2 text-sm" aria-label={`Status for ${b.name}`}>
                  {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
                </select>
              </div>

              <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <Info icon={CalendarDays} label="Stay">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} <span className="text-charcoal/50">({nights(b)} night{nights(b) === 1 ? '' : 's'})</span></Info>
                <Info icon={Users} label="Guests">{b.adults} adult{b.adults === 1 ? '' : 's'}{b.children ? `, ${b.children} child${b.children === 1 ? '' : 'ren'} (${(b.childAges ?? []).map(ageLabel).join(', ')})${chargedSuffix(b.childAges)}` : ''}</Info>
                <Info icon={BedDouble} label="Room">
                  {b.stayLabel || 'Any type'} · {b.rooms ?? 1} room{(b.rooms ?? 1) === 1 ? '' : 's'}
                  {b.roomLabel && <span className="block text-charcoal/55">Preferred: {b.roomLabel}</span>}
                </Info>
                <Info icon={UtensilsCrossed} label="Meals">{b.meals?.length ? b.meals.join(', ') : 'None'}</Info>
              </dl>
              {b.requests && <p className="mt-3 rounded-xl bg-forest-50 px-4 py-2.5 text-sm text-charcoal/80"><span className="font-semibold text-forest-900">Requests: </span>{b.requests}</p>}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-forest-900/5 pt-4">
                <a href={guestWhatsApp(b)} target="_blank" rel="noopener noreferrer" className="btn-whatsapp !px-4 !py-2 text-sm"><WhatsAppIcon className="h-4 w-4" /> WhatsApp {b.dial} {b.phone}</a>
                <a href={`tel:${b.dial}${b.phone}`} className="btn-outline !px-4 !py-2 text-sm"><Phone className="h-4 w-4" /> Call</a>
                <button onClick={() => remove(b)} className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}

function Info({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
      <div><dt className="text-xs text-charcoal/50">{label}</dt><dd className="text-charcoal">{children}</dd></div>
    </div>
  );
}
