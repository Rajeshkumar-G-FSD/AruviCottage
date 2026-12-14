import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Magnetic from './Magnetic.jsx';
import Picture from './Picture.jsx';
import { Fold } from './AnimatedText.jsx';
import useSwipe from '../hooks/useSwipe.js';
import { heroSlides } from '../data/siteConfig.js';
import { folderCover, imageUrl } from '../data/helpers.js';

const AUTOPLAY_MS = 6000;
const ease = [0.22, 1, 0.36, 1];

const slides = heroSlides
  .map((s) => ({ ...s, image: folderCover(s.folder, s.cover) }))
  .filter((s) => s.image);
const N = slides.length;

/** Signed shortest distance from the active slide to slide i around the wheel. */
const ringOffset = (i, active) => {
  let k = (i - active + N) % N;
  if (k > N / 2) k -= N;
  return k;
};

/*
 * Wheel geometry: the active circle sits in the middle, furthest right;
 * the others curve away up and down to the left (an arc bulging right).
 * Index = distance from the active circle.
 */
const ARC_X = [0, -34, -112, -190];

/** clip-path circle: small (sitting in the active circle) or big enough to cover the hero. */
const circle = (o, open) =>
  o ? `circle(${open ? o.R : o.r0}px at ${o.x}px ${o.y}px)` : open ? 'circle(150% at 50% 50%)' : 'circle(0% at 50% 50%)';
const ARC_Y = [0, 176, 330, 450];
const ACTIVE_SIZE = 184;
const SIZE = 138;

