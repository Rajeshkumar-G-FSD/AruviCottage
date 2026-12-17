import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Expand } from 'lucide-react';
import Picture from './Picture.jsx';
import Lightbox from './Lightbox.jsx';
import SectionHeading from './SectionHeading.jsx';
import { folderLabels, galleryFilters, rooms, roomTitle } from '../data/siteConfig.js';
import { folderImages, folderOf, propertyImages } from '../data/helpers.js';

/** Descriptive alt text from the photo's folder (display spelling corrected). */
export function photoAlt(key) {
  const folder = folderOf(key);
  const room = rooms.find((r) => r.folder === folder);
  if (room) return `Room ${room.number}, ${roomTitle(room)}, Aruvi Cottages Coonoor`;
  return `${folderLabels[folder] ?? folder} – Aruvi Cottages, Coonoor`;
}

const caption = (key) => {
  const folder = folderOf(key);
  const room = rooms.find((r) => r.folder === folder);
  return room ? `Room ${room.number} · ${roomTitle(room)}` : folderLabels[folder] ?? folder;
};

/** Masonry gallery with filters, lazy loading and a full-screen lightbox. */
export default function Gallery({ number, limit, useUrl = false }) {
  const [params, setParams] = useSearchParams();
  const [local, setLocal] = useState('all');
  const filter = useUrl ? (galleryFilters.some((f) => f.id === params.get('filter')) ? params.get('filter') : 'all') : local;
  const setFilter = (id) => (useUrl ? setParams(id === 'all' ? {} : { filter: id }, { replace: true, preventScrollReset: true }) : setLocal(id));
  const [index, setIndex] = useState(null);

  const photos = useMemo(() => {
    const f = galleryFilters.find((x) => x.id === filter);
    // de-duplicate photos that sit in two folders (e.g. a balcony shot that is also the dining photo)
    const keys = f?.folders ? folderImages(f.folders) : propertyImages();
    const seen = new Set();
    const unique = keys.filter((k) => { const id = k.split('-').pop(); if (seen.has(id)) return false; seen.add(id); return true; });
    // Showcase order: exterior & views, then each room's main photo, then the rest
    const score = (k) => {
      if (folderOf(k) === 'Aruvi Mountain View') return -2; // signature views of the property first
      if (['Aruvi Aerial View', 'Aruvi Window View', 'Aruvi Valley View', 'Valley View Windows'].includes(folderOf(k))) return -1;
      const room = rooms.find((r) => r.folder === folderOf(k));
      if (!room) return 0;
      return k.endsWith(`-${room.cover}`) ? 1 : 2;
    };
    const sorted = [...unique].sort((a, b) => score(a) - score(b));
    // interleave views and rooms on "All" so the grid mixes both
    const ordered = f?.folders ? sorted : sorted.filter((k) => score(k) <= 0).flatMap((k, i, arr) => {
      const rooms1 = sorted.filter((x) => score(x) === 1);
      return rooms1[i] ? [k, rooms1[i]] : [k];
    }).concat(sorted.filter((k) => score(k) === 1).slice(sorted.filter((k) => score(k) <= 0).length), sorted.filter((k) => score(k) === 2));
    return limit ? ordered.slice(0, limit) : ordered;
  }, [filter, limit]);

  const items = photos.map((image) => ({ image, alt: photoAlt(image) }));

  return (
    <section id="gallery" className="section-y bg-ivory">
      <div className="container-x">
        <SectionHeading number={number} eyebrow="Photo gallery" title="A closer look at Aruvi" align="center"
          intro="Rooms, views, night lights and campfire evenings — real photographs of the cottages." />

        <LayoutGroup>
          <div role="tablist" aria-label="Filter photos" className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
            {galleryFilters.map((f) => (
              <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
                className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${filter === f.id ? 'text-white' : 'text-forest-900 hover:bg-forest-50'}`}>
                {filter === f.id && <motion.span layoutId="gallery-filter" className="absolute inset-0 rounded-full bg-forest-800" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">{f.label}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>

        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          <AnimatePresence mode="popLayout">
            {photos.map((key, i) => (
              <motion.button
                key={`${filter}-${key}`}
                type="button"
                onClick={() => setIndex(i)}
                className="group relative block w-full break-inside-avoid overflow-hidden rounded-[1.25rem] bg-forest-100"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                aria-label={`Open photo: ${photoAlt(key)}`}
              >
                <Picture name={key} alt={photoAlt(key)} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="contents"
                  imgClassName={`w-full object-cover transition-transform duration-[1.2s] ease-cinematic group-hover:scale-110 ${i % 5 === 1 ? 'aspect-[3/4]' : i % 4 === 0 ? 'aspect-[4/3]' : 'aspect-video'}`} />
                <span className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/60 via-transparent to-transparent p-4 text-left text-sm font-medium text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  {caption(key)} <Expand className="h-4 w-4" />
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        {limit && (
          <div className="mt-10 text-center"><Link to="/gallery" className="btn-primary">View full gallery</Link></div>
        )}
      </div>
      <Lightbox images={items} index={index} onClose={() => setIndex(null)} onChange={setIndex} />
    </section>
  );
}
