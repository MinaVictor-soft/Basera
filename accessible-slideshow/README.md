# Basera

Accessible, local-first PWA: photos + one audio file → MP4 slideshow.
No AI, accounts, backend, paid APIs or cloud processing.

**Live app**: https://minavictor-soft.github.io/Basera/ (auto-deployed from `main` via GitHub Actions on every push; see [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml))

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
  app/        App shell, hash router (home / photos / durations / audio)
  a11y/       Live-region announcer (announce("..."))
  i18n/       Arabic (default, RTL) + English strings, provider, t(key)
  components/ SkipLink, LanguageSwitch, UpdateNotice
  project/    Photo/Audio models, duration helpers, IndexedDB-backed ProjectProvider
  screens/    HomeScreen, PhotosScreen, DurationsScreen, AudioScreen
  pwa/        Service worker registration (opt-in updates)
  media/      Provisional exporter interface (no implementation yet)
  styles/     app.css
  test/       Vitest + Testing Library + axe
```

## Build order status

1. PWA skeleton and accessible home: done
2. Project state and photo selection: done (saved to IndexedDB; survives reload)
3. Accessible ordered list and reorder (Move Up/Down): done
4. Duration and audio selection: done, with two deliberate scope additions beyond the spec
   (confirmed with the project owner): multiple audio files (reorderable, like photos) instead
   of exactly one, and local persistence instead of in-memory-only.
   - Per-photo duration (0.5–60s) set with accessible +/− steppers, not native number spinners.
   - A default duration applies to newly added photos; "Apply to all photos now" applies it
     immediately to existing ones too.
   - Random durations: generate an independent random duration per photo within an adjustable range.
   - Photo thumbnails (decorative; the position/name text next to them is what screen readers read).
   - One or more local audio files can be chosen and reordered; each file's length is decoded
     in-browser (no upload), with a native `<audio controls>` preview player (accessible
     Play/Pause by default).
   - The combined audio length is shown next to the total slideshow length for easy comparison.
     When audio is chosen, no single photo's duration can push the total past that combined
     length; "Match"/"Randomize to match the audio files' length" set it automatically.
   - Match a chosen total (independent of any audio file) by spreading it evenly or randomly.
   - Advanced options (random range, match-a-total, per-photo list) are tucked behind a
     "More ways to set durations" disclosure so the default screen stays simple.
   - The whole project (photos, audio, durations) is saved to IndexedDB and restored on reload,
     so refreshing or reopening any screen resumes exactly where you left off.
5. Export spike (MP4, tested on real Android/iOS browsers): next
6-7. Not started

## Languages

Arabic is the default (right-to-left). English is available from the language button at the top.
The choice is remembered on the device; the browser's language setting is ignored on purpose.
All text is in `src/i18n/strings.ts`; adding a string to `ar` without `en` fails the build.
Use CSS logical properties (`inline-start`, `padding-inline`, ...) in any new styles so layouts mirror correctly.
