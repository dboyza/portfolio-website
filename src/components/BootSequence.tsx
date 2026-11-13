import { useEffect, useState } from 'react';
import { markBooted } from '../lib/boot';
import { reducedMotion } from '../lib/motion';

const STORAGE_KEY = 'boyzaos-booted';
const LINES = [
  'init starfield',
  'load profile: dylan boyza',
  'mount sections',
  'link command palette',
];

const shouldSkip = () => {
  try {
    return reducedMotion() || sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return true;
  }
};

// A short console boot shown once per session; any input skips it.
const BootSequence = () => {
  const [phase, setPhase] = useState(() => (shouldSkip() ? 'done' : 'run'));

  useEffect(() => {
    if (phase === 'done') {
      markBooted();
      return;
    }
    if (phase === 'leave') {
      const timer = window.setTimeout(() => setPhase('done'), 520);
      return () => window.clearTimeout(timer);
    }
    const finish = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        // Storage can be unavailable; the boot simply replays next visit.
      }
      markBooted();
      setPhase('leave');
    };
    const timer = window.setTimeout(finish, 1750);
    const events = ['keydown', 'pointerdown', 'wheel', 'touchstart'] as const;
    events.forEach((name) =>
      window.addEventListener(name, finish, { passive: true }),
    );
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, finish));
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div className="boot" data-phase={phase} aria-hidden="true">
      <div className="boot-log">
        <p className="boot-title">BoyzaOS</p>
        {LINES.map((line, index) => (
          <p
            key={line}
            className="boot-line"
            style={{ animationDelay: `${180 + index * 260}ms` }}
          >
            <span className="boot-ok">[ ok ]</span> {line}
          </p>
        ))}
        <p
          className="boot-line boot-ready"
          style={{ animationDelay: `${180 + LINES.length * 260}ms` }}
        >
          ready<span className="boot-caret" />
        </p>
      </div>
    </div>
  );
};

export default BootSequence;
