// End-to-end tests in a real browser (Playwright + Chrome). Saves screenshots to tests/e2e/shots/.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("dist");
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  const type = { ".html": "text/html", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" }[path.extname(p)] || "application/octet-stream";
  res.writeHead(200, { "content-type": type }); fs.createReadStream(p).pipe(res);
}).listen(0);
const url = `http://127.0.0.1:${server.address().port}/index.html`;
fs.mkdirSync("tests/e2e/shots", { recursive: true });

let failures = 0, passes = 0;
async function check(name, fn) {
  try { await fn(); passes++; console.log("  ✓", name); }
  catch (e) {
    failures++;
    const where = curPage ? await curPage.evaluate(() => (document.querySelector("main") || {}).className + " | " + (document.querySelector(".overlay") ? "overlay open" : "")).catch(() => "") : "";
    console.log("  ✗", name, "\n    ", e.message.split("\n").slice(0, 3).join(" / "), "\n     screen:", where);
  }
}
function assert(c, m) { if (!c) throw new Error(m || "assertion failed"); }

let curPage = null;
const browser = await chromium.launch({ executablePath: fs.existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined });

for (const vp of [{ name: "tablet", width: 1024, height: 768 }, { name: "phone", width: 390, height: 844 }]) {
  console.log(`\n${vp.name} ${vp.width}x${vp.height}`);
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  curPage = page;
  const errors = [];
  page.on("pageerror", e => errors.push(e.message + " @ " + (e.stack || "").split("\n").slice(1, 3).join(" ")));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  const shot = n => page.screenshot({ path: `tests/e2e/shots/${vp.name}-${n}.png` });
  await page.goto(url);

  await check("splash shows brand", async () => {
    await page.waitForSelector(".splash");
    assert((await page.textContent("h1")).includes("Little"));
    await shot("01-splash");
    await page.click(".splash");
  });
  await check("create a learner without personal data", async () => {
    await page.click("[data-act=add]");
    await page.fill("#np-name", "Thandi");
    await page.click("[data-act=av][data-v='🐼']");
    await shot("02-new-profile");
    await page.click("[data-act=create]");
    await page.waitForSelector(".map-wrap");
    await page.waitForTimeout(300);
    await shot("03-map");
    const st = await page.evaluate(() => LSApp.state());
    assert(st.profiles.length === 1 && st.profiles[0].name === "Thandi");
  });
  await check("all 10 worlds are on the map", async () => {
    assert((await page.$$(".world-node")).length === 10);
  });
  await check("world screen lists playable games", async () => {
    await page.click("[data-act=world][data-id=numbers]");
    await page.waitForSelector(".game-card");
    assert((await page.$$(".game-card")).length >= 6);
    await shot("04-world");
  });
  await check("choice game: wrong answer is gentle, right answer advances, session grows a flower", async () => {
    await page.click("[data-act=play][data-id=count-fruit]");
    await page.waitForSelector(".choice");
    await shot("05-game");
    for (let i = 0; i < 5; i++) {
      const r = await page.evaluate(() => LSApp.round());
      if (i === 0) {
        const wrong = r.choices.find(c => c.id !== r.answerId);
        await page.click(`.choice[data-id="${wrong.id}"]`);
        assert(await page.$eval(`.choice[data-id="${wrong.id}"]`, e => e.classList.contains("tried")), "wrong card marked gently");
        assert(await page.isHidden("#next"), "no advance on wrong answer");
        await page.click(`.choice[data-id="${r.answerId}"]`);
        await shot("06-game-correct");
      } else {
        await page.click(`.choice[data-id="${r.answerId}"]`);
      }
      await page.click("#next");
    }
    await page.waitForSelector(".result");
    await shot("07-result");
    const p = await page.evaluate(() => LSApp.profile());
    assert(p.garden.flowers === 1, "one flower");
    assert(p.progress["count-fruit"].rounds === 5, "5 rounds recorded");
    assert(p.progress["count-fruit"].history[0].firstTry === false, "first round not first-try");
  });
  await check("hint highlights the answer", async () => {
    await page.click("[data-act=again]");
    await page.waitForSelector(".choice");
    await page.click("[data-act=hint]");
    const r = await page.evaluate(() => LSApp.round());
    assert(await page.$eval(`.choice[data-id="${r.answerId}"]`, e => e.classList.contains("glow")));
  });
  await check("pause and exit immediately", async () => {
    await page.click("[data-act=pause]");
    await page.waitForSelector(".overlay");
    await shot("08-pause");
    await page.click("[data-act=exitGame]");
    await page.waitForSelector(".world-hero");
  });
  await check("talk board opens during a game and builds a sentence", async () => {
    await page.click("[data-act=play][data-id=shape-find]");
    await page.waitForSelector(".choice");
    await page.click(".talk-fab");
    await page.waitForSelector(".talk");
    await page.click("[data-tact=cat][data-id=want]");
    await page.click("[data-tact=card][data-id=want-iwant]");
    await page.click("[data-tact=cat][data-id=food]");
    await page.click("[data-tact=card][data-id=food-apple]");
    assert((await page.$$(".strip .chip")).length === 2);
    await shot("09-talk");
    await page.click("[data-tact=close]");
    assert(await page.$(".choice"), "game still there under the talk board");
  });
  await check("memory game can be completed", async () => {
    await page.click("[data-act=pause]"); await page.click("[data-act=exitGame]");
    await page.click("[data-act=home]");
    await page.click("[data-act=world][data-id=galaxy]");
    await page.click("[data-act=play][data-id=memory-pictures]");
    for (let b = 0; b < 2; b++) {
      await page.waitForSelector(".mem-card");
      const r = await page.evaluate(() => LSApp.round());
      const keys = [...new Set(r.cards.map(c => c.key))];
      for (const k of keys) {
        const pair = r.cards.filter(c => c.key === k);
        await page.click(`[data-uid="${pair[0].uid}"]`);
        await page.click(`[data-uid="${pair[1].uid}"]`);
      }
      if (b === 0) await shot("10-memory");
      await page.click("#next");
    }
    await page.waitForSelector(".result");
  });
  await check("sequencing game can be completed", async () => {
    await page.click("[data-act=home]");
    await page.click("[data-act=world][data-id=village]");
    await page.click("[data-act=play][data-id=handwashing]");
    for (let b = 0; b < 3; b++) {
      await page.waitForSelector(".seq-opt");
      const r = await page.evaluate(() => LSApp.round());
      for (const id of r.order) await page.click(`.seq-opt[data-id="${id}"]`);
      if (b === 0) await shot("11-sequence");
      await page.click("#next");
    }
    await page.waitForSelector(".result");
  });
  await check("emotion game renders original faces", async () => {
    await page.click("[data-act=home]");
    await page.click("[data-act=world][data-id=feelings]");
    await page.click("[data-act=play][data-id=emotion-find]");
    await page.waitForSelector(".choice svg");
    await shot("12-emotions");
    await page.click("[data-act=pause]"); await page.click("[data-act=exitGame]");
  });
  await check("story can be read to the end", async () => {
    await page.click("[data-act=home]");
    await page.click("[data-act=world][data-id=story]");
    await page.click("[data-act=play][data-id=story-pip]");
    await page.waitForSelector(".story-scene");
    await shot("13-story");
    await page.click("[data-act=nextp]"); await page.click("[data-act=nextp]");
    await page.click("[data-act=pick][data-i='0']");
    await page.click("[data-act=nextp]"); await page.click("[data-act=nextp]");
    await page.click("[data-act=answer][data-i='0']");
    await page.waitForSelector("[data-act=nextp]");
    await page.click("[data-act=nextp]");
    await page.click("[data-act=finish]");
    await page.waitForSelector(".result");
  });
  await check("garden shows earned flowers", async () => {
    await page.click("[data-act=garden]");
    await page.waitForSelector(".garden-scene");
    const p = await page.evaluate(() => LSApp.profile());
    assert(p.garden.flowers === 4, "4 sessions → 4 flowers, got " + p.garden.flowers);
    await page.click("[data-act=pacc][data-v=crown]");
    await shot("14-garden");
  });
  await check("parent gate blocks wrong answers and allows the right one", async () => {
    await page.click("[data-act=grownups]");
    await page.waitForSelector("#gate-in");
    await page.fill("#gate-in", "1");
    await page.click("[data-act=gateGo]");
    assert(await page.$("#gate-in"), "still gated");
    const label = await page.textContent("label[for=gate-in]");
    const [a, b] = label.match(/\d+/g).map(Number);
    await page.fill("#gate-in", String(a * b));
    await page.click("[data-act=gateGo]");
    await page.waitForSelector(".adult");
    await shot("15-parent");
  });
  await check("parent centre: progress, plan, cards, access, privacy, content tabs", async () => {
    for (const t of ["plan", "progress", "cards", "access", "privacy", "content", "about"]) {
      await page.click(`[data-act=tab][data-id=${t}]`);
      await page.waitForSelector(".adult-main .card");
      if (["progress", "content", "access"].includes(t)) await shot("16-parent-" + t);
    }
  });
  await check("caregiver can add a personal talk card", async () => {
    await page.click("[data-act=tab][data-id=cards]");
    await page.fill("#cw", "Gogo");
    await page.fill("#cs", "I want to see Gogo");
    await page.fill("#ce", "👵");
    await page.click("[data-act=addCard]");
    await page.waitForSelector(".mini-cards .aac-card");
    const p = await page.evaluate(() => LSApp.state().profiles[0]);
    assert(p.customCards.length === 1 && p.customCards[0].speak === "I want to see Gogo");
  });
  await check("caregiver level lock is respected", async () => {
    await page.click("[data-act=tab][data-id=plan]");
    await page.selectOption("[data-lock=number-find]", "3");
    const p = await page.evaluate(() => LSApp.state().profiles[0]);
    assert(p.progress["number-find"].lockedLevel === 3);
  });
  await check("settings apply: high contrast + simple mode", async () => {
    await page.click("[data-act=tab][data-id=access]");
    await page.check("[data-set=contrast]");
    await page.check("[data-set=simplified]");
    assert(await page.evaluate(() => document.documentElement.classList.contains("hc")));
    await page.click("[data-act=leave]");
    await page.waitForSelector(".world-list");
    await shot("17-simple-hc");
    await page.click("[data-act=world][data-id=numbers]");
    await page.click("[data-act=play][data-id=number-find]");
    await page.waitForSelector(".choice");
    assert((await page.$$(".choice")).length === 2, "simple mode caps choices at 2");
    const r = await page.evaluate(() => LSApp.round());
    assert(r.level === 3, "locked level used");
  });
  await check("encrypted backup round-trips and wrong passphrase fails", async () => {
    const ok = await page.evaluate(async () => {
      const blob = await LSApp.encrypt('{"x":1}', "correct horse");
      const back = await LSApp.decrypt(blob, "correct horse");
      let failed = false; try { await LSApp.decrypt(blob, "wrong pass"); } catch (e) { failed = true; }
      return back === '{"x":1}' && failed && !blob.includes('"x"');
    });
    assert(ok);
  });
  await check("data persists after reload", async () => {
    await page.reload();
    await page.waitForSelector(".splash"); // waits for a touch, so the voice is allowed to speak
    await page.click(".splash");
    await page.waitForSelector(".map-wrap, .world-list");
    const p = await page.evaluate(() => LSApp.profile());
    assert(p && p.name === "Thandi" && p.garden.flowers === 4);
  });
  await check("no network requests leave the device", async () => {
    const reqs = [];
    page.on("request", r => { if (!r.url().startsWith("http://127.0.0.1")) reqs.push(r.url()); });
    await page.reload(); await page.waitForTimeout(800);
    assert(reqs.length === 0, reqs.join(", "));
  });
  await check("no JavaScript errors", async () => { assert(errors.length === 0, errors.join(" | ")); });
  await ctx.close();
}
await browser.close();
server.close();
console.log(`\n${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
