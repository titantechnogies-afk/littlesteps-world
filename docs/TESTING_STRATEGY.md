# Testing Strategy

## Automated (run on every change)
| Suite | Command | Count | Covers |
|---|---|---|---|
| Unit | `npm test` | 52 | Catalogue governance fields; every generator × every level × 200 seeds (exactly one correct answer, no duplicates); arithmetic and pattern correctness; sequence rules; adaptive engine (evidence threshold, gradual up/down, hints, caregiver lock, bounded history); recommendations; non-diagnostic wording; profiles hold no personal data; garden and certificates; CSV escaping; state migration; required AAC phrases and categories; sentence builder; custom cards; companion safety blocklist; story branches; Makaton gate; register integrity; i18n fallback and review gating |
| End-to-end | `npm run e2e` | 22 × 2 viewports | Real Chrome at phone 390×844 and tablet 1024×768: onboarding, map, worlds, a choice game with a wrong-then-right answer, hints, pause/exit, talk board mid-game, memory, sequencing, emotions, story with branch and question, garden, parent gate (wrong and right), all parent tabs, custom card, level lock, high contrast + simple mode, encrypted backup round trip, persistence after reload, **no network requests**, **no JS errors**. Screenshots saved to `tests/e2e/shots/` |

| Every activity | `node tests/e2e/games.mjs` | 77 | Opens and completes all 73 playable activities in real Chrome (choice rounds, memory boards, sequences, stories with branches, tracing, music follow-the-lights, colouring, drawing, movement). Checks that each grows exactly one flower. Also covers installing a content pack and using its cards, writing and reading a personal story, switch scanning moving focus, and no JS errors |

| Everyday support | `node tests/e2e/support.mjs` | 10 | Support choices, talk board with instructions off, typing to speak and its privacy between children, My Day, timer, calm corner, packs kept after reload |

Latest run (v0.5.1): **52/52 unit and 223/223 end-to-end passing.**

## Manual (before pilot)
- Screen readers: VoiceOver, TalkBack, NVDA. Switch Control.
- Real devices: an entry-level Android phone (2 GB RAM, Android 10), an older iPad, a Chromebook.
- Speech quality per platform and language. Voice availability on offline devices.
- PWA install and fully offline use (airplane mode) after install.
- Print/PDF report layout. Download behaviour on iOS.
- Photo and voice recording on iOS Safari and Android Chrome.

## Reviews
- Accessibility audit against WCAG 2.2 AA.
- Child privacy impact assessment (POPIA/GDPR) by a privacy professional.
- Security review: storage, backup crypto, content packs.
- Content review by specialists (see the curriculum document).
- Licensing verification against the register before every release.

## Pilot (Phase 9)
Consent-based, supported sessions with families and schools. Caregivers are present, a child can stop at any time, and observation notes are taken without recording children unless separately agreed.
