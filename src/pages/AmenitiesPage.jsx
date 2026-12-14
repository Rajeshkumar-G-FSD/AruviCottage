import PageHero from '../components/PageHero.jsx';
import Amenities from '../components/Amenities.jsx';
import Gallery from '../components/Gallery.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function AmenitiesPage() {
  usePageMeta('Facilities & Amenities', 'Wi-Fi, dining hall, sun deck, full power backup, kitchenettes, parking, bonfire pit, 24-hour help desk, CCTV and more at Aruvi Cottages, Coonoor.', '/amenities');
  return (
    <>
      <PageHero title="Comforts of Home" eyebrow="Facilities & amenities" image={folderCover('parking view', '14')} crumbs={[{ label: 'Facilities & Amenities' }]}
        intro="Services, safety and spaces to relax — everything for an easy stay." />
      <Amenities />
      <Gallery limit={6} />
    </>
  );
}
