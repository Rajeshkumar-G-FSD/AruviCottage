import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

/*
 * Scroll-driven drone fly-in, in front of the hero.
 *
 * Frames live in public/images/scroll (ezgif-frame-001.jpg … ezgif-frame-097.jpg;
 * WebP copies in public/images/scroll/webp for larger screens, and 1280×720
 * WebP in public/images/scroll/webp-sm for phones). Scrolling down plays
 * 001 → 097, then the page carries on into the hero; scrolling back up plays
 * 097 → 001. A sticky canvas draws the frame for the current scroll position.
 */
const FRAMES = 97;
const pad = (i) => String(i).padStart(3, '0');
// Phones and small screens get the 1280×720 set; larger screens the full-size set
const small = typeof window !== 'undefined' && window.innerWidth < 768;
const webp = (i) => `/images/scroll/${small ? 'webp-sm' : 'webp'}/ezgif-frame-${pad(i)}.webp`;
const jpg = (i) => `/images/scroll/ezgif-frame-${pad(i)}.jpg`;

function loadFrame(i) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => {
      // WebP missing or unsupported: fall back to the original JPG
      const alt = new Image();
      alt.onload = () => resolve(alt);
      alt.onerror = () => resolve(null);
      alt.src = jpg(i);
    };
    img.src = webp(i);
  });
}

export default function ScrollSequence() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const frames = useRef([]);
  const current = useRef(0);
  const raf = useRef(0);
  const [loaded, setLoaded] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  const tiny = useRef(null);

  // Draw frame i (or the nearest one already loaded). Larger screens: "cover" fit,
  // filling the screen. Phones: the whole picture, uncropped, fitted to the width,
  // over a soft blurred copy of the same frame.
  const draw = (i) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const list = frames.current;
    let img = list[i];
    for (let d = 1; !img && d < FRAMES; d += 1) img = list[i - d] || list[i + d];
    if (!img) return;
    const ctx = canvas.getContext('2d');
    const { width: cw, height: ch } = canvas;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const cover = Math.max(cw / iw, ch / ih);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (!small) {
      ctx.drawImage(img, (cw - iw * cover) / 2, (ch - ih * cover) / 2, iw * cover, ih * cover);
      return;
    }
    // Backdrop: shrink the frame to a few pixels, then stretch it back up (a cheap blur)
    if (!tiny.current) {
      tiny.current = document.createElement('canvas');
      tiny.current.width = 32;
      tiny.current.height = 18;
    }
    const t = tiny.current.getContext('2d');
    t.drawImage(img, 0, 0, 32, 18);
    ctx.drawImage(tiny.current, (cw - 32 * (cover * iw / 32)) / 2, (ch - 18 * (cover * ih / 18)) / 2, cover * iw, cover * ih);
    ctx.fillStyle = 'rgba(8, 20, 14, 0.45)';
    ctx.fillRect(0, 0, cw, ch);
    // The full picture, nothing cut off
    const fit = Math.min(cw / iw, ch / ih);
    const w = iw * fit;
    const h = ih * fit;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  };

  const schedule = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => draw(current.current));
  };

  // Keep the canvas at the screen's pixel size
  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      draw(current.current);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  // Load the first frame straight away, then the rest in order, a few at a time
  useEffect(() => {
    let cancelled = false;
    let count = 0;
    const got = (i, img) => {
      if (cancelled || !img) return;
      frames.current[i] = img;
      count += 1;
      if (count % 8 === 0 || count === FRAMES) setLoaded(count);
      if (Math.abs(i - current.current) < 3) schedule();
    };
    (async () => {
      got(0, await loadFrame(1));
      let next = 1;
      const worker = async () => {
        while (!cancelled && next < FRAMES) {
          const i = next;
          next += 1;
          got(i, await loadFrame(i + 1));
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
    })();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf.current);
    };
  }, []);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.min(FRAMES - 1, Math.max(0, Math.round(p * (FRAMES - 1))));
    if (i !== current.current) {
      current.current = i;
      schedule();
    }
  });

  // Gentle depth: a slow push-in, the intro title lifting away, a darker hand-off into the hero
  // (phones show the whole picture, so no zoom there)
  const scale = useTransform(scrollYProgress, [0, 1], small ? [1, 1] : [1.12, 1]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.14], [0, -60]);
  const outroOpacity = useTransform(scrollYProgress, [0.72, 0.86, 0.97], [0, 1, 0]);
  const outroY = useTransform(scrollYProgress, [0.72, 0.86], [40, 0]);
  const shade = useTransform(scrollYProgress, [0.9, 1], [0, 0.55]);
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const barOpacity = useTransform(scrollYProgress, [0.94, 1], [1, 0]);

  return (
    <section ref={sectionRef} aria-label="Fly in to Aruvi Cottages" className="relative h-[420svh] bg-forest-950">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.canvas
          ref={canvasRef}
          style={{ scale }}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="Drone view flying over the tea gardens towards Aruvi Cottages, Coonoor"
        />

        {/* Legibility for the text at the bottom */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <motion.div style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-forest-950" />

        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className="absolute inset-x-0 bottom-[14%] px-6 text-center text-white"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-white/80">Coonoor · The Nilgiris</p>
          <p className="mt-4 font-display text-5xl leading-[0.95] drop-shadow-lg sm:text-7xl lg:text-8xl">
            Aruvi Cottages
          </p>
          <p className="mx-auto mt-5 max-w-md text-sm text-white/85 sm:text-base">
            Above the tea gardens, among the clouds.
          </p>
          <div className="mt-10 flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.35em] text-white/75">
            Scroll to fly in
            <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden />
          </div>
        </motion.div>

        <motion.div
          style={{ opacity: outroOpacity, y: outroY }}
          className="pointer-events-none absolute inset-x-0 bottom-[16%] px-6 text-center text-white"
        >
          <p className="font-display text-4xl drop-shadow-lg sm:text-6xl">Welcome home</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.4em] text-white/80">Your cottage in the hills</p>
        </motion.div>

        {/* Progress line + loading count while frames arrive */}
        <motion.div style={{ opacity: barOpacity }} className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
          <motion.div style={{ width: bar }} className="h-full bg-white/70" />
        </motion.div>
        {loaded < FRAMES && (
          <p className="absolute bottom-4 right-5 text-[10px] uppercase tracking-[0.3em] text-white/60" aria-live="polite">
            Loading {Math.round((loaded / FRAMES) * 100)}%
          </p>
        )}
      </div>
    </section>
  );
}
