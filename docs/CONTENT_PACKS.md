# Content Packs

Packs add talk cards and stories without an app update. They are the offline distribution mechanism for regional vocabulary, language packs and (in future, once licensed) Makaton assets.

## Format (`littlesteps-pack`, JSON)
```json
{
  "format": "littlesteps-pack",
  "id": "za.titantech.everyday",
  "version": 1,
  "title": "South African everyday words",
  "language": "en", "region": "ZA",
  "review": "draft",
  "publisher": "TitanTech (Pty) Ltd",
  "licence": "Who owns it and how it may be shared",
  "cards":   [{ "id": "braai", "label": "braai", "speak": "a braai", "emoji": "🔥", "cat": "activities" }],
  "stories": [{ "id": "saturday-braai", "title": "Saturday Braai", "pages": [{ "text": "…", "emoji": "🔥" }] }]
}
```

## Rules (enforced by `validatePack` / `installPack`)
- The id must be reverse-domain style. The version must be a whole number of at least 1. A title and licence are required.
- The pack needs at least one card or story, with at most 500 cards and 50 stories. Text is trimmed to safe lengths.
- An unknown category falls back to **My cards**. Packs cannot add "Quick talk" cards.
- Ids are namespaced (`pack-<packid>-<id>`) so they never clash with built-in or caregiver content.
- **Versioning:** a newer version replaces an older one. The same version is ignored. An older version never overwrites a newer one.
- Packs carry a review status. The Grown-ups screen shows "Not yet reviewed" for anything not approved.
- Packs are stored on the device and survive backup and restore. Invalid stored packs are dropped when the app loads.

## Shipping packs
Files in `packs/` are bundled into the app as "Available" packs. Families or schools can also load a `.json` file from the Grown-ups → Content packs screen. A "Pack template" button produces a starter file.

## Future
- Media (recorded audio, illustrations) as zipped packs with resumable downloads, in the native app.
- Signed packs (publisher key) before any licensed content is distributed.
