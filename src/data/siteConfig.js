/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ARUVI COTTAGES — CENTRAL SITE CONFIGURATION
 * ─────────────────────────────────────────────────────────────────────────────
 *  Edit this one file to update property details, contact, rooms, amenities and
 *  attractions. Nothing here is guessed: values that are not confirmed by the
 *  property (sizes, beds, occupancy, distances) are left as `null` and
 *  are hidden on the website until they are filled in.
 *
 *  Photos: folders under public/images/original keep their real names
 *  (e.g. "ABlock/Delex Room A4"). Run `npm run images` after adding photos.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Property ─────────────────────────────────────────────────────────────── */
export const property = {
  name: 'Aruvi',
  fullName: 'Aruvi Cottages',
  brand: 'Aruvi Cottage',
  tagline: 'Where Nature Meets Comfort',
  locality: 'Coonoor',
  district: 'The Nilgiris',
  state: 'Tamil Nadu',
  country: 'India',
  postalCode: '643101',
  streetAddress: '578/1, Kannimariamman Kovil Street, Praveen Kudil Cottage Road',
  checkIn: '12:00 PM',
  checkOut: '11:00 AM',
  petsAllowed: false,
};

/* ── Contact ──────────────────────────────────────────────────────────────── */
export const contact = {
  phone: '+91 98848 30423',
  whatsapp: '919884830423',
  email: '',
};

/** Food orders use a separate number from accommodation enquiries. */
export const foodContact = {
  phone: '+91 93446 30423',
  whatsapp: '919344630423',
};

/* ── Location ─────────────────────────────────────────────────────────────── */
export const location = {
  /** Set verified GPS coordinates to pin the exact cottage on the map. */
  lat: null,
  lng: null,
  /** The cottage's own Google Maps listing (searching the street address pins a neighbouring property). */
  mapsQuery: 'Aruvi Cottages, Coonoor, Tamil Nadu 643101',
};

/* ── SEO ──────────────────────────────────────────────────────────────────── */
export const seo = {
  /** TODO: replace with the live domain (also update public/sitemap.xml & robots.txt) */
  siteUrl: 'https://aruvicottages.com',
  title: 'Aruvi Cottages Coonoor | Valley View & Family Cottages with Campfire',
  description:
    'Aruvi Cottages, Coonoor – a peaceful mountain retreat with 12 bedrooms – deluxe and valley view rooms for couples, families and groups, with dining and campfire nights in the Nilgiris.',
};

/* ── Photo folders (exact names on disk) ──────────────────────────────────── */
export const FOLDERS = {
  frontView: 'Aruvi FrontView',
  backView: 'Aruvi Back View',
  balconyView: 'Aruvi BalconyView',
  dining: 'Aruvi Dining',
  nightView: 'Aruvi Nightview',
  sideView: 'Aruvi Sideview',
  campfire: 'Campfire',
  parking: 'parking view',
  aBlock: 'ABlock',
  bBlock: 'BBlock',
};

/* ── Room categories ──────────────────────────────────────────────────────── */
/** Children below this age count as kids; from this age they count as adults. */
export const ADULT_AGE = 12;
/** Children older than this are charged (told to guests when they pick ages). */
export const FREE_CHILD_MAX_AGE = 8;

/**
 * Every room is a Deluxe Room or a Valley View Room, booked as 2, 3 or 4 sharing.
 * adults / kids = maximum occupancy of one room at that sharing (kids = below 12 years).
 * price: tariff in ₹ per room per night, without breakfast (confirmed by the property, Dec 2026);
 * null would show "On request".
 * was: the regular rate, shown crossed out above the price (omit it to show no crossed-out price).
 */
export const roomTypes = {
  deluxe: {
    id: 'deluxe', label: 'Deluxe Room', plural: 'Deluxe Rooms',
    sharing: [
      { guests: 2, adults: 2, kids: 2, price: 2500, was: 3000 },
      { guests: 3, adults: 3, kids: 2, price: 3000, was: 3500 },
    ],
  },
  valley: {
    id: 'valley', label: 'Valley View Room', plural: 'Valley View Rooms',
    sharing: [
      { guests: 2, adults: 2, kids: 2, price: 3000, was: 3500 },
      { guests: 3, adults: 3, kids: 2, price: 3500, was: 4000 },
      { guests: 4, adults: 4, kids: 2, price: 4000, was: 4500 },
    ],
  },
};

