import { Fold, Heading, Subtitle } from './AnimatedText.jsx';

/** Section title block. `number` adds the editorial "01 —" index used on the home page. */
export default function SectionHeading({ number, eyebrow, title, intro, align = 'left', light = false, className = '' }) {
  const center = align === 'center';
  return (
    <div className={`mb-12 max-w-2xl sm:mb-16 ${center ? 'mx-auto text-center' : ''} ${className}`}>
      {eyebrow && (
        <p className={`eyebrow flex items-center gap-3 ${center ? 'justify-center' : ''} ${light ? 'text-gold-light' : 'text-gold'}`}>
          {number && <span className="font-display text-base tracking-normal">{number}</span>}
          {number && <span className={`h-px w-8 ${light ? 'bg-gold-light/60' : 'bg-gold/60'}`} />}
          <Fold text={eyebrow} />
        </p>
      )}
      <Heading
        text={title}
        align={align}
        className={`mt-4 font-display text-4xl leading-[1.05] font-medium sm:text-5xl lg:text-6xl ${light ? 'text-white' : 'text-forest-950'}`}
      />
      {intro && (
        <Subtitle text={intro} align={align}
          className={`mt-5 text-base leading-relaxed sm:text-lg ${light ? 'text-white/70' : 'text-charcoal/65'}`} />
      )}
    </div>
  );
}
