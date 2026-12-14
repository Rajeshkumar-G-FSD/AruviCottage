import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin, Navigation } from 'lucide-react';
import Picture from './Picture.jsx';
import { Fold, Subtitle } from './AnimatedText.jsx';
import { destinationImage, directionsUrl, formatDistance } from '../data/helpers.js';

/** Short description for the card (full text is in the details popup). */
const short = (text, max = 135) => {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(' ', max)).replace(/[,.;:]$/, '')}…`;
};

export default function DestinationCard({ dest, index = 0, region, onDetails, dark }) {
  const distance = formatDistance(dest.distanceKm);
  // Alternate: even cards rise up from below, odd cards drop down from above.
  // Cards further along the horizontal track animate when they're scrolled into view.
  const fromBelow = index % 2 === 0;
  return (
    <motion.article
      initial={{ opacity: 0, y: fromBelow ? 110 : -110 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.25 }}
      transition={{ duration: 1.1, ease: [0.33, 1, 0.68, 1], delay: Math.min(index, 3) * 0.1 }}
      className={`group relative flex w-[82vw] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden rounded-[1.75rem] sm:w-[340px] ${
        dark ? 'bg-forest-900 ring-1 ring-white/10' : 'bg-white shadow-sm ring-1 ring-forest-900/5'
      }`}
    >
      <button type="button" onClick={() => onDetails(dest)} className="relative aspect-[4/5] overflow-hidden text-left" aria-label={`View details of ${dest.name}`}>
        <Picture name={destinationImage(dest)} alt={dest.name} sizes="360px" reveal className="contents"
          imgClassName="h-full w-full object-cover transition-transform duration-[1.4s] ease-cinematic group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        {distance && (
          <span className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-forest-900 backdrop-blur">
            <MapPin className="h-3.5 w-3.5" /> <Fold text={`${distance} from cottage`} />
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70"><Fold text={dest.type} /></p>
          <h3 className="mt-2 font-display text-[1.75rem] leading-tight text-white"><Fold text={dest.name} /></h3>
        </div>
      </button>
      <div className="flex flex-1 flex-col p-6">
        <div className="min-h-[4.9em] text-sm">
          <Subtitle text={short(dest.description)} className={`text-sm leading-relaxed ${dark ? 'text-white/65' : 'text-charcoal/65'}`} />
        </div>
        <div className="mt-auto flex gap-2 pt-5">
          <button onClick={() => onDetails(dest)}
            className={`btn flex-1 px-4 py-2.5 ${dark ? 'bg-white text-forest-900 hover:bg-forest-100' : 'bg-forest-800 text-white hover:bg-forest-700'}`}>
            View Details <ArrowUpRight className="h-4 w-4" />
          </button>
          <a href={directionsUrl(dest.mapsQuery ?? dest.name, region)} target="_blank" rel="noopener noreferrer"
            className={`btn px-4 py-2.5 ${dark ? 'border border-white/20 text-white hover:bg-white/10' : 'border border-forest-900/15 text-forest-900 hover:bg-forest-50'}`}
            aria-label={`Google Maps directions to ${dest.name}`}>
            <Navigation className="h-4 w-4" /> Directions
          </a>
        </div>
      </div>
    </motion.article>
  );
}
