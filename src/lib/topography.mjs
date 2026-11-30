// Contour terrain shared by the hero canvas and the share card generator,
// so both draw the same seeded landscape.

// Marching-squares segments for each corner case, as pairs of cell edges
// (0 top, 1 right, 2 bottom, 3 left).
const CASES = [
  [],
  [[3, 2]],
  [[2, 1]],
  [[3, 1]],
  [[0, 1]],
  [
    [0, 1],
    [3, 2],
  ],
  [[0, 2]],
  [[0, 3]],
  [[0, 3]],
  [[0, 2]],
  [
    [0, 3],
    [1, 2],
  ],
  [[0, 1]],
  [[3, 1]],
  [[1, 2]],
  [[3, 2]],
  [],
];

function makeRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Seeded improved Perlin noise, so the terrain is the same on every visit.
function makeNoise(seed) {
  const random = makeRandom(seed);
  const order = Array.from({ length: 256 }, (_, index) => index);
  for (let i = 255; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const perm = Uint8Array.from({ length: 512 }, (_, index) => order[index & 255]);
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + (b - a) * t;
  const grad = (hash, x, y, z) => {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return (h & 1 ? -u : u) + (h & 2 ? -v : v);
  };
  return (x, y, z) => {
    const fx = Math.floor(x);
    const fy = Math.floor(y);
    const fz = Math.floor(z);
    const X = fx & 255;
    const Y = fy & 255;
    const Z = fz & 255;
    x -= fx;
    y -= fy;
    z -= fz;
    const u = fade(x);
    const v = fade(y);
    const w = fade(z);
    const A = perm[X] + Y;
    const B = perm[X + 1] + Y;
    const AA = perm[A] + Z;
    const AB = perm[A + 1] + Z;
    const BA = perm[B] + Z;
    const BB = perm[B + 1] + Z;
    return lerp(
      lerp(
        lerp(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u),
        lerp(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u),
        v,
      ),
      lerp(
        lerp(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u),
        lerp(
          grad(perm[AB + 1], x, y - 1, z - 1),
          grad(perm[BB + 1], x - 1, y - 1, z - 1),
          u,
        ),
        v,
      ),
      w,
    );
  };
}

// Elevation at (u, v), measured in field radii from the center: two octaves
// of drifting noise over a broad central rise.
export function createElevation(seed = 7) {
  const noise = makeNoise(seed);
  return (u, v, time) =>
    noise(u * 1.15, v * 1.15, time) +
    0.45 * noise(u * 2.4 + 7.1, v * 2.4 - 3.3, time * 1.6) +
    0.55 * Math.exp(-(u * u + v * v) / 0.5);
}

// Marching squares over a row-major grid of elevation samples. Each isoline
// segment is emitted with its level index, so callers can style index lines.
export function traceContours(
  { field, columns, rows, cell, left, top, interval },
  emit,
) {
  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column < columns - 1; column += 1) {
      const index = row * columns + column;
      const a = field[index];
      const b = field[index + 1];
      const c = field[index + columns + 1];
      const d = field[index + columns];
      const x = left + column * cell;
      const y = top + row * cell;
      const high = Math.max(a, b, c, d);
      for (
        let step = Math.ceil(Math.min(a, b, c, d) / interval);
        step * interval <= high;
        step += 1
      ) {
        const level = step * interval;
        const corners =
          (a > level ? 8 : 0) |
          (b > level ? 4 : 0) |
          (c > level ? 2 : 0) |
          (d > level ? 1 : 0);
        const segments = CASES[corners];
        if (!segments.length) continue;
        // Edge crossings in CASES order; unused entries are never read.
        const ex = [
          x + (cell * (level - a)) / (b - a),
          x + cell,
          x + (cell * (level - d)) / (c - d),
          x,
        ];
        const ey = [
          y,
          y + (cell * (level - b)) / (c - b),
          y + cell,
          y + (cell * (level - a)) / (d - a),
        ];
        for (const [from, to] of segments) {
          emit(step, ex[from], ey[from], ex[to], ey[to]);
        }
      }
    }
  }
}
