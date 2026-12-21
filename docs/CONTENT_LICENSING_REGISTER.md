# Content Licensing Register

_Generated from `src/core/licensing.ts`. The app's `canPublish()` gate uses these same records._

| ID | Asset | System | Owner | Licence | Distribution | Regions | Written permission | Review | Specialist approval | Shown to children (ZA) |
|---|---|---|---|---|---|---|---|---|---|---|
| asset-ui-original | LittleSteps UI, logo, Pip mascot, world map, faces, shapes (SVG/CSS) | original | TitanTech (Pty) Ltd | Proprietary — owned by TitanTech | allowed-free | * | Yes (Owner) | internal-review | No | Yes |
| asset-emoji-system | Emoji pictures (rendered by the device's own font) | system-font | Device font vendor (Apple, Google, Microsoft, etc.) | Rendered as text by the user's device; not redistributed | allowed-free | * | No | internal-review | No | Yes |
| asset-speech-system | Spoken words (device text-to-speech) | system-font | Device voice vendor | Generated on device; not redistributed | allowed-free | * | No | internal-review | No | Yes |
| asset-story-pip | Original stories and game text (Pip Finds a Friend, Kiki Brushes Her Teeth, Pip Goes Shopping, A Rainy Day Feeling) | original | TitanTech (Pty) Ltd | Proprietary — owned by TitanTech | allowed-free | * | Yes (Owner) | draft | No | Yes |
| asset-makaton-placeholder | Makaton symbols and sign videos (NOT YET LICENSED) | makaton | The Makaton Charity | None | none | — | No | draft | No | **Blocked**: No written permission recorded; Licence does not allow free distribution; Not licensed for region ZA; No specialist approval recorded; Review not complete; Attribution not agreed |

## Rules
1. Only original TitanTech artwork, device-rendered emoji/voices, or assets with verified redistribution rights may be used.
2. Licensed third-party assets (e.g. Makaton) need: written permission + reference, licence allowing free distribution, region coverage, agreed attribution, completed review, named specialist approval. Missing any one blocks the asset (enforced in code and tests).
3. No scraped, copied, invented or AI-generated signs or symbols — ever.
4. Emoji: the app bundles no emoji images; they are drawn by the user's device font. Before native release, decide whether to ship a licensed open emoji set (e.g. CC-BY Twemoji/OpenMoji, with attribution) for visual consistency, or replace with commissioned illustrations.
