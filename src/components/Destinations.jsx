import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import DestinationCard from './DestinationCard.jsx';
import DestinationModal from './DestinationModal.jsx';
import SectionHeading from './SectionHeading.jsx';

// Aligns the first card with the page container (max-w-7xl) on wide screens
const EDGE = 'max(var(--edge), calc((100vw - 80rem) / 2 + var(--edge)))';

/** A horizontally scrolling destination carousel (used for Coonoor and Ooty). */
export default function Destinations({ id, number, eyebrow, title, intro, items, region, dark = false }) {
  const [selected, setSelected] = useState(null);
  const track = useRef(null);
  const scroll = (dir) => track.current?.scrollBy({ left: dir * (track.current.clientWidth * 0.8), behavior: 'smooth' });

  return (
    <section id={id} className={`section-y overflow-hidden ${dark ? 'bg-charcoal text-white' : 'bg-ivory'}`}>
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading number={number} eyebrow={eyebrow} title={title} intro={intro} light={dark} />
          <div className="mb-12 hidden gap-2 sm:mb-16 md:flex">
            {[-1, 1].map((d) => (
              <button key={d} onClick={() => scroll(d)} aria-label={d < 0 ? 'Previous destinations' : 'Next destinations'}
                className={`rounded-full border p-3 transition ${dark ? 'border-white/20 hover:bg-white hover:text-forest-950' : 'border-forest-900/15 hover:bg-forest-900 hover:text-white'}`}>
                {d < 0 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden scroll-smooth pb-4 [--edge:1.25rem] sm:[--edge:2rem] lg:[--edge:3rem]"
        style={{ paddingInline: EDGE, scrollPaddingInline: EDGE }}
      >
        {items.map((dest, index) => (
          <DestinationCard key={dest.id} dest={dest} index={index} region={region} dark={dark} onDetails={setSelected} />
        ))}
      </div>


      <DestinationModal dest={selected} region={region} onClose={() => setSelected(null)} />
    </section>
  );
}
