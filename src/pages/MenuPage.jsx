import { useMemo, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Clock, Hand, Phone, Timer, UtensilsCrossed } from 'lucide-react';
import CircularGallery, { supportsWebGL2 } from '../components/CircularGallery.jsx';
import PageHero from '../components/PageHero.jsx';
import Picture from '../components/Picture.jsx';
import WhatsAppIcon from '../components/WhatsAppIcon.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { contact, foodContact, foodMenu, property } from '../data/siteConfig.js';
import { menuCredits } from '../data/menuCredits.js';
import { folderCover, foodWhatsappUrl, formatPrice, imageUrl, telUrl } from '../data/helpers.js';

const ease = [0.22, 1, 0.36, 1];
const DIETS = {
  veg: { label: 'Veg', dot: 'bg-emerald-600', ring: 'border-emerald-600' },
  egg: { label: 'Egg', dot: 'bg-amber-500', ring: 'border-amber-500' },
  nonveg: { label: 'Non-veg', dot: 'bg-red-600', ring: 'border-red-600' },
  drink: { label: 'Drink', dot: 'bg-amber-800', ring: 'border-amber-800' },
};
const FILTERS = [{ id: 'all', label: 'All' }, ...Object.entries(DIETS).map(([id, d]) => ({ id, label: d.label }))];

