import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { ASSISTANT_STATE_EVENT, closeAssistant, openAssistant } from '../data/assistant.js';

/**
 * Floating green WhatsApp button (every page) with a subtle pulse. Opens the
 * enquiry assistant; while the assistant is open it turns into a × that closes it.
 */
export default function FloatingContact() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onState = (e) => setOpen(Boolean(e.detail?.open));
    window.addEventListener(ASSISTANT_STATE_EVENT, onState);
    return () => window.removeEventListener(ASSISTANT_STATE_EVENT, onState);
  }, []);

  return (
    <motion.div className="fixed right-4 bottom-20 z-40 sm:right-6 sm:bottom-6"
      initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.2, type: 'spring', stiffness: 260, damping: 18 }}>
      <button type="button" onClick={() => (open ? closeAssistant() : openAssistant())}
        aria-label={open ? 'Close enquiry chat' : 'Open WhatsApp enquiry chat'} aria-expanded={open}
        className={`group relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg shadow-black/25 transition hover:scale-110 ${open ? 'bg-forest-900' : 'bg-[#25D366]'}`}>
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/45 [animation-duration:2.2s] motion-reduce:hidden" />}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? 'close' : 'chat'} className="relative flex"
            initial={{ rotate: -90, scale: 0.4, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.2 }}>
            {open ? <X className="h-7 w-7" strokeWidth={2.2} /> : <WhatsAppIcon className="h-7 w-7" />}
          </motion.span>
        </AnimatePresence>
        {!open && (
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-medium text-forest-950 opacity-0 shadow-lg transition group-hover:opacity-100 sm:block">
            Quick enquiry on WhatsApp
          </span>
        )}
      </button>
    </motion.div>
  );
}
