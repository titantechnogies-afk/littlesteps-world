// E2E: every playable activity can be opened and completed; packs, personal stories, scanning.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("dist");
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": p.endsWith(".html") ? "text/html" : "application/octet-stream" }); fs.createReadStream(p).pipe(res);
}).listen(0);
const url = `http://127.0.0.1:${server.address().port}/index.html`;
fs.mkdirSync("tests/e2e/shots", { recursive: true });
let passes = 0, failures = 0;
const assert = (c, m) => { if (!c) throw new Error(m || "assertion failed"); };

const browser = await chromium.launch({ executablePath: fs.existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined });
const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
const errors = [];
page.on("pageerror", e => errors.push(e.message));
async function check(name, fn) {
  try { await fn(); passes++; console.log("  ✓", name); }
  catch (e) { failures++; console.log("  ✗", name, "—", e.message.split("\n")[0]); }
}
const shot = n => page.screenshot({ path: `tests/e2e/shots/games-${n}.png` });

await page.goto(url);
await page.click(".splash");
await page.click("[data-act=add]");
await page.fill("#np-name", "Lerato");
await page.click("[data-act=create]");
await page.waitForSelector(".map-wrap");

const acts = await page.evaluate(() => LSCore.playableActivities().map(a => ({ id: a.id, engine: a.engine, world: a.worldId })));
console.log(`\nEvery playable activity (${acts.length})`);
const shotOnce = new Set(["hidden-objects", "spot-difference", "clock-time", "coins", "social-choices", "take-away", "rhythm-match", "jigsaw", "sentence-builder-game", "word-building", "memory-numbers", "habitats", "expression-match", "opposites"]);

