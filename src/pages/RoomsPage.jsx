import PageHero from '../components/PageHero.jsx';
import RoomsSection from '../components/RoomsSection.jsx';
import BookingForm from '../components/BookingForm.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function RoomsPage() {
  usePageMeta('Our Rooms – Valley View, Family & Deluxe Rooms', 'Explore 12 rooms at Aruvi Cottages, Coonoor: family rooms, deluxe rooms and valley view rooms across A Block and B Block, some with kitchenettes.', '/rooms');
  return (
    <>
      <PageHero title="Rooms with a View" eyebrow="A Block & B Block" image={folderCover('BBlock/valley View B4', '30')} crumbs={[{ label: 'Our Rooms' }]}
        intro="Family rooms, deluxe rooms and valley view rooms — twelve in all." />
      <RoomsSection useUrl />
      <BookingForm />
    </>
  );
}
