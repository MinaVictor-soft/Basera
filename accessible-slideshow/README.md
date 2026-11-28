# Photo Slideshow Maker (Phase 1, in progress)

Accessible, local-first PWA: photos + one audio file → MP4 slideshow.
No AI, accounts, backend, paid APIs or cloud processing.

## Run

```bash
npm install
npm run dev          # http://localhost:5173 (also on your LAN)
npm test             # unit + automated axe accessibility checks
npm run build        # type-check + production build + service worker
npm run preview      # serve the production build on port 4173
```

The service worker only runs in the production build, so test install/offline with `build` + `preview`.
Phones need HTTPS (or localhost) for PWA install: use a static host such as GitHub Pages / Netlify / Cloudflare Pages,
or a tunnel to your preview server.

## Structure

```
src/
  app/        App shell, hash router
  a11y/       Live-region announcer (announce("..."))
  i18n/       Arabic (default, RTL) + English strings, provider, t(key)
  components/ SkipLink, LanguageSwitch, UpdateNotice
  project/    Photo model (mergePhotos) + in-memory ProjectProvider
  screens/    HomeScreen, PhotosScreen
  pwa/        Service worker registration (opt-in updates)
  media/      Provisional exporter interface (no implementation yet)
  styles/     app.css
  test/       Vitest + Testing Library + axe
```

## Build order status

1. PWA skeleton and accessible home: done
2. Project state and photo selection: done (in memory only, not saved yet; Remove included)
3. Accessible ordered list and reorder (Move Up/Down): next
4-7. Not started

## Languages

Arabic is the default (right-to-left). English is available from the language button at the top.
The choice is remembered on the device; the browser's language setting is ignored on purpose.
All text is in `src/i18n/strings.ts`; adding a string to `ar` without `en` fails the build.
Use CSS logical properties (`inline-start`, `padding-inline`, ...) in any new styles so layouts mirror correctly.
