# Repository guidance

This is a living document.
Keep it accurate as the project evolves, and correct or prune guidance that the code or a user decision has superseded.

- Use normal hyphens, never em dashes.
- Create local commits after changes, without agent co-author attribution.
- Push only when the user explicitly requests it.
- Never manually edit changelogs or files marked as generated.
- Keep this document concise, current, and deduplicated.
- In long Markdown documents, place each full sentence on its own line.
- Prefer quality, simplicity, robustness, scalability, and maintainability when choosing implementations.
- Reproduce bugs through the end-user experience before fixing them.
- Inspect desktop and mobile layouts in the browser after visual changes.
- Fix clearly visible UI defects and encountered lint or test failures, including flaky checks.
- Never spawn subagents or delegate work unless the user explicitly asks for subagents for the current task.
  Work directly by default; prior permission does not carry over to later tasks or follow-up prompts.
- Suggest a useful next step after completing a major task.

## Project conventions

- This is a React and TypeScript portfolio built with Vite and Tailwind CSS.
- Portfolio content lives in `src/data/portfolio.ts`; preserve factual accuracy and label unfinished projects honestly.
- Run `npm run lint` and `npm run build` before committing implementation changes.
- Respect reduced-motion preferences and maintain keyboard accessibility when adding animation or interaction.
- Preserve existing text unless the user requests copy changes or removal, including terminal output and text inside SVG assets.
- Write site copy in a plain, first-person voice: concrete and varied, with straight apostrophes, and no buzzword lists, stacked abstract triads, or grandiose labels.
- Keep the hero contour field in `AnimatedBackground.tsx`, with its shared terrain math in `src/lib/topography.mjs`; pause it offscreen, in hidden tabs, and for reduced motion.
- Use a dark theme only, spell the employer `JPMorganChase`, and keep the terminal visible without a disclosure.
- Keep projects visible and interactive.

## Design language

- The site is styled as an operator console: sharp-cornered `.panel` surfaces with corner ticks, Geist Mono labels, status LEDs, and an ice-blue accent.
- Shared tokens and primitives live in `src/styles/base.css`; chrome, hero, and section styles sit beside it and are imported in order by `src/index.css`.
- Console readouts must show real values, such as the live clock and cursor position; never invent metrics or statuses.
- Pointer effects are opt-in through `data-spotlight`, `data-magnetic`, and `data-tilt`, all driven by `src/lib/pointer-fx.ts`.
- Hero entrances and `Decode` text wait for the boot sequence through `src/lib/boot.ts`; the boot plays once per session and never under reduced motion.
- The projects section pins only when `PINNED_PROJECTS_QUERY` in `src/lib/motion.ts` matches; keep it identical to the media query in `src/styles/sections.css`.
- Keep the contact globe isolated in `Globe.tsx`, and pause it offscreen, in hidden tabs, and for reduced motion.

## UI SDK

- Dialogs, the command palette, tooltips, hover cards, and toasts use `@ui-sdk/react`, which is unstyled and in beta.
- Before using it, read `node_modules/@ui-sdk/react/docs/llms.txt` and the page for each component under `docs/components/`.
- Dialog roots render once in `App.tsx`; open them from anywhere with the shared controllers in `src/lib/overlays.ts`.
- Keep `@layer ui-sdk;` as the first line of `src/index.css` so project styles override the SDK's defaults.
- Run navigation and other follow-up actions after a modal dialog finishes closing, because it locks page scrolling while open.

## Visual assets

- Run `npm run assets:generate` to rebuild portrait variants, project screenshots, the globe land mask, and the social share image.
- Keep full-resolution sources in `assets/`; serve generated variants from `public/`.
- Project screenshot sources live in `assets/projects/`; list each one in the generator and in the project's `shots` in `src/data/portfolio.ts`.
- `src/data/land-mask.json` is generated; edit the generator instead.
- The hero and share card draw the same seeded terrain from `src/lib/topography.mjs`; edit the generator instead of generated image files.
