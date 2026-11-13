export const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Matches the CSS query that pins the project sequence.
export const PINNED_PROJECTS_QUERY =
  '(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)';

export const goTo = (hash: string) => {
  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;
  target.scrollIntoView();
  window.history.replaceState(null, '', hash);
};

export const runInTerminal = (command: string) => {
  goTo('#terminal');
  window.dispatchEvent(new CustomEvent('terminal:run', { detail: command }));
};

export const prettyUrl = (href: string) =>
  href.replace(/^(https?:\/\/(www\.)?|mailto:)/, '').replace(/\/$/, '');
