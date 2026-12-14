import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import Picture from './Picture.jsx';
import { heroSlides } from '../data/siteConfig.js';
import { folderCover } from '../data/helpers.js';

const ease = [0.22, 1, 0.36, 1];

/**
 * Inner-page hero in the same style as the home hero: full-bleed photo with a
 * slow cinematic zoom and parallax, script headline on the left and a short
 * arc of category circles on the right (desktop).
 */
export default function PageHero({ title, eyebrow, intro, image, crumbs = [], circles = true, children }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '25%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const picks = heroSlides.filter((s) => folderCover(s.folder, s.cover) !== image).slice(0, 3);

  return (
    <section ref={ref} className="relative flex h-[78svh] min-h-[560px] items-end overflow-hidden bg-forest-950 text-white">
      <motion.div className="absolute inset-0" style={{ y }}>
        <motion.div className="h-full w-full" initial={{ scale: 1.2, clipPath: 'inset(8% 8% 8% 8% round 2rem)' }}
          animate={{ scale: 1.03, clipPath: 'inset(0% 0% 0% 0% round 0rem)' }}
          transition={{ clipPath: { duration: 1.3, ease: [0.65, 0, 0.35, 1] }, scale: { duration: 6, ease: [0.16, 1, 0.3, 1] } }}>
          <Picture name={image} alt="" priority sizes="100vw" className="contents" imgClassName="h-full w-full object-cover" />
        </motion.div>
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-black/10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />

      <motion.div style={{ opacity: fade }} className="container-x relative z-10 pb-16 sm:pb-20">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium tracking-wide text-white/70">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3" />
                {c.to ? <Link to={c.to} className="hover:text-white">{c.label}</Link> : <span aria-current="page" className="text-white">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && (
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease }}
            className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 py-1.5 pr-5 pl-1.5 text-sm backdrop-blur-md">
            <span className="rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-forest-950">Aruvi</span>{eyebrow}
          </motion.p>
        )}
        <h1 className="mt-5 max-w-3xl font-script text-5xl leading-[1.08] [text-shadow:0_4px_30px_rgba(0,0,0,0.35)] sm:text-6xl lg:text-7xl">
          <span className="block overflow-hidden pb-2">
            <motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.4, ease }}>{title}</motion.span>
          </span>
        </h1>
        {intro && (
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease }}
            className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{intro}</motion.p>
        )}
        {children}
      </motion.div>

      {circles && (
        <motion.div style={{ opacity: fade }} className="absolute top-1/2 right-10 z-10 hidden -translate-y-[40%] flex-col items-end gap-5 lg:flex">
          {picks.map((s, i) => (
            <motion.div key={s.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.5 + i * 0.12, ease }}
              style={{ marginRight: i === 1 ? 56 : 0 }}>
              <Link to={s.link} className="group flex items-center gap-4">
                <span className="text-right [text-shadow:0_2px_12px_rgba(0,0,0,0.55)]">
                  <span className="block font-script text-2xl leading-none">{s.name}</span>
                  <span className="mt-1 block text-sm text-white/85">{s.type}</span>
                </span>
                <span className={`block overflow-hidden rounded-full ring-1 ring-white/30 shadow-2xl ${i === 1 ? 'h-32 w-32 outline-[7px] outline-white/25 outline-offset-4' : 'h-24 w-24'}`}>
                  <Picture name={folderCover(s.folder, s.cover)} alt="" sizes="140px" className="contents"
                    imgClassName="h-full w-full object-cover transition-transform duration-700 ease-cinematic group-hover:scale-110" />
                </span>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
