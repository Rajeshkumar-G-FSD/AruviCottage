import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Navigation, X } from 'lucide-react';
import Picture from './Picture.jsx';
import useLockBody from '../hooks/useLockBody.js';
import useKeyboard from '../hooks/useKeyboard.js';
import { destinationImage, directionsUrl, formatDistance } from '../data/helpers.js';

export default function DestinationModal({ dest, region, onClose }) {
  useLockBody(Boolean(dest));
  useKeyboard(useMemo(() => ({ Escape: onClose }), [onClose]), Boolean(dest));
  const distance = dest && formatDistance(dest.distanceKm);

  return (
    <AnimatePresence>
      {dest && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-forest-950/70 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby="dest-title"
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] bg-ivory sm:rounded-[2rem]"
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] overflow-hidden">
              <motion.div className="h-full w-full" initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 1.2 }}>
                <Picture name={destinationImage(dest)} alt={dest.name} sizes="(min-width:768px) 768px, 100vw" className="contents" imgClassName="h-full w-full object-cover" />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <button onClick={onClose} className="absolute top-4 right-4 rounded-full bg-black/40 p-2 text-white backdrop-blur hover:bg-black/60" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-0 left-0 p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/75">{dest.type}</p>
                <h3 id="dest-title" className="mt-2 font-display text-4xl text-white sm:text-5xl">{dest.name}</h3>
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-base leading-relaxed text-charcoal/75 sm:text-lg">{dest.description}</p>
              {dest.credit && (
                <p className="mt-3 text-[11px] text-charcoal/45">
                  Photo:{' '}
                  <a href={dest.credit.source} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted hover:text-charcoal/70">
                    {dest.credit.author}
                  </a>
                  , {dest.credit.license}, via Wikimedia Commons
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {distance && (
                  <span className="flex items-center gap-2 rounded-full bg-forest-50 px-4 py-2 text-sm font-medium text-forest-800">
                    <MapPin className="h-4 w-4" /> {distance} from Aruvi Cottages
                  </span>
                )}
                <a href={directionsUrl(dest.mapsQuery ?? dest.name, region)} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  <Navigation className="h-4 w-4" /> Get directions on Google Maps
                </a>
                <a href="#booking" onClick={onClose} className="btn-outline">Plan your stay</a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
