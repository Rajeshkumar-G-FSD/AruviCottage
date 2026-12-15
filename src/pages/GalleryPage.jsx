import PageHero from '../components/PageHero.jsx';
import Gallery from '../components/Gallery.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function GalleryPage() {
  usePageMeta('Photo Gallery', 'Real photos of Aruvi Cottages, Coonoor: deluxe and valley view rooms, front view, balcony views, dining, night views and campfire.', '/gallery');
  return (
    <>
      <PageHero title="Through the Lens" eyebrow="Photo gallery" image={folderCover('Aruvi Aerial View', '59')} crumbs={[{ label: 'Gallery' }]}
        intro="Rooms, views and evenings at Aruvi — tap any photo to view it full screen." />
      <Gallery useUrl />
    </>
  );
}
