import PageHero from '../components/PageHero.jsx';
import Amenities from '../components/Amenities.jsx';
import Gallery from '../components/Gallery.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function AmenitiesPage() {
  usePageMeta('Facilities & Amenities', 'Wi-Fi, dining under the skies, sun deck, tea garden views, parking, bonfire pit, homemade food, CCTV and more at Aruvi Cottages, Coonoor.', '/amenities');
  return (
    <>
      <PageHero title="Comforts of Home" eyebrow="Facilities & amenities" image={folderCover('parking view', '14')} crumbs={[{ label: 'Facilities & Amenities' }]}
        intro="Services, safety and spaces to relax — everything for an easy stay." />
      <Amenities />
      <Gallery limit={6} />
    </>
  );
}
