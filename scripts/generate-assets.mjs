import { Buffer } from 'node:buffer';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { geoEquirectangular, geoPath } from 'd3-geo';
import sharp from 'sharp';
import { feature } from 'topojson-client';
import { createElevation, traceContours } from '../src/lib/topography.mjs';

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

// Share the hero's terrain at its first moment, as a still composition.
const elevationAt = createElevation();
const terrain = { x: 870, y: 292, radius: 285 };
const reach = terrain.radius * 1.35;
const cell = 4;
const left = Math.max(0, terrain.x - reach);
const top = Math.max(0, terrain.y - reach);
const columns = Math.ceil((Math.min(1200, terrain.x + reach) - left) / cell) + 1;
const rows = Math.ceil((Math.min(630, terrain.y + reach) - top) / cell) + 1;
const field = new Float32Array(columns * rows);
for (let row = 0; row < rows; row += 1) {
  for (let column = 0; column < columns; column += 1) {
    field[row * columns + column] = elevationAt(
      (left + column * cell - terrain.x) / terrain.radius,
      (top + row * cell - terrain.y) / terrain.radius,
      0,
    );
  }
}
const contours = { minor: [], major: [] };
traceContours(
  { field, columns, rows, cell, left, top, interval: 0.07 },
  (step, x1, y1, x2, y2) =>
    contours[step % 5 ? 'minor' : 'major'].push(
      `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`,
    ),
);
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
    <radialGradient id="terrainFade" gradientUnits="userSpaceOnUse" cx="${terrain.x}" cy="${terrain.y}" r="${reach}"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="floorFade" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#fff"/><stop offset=".92" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="terrainMask"><rect width="1200" height="630" fill="url(#terrainFade)"/></mask>
    <mask id="floorMask"><rect width="1200" height="630" fill="url(#floorFade)"/></mask>
    <radialGradient id="gridFade" cx=".5" cy=".42" r=".72"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="gridMask"><rect width="1200" height="630" fill="url(#gridFade)"/></mask>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#d5dde8"/><stop offset="1" stop-color="#8794a8"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#05070a"/>
  <path d="${gridLines.join('')}" stroke="#b0ccec" stroke-opacity=".05" mask="url(#gridMask)"/>
  <g mask="url(#floorMask)"><g mask="url(#terrainMask)" fill="none" stroke="#b5d3ef">
    <path d="${contours.minor.join('')}" stroke-opacity=".2"/>
    <path d="${contours.major.join('')}" stroke-opacity=".42"/>
  </g></g>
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
