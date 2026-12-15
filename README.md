# Aruvi Cottages, Coonoor – Website

React + Vite + Tailwind CSS + Framer Motion + GSAP ScrollTrigger + Lenis + React Router.

## Install & run

```bash
npm install
npm run dev       # local development → http://localhost:5173
npm run build     # production build → dist/
npm run preview   # preview the production build
npm run images    # regenerate WebP/AVIF + manifest after adding/moving photos
```

Requires Node 20+.

## Pages

| Route | Page |
|---|---|
| `/` | Home (01 hero · 02 about · 03 rooms · 04 amenities · 05 experiences · 06 gallery · 07 attractions · 08 booking · 09 contact) |
| `/about` | About Us |
| `/rooms` (`?filter=deluxe|valley`) | Our Rooms with category filters |
| `/rooms/a1` … `/rooms/b6` | Room detail: full-screen gallery, info, enquiry form |
| `/amenities` | Facilities & Amenities |
| `/experiences` | Experiences |
| `/gallery` (`?filter=…`) | Masonry gallery with lightbox |
| `/attractions` | Nearby attractions in Coonoor & Ooty |
| `/contact` (`#booking`) | WhatsApp booking enquiry, map & contact |

## Editing content

Almost everything lives in **`src/data/siteConfig.js`**: property details, phone/WhatsApp,
rooms, hero circles, amenities, experiences, attractions and gallery filters.

Room `size` and `beds` are `null` on purpose — they are hidden until
you fill them in with confirmed values.

## Photos

Original photos live in `public/images/original/`, grouped in folders whose names are kept
exactly as on disk (`ABlock/Delex Room A4`, `Aruvi FrontView`, `parking view`, …).
`npm run images` walks every folder, writes responsive WebP/AVIF files to
`public/images/optimized/` and records each photo's folder in `src/data/imageManifest.json`;
the site groups photos by those folder names automatically.

To change which photo belongs to which room, move the file to the right folder and run
`npm run images`. The first photo shown for a room is its `cover` in `siteConfig.js`.

Original PNGs are not copied into `dist/` — only the optimized files are deployed.

## WhatsApp enquiries

The booking form and the chat assistant (green button) build this message and open
`https://wa.me/919884830423`:

```
Hello Aruvi Cottages, I would like to enquire about accommodation.
Name: … Check-in: … Check-out: … Adults: … Children: …
Room Type: … Occupancy: … Number of Rooms: … … Special Requests: …
Please confirm availability and tariff.
```

This is an enquiry system, not an instant booking engine.

## Deploying

`dist/` is a static site. Deep links (`/rooms/a4`) work on:
- Apache: `public/.htaccess` is included
- Netlify: `public/_redirects` is included
- Any static host: the build also writes `index.html` into each route folder

Before going live, replace `https://aruvicottages.com` with the real domain in
`src/data/siteConfig.js` (`seo.siteUrl`), `index.html`, `public/robots.txt` and `public/sitemap.xml`.

## Prices, food menu and phone countries

- **Rooms, sharing & tariffs**: every room is a Deluxe Room (2 or 3 sharing) or a Valley View Room (2, 3 or 4 sharing). `roomTypes` in `src/data/siteConfig.js` holds each sharing option's maximum occupancy (`adults`, `kids` below 12 years; children 12+ count as adults) and its `price` per room per night, without breakfast: Deluxe 2 sharing ₹2,500, 3 sharing ₹3,000; Valley View 2 sharing ₹3,000, 3 sharing ₹3,500, 4 sharing ₹4,000. Change a number there to update it everywhere (a `price` of `null` shows "On request"). The booking form and assistant ask for **Room type** (Deluxe / Valley View), then **Occupancy** (2/3 sharing for Deluxe, 2/3/4 for Valley View) and the number of rooms, and block enquiries that exceed the occupancy. There is no preferred block or room. Children above 8 years are charged (`FREE_CHILD_MAX_AGE` in `siteConfig.js`): guests are told this when they pick children's ages, and the WhatsApp message and admin dashboard show how many children are charged.
- Blocks are never mentioned on the site; the `ABlock` / `BBlock` photo folders are internal names only.
- **Food menu**: the `foodMenu` object in `siteConfig.js` holds the dishes and timings (food prices are kept for reference but not shown on the site). Dish photos are in `public/images/original/Menu/<name>.jpg`; run `npm run images` after changing one. They are Wikimedia Commons stock photos, credited in `src/data/menuCredits.js` and on the /menu page. Replace them with your own dish photos when you can.
- **Food orders** go to `foodContact` (+91 93446 30423). Room enquiries go to `contact` (+91 98848 30423).
- **Phone country list** for the enquiry form and the assistant: `countries` (`digits` = local number length, typed without the country code).

## Bookings in Firebase + admin dashboard

When a guest sends an enquiry (booking form or assistant), a pop-up shows the
house rules (`houseRules` in `src/data/siteConfig.js`). After they tick “I agree”,
WhatsApp opens with the message and the enquiry is saved to Firestore
(`bookings` collection, Firebase project `aruvi-cottages`, config in `src/lib/firebase.js`).

The admin dashboard is at **/admin** (lock icon at the bottom of the footer).

One-time setup in the [Firebase console](https://console.firebase.google.com/project/aruvi-cottages):

1. **Firestore → Rules:** paste the contents of `firestore.rules` and publish.
   (Or `npx firebase-tools deploy --only firestore:rules`.) Until this is done,
   enquiries still go to WhatsApp but are not saved.
2. **Authentication → Sign-in method:** enable **Email/Password**.
3. **Authentication → Users → Add user:** create the admin's email and password, and copy the User UID.
4. **Firestore → Data:** create a collection `admins` and add a document whose
   **Document ID is that UID** (any field, e.g. `name: "Owner"`).
   Repeat 3–4 for each admin. Accounts not in `admins` cannot see bookings.
5. **Authentication → Settings → Authorized domains:** add the live website domain.

### Availability calendar

Each saved enquiry also writes a matching document in the `holds` collection
(same ID: room type, number of rooms, check-in, check-out, status). The date
pickers in the booking form and the assistant read `holds` live and cross out
nights when every room of the chosen type is taken (7 Deluxe Rooms, 5 Valley
View Rooms, counted from `rooms` in `siteConfig.js`). Check-out on the morning of
a booked night is allowed.

- Marking a booking **Cancelled** in /admin, or deleting it, frees its dates.
- New enquiries block their dates immediately (status "New"), so cancel
  enquiries that do not go ahead.
- Picking a check-in date opens the check-out calendar automatically; in the
  assistant, picking check-out sends the dates to the chat.
- If Firestore cannot be reached, no dates are blocked and enquiries still go to WhatsApp.
