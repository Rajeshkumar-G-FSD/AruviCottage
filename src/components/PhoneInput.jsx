import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { countries } from '../data/siteConfig.js';
import { cleanPhone } from '../data/helpers.js';

/**
 * Country flag + dial code picker joined to a digits-only number field.
 * The number is typed without the country code and stops at the country's
 * length (10 digits for India).
 */
const PhoneInput = forwardRef(function PhoneInput(
  { id, country, onCountry, value, onChange, invalid, compact = false, className = '', ...rest }, ref,
) {
  const ring = invalid ? '!border-red-400 focus-within:!ring-red-400/15' : '';
  return (
    <div className={`flex items-stretch gap-2 ${className}`}>
      <label className="relative flex shrink-0 items-center">
        <span className="sr-only">Country code</span>
        <select
          value={country.code}
          onChange={(e) => {
            const c = countries.find((x) => x.code === e.target.value);
            onCountry(c);
            onChange(cleanPhone(value, c));
          }}
          className={`field !w-auto cursor-pointer appearance-none !pr-8 ${compact ? '!rounded-full !py-2.5 !pl-3' : '!pl-3'} ${ring}`}
          aria-label="Country code"
        >
          {countries.map((c) => (
            <option key={c.code} value={c.code} title={c.name}>{c.flag} {c.dial}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 text-charcoal/50" />
      </label>
      <input
        ref={ref}
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={country.digits}
        value={value}
        onChange={(e) => onChange(cleanPhone(e.target.value, country))}
        placeholder={`${country.digits}-digit mobile number`}
        aria-invalid={invalid || undefined}
        className={`field min-w-0 flex-1 ${compact ? '!rounded-full !py-2.5' : ''} ${ring}`}
        {...rest}
      />
    </div>
  );
});

export default PhoneInput;
