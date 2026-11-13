import { useEffect, useRef } from 'react';
import landMask from '../data/land-mask.json';
import { profile } from '../data/portfolio';

// The beacon marks the middle of Pennsylvania, the location on the profile.
const HOME = { lat: 40.9, lon: -77.8 };
const RADIANS = Math.PI / 180;
const GLOBE_SCALE = 0.76;
const TILT = 6 * RADIANS;

const VERTEX_SHADER = `
attribute vec3 position;
attribute vec2 style;
uniform mat3 rotation;
uniform float pointScale;
varying float alpha;
void main() {
  vec3 p = rotation * position;
  float front = smoothstep(-0.3, 0.3, p.z);
  alpha = style.y * mix(0.13, 1.0, front);
  gl_Position = vec4(p.xy * ${GLOBE_SCALE.toFixed(2)}, 0.0, 1.0);
  gl_PointSize = style.x * pointScale * mix(0.72, 1.12, front);
}`;

const FRAGMENT_SHADER = `
precision mediump float;
varying float alpha;
void main() {
  float glow = smoothstep(0.5, 0.12, length(gl_PointCoord - 0.5)) * alpha;
  gl_FragColor = vec4(vec3(0.78, 0.89, 1.0) * glow, glow);
}`;

const toVector = (lat: number, lon: number, radius = 1) => [
  Math.cos(lat * RADIANS) * Math.sin(lon * RADIANS) * radius,
  Math.sin(lat * RADIANS) * radius,
  Math.cos(lat * RADIANS) * Math.cos(lon * RADIANS) * radius,
];

// Each point is x, y, z, size, alpha.
function buildGlobe() {
  const bits = Uint8Array.from(atob(landMask.bits), (char) =>
    char.charCodeAt(0),
  );
  const isLand = (lat: number, lon: number) => {
    const x = Math.min(
      landMask.width - 1,
      Math.floor(((lon + 180) / 360) * landMask.width),
    );
    const y = Math.min(
      landMask.height - 1,
      Math.floor(((90 - lat) / 180) * landMask.height),
    );
    const index = y * landMask.width + x;
    return (bits[index >> 3] >> (index & 7)) & 1;
  };
  const points: number[] = [];
  for (let lat = -87; lat <= 87; lat += 1.5) {
    const count = Math.max(1, Math.round(240 * Math.cos(lat * RADIANS)));
    for (let step = 0; step < count; step += 1) {
      const lon = -180 + (step / count) * 360;
      if (isLand(lat, lon)) points.push(...toVector(lat, lon), 1, 0.92);
    }
  }
  // A faint dotted graticule gives the oceans a wireframe surface.
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lon = -180; lon < 180; lon += 2.5) {
      points.push(...toVector(lat, lon), 0.55, 0.2);
    }
  }
  for (let lon = -180; lon < 180; lon += 30) {
    for (let lat = -82; lat <= 82; lat += 2.5) {
      points.push(...toVector(lat, lon), 0.55, 0.2);
    }
  }
  return new Float32Array(points);
}

// An orbit ring whose bright head and fading tail read as a satellite.
function buildOrbit() {
  const points: number[] = [];
  for (let step = 0; step < 420; step += 1) {
    const angle = (step / 420) * Math.PI * 2;
    const tail = Math.max(0, 1 - angle / 0.9) ** 2;
    points.push(
      Math.cos(angle) * 1.22,
      0,
      Math.sin(angle) * 1.22,
      0.55 + tail * 0.55,
      0.16 + tail * 0.84,
    );
  }
  return new Float32Array(points);
}

// Column-major rotation: yaw around Y, then pitch around X, then roll around Z.
function rotation(yaw: number, pitch: number, roll = 0) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const m = [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy];
  return new Float32Array([
    cr * m[0] - sr * m[1],
    sr * m[0] + cr * m[1],
    m[2],
    cr * m[3] - sr * m[4],
    sr * m[3] + cr * m[4],
    m[5],
    cr * m[6] - sr * m[7],
    sr * m[6] + cr * m[7],
    m[8],
  ]);
}

