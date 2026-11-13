import { Buffer } from 'node:buffer';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { geoEquirectangular, geoPath } from 'd3-geo';
import sharp from 'sharp';
import { feature } from 'topojson-client';
import { createStrokeSampler } from '../src/data/sample-strokes.mjs';

// Project screenshots keep their sources in assets/projects.
// Each entry is [source, public name, rasterization density for SVG sources].
await mkdir('public/projects', { recursive: true });
for (const [source, name, density] of [
  ['pytuitor-learning.svg', 'pytuitor-learning', 67],
  ['xpubshield-wallet.jpg', 'xpubshield-wallet'],
]) {
  const shot = sharp(`assets/projects/${source}`, density ? { density } : {});
  await Promise.all([
    shot
      .clone()
      .avif({ quality: 62, effort: 7 })
      .toFile(`public/projects/${name}.avif`),
    shot
      .clone()
      .webp({ quality: 84, effort: 6 })
      .toFile(`public/projects/${name}.webp`),
    shot
      .clone()
      .flatten({ background: '#0b0e14' })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(`public/projects/${name}.jpg`),
  ]);
}

// The contact globe plots land from a one-bit equirectangular mask.
const world = JSON.parse(
  await readFile('node_modules/world-atlas/land-110m.json', 'utf8'),
);
const maskWidth = 360;
const maskHeight = 180;
const landPath = geoPath(
  geoEquirectangular()
    .scale(maskWidth / (2 * Math.PI))
    .translate([maskWidth / 2, maskHeight / 2]),
)(feature(world, world.objects.land));
const landPixels = await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${maskWidth}" height="${maskHeight}"><rect width="100%" height="100%" fill="#000"/><path d="${landPath}" fill="#fff"/></svg>`,
  ),
)
  .greyscale()
  .raw()
  .toBuffer();
const landBits = Buffer.alloc((maskWidth * maskHeight) / 8);
landPixels.forEach((value, index) => {
  if (value > 127) landBits[index >> 3] |= 1 << (index & 7);
});
await writeFile(
  'src/data/land-mask.json',
  `${JSON.stringify({ width: maskWidth, height: maskHeight, bits: landBits.toString('base64') })}\n`,
);

// Run from the repository root with npm run assets:generate.
// Preserve the original portrait; all public variants are generated from it.
for (const width of [480, 820, 1254]) {
  const portrait = sharp('assets/profile-portrait.png').rotate().resize(width);
  await Promise.all([
    portrait
      .clone()
      .avif({ quality: 60, effort: 7 })
      .toFile(`public/profile-portrait-${width}.avif`),
    portrait
      .clone()
      .webp({ quality: 82, effort: 6 })
      .toFile(`public/profile-portrait-${width}.webp`),
    portrait
      .clone()
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(`public/profile-portrait-${width}.jpg`),
  ]);
}

// Share the hero's exact letterforms, with a deterministic still composition.
const strokes = JSON.parse(await readFile('src/data/monogram.json', 'utf8'));
const sampleMonogram = createStrokeSampler(strokes);
let seed = 8192;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const gaussian = () =>
  Math.sqrt(-2 * Math.log(Math.max(random(), 0.00001))) *
  Math.cos(random() * Math.PI * 2);
const stars = [];
const circle = (x, y, radius, opacity) =>
  `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${radius.toFixed(2)}" opacity="${opacity.toFixed(2)}"/>`;
