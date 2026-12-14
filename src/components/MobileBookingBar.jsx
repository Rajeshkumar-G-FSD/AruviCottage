import { Phone } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { defaultEnquiry, telUrl, whatsappUrl } from '../data/helpers.js';

/** Sticky bottom bar on phones: Call Now + WhatsApp Enquiry. */
export default function MobileBookingBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-forest-900/10 bg-white/95 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur sm:hidden">
      <a href={telUrl()} className="btn-primary py-3"><Phone className="h-4 w-4" /> Call Now</a>
      <a href={whatsappUrl(defaultEnquiry())} target="_blank" rel="noopener noreferrer" className="btn-whatsapp py-3"><WhatsAppIcon className="h-4 w-4" /> WhatsApp Enquiry</a>
    </div>
  );
}
