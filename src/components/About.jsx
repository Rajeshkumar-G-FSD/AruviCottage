import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { BedDouble, Building2, Flame, Mountain, Users, Utensils, Trees } from 'lucide-react';
import Picture from './Picture.jsx';
import Reveal, { staggerChild, staggerParent } from './Reveal.jsx';
import { Fold, Subtitle } from './AnimatedText.jsx';
import SectionHeading from './SectionHeading.jsx';
import { folderCover } from '../data/helpers.js';

export const highlights = [
  { icon: Building2, title: 'Two blocks', text: 'A Block & B Block' },
  { icon: BedDouble, title: '12 rooms', text: 'Six in each block' },
  { icon: Mountain, title: 'Valley views', text: 'Rooms facing the hills' },
  { icon: Users, title: 'Family rooms', text: 'Space for everyone' },
  { icon: Utensils, title: 'Dining', text: 'Meals with a view' },
  { icon: Flame, title: 'Campfire', text: 'Bonfire nights on the deck' },
  { icon: Trees, title: 'Outdoors', text: 'Lawns, sit-outs & forest' },
];

/** Split-screen introduction with parallax photos. `full` adds the second, mirrored split (About page). */
export default function About({ number, full = false }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [70, -70]);
  const y2 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-40, 60]);

  return (
    <section id="about" ref={ref} className="section-y overflow-hidden bg-ivory">
      <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
        <div className="relative order-2 h-[460px] sm:h-[580px] lg:order-1">
          <motion.div style={{ y: y1 }} className="absolute top-0 left-0 h-[78%] w-[80%] overflow-hidden rounded-[2rem] shadow-2xl shadow-forest-950/20">
            <Picture reveal name={folderCover('Aruvi Back View', '12')} alt="Aruvi Cottages A Block and B Block on the hillside in Coonoor"
              sizes="(min-width:1024px) 40vw, 80vw" className="contents" imgClassName="h-full w-full object-cover" />
          </motion.div>
          <motion.div style={{ y: y2 }} className="absolute right-0 bottom-0 h-[50%] w-[52%] overflow-hidden rounded-[1.5rem] border-[6px] border-ivory shadow-xl">
            <Picture reveal name={folderCover('Aruvi BalconyView', '15')} alt="Sunset over the Nilgiri hills from the Aruvi terrace"
              sizes="(min-width:1024px) 26vw, 50vw" className="contents" imgClassName="h-full w-full object-cover" />
          </motion.div>
          <Reveal delay={0.3} className="absolute bottom-6 left-4 flex items-center gap-4 rounded-2xl bg-forest-900 px-5 py-4 text-white shadow-xl sm:left-8">
            <p className="font-display text-5xl leading-none text-gold-light">12</p>
            <p className="text-[11px] uppercase leading-relaxed tracking-widest text-white/75">Rooms across<br />A Block & B Block</p>
          </Reveal>
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading number={number} eyebrow="About Aruvi Cottages" title="A peaceful mountain retreat in Coonoor" className="!mb-0" />
          <Subtitle
            text="Set on a green hillside in Coonoor, Aruvi Cottages is a quiet escape for families, couples and groups. Two accommodation blocks hold 12 comfortable rooms — many looking out over the valley — with dining, campfire evenings and beautiful outdoor spaces to enjoy the Nilgiris at your own pace."
            className="mt-6 text-lg leading-relaxed text-charcoal/70"
          />
          <motion.ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3" variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
            {highlights.slice(0, 6).map(({ icon: Icon, title, text }) => (
              <motion.li key={title} variants={staggerChild} className="rounded-2xl border border-forest-900/10 bg-white p-4 transition hover:-translate-y-1 hover:shadow-lg">
                <Icon className="h-5 w-5 text-gold" strokeWidth={1.7} />
                <p className="mt-3 text-sm font-semibold text-forest-950">{title}</p>
                <p className="mt-0.5 text-xs text-charcoal/60">{text}</p>
              </motion.li>
            ))}
          </motion.ul>
          {!full && (
            <Reveal delay={0.3} className="mt-10 flex flex-wrap gap-3">
              <Link to="/about" className="btn-primary">More about us</Link>
              <Link to="/rooms" className="btn-outline">View rooms</Link>
            </Reveal>
          )}
        </div>
      </div>

      {full && (
        <div className="container-x mt-28 grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="eyebrow text-gold"><Fold text="Day & night" /></p>
            <h2 className="mt-4 font-display text-4xl leading-tight font-medium text-forest-950 sm:text-5xl">From misty mornings to fire-lit evenings</h2>
            <p className="mt-6 text-lg leading-relaxed text-charcoal/70">
              Mornings open onto forested ridges and tea slopes. Evenings bring warm lights across the cottages, dinner in the dining area and a crackling campfire on the deck.
              Rooms in B Block include kitchenettes for longer, self-paced stays, while the family rooms in A Block give everyone space to spread out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/experiences" className="btn-primary">Experiences</Link>
              <Link to="/gallery" className="btn-outline">Photo gallery</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[['Aruvi Nightview', '17', 'Aruvi Cottages lit up at night'], ['Campfire', '36', 'Campfire pit on the deck'], ['Aruvi FrontView', '18', 'Aruvi Cottages front entrance'], ['Aruvi Nightview', '19', 'Cottage entrance with evening lights']].map(([f, c, alt], i) => (
              <div key={c} className={`overflow-hidden rounded-[1.5rem] ${i % 2 ? 'mt-10' : ''}`}>
                <Picture reveal name={folderCover(f, c)} alt={alt} sizes="(min-width:1024px) 25vw, 50vw" className="contents"
                  imgClassName="aspect-[4/5] h-full w-full object-cover transition-transform duration-1000 hover:scale-105" />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