/** Every bookable option, e.g. { key: 'valley-3', label: 'Valley View Room – 3 sharing', adults: 3, kids: 2 }. */
export const stayOptions = Object.values(roomTypes).flatMap((t) => t.sharing.map((o) => ({
  ...o, key: `${t.id}-${o.guests}`, type: t.id, label: `${t.label} – ${o.guests} sharing`,
})));

/**
 * Rooms. `folder` is the photo folder (exact name on disk); `cover` is the
 * file name of the photo shown first. size / beds stay null until confirmed
 * by the property — they are hidden while null. `unit` only picks the photo
 * folder (ABlock / BBlock on disk) and is never shown to guests.
 */
const room = (id, unit, type, folder, cover, extra = {}) => ({
  id: id.toLowerCase(), number: id, unit, type, folder: `${unit === 'A' ? 'ABlock' : 'BBlock'}/${folder}`, cover,
  size: null, beds: null, ...extra,
});

export const rooms = [
  room('A1', 'A', 'deluxe', 'FamilyRoom A1', '6'),
  room('A2', 'A', 'deluxe', 'FamilyRoom A2', '8'),
  room('A3', 'A', 'valley', 'ValleyViewRoom A3', '10'),
  room('A4', 'A', 'deluxe', 'Delex Room A4', '2'),
  room('A5', 'A', 'deluxe', 'Delex Room A5', '3'),
  room('A6', 'A', 'valley', 'Valley View Room A6', '10'),
  room('B1', 'B', 'deluxe', 'Delex Room B1 Kitchen', '24'),
  room('B2', 'B', 'valley', 'ValleyViewRoom B2 kitchen', '35'),
  room('B3', 'B', 'deluxe', 'Delex Room B3', '26'),
  room('B4', 'B', 'valley', 'valley View B4', '30'),
  room('B5', 'B', 'deluxe', 'Delex Room B5', '28'),
  room('B6', 'B', 'valley', 'Valley View B6', '32'),
];

export const roomTitle = (r) => roomTypes[r.type].label;

export const roomFilters = [
  { id: 'all', label: 'All Rooms', test: () => true },
  { id: 'deluxe', label: 'Deluxe Rooms', test: (r) => r.type === 'deluxe' },
  { id: 'valley', label: 'Valley View Rooms', test: (r) => r.type === 'valley' },
];

/* ── Hero circles (right-hand wheel) ──────────────────────────────────────── */
export const heroSlides = [
  { id: 'teagarden', name: 'Tea Garden View', type: 'Aruvi Cottages above the tea estates', folder: 'Aruvi Mountain View', cover: '57', link: '/gallery?filter=mountain' },
  { id: 'window', name: 'Window View', type: 'Misty peaks from your room', folder: 'Aruvi Window View', cover: '58', link: '/rooms?filter=valley' },
  { id: 'misty', name: 'Misty Mornings', type: 'Clouds over the tea estates', folder: 'Aruvi Valley View', cover: '62', link: '/gallery?filter=valleyview' },
  { id: 'aerial', name: 'Aerial View', type: 'Coonoor hills from above', folder: 'Aruvi Aerial View', cover: '59', link: '/attractions' },
  { id: 'mountain', name: 'Mountain View', type: 'Aruvi Cottages amid the Nilgiris', folder: 'Aruvi Mountain View', cover: '37', link: '/gallery?filter=exterior' },
  { id: 'front', name: 'Front View', type: 'Aruvi Cottages, Coonoor', folder: 'Aruvi FrontView', cover: '16', link: '/about' },
  { id: 'deluxe', name: 'Deluxe Rooms', type: '2 & 3 sharing', folder: 'ABlock/Delex Room A4', cover: '2', link: '/rooms?filter=deluxe' },
  { id: 'valley', name: 'Valley View Rooms', type: '2, 3 & 4 sharing', folder: 'Valley View Windows', cover: '65', link: '/rooms?filter=valley' },
  { id: 'balcony', name: 'Balcony View', type: 'Misty Nilgiri mountains', folder: 'Aruvi BalconyView', cover: '13', link: '/gallery?filter=balcony' },
  { id: 'dining', name: 'Dining', type: 'Meals with a valley view', folder: 'Aruvi Dining', cover: '15', link: '/gallery?filter=dining' },
  { id: 'night', name: 'Night View', type: 'Cottages under the stars', folder: 'Aruvi Nightview', cover: '11', link: '/gallery?filter=night' },
  { id: 'campfire', name: 'Campfire', type: 'Bonfire nights on the deck', folder: 'Campfire', cover: '36', link: '/experiences' },
  { id: 'back', name: 'Back View', type: 'On the green hillside', folder: 'Aruvi Back View', cover: '12', link: '/gallery?filter=exterior' },
  { id: 'side', name: 'Side View', type: 'Among the trees', folder: 'Aruvi Sideview', cover: '21', link: '/gallery?filter=exterior' },
  { id: 'parking', name: 'Parking View', type: 'Park facing the mountains', folder: 'parking view', cover: '14', link: '/amenities' },
];

