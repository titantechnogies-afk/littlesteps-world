# LittleSteps World

**Every Child. Every Achievement. Every Possibility.**

A free, offline-first learning and communication app for children with Down syndrome, autism and other support needs, including children who do not speak.
A humanitarian initiative by TitanTech (Pty) Ltd, South Africa. *(Working name, pending trademark checks.)*

> **Status: v0.10.0, early functional release (web / installable PWA).** Content is demonstration material. Therapists and teachers have given informal feedback; it has not had a formal review yet. See `docs/IMPLEMENTATION_CHECKLIST.md` for what is done and what is not.

## What works today

- **Interactive world map** with 10 learning worlds, Pip (an original companion character) and an original visual identity.
- **82 playable activities** (of 83 catalogued) across 9 engines: choice, memory, sequence, story, trace, music, colouring, drawing and movement. Games have no countdowns, no penalties and unlimited tries. Every game has hints, a pause/exit button and a spoken prompt that is also shown as text.
- **4 original stories** plus **personal stories** that caregivers write about the child's own day (with optional photos).
- **Content packs:** versioned, offline-installable vocabulary and stories. A sample South African everyday-words pack is included.
- **Music & movement:** a keyboard with instruments, drum pads, follow-the-lights songs, guided wiggle breaks and optional gentle generative background music.
- **Switch scanning** for children who use switches.
- **Talk board (AAC):** 24 categories and 557 word and picture cards (more come from packs), including chat, body/pain and sensory words, core words for building sentences, a pinned row of six core words, a word finder, a smaller board for beginners, typing to speak, and spoken output that works even when spoken instructions are off. It can be opened from every screen, including during games, and is never locked.
- **How to use:** a plain-language guide on the first screen and in Grown-ups, which can be read aloud.
- **What helps this child:** quick set-up by need (talks with pictures, calm and quiet, fewer things at once, bigger and clearer, slower speech, hard to hear, reading is hard, unsteady hands, short games, no confetti or movement, less food, uses a switch). A guide to 43 conditions suggests which to try; the condition picked is never stored.
- **Choose:** a grown-up offers two or three real things and the child points to one.
- **Get ready stories:** eight picture stories for the doctor, dentist, haircut, waiting, loud noises, changed plans, a new class and goodbyes.
- **Touch and See:** gentle cause and effect for children at the very start.
- **My Day:** a picture routine with First and Then, ready-made days, and steps with the family's own photos.
- **Visual timer** with a one-minute warning, and **Regulate**: choose how your body feels, try one of nine calming or movement ideas, then check how you feel now (nothing is saved).
- **Signs:** families add their own sign videos or pictures to talk cards. They stay on the device. The app ships no sign language or Makaton content of its own.
- **Personal talk cards:** caregivers can add a word, a phrase, an emoji, an optional photo and an optional voice recording.
- **Learner profiles:** no registration, and a nickname is enough. Guest play is available.
- **Adaptive learning** that can be explained: levels change one step at a time from recent practice, and every decision comes with a written reason. A caregiver can lock any level.
- **Achievement garden:** flowers, stars, butterflies and world certificates. There are no leaderboards and no streaks.
- **Grown-ups centre** behind a parent gate: learning plan, progress (in plain language), printable report/PDF, CSV export, talk-card editor, accessibility settings, encrypted backup and restore, full data deletion, and the content and licensing register.
- **Playable without reading:** questions, answers, games and worlds are spoken aloud. A Listen button on every menu reads the screen and lights up each picture, and tapping a picture says its name.
- **Background music:** an original, gentle music-box lullaby that drops lower while Pip talks. Turn it off with the 🎵 button on the map.
- **Early preview notice** on the opening screen until specialists have reviewed the activities.
- **Celebrations:** party poppers, confetti and clapping for right answers. There is no flashing, reduced movement shows a still version, and caregivers can turn it off.
- **Accessibility:** large targets, text size, high contrast, reduced motion, simple mode (list navigation and two choices), a calm theme for older learners, keyboard and switch-friendly focus order, no drag-and-drop anywhere, and speech-rate control.
- **Offline:** the whole app is one self-contained file. The service worker caches it for offline use once it is installed. No network calls are made.

## Run it

Requirements: Node 18+ and TypeScript 5+ (`tsc` on PATH). No npm dependencies.

```bash
npm run build      # compiles src/core (TypeScript) and bundles dist/index.html
npm test           # build + 54 unit tests (node:test)
npm run e2e        # browser tests: phone + tablet flows, every activity played to completion, voice, and support-feature tests
node scripts/store-assets.mjs   # regenerate app-store icon, feature graphic and screenshots
```

Open `dist/index.html` directly, or serve `dist/` over HTTPS to make it installable ("Add to Home Screen"). `dist/landing.html` is the public information page.

## Project layout

```
src/core/     TypeScript engine — content, game generators, adaptive engine, AAC,
              companion script, licensing gate, i18n, profiles (pure, testable)
src/ui/       app.js (screens), art.js (original SVG artwork), styles.css (design system)
src/site/     public landing page
packs/        bundled content packs (JSON)
store-assets/ app-store icon, feature graphic, screenshots
public/       PWA manifest, service worker, icons
scripts/      build scripts
tests/unit/   core tests     tests/e2e/   browser tests + screenshots
docs/         all project documentation
```

## Important decisions

- **Web PWA first, not React Native/Expo yet.** The build environment had no network access for packages. A dependency-free PWA also runs on Android, iOS and desktop today at no cost. The core engine is plain TypeScript with no DOM dependency, so it can move unchanged into an Expo app later. See `docs/SYSTEM_ARCHITECTURE.md`.
- **No Makaton content.** None is included until written permission and specialist review are in place. The licensing gate enforces this. See `docs/MAKATON_INTEGRATION_PLAN.md`.
- **Free forever.** There is no monetisation code of any kind.

Documentation index: see `docs/`.
