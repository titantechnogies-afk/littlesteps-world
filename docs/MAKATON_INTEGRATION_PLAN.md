# Makaton Integration Plan

## Current state (v0.1)
- **No Makaton signs, symbols or videos are included.** None were scraped, copied, invented or generated.
- The talk board and games use **original LittleSteps picture cards**, labelled in the app as "original pictures, not Makaton symbols".
- The register has a placeholder record `asset-makaton-placeholder`, which `canPublish()` blocks. Automated tests confirm it stays blocked.

## Technical readiness ("Makaton-ready")
Licensed assets will plug into the existing frameworks:
1. **Asset register** (`src/core/licensing.ts`): one record per symbol set or video batch, with source, copyright owner, licence terms, distribution permission, regions, permission reference, attribution, review status and the named specialist approver.
2. **Gate:** `canPublish(asset, region)` must pass. Otherwise the asset is never shown.
3. **AAC cards** gain optional `symbolAssetId` and `signVideoAssetId` fields. The card renders the licensed symbol and offers a "See the sign" button (video with replay, 0.5× slow motion and loop).
4. **Games:** "Sign to Picture" (#6) and story sign demonstrations use the same asset ids.
5. **Regional differences:** assets carry regions, because sign vocabularies differ between countries. South African usage must be confirmed with the licensor.
6. **Attribution** is shown on each screen that uses licensed content, as the licence requires.

## Process
1. Approach The Makaton Charity with the partnership proposal (kept privately, not in this public repository).
2. Agree scope: which vocabulary (start with about 100 core words in the 15 categories), formats, regions, attribution, review by licensed Makaton tutors, and update obligations.
3. Get **written permission**. Record the reference in the register.
4. Import the assets, then have a Makaton specialist review them in the app before release.
5. Publish only assets that pass the gate. Re-review whenever the licensor updates content.

**Decision needed from TitanTech:** who signs and leads the approach to The Makaton Charity. This is a licensing and legal step, so the development team has not contacted anyone.