/* ── Facilities & amenities ───────────────────────────────────────────────── */
export const amenityGroups = [
  { id: 'facilities', title: 'Facilities', icon: 'Building2', items: [
    ['Sun deck', 'Sun'], ['Parking available', 'Car'],
    ['Photo session', 'Camera'], ['Smoking room', 'Cigarette'], ['Tea garden view', 'Leaf'], ['Kids meals', 'Baby'],
  ] },
  { id: 'amenities', title: 'Amenities', icon: 'Sparkles', items: [
    ['Wi-Fi', 'Wifi'], ['Dining under the skies', 'Utensils'], ['Housekeeping', 'SprayCan'],
    ['Umbrella', 'Umbrella'], ['Refrigerator', 'Refrigerator'], ['Washing machine available', 'WashingMachine'],
    ['Bonfire pit', 'Flame'], ['Luggage assistance', 'Luggage'], ['Multilingual staff', 'Languages'],
    ['Outdoor furniture', 'Armchair'], ['Private bathroom', 'Bath'], ['Seating area', 'Sofa'],
  ] },
  { id: 'services', title: 'Guest Services', icon: 'ConciergeBell', items: [
    ['Caretaker', 'UserCheck'], ['Homemade food & care', 'CookingPot'],
  ] },
  { id: 'seating', title: 'Common Seating Areas', icon: 'Armchair', items: [
    ['Lounge', 'Sofa'], ['Balcony', 'Fence'], ['Sit-out area', 'Armchair'],
  ] },
  { id: 'food', title: 'Food & Drinks', icon: 'UtensilsCrossed', items: [
    ['Barbecue', 'Beef'], ['Restaurant', 'UtensilsCrossed'],
  ] },
  { id: 'health', title: 'Health & Wellness', icon: 'HeartPulse', items: [
    ['Doctor on call', 'Stethoscope'], ['First aid', 'BriefcaseMedical'], ['Medical centre', 'Hospital'],
  ] },
  { id: 'safety', title: 'Safety & Security', icon: 'ShieldCheck', items: [
    ['CCTV', 'Cctv'], ['Fireplace', 'Heater'],
  ] },
  { id: 'entertainment', title: 'Entertainment & Activities', icon: 'Music', items: [
    ['Bonfire / campfire', 'Flame'], ['Music system', 'Music'], ['Nature walk', 'Footprints'],
  ] },
];

export const policies = [
  { label: 'Check-in', value: property.checkIn, icon: 'LogIn' },
  { label: 'Check-out', value: property.checkOut, icon: 'LogOut' },
  { label: 'Pets', value: 'Not allowed', icon: 'PawPrint' },
];

/**
 * House rules shown in a pop-up that guests must accept before an enquiry is
 * sent. Edit freely: the list is used by the booking form and the assistant.
 */
export const houseRules = [
  `Check-in is from ${property.checkIn} and check-out is by ${property.checkOut}.`,
  'Every adult guest must show a valid government photo ID (Aadhaar, passport, driving licence or voter ID) at check-in.',
  'Pets are not allowed.',
  'Children above 8 years are charged.',
  'Room tariffs are per room, per night, and do not include breakfast.',
  'This is an enquiry, not an instant booking. Your stay is confirmed only after our team replies on WhatsApp with availability and the final tariff.',
  'Please keep noise low in the evenings out of respect for other guests and the neighbourhood.',
  'Guests are responsible for any damage to the rooms or property during their stay.',
  'Meals are cooked fresh to order. Food orders use a separate number: +91 93446 30423.',
];

