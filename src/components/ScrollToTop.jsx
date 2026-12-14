import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';

const LABEL = 'Scroll to top';

/**
 * Fixed on the left edge: vertical "SCROLL TO TOP" text with a line that
 * fills as you scroll down the page. Appears once you've scrolled past the hero.
 * mix-blend-difference keeps it readable over light and dark sections.
 */
export default function ScrollToTop() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toTop = () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={toTop}
          aria-label="Scroll to top"
          className="group fixed bottom-10 left-3 z-40 hidden flex-col items-center gap-5 p-2 text-white mix-blend-difference lg:left-5 lg:flex xl:left-8"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* vertical text, read bottom → top; letters drop in one by one */}
          <span className="flex rotate-180 text-[13px] font-medium tracking-[0.32em] uppercase [writing-mode:vertical-rl]" aria-hidden="true">
            {[...LABEL].map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + (LABEL.length - i) * 0.03, duration: 0.4 }}
              >
                {ch === ' ' ? ' ' : ch}
              </motion.span>
            ))}
          </span>

          {/* progress line */}
          <span className="relative block h-24 w-px overflow-hidden bg-white/30">
            <motion.span className="absolute inset-0 origin-top bg-white" style={{ scaleY: progress }} />
            {/* a small light travelling up the line on hover */}
            <span className="absolute inset-x-0 bottom-0 h-6 translate-y-full bg-gradient-to-t from-transparent via-white to-transparent opacity-0 transition-all duration-700 group-hover:-translate-y-24 group-hover:opacity-100" />
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
