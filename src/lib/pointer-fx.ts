// One delegated pointer listener drives spotlight, magnetic, and tilt effects.
const EFFECTS = {
  spotlight: ['--mx', '--my'],
  magnetic: ['--tx', '--ty'],
  tilt: ['--rx', '--ry', '--gx', '--gy'],
} as const;

type Effect = keyof typeof EFFECTS;

export function initPointerFx() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    return () => {};
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const current: Record<Effect, HTMLElement | null> = {
    spotlight: null,
    magnetic: null,
    tilt: null,
  };
  let frame = 0;
  let pointer: PointerEvent | null = null;

  const claim = (effect: Effect, next: HTMLElement | null) => {
    const previous = current[effect];
    if (previous && previous !== next) {
      EFFECTS[effect].forEach((name) => previous.style.removeProperty(name));
    }
    current[effect] = next;
    return next;
  };

  const apply = () => {
    frame = 0;
    if (!pointer) return;
    const { clientX: x, clientY: y } = pointer;
    const target = pointer.target instanceof Element ? pointer.target : null;
    const find = (effect: Effect) =>
      claim(
        effect,
        target?.closest<HTMLElement>(`[data-${effect}]`) ?? null,
      );

    const lit = find('spotlight');
    if (lit) {
      const rect = lit.getBoundingClientRect();
      lit.style.setProperty('--mx', `${x - rect.left}px`);
      lit.style.setProperty('--my', `${y - rect.top}px`);
    }
    const pulled = reduced.matches ? claim('magnetic', null) : find('magnetic');
    if (pulled) {
      const rect = pulled.getBoundingClientRect();
      const tx = (x - rect.left - rect.width / 2) * 0.22;
      const ty = (y - rect.top - rect.height / 2) * 0.3;
      pulled.style.setProperty('--tx', `${tx.toFixed(1)}px`);
      pulled.style.setProperty('--ty', `${ty.toFixed(1)}px`);
    }
    const tilted = reduced.matches ? claim('tilt', null) : find('tilt');
    if (tilted) {
      const rect = tilted.getBoundingClientRect();
      const px = (x - rect.left) / rect.width;
      const py = (y - rect.top) / rect.height;
      tilted.style.setProperty('--rx', `${((0.5 - py) * 9).toFixed(2)}deg`);
      tilted.style.setProperty('--ry', `${((px - 0.5) * 11).toFixed(2)}deg`);
      tilted.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      tilted.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    }
  };

  const onMove = (event: PointerEvent) => {
    pointer = event;
    if (!frame) frame = window.requestAnimationFrame(apply);
  };
  const onLeave = () => {
    (Object.keys(EFFECTS) as Effect[]).forEach((effect) => claim(effect, null));
  };

  document.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  return () => {
    if (frame) window.cancelAnimationFrame(frame);
    document.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    onLeave();
  };
}
