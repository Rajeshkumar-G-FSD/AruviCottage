import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import Picture from './Picture.jsx';
import useLockBody from '../hooks/useLockBody.js';
import useKeyboard from '../hooks/useKeyboard.js';

/**
 * Full-screen image viewer with keyboard, button and swipe navigation.
 * images: [{ image, alt }]
 */
export default function Lightbox({ images, index, onClose, onChange }) {
  const open = index != null;
  useLockBody(open);
  const count = images.length;
  const [zoom, setZoom] = useState(false);
  useEffect(() => setZoom(false), [index]);
  const prev = useCallback(() => onChange((index - 1 + count) % count), [index, count, onChange]);
  const next = useCallback(() => onChange((index + 1) % count), [index, count, onChange]);
  useKeyboard(useMemo(() => ({ Escape: onClose, ArrowLeft: prev, ArrowRight: next, '+': () => setZoom(true), '-': () => setZoom(false) }), [onClose, prev, next]), open);

  const current = open ? images[index] : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex flex-col bg-forest-950/95 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Image gallery"
          data-lenis-prevent
        >
          <div className="flex items-center justify-between px-5 py-4 text-white/80 sm:px-8">
            <span className="text-sm tracking-widest">{index + 1} / {count}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setZoom((z) => !z)} className="rounded-full p-2 transition hover:bg-white/10" aria-label={zoom ? 'Zoom out' : 'Zoom in'}>
                {zoom ? <ZoomOut className="h-6 w-6" /> : <ZoomIn className="h-6 w-6" />}
              </button>
              <button onClick={onClose} className="rounded-full p-2 transition hover:bg-white/10" aria-label="Close gallery">
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2 sm:px-20" onClick={onClose}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.image}
                className="flex h-full w-full items-center justify-center"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                drag={zoom ? true : count > 1 ? 'x' : false}
                dragConstraints={zoom ? { left: -400, right: 400, top: -300, bottom: 300 } : { left: 0, right: 0 }}
                dragElastic={zoom ? 0.1 : 0.6}
                onDragEnd={(_, info) => {
                  if (zoom) return;
                  if (info.offset.x < -60) next();
                  else if (info.offset.x > 60) prev();
                }}
                onClick={(e) => e.stopPropagation()}
                onDoubleClick={() => setZoom((z) => !z)}
              >
                <motion.div animate={{ scale: zoom ? 2 : 1 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`flex h-full w-full items-center justify-center ${zoom ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}>
                <Picture
                  name={current.image}
                  alt={current.alt}
                  sizes="100vw"
                  priority
                  className="contents"
                  imgClassName="max-h-[78vh] w-auto max-w-full rounded-lg object-contain shadow-2xl select-none"
                />
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {count > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); prev(); }} aria-label="Previous image"
                  className="absolute left-3 hidden rounded-full bg-white/10 p-3 text-white backdrop-blur transition hover:bg-white/20 sm:block">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); next(); }} aria-label="Next image"
                  className="absolute right-3 hidden rounded-full bg-white/10 p-3 text-white backdrop-blur transition hover:bg-white/20 sm:block">
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          <p className="px-6 py-5 text-center text-sm text-white/70">{current.alt}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