for (const a of acts) {
  await check(`${a.id} (${a.engine})`, async () => {
    await page.evaluate(() => LSApp.go(LSApp.screens.Map));
    await page.evaluate(id => LSApp.startActivity(id), a.id);
    const before = await page.evaluate(() => LSApp.profile().garden.flowers);
    if (a.engine === "choice") {
      for (let i = 0; i < 5; i++) {
        await page.waitForSelector(".choice");
        const r = await page.evaluate(() => LSApp.round());
        assert(r.choices.some(c => c.id === r.answerId), "answer present");
        if (i === 0 && shotOnce.has(a.id)) await shot(a.id);
        await page.click(`.choice[data-id="${r.answerId}"]`);
        await page.click("#next");
      }
    } else if (a.engine === "memory") {
      for (let b = 0; b < 2; b++) {
        await page.waitForSelector(".mem-card");
        const r = await page.evaluate(() => LSApp.round());
        if (b === 0 && shotOnce.has(a.id)) {
          await page.click(`[data-uid="${r.cards[0].uid}"]`);
          await shot(a.id + "-flip");
          const mate = r.cards.find(c => c.key === r.cards[0].key && c.uid !== r.cards[0].uid);
          await page.click(`[data-uid="${mate.uid}"]`);
        }
        for (const k of [...new Set(r.cards.map(c => c.key))]) {
          const pair = r.cards.filter(c => c.key === k);
          const matched = await page.$eval(`[data-uid="${pair[0].uid}"]`, e => e.classList.contains("matched"));
          if (matched) continue;
          await page.click(`[data-uid="${pair[0].uid}"]`); await page.click(`[data-uid="${pair[1].uid}"]`);
        }
        await page.click("#next");
      }
    } else if (a.engine === "sequence") {
      for (let b = 0; b < 3; b++) {
        await page.waitForSelector(".seq-opt");
        const r = await page.evaluate(() => LSApp.round());
        if (b === 0 && shotOnce.has(a.id)) await shot(a.id);
        for (const id of r.order) await page.click(`.seq-opt[data-id="${id}"]`);
        await page.click("#next");
      }
    } else if (a.engine === "story") {
      await page.waitForSelector(".story-scene");
      for (let guard = 0; guard < 20; guard++) {
        if (await page.$("[data-act=finish]")) { await page.click("[data-act=finish]"); break; }
        if (await page.$("[data-act=pick]")) { await page.click("[data-act=pick][data-i='0']"); continue; }
        if (await page.$("[data-act=answer]") && !(await page.$("[data-act=nextp]"))) {
          const n = await page.$$eval("[data-act=answer]", els => els.length);
          for (let k = 0; k < n; k++) { await page.click(`[data-act=answer][data-i='${k}']`); await page.waitForTimeout(1000); if (await page.$("[data-act=nextp], [data-act=finish]")) break; }
          continue;
        }
        await page.click("[data-act=nextp]");
      }
    } else if (a.engine === "trace") {
      for (let p = 0; p < 3; p++) {
        await page.waitForSelector(".trace-svg");
        const n = await page.$$eval("[data-act=dot]", e => e.length);
        if (p === 0) await shot(a.id);
        for (let i = 0; i < n; i++) { await page.$eval(`[data-act=dot][data-i="${i}"]`, e => e.dispatchEvent(new MouseEvent("click", { bubbles: true }))); }
        await page.waitForTimeout(1000);
      }
    } else if (a.engine === "touch") {
      await page.click(".touch-area", { position: { x: 90, y: 200 } }); await page.waitForTimeout(300); await page.focus(".touch-area"); await page.keyboard.press("Enter");
      assert(await page.locator(".touch-dot").count() === 2, "touch and switch both work"); await shot(a.id);
      await page.click("[data-act=doneSimple]");
    } else if (a.engine === "movement") {
      await page.waitForSelector("[data-act=nextMove]");
      await shot(a.id);
      for (let i = 0; i < 6; i++) await page.click("[data-act=nextMove]");
    } else if (a.engine === "music") {
      await page.waitForSelector(".mkey");
      await page.click("[data-act=song][data-v='Up the Scale']");
      for (let i = 0; i < 8; i++) await page.click(`.mkey[data-i="${i}"]`, { force: true });
      await shot(a.id);
      await page.click("[data-act=doneSimple]");
    } else if (a.engine === "colour") {
      await page.waitForSelector(".colour-svg");
      await page.click("[data-act=pc][data-v='#1E73D8']"); await page.$eval("[data-act=fill][data-r=sky]", e => e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
      await page.click("[data-act=pc][data-v='#2EA84A']"); await page.$eval("[data-act=fill][data-r=grass]", e => e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
      await page.click("[data-act=pc][data-v='#E53935']"); await page.$eval("[data-act=fill][data-r=roof]", e => e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
      await page.click("[data-act=pc][data-v='#FFD12E']"); await page.$eval("[data-act=fill][data-r=sun]", e => e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
      await shot(a.id);
      await page.click("[data-act=doneSimple]");
    } else if (a.engine === "draw") {
      await page.waitForSelector("canvas");
      await page.click("[data-act=finish]");
    }
    await page.waitForSelector(".result", { timeout: 10000 });
    const after = await page.evaluate(() => LSApp.profile().garden.flowers);
    assert(after === before + 1, `flower grew (${before}→${after})`);
  });
}

console.log("\nPacks, personal stories, scanning");
async function gate() {
  await page.evaluate(() => LSApp.go(LSApp.screens.Map));
  await page.click("[data-act=grownups]");
  const label = await page.textContent("label[for=gate-in]");
  const [x, y] = label.match(/\d+/g).map(Number);
  await page.fill("#gate-in", String(x * y)); await page.click("[data-act=gateGo]");
  await page.waitForSelector(".adult");
}
await check("install the South African pack and use its cards", async () => {
  await gate();
  await page.click("[data-act=tab][data-id=packs]");
  await page.click("[data-act=pkInstall]");
  await page.waitForSelector("text=Installed");
  await shot("packs");
  const st = await page.evaluate(() => LSApp.state());
  assert(st.packs.length === 1 && st.packs[0].cards.length === 16);
  await page.click("[data-act=leave]");
  await page.click(".talk-fab");
  await page.click("[data-tact=cat][data-id=people]");
  assert(await page.$("text=Gogo"), "pack card in people");
  await page.click("[data-tact=close]");
});
await check("create a personal story and read it", async () => {
  await gate();
  await page.click("[data-act=tab][data-id=stories]");
  await page.fill("#st-title", "Going to the dentist");
  await page.fill("#sp-t0", "Today we go to the dentist."); await page.fill("#sp-e0", "🦷");
  await page.fill("#sp-t1", "I sit in the big chair.");
  await page.click("[data-act=stSave]");
  await page.waitForSelector("text=Going to the dentist");
  await page.click("[data-act=leave]");
  await page.click("[data-act=world][data-id=story]");
  await page.waitForSelector("text=My stories");
  await shot("my-stories");
  await page.click("[data-act=mystory] >> text=Going to the dentist");
  await page.waitForSelector(".story-scene");
  assert((await page.textContent("#stxt")).includes("dentist"));
  await page.click("[data-act=nextp]");
  await page.click("[data-act=finish]");
  await page.waitForSelector(".result");
  await page.click("[data-act=home]");
  await page.click("[data-act=world][data-id=story]");
  await page.click("[data-act=mystory] >> text=Saturday Braai");
  await page.waitForSelector(".story-scene");
});
await check("switch scanning moves focus by itself", async () => {
  await gate();
  await page.click("[data-act=tab][data-id=access]");
  await page.selectOption("[data-set=scanSeconds]", "1");
  await page.check("[data-set=scan]");
  await page.click("[data-act=leave]");
  await page.waitForSelector(".map-wrap");
  await page.waitForTimeout(1300);
  const a1 = await page.evaluate(() => document.activeElement && document.activeElement.outerHTML.slice(0, 60));
  await page.waitForTimeout(1100);
  const a2 = await page.evaluate(() => document.activeElement && document.activeElement.outerHTML.slice(0, 60));
  assert(a1 !== a2, "focus moved");
  await shot("scanning");
  await page.keyboard.press("Space");
});
await check("no JavaScript errors", async () => { assert(!errors.length, errors.join(" | ")); });

await browser.close(); server.close();
console.log(`\n${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
