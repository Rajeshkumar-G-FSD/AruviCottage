import PageHero from '../components/PageHero.jsx';
import About from '../components/About.jsx';
import Experiences from '../components/Experiences.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function AboutPage() {
  usePageMeta('About Us', 'Aruvi Cottages is a peaceful mountain retreat in Coonoor with two blocks, 12 rooms, valley views, family rooms, dining and campfire nights.', '/about');
  return (
    <>
      <PageHero title="Our Story in the Hills" eyebrow="About Aruvi Cottages" image={folderCover('Aruvi FrontView', '16')} crumbs={[{ label: 'About Us' }]}
        intro="A quiet hillside home in Coonoor for families, couples and groups." />
      <About full />
      <Experiences />
    </>
  );
}
