import { useEffect, useRef } from 'react';

interface AnimatedBackgroundProps {
  paused?: boolean;
  className?: string;
}

// Marching-squares segments for each corner case, as pairs of cell edges
// (0 top, 1 right, 2 bottom, 3 left).
const CASES: number[][][] = [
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

function makeRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Seeded improved Perlin noise, so the terrain is the same on every visit.
function makeNoise(seed: number) {
  const random = makeRandom(seed);
  const order = Array.from({ length: 256 }, (_, index) => index);
  for (let i = 255; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const perm = Uint8Array.from({ length: 512 }, (_, index) => order[index & 255]);
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const grad = (hash: number, x: number, y: number, z: number) => {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return (h & 1 ? -u : u) + (h & 2 ? -v : v);
  };
  return (x: number, y: number, z: number) => {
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

const AnimatedBackground = ({
  paused = false,
  className = '',
}: AnimatedBackgroundProps) => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const updatePlaybackRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    updatePlaybackRef.current?.();
  }, [paused]);

  useEffect(() => {
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    if (!scene || !canvas) return;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return;

    const noise = makeNoise(7);
    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );
    let reducedMotion = motionPreference.matches;
    let visible = true;
    let width = 0;
    let height = 0;
    let mobile = false;
    let field = new Float32Array(0);
    let animationFrame = 0;
    let previousTime = 0;
    let elapsed = 0;
    const pointer = { active: false, clientX: 0, clientY: 0 };
    // The cursor's peak eases toward the pointer and swells or settles smoothly.
    const peak = { x: 0, y: 0, strength: 0 };

    const draw = (delta = 0) => {
      context.clearRect(0, 0, width, height);
      const radius = mobile
        ? Math.min(width * 0.45, 300)
        : Math.min(width * 0.29, height * 0.49, 520);
      const centerX = width * (mobile ? 0.5 : 0.7);
      const centerY = height * (mobile ? 0.27 : 0.43);
      const reach = radius * 1.35;

      // Client coordinates are remapped every frame so scrolling cannot strand
      // the peak somewhere the cursor has already left.
      const rect = scene.getBoundingClientRect();
      const px = pointer.clientX - rect.left;
      const py = pointer.clientY - rect.top;
      const inside =
        pointer.active && px >= 0 && px <= width && py >= 0 && py <= height;
      if (inside && peak.strength < 0.01) {
        peak.x = px;
        peak.y = py;
      }
      if (inside) {
        const follow = 1 - Math.exp(-delta * 7);
        peak.x += (px - peak.x) * follow;
        peak.y += (py - peak.y) * follow;
      }
      peak.strength +=
        ((inside ? 1 : 0) - peak.strength) * (1 - Math.exp(-delta * 4));

      // Elevation is drifting noise, a broad central rise, and the cursor's peak.
      const cell = Math.max(4, radius / 70);
      const left = Math.max(0, centerX - reach);
      const top = Math.max(0, centerY - reach);
      const columns =
        Math.ceil((Math.min(width, centerX + reach) - left) / cell) + 1;
      const rows = Math.ceil((Math.min(height, centerY + reach) - top) / cell) + 1;
      if (field.length < columns * rows) field = new Float32Array(columns * rows);
      const time = elapsed * 0.035;
      const peakU = (peak.x - centerX) / radius;
      const peakV = (peak.y - centerY) / radius;
      for (let row = 0; row < rows; row += 1) {
        const v = (top + row * cell - centerY) / radius;
        for (let column = 0; column < columns; column += 1) {
          const u = (left + column * cell - centerX) / radius;
          let elevation =
            noise(u * 1.15, v * 1.15, time) +
            0.45 * noise(u * 2.4 + 7.1, v * 2.4 - 3.3, time * 1.6) +
            0.55 * Math.exp(-(u * u + v * v) / 0.5);
          if (peak.strength > 0.001) {
            const du = u - peakU;
            const dv = v - peakV;
            elevation +=
              0.34 * peak.strength * Math.exp(-(du * du + dv * dv) / 0.03);
          }
          field[row * columns + column] = elevation;
        }
      }

      // Marching squares traces each isoline; every fifth is an index contour.
      const interval = mobile ? 0.1 : 0.07;
      const minor = new Path2D();
      const major = new Path2D();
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
            const path = step % 5 === 0 ? major : minor;
            for (const [from, to] of segments) {
              path.moveTo(ex[from], ey[from]);
              path.lineTo(ex[to], ey[to]);
            }
          }
        }
      }
      context.lineWidth = mobile ? 0.8 : 1;
      context.strokeStyle = 'rgba(181, 211, 239, 0.12)';
      context.stroke(minor);
      context.strokeStyle = 'rgba(181, 211, 239, 0.26)';
      context.stroke(major);

      // Fade the terrain into the page so it never shows a hard edge.
      const vignette = context.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        reach,
      );
      vignette.addColorStop(0.5, '#000');
      vignette.addColorStop(1, 'transparent');
      context.globalCompositeOperation = 'destination-in';
      context.fillStyle = vignette;
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = 'source-over';
    };

    const canAnimate = () =>
      !pausedRef.current && !reducedMotion && visible && !document.hidden;
    const animate = (time: number) => {
      animationFrame = 0;
      if (!canAnimate()) return;
      const delta = previousTime
        ? Math.min((time - previousTime) / 1000, 0.04)
        : 0;
      previousTime = time;
      elapsed += delta;
      draw(delta);
      animationFrame = window.requestAnimationFrame(animate);
    };
    const updatePlayback = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      previousTime = 0;
      pointer.active = false;
      if (canAnimate()) animationFrame = window.requestAnimationFrame(animate);
    };
    updatePlaybackRef.current = updatePlayback;

    const resize = () => {
      const nextWidth = scene.clientWidth;
      const nextHeight = scene.clientHeight;
      if (!nextWidth || !nextHeight) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        width === nextWidth &&
        height === nextHeight &&
        canvas.width === Math.round(nextWidth * dpr)
      )
        return;
      width = nextWidth;
      height = nextHeight;
      mobile = width <= 760;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!canAnimate()) return;
      pointer.active = true;
      pointer.clientX = event.clientX;
      pointer.clientY = event.clientY;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') onPointerLeave();
    };
    const onMotionChange = () => {
      reducedMotion = motionPreference.matches;
      if (reducedMotion) {
        pointer.active = false;
        peak.strength = 0;
        draw();
      }
      updatePlayback();
    };

    const resizeObserver = new ResizeObserver(resize);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    });
    resizeObserver.observe(scene);
    intersectionObserver.observe(scene);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerEnd, { passive: true });
    window.addEventListener('pointercancel', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', updatePlayback);
    motionPreference.addEventListener('change', onMotionChange);
    resize();
    updatePlayback();

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave,
      );
      document.removeEventListener('visibilitychange', updatePlayback);
      motionPreference.removeEventListener('change', onMotionChange);
      updatePlaybackRef.current = null;
    };
  }, []);

  return (
    <div
      ref={sceneRef}
      className={`topography-scene ${className}`.trim()}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} />
    </div>
  );
};

export default AnimatedBackground;
