// App icons for "Install as app", drawn from the same mark as app/icon.svg (green square, paper "B",
// light-green dot). Run by hand after changing the mark: `node scripts/make-icons.mjs`. The PNGs are
// committed; nothing here runs during the build.
//  - public/icons/icon-192.png, icon-512.png: rounded, for browsers and desktop installs.
//  - public/icons/maskable-512.png: full-bleed square with the mark inside the central 80% safe zone,
//    so Android can cut it into a circle or squircle without clipping the letter.
//  - app/apple-icon.png (180): Next.js links it as the apple-touch-icon on every page. iOS adds its own
//    rounding, so it is square.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const GREEN = "#184b3a";
const PAPER = "#f5f3ed";
const DOT = "#d5e5bf";

/** The mark on a 64-unit canvas; `scale` shrinks it about the centre, `rx` rounds the background. */
const svg = ({ rx, scale }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${rx}" fill="${GREEN}"/>
  <g transform="translate(32 32) scale(${scale}) translate(-32 -32)">
    <text x="30" y="47" text-anchor="middle" font-family="Georgia,'IBM Plex Serif',serif" font-size="40" font-weight="600" fill="${PAPER}">B</text>
    <circle cx="49" cy="44" r="4" fill="${DOT}"/>
  </g>
</svg>`;

const out = [
  { file: "public/icons/icon-192.png", size: 192, rx: 14, scale: 1 },
  { file: "public/icons/icon-512.png", size: 512, rx: 14, scale: 1 },
  { file: "public/icons/maskable-512.png", size: 512, rx: 0, scale: 0.72 },
  { file: "app/apple-icon.png", size: 180, rx: 0, scale: 0.86 },
];

mkdirSync("public/icons", { recursive: true });
for (const o of out) {
  await sharp(Buffer.from(svg(o)), { density: (72 * o.size) / 64 })
    .resize(o.size, o.size)
    .png({ compressionLevel: 9 })
    .toFile(o.file);
  console.log(`✓ ${o.file} (${o.size}px)`);
}
