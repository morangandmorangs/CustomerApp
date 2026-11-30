// Renders Local Mart's storefront mark (localMartMainSite/src/Common/Logo/Logo.tsx)
// into the CustomerApp icon, splash and Play Store listing PNGs with headless Chrome.
// Usage (macOS with Google Chrome installed): node store/make-icons.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const work = mkdtempSync(join(tmpdir(), 'localmart-icons-'));
mkdirSync(join(app, 'store/android'), { recursive: true });

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BRAND = '#1F4E22'; // lightPalette.brand
const BRAND_DARK = '#3A7A3E'; // darkPalette.brand
const WHITE = '#FFFFFF';

// The mark spans x 3..21, y 4..20 of a 24-unit box, centred on (12, 12).
const MARK = `
  <path d="M3.5 9.5V19a1 1 0 0 0 1 1h15a1 1 0 0 0 1-1V9.5"/>
  <path d="M3 6.5 4.2 4h15.6L21 6.5a2.6 2.6 0 0 1-4.5 2 2.6 2.6 0 0 1-4.5 0 2.6 2.6 0 0 1-4.5 0A2.6 2.6 0 0 1 3 6.5Z"/>`;

/** `fraction`: share of the canvas width the 18-unit-wide mark takes. */
function markSvg({ size, fraction, color, bg, strokeWidth = 2 }) {
  const v = 18 / fraction;
  const o = 12 - v / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${o} ${o} ${v} ${v}">
  ${bg ? `<rect x="${o}" y="${o}" width="${v}" height="${v}" fill="${bg}"/>` : ''}
  <g fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${MARK}</g>
</svg>`;
}

function page(body, w, h, head = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;padding:0;background:transparent;width:${w}px;height:${h}px;overflow:hidden}
  svg{display:block}${head}</style></head><body>${body}</body></html>`;
}

function render(name, html, w, h, out) {
  const file = join(work, `${name}.html`);
  writeFileSync(file, html);
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--default-background-color=00000000',
    `--window-size=${w},${h}`,
    `--screenshot=${out}`,
    `file://${file}`,
  ], { stdio: 'ignore' });
  console.log(out);
}

const img = (p) => join(app, 'assets/images', p);
const square = (name, opts, out) => render(name, page(markSvg(opts), opts.size, opts.size), opts.size, opts.size, out);

// Legacy / general icon: full-bleed square, the launcher applies the mask.
square('icon', { size: 1024, fraction: 0.56, color: WHITE, bg: BRAND }, img('icon.png'));
// Adaptive icon layers. The launcher shows only the middle 66 of 108 units, so the mark
// (diagonal ~24 units) is kept inside that circle; the background is `backgroundColor`.
square('fg', { size: 1024, fraction: 0.36, color: WHITE }, img('android-icon-foreground.png'));
square('mono', { size: 1024, fraction: 0.36, color: WHITE }, img('android-icon-monochrome.png'));
// Splash marks on transparent, one per theme (backgrounds are lightPalette.bg / darkPalette.bg).
square('splash', { size: 1024, fraction: 0.8, color: BRAND }, img('splash-icon.png'));
square('splash-dark', { size: 1024, fraction: 0.8, color: BRAND_DARK }, img('splash-icon-dark.png'));
// Play Store listing icon: 512x512, full square.
square('store-icon', { size: 512, fraction: 0.56, color: WHITE, bg: BRAND }, join(app, 'store/android/icon-512.png'));

// Play Store feature graphic, 1024x500: mark and wordmark on brand green.
const font = readFileSync(join(app, 'node_modules/@expo-google-fonts/montserrat/700Bold/Montserrat_700Bold.ttf')).toString('base64');
const feature = page(
  `<div class="fg">${markSvg({ size: 168, fraction: 0.9, color: WHITE })}<span>Local Mart</span></div>`,
  1024,
  500,
  `@font-face{font-family:M;src:url(data:font/ttf;base64,${font}) format('truetype')}
   .fg{width:1024px;height:500px;background:${BRAND};display:flex;align-items:center;justify-content:center;gap:28px}
   .fg span{font-family:M;font-size:96px;color:${WHITE};letter-spacing:-1px}`,
);
render('feature', feature, 1024, 500, join(app, 'store/android/feature-graphic.png'));
