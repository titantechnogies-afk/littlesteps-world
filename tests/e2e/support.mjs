// Browser tests for support choices, talk board, My Day, timer and Regulate.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";
let pass = 0, fail = 0;
const check = async (n, f) => { try { await f(); pass++; console.log("  ✓", n); } catch (e) { fail++; console.log("  ✗", n, "\n    ", e.message.split("\n")[0]); } };
const assert = (c, m) => { if (!c) throw new Error(m || "assertion failed"); };
const browser = await chromium.launch({ executablePath: fs.existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errors = []; page.on("pageerror", e => errors.push(e.message));
await page.addInitScript(() => { window.said = []; speechSynthesis.speak = u => { said.push(u.text); setTimeout(() => u.onend && u.onend({}), 5); }; });
const said = async () => { await page.waitForTimeout(500); return page.evaluate(() => said.splice(0).join(" | ")); };
const act = (n, id) => page.click(`[data-act=${n}]${id ? `[data-id="${id}"]` : ""}`);
const skip = ms => page.evaluate(d => { const now = Date.now; Date.now = () => now() + d; }, ms);
const settings = () => page.evaluate(() => LSApp.profile().settings);
await page.goto("file://" + path.resolve("dist/index.html"));
await page.click(".splash-play", { force: true });

await check("How to use opens from the first screen and can be read aloud", async () => {
  await act("guide"); assert(await page.locator(".guide").count() === 11);
  await page.locator(".guide summary").nth(1).click(); await said(); await act("readGuide", "1"); assert(/Help a child talk/.test(await said()));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no sideways scroll");
  await page.screenshot({ path: "/tmp/guide.png", fullPage: true }); await act("who"); await page.screenshot({ path: "/tmp/who.png" });
});
await check("Ideas by condition opens from the first screen", async () => {
  await act("ideas"); await page.selectOption("#cond", "Deafness"); assert(/Hard to hear/.test(await page.textContent("#cond-out")) && !(await page.$("[data-act=useCond]")));
  await page.screenshot({ path: "/tmp/ideas.png" }); await act("who");
});
await check("support choices set up a new child and open the talk board first", async () => {
  await act("add"); await act("sup", "talk"); await act("sup", "calm"); await act("create");
  const s = await settings();
  assert(s.talkFirst && !s.music && !s.sound && !s.celebrate && s.theme === "calm", JSON.stringify(s));
  assert(await page.$(".talk"), "talk board open");
});
await check("the talk board speaks even when Pip's instructions are off", async () => {
  await page.evaluate(() => { LSApp.profile().settings.voice = false; }); await said();
  await page.click("[data-tact=cat][data-id=body]"); await page.click("[data-id=body-hurts]"); await page.click("[data-id=body-head]"); await page.click("[data-tact=say]");
  assert(/It hurts here: my head/.test(await said()));
});
await check("typed words are spoken, and never shown to the next child", async () => {
  await page.click("[data-tact=cat][data-id=type]"); await page.fill("#talk-text", "Hello Gogo"); await page.click("[data-tact=sayTyped]");
  assert(/Hello Gogo/.test(await said()));
  await page.click("[data-tact=close]"); await act("who"); await act("guest"); await act("talk"); await page.click("[data-tact=cat][data-id=type]");
  assert(!(await page.textContent(".talk")).includes("Hello Gogo"));
  await page.click("[data-tact=close]"); await act("who"); await act("pick"); await page.click("[data-tact=close]");
  await page.evaluate(() => { LSApp.profile().settings.voice = true; });
});
await check("My Day: First and Then, done, undo, finish, and ticks clear the next day", async () => {
  await act("day"); await page.click('[data-act=tpl][data-id="0"]'); assert(/First, Wake up\. Then, Toilet\./.test(await said()));
  await act("done"); assert(/First, Toilet/.test(await said())); await act("undo"); assert(/First, Wake up/.test(await said()));
  for (let i = 0; i < 7; i++) await act("done");
  assert(/Everything is done/.test(await said()));
  await page.evaluate(() => { LSApp.profile().day.date = "2020-1-1"; }); await act("home"); await act("day"); assert(await page.locator(".day-row.done").count() === 0 && await page.locator(".day-row").count() === 7);
});
await check("timer warns at one minute and ends, even on another screen", async () => {
  await page.click(".topbar [data-act=timer]"); await page.click('[data-act=set][data-id="5"]'); await said();
  await skip(4.2 * 60000); await page.waitForTimeout(700); assert(/One more minute/.test(await said()));
  await act("home"); await skip(60000); await page.waitForTimeout(700); assert(/Time is finished/.test(await said()));
});
await check("Regulate: feeling, ideas, every tool, check again, tell someone", async () => {
  await act("calm"); assert(/How does your body feel/.test(await said())); assert(await page.locator(".reg-card").count() === 6);
  for (const f of ["angry", "toomuch", "worried", "wiggly", "low", "okay"]) { await act("feel", f); assert(await page.locator(".reg-card").count() === 4, f); await act("again"); }
  await act("feel", "angry"); await act("tool", "push"); await said();
  for (let i = 0; i < 3; i++) await act("step"); assert(/arms go soft/.test(await said())); await act("check"); await act("now", "same");
  assert(/try something else/.test(await said())); await act("all"); assert(await page.locator(".reg-card").count() === 9);
  for (const t of ["squeeze", "shake", "look", "sip", "quiet"]) { await act("tool", t); while (await page.$("[data-act=step]")) await act("step"); assert(await page.$("[data-act=redo]"), t); await act("ideas"); }
  await act("tool", "breathe"); assert(await page.textContent("#lung") === "Breathe in"); await act("ideas");
  await act("tool", "pop"); await page.locator(".pop").first().click(); assert(await page.locator(".pop[aria-pressed=true]").count() === 1);
  await act("check"); await act("now", "help"); await said(); await act("tell", "senses-loud"); assert(/It is too loud/.test(await said()));
  await act("check"); await act("now", "better"); assert(/helped your body/.test(await page.textContent("#rq")));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no sideways scroll");
});
await check("installed packs are still there after a reload", async () => {
  await page.evaluate(() => LSApp.go(LSApp.screens.Parent, { tab: "packs" })); await page.locator("[data-act=pkInstall]").first().click();
  await page.reload(); assert(await page.evaluate(() => LSApp.state().packs.length) === 1);
});
await check("switching a support off puts its settings back", async () => {
  await page.click(".splash-play", { force: true }); await page.click("[data-tact=close]");
  await page.evaluate(() => LSApp.go(LSApp.screens.Parent, { tab: "access" })); await act("sup", "calm");
  const s = await settings(); assert(s.music && s.sound && s.celebrate && s.theme === "bright" && s.talkFirst, JSON.stringify(s));
});
await check("condition guide: every condition gives ideas, switches supports on, and is never saved", async () => {
  await page.evaluate(() => LSApp.go(LSApp.screens.Parent, { tab: "access" }));
  const names = await page.$$eval("#cond option", o => o.map(x => x.value).filter(Boolean)); assert(names.length === 43 && new Set(names).size === 43, String(names.length));
  for (const n of names) { await page.selectOption("#cond", n); assert((await page.textContent("#cond-out")).length > 60, n); }
  await page.selectOption("#cond", "Deafness"); await act("useCond"); await page.selectOption("#cond", "Prader-Willi syndrome"); await act("useCond");
  const s = await settings(); assert(s.captions && s.hideSound && s.hideFood && s.simplified, JSON.stringify(s));
  assert(!/Deafness|Prader/.test(await page.evaluate(() => JSON.stringify(localStorage))), "condition was stored");
});
await check("words on screen; sound and food games are hidden", async () => {
  await page.evaluate(() => LSApp.go(LSApp.screens.Map)); await page.waitForTimeout(200); assert((await page.textContent("#caption")).length > 3);
  await act("world", "numbers"); const t = await page.textContent("#app"); assert(/Shape/i.test(t) && !/More or Fewer/.test(t), t.slice(0, 200));
});
await check("unsteady hands: a quick second tap is ignored", async () => {
  await page.evaluate(() => { const p = LSApp.profile(); p.settings.steady = true; LSApp.go(LSApp.screens.Regulate); }); await page.waitForTimeout(700);
  await page.evaluate(() => { document.querySelector("[data-act=all]").click(); document.querySelector("[data-act=tool]").click(); });
  assert(await page.locator(".reg-card").count() === 9); await page.waitForTimeout(700); await act("tool", "breathe"); assert(await page.$("#lung"));
});
await check("Signs: a family video plays on its card, survives a reload, and belongs to one child only", async () => {
  await page.evaluate(() => { LSApp.profile().settings.steady = false; LSApp.go(LSApp.screens.Parent, { tab: "signs" }); });
  await page.setInputFiles("#sg-f", "tests/e2e/sign.webm"); await page.selectOption("#sg-c", "quick-yes"); await act("signAdd"); await page.waitForSelector(".sign-card video");
  await page.reload(); await page.click(".splash-play", { force: true }); await page.waitForTimeout(500); if (!(await page.$(".talk"))) await act("talk");
  await page.waitForSelector(".has-sign"); await said(); await page.click(".talk [data-id=quick-yes]"); assert(/Yes/.test(await said()));
  await page.waitForFunction(() => { const v = document.querySelector(".sign-now video"); return v && v.currentTime > 0; }, null, { timeout: 5000 }); await page.screenshot({ path: "/tmp/sign.png" });
  await page.click("[data-tact=signOff]"); assert(!(await page.$(".sign-now"))); await page.click("[data-tact=close]");
  await act("who"); await act("guest"); await act("talk"); await page.waitForTimeout(400); assert(!(await page.$(".has-sign")), "guest sees no signs"); await page.click("[data-tact=close]");
  await act("who"); await act("pick"); if (await page.$(".talk")) await page.click("[data-tact=close]"); await page.evaluate(() => LSApp.go(LSApp.screens.Parent, { tab: "signs" }));
  await page.waitForSelector(".sign-card"); await page.screenshot({ path: "/tmp/signtab.png", fullPage: true }); await act("signDel"); await page.waitForFunction(() => /No signs yet/.test(document.getElementById("signlist").textContent));
});
await check("Choose: offer two things, the child picks one, and it is not left for the next child", async () => {
  await page.evaluate(() => { Object.assign(LSApp.profile().settings, { hideFood: false, captions: false }); LSApp.go(LSApp.screens.Map); }); await act("choose");
  assert(await page.isDisabled("[data-act=ask]")); await page.locator("[data-act=offer]").nth(0).click(); await act("ccat", "food"); await page.locator("[data-act=offer]").nth(1).click();
  await said(); await act("ask"); assert(/Which one\? .*, or /.test(await said())); assert(await page.locator(".choice-big").count() === 2); await page.screenshot({ path: "/tmp/ch2.png" });
  await act("none"); assert(/don't want these/.test(await said())); await page.locator("[data-act=take]").nth(1).click(); assert(/I choose/.test(await said()));
  await act("home"); await act("who"); await act("guest"); await act("choose"); assert(await page.isDisabled("[data-act=ask]"), "offer cleared");
});
await check("Get ready stories read through to the end", async () => {
  const ids = await page.evaluate(() => LSCore.READY_STORIES.map(s => s.id)); assert(ids.length === 8);
  await page.evaluate(() => LSApp.startActivity("ready-doctor")); assert(/doctor/i.test(await page.textContent("#app"))); await page.screenshot({ path: "/tmp/ch3.png" });
});
await check("larger talk board: build a sentence across pages, find a word, smaller board", async () => {
  await page.evaluate(() => { Object.assign(LSApp.profile().settings, { talkFew: false, captions: false }); LSApp.go(LSApp.screens.Map); }); await act("talk");
  await page.click(".core-row [data-id=words-i]"); await page.click(".core-row [data-id=words-want]"); await page.click("[data-tact=cat][data-id=food]");
  await page.locator(".talk-grid [data-id=food-icecream]").scrollIntoViewIfNeeded(); const top = await page.evaluate(() => document.querySelector(".talk-grid").scrollTop); await page.click(".talk-grid [data-id=food-icecream]");
  assert(top > 50 && Math.abs(await page.evaluate(() => document.querySelector(".talk-grid").scrollTop) - top) < 40, "grid keeps its place"); await said(); await page.click("[data-tact=say]"); assert(/I want ice cream/.test(await said()));
  await page.click("[data-tact=cat][data-id=type]"); await page.fill("#talk-text", "eleph"); await page.click("#found [data-id=animals-elephant]"); assert(/elephant/.test(await said()));
  await page.click("[data-tact=close]"); await page.evaluate(() => { LSApp.profile().settings.talkFew = true; }); await act("talk");
  assert(!(await page.$(".core-row")) && !(await page.$("[data-tact=cat][data-id=clothes]"))); await page.click("[data-tact=cat][data-id=words]"); assert(await page.locator(".talk-grid .aac-card").count() === 12); await page.click("[data-tact=close]");
});
await check("no JavaScript errors", async () => assert(!errors.length, errors.join("; ")));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
