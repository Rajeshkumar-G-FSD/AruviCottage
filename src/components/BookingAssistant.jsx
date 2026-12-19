import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check, RotateCcw, Send, UtensilsCrossed, X } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import Logo from './Logo.jsx';
import PhoneInput from './PhoneInput.jsx';
import { RangeCalendar } from './RangeCalendar.jsx';
import { firstShortage, freeOn, shortageMessage, useAvailability } from '../lib/availability.js';
import BookingConfirmModal from './BookingConfirmModal.jsx';
import { bookingRecord, bookingRef } from '../lib/bookings.js';
import useKeyboard from '../hooks/useKeyboard.js';
import { ASSISTANT_CLOSE_EVENT, ASSISTANT_EVENT, ASSISTANT_STATE_EVENT } from '../data/assistant.js';
import { amenityGroups, contact, foodContact, foodMenu, mealOptions, property, requestOptions, rooms, roomTypes, stayOptions } from '../data/siteConfig.js';
import {
  ageLabel, CHILD_AGES, CHILD_CHARGE_NOTE, chargedSuffix, cleanName, DEFAULT_COUNTRY, enquiryMessage, fmtDate, fullAddress, isValidName, isValidPhone, KIDS_NOTE,
  occupancyError, occupancyText, phoneError, stayByKey, TARIFF_NOTE, todayISO, whatsappUrl,
  roomTypeOf, tariffText,
} from '../data/helpers.js';

/*
 * WhatsApp booking assistant: a guided chat that answers common questions and
 * collects the enquiry step by step. Before sending, the guest accepts the
 * house rules in a pop-up; then WhatsApp opens with the formatted message and
 * the enquiry is saved to Firebase for the admin dashboard.
 */

const STEPS = ['name', 'phone', 'roomType', 'sharing', 'dates', 'adults', 'children', 'childAges', 'rooms', 'meals', 'requests', 'review'];
const MENU = ['Book a stay', 'Rooms & prices', 'Food menu', 'Facilities', 'Location', 'Check-in time', 'Talk to a person'];
const MULTI = {
  meals: { options: mealOptions, none: 'No meals' },
  requests: { options: requestOptions, none: 'No special requests' },
};
const AGE_CHIPS = CHILD_AGES.map((a) => (a === '0' ? 'Under 1' : a));
const typePrices = stayOptions.map((o) => `${o.label} (max ${occupancyText(o)}): ${tariffText(o)}`).join('\n');
const sharingChip = (o) => `${o.guests} sharing · ${tariffText(o)} · max ${occupancyText(o)}`;

const ask = {
  name: 'Lovely! What name should we make the enquiry under? (letters only)',
  phone: 'Thanks, {name}. Pick your country flag below, then type your mobile number without the country code.',
  dates: 'Pick your check-in date below — the check-out calendar opens right after. Crossed-out dates are fully booked. (Check-in from 12:00 PM, check-out by 11:00 AM.)',
  adults: 'How many adults will be staying?',
  children: `And how many children? (${CHILD_CHARGE_NOTE})`,
  childAges: `How old is child {n}? (${CHILD_CHARGE_NOTE})`,
  roomType: 'Which room type would you like?',
  sharing: `What occupancy do you need? ${KIDS_NOTE} Tariffs are per room, per night, without breakfast.`,
  rooms: 'How many rooms do you need?',
  meals: 'Would you like meals from our in-house kitchen? Pick as many as you like, then tap Continue.',
  requests: 'Any special requests? Pick as many as you like (you can also type your own), then tap Continue.',
};

