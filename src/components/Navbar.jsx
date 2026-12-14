import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Phone, X } from 'lucide-react';
import useScrolled from '../hooks/useScrolled.js';
import useLockBody from '../hooks/useLockBody.js';
import { contact } from '../data/siteConfig.js';
import { defaultEnquiry, telUrl, whatsappUrl } from '../data/helpers.js';
import { Wordmark } from './Logo.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import Magnetic from './Magnetic.jsx';

export const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/rooms', label: 'Our Rooms' },
  { to: '/amenities', label: 'Facilities & Amenities', short: 'Amenities' },
  { to: '/experiences', label: 'Experiences' },
  { to: '/menu', label: 'Food Menu', short: 'Menu' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/attractions', label: 'Nearby Attractions', short: 'Attractions' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const scrolled = useScrolled(60);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useLockBody(open);
  const solid = scrolled || pathname.startsWith('/rooms/');

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-cinematic ${
          // always an opaque bar, so the menu stays readable over any photo
          solid ? 'bg-forest-950 py-3 shadow-lg shadow-black/20' : 'bg-forest-950 py-4 shadow-lg shadow-black/20 lg:py-5'
        }`}
      >
        <nav className="mx-auto flex w-full max-w-[96rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12" aria-label="Main">
          <Link to="/" className="text-white transition-opacity hover:opacity-90" aria-label="Aruvi Cottage home">
            <Wordmark size={solid ? 36 : 42} />
          </Link>

          <ul className="hidden items-center xl:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === '/'}
                  className={({ isActive }) => `relative block whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium 2xl:px-3 2xl:text-[14px] tracking-wide transition-colors ${isActive ? 'text-white' : 'text-white/75 hover:text-white'}`}>
                  {({ isActive }) => (
                    <>
                      {item.short ? (<><span className="2xl:hidden">{item.short}</span><span className="hidden 2xl:inline">{item.label}</span></>) : item.label}
                      {isActive && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-px bg-gold" />}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3">
            <a href={whatsappUrl(defaultEnquiry())} target="_blank" rel="noopener noreferrer"
              className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 py-1.5 pr-4 pl-1.5 text-sm font-medium text-white transition hover:border-white/60 hover:bg-white/10 min-[1920px]:flex"
              aria-label={`WhatsApp ${contact.phone}`}>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white"><WhatsAppIcon className="h-4.5 w-4.5" /></span>
              {contact.phone}
            </a>
            <a href={whatsappUrl(defaultEnquiry())} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${contact.phone}`}
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white transition hover:scale-105 md:flex min-[1920px]:!hidden">
              <WhatsAppIcon className="h-5 w-5" />
            </a>
            <a href={telUrl()} className="rounded-full p-2 text-white transition hover:bg-white/10 md:hidden" aria-label="Call Aruvi Cottages">
              <Phone className="h-5 w-5" />
            </a>
            <div className="hidden sm:block">
              <Magnetic>
                <Link to="/contact#booking" className="btn-gold whitespace-nowrap px-5 py-2.5">Book Your Stay</Link>
              </Magnetic>
            </div>
            <button onClick={() => setOpen(true)} className="rounded-full p-2 text-white transition hover:bg-white/10 xl:hidden"
              aria-label="Open menu" aria-expanded={open}>
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-forest-950 text-white xl:hidden"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <div className="flex items-center justify-between px-5 py-5 sm:px-8">
              <Wordmark size={36} small />
              <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-white/10" aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
            <motion.ul className="mt-4 flex flex-1 flex-col overflow-y-auto px-5 sm:px-8"
              initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.25 } } }}>
              {[...NAV_ITEMS, { to: '/contact#booking', label: 'Book Your Stay' }].map((item) => (
                <motion.li key={item.to} variants={{ hidden: { opacity: 0, x: 40 }, show: { opacity: 1, x: 0 } }}>
                  <NavLink to={item.to} end onClick={() => setOpen(false)}
                    className={({ isActive }) => `block border-b border-white/10 py-3.5 font-display text-3xl transition ${isActive ? 'text-gold-light' : 'text-white/70 hover:text-white'}`}>
                    {item.label}
                  </NavLink>
                </motion.li>
              ))}
            </motion.ul>
            <div className="flex flex-wrap gap-3 px-5 py-6 sm:px-8">
              <a href={telUrl()} className="btn border border-white/20 text-white"><Phone className="h-4 w-4" /> {contact.phone}</a>
              <a href={whatsappUrl(defaultEnquiry())} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
