import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Send, UtensilsCrossed } from 'lucide-react';
import PhoneInput from './PhoneInput.jsx';
import BookingConfirmModal from './BookingConfirmModal.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import SectionHeading from './SectionHeading.jsx';
import { mealOptions, requestOptions, rooms, roomTypes } from '../data/siteConfig.js';
import { bookingRecord } from '../lib/bookings.js';
import {
  ageLabel, CHILD_AGES, cleanName, DEFAULT_COUNTRY, enquiryMessage, fmtDate, formatPrice, isValidName, isValidPhone, phoneError, roomOption, todayISO,
} from '../data/helpers.js';

const BLOCKS = ['A Block', 'B Block'];
const empty = { name: '', phone: '', country: DEFAULT_COUNTRY, checkIn: '', checkOut: '', adults: '2', children: '0', childAges: [], block: '', room: '', meals: [], requestPicks: [], requests: '' };

/** Validates the enquiry; returns { field: message }. */
export function validateEnquiry(f) {
  const e = {};
  if (!isValidName(f.name)) e.name = 'Please enter your name (letters only).';
  if (!isValidPhone(f.phone, f.country)) e.phone = phoneError(f.country);
  if (!f.checkIn) e.checkIn = 'Please choose a check-in date.';
  else if (f.checkIn < todayISO()) e.checkIn = 'Check-in can’t be in the past.';
  if (!f.checkOut) e.checkOut = 'Please choose a check-out date.';
  else if (f.checkIn && f.checkOut <= f.checkIn) e.checkOut = 'Check-out must be after check-in.';
  if (!(Number(f.adults) >= 1)) e.adults = 'At least 1 adult.';
  if (!(Number(f.children) >= 0)) e.children = 'Enter 0 or more.';
  else if (f.childAges.slice(0, Number(f.children)).some((a) => a === '')) e.childAges = 'Please select each child’s age.';
  return e;
}

/**
 * WhatsApp booking enquiry. On submit the guest accepts the house rules in a
 * pop-up, then WhatsApp opens with the message and the enquiry is saved to
 * Firebase. This is an enquiry, not an instant confirmed booking.
 */