for (let i = 0; i < 130; i++) {
  stars.push(
    circle(
      random() * 1200,
      random() * 630,
      0.35 + random() * 0.8,
      0.12 + random() * 0.35,
    ),
  );
}
for (let i = 0; i < 5200; i++) {
  let x, y;
  const lettering = i < 4100;
  if (lettering) {
    const point = sampleMonogram(random());
    const scatter = random() < 0.86 ? point.spread : 0.035;
    x = point.x + gaussian() * scatter;
    y = point.y + gaussian() * scatter;
  } else {
    const angle = random() * Math.PI * 2,
      orbit = 0.84 + random() * 0.35;
    x = Math.cos(angle) * orbit;
    y = Math.sin(angle) * orbit * 0.29 - x * 0.35 + gaussian() * 0.016;
  }
  const sx = 885 + x * 252,
    sy = 303 + y * 252;
  stars.push(
    circle(
      sx,
      sy,
      0.35 + random() * 0.55,
      lettering ? 0.2 + random() * 0.68 : 0.15 + random() * 0.2,
    ),
  );
  if (lettering && random() > 0.992) {
    stars.push(`<circle cx="${sx}" cy="${sy}" r="9" fill="url(#bloom)"/>`);
  }
}
// Console framing matches the site: blueprint grid, corner brackets, mono labels.
const gridLines = [];
for (let x = 24; x < 1200; x += 72) gridLines.push(`M${x} 0V630`);
for (let y = 27; y < 630; y += 72) gridLines.push(`M0 ${y}H1200`);
const bracket = (x, y, dx, dy) =>
  `M${x + dx * 20} ${y}H${x}V${y + dy * 20}`;
const brackets = [
  bracket(30, 30, 1, 1),
  bracket(1170, 30, -1, 1),
  bracket(30, 600, 1, -1),
  bracket(1170, 600, -1, -1),
].join('');
// The site uppercases these focus areas in CSS; SVG text needs it done here.
const signals = ['MLOps', 'AI/ML Platforms', 'Cloud Infrastructure']
  .map((signal, index) => {
    const label = signal.toUpperCase();
    return index
      ? `<tspan fill="#52667d" dx="14">/</tspan><tspan dx="14">${label}</tspan>`
      : label;
  })
  .join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="haze"><stop stop-color="#172b48" stop-opacity=".5"/><stop offset="1" stop-color="#05070a" stop-opacity="0"/></radialGradient>
    <radialGradient id="bloom"><stop stop-color="#fff"/><stop offset=".12" stop-color="#d9ecff" stop-opacity=".8"/><stop offset=".5" stop-color="#9fcfff" stop-opacity=".1"/><stop offset="1" stop-color="#9fcfff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gridFade" cx=".5" cy=".42" r=".72"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="gridMask"><rect width="1200" height="630" fill="url(#gridFade)"/></mask>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#d5dde8"/><stop offset="1" stop-color="#8794a8"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#05070a"/>
  <path d="${gridLines.join('')}" stroke="#b0ccec" stroke-opacity=".05" mask="url(#gridMask)"/>
  <ellipse cx="875" cy="305" rx="370" ry="310" fill="url(#haze)"/>
  <g fill="#c7dfff">${stars.join('')}</g>
  <path d="${brackets}" fill="none" stroke="#b5d3ef" stroke-opacity=".6"/>
  <g font-family="Helvetica Neue, Helvetica, Arial, sans-serif">
    <path d="M72 143H102" stroke="#b5d3ef" stroke-width="1.5"/>
    <text x="118" y="151" fill="#c1ccd9" font-size="23">Hi, I'm</text>
    <g font-size="118" font-weight="500" letter-spacing="-6.5">
      <text x="66" y="269" fill="#f8f9fb">Dylan</text>
      <text x="66" y="379" fill="url(#steel)">Boyza</text>
    </g>
    <text x="72" y="432" fill="#c1ccd9" font-size="23">a software engineer at JPMorganChase</text>
    <path d="M72 519H1128" stroke="#b4cce5" stroke-opacity=".18"/>
    <g font-family="Menlo, SFMono-Regular, Consolas, monospace" font-size="14.5" letter-spacing="1.6">
      <circle cx="76" cy="556" r="3.5" fill="#7ee2b0"/>
      <text x="94" y="561" fill="#aebbd0">${signals}</text>
    </g>
    <path d="M13 45V19C33 18 33 46 13 45ZM35 45V19C53 18 53 32.5 35 32C55 31.5 55 46 35 45Z" transform="translate(996 540) scale(.5)" fill="none" stroke="#b5d3ef" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="1128" y="561" text-anchor="end" fill="#f2f4f7" font-size="16" font-weight="600" letter-spacing="-.4">dylan boyza</text>
  </g>
</svg>`;
await writeFile('assets/social-card.svg', svg);
await sharp(Buffer.from(svg))
  .png({ compressionLevel: 9 })
  .toFile('public/og-image.png');
