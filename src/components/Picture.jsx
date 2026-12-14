import { useCallback, useEffect, useRef, useState } from 'react';
import { imageMeta } from '../data/helpers.js';

const BASE = import.meta.env.BASE_URL;

/**
 * Shared observer for `reveal` images: wipes in when scrolled into view and
 * resets once fully off-screen, so it plays again scrolling down or back up.
 */
let observer;
const watch = (el) => {
  if (typeof IntersectionObserver === 'undefined') { el.dataset.inview = ''; return () => {}; }
  observer ??= new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.intersectionRatio >= 0.12) e.target.dataset.inview = '';
      else if (!e.isIntersecting) delete e.target.dataset.inview;
    }),
    { threshold: [0, 0.12] }
  );
  observer.observe(el);
  return () => observer.unobserve(el);
};

/**
 * Responsive <picture> with AVIF + WebP sources, lazy loading and a blurred
 * placeholder. `name` is the image file name (no extension).
 *
 * Lazy-load animation: every lazy image sharpens from its blurred placeholder
 * once it has loaded. With `reveal`, the image also unveils (wipe up) when it
 * is scrolled into view.
 */
export default function Picture({ name, alt = '', sizes = '100vw', priority = false, reveal = false, className = '', imgClassName = '', ...rest }) {
  const m = imageMeta(name);
  const [loaded, setLoaded] = useState(priority);
  const imgRef = useRef(null);

  // Cached images can finish before React attaches onLoad
  const ref = useCallback((el) => {
    imgRef.current = el;
    if (el?.complete && el.naturalWidth) setLoaded(true);
  }, []);

  useEffect(() => (reveal && imgRef.current ? watch(imgRef.current) : undefined), [reveal, name]);

  if (!m) return null;
  const set = (fmt) => m.widths.map((w) => `${BASE}images/optimized/${name}-${w}.${fmt} ${w}w`).join(', ');
  const fallbackW = m.widths[Math.min(1, m.widths.length - 1)];
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        ref={ref}
        src={`${BASE}images/optimized/${name}-${fallbackW}.webp`}
        alt={alt}
        width={m.width}
        height={m.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        data-lazy-img={priority ? undefined : ''}
        data-loaded={loaded ? '' : undefined}
        data-reveal={reveal ? '' : undefined}
        onLoad={() => setLoaded(true)}
        className={imgClassName}
        style={{ backgroundImage: `url(${m.lqip})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        {...rest}
      />
    </picture>
  );
}
