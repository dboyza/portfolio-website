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
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="haze"><stop stop-color="#172b48" stop-opacity=".48"/><stop offset="1" stop-color="#06080c" stop-opacity="0"/></radialGradient>
    <radialGradient id="bloom"><stop stop-color="#fff"/><stop offset=".12" stop-color="#d9ecff" stop-opacity=".8"/><stop offset=".5" stop-color="#9fcfff" stop-opacity=".1"/><stop offset="1" stop-color="#9fcfff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#06080c"/>
  <ellipse cx="875" cy="305" rx="370" ry="310" fill="url(#haze)"/>
  <g fill="#c7dfff">${stars.join('')}</g>
  <g font-family="Helvetica Neue, Helvetica, Arial, sans-serif">
    <text x="72" y="151" fill="#a6b0bf" font-size="23">Hi, I'm</text>
    <g fill="#f2f4f7" font-size="116" font-weight="500" letter-spacing="-6">
      <text x="66" y="269">Dylan</text>
      <text x="66" y="379">Boyza</text>
    </g>
    <text x="72" y="430" fill="#a6b0bf" font-size="23">a software engineer at JPMorganChase</text>
    <path d="M72 519H1128" stroke="#27313e"/>
    <text x="72" y="562" fill="#adc3db" font-size="17" letter-spacing=".4">MLOps<tspan fill="#52667d">&#160;&#160;/&#160;&#160;</tspan>AI/ML Platforms<tspan fill="#52667d">&#160;&#160;/&#160;&#160;</tspan>Cloud Infrastructure</text>
    <text x="1128" y="562" text-anchor="end" fill="#7f8d9f" font-size="15">dylan boyza</text>
  </g>
</svg>`;
await writeFile('assets/social-card.svg', svg);
await sharp(Buffer.from(svg))
  .png({ compressionLevel: 9 })
  .toFile('public/og-image.png');
