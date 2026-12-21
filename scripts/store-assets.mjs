// Builds app-store presentation assets from the e2e screenshots and the original icon art.
import fs from "node:fs";
import { createRequire } from "node:module";
const sharp = createRequire(import.meta.url)("/opt/npm-tools/node_modules/sharp");
fs.mkdirSync("store-assets", { recursive: true });
const shots = { "phone-1-map": "phone-03-map.png", "phone-2-game": "phone-06-game-correct.png", "phone-3-talk": "phone-09-talk.png", "phone-4-garden": "phone-14-garden.png",
  "tablet-1-map": "tablet-03-map.png", "tablet-2-world": "tablet-04-world.png", "tablet-3-feelings": "tablet-12-emotions.png", "tablet-4-music": "games-virtual-keyboard.png", "tablet-5-parent": "tablet-16-parent-progress.png" };
for (const [name, f] of Object.entries(shots)) {
  const src = "tests/e2e/shots/" + f;
  if (fs.existsSync(src)) await sharp(src).png().toFile(`store-assets/${name}.png`);
}
global.window = {};
new Function("window", fs.readFileSync("src/ui/art.js", "utf8"))(global.window);
const pip = window.LSArt.pip({ size: 380, mood: "cheer" });
const feature = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFEBFF"/><stop offset="1" stop-color="#FFF8EC"/></linearGradient></defs>
<rect width="1024" height="500" fill="url(#g)"/><path d="M0 380 Q256 320 512 370 T1024 350 V500 H0Z" fill="#A9DB8A"/>
<g transform="translate(640 100) scale(.85)">${pip.replace(/<svg[^>]*>/, "<g>").replace("</svg>", "</g>")}</g>
<text x="60" y="210" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="64"><tspan fill="#2B7A37">Little</tspan><tspan fill="#F2706B">Steps</tspan><tspan fill="#4BA3E3"> World</tspan></text>
<text x="62" y="262" font-family="Arial, sans-serif" font-weight="700" font-size="26" fill="#2B2340">Every Child. Every Achievement. Every Possibility.</text>
<text x="62" y="306" font-family="Arial, sans-serif" font-size="22" fill="#5C5470">Free learning &amp; communication · no ads · works offline</text></svg>`;
await sharp(Buffer.from(feature)).png().toFile("store-assets/feature-graphic-1024x500.png");
await sharp("public/icon.svg").resize(1024, 1024).png().toFile("store-assets/icon-1024.png");
console.log("store assets:", fs.readdirSync("store-assets").length);
