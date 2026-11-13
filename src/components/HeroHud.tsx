import { useEffect, useRef } from 'react';

const pad = (value: number) => String(Math.round(value)).padStart(4, '0');

// Live readouts and a cursor reticle; every value shown is real.
const HeroHud = () => {
  const hudRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const viewRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hud = hudRef.current;
    const clock = clockRef.current;
    const cursor = cursorRef.current;
    const view = viewRef.current;
    if (!hud || !clock || !cursor || !view) return;

    const time = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZoneName: 'short',
    });
    const tick = () => {
      clock.textContent = time.format(new Date());
    };
    const measure = () => {
      view.textContent = `${window.innerWidth} x ${window.innerHeight}`;
    };
    let frame = 0;
    let pointer: PointerEvent | null = null;
    const track = () => {
      frame = 0;
      if (!pointer) return;
      const rect = hud.getBoundingClientRect();
      const x = pointer.clientX - rect.left;
      const y = pointer.clientY - rect.top;
      const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
      hud.toggleAttribute('data-tracking', inside);
      if (!inside) return;
      hud.style.setProperty('--px', `${x.toFixed(1)}px`);
      hud.style.setProperty('--py', `${y.toFixed(1)}px`);
      cursor.textContent = `${pad(x)} ${pad(y)}`;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer = event;
      if (!frame) frame = window.requestAnimationFrame(track);
    };
    const onPointerLeave = () => hud.removeAttribute('data-tracking');

    tick();
    measure();
    const interval = window.setInterval(tick, 1000);
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    return () => {
      window.clearInterval(interval);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave,
      );
    };
  }, []);

  return (
    <div ref={hudRef} className="hero-hud" aria-hidden="true">
      <span className="hero-corner" data-corner="tl" />
      <span className="hero-corner" data-corner="tr" />
      <span className="hero-corner" data-corner="bl" />
      <span className="hero-corner" data-corner="br" />
      <span className="hero-reticle-x" />
      <span className="hero-reticle-y" />
      <span className="hero-reticle-box" />
      <dl className="hero-telemetry">
        <div>
          <dt>Local</dt>
          <dd>
            <span ref={clockRef} />
          </dd>
        </div>
        <div>
          <dt>View</dt>
          <dd>
            <span ref={viewRef} />
          </dd>
        </div>
        <div className="hero-telemetry-cursor">
          <dt>Cursor</dt>
          <dd>
            <span ref={cursorRef}>---- ----</span>
          </dd>
        </div>
      </dl>
    </div>
  );
};

export default HeroHud;
