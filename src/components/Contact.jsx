import { Clock, MapPin, Navigation, Phone } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';
import { contact, property } from '../data/siteConfig.js';
import { cottageDirectionsUrl, defaultEnquiry, fullAddress, mapEmbedUrl, telUrl, whatsappUrl } from '../data/helpers.js';

/** Address, phone, WhatsApp, map and check-in information. */
export default function Contact({ number }) {
  const cards = [
    { icon: MapPin, title: 'Address', body: <>{property.fullName}<br />{fullAddress()}</>, href: cottageDirectionsUrl(), cta: 'Get directions', external: true },
    { icon: Phone, title: 'Phone', body: contact.phone, href: telUrl(), cta: 'Call now' },
    { icon: WhatsAppIcon, title: 'WhatsApp', body: contact.phone, href: whatsappUrl(defaultEnquiry()), cta: 'Chat on WhatsApp', external: true, wa: true },
    { icon: Clock, title: 'Check-in / Check-out', body: <>Check-in {property.checkIn}<br />Check-out {property.checkOut}</> },
  ];
  return (
    <section id="contact" className="section-y bg-ivory">
      <div className="container-x">
        <SectionHeading number={number} eyebrow="Location & contact" title="Find your way to Aruvi"
          intro="We’re in Coonoor, in the Nilgiris of Tamil Nadu. Call or WhatsApp us any time." />
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
            {cards.map(({ icon: Icon, title, body, href, cta, external, wa }, i) => (
              <Reveal key={title} delay={i * 0.06} className="rounded-[1.5rem] border border-forest-900/10 bg-white p-6">
                <div className="flex gap-4">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${wa ? 'bg-[#25D366] text-white' : 'bg-forest-50 text-forest-700'}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-charcoal/50">{title}</p>
                    <p className="mt-1.5 leading-relaxed text-forest-950">{body}</p>
                    {href && (
                      <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900">
                        {title === 'Address' && <Navigation className="h-4 w-4" />}{cta} →
                      </a>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="min-h-[420px] overflow-hidden rounded-[2rem] shadow-xl ring-1 ring-forest-900/10 lg:col-span-3">
            <iframe title="Aruvi Cottages on Google Maps" src={mapEmbedUrl()} className="h-full min-h-[420px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
