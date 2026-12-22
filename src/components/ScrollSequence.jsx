import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

/*
 * Scroll-driven drone fly-in, in front of the hero.
 *
 * Frames live in public/images/scroll (ezgif-frame-001.jpg … ezgif-frame-240.jpg,
 * 1920×1080; WebP copies in public/images/scroll/webp for larger screens, and
 * 1280×720 WebP in public/images/scroll/webp-sm for phones). Scrolling down
 * plays 001 → 240, then the page carries on into the hero; scrolling back up
 * plays 240 → 001. A sticky canvas eases towards the scroll position and
 * cross-fades between neighbouring frames, so motion stays smooth.
 */
const FRAMES = 240;
// Phones end on the centre building: its centre (x, y) and width as fractions of the frame
const FOCUS = { x: 0.635, y: 0.56, w: 0.52 };
const reduceMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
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
  const current = useRef(0); // eased (fractional) frame position being shown
  const target = useRef(0); // frame position the scroll asks for
  const fit = useRef(0); // phones: 0 = fill the screen, 1 = whole picture visible
  const tiny = useRef(null); // small copy of the frame, stretched as a soft backdrop
  const raf = useRef(0);
  const [loaded, setLoaded] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  // Draw position pos with "cover" fit: the picture fills the whole screen on every
  // device (on tall phones the sides are trimmed). The frame after it is blended in
  // by the fractional part, so in-between scroll positions look like in-between frames.
  const draw = (pos) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const list = frames.current;
    const i = Math.floor(pos);
    let img = list[i];
    for (let d = 1; !img && d < FRAMES; d += 1) img = list[i - d] || list[i + d];
    if (!img) return;
    const ctx = canvas.getContext('2d');
    const { width: cw, height: ch } = canvas;
    // Phones zoom out as the fly-in ends until the whole centre building shows; the space around it is a blurred copy of the same frame
    const f = fit.current;
    if (f > 0) {
      if (!tiny.current) {
        tiny.current = document.createElement('canvas');
        tiny.current.width = 48;
        tiny.current.height = 27;
      }
      const tctx = tiny.current.getContext('2d');
      tctx.drawImage(img, 0, 0, 48, 27);
      const bs = Math.max(cw / 48, ch / 27);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(tiny.current, (cw - 48 * bs) / 2, (ch - 27 * bs) / 2, 48 * bs, 27 * bs);
      ctx.fillStyle = 'rgba(8, 20, 14, 0.35)';
      ctx.fillRect(0, 0, cw, ch);
    }
    const paint = (im) => {
      const W = im.naturalWidth;
      const H = im.naturalHeight;
      const cover = Math.max(cw / W, ch / H);
      // End framing on phones: the centre (red-roofed) building, which spans
      // about 38%–88% of the frame's width, fills the screen's width
      const focus = Math.min(cover, cw / (FOCUS.w * W));
      const s = cover + (focus - cover) * f;
      const cx = (0.5 + (FOCUS.x - 0.5) * f) * W; // point of the frame kept at screen centre
      const cy = (0.5 + (FOCUS.y - 0.5) * f) * H;
      const x = Math.min(0, Math.max(cw - W * s, cw / 2 - cx * s)); // never show a gap at the sides
      ctx.drawImage(im, x, ch / 2 - cy * s, W * s, H * s);
    };
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = 1;
    paint(img);
    const next = list[i + 1];
    const t = pos - i;
    if (img === list[i] && next && t > 0.01) {
      ctx.globalAlpha = t;
      paint(next);
      ctx.globalAlpha = 1;
    }
  };

  // Ease the shown position towards the scroll target, one step per screen refresh
  const tick = () => {
    const diff = target.current - current.current;
    if (reduceMotion || Math.abs(diff) < 0.01) {
      current.current = target.current;
      draw(current.current);
      raf.current = 0;
      return;
    }
    current.current += diff * 0.16;
    draw(current.current);
    raf.current = requestAnimationFrame(tick);
  };

  const schedule = () => {
    if (!raf.current) raf.current = requestAnimationFrame(tick);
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
      if (Math.abs(i - current.current) < 3) draw(current.current);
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
      raf.current = 0;
    };
  }, []);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    target.current = Math.min(FRAMES - 1, Math.max(0, p * (FRAMES - 1)));
    if (small) {
      // ease the zoom-out between 72% and 90% of the fly-in
      const t = Math.min(1, Math.max(0, (p - 0.72) / 0.18));
      fit.current = t * t * (3 - 2 * t);
    }
    draw(current.current);
    schedule();
  });

  // The intro title lifting away, and a darker hand-off into the hero
  // (zoom effects are phones-only: laptops and desktops show the frames as they are)
  const introOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.14], [0, -60]);
  const outroOpacity = useTransform(scrollYProgress, [0.72, 0.86, 0.97], [0, 1, 0]);
  const outroY = useTransform(scrollYProgress, [0.72, 0.86], [40, 0]);
  const shade = useTransform(scrollYProgress, [0.9, 1], [0, 0.55]);
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const barOpacity = useTransform(scrollYProgress, [0.94, 1], [1, 0]);

  return (
    <section ref={sectionRef} aria-label="Fly in to Aruvi Cottages" className="relative h-[520svh] bg-forest-950">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.canvas
          ref={canvasRef}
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
