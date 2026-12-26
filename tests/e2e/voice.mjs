// Voice tests: can a child who cannot read play by listening? Uses a stand-in device voice that,
// like an iPhone, refuses to speak before the first touch, and records every spoken line.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";
const url = "file://" + path.resolve("dist/index.html");
let pass = 0, fail = 0;
const assert = (c, m) => { if (!c) throw new Error(m || "assertion failed"); };
async function check(name, fn) { try { await fn(); pass++; console.log("  ✓", name); } catch (e) { fail++; console.log("  ✗", name, "\n    ", e.message.split("\n")[0]); } }
const browser = await chromium.launch({ executablePath: fs.existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errors = []; page.on("pageerror", e => errors.push(e.message));
await page.addInitScript(() => {
  let touched = false, q = [], now = null, t;
  addEventListener("click", () => { touched = true; }, true);
  window.said = []; window.blocked = [];
  function pump() {
    if (now || !q.length) return;
    now = q.shift(); if (now.text.trim()) { said.push(now.text); window.usedVoice = now.voice && now.voice.name; }
    t = setTimeout(() => { const u = now; now = null; u.onend && u.onend({}); pump(); }, now.text.trim() ? 60 : 5);
  }
  const S = { getVoices: () => [["Eddy", "en-GB"], ["Zarvox", "en-US"], ["Tess", "en-ZA"], ["Cloud", "en-GB", false], ["Samantha", "en-US"], ["Karen", "en-AU"], ["Amelie", "fr-CA"]].map(([name, lang, l]) => ({ name, lang, voiceURI: name, localService: l !== false })), resume() {}, get speaking() { return !!now; }, get pending() { return q.length > 0; },
    speak(u) { if (!touched) { blocked.push(u.text); return; } q.push(u); pump(); },
    cancel() { clearTimeout(t); const u = now; now = null; q = []; if (u && u.onerror) setTimeout(() => u.onerror({ error: "canceled" }), 0); } };
  Object.defineProperty(window, "speechSynthesis", { value: S });
  window.SpeechSynthesisUtterance = function (x) { this.text = x; };
});
const said = () => page.evaluate(() => said.join(" | "));
const clear = () => page.evaluate(() => { said.length = 0; });
const wait = ms => page.waitForTimeout(ms);
console.log("\nVoice (non-readers)");
await page.goto(url);
await check("opening screen waits for the play button; nothing is lost to blocking", async () => {
  await wait(2200);
  assert(await page.isVisible(".splash-play"), "play button shown");
  assert(!(await page.evaluate(() => blocked.length)), "no line spoken before the first touch");
  await page.click(".splash-play", { force: true }); await wait(500);
  assert(/Hello! I'm Pip/.test(await said()), await said());
});
await check("new learner screen is spoken, and colours and pictures say their names", async () => {
  await page.click("[data-act=add]"); await wait(1200);
  assert(/Pick a picture.*Pick Pip's colour.*green button/.test(await said()), await said());
  await clear(); await page.click("[data-act=av][data-v='🐼']"); await wait(250);
  await page.click("[data-act=col] >> nth=1"); await wait(250);
  assert(/Panda \| Blue/.test(await said()), await said());
  await page.click("[data-act=create]"); await wait(300);
});
await check("Listen reads every world and lights each one up", async () => {
  await clear(); await page.click("[data-act=listen]");
  await page.waitForSelector(".world-node.reading"); await wait(3800);
  const s = await said();
  for (const n of await page.$$eval(".world-node", l => l.map(e => e.getAttribute("aria-label").split(",")[0]))) assert(s.includes(n), "missing " + n + " in " + s);
  assert(!(await page.$(".reading")), "highlight cleared");
});
await check("Listen reads every game in a world", async () => {
  await page.click("[data-act=world][data-id=numbers]"); await wait(300); await clear();
  await page.click("[data-act=listen]"); await wait(4200);
  const s = await said();
  for (const n of await page.$$eval(".game-card b", l => l.map(e => e.textContent))) assert(s.includes(n), "missing " + n);
});
const ids = await page.evaluate(() => LSCore.playableActivities().map(a => ({ id: a.id, e: a.engine, t: a.title })));
for (const a of ids) await check(a.id + " speaks", async () => {
  await clear(); await page.evaluate(id => LSApp.startActivity(id), a.id); await wait(650);
  const r = await page.evaluate(() => { const r = LSApp.round(); return r && JSON.parse(JSON.stringify(r)); });
  let s = await said(); assert(s.length > 3, "silent at start");
  if (a.e === "choice") {
    assert(s.includes(r.speak), "question not spoken: " + s);
    if (r.choices.some(c => c.visual.kind === "pic")) { await wait(1000); s = await said(); r.choices.forEach(c => assert(s.includes(c.label), "choice not read: " + c.label)); }
    const wrong = r.choices.find(c => c.id !== r.answerId); await clear();
    await page.click(`.choice[data-id="${wrong.id}"]`); await wait(250); s = await said(); assert(s.length > 3, "silent on wrong tap");
    if (/^[a-z0-9]/i.test(wrong.label) && wrong.visual.kind !== "sized") assert(s.startsWith(wrong.label), "tapped name not spoken: " + s);
    await clear(); await page.click(`.choice[data-id="${r.answerId}"]`); await wait(250); assert(/green button/.test(await said()), await said());
  }
  if (a.e === "sequence" && !r.quietChoices) { await page.click("[data-act=repeat]"); await wait(1900); s = await said(); r.shuffled.forEach(x => assert(s.includes(x.label), "step not read: " + x.label)); }
  if (a.e === "memory") { await clear(); await page.click(".mem-card"); await wait(250); assert((await said()).length > 0, "card silent"); }
});
await check("right answers get confetti; taps still work; it clears itself", async () => {
  await page.evaluate(() => LSApp.startActivity("count-fruit")); await wait(400);
  const a = await page.evaluate(() => LSApp.round().answerId), w = await page.evaluate(() => LSApp.round().choices.find(c => c.id !== LSApp.round().answerId).id);
  await page.click(`.choice[data-id="${w}"]`); assert(!(await page.$(".party")), "no party for a wrong tap");
  await page.click(`.choice[data-id="${a}"]`); await wait(500);
  const lit = await page.evaluate(() => { const c = document.querySelector(".party canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
  assert(lit > 2000, "confetti drawn: " + lit);
  await wait(2300); assert(!(await page.$(".party")), "clears itself");
  await page.click("#next"); await wait(300);
  await page.click(`.choice[data-id="${await page.evaluate(() => LSApp.round().answerId)}"]`); await page.click("#next"); // tap through the confetti
  assert(!(await page.$(".party")), "stops on the next question");
});
await check("celebration can be still or off", async () => {
  const right = async () => { await page.evaluate(() => LSApp.startActivity("count-fruit")); await wait(350); await page.click(`.choice[data-id="${await page.evaluate(() => LSApp.round().answerId)}"]`); };
  await page.evaluate(() => { LSApp.profile().settings.reducedMotion = true; }); await right(); assert(await page.$(".party.still"), "still version");
  await page.evaluate(() => { LSApp.profile().settings.reducedMotion = false; LSApp.profile().settings.celebrate = false; }); await right(); assert(!(await page.$(".party")), "off");
  await page.evaluate(() => { LSApp.profile().settings.celebrate = true; });
});
await check("story question reads its answers", async () => {
  await page.evaluate(() => LSApp.startActivity("story-pip")); await wait(600);
  await page.click("[data-act=nextp]"); await wait(200); await clear(); await page.click("[data-act=nextp]"); await wait(1200);
  assert(/What should Pip do\?.*Say hello.*Share a snack/.test(await said()), await said());
});
await check("leaving a screen stops the reading", async () => {
  await page.click("[data-act=exit]"); await wait(300); await page.click("[data-act=listen]"); await wait(120);
  await page.click("[data-act=home]"); await wait(300); await clear(); await wait(1500);
  assert(!/Listen to hear the games|Pip Finds/.test(await said()), await said());
});
await check("smoothest voice is the default; a grown-up can choose another and it is remembered", async () => {
  assert(await page.evaluate(() => usedVoice) === "Samantha", await page.evaluate(() => usedVoice));
  await page.evaluate(() => LSApp.go(LSApp.screens.Parent, { tab: "voice" }));
  const names = await page.$$eval(".voice-pick", l => l.map(e => e.textContent).join(", "));
  assert(!/Zarvox|Amelie/.test(names) && /Eddy.*robotic/.test(names) && /Cloud.*needs internet/.test(names), names);
  await page.click(".voice-pick:has-text('Karen')"); await wait(250);
  assert(await page.evaluate(() => usedVoice) === "Karen" && /Karen/.test(await page.textContent(".voice-pick[aria-pressed=true]")), "chosen voice used");
  assert(/Karen/.test(await page.evaluate(() => localStorage.getItem("littlesteps.voice"))), "remembered");
  await page.locator("#voices").scrollIntoViewIfNeeded();
  await page.evaluate(() => LSApp.go(LSApp.screens.Map)); await wait(200);
});
await check("background music plays after the first touch and can be turned off", async () => {
  await page.evaluate(() => LSApp.go(LSApp.screens.Map)); await wait(200);
  assert(await page.evaluate(() => LSApp.music()), "music playing");
  await page.click("[data-act=toggleMusic]"); await wait(150);
  assert(!(await page.evaluate(() => LSApp.music())) && await page.$("[data-act=toggleMusic][aria-pressed=false]"), "music off");
  await page.click("[data-act=toggleMusic]"); await wait(150);
  assert(await page.evaluate(() => LSApp.music()), "music back on");
});
await check("turning voice off keeps the app silent", async () => {
  await page.evaluate(() => { LSApp.profile().settings.voice = false; }); await clear();
  await page.click("[data-act=world][data-id=numbers]"); await wait(300); await page.click("[data-act=listen]"); await wait(500);
  assert(!(await said()), await said());
});
await check("no JavaScript errors", async () => assert(!errors.length, errors.join("; ")));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