const Globe = () => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const beaconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    const beacon = beaconRef.current;
    if (!scene || !canvas || !beacon) return;
    const gl = canvas.getContext('webgl', { antialias: false });
    if (!gl) {
      scene.dataset.fallback = '';
      return;
    }

    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX_SHADER],
      [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      scene.dataset.fallback = '';
      return;
    }
    gl.useProgram(program);

    const globe = buildGlobe();
    const orbit = buildOrbit();
    const vertices = new Float32Array(globe.length + orbit.length);
    vertices.set(globe);
    vertices.set(orbit, globe.length);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    const style = gl.getAttribLocation(program, 'style');
    gl.enableVertexAttribArray(position);
    gl.enableVertexAttribArray(style);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(style, 2, gl.FLOAT, false, 20, 12);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const rotationUniform = gl.getUniformLocation(program, 'rotation');
    const pointScaleUniform = gl.getUniformLocation(program, 'pointScale');

    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );
    const home = toVector(HOME.lat, HOME.lon);
    let visible = false;
    let animationFrame = 0;
    let previousTime = 0;
    let elapsed = 0;
    let size = 0;
    let drag = 0;
    let dragVelocity = 0;
    let dragging = false;
    let lastPointerX = 0;

    const draw = () => {
      const sway = motionPreference.matches ? 0 : Math.sin(elapsed * 0.11) * 0.5;
      const yaw = -HOME.lon * RADIANS + sway + drag;
      const globeRotation = rotation(yaw, TILT);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(pointScaleUniform, canvas.width * 0.0021);
      gl.uniformMatrix3fv(rotationUniform, false, globeRotation);
      gl.drawArrays(gl.POINTS, 0, globe.length / 5);
      gl.uniformMatrix3fv(
        rotationUniform,
        false,
        rotation(-elapsed * 0.32, 22 * RADIANS, -16 * RADIANS),
      );
      gl.drawArrays(gl.POINTS, globe.length / 5, orbit.length / 5);

      // The beacon is DOM so its label stays crisp; hide it behind the limb.
      const [m0, m1, m2, m3, m4, m5, m6, m7, m8] = globeRotation;
      const x = m0 * home[0] + m3 * home[1] + m6 * home[2];
      const y = m1 * home[0] + m4 * home[1] + m7 * home[2];
      const z = m2 * home[0] + m5 * home[1] + m8 * home[2];
      beacon.style.opacity = String(Math.max(0, Math.min(1, z * 5)));
      beacon.style.transform = `translate(${((0.5 + x * GLOBE_SCALE * 0.5) * size).toFixed(1)}px, ${((0.5 - y * GLOBE_SCALE * 0.5) * size).toFixed(1)}px)`;
    };

    const canAnimate = () =>
      visible && !document.hidden && !motionPreference.matches;
    const animate = (time: number) => {
      animationFrame = 0;
      if (!canAnimate()) return;
      const delta = previousTime
        ? Math.min((time - previousTime) / 1000, 0.05)
        : 0;
      previousTime = time;
      elapsed += delta;
      if (!dragging) {
        // Released spins coast, then a spring returns the beacon to view.
        drag += dragVelocity * delta;
        dragVelocity += (-drag * 3.2 - dragVelocity * 2.6) * delta;
      }
      draw();
      animationFrame = window.requestAnimationFrame(animate);
    };
    const updatePlayback = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      previousTime = 0;
      if (canAnimate()) animationFrame = window.requestAnimationFrame(animate);
      else if (visible) draw();
    };

    const resize = () => {
      const nextSize = scene.clientWidth;
      if (!nextSize) return;
      size = nextSize;
      const pixels = Math.round(
        size * Math.min(window.devicePixelRatio || 1, 2),
      );
      if (canvas.width !== pixels) {
        canvas.width = pixels;
        canvas.height = pixels;
        gl.viewport(0, 0, pixels, pixels);
      }
      draw();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (motionPreference.matches) return;
      dragging = true;
      dragVelocity = 0;
      lastPointerX = event.clientX;
      canvas.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const delta = ((event.clientX - lastPointerX) / size) * 2.6;
      drag += delta;
      dragVelocity = delta * 60;
      lastPointerX = event.clientX;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const resizeObserver = new ResizeObserver(resize);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    });
    resizeObserver.observe(scene);
    intersectionObserver.observe(scene);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    document.addEventListener('visibilitychange', updatePlayback);
    motionPreference.addEventListener('change', updatePlayback);
    resize();

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('visibilitychange', updatePlayback);
      motionPreference.removeEventListener('change', updatePlayback);
    };
  }, []);

  return (
    <div ref={sceneRef} className="globe" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div ref={beaconRef} className="globe-beacon">
        <span className="globe-ping" />
        <span className="globe-label">{profile.location}</span>
      </div>
    </div>
  );
};

export default Globe;