export default function BookingForm({ number, roomId }) {
  const [params] = useSearchParams();
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(null); // { summary, message, record } while the rules pop-up is open

  // Pre-select a room from ?room=a4 (room detail page links here)
  useEffect(() => {
    const r = rooms.find((x) => x.id === (roomId ?? params.get('room')));
    if (r) setF((s) => ({ ...s, block: `${r.block} Block`, room: r.number }));
  }, [params, roomId]);

  const roomOptions = useMemo(() => rooms.filter((r) => !f.block || `${r.block} Block` === f.block), [f.block]);
  const set = (k) => (e) => {
    let v = e.target.value;
    if (k === 'name') v = cleanName(v);
    if (k === 'children') v = v === '' ? '' : String(Math.min(10, Math.max(0, Math.floor(Number(v)) || 0)));
    setF((s) => ({
      ...s, [k]: v,
      ...(k === 'block' ? { room: '' } : {}),
      // one age box per child, keeping ages already picked
      ...(k === 'children' ? { childAges: Array.from({ length: Number(v) || 0 }, (_, i) => s.childAges[i] ?? '') } : {}),
    }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = validateEnquiry(f);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`bk-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    const r = rooms.find((x) => x.number === f.room);
    const requests = [...f.requestPicks, f.requests.trim()].filter(Boolean).join(', ');
    const kids = Number(f.children) > 0 ? `${f.children} (${f.childAges.map(ageLabel).join(', ')})` : '0';
    setPending({
      message: enquiryMessage({ ...f, dial: f.country.dial, checkIn: fmtDate(f.checkIn), checkOut: fmtDate(f.checkOut), room: r ? roomOption(r) : '', requests }),
      record: bookingRecord({ ...f, dial: f.country.dial, requests }, 'form'),
      summary: [
        ['Name', f.name.trim()], ['Mobile', `${f.country.dial} ${f.phone}`], ['Dates', `${fmtDate(f.checkIn)} → ${fmtDate(f.checkOut)}`],
        ['Guests', `${f.adults} adults · ${kids} children`], ['Room', r ? roomOption(r) : f.block || 'Any'],
        ['Meals', f.meals.length ? f.meals.join(', ') : 'None'],
      ],
    });
  };

  const setAge = (i) => (e) => {
    setF((s) => ({ ...s, childAges: s.childAges.map((a, j) => (j === i ? e.target.value : a)) }));
    if (errors.childAges) setErrors((x) => ({ ...x, childAges: undefined }));
  };
  const toggleRequest = (o) => setF((s) => ({ ...s, requestPicks: requestOptions.filter((m) => (m === o ? !s.requestPicks.includes(o) : s.requestPicks.includes(m))) }));
  const toggleMeal = (o) => setF((s) => ({ ...s, meals: mealOptions.filter((m) => (m === o ? !s.meals.includes(o) : s.meals.includes(m))) }));
  const field = (k) => `field ${errors[k] ? '!border-red-400 focus:!ring-red-400/15' : ''}`;
  const Err = ({ k }) => (errors[k] ? <p className="mt-1.5 text-xs text-red-600" role="alert">{errors[k]}</p> : null);

  return (
    <section id="booking" className="section-y bg-forest-50/60">
      <div className="container-x grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <SectionHeading number={number} eyebrow="WhatsApp booking enquiry" title="Plan your stay with us"
            intro="Share your dates and preferences. We’ll reply on WhatsApp to confirm availability and tariff." />
          <ul className="space-y-3 text-sm text-charcoal/70">
            <li className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />This is an enquiry, not an instant confirmed booking.</li>
            <li className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />Check-in 12:00 PM · Check-out 11:00 AM</li>
            <li className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />Pets are not allowed.</li>
          </ul>
        </div>

        <motion.form onSubmit={submit} noValidate initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-5 rounded-[2rem] bg-white p-6 shadow-xl shadow-forest-950/5 ring-1 ring-forest-900/5 sm:grid-cols-2 sm:p-10 lg:col-span-3">
          <div>
            <label htmlFor="bk-name" className="label">Guest name *</label>
            <input id="bk-name" className={field('name')} value={f.name} onChange={set('name')} autoComplete="name" placeholder="Your full name" aria-invalid={!!errors.name} />
            <Err k="name" />
          </div>
          <div>
            <label htmlFor="bk-phone" className="label">Mobile number *</label>
            <PhoneInput id="bk-phone" country={f.country} invalid={!!errors.phone}
              onCountry={(c) => setF((s) => ({ ...s, country: c }))}
              value={f.phone} onChange={(v) => { setF((s) => ({ ...s, phone: v })); if (errors.phone) setErrors((x) => ({ ...x, phone: undefined })); }} />
            <Err k="phone" />
          </div>
          <div>
            <label htmlFor="bk-checkIn" className="label">Check-in date *</label>
            <input id="bk-checkIn" type="date" min={todayISO()} className={field('checkIn')} value={f.checkIn} onChange={set('checkIn')} aria-invalid={!!errors.checkIn} />
            <Err k="checkIn" />
          </div>
          <div>
            <label htmlFor="bk-checkOut" className="label">Check-out date *</label>
            <input id="bk-checkOut" type="date" min={f.checkIn || todayISO()} className={field('checkOut')} value={f.checkOut} onChange={set('checkOut')} aria-invalid={!!errors.checkOut} />
            <Err k="checkOut" />
          </div>
          <div>
            <label htmlFor="bk-adults" className="label">Adults *</label>
            <input id="bk-adults" type="number" min="1" max="30" className={field('adults')} value={f.adults} onChange={set('adults')} />
            <Err k="adults" />
          </div>
          <div>
            <label htmlFor="bk-children" className="label">Children</label>
            <input id="bk-children" type="number" min="0" max="10" className={field('children')} value={f.children} onChange={set('children')} />
            <Err k="children" />
          </div>
          {f.childAges.length > 0 && (
            <fieldset className="sm:col-span-2">
              <legend className="label">Children’s ages *</legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {f.childAges.map((a, i) => (
                  <label key={i} className="block">
                    <span className="mb-1 block text-xs text-charcoal/55">Child {i + 1}</span>
                    <select className={`field ${errors.childAges && a === '' ? '!border-red-400' : ''}`} value={a} onChange={setAge(i)} aria-label={`Age of child ${i + 1}`}>
                      <option value="">Age</option>
                      {CHILD_AGES.map((x) => <option key={x} value={x}>{x === '0' ? 'Under 1' : ageLabel(x)}</option>)}
                    </select>
                  </label>
                ))}
              </div>
              <Err k="childAges" />
            </fieldset>
          )}
          <div>
            <label htmlFor="bk-block" className="label">Preferred block</label>
            <select id="bk-block" className="field" value={f.block} onChange={set('block')}>
              <option value="">Any block</option>
              {BLOCKS.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="bk-room" className="label">Preferred room</label>
            <select id="bk-room" className="field" value={f.room} onChange={set('room')}>
              <option value="">Any room</option>
              {roomOptions.map((r) => <option key={r.id} value={r.number}>{roomOption(r)}</option>)}
            </select>
          </div>
          <p className="-mt-2 text-xs text-charcoal/55 sm:col-span-2">
            Tariffs: {Object.values(roomTypes).map((t) => `${t.label} ${formatPrice(t.price)}`).join(' · ')}
          </p>
          <fieldset className="sm:col-span-2">
            <legend className="label flex w-full items-center justify-between gap-3">
              <span>Meals (choose any)</span>
              <Link to="/menu" className="flex items-center gap-1 text-xs font-semibold text-forest-700 underline normal-case tracking-normal"><UtensilsCrossed className="h-3.5 w-3.5" /> View food menu</Link>
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {mealOptions.map((o) => {
                const on = f.meals.includes(o);
                return (
                  <button key={o} type="button" onClick={() => toggleMeal(o)} aria-pressed={on}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition ${on ? 'border-forest-800 bg-forest-800 text-white' : 'border-forest-900/15 bg-white text-forest-900 hover:border-forest-800'}`}>
                    <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${on ? 'border-white bg-white text-forest-800' : 'border-forest-800/30'}`}>{on && <Check className="h-3 w-3" />}</span>
                    {o}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset className="sm:col-span-2">
            <legend className="label">Special requests (choose any)</legend>
            <div className="flex flex-wrap gap-2">
              {requestOptions.map((o) => {
                const on = f.requestPicks.includes(o);
                return (
                  <button key={o} type="button" onClick={() => toggleRequest(o)} aria-pressed={on}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${on ? 'border-forest-800 bg-forest-800 text-white' : 'border-forest-900/15 bg-white text-forest-900 hover:border-forest-800'}`}>
                    <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${on ? 'border-white bg-white text-forest-800' : 'border-forest-800/30'}`}>{on && <Check className="h-3 w-3" />}</span>
                    {o}
                  </button>
                );
              })}
            </div>
            <label htmlFor="bk-requests" className="sr-only">Other requests</label>
            <textarea id="bk-requests" rows={2} className="field mt-3 resize-none" value={f.requests} onChange={set('requests')} placeholder="Anything else? e.g. arrival time" />
          </fieldset>
          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
            <button type="submit" className="btn-whatsapp py-3.5 sm:px-8"><WhatsAppIcon className="h-5 w-5" /> Submit Enquiry <Send className="h-4 w-4" /></button>
            {sent && <p className="text-sm text-forest-700" role="status">WhatsApp opened with your enquiry — just tap send.</p>}
          </div>
        </motion.form>
        <BookingConfirmModal open={!!pending} {...pending} onClose={() => setPending(null)}
          onDone={() => { setSent(true); setF((s) => ({ ...empty, block: s.block, room: s.room })); setErrors({}); }} />
      </div>
    </section>
  );
}