/* ── Experiences ──────────────────────────────────────────────────────────── */
export const experiences = [
  { id: 'campfire', title: 'Campfire Nights', text: 'Gather around the bonfire pit on the deck as the hills fade into the night sky.', folder: 'Campfire', cover: '36' },
  { id: 'mornings', title: 'Mountain Mornings', text: 'Wake up to clouds drifting over forested peaks, right outside your window.', folder: 'Aruvi Window View', cover: '58' },
  { id: 'balcony', title: 'Balcony Views', text: 'Slow evenings looking across forested peaks from the terrace.', folder: 'Valley View Windows', cover: '67' },
  { id: 'dining', title: 'Dining Experiences', text: 'Meals and evening tea at tables that face the valley.', folder: 'Aruvi Dining', cover: '15' },
  { id: 'walks', title: 'Nature Walks', text: 'Wander the green hillside, tea gardens and tree-lined paths around the cottages.', folder: 'Aruvi Mountain View', cover: '57' },
  { id: 'family', title: 'Family Gatherings', text: 'Rooms for families and groups, and a fire-lit courtyard made for long conversations.', folder: 'Aruvi Nightview', cover: '20' },
  { id: 'evenings', title: 'Peaceful Evening Views', text: 'Warm lights come on across the cottages as the valley goes quiet.', folder: 'Aruvi Nightview', cover: '19' },
];

/* ── Nearby attractions ───────────────────────────────────────────────────────
 *  No distances or travel times are shown (not verified). Photos come from
 *  Wikimedia Commons; the licences require the credit shown in the footer.
 */
