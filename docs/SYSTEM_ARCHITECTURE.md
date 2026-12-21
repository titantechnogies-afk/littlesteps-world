# System Architecture

## Platform decision (v0.1)
The brief prefers React Native + Expo + TypeScript + SQLite. During this build the environment could not install npm packages (no network), so Expo, React Native, expo-sqlite, i18next and similar libraries **were not used**.

v0.1 is therefore a **dependency-free Progressive Web App**:

| Need | v0.1 solution | Planned native path |
|---|---|---|
| Cross-platform (Android, iOS, tablets, web) | One responsive web app, installable as a PWA | Expo app sharing `src/core` |
| Typed engine | `src/core/*.ts`, strict TypeScript, no DOM | Same files, imported as modules |
| Offline storage | `localStorage` (JSON state), in-memory fallback | expo-sqlite / IndexedDB for media |
| Secure storage | WebCrypto AES-256-GCM encrypted backups | expo-secure-store |
| Speech | Web Speech API (device voices) | expo-speech + recorded audio packs |
| Audio/video | WebAudio tones, MediaRecorder for caregiver voice | expo-av |
| Offline cache | Service worker (`public/sw.js`) | Bundled assets + download manager |

**Why this is a sound interim choice:** the cost is zero, it runs on almost any device today, and the core logic (about 1,100 lines of TypeScript) has no UI dependency, so it can move into Expo unchanged. **Known limits:** iOS Safari limits storage and speech voices, there is no app-store presence yet, and localStorage is capped at about 5 MB (photos are resized to 240px).

## Module separation
```
src/core/rng.ts         seeded randomness (reproducible rounds)
src/core/content.ts     worlds, 50-activity catalogue (governance schema), content banks
src/core/games.ts       game engine: generators → rounds for choice/memory/sequence engines
src/core/games2.ts      second-wave games, trace paths, colouring pages, movement steps
src/core/packs.ts       content-pack validation, install/update/remove, version rules
src/core/adaptive.ts    rules-based adaptive engine + recommendations (explainable)
src/core/aac.ts         communication vocabulary, sentence builder, custom cards
src/core/companion.ts   Pip's approved script, safety blocklist, break rule, story content
src/core/licensing.ts   asset register + canPublish() licensing gate
src/core/i18n.ts        language packs with review status, t(), fallback
src/core/profile.ts     learner profiles, settings, sessions, CSV, migration
src/ui/art.js           original SVG artwork (Pip, faces, shapes, map, garden, icon)
src/ui/app.js           screens, router, speech, talk board, parent centre, backup
src/ui/styles.css       design system tokens and components
```
The core compiles to one global script (`LSCore`). The build inlines core, art, app and CSS into a single `dist/index.html`.

## Data model (on device)
`AppState { version, activeId, profiles[] }`, where each `Profile` holds a nickname, avatar, Pip style, settings, assigned activities, goals, per-game progress (level, caregiver lock, last 30 rounds), words practised, garden and custom cards. There is no date of birth, surname, photo of the child, email or location. `migrateState()` makes old or partial data safe.

## Game engine
Each activity is a generator `(level, rng) → Round`, or uses a dedicated engine (story, trace, music, colour, draw, movement). Three round-based engines render generated rounds:
- **choice** (tap one of 2–4 cards). Used by 11 games.
- **memory** (pairs).
- **sequence** (tap steps in order).

A new game needs one generator function and one catalogue entry. Drag-and-drop is deliberately not used, so every game works with tap, keyboard and switch scanning.

## Design system
- Colours: sun `#FFC845`, leaf `#3FA34D`, sky `#4BA3E3`, coral `#F2706B`, plum `#7A5AA6`, cream `#FFF8EC`, ink `#2B2340`.
- Type: system rounded font stack, weight 800–900 for headings.
- Shape: 22–32px radii, chunky "pressable" shadow.
- Minimum target: 72px (choices are larger).
- Themes: bright, calm (older learners), high contrast. Reduced-motion mode is available.

## Future backend (optional)
Node.js + PostgreSQL only for content distribution (language and media packs) and opt-in classroom features. It is never required for learning or communication.
