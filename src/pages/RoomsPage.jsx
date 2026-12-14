import PageHero from '../components/PageHero.jsx';
import RoomsSection from '../components/RoomsSection.jsx';
import BookingForm from '../components/BookingForm.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function RoomsPage() {
  usePageMeta('Our Rooms – Deluxe & Valley View Rooms', 'Explore 12 bedrooms at Aruvi Cottages, Coonoor: deluxe rooms for 2 or 3 sharing and valley view rooms for 2, 3 or 4 sharing.', '/rooms');
  return (
    <>
      <PageHero title="Rooms with a View" eyebrow="Deluxe & valley view rooms" image={folderCover('BBlock/valley View B4', '30')} crumbs={[{ label: 'Our Rooms' }]}
        intro="Deluxe rooms and valley view rooms — twelve bedrooms in all." />
      <RoomsSection useUrl />
      <BookingForm />
    </>
  );
}
