// One-off asset generator. Source PNGs live in art/ (panda-logo, maennlich,
// weiblich, paar) on a neutral light-gray / checkerboard background. We remove ONLY
// that background and emit transparent logos + PWA icons into public/.
//
// Background removal:
//   1. Border-connected flood fill over pixels that are light AND neutral
//      (R≈G≈B). Panda fur is slightly warm (R>B), so the fill stops at the
//      subject instead of eating into the white fur or cheeks.
//   2. Large *enclosed* background regions (the gap inside the suitcase handle)
//      are removed too; small neutral specks inside the fur are kept.
//   3. A guarded 2px feather eats the light anti-aliased fringe (no white rim).
//
// `sharp` is not a project dependency — install it ad-hoc to regenerate:
//   pnpm add -D sharp && node scripts/gen-icons.mjs && pnpm remove sharp
import sharp from 'sharp';

const MINBRIGHT = 232, MAXCHROMA = 7;      // strict background / checker
const EDGE_BRIGHT = 200, EDGE_CHROMA = 20; // anti-aliased fringe
const FEATHER = 2;                         // fringe rings to feather away
const CHECKER_SPLIT = 248;                 // brightness midpoint between the two checker tones
const BIMODAL_MIN = 0.2;                   // enclosed region is checker (=bg) if min(lo,hi)/area exceeds this
const HOLE_MIN = 400;                      // ...and is big enough (handle gaps ≥772px; nose/eye glints ≤172px)
const OPEN = 3;                            // morphological opening radius — smooths ragged fur edges & fills thin bg notches

// Returns a trimmed, background-removed PNG buffer (callers pad via fit:'contain').
async function cutout(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  const bright = (o) => (data[o] + data[o + 1] + data[o + 2]) / 3;
  const chroma = (o) => Math.max(data[o], data[o + 1], data[o + 2]) - Math.min(data[o], data[o + 1], data[o + 2]);
  const isBg = (o) => bright(o) >= MINBRIGHT && chroma(o) <= MAXCHROMA;
  const isEdge = (o) => bright(o) >= EDGE_BRIGHT && chroma(o) <= EDGE_CHROMA;
  const N = w * h;
  const rm = new Uint8Array(N), seen = new Uint8Array(N), st = [];
  const push = (i) => { if (!seen[i] && isBg(i * c)) { seen[i] = 1; rm[i] = 1; st.push(i); } };

  // 1) border-connected background
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (st.length) { const i = st.pop(); const x = i % w, y = (i / w) | 0;
    if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (y > 0) push(i - w); if (y < h - 1) push(i + w); }

  // 2) enclosed background holes (e.g. the gaps inside the suitcase handles).
  //    Tell real background apart from fur that merely happens to be neutral+
  //    light: the background is a checkerboard => bimodal brightness (~242 and
  //    ~254), while smooth fur (cheeks, eye glints) is unimodal. Only remove the
  //    bimodal (checker) regions that are also reasonably large, so small
  //    neutral+light glints (nose, eyes) on the subject stay solid.
  for (let s = 0; s < N; s++) {
    if (seen[s] || !isBg(s * c)) continue;
    const comp = [s]; seen[s] = 1; let head = 0, lo = 0, hi = 0;
    while (head < comp.length) { const i = comp[head++]; const x = i % w, y = (i / w) | 0;
      if (bright(i * c) <= CHECKER_SPLIT) lo++; else hi++;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1])
        if (j >= 0 && !seen[j] && isBg(j * c)) { seen[j] = 1; comp.push(j); } }
    if (comp.length >= HOLE_MIN && Math.min(lo, hi) / comp.length >= BIMODAL_MIN)
      for (const i of comp) rm[i] = 1;
  }

  // 3) morphological opening on the removed mask (erode then dilate, 8-neighbour):
  //    erases thin background intrusions into the subject (e.g. the notch the
  //    fill bit into the white forehead under the hat) and smooths ragged fur
  //    edges, while large regions like the handle gap survive.
  const morph = (mask, grow) => {
    let cur = mask;
    for (let p = 0; p < OPEN; p++) {
      const nxt = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        const x = i % w, y = (i / w) | 0; let v = cur[i];
        for (let dy = -1; dy <= 1 && (grow ? !v : v); dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const n = cur[ny * w + nx]; if (grow) { if (n) v = 1; } else if (!n) v = 0;
        }
        nxt[i] = v;
      }
      cur = nxt;
    }
    return cur;
  };
  let opened = morph(rm, false); // erode
  opened = morph(opened, true);  // dilate
  rm.set(opened);

  // 4) guarded feather into the light fringe
  let frontier = [];
  for (let i = 0; i < N; i++) if (rm[i]) frontier.push(i);
  const partial = new Map();
  for (let ring = 1; ring <= FEATHER; ring++) {
    const next = []; const a = Math.round(255 * (ring / (FEATHER + 1)));
    for (const i of frontier) { const x = i % w, y = (i / w) | 0;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
        if (j < 0 || rm[j]) continue;
        if (isEdge(j * c)) { rm[j] = 1; partial.set(j, a); next.push(j); }
      } }
    frontier = next;
  }
  for (let i = 0; i < N; i++) if (rm[i]) data[i * c + 3] = partial.has(i) ? partial.get(i) : 0;

  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim().png().toBuffer();
}

const SQUARE = { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } };

// --- UI logos (transparent) -------------------------------------------------
await sharp(await cutout('art/panda-logo.png')).resize(512, 512, SQUARE).png().toFile('public/logo.png');
await sharp(await cutout('art/maennlich.png')).resize(320, 320, SQUARE).png().toFile('public/panda-male.png');
await sharp(await cutout('art/weiblich.png')).resize(320, 320, SQUARE).png().toFile('public/panda-female.png');
await sharp(await cutout('art/paar.png')).resize(320, 320, SQUARE).png().toFile('public/panda-couple.png');

// --- PWA icons (derived from the main logo) ---------------------------------
const logo = await sharp('public/logo.png').png().toBuffer();

await sharp(logo).resize(192, 192).png().toFile('public/pwa-192x192.png');
await sharp(logo).resize(512, 512).png().toFile('public/pwa-512x512.png');

// Brand gradient background (mint → teal → blue, diagonal, soft top glow).
// Uses objectBoundingBox coords so the same markup scales to any size.
const gradientBg = (size) => sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#5eead4"/>
        <stop offset="0.55" stop-color="#0d9488"/>
        <stop offset="1" stop-color="#155e75"/>
      </linearGradient>
      <radialGradient id="h" cx="50%" cy="38%" r="62%">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.18"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${size}" height="${size}" fill="url(#g)"/>
    <rect width="${size}" height="${size}" fill="url(#h)"/>
  </svg>`
)).png().toBuffer();

// Maskable: logo inside the ~80% safe zone on the full-bleed gradient.
const inner = await sharp(logo).resize(410, 410, SQUARE).png().toBuffer();
await sharp(await gradientBg(512))
  .composite([{ input: inner, gravity: 'center' }])
  .png()
  .toFile('public/pwa-maskable-512x512.png');

// Apple touch icon: iOS ignores transparency/SVG and rounds itself — composite
// the logo onto the gradient (slight inset) and ship a flat 180×180 PNG.
const appleInner = await sharp(logo).resize(168, 168, SQUARE).png().toBuffer();
await sharp(await gradientBg(180))
  .composite([{ input: appleInner, gravity: 'center' }])
  .png()
  .toFile('public/apple-touch-icon.png');

console.log('Icons + logos generated.');
