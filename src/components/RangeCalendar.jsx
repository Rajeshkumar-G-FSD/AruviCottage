import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { addDays, fromISO, toISO } from '../lib/availability.js';
import { fmtDate, todayISO } from '../data/helpers.js';

const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const monthKey = (iso) => iso.slice(0, 7); // "2026-12"
const shiftMonth = (key, n) => { const [y, m] = key.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return toISO(d).slice(0, 7); };

/**
 * Month calendar for picking a stay. Phase "in" picks check-in, phase "out"
 * picks check-out. `isBlocked(night)` marks nights with no room free: they
 * can't be a check-in, and a stay can't run across them (checking out on the
 * morning of a booked night is fine).
 */
export function RangeCalendar({ checkIn, checkOut, phase, onPick, isBlocked = () => false, loading = false }) {
  const today = todayISO();
  const [month, setMonth] = useState(monthKey(checkIn || today));
  const [hover, setHover] = useState('');

  // After picking check-in, the latest possible check-out is the first booked night.
  const maxOut = useMemo(() => {
    if (phase !== 'out' || !checkIn) return null;
    for (let d = checkIn, i = 0; i < 366; d = addDays(d, 1), i += 1) if (isBlocked(d)) return d;
    return null;
  }, [phase, checkIn, isBlocked]);

  const days = useMemo(() => {
    const first = fromISO(`${month}-01`);
    const lead = (first.getDay() + 6) % 7; // Monday first
    const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)];
  }, [month]);

  const state = (d) => {
    const blocked = isBlocked(d);
    const disabled = phase === 'in'
      ? d < today || blocked
      : d <= checkIn || (maxOut && d > maxOut);
    const end = checkOut || (phase === 'out' && hover && hover > checkIn && (!maxOut || hover <= maxOut) ? hover : '');
    return { blocked, disabled, start: d === checkIn, end: d === end, inRange: checkIn && end && d > checkIn && d < end };
  };

  const label = new Date(`${month}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="select-none">
      <div className="flex items-center justify-between pb-2">
        <button type="button" onClick={() => setMonth((m) => shiftMonth(m, -1))} disabled={month <= monthKey(today)}
          className="rounded-full p-1.5 text-forest-900 hover:bg-forest-50 disabled:opacity-25" aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
        <p className="text-sm font-semibold text-forest-950" aria-live="polite">{label}</p>
        <button type="button" onClick={() => setMonth((m) => shiftMonth(m, 1))}
          className="rounded-full p-1.5 text-forest-900 hover:bg-forest-50" aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-7 text-center text-[10px] font-semibold uppercase tracking-wider text-charcoal/45">
        {WEEK.map((w) => <span key={w} className="py-1">{w}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5" onMouseLeave={() => setHover('')}>
        {days.map((d, i) => {
          if (!d) return <span key={`x${i}`} />;
          const s = state(d);
          const n = Number(d.slice(8));
          return (
            <button key={d} type="button" disabled={s.disabled} onClick={() => onPick(d)} onMouseEnter={() => setHover(d)}
              aria-label={`${fmtDate(d)}${s.blocked ? ', fully booked' : ''}${s.start ? ', check-in' : ''}${s.end ? ', check-out' : ''}`}
              aria-pressed={s.start || s.end}
              className={`relative mx-auto flex h-9 w-full items-center justify-center text-sm transition
                ${s.inRange ? 'bg-forest-100 text-forest-950' : ''}
                ${s.start || s.end ? 'rounded-full bg-forest-800 font-semibold text-white' : 'rounded-full'}
                ${!s.disabled && !s.start && !s.end ? 'text-forest-950 hover:bg-gold/25' : ''}
                ${s.disabled && !s.start ? 'cursor-not-allowed text-charcoal/25' : ''}
                ${s.blocked && d >= today ? 'line-through decoration-red-400/70' : ''}`}>
              {n}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-charcoal/55">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-forest-800" /> Selected</span>
        <span className="flex items-center gap-1.5"><span className="text-charcoal/30 line-through decoration-red-400">12</span> Fully booked</span>
        {loading && <span>Checking availability…</span>}
      </div>
    </div>
  );
}

/**
 * Check-in / check-out fields that open the calendar. Choosing check-in moves
 * straight on to check-out.
 */
export default function DateRangeField({ checkIn, checkOut, onChange, isBlocked, loading, disabledText, errors = {}, idPrefix = 'bk' }) {
  const [phase, setPhase] = useState(null); // null = closed, 'in' | 'out'
  const box = useRef(null);

  useEffect(() => {
    if (!phase) return undefined;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setPhase(null); };
    const esc = (e) => e.key === 'Escape' && setPhase(null);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [phase]);

  const pick = (d) => {
    if (phase === 'in') {
      // keep the old check-out only if the new range is still possible
      let keep = checkOut && checkOut > d;
      for (let x = d; keep && x < checkOut; x = addDays(x, 1)) if (isBlocked(x)) keep = false;
      onChange({ checkIn: d, checkOut: keep ? checkOut : '' });
      setPhase('out');
    } else {
      onChange({ checkIn, checkOut: d });
      setPhase(null);
    }
  };

  const fieldCls = (k, active) => `field flex items-center justify-between text-left ${active ? '!border-forest-700 ring-4 ring-forest-700/10' : ''} ${errors[k] ? '!border-red-400' : ''}`;
  const open = (p) => { if (!disabledText) setPhase(p === 'out' && !checkIn ? 'in' : p); };

  return (
    <div ref={box} className="relative grid gap-5 sm:col-span-2 sm:grid-cols-2">
      <div>
        <span className="label" id={`${idPrefix}-checkIn-label`}>Check-in date *</span>
        <button type="button" id={`${idPrefix}-checkIn`} onClick={() => open('in')} disabled={!!disabledText} aria-labelledby={`${idPrefix}-checkIn-label`}
          aria-expanded={phase === 'in'} className={`${fieldCls('checkIn', phase === 'in')} disabled:cursor-not-allowed disabled:opacity-60`}>
          <span className={checkIn ? '' : 'text-charcoal/40'}>{checkIn ? fmtDate(checkIn) : disabledText || 'Select date'}</span>
          <CalendarDays className="h-4 w-4 text-forest-700" />
        </button>
        {errors.checkIn && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.checkIn}</p>}
      </div>
      <div>
        <span className="label" id={`${idPrefix}-checkOut-label`}>Check-out date *</span>
        <button type="button" id={`${idPrefix}-checkOut`} onClick={() => open('out')} disabled={!!disabledText} aria-labelledby={`${idPrefix}-checkOut-label`}
          aria-expanded={phase === 'out'} className={`${fieldCls('checkOut', phase === 'out')} disabled:cursor-not-allowed disabled:opacity-60`}>
          <span className={checkOut ? '' : 'text-charcoal/40'}>{checkOut ? fmtDate(checkOut) : disabledText || 'Select date'}</span>
          <CalendarDays className="h-4 w-4 text-forest-700" />
        </button>
        {errors.checkOut && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.checkOut}</p>}
      </div>

      {phase && (
        <div className="absolute top-full left-0 z-30 mt-2 w-full max-w-sm rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-forest-900/10 sm:left-auto sm:right-0 sm:w-[22rem]"
          role="dialog" aria-label={phase === 'in' ? 'Choose check-in date' : 'Choose check-out date'} data-lenis-prevent>
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold">{phase === 'in' ? 'Select check-in' : 'Now select check-out'}</p>
            <button type="button" onClick={() => setPhase(null)} className="rounded-full p-1 text-charcoal/50 hover:bg-forest-50" aria-label="Close calendar"><X className="h-4 w-4" /></button>
          </div>
          <RangeCalendar checkIn={checkIn} checkOut={phase === 'out' ? '' : checkOut} phase={phase} onPick={pick} isBlocked={isBlocked} loading={loading} />
        </div>
      )}
    </div>
  );
}
