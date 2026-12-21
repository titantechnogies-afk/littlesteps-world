// Builds dist/: one self-contained index.html (works offline once loaded) + PWA files.
import fs from "node:fs";
import { execSync } from "node:child_process";
execSync("node scripts/concat-core.mjs", { stdio: "inherit" });
const read = f => fs.readFileSync(f, "utf8");
const core = read("build/core.js"), art = read("src/ui/art.js"), app = read("src/ui/app.js"), css = read("src/ui/styles.css");
const packs = fs.readdirSync("packs").filter(f => f.endsWith(".json")).map(f => JSON.parse(read("packs/" + f)));
const html = read("src/ui/index.html")
  .replace("/*PACKS*/", () => "window.LS_BUILTIN_PACKS = " + JSON.stringify(packs).replace(/</g, "\\u003c") + ";")
  .replace("/*CSS*/", () => css).replace("/*CORE*/", () => core)
  .replace("/*ART*/", () => art).replace("/*APP*/", () => app);
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/index.html", html);
for (const f of fs.readdirSync("public")) fs.copyFileSync("public/" + f, "dist/" + f);
// Service worker cache version follows the content so updates roll out.
const hash = [...html].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
fs.writeFileSync("dist/sw.js", read("public/sw.js").replace("__VERSION__", hash));
// Public information page with Pip drawn from the same art module
globalThis.window = globalThis.window || {};
new Function("window", art)(globalThis.window);
fs.writeFileSync("dist/landing.html", read("src/site/landing.html").replace("/*PIP*/", () => globalThis.window.LSArt.pip({ size: 240, mood: "cheer" })));
console.log("dist/index.html", (html.length / 1024).toFixed(0) + " KB, cache", hash);
