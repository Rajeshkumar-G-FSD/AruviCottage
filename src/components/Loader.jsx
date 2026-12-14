import { motion } from 'framer-motion';
import Logo from './Logo.jsx';

/** Cinematic intro: brand mark draws in, then the curtain lifts. */
export default function Loader() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-950 text-white"
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      aria-hidden="true"
    >
      <div className="text-center">
        <motion.div className="mx-auto w-fit" initial={{ opacity: 0, scale: 0.7, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
          <Logo badge size={168} className="drop-shadow-2xl" />
        </motion.div>
        <motion.p className="mt-6 font-display text-4xl tracking-wide sm:text-5xl"
          initial={{ opacity: 0, letterSpacing: '0.4em' }} animate={{ opacity: 1, letterSpacing: '0.06em' }}
          transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          Aruvi Cottage
        </motion.p>
        <motion.div className="mx-auto mt-5 h-px w-40 origin-left bg-gold" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
          transition={{ duration: 1.2, delay: 0.5, ease: [0.65, 0, 0.35, 1] }} />
        <motion.p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.45em] text-gold-light"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
          Coonoor · The Nilgiris
        </motion.p>
      </div>
    </motion.div>
  );
}
