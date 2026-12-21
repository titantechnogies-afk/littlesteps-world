# Implementation Checklist (v0.3.2)

States: **planned** · **in development** · **implemented** (built, checked by hand) · **tested** (automated tests) · **validated** (independent specialist/user validation). **Nothing is validated yet.**

## Acceptance requirements (brief §23)
| Requirement | State | Evidence |
|---|---|---|
| Professionally designed interactive learning world | implemented | Map, 10 worlds, Pip, landing page; screenshots in `tests/e2e/shots/`, `store-assets/` |
| Original characters and illustrations | implemented | `src/ui/art.js`: Pip and accessories, emotion faces with skin tones, shapes, clock, coins, map, garden, colouring line art, icon. Item pictures use device emoji (see Known Issues) |
| At least 10 complete educational games | tested | **57 of 58 catalogued activities are playable.** E2E opens and completes every one (`tests/e2e/games.mjs`) |
| Working communication board | tested | E2E talk board mid-game; pack cards appear |
| Working sentence builder | tested | Unit + E2E |
| Spoken vocabulary | implemented | Device speech; per-device checks still to do |
| Personalised learner profiles | tested | Unit + E2E |
| Adaptive learning | tested | 7 unit tests; E2E level lock |
| Parent and caregiver settings | tested | E2E gate and every tab |
| Progress tracking | tested | E2E: every activity grows exactly one flower and records progress |
| Accessibility controls | tested | E2E: high contrast, simple mode, switch scanning. Manual screen-reader audit **not done** |
| Offline functionality | implemented | Single-file app + service worker; E2E confirms no network requests. Offline test on real devices **not done** |
| Extensible licensed-content framework | tested | Licensing gate + content packs with validation and version control |
| Comprehensive automated tests | tested | 48 unit, 105 end-to-end |
| Clear installation instructions | implemented | README |

## Activities by engine (playable)
| Engine | Count | Activities |
|---|---|---|
| Choice | 38 | animal sounds, picture–word, object naming, word puzzles, find number, counting ×2, shapes, colours, patterns, adding, taking away, supermarket, letters, phonics, sight words, sounds, hidden objects, puzzle gap, sorting, number sequences, spot the difference, feelings, face match, social choices, school bag, safety signs, asking for help, claps, instruments, habitats, weather, community helpers, transport, clock, coins, body parts, big & small |
| Sequence | 7 | sentence builder, word building, story order, morning routine, dressing, tooth brushing, handwashing |
| Memory | 2 | picture memory, number–dots memory |
| Story | 4 | Pip Finds a Friend, Kiki Brushes Her Teeth, Pip Goes Shopping, A Rainy Day Feeling (plus caregiver and pack stories) |
| Trace | 2 | finger tracing (5 paths), letter tracing (6 letters); tapping the dots also works |
| Music | 1 | keyboard with 4 instruments, 4 drum pads and 3 follow-the-lights songs (traditional melodies) |
| Colour | 1 | 3 tap-to-fill colouring pages |
| Draw | 1 | drawing studio |
| Movement | 1 | 6-step guided wiggle break (each step can be done sitting) |
| **Planned** | 1 | Sign to Picture: **blocked until Makaton is licensed** |

## Other features
| Feature | State |
|---|---|
| Caregiver personal stories (text, emoji, optional photos) | tested |
| Content packs: validate, install, update, never downgrade, remove; sample South African pack | tested |
| Original generative background music (off by default) | implemented |
| Switch scanning with adjustable speed | tested |
| Downloads through the artifact capability, with a copy-text fallback | implemented |
| Public informational landing page | implemented |
| App store assets (icon, feature graphic, 9 screenshots) | implemented |
| Afrikaans / isiZulu | planned (need human translators) |
| Expo native apps | planned (package installs unavailable here) |
| Recorded human audio | planned |
