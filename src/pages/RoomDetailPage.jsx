import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Bath, BedDouble, ChevronLeft, ChevronRight, Expand, Grid3x3, Mountain, Users } from 'lucide-react';
import Picture from '../components/Picture.jsx';
import Lightbox from '../components/Lightbox.jsx';
import RoomCard from '../components/RoomCard.jsx';
import BookingForm from '../components/BookingForm.jsx';
import WhatsAppIcon from '../components/WhatsAppIcon.jsx';
import useSwipe from '../hooks/useSwipe.js';
import usePageMeta from '../hooks/usePageMeta.js';
import { openAssistant } from '../data/assistant.js';
import { property, roomTypes, stayOptions } from '../data/siteConfig.js';
import { defaultEnquiry, KIDS_NOTE, occupancyText, TARIFF_NOTE, roomById, roomCategories, roomImages, PRICE_CTA, sharingSummary, wasTariff, whatsappUrl } from '../data/helpers.js';
import { photoAlt } from '../components/Gallery.jsx';

const ease = [0.22, 1, 0.36, 1];

const blurb = {
  deluxe: 'Comfortable deluxe rooms with warm wooden furniture, a sitting area and a private bathroom.',
  valley: 'Valley view rooms that open onto the misty hills and tea estates — perfect for slow mornings and quiet evenings.',
};

