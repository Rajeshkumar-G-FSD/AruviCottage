import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { copyFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { property, location, seo, contact, stayOptions } from './src/data/siteConfig.js';
import manifest from './src/data/imageManifest.json' with { type: 'json' };

/** LodgingBusiness structured data built only from verified config values. */
function structuredData() {
  return {
    name: 'structured-data',
    transformIndexHtml(html) {
      const hero = 'aruvi-mountain-view-57';
      const data = {
        '@context': 'https://schema.org',
        '@type': 'LodgingBusiness',
        name: property.fullName,
        description: seo.description,
        url: seo.siteUrl,
        image: `${seo.siteUrl}/images/optimized/${hero}-1600.webp`,
        logo: `${seo.siteUrl}/images/aruvi-logo-round-512.png`,
        telephone: contact.phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: property.streetAddress,
          addressLocality: property.locality,
          addressRegion: property.state,
          postalCode: property.postalCode,
          addressCountry: 'IN',
        },
        ...(location.lat && location.lng && { geo: { '@type': 'GeoCoordinates', latitude: location.lat, longitude: location.lng } }),
        ...(() => {
          const prices = stayOptions.map((o) => o.price).filter((p) => p != null);
          return prices.length ? { priceRange: `₹${Math.min(...prices).toLocaleString('en-IN')} – ₹${Math.max(...prices).toLocaleString('en-IN')} per night` } : {};
        })(),
        checkinTime: '12:00',
        checkoutTime: '11:00',
        petsAllowed: false,
        numberOfRooms: 12,
        amenityFeature: ['Wi-Fi', 'Parking', 'Restaurant', 'Bonfire pit', 'Sun deck', 'CCTV'].map((name) => ({
          '@type': 'LocationFeatureSpecification', name, value: true,
        })),
      };
      return html.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(data)}</script>\n  </head>`);
    },
  };
}

/** Source photos are only inputs for `npm run images`; keep them out of the deploy. */
function dropOriginals() {
  let outDir;
  return {
    name: 'drop-original-images',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    async closeBundle() { await rm(path.join(outDir, 'images/original'), { recursive: true, force: true }); },
  };
}

/** Copies index.html into each route folder so deep links work on static hosts. */
const PAGES = ['about', 'rooms', 'amenities', 'experiences', 'gallery', 'attractions', 'menu', 'contact', 'admin',
  ...['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6'].map((r) => `rooms/${r}`)];
function pageFolders() {
  let outDir;
  return {
    name: 'page-folders',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    async closeBundle() {
      for (const page of PAGES) {
        await mkdir(path.join(outDir, page), { recursive: true });
        await copyFile(path.join(outDir, 'index.html'), path.join(outDir, page, 'index.html'));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), structuredData(), dropOriginals(), pageFolders()],
  build: { chunkSizeWarningLimit: 800 },
});
