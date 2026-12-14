import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, ScrollText, TriangleAlert, X } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import useKeyboard from '../hooks/useKeyboard.js';
import { houseRules } from '../data/siteConfig.js';
import { whatsappUrl } from '../data/helpers.js';
import { bookingRef, saveBooking } from '../lib/bookings.js';

/**
 * Pop-up shown before an enquiry is sent: house rules + "I agree".
 * On confirm it (1) opens WhatsApp with the message, then (2) saves the
 * enquiry to Firebase. WhatsApp opens first, inside the click, so browsers
 * don't block it as a pop-up.
 *
 * props: open, summary [[label, value]], message (WhatsApp text), record (Firestore data), onClose, onDone(id)
 */
export default function BookingConfirmModal({ open, summary = [], message, record, onClose, onDone }) {
  const [agreed, setAgreed] = useState(false);
  const [phase, setPhase] = useState('rules'); // rules → saving → saved | error
  const [id, setId] = useState('');

  useEffect(() => {
    if (open) { setAgreed(false); setPhase('rules'); setId(''); }
  }, [open]);

  useKeyboard({ Escape: () => phase !== 'saving' && onClose() }, open);

  const confirm = async () => {
    window.open(whatsappUrl(message), '_blank', 'noopener');
    setPhase('saving');
    try {
      const newId = await saveBooking(record);
      setId(newId);
      setPhase('saved');
      onDone?.(newId);
    } catch (err) {
      console.error('Saving the booking failed', err);
      setPhase('error');
      onDone?.(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[85] flex items-end justify-center bg-forest-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={() => phase !== 'saving' && onClose()}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="rules-title" data-lenis-prevent
            className="flex max-h-[92svh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] bg-ivory shadow-2xl sm:rounded-[1.75rem]"
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}>
            <header className="flex items-center gap-3 bg-forest-900 px-6 py-4 text-white">
              <ScrollText className="h-5 w-5 text-gold-light" />
              <h2 id="rules-title" className="flex-1 font-semibold">{phase === 'rules' ? 'Before you send — house rules' : 'Enquiry sent'}</h2>
              {phase !== 'saving' && (
                <button onClick={onClose} className="rounded-full p-1.5 hover:bg-white/10" aria-label="Close"><X className="h-5 w-5" /></button>
              )}
            </header>

            {phase === 'rules' ? (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  <ol className="space-y-2.5 text-sm leading-relaxed text-charcoal/80">
                    {houseRules.map((r, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-800 text-[11px] font-semibold text-white">{i + 1}</span>
                        {r}
                      </li>
                    ))}
                  </ol>
                  {summary.length > 0 && (
                    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-2xl bg-white p-4 text-xs ring-1 ring-forest-900/5">
                      {summary.map(([k, v]) => <div key={k} className="contents"><dt className="text-charcoal/50">{k}</dt><dd className="font-medium text-charcoal">{v}</dd></div>)}
                    </dl>
                  )}
                </div>
                <footer className="border-t border-forest-900/10 bg-white px-6 py-4">
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-charcoal">
                    <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-forest-800" />
                    I have read and agree to the house rules.
                  </label>
                  <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button onClick={onClose} className="btn-outline py-3">Go back</button>
                    <button onClick={confirm} disabled={!agreed} className="btn-whatsapp py-3 disabled:cursor-not-allowed disabled:opacity-40">
                      <WhatsAppIcon className="h-5 w-5" /> Agree &amp; send on WhatsApp
                    </button>
                  </div>
                </footer>
              </>
            ) : (
              <div className="px-6 py-8 text-center" role="status">
                {phase === 'saving' && <Loader2 className="mx-auto h-10 w-10 animate-spin text-forest-700" />}
                {phase === 'saved' && <CheckCircle2 className="mx-auto h-12 w-12 text-[#1f8a4c]" />}
                {phase === 'error' && <TriangleAlert className="mx-auto h-11 w-11 text-gold" />}
                <p className="mt-4 font-semibold text-forest-900">WhatsApp is open with your enquiry — just tap send.</p>
                <p className="mt-2 text-sm text-charcoal/70">
                  {phase === 'saving' && 'Saving your enquiry…'}
                  {phase === 'saved' && <>Your enquiry is saved. Reference: <strong className="text-forest-900">{bookingRef(id)}</strong></>}
                  {phase === 'error' && 'We couldn’t save a copy on our side, but your WhatsApp message has everything we need.'}
                </p>
                {phase !== 'saving' && (
                  <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className="btn-outline py-3"><WhatsAppIcon className="h-4 w-4" /> WhatsApp didn’t open?</a>
                    <button onClick={onClose} className="btn-primary py-3">Done</button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
