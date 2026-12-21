# Development Roadmap

Status key: ✅ done in v0.1 · 🟡 partly done · ⬜ not started

| Phase | Scope | Status |
|---|---|---|
| 1 Foundation | Repo, architecture, build, branding, design system, navigation, accessibility base, offline data | ✅ (web stack; see architecture note) |
| 2 Interactive world | World map, 10 worlds, Pip companion, shared activity components | ✅ |
| 3 Games | Reusable engine, 14 games plus a story and drawing studio, 3 difficulty levels, spoken instructions, progress, automated tests | ✅ |
| 4 Communication | Talk board, sentence builder, spoken vocabulary, personal cards (photo + voice), Makaton-ready licensing framework | ✅ (no Makaton content) |
| 5 Adaptive learning | Profiles, recommendations, gradual levels, caregiver overrides, achievement garden | ✅ |
| 6 Parent centre | Dashboard, assignments, reports (print/PDF, CSV), card editor, accessibility, backup/restore, delete | ✅ |
| 7 Expansion | More games (towards 50, then 100+), more stories, creative studio (music), Park & My World content, language packs, downloadable packs | 🟡 57 activities, 4 stories + personal stories, music, colouring, tracing, movement, content packs. Language packs and 100+ games remain |
| 8 Quality assurance | Unit + E2E done; formal accessibility audit, privacy impact assessment, security review, low-end device and screen-reader testing | 🟡 |
| 9 Pilot | Educator, SLT, OT and Makaton specialist review, consented family testing, fixes | ⬜ |
| 10 Distribution | Expo native builds, store submissions, public website, final privacy policy | ⬜ (needs approval: nothing is published or paid for without it) |

## Next milestones (proposed)
1. **v0.2 — Content review:** recruit 2–3 reviewers (SLT, special-needs teacher, parent of a child with DS). Revise wording, pictures and levels. Record approvals in the catalogue.
2. **v0.3 — Languages:** commission human Afrikaans and isiZulu translations of the UI and vocabulary, plus native-speaker audio.
3. **v0.4 — Expo port:** move `src/core` into an Expo app, with SQLite storage and recorded audio. Test on an entry-level Android phone.
4. **v0.5 — Towards 100:** about 45 more activities on the existing engines (ideas list in GAME_CATALOGUE.md), commissioned illustrations and music, and recorded audio packs.
5. **Makaton:** run in parallel and only after permission (see the integration plan).