/** Keyword answers for free-text questions outside the booking flow. */
function answer(text) {
  const t = text.toLowerCase();
  if (/(book|reserve|availability|available|stay|enquir)/.test(t)) return { start: true };
  if (/(price|tariff|rate|cost|charge|₹|\brs\b)/.test(t) && !/room/.test(t))
    return { text: `Room tariffs:\n${typePrices}\n\nSend an enquiry and our team will share the best price and availability for your dates on WhatsApp. ${TARIFF_NOTE}`, chips: ['Book a stay', 'Rooms & prices', 'Food menu'] };
  if (/(menu|food|breakfast|lunch|dinner|snack|eat|meal|restaurant|order)/.test(t))
    return {
      text: `Our in-house kitchen serves:\n${foodMenu.sections.flatMap((s) => s.timings).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nFood takes ${foodMenu.prepTime} to prepare. For food orders call ${foodContact.phone}.`,
      route: { to: '/menu', label: 'See the full menu with photos' }, chips: ['Book a stay'],
    };
  if (/(room|block|unit|family|deluxe|valley|sharing|occupan)/.test(t))
    return {
      text: `We have 12 bedrooms:\n\nDeluxe Rooms — ${rooms.filter((r) => r.type === 'deluxe').length} rooms (2 or 3 sharing)\n\nValley View Rooms — ${rooms.filter((r) => r.type === 'valley').length} rooms (2, 3 or 4 sharing)\n\n${typePrices}\n\n${TARIFF_NOTE} ${KIDS_NOTE}`,
      chips: ['Book a stay', 'Facilities'],
    };
  if (/(check.?in|check.?out|time|timing)/.test(t))
    return { text: `Check-in is from ${property.checkIn} and check-out is by ${property.checkOut}.`, chips: ['Book a stay'] };
  if (/(pet|dog|cat)/.test(t)) return { text: 'Sorry, pets are not allowed at Aruvi Cottages.', chips: MENU.slice(0, 3) };
  if (/(campfire|bonfire|fire|barbecue|bbq)/.test(t))
    return { text: 'Yes! There’s a bonfire pit and campfire evenings, plus barbecue. Mention it in your enquiry and the team will arrange it.', chips: ['Book a stay'] };
  if (/(wifi|wi-fi|internet|parking|dining|facilit|amenit|power|kitchen)/.test(t))
    return { text: `Highlights: ${amenityGroups[0].items.map((i) => i[0]).join(', ')}, ${amenityGroups[1].items.slice(0, 6).map((i) => i[0]).join(', ')} and more.`, chips: ['Book a stay', 'Location'] };
  if (/(where|location|address|map|direction|reach|coonoor)/.test(t))
    return { text: `${property.fullName}\n${fullAddress()}`, link: { href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress())}`, label: 'Open in Google Maps' }, chips: ['Book a stay'] };
  if (/(person|human|call|talk|phone|number|contact)/.test(t))
    return { text: `You can call or WhatsApp us on ${contact.phone}.`, link: { href: whatsappUrl(`Hello ${property.fullName}, I have a question.`), label: 'Chat on WhatsApp' }, chips: ['Book a stay'] };
  return { text: 'I can help you book a stay or answer questions about rooms, facilities, location and timings.', chips: MENU };
}

let uid = 0;
const bot = (text, extra = {}) => ({ id: ++uid, from: 'bot', text, ...extra });
const me = (text) => ({ id: ++uid, from: 'me', text });

export default function BookingAssistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [step, setStep] = useState(null); // current booking step, null = free chat
  const [data, setData] = useState({});
  const [input, setInput] = useState('');
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [multiSel, setMultiSel] = useState([]);
  const [typing, setTyping] = useState(false);
  const [pending, setPending] = useState(null); // rules pop-up data
  const { usage, ready } = useAvailability(open);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  const say = useCallback((m, delay = 550) => {
    setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((x) => [...x, m]); }, delay);
  }, []);

  const greet = useCallback(() => {
    setMsgs([bot(`Vanakkam! 👋 I’m the ${property.brand} assistant. I can help you plan a stay in Coonoor and send your enquiry on WhatsApp.`, { chips: MENU })]);
    setStep(null);
    setData({});
    setMultiSel([]);
  }, []);

  const startBooking = useCallback((preset = {}) => {
    setData(preset);
    setStep('name');
    say(bot(preset.type ? `Great choice — a ${roomTypes[preset.type].label}! ${ask.name}` : ask.name));
  }, [say]);

  // Open from anywhere (floating button, room pages…)
  const countRef = useRef(0);
  countRef.current = msgs.length;
  useEffect(() => {
    const onOpen = (e) => {
      setOpen(true);
      const type = roomTypeOf(e.detail?.room);
      if (!countRef.current) greet();
      if (type) startBooking({ type });
    };
    window.addEventListener(ASSISTANT_EVENT, onOpen);
    return () => window.removeEventListener(ASSISTANT_EVENT, onOpen);
  }, [greet, startBooking]);

  // the floating button turns into a × while the chat is open
  useEffect(() => { window.dispatchEvent(new CustomEvent(ASSISTANT_STATE_EVENT, { detail: { open } })); }, [open]);
  useEffect(() => {
    const onClose = () => setOpen(false);
    window.addEventListener(ASSISTANT_CLOSE_EVENT, onClose);
    return () => window.removeEventListener(ASSISTANT_CLOSE_EVENT, onClose);
  }, []);

  useKeyboard({ Escape: () => setOpen(false) }, open && !pending);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing]);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 350); }, [open, step]);

  const nextStep = (from, d) => {
    if (from === 'childAges' && (d.childAges?.length ?? 0) < Number(d.children)) return 'childAges';
    let i = STEPS.indexOf(from) + 1;
    // skip steps already answered (e.g. the room type from a room page)
    while (STEPS[i] === 'childAges' && (d.childAges?.length ?? 0) >= Number(d.children || 0)) i++;
    while (STEPS[i] === 'roomType' && d.type) i++;
    return STEPS[i];
  };

  const prompt = (s, d) => {
    if (s === 'review') {
      const o = stayByKey(d.stay);
      const kids = Number(d.children) > 0 ? `${d.children} (${d.childAges.map(ageLabel).join(', ')})${chargedSuffix(d.childAges)}` : '0';
      say(bot('Here’s your enquiry. Tap below to send it on WhatsApp — the team will confirm availability and tariff.', {
        summary: [
          ['Name', d.name], ['Mobile', `${d.dial} ${d.phone}`], ['Check-in', fmtDate(d.checkIn)], ['Check-out', fmtDate(d.checkOut)],
          ['Adults', d.adults], ['Children', kids], ['Room type', roomTypes[o.type].plural],
          ['Occupancy', `${o.guests} sharing (max ${occupancyText(o)})`], ['Rooms', d.rooms], ['Meals', d.meals?.length ? d.meals.join(', ') : 'None'], ['Requests', d.requests || 'None'],
        ],
        send: true,
      }));
      return;
    }
    const chips = chipsFor(s, d);
    if (MULTI[s]) setMultiSel([]);
    const text = ask[s].replace('{name}', d.name?.split(' ')[0] ?? '').replace('{n}', (d.childAges?.length ?? 0) + 1);
    say(bot(text, {
      chips, calendar: s === 'dates',
      multi: MULTI[s] ? s : null, route: s === 'meals' ? { to: '/menu', label: 'View the food menu with photos' } : undefined,
    }));
  };

  /** Quick-reply buttons for a booking step. */
  const chipsFor = (s, d) => (
      s === 'adults' ? ['1', '2', '3', '4', '5', '6'] :
      s === 'children' ? ['0', '1', '2', '3', '4'] :
      s === 'childAges' ? AGE_CHIPS :
      s === 'roomType' ? Object.values(roomTypes).map((t) => t.plural) :
      s === 'sharing' ? stayOptions.filter((o) => o.type === d.type).map(sharingChip) :
      s === 'rooms' ? ['1', '2', '3', '4', '5', '6'] : undefined);

  /** Validate and store one answer of the booking flow; returns an error or null. */
  const take = (s, raw) => {
    const v = raw.trim();
    const d = { ...data };
    switch (s) {
      case 'name': if (!isValidName(cleanName(v))) return 'Please enter your name (letters only).'; d.name = cleanName(v); break;
      case 'phone': { const p = v.replace(/\D/g, ''); if (!isValidPhone(p, country)) return phoneError(country); d.phone = p; d.dial = country.dial; break; }
      case 'dates': {
        const [a, b] = v.split('|');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(a ?? '') || !/^\d{4}-\d{2}-\d{2}$/.test(b ?? '')) return 'Please pick your dates in the calendar.';
        if (a < todayISO()) return 'Check-in can’t be in the past.';
        if (b <= a) return 'Check-out must be after check-in.';
        const short = firstShortage(usage, d.type, a, b, 1);
        if (short) return shortageMessage(short, roomTypes[d.type].label, fmtDate);
        d.checkIn = a; d.checkOut = b;
        break;
      }
      case 'adults': if (!/^\d+$/.test(v) || +v < 1 || +v > 50) return 'Please enter a number of adults (at least 1).'; d.adults = v; break;
      case 'children': if (!/^\d+$/.test(v) || +v > 20) return 'Please enter a number (0 if none).'; d.children = String(+v); d.childAges = []; break;
      case 'childAges': { const a = /^under/i.test(v) ? 0 : /^\d+$/.test(v) ? +v : NaN; if (!(a >= 0 && a <= 17)) return 'Please tap an age (0–17 years).'; d.childAges = [...(d.childAges ?? []), String(a)]; break; }
      case 'roomType': {
        const t = /deluxe/i.test(v) ? 'deluxe' : /valley/i.test(v) ? 'valley' : null;
        if (!t) return 'Please tap Deluxe Rooms or Valley View Rooms.';
        d.type = t;
        delete d.stay;
        break;
      }
      case 'sharing': {
        const o = stayOptions.find((x) => x.type === d.type && x.guests === Number(v.match(/\d/)?.[0]));
        if (!o) return `Please tap one of the occupancy options (${roomTypes[d.type].sharing.map((x) => `${x.guests} sharing`).join(', ')}).`;
        d.stay = o.key;
        break;
      }
      case 'rooms': {
        if (!/^\d+$/.test(v) || +v < 1 || +v > rooms.length) return `Please enter a number of rooms (1–${rooms.length}).`;
        const err = occupancyError({ ...d, rooms: v });
        if (err) return err;
        const short = firstShortage(usage, d.type, d.checkIn, d.checkOut, +v);
        if (short) return shortageMessage(short, roomTypes[d.type].label, fmtDate);
        d.rooms = String(+v);
        break;
      }
      case 'meals': {
        if (/^(no|none|skip|no meals)/i.test(v)) d.meals = [];
        else { const m = mealOptions.filter((o) => new RegExp(o.slice(0, 5), 'i').test(v)); if (!m.length) return 'Please tap the meals you’d like, or “No meals”.'; d.meals = m; }
        break;
      }
      case 'requests': d.requests = /^(skip|no special requests|none|no)$/i.test(v) ? '' : v; break;
      default: break;
    }
    setData(d);
    const n = nextStep(s, d);
    setStep(n);
    prompt(n, d);
    return null;
  };

  const handle = (text, shown = text) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m.map((x) => ({ ...x, chips: undefined, calendar: false, multi: null })), me(shown)]);
    setInput('');
    if (step && step !== 'review') {
      const err = take(step, text);
      if (err) say(bot(err, { calendar: step === 'dates', chips: chipsFor(step, data) }), 350);
      return;
    }
    const a = answer(text);
    if (a.start || /^book a stay$/i.test(text)) startBooking();
    else say(bot(a.text, { chips: a.chips, link: a.link, route: a.route }));
  };

  /** Opens the house-rules pop-up; it sends WhatsApp and saves to Firebase. */
  const sendWhatsApp = () => {
    const summary = msgs.findLast((m) => m.summary)?.summary ?? [];
    setPending({
      message: enquiryMessage({ ...data, checkIn: fmtDate(data.checkIn), checkOut: fmtDate(data.checkOut), }),
      record: bookingRecord(data, 'assistant'),
      summary: summary.filter(([k]) => ['Name', 'Check-in', 'Check-out', 'Room type', 'Occupancy', 'Rooms'].includes(k)),
    });
  };
  const sent = (id) => {
    setStep(null);
    setMsgs((m) => m.map((x) => ({ ...x, send: false })));
    say(bot(`WhatsApp is open with your enquiry — just tap send.${id ? ` Your reference is ${bookingRef(id)}.` : ''} Anything else I can help with?`, { chips: ['Rooms', 'Location', 'Facilities'] }), 400);
  };

  const isDate = step === 'dates';
  const toggleMulti = (key, o) => setMultiSel((x) => (x.includes(o) ? x.filter((y) => y !== o) : MULTI[key].options.filter((y) => y === o || x.includes(y))));

  return (
    <>
    <BookingConfirmModal open={!!pending} {...pending} onClose={() => setPending(null)} onDone={sent} />
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-x-0 bottom-0 z-[70] flex h-[88svh] flex-col overflow-hidden rounded-t-[1.75rem] bg-ivory shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-24 sm:h-[600px] sm:max-h-[calc(100svh-8rem)] sm:w-[400px] sm:rounded-[1.75rem]"
          initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: 0.96 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          role="dialog" aria-label="WhatsApp booking assistant" data-lenis-prevent
        >
          <header className="flex items-center gap-3 bg-forest-900 px-5 py-4 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10"><Logo size={26} /></span>
            <div className="flex-1">
              <p className="font-semibold">Aruvi Assistant</p>
              <p className="flex items-center gap-1.5 text-xs text-white/70"><span className="h-2 w-2 rounded-full bg-[#25D366]" /> Replies via WhatsApp</p>
            </div>
            <button onClick={greet} className="rounded-full p-2 hover:bg-white/10" aria-label="Start over"><RotateCcw className="h-4.5 w-4.5" /></button>
            <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-white/10" aria-label="Close assistant"><X className="h-5 w-5" /></button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-5" aria-live="polite">
            {msgs.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
                className={`flex flex-col ${m.from === 'me' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === 'me' ? 'rounded-br-md bg-forest-800 text-white' : 'rounded-bl-md bg-white text-charcoal shadow-sm ring-1 ring-forest-900/5'}`}>
                  {m.text}
                  {m.summary && (
                    <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-forest-900/10 pt-3 text-xs">
                      {m.summary.map(([k, v]) => <div key={k} className="contents"><dt className="text-charcoal/50">{k}</dt><dd className="font-medium">{v}</dd></div>)}
                    </dl>
                  )}
                  {m.link && <a href={m.link.href} target="_blank" rel="noopener noreferrer" className="mt-2 block font-semibold text-forest-700 underline">{m.link.label}</a>}
                  {m.route && (
                    <Link to={m.route.to} onClick={() => setOpen(false)} className="mt-2 flex items-center gap-1.5 font-semibold text-forest-700 underline">
                      <UtensilsCrossed className="h-3.5 w-3.5" /> {m.route.label}
                    </Link>
                  )}
                </div>
                {m.calendar && (
                  <ChatDates type={data.type} usage={usage} ready={ready}
                    onDone={(a, b) => handle(`${a}|${b}`, `${fmtDate(a)} → ${fmtDate(b)}`)} />
                )}
                {m.multi && (
                  <div className="mt-2 w-full max-w-[95%]">
                    <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={m.multi === 'meals' ? 'Meals' : 'Special requests'}>
                      {MULTI[m.multi].options.map((o) => {
                        const on = multiSel.includes(o);
                        return (
                          <button key={o} type="button" onClick={() => toggleMulti(m.multi, o)} aria-pressed={on}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${on ? 'border-forest-800 bg-forest-800 text-white' : 'border-forest-800/20 bg-white text-forest-900 hover:border-forest-800'}`}>
                            <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${on ? 'border-white bg-white text-forest-800' : 'border-forest-800/30'}`}>{on && <Check className="h-3 w-3" />}</span>
                            {o}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-2 flex gap-1.5">
                      <button type="button" disabled={!multiSel.length} onClick={() => handle(multiSel.join(', '))}
                        className="rounded-full bg-forest-800 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-forest-700 disabled:opacity-40">Continue{multiSel.length ? ` (${multiSel.length})` : ''}</button>
                      <button type="button" onClick={() => handle(MULTI[m.multi].none)}
                        className="rounded-full border border-forest-800/20 bg-white px-4 py-1.5 text-xs font-medium text-forest-900 hover:border-forest-800">{MULTI[m.multi].none}</button>
                    </div>
                  </div>
                )}
                {m.send && (
                  <button onClick={sendWhatsApp} className="btn-whatsapp mt-2"><WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp</button>
                )}
                {m.chips && (
                  <div className="mt-2 flex max-w-[95%] flex-wrap gap-1.5">
                    {m.chips.map((c) => (
                      <button key={c} onClick={() => handle(c)} className="rounded-full border border-forest-800/20 bg-white px-3 py-1.5 text-xs font-medium text-forest-900 transition hover:border-forest-800 hover:bg-forest-800 hover:text-white">{c}</button>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
            {typing && (
              <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm">
                {[0, 1, 2].map((i) => <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-charcoal/40" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />)}
              </div>
            )}
          </div>

          <form className="flex gap-2 border-t border-forest-900/10 bg-white p-3" onSubmit={(e) => { e.preventDefault(); if (step === 'requests' && multiSel.length && input.trim()) { const t = [...multiSel, input.trim()].join(', '); handle(t); return; } if (isDate) return; handle(input, step === 'phone' ? `${country.dial} ${input}` : input); }}>
            {step === 'phone' ? (
              <PhoneInput ref={inputRef} compact country={country} onCountry={setCountry} value={input} onChange={setInput} className="min-w-0 flex-1" aria-label="Mobile number" />
            ) : (
              <input
                ref={inputRef}
                disabled={isDate}
                type={step === 'adults' || step === 'children' || step === 'childAges' || step === 'rooms' ? 'number' : 'text'}
                min={step === 'childAges' ? 0 : undefined}
                max={step === 'childAges' ? 17 : undefined}
                value={input}
                onChange={(e) => setInput(step === 'name' ? cleanName(e.target.value) : e.target.value)}
                placeholder={isDate ? 'Pick your dates in the calendar above' : step === 'name' ? 'Your name (letters only)' : step === 'childAges' ? 'Age in years' : step ? 'Type your answer…' : 'Ask about rooms, food, location…'}
                autoComplete={step === 'name' ? 'name' : 'off'}
                className="field flex-1 !rounded-full !py-2.5"
                aria-label="Your message"
              />
            )}
            <button type="submit" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-800 text-white transition hover:bg-forest-700" aria-label="Send">
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}

/** Inline calendar in the chat: check-in, then check-out opens automatically, then the dates are sent. */
function ChatDates({ type, usage, ready, onDone }) {
  const [checkIn, setCheckIn] = useState('');
  const isBlocked = useCallback((night) => (type ? freeOn(usage, type, night) < 1 : false), [usage, type]);
  return (
    <div className="mt-2 w-full max-w-[95%] rounded-2xl bg-white p-3 shadow-sm ring-1 ring-forest-900/10">
      <p className="mb-2 flex items-center justify-between text-xs font-semibold text-forest-900">
        <span>{checkIn ? `Check-in ${fmtDate(checkIn)} · now pick check-out` : 'Pick check-in'}</span>
        {checkIn && <button type="button" onClick={() => setCheckIn('')} className="font-medium text-forest-700 underline">Change</button>}
      </p>
      <RangeCalendar key={checkIn ? 'out' : 'in'} checkIn={checkIn} checkOut="" phase={checkIn ? 'out' : 'in'} isBlocked={isBlocked} loading={!ready}
        onPick={(d) => (checkIn ? onDone(checkIn, d) : setCheckIn(d))} />
    </div>
  );
}
