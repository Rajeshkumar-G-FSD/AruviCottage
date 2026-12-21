import ScrollSequence from '../components/ScrollSequence.jsx';
import Hero from '../components/Hero.jsx';
import About from '../components/About.jsx';
import RoomsSection from '../components/RoomsSection.jsx';
import Amenities from '../components/Amenities.jsx';
import Experiences from '../components/Experiences.jsx';
import Gallery from '../components/Gallery.jsx';
import Attractions from '../components/Attractions.jsx';
import BookingForm from '../components/BookingForm.jsx';
import Contact from '../components/Contact.jsx';
import usePageMeta from '../hooks/usePageMeta.js';

/** scroll fly-in · 01 hero · 02 about · 03 rooms · 04 amenities · 05 experiences · 06 gallery · 07 attractions · 08 booking · 09 contact */
export default function Home({ ready }) {
  usePageMeta(null, null, '/');
  return (
    <>
      <ScrollSequence />
      <Hero ready={ready} />
      <About number="02" />
      <RoomsSection number="03" limit={6} />
      <Amenities number="04" compact />
      <Experiences number="05" />
      <Gallery number="06" limit={9} />
      <Attractions number="07" />
      <BookingForm number="08" />
      <Contact number="09" />
    </>
  );
}
