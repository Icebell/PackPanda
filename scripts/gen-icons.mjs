// One-off PWA icon generator: renders public/panda-icon.svg into the PNG sizes
// browsers need for installability + a flattened apple-touch-icon for iOS.
// `sharp` is not a project dependency — install it ad-hoc to regenerate:
//   pnpm add -D sharp && node scripts/gen-icons.mjs && pnpm remove sharp
import sharp from 'sharp';

const SVG = 'public/panda-icon.svg';
const TEAL = '#0d9488';

// Standard "any" icons (keep the rounded-corner transparency).
await sharp(SVG).resize(192, 192).png().toFile('public/pwa-192x192.png');
await sharp(SVG).resize(512, 512).png().toFile('public/pwa-512x512.png');

// Maskable: full-bleed teal background with the panda inside the ~80% safe zone.
const inner = await sharp(SVG).resize(410, 410).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: TEAL } })
  .composite([{ input: inner, gravity: 'center' }])
  .png()
  .toFile('public/pwa-maskable-512x512.png');

// Apple touch icon: iOS ignores SVGs and applies its own rounding, so flatten
// the transparent corners onto teal and ship a 180×180 PNG.
await sharp(SVG).resize(180, 180).flatten({ background: TEAL }).png().toFile('public/apple-touch-icon.png');

console.log('Icons generated.');
