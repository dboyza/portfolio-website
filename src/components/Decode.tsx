import { useEffect, useLayoutEffect, useRef } from 'react';
import { onBooted } from '../lib/boot';
import { reducedMotion } from '../lib/motion';

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789<>/[]{}#%=+';

type DecodeProps = {
  text: string;
  className?: string;
  delay?: number;
};

// Resolves text left to right behind a short frontier of shifting glyphs.
// Assistive tech reads the hidden copy; the animated copy is decorative.
const Decode = ({ text, className = '', delay = 0 }: DecodeProps) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const shownRef = useRef<HTMLSpanElement>(null);
  const edgeRef = useRef<HTMLSpanElement>(null);
  const restRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!reducedMotion()) return;
    if (shownRef.current) shownRef.current.textContent = text;
    if (restRef.current) restRef.current.textContent = '';
  }, [text]);

  useEffect(() => {
    const root = rootRef.current;
    const shown = shownRef.current;
    const edge = edgeRef.current;
    const rest = restRef.current;
    if (!root || !shown || !edge || !rest || reducedMotion()) return;

    let frame = 0;
    let timer = 0;
    const run = () => {
      const total = Math.min(1100, Math.max(420, text.length * 34));
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / total);
        const resolved = Math.floor(progress * text.length);
        const frontier = Math.min(text.length, resolved + 3);
        const beat = Math.floor(now / 42);
        let scrambled = '';
        for (let index = resolved; index < frontier; index += 1) {
          scrambled += /\s/.test(text[index])
            ? text[index]
            : GLYPHS[(index * 7 + beat * 13) % GLYPHS.length];
        }
        shown.textContent = text.slice(0, resolved);
        edge.textContent = scrambled;
        rest.textContent = text.slice(frontier);
        if (progress < 1) frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(run, delay);
      },
      { threshold: 0.2 },
    );
    const stopWaiting = onBooted(() => observer.observe(root));

    return () => {
      stopWaiting();
      observer.disconnect();
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      shown.textContent = '';
      edge.textContent = '';
      rest.textContent = text;
    };
  }, [text, delay]);

  return (
    <span ref={rootRef} className={`decode ${className}`.trim()}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        <span ref={shownRef} />
        <span ref={edgeRef} className="decode-edge" />
        <span key={text} ref={restRef} className="decode-rest">
          {text}
        </span>
      </span>
    </span>
  );
};

export default Decode;
