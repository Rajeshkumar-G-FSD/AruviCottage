const BASE = import.meta.env.BASE_URL;

/**
 * Aruvi Cottages round logo (the property's own artwork, public/images/).
 * Small sizes use a 256px WebP; `badge` (large, e.g. the loader) uses the 512px PNG.
 * The wide version is public/images/aruvi-logo-wide.png (dark green on transparent,
 * for light backgrounds).
 */
export default function Logo({ size = 40, badge = false, className = '' }) {
  return (
    <img
      src={`${BASE}images/${badge || size > 128 ? 'aruvi-logo-round-512.png' : 'aruvi-logo-round-256.webp'}`}
      width={size} height={size} alt="" aria-hidden="true" draggable="false"
      className={`shrink-0 rounded-full ${className}`}
    />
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
