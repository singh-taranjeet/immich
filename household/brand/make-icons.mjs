// Draws every icon of the web app from household/brand/logo.svg (the one master drawing).
//   node household/brand/make-icons.mjs [outDir]        default outDir: web/static
// Needs `sharp`; it is in the repo's pnpm store, or run it with:  npx --yes -p sharp node household/brand/make-icons.mjs
// Rounded badge for the browser tab and "any" icons; full-bleed squares for the iOS home screen
// icon and Android's maskable icons (the phone cuts its own shape).
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const out = path.resolve(process.argv[2] ?? path.join(root, 'web/static'));

function loadSharp() {
  const attempts = [import.meta.url];
  const store = path.join(root, 'node_modules/.pnpm');
  if (existsSync(store)) {
    for (const d of readdirSync(store).filter((n) => n.startsWith('sharp@'))) {
      attempts.push(path.join(store, d, 'node_modules/'));
    }
  }
  for (const base of attempts) {
    try {
      return createRequire(base)('sharp');
    } catch {
      /* try the next place */
    }
  }
  throw new Error('sharp not found: run with  npx --yes -p sharp node household/brand/make-icons.mjs');
}
const sharp = loadSharp();

const rounded = readFileSync(path.join(here, 'logo.svg'), 'utf8');
const square = rounded.replaceAll('rx="18"', 'rx="0"');
mkdirSync(out, { recursive: true });

const png = (svg, size) => sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
const write = async (name, svg, size) => {
  const buf = await png(svg, size);
  writeFileSync(path.join(out, name), buf);
  return buf;
};

// The browser tab icons and the "any" app icons: the rounded badge.
for (const s of [16, 32, 48, 96, 144]) await write(`favicon-${s}.png`, rounded, s);
await write('favicon.png', rounded, 48);
await write('manifest-icon-192.png', rounded, 192);
await write('manifest-icon-512.png', rounded, 512);
// iOS "Add to Home Screen" and Android maskable: full-bleed.
await write('apple-icon-180.png', square, 180);
await write('manifest-icon-192.maskable.png', square, 192);
await write('manifest-icon-512.maskable.png', square, 512);

// favicon.ico: PNGs of 16, 32 and 48 inside the ICO container.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => png(rounded, s)));
const header = Buffer.alloc(6);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt16LE(1, 4); // colour planes
  e.writeUInt16LE(32, 6); // bits per pixel
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  return e;
});
writeFileSync(path.join(out, 'favicon.ico'), Buffer.concat([header, ...entries, ...pngs]));

// The master at full size, for places that want a vector (the loading splash, the sign-in backdrop).
writeFileSync(path.join(out, 'photos-logo.svg'), rounded);
console.log(`icons written to ${out}`);