export default function RoomDetailPage() {
  const { id } = useParams();
  const room = roomById(id);
  const [[i, dir], setI] = useState([0, 0]);
  const [lightbox, setLightbox] = useState(null);
  const images = room ? roomImages(room) : [];
  const n = images.length;
  const next = () => setI(([x]) => [(x + 1) % n, 1]);
  const prev = () => setI(([x]) => [(x - 1 + n) % n, -1]);
  const swipe = useSwipe({ onNext: next, onPrev: prev, axis: 'x' });
  const title = room ? roomTypes[room.type].plural : '';
  usePageMeta(title || 'Rooms', room ? `${title} at Aruvi Cottages, Coonoor – ${sharingSummary(room.type)}. View photos and send a WhatsApp booking enquiry.` : '', `/rooms/${room?.id ?? id}`);

  if (!room) return <Navigate to="/rooms" replace />;
  // old per-room links (e.g. /rooms/a4) open their room type page
  if (id !== room.id) return <Navigate to={`/rooms/${room.id}`} replace />;

  const other = roomCategories.find((c) => c.id !== room.id);
  const facts = [
    { icon: room.type === 'valley' ? Mountain : BedDouble, label: 'Room type', value: title },
    { icon: BedDouble, label: 'Rooms', value: `${room.count} rooms` },
    { icon: Users, label: 'Sharing', value: sharingSummary(room.type) },
    { icon: Bath, label: 'Bathroom', value: 'Private bathroom' },
    // Shown only once confirmed in siteConfig.js
    ...(room.beds ? [{ icon: BedDouble, label: 'Beds', value: room.beds }] : []),
    ...(room.size ? [{ icon: Grid3x3, label: 'Size', value: room.size }] : []),
  ];

  return (
    <>
      {/* Full-screen photo gallery */}
      <section className="relative h-[100svh] min-h-[600px] overflow-hidden bg-forest-950" {...swipe} aria-roledescription="carousel" aria-label={`${title} photos`}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.div key={images[i]} className="absolute inset-0" custom={dir}
            initial={{ clipPath: dir >= 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', scale: 1.1 }}
            animate={{ clipPath: 'inset(0 0% 0 0%)', scale: 1 }}
            exit={{ opacity: 0.6, transition: { duration: 1.1 } }}
            transition={{ clipPath: { duration: 1.1, ease: [0.77, 0, 0.18, 1] }, scale: { duration: 5, ease } }}>
            <Picture name={images[i]} alt={photoAlt(images[i])} priority sizes="100vw" className="contents" imgClassName="h-full w-full object-cover" />
          </motion.div>
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/40" />

        <div className="container-x absolute inset-x-0 bottom-0 z-10 pb-44 text-white sm:pb-14">
          <Link to="/rooms" className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"><ArrowLeft className="h-4 w-4" /> All rooms</Link>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, ease }} className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-gold-light">
            Aruvi Cottages · {room.count} rooms
          </motion.p>
          <h1 className="mt-3 font-script text-5xl leading-tight sm:text-7xl">
            <span className="block overflow-hidden pb-2"><motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.35, ease }}>{title}</motion.span></span>
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button onClick={() => openAssistant({ room: room.id })} className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" /> Enquire on WhatsApp</button>
            <button onClick={() => setLightbox(i)} className="btn border border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20"><Expand className="h-4 w-4" /> View full screen</button>
          </div>
        </div>

        {n > 1 && (
          <div className="absolute bottom-24 left-5 z-10 flex items-center gap-3 sm:right-28 sm:bottom-14 sm:left-auto">
            <span className="font-display text-xl text-white">{String(i + 1).padStart(2, '0')} <span className="text-white/50">/ {String(n).padStart(2, '0')}</span></span>
            <button onClick={prev} className="rounded-full border border-white/30 p-3 text-white backdrop-blur hover:bg-white/15" aria-label="Previous photo"><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={next} className="rounded-full border border-white/30 p-3 text-white backdrop-blur hover:bg-white/15" aria-label="Next photo"><ChevronRight className="h-5 w-5" /></button>
          </div>
        )}
      </section>

      {/* Room information */}
      <section className="section-y bg-ivory">
        <div className="container-x grid gap-14 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <p className="eyebrow text-gold">Room information</p>
            <h2 className="mt-4 font-display text-4xl font-medium text-forest-950 sm:text-5xl">{title}</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal/70">
              {blurb[room.type]} Check-in from {property.checkIn}, check-out by {property.checkOut}.
            </p>
            <dl className="mt-10 grid gap-4 sm:grid-cols-2">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-4 rounded-2xl border border-forest-900/10 bg-white p-5">
                  <Icon className="h-6 w-6 text-gold" strokeWidth={1.6} />
                  <div><dt className="text-xs uppercase tracking-widest text-charcoal/50">{label}</dt><dd className="mt-0.5 font-medium text-forest-950">{value}</dd></div>
                </div>
              ))}
            </dl>
            <h3 className="mt-12 font-display text-2xl font-medium text-forest-950">Sharing options &amp; tariff</h3>
            <div className="mt-4 overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-forest-900 text-xs uppercase tracking-widest text-white/80">
                  <tr><th className="px-5 py-3 font-semibold">Sharing</th><th className="px-5 py-3 font-semibold">Maximum occupancy</th><th className="px-5 py-3 text-right font-semibold">Tariff / night</th></tr>
                </thead>
                <tbody>
                  {stayOptions.filter((o) => o.type === room.type).map((o) => (
                    <tr key={o.key} className="border-t border-forest-900/10">
                      <td className="px-5 py-3.5 font-medium text-forest-950">{o.guests} sharing</td>
                      <td className="px-5 py-3.5 text-charcoal/75">{occupancyText(o)}</td>
                      <td className="px-5 py-3.5 text-right font-semibold text-forest-950">
                        {wasTariff(o) && <s className="block text-xs font-normal text-charcoal/45">{wasTariff(o)}</s>}
                        <button type="button" onClick={() => openAssistant({ room: room.id })} className="text-forest-700 underline-offset-4 hover:underline">{PRICE_CTA}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm font-medium text-forest-800">{TARIFF_NOTE}</p>
            <p className="mt-1.5 text-sm text-charcoal/55">{KIDS_NOTE} Bed configuration and availability for your dates are confirmed on enquiry.</p>
          </div>
          <div className="lg:col-span-2">
            <div className="grid grid-cols-2 gap-3">
              {images.map((img, k) => (
                <button key={img} onClick={() => setLightbox(k)} className={`group overflow-hidden rounded-2xl ${k === 0 ? 'col-span-2' : ''}`} aria-label={`Open photo ${k + 1}`}>
                  <Picture name={img} alt={photoAlt(img)} sizes="(min-width:1024px) 30vw, 50vw" className="contents"
                    imgClassName={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${k === 0 ? 'aspect-video' : 'aspect-square'}`} />
                </button>
              ))}
            </div>
            <a href={whatsappUrl(defaultEnquiry(title))} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-5 w-full py-3.5">
              <WhatsAppIcon className="h-4 w-4" /> Quick WhatsApp enquiry
            </a>
          </div>
        </div>
      </section>

      <BookingForm roomId={room.id} />

      {/* More rooms */}
      <section className="section-y bg-forest-50/60">
        <div className="container-x">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 className="font-display text-4xl font-medium text-forest-950">You may also like</h2>
            <Link to="/rooms" className="btn-outline hidden sm:inline-flex">All rooms <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="max-w-xl">
            <RoomCard room={other} />
          </div>
        </div>
      </section>

      <Lightbox images={images.map((image) => ({ image, alt: photoAlt(image) }))} index={lightbox} onClose={() => setLightbox(null)} onChange={setLightbox} />
    </>
  );
}
