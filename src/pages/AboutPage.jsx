import PageHero from '../components/PageHero.jsx';
import About from '../components/About.jsx';
import Experiences from '../components/Experiences.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function AboutPage() {
  usePageMeta('About Us', 'Aruvi Cottages is a quiet hillside homestay on the Coonoor mountain slopes for couples, families and groups: 12 deluxe and valley view bedrooms, dining and campfire nights.', '/about');
  return (
    <>
      <PageHero title="Our Story in the Hills" eyebrow="About Aruvi Cottages" image={folderCover('Aruvi Mountain View', '57')} crumbs={[{ label: 'About Us' }]}
        intro="A quiet hillside homestay on the serene Coonoor mountain slopes, for couples, families and groups." />
      <About full />
      <Experiences />
    </>
  );
}
