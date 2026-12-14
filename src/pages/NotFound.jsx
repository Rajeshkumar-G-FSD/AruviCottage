import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { folderCover } from '../data/helpers.js';

export default function NotFound() {
  usePageMeta('Page not found');
  return (
    <PageHero title="Lost in the Mist" eyebrow="404" image={folderCover('Aruvi Sideview', '21')} crumbs={[{ label: 'Not found' }]} circles={false}
      intro="We couldn’t find that page.">
      <Link to="/" className="btn-gold mt-8">Back to home</Link>
    </PageHero>
  );
}
