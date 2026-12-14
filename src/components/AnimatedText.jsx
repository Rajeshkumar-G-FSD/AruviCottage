import { useEffect, useRef, useState } from 'react';
import SplitText from './SplitText.jsx';
import BlurText from './BlurText.jsx';
import FoldText from './FoldText.jsx';

/**
 * Replay on every visit: SplitText / BlurText / FoldText only animate once, so we
 * watch a wrapper and, after the text has fully left the screen, remount it (new key)
 * the moment it comes back. Works scrolling down *and* back up.
 */
function useReplay() {
  const ref = useRef(null);
  const [key, setKey] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    let left = false;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) left = true;
      else if (left) {
        left = false;
        setKey((k) => k + 1);
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, key];
}

/** Section headings — GSAP SplitText "rise" per character, lift on hover. */
export function Heading({ text, as = 'h2', align = 'left', className = '', delay }) {
  // Keep long headings snappy: total stagger stays under ~1.2s
  const stagger = delay ?? Math.max(18, Math.min(50, Math.round(1200 / Math.max(1, text.length))));
  const [ref, key] = useReplay();
  return (
    <div ref={ref} style={{ textAlign: align }}>
    <SplitText
      key={key}
      text={text}
      tag={as}
      className={className}
      delay={stagger}
      duration={1.25}
      ease="power3.out"
      splitType="chars"
      from={{ opacity: 0, y: 40 }}
      to={{ opacity: 1, y: 0 }}
      threshold={0.1}
      rootMargin="-100px"
      textAlign={align}
      staggerFrom="start"
      effect="rise"
      trigger="view"
      hoverEffect="lift"
    />
    </div>
  );
}

/** Subtitles / intro copy — word-by-word blur-in from the top. */
export function Subtitle({ text, align = 'left', className = '' }) {
  const words = text.trim().split(/\s+/).length;
  // 200ms per word for short lines, scaled down so paragraphs finish in ~2.4s
  const delay = Math.max(25, Math.min(200, Math.round(2400 / words)));
  const [ref, key] = useReplay();
  return (
    <div ref={ref}>
    <BlurText
      key={key}
      text={text}
      delay={delay}
      animateBy="words"
      direction="top"
      stepDuration={0.35}
      blur={10}
      distance={50}
      effect="blur"
      className={`${align === 'center' ? 'justify-center text-center' : ''} ${className}`}
    />
    </div>
  );
}

/**
 * Labels, card titles and other short text — FoldText "paper" fold from the top hinge.
 * Inherits the surrounding font size / weight / spacing so the design is unchanged.
 * trigger: 'scroll' (default, plays when it enters the viewport) or 'mount' (plays immediately,
 * use with a `key` to replay when content changes).
 */
export function Fold({ text, by = 'char', trigger = 'scroll', className = '', style }) {
  const [ref, key] = useReplay();
  if (text == null || text === '') return null;
  const str = String(text);
  // keep long strings from taking forever: total stagger stays under ~0.9s
  const pieces = by === 'word' ? str.split(/\s+/).length : str.length;
  const stagger = Math.min(0.045, 0.9 / Math.max(1, pieces));
  return (
    <span ref={ref}>
    <FoldText
      key={key}
      text={str}
      foldStyle="paper"
      splitBy={by}
      hinge="top"
      trigger={trigger}
      foldAngle={92}
      duration={0.65}
      stagger={stagger}
      staggerFrom="start"
      ease="power3.out"
      loopDelay={1.4}
      hoverRefold
      refoldRadius={140}
      refoldAngle={45}
      perspective={700}
      creaseShading={0.55}
      fontSize="inherit"
      fontWeight="inherit"
      className={className}
      style={{ lineHeight: 'inherit', letterSpacing: 'inherit', ...style }}
    />
    </span>
  );
}