export default function Hero({ ready }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const wheelRef = useRef(null);
  const wheelLock = useRef(0);
  const navigate = useNavigate();

  /*
   * "Full-size view": each new photo grows out of the active circle until it
   * fills the screen. We measure where the circle sits (desktop wheel slot, or
   * the mobile strip) right before switching.
   */
  const [reveal, setReveal] = useState(null);
  const measureReveal = useCallback(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const box = sec.getBoundingClientRect();
    const spot = [...sec.querySelectorAll('[data-hero-active]')]
      .map((el) => el.getBoundingClientRect())
      .find((r) => r.width > 0);
    const x = spot ? spot.left + spot.width / 2 - box.left : box.width / 2;
    const y = spot ? spot.top + spot.height / 2 - box.top : box.height / 2;
    const r0 = spot ? spot.width / 2 : 40;
    const far = Math.max(Math.hypot(x, y), Math.hypot(box.width - x, y), Math.hypot(x, box.height - y), Math.hypot(box.width - x, box.height - y));
    setReveal({ x, y, r0, R: far + 40 });
  }, []);

  const go = useCallback((i) => { measureReveal(); setActive(((i % N) + N) % N); }, [measureReveal]);
  const next = useCallback(() => { measureReveal(); setActive((a) => (a + 1) % N); }, [measureReveal]);
  const prev = useCallback(() => { measureReveal(); setActive((a) => (a - 1 + N) % N); }, [measureReveal]);

  // Measure once on mount so the very first reveal (after the loader) starts in the circle too
  useLayoutEffect(() => { measureReveal(); }, [measureReveal]);

  // Autoplay every 6 s; restarts after every manual change
  useEffect(() => {
    if (paused || !ready) return;
    const t = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [active, paused, ready, next]);

  // Mouse wheel over the circles (non-passive so the page doesn't scroll)
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const now = Date.now();
      if (now - wheelLock.current < 700 || Math.abs(e.deltaY) < 8) return;
      wheelLock.current = now;
      e.deltaY > 0 ? next() : prev();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [next, prev]);

  // Preload the next background
  useEffect(() => {
    const img = new Image();
    img.src = imageUrl(slides[(active + 1) % N].image, 1600);
  }, [active]);

  const swipe = useSwipe({ onNext: next, onPrev: prev, axis: 'x' });
  const wheelSwipe = useSwipe({ onNext: next, onPrev: prev, axis: 'y' });

  // Scroll parallax
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '22%']);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const slide = slides[active];

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative h-[100svh] min-h-[680px] overflow-hidden bg-forest-950"
      aria-roledescription="carousel"
      aria-label="Discover Aruvi Cottages"
      {...swipe}
    >

      {/* ── Full-screen background: photo expands from the active circle to full size, then slow zoom ── */}
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.id}
            className="absolute inset-0 z-[1]"
            initial={reduce ? { opacity: 0 } : { clipPath: circle(reveal, false), scale: 1.18 }}
            animate={
              reduce
                ? { opacity: 1 }
                : { clipPath: circle(reveal, ready), scale: ready ? 1.02 : 1.18 }
            }
            // old photo stays underneath until the new one has fully covered it
            exit={{ zIndex: 0, opacity: 0, transition: { opacity: { duration: 0.01, delay: 1.35 }, zIndex: { duration: 0 } } }}
            transition={{
              clipPath: { duration: 1.3, ease: [0.65, 0, 0.35, 1] },
              scale: { duration: 7.5, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 1 },
            }}
          >
            <Picture
              name={slide.image}
              alt={`${slide.name}: ${slide.type}`}
              sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
              priority={active === 0}
              className="contents"
              imgClassName="h-full w-full object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Soft gradients only where text sits (nav on top, labels on the right) */}
      <div className="pointer-events-none z-[2] absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/60 to-transparent" />
      <div className="pointer-events-none z-[2] absolute inset-y-0 right-0 hidden w-[55%] bg-gradient-to-l from-black/35 via-black/10 to-transparent xl:block" />
      <div className="pointer-events-none z-[2] absolute inset-0 bg-black/25" />
      <div className="pointer-events-none z-[2] absolute inset-y-0 left-0 w-full bg-gradient-to-r from-black/70 via-black/35 to-transparent md:w-[70%]" />
      <div className="pointer-events-none z-[2] absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black/70 to-transparent xl:hidden" />

      {/* ── Left: headline & calls to action (as in the design) ── */}
      <motion.div style={{ opacity: fade }} className="absolute inset-x-0 top-[15%] z-10 px-5 md:top-[42%] md:-translate-y-1/2 xl:top-1/2 sm:px-8 lg:px-12 xl:left-[max(0px,calc((100vw-96rem)/2))]">
        <div className="max-w-[36rem] text-white">
          <motion.div
            initial={{ opacity: 0, y: 18 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, delay: 0.15, ease }}
            className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 py-1.5 pr-5 pl-1.5 text-sm backdrop-blur-md sm:text-[15px]"
          >
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-forest-950 sm:text-sm">Coonoor</span>
            A mountain retreat in the Nilgiris
          </motion.div>
          <h1 className="mt-5 font-script sm:mt-6 text-[2.6rem] leading-[1.08] [text-shadow:0_4px_30px_rgba(0,0,0,0.35)] sm:text-6xl 2xl:text-[4.4rem]">
            {['Escape to the Serenity', 'of Coonoor'].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-2">
                <motion.span className="block" initial={{ y: '110%' }} animate={ready ? { y: 0 } : {}}
                  transition={{ duration: 1.1, delay: 0.3 + i * 0.14, ease }}>
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 18 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, delay: 0.6, ease }}
            className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
            Wake up to misty mountains, peaceful surroundings and memorable moments at Aruvi Cottages.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, delay: 0.75, ease }}
            className="mt-8 flex flex-wrap gap-3">
            <Magnetic>
              <Link to="/rooms" className="btn border border-white/40 bg-white/15 py-3.5 pr-5 pl-6 text-white backdrop-blur-md hover:bg-white hover:text-forest-950">
                Explore Our Rooms <ArrowUpRight className="h-4.5 w-4.5" />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link to="/contact#booking" className="btn-gold py-3.5 px-6">Book Your Stay</Link>
            </Magnetic>
          </motion.div>
        </div>
      </motion.div>

      {/* Animated scroll-down indicator */}
      <motion.button
        type="button"
        style={{ opacity: fade }}
        onClick={() => window.scrollBy({ top: window.innerHeight * 0.9, behavior: 'smooth' })}
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-white/80 xl:flex"
        aria-label="Scroll down"
      >
        Scroll
        <span className="flex h-11 w-7 justify-center rounded-full border border-white/50 pt-2">
          <motion.span className="h-2 w-1 rounded-full bg-white" animate={{ y: [0, 14, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} />
        </span>
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </motion.button>

      {/* ── Desktop: curved wheel of category circles ── */}
      <motion.div
        ref={wheelRef}
        style={{ opacity: fade }}
        className="absolute inset-y-0 right-0 z-10 hidden w-[620px] xl:block"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        {...wheelSwipe}
      >
        <div className="absolute top-1/2 right-[150px] origin-right lg:right-[195px] [@media(max-height:960px)]:scale-[0.86] [@media(max-height:800px)]:scale-[0.74] [@media(max-height:700px)]:scale-[0.64]">
          {slides.map((s, i) => {
            const k = ringOffset(i, active);
            const a = Math.min(Math.abs(k), 3);
            const isActive = k === 0;
            const size = isActive ? ACTIVE_SIZE : SIZE;
            return (
              <motion.button
                key={s.id}
                type="button"
                onClick={() => (isActive ? navigate(s.link) : go(i))}
                aria-label={isActive ? `Explore ${s.name}` : `Show ${s.name}`}
                aria-current={isActive}
                className="group absolute top-0 right-0 flex -translate-y-1/2 translate-x-1/2 items-center justify-center"
                style={{ width: ACTIVE_SIZE, height: ACTIVE_SIZE, zIndex: 10 - a }}
                initial={false}
                animate={{ x: ARC_X[a], y: Math.sign(k) * ARC_Y[a], opacity: a > 2 ? 0 : 1 }}
                transition={{ duration: 0.9, ease }}
              >
                <motion.span
                  className="relative block"
                  data-hero-active={isActive ? '' : undefined}
                  animate={{ width: size, height: size }}
                  transition={{ duration: 0.85, ease }}
                >
                  {/* translucent outer ring on the active circle */}
                  <motion.span
                    className="absolute -inset-[11px] rounded-full border-[9px] border-white/30 backdrop-blur-[2px]"
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0, scale: isActive ? 1 : 0.9 }}
                    transition={{ duration: 0.6, ease }}
                  />
                  <span className="absolute inset-0 overflow-hidden rounded-full shadow-2xl shadow-black/40 ring-1 ring-white/25">
                    <Picture
                      name={s.image}
                      alt=""
                      sizes="220px"
                      className="contents"
                      imgClassName="h-full w-full object-cover transition-transform duration-700 ease-cinematic group-hover:scale-110"
                    />
                  </span>

                  {/* Label beside the circle */}
                  <span
                    className={`pointer-events-none absolute top-1/2 right-full flex -translate-y-1/2 flex-col items-end text-right whitespace-nowrap [text-shadow:0_2px_12px_rgba(0,0,0,0.55)] ${
                      isActive ? 'mr-9' : 'mr-5'
                    }`}
                  >
                    <span className="font-script text-[1.7rem] leading-none text-white lg:text-[1.9rem]">
                      {isActive ? <Fold key={`n-${s.id}-${ready}`} text={s.name} trigger="mount" style={{ whiteSpace: 'nowrap' }} /> : s.name}
                    </span>
                    <span className="mt-1.5 text-[15px] font-medium text-white/90">
                      {isActive ? <Fold key={`t-${s.id}-${ready}`} text={s.type} by="word" trigger="mount" style={{ whiteSpace: 'nowrap' }} /> : s.type}
                    </span>
                  </span>
                </motion.span>
              </motion.button>
            );
          })}
        </div>

        {/* Vertical pagination dots */}
        <div
          className="absolute top-1/2 right-6 flex -translate-y-1/2 flex-col items-center gap-3.5 lg:right-12"
          role="tablist"
          aria-label="Choose a view"
        >
          {slides.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={i === active}
              aria-label={s.name}
              onClick={() => go(i)}
              className="flex h-4 w-4 items-center justify-center"
            >
              <motion.span
                className="block rounded-full bg-white"
                animate={{ width: i === active ? 12 : 8, height: i === active ? 12 : 8, opacity: i === active ? 1 : 0.5 }}
                transition={{ duration: 0.4, ease }}
              />
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Mobile: active label + circle strip ── */}
      <div
        className="absolute inset-x-0 bottom-24 z-10 sm:bottom-6 xl:hidden"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            className="mb-4 px-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease }}
            aria-live="polite"
          >
            <p className="font-script text-3xl text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.5)]"><Fold key={`m-${slide.id}-${ready}`} text={slide.name} trigger="mount" /></p>
            <p className="mt-1 text-sm text-white/85"><Fold key={`mt-${slide.id}-${ready}`} text={slide.type} by="word" trigger="mount" /></p>
          </motion.div>
        </AnimatePresence>
        <div className="no-scrollbar flex items-center gap-3 overflow-x-auto pr-20 pl-5 pb-1">
          {slides.map((s, i) => (
            <button key={s.id} onClick={() => go(i)} aria-label={`Show ${s.name}`} className="shrink-0 p-1">
              <motion.span
                data-hero-active={i === active ? '' : undefined}
                className={`block overflow-hidden rounded-full ${
                  i === active ? 'ring-[5px] ring-white/40' : 'opacity-80 ring-1 ring-white/50'
                }`}
                animate={{ width: i === active ? 66 : 50, height: i === active ? 66 : 50 }}
                transition={{ duration: 0.5, ease }}
              >
                <Picture name={s.image} alt="" sizes="90px" className="contents" imgClassName="h-full w-full object-cover" />
              </motion.span>
            </button>
          ))}
        </div>
        <div className="mx-5 mt-3 h-px bg-white/20">
          <motion.div
            key={active}
            className="h-px bg-white"
            initial={{ width: '0%' }}
            animate={{ width: paused ? '0%' : '100%' }}
            transition={{ duration: AUTOPLAY_MS / 1000, ease: 'linear' }}
          />
        </div>
      </div>
    </section>
  );
}
