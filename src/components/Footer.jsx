import { Link } from 'react-router-dom';
import { ArrowUpRight, LockKeyhole, Users, MapPin, Navigation, Phone } from 'lucide-react';
import { NAV_ITEMS } from './Navbar.jsx';
import { Wordmark } from './Logo.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { contact, coonoorDestinations, ootyDestinations, property } from '../data/siteConfig.js';
import { useVisitorCount } from '../lib/visitors.js';
import { cottageDirectionsUrl, defaultEnquiry, fullAddress, telUrl, whatsappUrl } from '../data/helpers.js';

export default function Footer() {
  const visitors = useVisitorCount();
  return (
    <footer className="bg-forest-950 pt-20 pb-28 text-white/70 sm:pb-10">
      <div className="container-x">
        <p className="max-w-3xl font-script text-4xl leading-tight text-white sm:text-5xl">Aruvi Cottages – Where Nature Meets Comfort.</p>
        <div className="mt-14 grid gap-12 border-t border-white/10 pt-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="text-white"><Wordmark size={40} /></span>
            <p className="mt-5 max-w-xs text-sm leading-relaxed">A peaceful mountain retreat in Coonoor with 12 rooms, valley views, dining and campfire evenings.</p>
          </div>
          <nav aria-label="Footer">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white">Explore</p>
            <ul className="mt-5 grid grid-cols-2 gap-2 text-sm">
              {NAV_ITEMS.map((n) => <li key={n.to}><Link to={n.to} className="transition hover:text-white">{n.label}</Link></li>)}
              <li><Link to="/contact#booking" className="transition hover:text-white">Book Your Stay</Link></li>
            </ul>
          </nav>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white">Contact</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex gap-3 leading-relaxed"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" /> {property.fullName}, {fullAddress()}</li>
              <li><a href={telUrl()} className="flex gap-3 hover:text-white"><Phone className="h-4 w-4 text-gold-light" /> {contact.phone}</a></li>
              <li><a href={whatsappUrl(defaultEnquiry())} target="_blank" rel="noopener noreferrer" className="flex gap-3 hover:text-white"><WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> WhatsApp us</a></li>
              <li><a href={cottageDirectionsUrl()} target="_blank" rel="noopener noreferrer" className="flex gap-3 hover:text-white"><Navigation className="h-4 w-4 text-gold-light" /> Google Maps directions</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white">Property policies</p>
            <ul className="mt-5 space-y-2 text-sm">
              <li>Check-in: {property.checkIn}</li>
              <li>Check-out: {property.checkOut}</li>
              <li>Pets not allowed</li>
              <li>Enquiries are confirmed on WhatsApp</li>
            </ul>
          </div>
        </div>
        <details className="group mt-14 border-t border-white/10 pt-6 text-xs">
          <summary className="cursor-pointer list-none text-white/60 transition hover:text-white">
            Attraction photo credits <span className="inline-block transition group-open:rotate-180">▾</span>
          </summary>
          <ul className="mt-4 grid gap-x-8 gap-y-1.5 text-white/50 sm:grid-cols-2 lg:grid-cols-3">
            {[...coonoorDestinations, ...ootyDestinations].filter((d) => d.credit).map((d) => (
              <li key={d.id}>{d.name}: <a href={d.credit.source} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted hover:text-white">{d.credit.author}</a> ({d.credit.license})</li>
            ))}
          </ul>
          <p className="mt-3 text-white/40">Attraction photos from Wikimedia Commons, used under their Creative Commons / public-domain licences.</p>
        </details>
        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-8 text-xs sm:flex-row sm:items-center">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <p>© {new Date().getFullYear()} {property.fullName}, Coonoor · The Nilgiris. All rights reserved.</p>
          <Link to="/admin" rel="nofollow" title="Admin login"
            className="group inline-flex w-fit items-center gap-2 rounded-full bg-white/5 px-3.5 py-1.5 font-semibold text-white/80 ring-1 ring-gold-light/40 transition hover:bg-gold-light hover:text-forest-950">
            <LockKeyhole className="h-3.5 w-3.5 text-gold-light transition group-hover:text-forest-950" />
            Admin login
          </Link>
          {visitors !== null && (
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-white/5 px-3.5 py-1.5 ring-1 ring-white/10" aria-live="polite">
              <Users className="h-3.5 w-3.5 text-gold-light" aria-hidden />
              <span className="font-semibold tabular-nums text-white/90">{visitors.toLocaleString('en-IN')}</span>
              visitors
            </p>
          )}
          </div>
          <p className="flex items-center gap-1.5">
            Developed by
            <a href="https://www.datazync.com/" target="_blank" rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-1 font-semibold text-gold-light transition-colors duration-300 hover:text-white"
              aria-label="Developed by DataZync (opens datazync.com)">
              <span className="relative">
                DataZync
                <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-gold-light transition-transform duration-500 ease-cinematic group-hover:scale-x-100" />
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