/** Indian-style diet mark: a coloured dot inside a square. */
const DietMark = ({ diet }) => (
  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-2 bg-white ${DIETS[diet].ring}`} title={DIETS[diet].label}>
    <span className={`h-1.5 w-1.5 rounded-full ${DIETS[diet].dot}`} />
    <span className="sr-only">{DIETS[diet].label}</span>
  </span>
);

function Dish({ item, index }) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      layout={!reduce}
      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.06, ease }}
      className="group flex flex-col overflow-hidden rounded-2xl sm:rounded-[1.5rem] bg-white shadow-sm ring-1 ring-forest-900/5 transition-shadow duration-500 hover:shadow-xl hover:shadow-forest-950/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-forest-100">
        <Picture name={item.image} alt={`${item.name}${item.note ? ` – ${item.note}` : ''}`} sizes="(min-width:1280px) 25vw, (min-width:1024px) 33vw, 50vw"
          className="contents" imgClassName="h-full w-full object-cover transition-transform duration-[1.2s] ease-cinematic group-hover:scale-110" />
        <span className="absolute top-2 right-2 rounded-full bg-forest-950/80 px-2.5 py-1 font-display text-base sm:top-3 sm:right-3 sm:px-3 sm:text-lg leading-none text-white backdrop-blur">{formatPrice(item.price)}</span>
      </div>
      <div className="flex flex-1 items-start gap-2 p-3 sm:gap-3 sm:p-5">
        <span className="mt-1 sm:mt-1.5"><DietMark diet={item.diet} /></span>
        <div>
          <h3 className="font-display text-lg leading-snug sm:text-xl font-medium text-forest-950">{item.name}</h3>
          {item.note && <p className="mt-1 text-xs text-charcoal/60 sm:text-sm">{item.note}</p>}
        </div>
      </div>
    </motion.article>
  );
}

/** WebGL dish carousel: curved, draggable, tap a dish to open it full size. */
function DishCarousel() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '200px' });
  const items = useMemo(() => foodMenu.sections.flatMap((s) => s.items.map((it) => ({
    image: imageUrl(it.image, 960),
    text: `${it.name.length > 22 ? it.name.split(' / ')[0] : it.name} · ${formatPrice(it.price)}`,
    description: [it.name.length > 22 ? it.name : '', it.note, s.title].filter(Boolean).join(' · '),
  }))), []);
  if (typeof document !== 'undefined' && !supportsWebGL2()) return null;
  return (
    <section className="relative overflow-hidden bg-forest-950 py-20 text-white sm:py-24">
      <div className="container-x flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-gold">From our kitchen</p>
          <h2 className="mt-3 font-display text-4xl font-medium sm:text-5xl">A taste of Aruvi</h2>
        </div>
        <p className="flex items-center gap-2 text-sm text-white/60"><Hand className="h-4 w-4 text-gold-light" /> Drag to explore · tap a dish to open</p>
      </div>
      <div ref={ref} className="relative mt-6 h-[440px] sm:h-[600px]">
        {inView && (
          <CircularGallery items={items} bend={3} textColor="#ffffff" borderRadius={0.05} scrollEase={0.05}
            itemSize={1} itemAspect={0.78} gap={0.26} wave={1} fadeEdges={0.12} shadow={0.25} scrollSpeed={2}
            autoScroll={0} snap grayscale={false} showTitles openOnClick intro aria-label="Dishes from the Aruvi kitchen" />
        )}
      </div>
    </section>
  );
}

export default function MenuPage() {
  usePageMeta('Food Menu', 'In-house restaurant menu at Aruvi Cottages, Coonoor: South Indian breakfast, lunch and dinner — idly, dosa, poori, chapathi, gravies, fried rice and meals.', '/menu');
  const [diet, setDiet] = useState('all');
  const orderMsg = `Hello ${property.fullName}, I would like to order food.`;

  return (
    <>
      <PageHero title="Good Food, Brighter Stays" eyebrow="In-house restaurant" image={folderCover('Aruvi Dining', '15')} crumbs={[{ label: 'Food Menu' }]}
        intro="Home-style South Indian breakfast, lunch and dinner, cooked fresh in our kitchen." />

      {/* Note to guests + ordering */}
      <section className="section-y bg-ivory">
        <div className="container-x grid gap-10 lg:grid-cols-5">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease }}
            className="lg:col-span-3">
            <p className="eyebrow text-gold">Dear guests</p>
            <h2 className="mt-4 font-display text-4xl font-medium text-forest-950 sm:text-5xl">{foodMenu.title}</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-charcoal/70">{foodMenu.intro}</p>
            <p className="mt-3 text-charcoal/60">Your kind cooperation is greatly appreciated. Thank you!</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {foodMenu.sections.flatMap((s) => s.timings).map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-forest-900/10 bg-white p-4">
                  <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-charcoal/50"><Clock className="h-3.5 w-3.5 text-gold" /> {k}</p>
                  <p className="mt-1 font-medium text-forest-950">{v}</p>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.aside initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1, ease }}
            className="self-start rounded-[2rem] bg-forest-950 p-8 text-white lg:col-span-2">
            <UtensilsCrossed className="h-8 w-8 text-gold" strokeWidth={1.5} />
            <h3 className="mt-4 font-display text-3xl">Order food</h3>
            <p className="mt-2 flex items-center gap-2 text-white/70"><Timer className="h-4 w-4 text-gold" /> Preparation time: {foodMenu.prepTime}</p>
            <p className="mt-5 text-xs uppercase tracking-widest text-white/50">Food orders only</p>
            <p className="mt-1 font-display text-3xl text-gold-light">{foodContact.phone}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={telUrl(foodContact.phone)} className="btn-gold flex-1"><Phone className="h-4 w-4" /> Call</a>
              <a href={foodWhatsappUrl(orderMsg)} target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a>
            </div>
            <p className="mt-6 border-t border-white/10 pt-5 text-sm text-white/55">Room bookings and enquiries: {contact.phone}</p>
          </motion.aside>
        </div>
      </section>

      <DishCarousel />

      {/* Menu sections */}
      <section className="bg-forest-50/60 pb-24">
        <div className="sticky top-16 z-20 border-b border-forest-900/5 bg-forest-50/90 py-4 backdrop-blur sm:top-20">
          <div className="container-x no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap" data-lenis-prevent>
            {foodMenu.sections.map((s) => (
              <a key={s.id} href={`#menu-${s.id}`} className="shrink-0 rounded-full bg-forest-900 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-700">{s.title}</a>
            ))}
            <span className="mx-1 hidden h-6 w-px bg-forest-900/15 sm:block" />
            {FILTERS.map((f) => (
              <button key={f.id} onClick={() => setDiet(f.id)} aria-pressed={diet === f.id}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition ${diet === f.id ? 'border-forest-800 bg-white text-forest-950 shadow-sm' : 'border-transparent text-charcoal/60 hover:text-forest-950'}`}>
                {f.id !== 'all' && <DietMark diet={f.id} />} {f.label}
              </button>
            ))}
          </div>
        </div>

        {foodMenu.sections.map((s) => {
          const items = s.items.filter((it) => diet === 'all' || it.diet === diet);
          return (
            <div key={s.id} id={`menu-${s.id}`} className="container-x scroll-mt-40 pt-16">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow text-gold">{s.timings.map(([k, v]) => `${k} ${v}`).join(' · ')}</p>
                  <h2 className="mt-3 font-display text-4xl font-medium text-forest-950 sm:text-5xl">{s.title}</h2>
                </div>
                <p className="text-sm text-charcoal/55">{items.length} {items.length === 1 ? 'item' : 'items'}</p>
              </div>
              {items.length ? (
                <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((it, i) => <Dish key={it.name} item={it} index={i} />)}
                </div>
              ) : (
                <p className="mt-8 rounded-2xl bg-white p-6 text-charcoal/60">No {DIETS[diet]?.label.toLowerCase()} items in this section.</p>
              )}
            </div>
          );
        })}

        <div className="container-x mt-16">
          <p className="text-sm text-charcoal/55">Prices in Indian Rupees. Photos are for illustration and may differ from the dishes served.</p>
          <details className="mt-3 text-xs text-charcoal/45">
            <summary className="cursor-pointer hover:text-charcoal/70">Photo credits (Wikimedia Commons)</summary>
            <ul className="mt-3 columns-1 gap-6 sm:columns-2 lg:columns-3">
              {foodMenu.sections.flatMap((s) => s.items).map((it) => {
                const c = menuCredits[it.image];
                return c ? (
                  <li key={it.name} className="mb-1 break-inside-avoid">
                    {it.name}: <a href={c.source} target="_blank" rel="noopener noreferrer" className="underline">{c.author}</a>, {c.license}
                  </li>
                ) : null;
              })}
            </ul>
          </details>
        </div>
      </section>
    </>
  );
}
