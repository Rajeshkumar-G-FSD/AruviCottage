import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Picture from './Picture.jsx';
import SectionHeading from './SectionHeading.jsx';
import { experiences } from '../data/siteConfig.js';
import { folderCover } from '../data/helpers.js';

/** One alternating image/text row with a mask reveal and parallax image. */
function Feature({ item, index }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-8%', '8%']);
  const flip = index % 2 === 1;
  return (
    <div ref={ref} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
      <motion.div
        className={`relative aspect-[4/3] overflow-hidden rounded-[2rem] lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}
        initial={{ clipPath: flip ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }}
        whileInView={{ clipPath: 'inset(0 0% 0 0%)' }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 1.3, ease: [0.77, 0, 0.18, 1] }}
      >
        <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0">
          <Picture name={folderCover(item.folder, item.cover)} alt={item.title} sizes="(min-width:1024px) 58vw, 100vw" className="contents" imgClassName="h-full w-full object-cover" />
        </motion.div>
      </motion.div>
      <motion.div className="lg:col-span-5" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>
        <p className="font-display text-6xl text-gold/40">0{index + 1}</p>
        <h3 className="mt-2 font-display text-4xl font-medium text-forest-950 sm:text-5xl">{item.title}</h3>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-charcoal/70">{item.text}</p>
      </motion.div>
    </div>
  );
}

/** Horizontal track that scrolls sideways while the section is pinned (desktop). */
function HorizontalCards({ items }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : `-${Math.max(0, items.length - 2.6) * 100 / items.length}%`]);

  return (
    <div ref={ref} className="relative hidden h-[300vh] lg:block">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div style={{ x, width: `${items.length * 36}vw` }} className="flex gap-8 pl-[max(3rem,calc((100vw-80rem)/2+3rem))]">
          {items.map((item) => (
            <article key={item.id} className="group relative h-[68vh] w-[34vw] shrink-0 overflow-hidden rounded-[2rem]">
              <Picture name={folderCover(item.folder, item.cover)} alt={item.title} sizes="34vw" className="contents"
                imgClassName="h-full w-full object-cover transition-transform duration-[1.6s] ease-cinematic group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8 text-white">
                <h3 className="font-script text-4xl">{item.title}</h3>
                <p className="mt-3 max-w-sm text-white/80">{item.text}</p>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/** Mobile / tablet: snap-scrolling cards. */
function SwipeCards({ items }) {
  return (
    <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:px-8 lg:hidden">
      {items.map((item) => (
        <article key={item.id} className="relative h-[440px] w-[80vw] max-w-[380px] shrink-0 snap-start overflow-hidden rounded-[1.75rem]">
          <Picture name={folderCover(item.folder, item.cover)} alt={item.title} sizes="80vw" className="contents" imgClassName="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white">
            <h3 className="font-script text-3xl">{item.title}</h3>
            <p className="mt-2 text-sm text-white/80">{item.text}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Experiences({ number, full = false }) {
  return (
    <section id="experiences" className="overflow-x-clip bg-ivory">
      <div className="container-x section-y !pb-12">
        <SectionHeading number={number} eyebrow="Campfire & experiences" title="Make Every Moment Memorable"
          intro="Campfire nights, mountain mornings and long dinners with a view — the little moments that make a stay at Aruvi special." />
        {full && (
          <div className="space-y-24 pb-16 sm:space-y-32">
            {experiences.slice(0, 4).map((item, i) => <Feature key={item.id} item={item} index={i} />)}
          </div>
        )}
      </div>
      <HorizontalCards items={full ? experiences.slice(3) : experiences} />
      <SwipeCards items={full ? experiences.slice(3) : experiences} />
      {!full && (
        <div className="container-x pt-8 pb-20 text-center">
          <Link to="/experiences" className="btn-primary">Discover experiences <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
      )}
      {full && <div className="h-20" />}
    </section>
  );
}
