# Moonlight (Next.js, App Router, JavaScript)

A 1:1 migration of the single-file Moonlight app. The CSS is the original stylesheet, byte for byte; the app logic is the original code, split into modules.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Structure

```
app/
  layout.js            root layout (metadata, viewport, Google Font link)
  page.js              server component: composes the shells + starts the engine
  globals.css          the original stylesheet, unchanged
components/            static markup shells (server components, no state)
  Splash.js  Sidebar.js  TopFilters.js  Feed.js
  BubbleOverlay.js     overlay markup (#fx) incl. canvas + CTA buttons
  AlienHedgehog.js     the 3D alien hedgehog (SVG rendered from lib/moonlight/hedgehogSvg.js)
  Panels.js            Drawer (messages/notifications), Modal sheet, Toast
  MoonlightEngine.js   'use client' – starts the engine in useEffect
data/
  seed.js              9 profiles + 26 seed posts
  categoriesMedia.js   7 categories, 71 sub-categories, exact lists,
                       SUBMAP/PSUB, and the generated 710 sample photos/clips
lib/moonlight/
  engine.js            the original app logic (state, feed, profiles, DMs, filters, samples)
  bubbleOverlay.js     bubble overlay: rise, pop, slash, reflow, gathering media, CTA, quills
  hedgehogSvg.js       the alien hedgehog artwork
```

## How it avoids SSR / hydration problems

- The shells render on the server as plain static markup. The engine (all `window`, `document`, `canvas`, pointer, `requestAnimationFrame`, `localStorage` and `<video>` code) only runs inside `useEffect`, so nothing browser-only executes during server rendering.
- React never re-renders the shells (no state or props), so the engine's DOM updates are never overwritten.
- `initMoonlight()` sets `window.__moonlightStarted`, so React Strict Mode's double effect in development can't attach listeners twice. After editing engine files in dev, do a full page reload.

## Notes

- The sample photos use picsum.photos and the clips use Google's public sample bucket, so they need an internet connection; failed media falls back to gradients and posters.
- Posts and profile edits are stored in `localStorage` (key `moonlight.v2`).
