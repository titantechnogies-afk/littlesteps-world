// Generates docs/GAME_CATALOGUE.md and docs/CONTENT_LICENSING_REGISTER.md from the core data,
// so documentation never drifts from what the app actually contains.
import fs from "node:fs";
import vm from "node:vm";
const ctx = {}; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync("build/core.js", "utf8"), ctx);
const L = ctx.LSCore;
const world = id => L.WORLDS.find(w => w.id === id).name;
const playable = L.playableActivities();

let g = `# Game Catalogue\n\n_Generated from \`src/core/content.ts\` by \`scripts/gen-docs.mjs\` — do not edit by hand._\n\n`;
g += `**${L.CATALOGUE.length} planned activities · ${playable.length} playable · 0 independently validated · 0 specialist-approved.**\n\n`;
g += `Status meanings: *planned* (designed, not built) · *implemented* (built and checked by hand) · *tested* (built and covered by automated tests) · *validated* (approved by independent specialists — none yet).\n\n`;
g += `| # | Activity | World | Engine | Objective | Status |\n|---|---|---|---|---|---|\n`;
for (const a of L.CATALOGUE) g += `| ${a.number} | ${a.title} | ${world(a.worldId)} | ${a.engine} | ${a.objective} | ${a.status} |\n`;
g += `\n## Every playable game provides\n- A defined learning objective (above) and spoken + written instructions\n- 3 difficulty levels, or 5 in the newer games (2 → 3 → 4 choices, larger number ranges, longer sequences)\n- Hints (\"Help me\" highlights the answer; automatic after 2 tries), unlimited attempts, gentle feedback\n- Pause/exit at any time; no countdowns; tap, keyboard and switch access (no drag-and-drop)\n- Per-learner progress tracking and adaptive levels with caregiver override\n\n## Towards 100+\nThe engine types (choice, memory, sequence, draw, story) cover all 50 planned activities. Ideas beyond 50: money recognition, telling the time, clothes for the weather, road safety, kitchen helpers, body parts, opposites, rhyming, positional words (in/on/under), musical turn-taking, community places, recycling sort, feelings check-in, greeting practice, and more stories about routines.\n`;
fs.writeFileSync("docs/GAME_CATALOGUE.md", g);

let r = `# Content Licensing Register\n\n_Generated from \`src/core/licensing.ts\`. The app's \`canPublish()\` gate uses these same records._\n\n`;
r += `| ID | Asset | System | Owner | Licence | Distribution | Regions | Written permission | Review | Specialist approval | Shown to children (ZA) |\n|---|---|---|---|---|---|---|---|---|---|---|\n`;
for (const a of L.ASSET_REGISTER) {
  const c = L.canPublish(a, "ZA");
  r += `| ${a.id} | ${a.title} | ${a.system} | ${a.copyrightOwner} | ${a.licence} | ${a.distribution} | ${a.regions.join(", ") || "—"} | ${a.writtenPermission ? "Yes (" + a.permissionRef + ")" : "No"} | ${a.review} | ${a.specialistApproved ? a.specialistName : "No"} | ${c.ok ? "Yes" : "**Blocked**: " + c.problems.join("; ")} |\n`;
}
r += `\n## Rules\n1. Only original TitanTech artwork, device-rendered emoji/voices, or assets with verified redistribution rights may be used.\n2. Licensed third-party assets (e.g. Makaton) need: written permission + reference, licence allowing free distribution, region coverage, agreed attribution, completed review, named specialist approval. Missing any one blocks the asset (enforced in code and tests).\n3. No scraped, copied, invented or AI-generated signs or symbols — ever.\n4. Emoji: the app bundles no emoji images; they are drawn by the user's device font. Before native release, decide whether to ship a licensed open emoji set (e.g. CC-BY Twemoji/OpenMoji, with attribution) for visual consistency, or replace with commissioned illustrations.\n`;
fs.writeFileSync("docs/CONTENT_LICENSING_REGISTER.md", r);
console.log("docs generated");
