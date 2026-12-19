import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import RoomCard from './RoomCard.jsx';
import Lightbox from './Lightbox.jsx';
import SectionHeading from './SectionHeading.jsx';
import { roomFilters, roomTypes } from '../data/siteConfig.js';
import { roomCategories, roomImages } from '../data/helpers.js';

/** Accommodation grid with animated block / category filtering. */
export default function RoomsSection({ number, limit, useUrl = false }) {
  const [params, setParams] = useSearchParams();
  const [local, setLocal] = useState('all');
  const filter = useUrl ? (roomFilters.some((f) => f.id === params.get('filter')) ? params.get('filter') : 'all') : local;
  const setFilter = (id) => (useUrl ? setParams(id === 'all' ? {} : { filter: id }, { replace: true, preventScrollReset: true }) : setLocal(id));
  const [gallery, setGallery] = useState(null);

  const list = useMemo(() => {
    const f = roomFilters.find((x) => x.id === filter) ?? roomFilters[0];
    const all = roomCategories.filter(f.test);
    return limit ? all.slice(0, limit) : all;
  }, [filter, limit]);

  const images = gallery ? roomImages(gallery.room).map((image, k) => ({ image, alt: `${roomTypes[gallery.room.type].plural} – photo ${k + 1}` })) : [];

  return (
    <section id="rooms" className="section-y overflow-x-clip bg-forest-50/60">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <SectionHeading number={number} eyebrow="12 bedrooms · deluxe & valley view" title="Rooms with a view of the Nilgiris"
            intro="Twelve bedrooms — deluxe rooms for 2 or 3 sharing and valley view rooms for 2, 3 or 4 sharing." />
        </div>

        <LayoutGroup>
          <div role="tablist" aria-label="Filter rooms" className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
            {roomFilters.map((f) => (
              <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
                className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${filter === f.id ? 'text-white' : 'bg-white text-forest-900 ring-1 ring-forest-900/10 hover:ring-forest-900/30'}`}>
                {filter === f.id && <motion.span layoutId="room-filter" className="absolute inset-0 rounded-full bg-forest-800" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">{f.label}</span>
              </button>
            ))}
          </div>

          <motion.div layout className="mx-auto grid max-w-5xl gap-7 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {list.map((room, i) => (
                <motion.div key={room.id} layout initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.6, delay: (i % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}>
                  <RoomCard room={room} onOpenGallery={(r, index) => setGallery({ room: r, index })} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>

        {limit && (
          <div className="mt-12 text-center">
            <Link to="/rooms" className="btn-outline">View all rooms</Link>
          </div>
        )}
        <p className="mt-8 text-center text-xs text-charcoal/50">Tariffs are per room, per night, without breakfast. Children above 8 years are chargeable. Bed configuration and availability are confirmed on enquiry.</p>
      </div>

      <Lightbox images={images} index={gallery?.index ?? null} onClose={() => setGallery(null)}
        onChange={(index) => setGallery((g) => ({ ...g, index }))} />
    </section>
  );
}