export const coonoorDestinations = [
  { id: 'sims-park', name: "Sim's Park", type: 'Botanical garden', image: 'destinations-dest-sims-park',
    credit: { author: 'PJeganathan', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Sim%27s_Park,_Coonoor_JEG9192.jpg' },
    description: 'A terraced botanical garden on a valley slope, filled with rare trees, shrubs and seasonal flowers, and home to Coonoor’s annual fruit show.' },
  { id: 'dolphins-nose', name: "Dolphin's Nose", type: 'Mountain & valley viewpoint', image: 'destinations-dest-dolphins-nose',
    credit: { author: 'N. Vivekananthamoorthy', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Dolphin%27s_Nose,_Coonoor,_Nilgiris_District,_Tamil_Nadu,_India.jpg' },
    description: 'A dramatic rock outcrop with sweeping views of deep valleys, misty ridges and Catherine Falls in the distance.' },
  { id: 'lambs-rock', name: "Lamb's Rock", type: 'Panoramic viewpoint', image: 'destinations-dest-lambs-rock',
    credit: { author: 'Mrunmaikulkarni', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Rocky_Edges,_Lamb%27s_Rock,_Coonoor.jpg' },
    description: 'A cliff-edge viewpoint surrounded by forest and tea gardens, looking out over the plains far below.' },
  { id: 'catherine-falls', name: 'Catherine Falls', type: 'Waterfall', image: 'destinations-dest-catherine-falls',
    credit: { author: 'N. Vivekananthamoorthy', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Catherine_Falls,_Kotagiri,_Nilgiris,_Tamil_Nadu,_India.jpg' },
    description: 'A tall, two-tiered waterfall on the road towards Kotagiri, best viewed across the valley from Dolphin’s Nose.' },
  { id: 'coonoor-railway-station', name: 'Coonoor Railway Station', type: 'Heritage railway station', image: 'destinations-dest-coonoor-railway-station',
    credit: { author: 'RealinRear', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Coonoor_Railway_Station_06.jpg' },
    description: 'The charming hill station on the Nilgiri Mountain Railway — the gateway for toy-train journeys to Ooty and Mettupalayam.' },
  { id: 'tea-gardens', name: 'Tea Gardens & Estates', type: 'Tea plantation experience', image: 'destinations-dest-highfield-tea-estate', mapsQuery: 'Highfield Tea Estate',
    credit: { author: 'Karthikeyangopinathan', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Highfield_Tea_Estate,_Coonoor.jpg' },
    description: 'Walk through working tea estates and factories to see how Nilgiri tea is plucked, processed and tasted.' },
  { id: 'mountain-railway', name: 'Heritage Mountain Railway', type: 'UNESCO toy train', image: 'destinations-dest-nilgiri-mountain-railway', mapsQuery: 'Nilgiri Mountain Railway, Coonoor',
    credit: { author: 'foundin_a_attic', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Train_(32917905920).jpg' },
    description: 'The UNESCO World Heritage toy train winding through tunnels, bridges and tea slopes between Mettupalayam, Coonoor and Ooty.' },
];

export const ootyDestinations = [
  { id: 'ooty-botanical-garden', name: 'Botanical Garden', type: 'Government Botanical Garden', image: 'destinations-dest-ooty-botanical-garden', mapsQuery: 'Government Botanical Garden',
    credit: { author: 'Adam Jones Adam63', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Botanical_Gardens_-_Ootacamund_(Ooty)_-_India_03.JPG' },
    description: 'Sprawling terraced lawns, glasshouses and exotic plants, and the venue of Ooty’s famous summer flower show.' },
  { id: 'ooty-lake', name: 'Ooty Lake', type: 'Lake & boating', image: 'destinations-dest-ooty-lake',
    credit: { author: 'Rangan Datta Wiki', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Boat_House,_Ooty_Lake.jpg' },
    description: 'A long, eucalyptus-fringed lake with boating, pony rides and a lively lakeside promenade.' },
  { id: 'doddabetta-peak', name: 'Doddabetta Peak', type: 'Highest peak in the Nilgiris', image: 'destinations-dest-doddabetta-peak',
    credit: { author: 'Baswameenakshi', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Doddabetta-Peak.jpg' },
    description: 'The highest point of the Nilgiris, with a telescope house and, on clear days, views across the whole range.' },
  { id: 'ooty-rose-garden', name: 'Rose Garden', type: 'Government Rose Garden', image: 'destinations-dest-ooty-rose-garden', mapsQuery: 'Government Rose Garden',
    credit: { author: 'N. Vivekananthamoorthy', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Government_Rose_Garden,_Ooty,_Tamil_Nadu,_India.jpg' },
    description: 'Terraces of thousands of rose varieties in every colour, at their best in the summer months.' },
  { id: 'tea-factory-museum', name: 'Tea Factory & Museum', type: 'Tea experience', image: 'destinations-dest-tea-factory-museum', mapsQuery: 'Tea Factory and Tea Museum',
    credit: { author: 'AMALAN619', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Ooty-tea-factory.jpg' },
    description: 'See the journey from leaf to cup, learn about Nilgiri tea history, and taste freshly made teas.' },
  { id: 'pykara', name: 'Pykara Lake', type: 'Lake & waterfalls', image: 'destinations-dest-pykara',
    credit: { author: 'Timothy A. Gonsalves', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Boat_House_Reservoir_Pykara_Nilgiris_Aug25_A7CR_07389.jpg' },
    description: 'A serene lake for boating and a series of cascades set among grasslands and sholas.' },
  { id: 'avalanche-lake', name: 'Avalanche Lake', type: 'Lake & forest', image: 'destinations-dest-avalanche-lake',
    credit: { author: 'stonethestone', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Avalanche_lake_ooty_1.jpg' },
    description: 'An untouched lake in dense shola forest, surrounded by rolling hills and wildflowers.' },
  { id: 'pine-forest', name: 'Pine Forest', type: 'Forest walk', image: 'destinations-dest-pine-forest',
    credit: { author: 'Raghavan G', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Pine_forest_Ooty.jpg' },
    description: 'Tall rows of pine trees on a gentle slope leading down to a lake — a favourite spot for walks and photographs.' },
];

/* ── Gallery filters ──────────────────────────────────────────────────────── */
export const galleryFilters = [
  { id: 'all', label: 'All Photos', folders: null },
  { id: 'rooms', label: 'Rooms', folders: ['ABlock', 'BBlock', 'Valley View Windows'] },
  { id: 'deluxe', label: 'Deluxe Rooms', folders: rooms.filter((r) => r.type === 'deluxe').map((r) => r.folder) },
  { id: 'valley', label: 'Valley View Rooms', folders: [...rooms.filter((r) => r.type === 'valley').map((r) => r.folder), 'Valley View Windows'] },
  { id: 'roomviews', label: 'Room Window Views', folders: ['Valley View Windows', 'Aruvi Window View'] },
  { id: 'valleyview', label: 'Valley View', folders: ['Aruvi Valley View'] },
  { id: 'front', label: 'Front View', folders: ['Aruvi FrontView'] },
  { id: 'balcony', label: 'Balcony View', folders: ['Aruvi BalconyView'] },
  { id: 'dining', label: 'Dining', folders: ['Aruvi Dining'] },
  { id: 'kitchen', label: 'Kitchen', folders: ['Aruvi Kitchen'] },
  { id: 'driver', label: "Driver's Stay", folders: ['Driver Stay'] },
  { id: 'night', label: 'Night View', folders: ['Aruvi Nightview'] },
  { id: 'campfire', label: 'Campfire', folders: ['Campfire'] },
  { id: 'mountain', label: 'Mountain View', folders: ['Aruvi Mountain View'] },
  { id: 'aerial', label: 'Aerial View', folders: ['Aruvi Aerial View'] },
  { id: 'exterior', label: 'Exterior', folders: ['Aruvi Mountain View', 'Aruvi Aerial View', 'Aruvi FrontView', 'Aruvi Back View', 'Aruvi Sideview', 'parking view'] },
];

/** Readable labels for photo folders (spelling corrected for display only). */
export const folderLabels = {
  'Aruvi Mountain View': 'Mountain View',
  'Aruvi Aerial View': 'Aerial View',
  'Aruvi Valley View': 'Valley View',
  'Valley View Windows': 'Valley View Room',
  'Aruvi Kitchen': 'Kitchen',
  'Driver Stay': "Driver's Stay",
  'Aruvi FrontView': 'Front View',
  'Aruvi Back View': 'Back View',
  'Aruvi BalconyView': 'Balcony View',
  'Aruvi Window View': 'Window View',
  'Aruvi Dining': 'Dining',
  'Aruvi Nightview': 'Night View',
  'Aruvi Sideview': 'Side View',
  Campfire: 'Campfire',
  'parking view': 'Parking View',
};

/* ── Phone country codes (enquiry form + assistant) ───────────────────────── */
/** digits = length of the local mobile number, typed without the country code. */
export const countries = [
  { code: 'IN', flag: '🇮🇳', name: 'India', dial: '+91', digits: 10 },
  { code: 'AE', flag: '🇦🇪', name: 'UAE', dial: '+971', digits: 9 },
  { code: 'US', flag: '🇺🇸', name: 'USA', dial: '+1', digits: 10 },
  { code: 'CA', flag: '🇨🇦', name: 'Canada', dial: '+1', digits: 10 },
  { code: 'GB', flag: '🇬🇧', name: 'UK', dial: '+44', digits: 10 },
  { code: 'SG', flag: '🇸🇬', name: 'Singapore', dial: '+65', digits: 8 },
  { code: 'MY', flag: '🇲🇾', name: 'Malaysia', dial: '+60', digits: 10 },
  { code: 'LK', flag: '🇱🇰', name: 'Sri Lanka', dial: '+94', digits: 9 },
  { code: 'SA', flag: '🇸🇦', name: 'Saudi Arabia', dial: '+966', digits: 9 },
  { code: 'QA', flag: '🇶🇦', name: 'Qatar', dial: '+974', digits: 8 },
  { code: 'KW', flag: '🇰🇼', name: 'Kuwait', dial: '+965', digits: 8 },
  { code: 'OM', flag: '🇴🇲', name: 'Oman', dial: '+968', digits: 8 },
  { code: 'AU', flag: '🇦🇺', name: 'Australia', dial: '+61', digits: 9 },
  { code: 'DE', flag: '🇩🇪', name: 'Germany', dial: '+49', digits: 11 },
  { code: 'FR', flag: '🇫🇷', name: 'France', dial: '+33', digits: 9 },
];

/* ── Meals offered with a booking enquiry ─────────────────────────────────── */
export const mealOptions = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

/* ── Special requests (multi-select in the enquiry form + assistant) ──────── */
export const requestOptions = [
  'Campfire / Bonfire', 'Barbecue', 'Kids meals', 'Early check-in', 'Late check-out',
  'Extra bed', 'Celebration / Birthday', 'Photo session', 'Luggage assistance', 'Smoking room',
];

/* ── Food menu (in-house restaurant) ──────────────────────────────────────── */
/**
 * Prices in ₹. `image` is a file in public/images/original/Menu (stock photos
 * from Wikimedia Commons, credited on the menu page, not the cottage's own dishes).
 */
export const foodMenu = {
  title: 'Good Food, Brighter Stays',
  intro: 'Thank you for choosing to stay with us. Our in-house restaurant serves the items listed in this menu. For other food options, kindly order via Swiggy / Zomato.',
  prepTime: '60 to 90 minutes',
  sections: [
    { id: 'breakfast', title: 'Breakfast', timings: [['Breakfast', '8:15 AM to 10:00 AM']], items: [
      ['Idly', '2 pieces with chutney and sambar', 30, 'idly', 'veg'],
      ['Dosa', '2 pieces with chutney and sambar', 60, 'dosa', 'veg'],
      ['Onion Dosa', '1 piece with chutney and sambar', 70, 'onion-dosa', 'veg'],
      ['Egg Dosa', '1 piece with chutney and sambar', 70, 'egg-dosa', 'egg'],
      ['Aloo Paratha', '1 piece with curd and pickle', 70, 'aloo-paratha', 'veg'],
      ['Poori', '2 pieces with aloo bhaji', 60, 'poori', 'veg'],
      ['Tea', '', 25, 'tea', 'drink'],
      ['Coffee', '', 30, 'coffee', 'drink'],
      ['Milk', '', 30, 'milk', 'drink'],
    ] },
    { id: 'lunch-dinner', title: 'Lunch & Dinner', timings: [['Lunch', '12:00 PM to 3:00 PM'], ['Dinner', '6:30 PM to 9:30 PM']], items: [
      ['Chapathi', 'Per piece', 40, 'chapathi', 'veg'],
      ['Phulka', 'Per piece', 40, 'phulka', 'veg'],
      ['Vegetable Gravy', '', 180, 'veg-gravy', 'veg'],
      ['Paneer Masala', '100 grams per serving', 240, 'paneer-masala', 'veg'],
      ['Egg Gravy', '2 eggs per serving', 180, 'egg-gravy', 'egg'],
      ['Chicken Gravy', '200 grams per serving', 250, 'chicken-gravy', 'nonveg'],
      ['Chicken Fry / Garlic Chicken / Pepper Chicken / Chicken 65', '200 grams per serving', 250, 'chicken-fry', 'nonveg'],
      ['Aloo / Gobi / Mushroom Dry', 'Chilli / 65 / Manchurian', 200, 'gobi-manchurian', 'veg'],
      ['Egg Omelette / Burji', '2 eggs per serving', 100, 'omelette', 'egg'],
      ['Boiled Egg', '', 20, 'boiled-egg', 'egg'],
      ['Potato Fry', '', 120, 'potato-fry', 'veg'],
      ['Onion Pakoda', '', 150, 'onion-pakoda', 'veg'],
      ['Zeera Rice', 'Per serving / bowl', 120, 'jeera-rice', 'veg'],
      ['Veg Fried Rice', '', 180, 'veg-fried-rice', 'veg'],
      ['Egg Fried Rice', '', 200, 'egg-fried-rice', 'egg'],
      ['Chicken Fried Rice', '', 250, 'chicken-fried-rice', 'nonveg'],
      ['Veg Meals', 'Limited', 120, 'veg-meals', 'veg'],
      ['Non-Veg Meals', 'Limited', 150, 'nonveg-meals', 'nonveg'],
      ['Rice', 'Per serving / bowl', 80, 'rice', 'veg'],
    ] },
  // the price column is kept for the team's reference only: food prices are not shown on the website
  ].map((s) => ({ ...s, items: s.items.map(([name, note, price, image, diet]) => ({ name, note, price, image: `menu-${image}`, diet })) })),
};
