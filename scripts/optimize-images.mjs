/**
 * Generates responsive WebP + AVIF versions of every photo under
 * public/images/original (recursively) and writes src/data/imageManifest.json.
 *
 * Folder names are kept exactly as they are on disk (spaces, capitals and
 * spelling included), so the site can group photos by folder:
 *
 *   public/images/original/ABlock/Delex Room A4/6.png
 *     → key  "ablock-delex-room-a4-6"
 *     → folder "ABlock/Delex Room A4"
 *
 * Usage:  npm run images      (re-runs skip files that already exist)
 */
import { readdir, mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'public/images/original');
const OUT = path.join(root, 'public/images/optimized');
const MANIFEST = path.join(root, 'src/data/imageManifest.json');
const WIDTHS = [480, 960, 1600, 2200];

const exists = (p) => access(p).then(() => true, () => false);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

await mkdir(OUT, { recursive: true });
const files = (await walk(SRC)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const manifest = {};

for (const file of files) {
  const rel = path.relative(SRC, file);
  const folder = path.dirname(rel) === '.' ? '' : path.dirname(rel).split(path.sep).join('/');
  const name = slug(`${folder} ${path.parse(file).name}`);
  const { width, height } = await sharp(file).metadata();
  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, width)))];

  for (const w of widths) {
    const base = path.join(OUT, `${name}-${w}`);
    if (!(await exists(`${base}.webp`))) await sharp(file).resize(w).webp({ quality: 78 }).toFile(`${base}.webp`);
    if (!(await exists(`${base}.avif`))) await sharp(file).resize(w).avif({ quality: 52, effort: 4 }).toFile(`${base}.avif`);
  }
  const lqip = await sharp(file).resize(24).blur().webp({ quality: 40 }).toBuffer();
  manifest[name] = { folder, width, height, widths, lqip: `data:image/webp;base64,${lqip.toString('base64')}` };
  console.log(`✓ ${rel}`);
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));

/* Social share image from the front view */
const share = path.join(root, 'public/og-image.jpg');
const front = files.find((f) => f.includes('Aruvi FrontView'));
if (front && !(await exists(share))) await sharp(front).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(share);

console.log(`\nWrote ${files.length} images → ${path.relative(root, MANIFEST)}`);
