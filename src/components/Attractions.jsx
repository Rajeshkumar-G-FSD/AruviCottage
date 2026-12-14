import Destinations from './Destinations.jsx';
import { coonoorDestinations, ootyDestinations } from '../data/siteConfig.js';

/** Explore Coonoor & Ooty: two swipeable destination carousels with Google Maps directions. */
export default function Attractions({ number }) {
  return (
    <div id="attractions">
      <Destinations id="explore-coonoor" number={number} eyebrow="Explore Coonoor" title="Coonoor’s most loved places"
        intro="Viewpoints, gardens, waterfalls and the heritage mountain railway — a perfect first day in the hills."
        items={coonoorDestinations} region="Coonoor, Tamil Nadu" />
      <Destinations id="explore-ooty" dark eyebrow="Explore Ooty" title="Day trips to the Queen of Hill Stations"
        intro="Lakes, gardens, peaks and pine forests across Ooty and the wider Nilgiris."
        items={ootyDestinations} region="Ooty, Tamil Nadu" />
    </div>
  );
}
