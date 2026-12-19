import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Send, UtensilsCrossed } from 'lucide-react';
import PhoneInput from './PhoneInput.jsx';
import BookingConfirmModal from './BookingConfirmModal.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import DateRangeField from './RangeCalendar.jsx';
import SectionHeading from './SectionHeading.jsx';
import { mealOptions, requestOptions, rooms, roomTypes } from '../data/siteConfig.js';
import { bookingRecord } from '../lib/bookings.js';
import { firstShortage, freeOn, shortageMessage, useAvailability } from '../lib/availability.js';
import {
  ageLabel, chargedChildren, CHILD_AGES, CHILD_CHARGE_NOTE, chargedSuffix, cleanName, DEFAULT_COUNTRY, enquiryMessage, fmtDate, isValidName, isValidPhone, KIDS_NOTE, TARIFF_NOTE, occupancyError, occupancyText, phoneError, stayByKey, todayISO,
  roomTypeOf, wasTariff, PRICE_CTA,
} from '../data/helpers.js';

const empty = { name: '', phone: '', country: DEFAULT_COUNTRY, checkIn: '', checkOut: '', adults: '2', children: '0', childAges: [], roomType: '', sharing: '', rooms: '1', meals: [], requestPicks: [], requests: '' };

/** "valley-3" from the room type + occupancy dropdowns. */
const stayKey = (f) => (f.roomType && f.sharing ? `${f.roomType}-${f.sharing}` : '');

