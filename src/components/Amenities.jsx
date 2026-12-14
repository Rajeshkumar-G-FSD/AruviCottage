import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { amenityIcons } from '../data/amenityIcons.js';
import SectionHeading from './SectionHeading.jsx';
import { staggerChild, staggerParent } from './Reveal.jsx';
import { amenityGroups, policies } from '../data/siteConfig.js';

const Icon = ({ name, ...p }) => {
  const C = amenityIcons[name] ?? amenityIcons.Sparkles;
  return <C {...p} />;
};

/** Facilities & amenities as expandable category cards. `compact` = home-page teaser. */
export default function Amenities({ number, compact = false }) {
  const groups = compact ? amenityGroups.slice(0, 2) : amenityGroups;
  const [open, setOpen] = useState(() => new Set(compact ? ['facilities', 'amenities'] : amenityGroups.map((g) => g.id)));
  const toggle = (id) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <section id="amenities" className="section-y relative overflow-hidden bg-forest-950 text-white">
      <div className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full bg-forest-700/30 blur-3xl" />
      <div className="container-x relative">
        <SectionHeading light number={number} eyebrow="Facilities & amenities" title="Everything for an easy mountain stay"
          intro="Comforts, services and safety, so you can simply settle in and enjoy Coonoor." />

        {/* full page: columns, so short cards stack under each other without gaps */}
        <div className={compact ? 'grid items-start gap-5 lg:grid-cols-2' : 'gap-5 md:columns-2 xl:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid'}>
          {groups.map((g) => {
            const isOpen = open.has(g.id);
            return (
              <motion.div key={g.id} layout initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className={`rounded-[1.75rem] border border-white/10 bg-white/[0.04] backdrop-blur`}>
                <button type="button" onClick={() => toggle(g.id)} aria-expanded={isOpen}
                  className="flex w-full items-center gap-4 p-6 text-left">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-light"><Icon name={g.icon} className="h-5 w-5" strokeWidth={1.6} /></span>
                  <span className="flex-1">
                    <span className="block font-display text-2xl">{g.title}</span>
                    <span className="text-xs uppercase tracking-widest text-white/50">{g.items.length} items</span>
                  </span>
                  <ChevronDown className={`h-5 w-5 text-white/60 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <motion.div variants={staggerParent} initial="hidden" animate="show" className={`grid gap-2 px-6 pb-6 ${compact ? 'sm:grid-cols-2' : ''}`}>
                        {g.items.map(([label, icon]) => (
                          <motion.li key={label} variants={staggerChild}
                            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.06]">
                            <Icon name={icon} className="h-4.5 w-4.5 shrink-0 text-forest-300 transition group-hover:scale-110 group-hover:text-gold-light" strokeWidth={1.6} />
                            <span className="text-sm text-white/85">{label}</span>
                          </motion.li>
                        ))}
                      </motion.div>
                    </motion.ul>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col gap-4 rounded-[1.75rem] border border-gold/30 bg-gold/[0.07] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="font-display text-2xl">Property policies</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {policies.map((p) => (
              <li key={p.label} className="flex items-center gap-3">
                <Icon name={p.icon} className="h-5 w-5 text-gold-light" strokeWidth={1.6} />
                <span className="text-sm"><span className="text-white/60">{p.label}: </span><span className="font-semibold">{p.value}</span></span>
              </li>
            ))}
          </ul>
        </div>

        {compact && (
          <div className="mt-10 text-center"><Link to="/amenities" className="btn-light">All facilities & services</Link></div>
        )}
      </div>
    </section>
  );
}
