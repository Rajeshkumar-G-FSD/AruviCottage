import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;
/** Smooth-scroll to an element id or the top (falls back to native scrolling). */
export function scrollToTarget(target, offset = -80) {
  const el = typeof target === 'string' ? document.getElementById(target.replace(/^#/, '')) : target;
  if (lenis) lenis.scrollTo(el ?? 0, { offset: el ? offset : 0 });
  else if (el) el.scrollIntoView({ behavior: 'smooth' });
  else window.scrollTo({ top: 0 });
}

/**
 * Lenis smooth scrolling, synced with GSAP ScrollTrigger. Disabled for
 * reduced-motion users and on touch devices (native scrolling is smoother there).
 * Also handles scroll position on route changes (top, or the #hash target).
 */
export default function SmoothScroll({ children }) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (reduce || touch) return undefined;
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis?.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    // wait for the page transition / lazy page to mount
    const t = setTimeout(() => {
      if (hash) scrollToTarget(hash);
      else if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
      ScrollTrigger.refresh();
    }, hash ? 450 : 0);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  return children;
}
