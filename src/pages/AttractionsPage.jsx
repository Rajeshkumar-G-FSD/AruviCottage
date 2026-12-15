import PageHero from '../components/PageHero.jsx';
import Attractions from '../components/Attractions.jsx';
import Contact from '../components/Contact.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function AttractionsPage() {
  usePageMeta('Nearby Attractions in Coonoor & Ooty', "Explore Sim's Park, Dolphin's Nose, Lamb's Rock, Catherine Falls, Ooty Lake, Doddabetta Peak and more from Aruvi Cottages, Coonoor.", '/attractions');
  return (
    <>
      <PageHero title="Explore the Nilgiris" eyebrow="Coonoor & Ooty" image={folderCover('Aruvi Aerial View', '59')} crumbs={[{ label: 'Nearby Attractions' }]}
        intro="Viewpoints, waterfalls, gardens and lakes — with directions from the cottage." />
      <Attractions />
      <Contact />
    </>
  );
}