/** Validates the enquiry; returns { field: message }. `usage` (room availability) is optional. */
export function validateEnquiry(f, usage) {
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
  if (!f.roomType) e.roomType = 'Please choose a room type.';
  else if (!f.sharing) e.sharing = 'Please choose the occupancy.';
  if (!e.adults && !e.children && !e.childAges && !e.roomType && !e.sharing) {
    const occ = occupancyError({ ...f, stay: stayKey(f) });
    if (occ) e.rooms = occ;
  }
  if (usage && f.roomType && f.checkIn && f.checkOut && !e.checkIn && !e.checkOut) {
    const short = firstShortage(usage, f.roomType, f.checkIn, f.checkOut, Number(f.rooms) || 1);
    if (short) e.checkIn = shortageMessage(short, roomTypes[f.roomType].label, fmtDate);
  }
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

  // Pre-select the room type from ?room=valley (room type pages link here)
  useEffect(() => {
    const type = roomTypeOf(roomId ?? params.get('room'));
    if (type) setF((s) => (s.roomType === type ? s : { ...s, roomType: type, sharing: '' }));
  }, [params, roomId]);

  // live room availability from Firebase: hides sold-out nights in the calendar
  const { usage, ready } = useAvailability();
  const need = Number(f.rooms) || 1;
  const isBlocked = useMemo(() => (night) => (f.roomType ? freeOn(usage, f.roomType, night) < need : false), [usage, f.roomType, need]);

  const sharingOptions = useMemo(() => roomTypes[f.roomType]?.sharing ?? [], [f.roomType]);
  const set = (k) => (e) => {
    let v = e.target.value;
    if (k === 'name') v = cleanName(v);
    if (k === 'children') v = v === '' ? '' : String(Math.min(10, Math.max(0, Math.floor(Number(v)) || 0)));
    setF((s) => ({
      ...s, [k]: v,
      // occupancy options depend on the room type
      ...(k === 'roomType' && !roomTypes[v]?.sharing.some((o) => String(o.guests) === s.sharing) ? { sharing: '' } : {}),
      // one age box per child, keeping ages already picked
      ...(k === 'children' ? { childAges: Array.from({ length: Number(v) || 0 }, (_, i) => s.childAges[i] ?? '') } : {}),
    }));
    if (errors[k] || (['adults', 'children', 'roomType', 'sharing', 'rooms'].includes(k) && (errors.rooms || errors.checkIn)))
      setErrors((x) => ({ ...x, [k]: undefined, rooms: undefined, ...(k === 'roomType' ? { sharing: undefined } : {}), ...(['roomType', 'rooms'].includes(k) ? { checkIn: undefined } : {}) }));
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = validateEnquiry(f, usage);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`bk-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    const stay = stayKey(f);
    const requests = [...f.requestPicks, f.requests.trim()].filter(Boolean).join(', ');
    const kids = Number(f.children) > 0 ? `${f.children} (${f.childAges.map(ageLabel).join(', ')})${chargedSuffix(f.childAges)}` : '0';
    setPending({
      message: enquiryMessage({ ...f, dial: f.country.dial, checkIn: fmtDate(f.checkIn), checkOut: fmtDate(f.checkOut), stay, requests }),
      record: bookingRecord({ ...f, stay, dial: f.country.dial, requests }, 'form'),
      summary: [
        ['Name', f.name.trim()], ['Mobile', `${f.country.dial} ${f.phone}`], ['Dates', `${fmtDate(f.checkIn)} → ${fmtDate(f.checkOut)}`],
        ['Guests', `${f.adults} adults · ${kids} children`], ['Room type', roomTypes[f.roomType].plural], ['Occupancy', `${f.sharing} sharing (max ${occupancyText(stayByKey(stay))})`], ['Rooms', f.rooms],
        ['Meals', f.meals.length ? f.meals.join(', ') : 'None'],
      ],
    });
  };

  const setAge = (i) => (e) => {
    setF((s) => ({ ...s, childAges: s.childAges.map((a, j) => (j === i ? e.target.value : a)) }));
    if (errors.childAges || errors.rooms) setErrors((x) => ({ ...x, childAges: undefined, rooms: undefined }));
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
            <label htmlFor="bk-roomType" className="label">Room type *</label>
            <select id="bk-roomType" className={field('roomType')} value={f.roomType} onChange={set('roomType')} aria-invalid={!!errors.roomType}>
              <option value="">Select room type</option>
              {Object.values(roomTypes).map((t) => <option key={t.id} value={t.id}>{t.plural}</option>)}
            </select>
            <Err k="roomType" />
          </div>
          <div>
            <label htmlFor="bk-sharing" className="label">Occupancy *</label>
            <select id="bk-sharing" className={field('sharing')} value={f.sharing} onChange={set('sharing')} disabled={!f.roomType} aria-invalid={!!errors.sharing}>
              <option value="">{f.roomType ? 'Select occupancy' : 'Choose a room type first'}</option>
              {sharingOptions.map((o) => <option key={o.guests} value={String(o.guests)}>{o.guests} sharing – max {occupancyText(o)}</option>)}
            </select>
            <Err k="sharing" />
            {(() => {
              const o = sharingOptions.find((x) => String(x.guests) === f.sharing);
              return o ? (
                <p className="mt-1.5 text-sm text-forest-950">
                  {wasTariff(o) && <s className="mr-2 text-charcoal/45">{wasTariff(o)}</s>}
                  <span className="font-semibold">{PRICE_CTA}</span>
                </p>
              ) : null;
            })()}
          </div>
          <div>
            <label htmlFor="bk-rooms" className="label">Number of rooms *</label>
            <select id="bk-rooms" className={field('rooms')} value={f.rooms} onChange={set('rooms')} aria-invalid={!!errors.rooms}>
              {Array.from({ length: rooms.length }, (_, i) => String(i + 1)).map((n) => <option key={n} value={n}>{n} room{n === '1' ? '' : 's'}</option>)}
            </select>
          </div>
          <div className="self-end pb-1 sm:col-span-1">
            <Err k="rooms" />
            <p className="mt-1.5 text-xs text-charcoal/55">{KIDS_NOTE} Up to 2 kids per room.</p>
            <p className="mt-1 text-xs font-medium text-forest-800">{TARIFF_NOTE}</p>
          </div>
          <DateRangeField checkIn={f.checkIn} checkOut={f.checkOut} isBlocked={isBlocked} loading={!ready} errors={errors}
            disabledText={f.roomType ? '' : 'Choose a room type first'}
            onChange={(v) => { setF((s) => ({ ...s, ...v })); setErrors((x) => ({ ...x, checkIn: undefined, checkOut: undefined })); }} />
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
                      {CHILD_AGES.map((x) => <option key={x} value={x}>{x === '0' ? 'Under 1' : ageLabel(x)}{chargedChildren([x]) ? ' (charged)' : ''}</option>)}
                    </select>
                  </label>
                ))}
              </div>
              <Err k="childAges" />
              <p className={`mt-2.5 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${chargedChildren(f.childAges) ? 'bg-gold/15 text-[#7a5410]' : 'bg-forest-50 text-forest-800'}`} role="note">
                <span aria-hidden="true">ⓘ</span>
                <span>
                  {CHILD_CHARGE_NOTE}
                  {chargedChildren(f.childAges) > 0 && ` ${chargedChildren(f.childAges)} of your children ${chargedChildren(f.childAges) === 1 ? 'is' : 'are'} above that age, so extra charges apply. The team will confirm the amount on WhatsApp.`}
                </span>
              </p>
            </fieldset>
          )}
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
          onDone={() => { setSent(true); setF((s) => ({ ...empty, roomType: s.roomType })); setErrors({}); }} />
      </div>
    </section>
  );
}
