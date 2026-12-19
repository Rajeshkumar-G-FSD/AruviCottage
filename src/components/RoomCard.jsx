import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, Mountain, Users } from 'lucide-react';
import Picture from './Picture.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import useSwipe from '../hooks/useSwipe.js';
import { roomTypes } from '../data/siteConfig.js';
import { defaultEnquiry, PRICE_CTA, sharingSummary, roomImages, wasTariff, whatsappUrl } from '../data/helpers.js';
import { openAssistant } from '../data/assistant.js';

const ease = [0.22, 1, 0.36, 1];

/** Cheapest sharing option's crossed-out regular rate; the actual price is given on enquiry. */
const fromPrice = (room) => {
  const priced = roomTypes[room.type].sharing.filter((o) => o.price != null);
  const low = priced.length ? priced.reduce((a, b) => (b.price < a.price ? b : a)) : null;
  return { text: PRICE_CTA, was: wasTariff(low) };
};
const photoSlide = {
  enter: (dir) => ({ x: dir >= 0 ? '100%' : '-100%' }),
  center: { x: 0 },
  exit: (dir) => ({ x: dir >= 0 ? '-100%' : '100%' }),
};

/** Room card with a swipeable photo carousel, details link and WhatsApp enquiry. */
export default function RoomCard({ room, onOpenGallery }) {
  const images = roomImages(room).slice(0, 8);
  const [[i, dir], setPhoto] = useState([0, 0]);
  const n = images.length;
  const next = () => setPhoto(([x]) => [(x + 1) % n, 1]);
  const prev = () => setPhoto(([x]) => [(x - 1 + n) % n, -1]);
  const swipe = useSwipe({ onNext: next, onPrev: prev, axis: 'x' });
  const title = roomTypes[room.type].plural;
  const price = fromPrice(room);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-sm ring-1 ring-forest-900/5 transition-shadow duration-500 hover:shadow-2xl hover:shadow-forest-950/10">
      <div className="relative aspect-[4/3] overflow-hidden bg-forest-100" {...swipe}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.button
            key={images[i]} type="button" onClick={() => onOpenGallery?.(room, i)}
            className="absolute inset-0 block h-full w-full cursor-zoom-in"
            custom={dir} variants={photoSlide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.6, ease }}
            aria-label={`Open ${title} photos in full screen`}
          >
            <Picture name={images[i]} alt={`${title} at Aruvi Cottages – photo ${i + 1}`}
              sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="contents"
              imgClassName="h-full w-full object-cover transition-transform duration-[1.2s] ease-cinematic group-hover:scale-110" />
          </motion.button>
        </AnimatePresence>
        <span className="pointer-events-none absolute top-4 left-4 flex items-center gap-2">
          <span className="rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-forest-900">{roomTypes[room.type].plural}</span>
        </span>
        <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-black/40 p-2 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
          <Expand className="h-4 w-4" />
        </span>
        {n > 1 && (
          <>
            <button onClick={prev} aria-label="Previous photo" className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-white/85 p-2 text-forest-900 opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={next} aria-label="Next photo" className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-white/85 p-2 text-forest-900 opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100"><ChevronRight className="h-4 w-4" /></button>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {images.map((img, j) => (
                <button key={img} onClick={() => setPhoto(([x]) => [j, j >= x ? 1 : -1])} aria-label={`Photo ${j + 1}`}
                  className={`h-1.5 rounded-full transition-all ${j === i ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">{room.count} rooms</p>
        <div className="mt-2 flex items-start justify-between gap-3">
          <h3 className="font-display text-[1.65rem] leading-tight font-medium text-forest-950">{title}</h3>
          <button type="button" onClick={() => openAssistant({ room: room.id })}
            className="shrink-0 rounded-2xl bg-gold/15 px-3 py-1.5 text-right transition hover:bg-gold/30"
            aria-label={`${price.was ? `Regular ${price.was}. ` : ''}${price.text} – quick enquiry`} title="Quick enquiry">
            {price.was && <s className="block text-[11px] leading-tight text-charcoal/50">{price.was}</s>}
            <span className="block text-xs font-semibold text-forest-950">{price.text}</span>
          </button>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2 text-xs text-forest-800">
          {room.type === 'valley' && <li className="flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1"><Mountain className="h-3 w-3" /> Valley view</li>}
          <li className="flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1"><Users className="h-3 w-3" /> {sharingSummary(room.type)}</li>
          <li className="rounded-full bg-forest-50 px-3 py-1">Private bathroom</li>
        </ul>
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <Link to={`/rooms/${room.id}`} className="btn-primary flex-1 px-4">View Room Details <ArrowUpRight className="h-4 w-4" /></Link>
          <a href={whatsappUrl(defaultEnquiry(title))} target="_blank" rel="noopener noreferrer"
            className="btn-whatsapp px-4" aria-label={`Enquire about ${title} on WhatsApp`}>
            <WhatsAppIcon className="h-4 w-4" /> Enquire
          </a>
        </div>
      </div>
    </article>
  );
}
