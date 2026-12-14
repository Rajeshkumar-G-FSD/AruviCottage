import PageHero from '../components/PageHero.jsx';
import Experiences from '../components/Experiences.jsx';
import BookingForm from '../components/BookingForm.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function ExperiencesPage() {
  usePageMeta('Experiences – Campfire Nights & Mountain Mornings', 'Campfire nights, mountain mornings, balcony views, dining, nature walks and family gatherings at Aruvi Cottages in Coonoor.', '/experiences');
  return (
    <>
      <PageHero title="Moments to Remember" eyebrow="Campfire & experiences" image={folderCover('Campfire', '36')} crumbs={[{ label: 'Experiences' }]}
        intro="Fire-lit evenings, misty mornings and long dinners with a view." />
      <Experiences full />
      <BookingForm />
    </>
  );
}
