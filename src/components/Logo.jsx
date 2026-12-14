/**
 * Aruvi Cottage mark: a shield with mountains and a falling stream
 * ("Aruvi" means waterfall in Tamil). Inherits the text colour.
 */
export default function Logo({ size = 40, className = '' }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M8 6h32a2 2 0 0 1 2 2v16c0 10.5-7.6 17.4-17.3 21.6a1.8 1.8 0 0 1-1.4 0C13.6 41.4 6 34.5 6 24V8a2 2 0 0 1 2-2Z" fill="currentColor" />
      <path d="M11 31 20 18l5 7 4-5 8 11" fill="none" stroke="#0f2a1d" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M25 25c-.8 4 1.4 6.2.4 10.5M28.5 27c-.6 3.2 1.1 5-.1 8.5" fill="none" stroke="#b8975a" strokeWidth="2" strokeLinecap="round" />
      <circle cx="33" cy="13.5" r="2.6" fill="#b8975a" />
    </svg>
  );
}

/** Logo + "Aruvi Cottage" word mark, as in the design's top-left corner. */
export function Wordmark({ size = 40, small = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <Logo size={size} />
      <span className="flex flex-col leading-none">
        <span className={`whitespace-nowrap font-display font-semibold tracking-wide ${small ? 'text-2xl' : 'text-[1.5rem] sm:text-[1.8rem]'}`}>Aruvi Cottage</span>
        <span className="mt-1 whitespace-nowrap text-[8px] font-semibold uppercase tracking-[0.36em] opacity-60 sm:text-[9px] sm:tracking-[0.42em]">Coonoor · Nilgiris</span>
      </span>
    </span>
  );
}
