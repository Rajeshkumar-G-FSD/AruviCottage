import PageHero from '../components/PageHero.jsx';
import BookingForm from '../components/BookingForm.jsx';
import Contact from '../components/Contact.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function ContactPage() {
  usePageMeta('Contact & Booking Enquiry', 'Contact Aruvi Cottages, Coonoor on +91 98848 30423 or send a WhatsApp booking enquiry. 578/1, Kannimariamman Kovil Street, Coonoor 643101.', '/contact');
  return (
    <>
      <PageHero title="Plan Your Stay" eyebrow="Contact & booking" image={folderCover('Aruvi Valley View', '64')} crumbs={[{ label: 'Contact' }]}
        intro="Send an enquiry on WhatsApp, call us, or find us on the map." />
      <BookingForm />
      <Contact />
    </>
  );
}
