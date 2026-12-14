import { motion } from 'framer-motion';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { openAssistant } from '../data/assistant.js';

/** Floating green WhatsApp button (every page) with a subtle pulse. Opens the assistant. */
export default function FloatingContact() {
  return (
    <motion.div className="fixed right-4 bottom-20 z-40 sm:right-6 sm:bottom-6"
      initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.2, type: 'spring', stiffness: 260, damping: 18 }}>
      <button type="button" onClick={() => openAssistant()} aria-label="Open WhatsApp booking assistant"
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/25 transition hover:scale-110">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/45 [animation-duration:2.2s] motion-reduce:hidden" />
        <WhatsAppIcon className="relative h-7 w-7" />
        <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-medium text-forest-950 opacity-0 shadow-lg transition group-hover:opacity-100 sm:block">
          Chat with us on WhatsApp
        </span>
      </button>
    </motion.div>
  );
}
