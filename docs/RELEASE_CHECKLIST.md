# Release Checklist

Nothing may be published publicly, and no paid service may be used, without explicit approval from TitanTech.

## Every release
- [ ] `npm test` and `npm run e2e` all green; screenshots reviewed
- [ ] `IMPLEMENTATION_CHECKLIST.md`, `GAME_CATALOGUE.md` (regenerated), `KNOWN_ISSUES.md` updated
- [ ] Licensing register verified; `canPublish()` passes for every asset shown
- [ ] No analytics, ads, trackers or third-party network calls (E2E check)
- [ ] Version bumped (`package.json`, `LS.VERSION`); service-worker cache key changes (automatic)

## Before the first public release
- [ ] Legal review of `CHILD_PRIVACY_POLICY.md` (POPIA Information Officer registered)
- [ ] Trademark and domain checks for the app name
- [ ] Specialist content review completed for every shipped activity (use `docs/SPECIALIST_REVIEW_CHECKLIST.md`)
- [ ] Accessibility audit (screen readers, switch access, contrast)
- [ ] Testing on low-end Android and older iPad, offline
- [ ] Afrikaans and isiZulu packs reviewed by human translators and specialists (or marked as later)
- [ ] App store assets: icon (from `public/icon.svg`), screenshots, description (no unverified claims)
- [ ] Store listings: "Designed for Families" / Kids category requirements checked
- [ ] Hosting chosen (free static hosting, e.g. GitHub Pages) — **needs approval**
- [ ] Support contact and data-deletion instructions published
