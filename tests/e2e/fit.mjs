// Layout tests: no word may spill out of its card, at any level, phone size or text size.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";
let pass = 0, fail = 0;
const ok = (n, bad) => { if (bad.length) { fail++; console.log("  ✗", n, "\n    ", [...new Set(bad)].slice(0, 12).join("; ")); } else { pass++; console.log("  ✓", n); } };
const browser = await chromium.launch({ executablePath: fs.existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined });
console.log("\nWords fit their cards");
for (const [w, h, big] of [[390, 844, 1], [320, 640, 1], [390, 844, 3], [820, 1180, 1]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto("file://" + path.resolve("dist/index.html"));
  await page.click(".splash-play", { force: true }); await page.click("[data-act=guest]");
  await page.evaluate(b => { LSApp.profile().settings.textSize = b; LSApp.profile().settings.voice = false; LSApp.go(LSApp.screens.Map); document.documentElement.classList.remove("ts1", "ts2", "ts3"); document.documentElement.classList.add("ts" + b); }, big);
  const bad = await page.evaluate(() => {
    const out = [];
    function check(id) {
      document.querySelectorAll(".choice, .seq-opt, .display, .prompt, .btn, .topbar, .topbar .title:not(.opt)").forEach(card => {
        const c = card.getBoundingClientRect(); if (!c.width) return;
        const m = card.classList.contains("btn") ? 2 : -1; if (c.right > innerWidth - m || c.left < m) out.push(id + ": ." + card.className + " off screen");
        const walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const n = walk.currentNode; if (!n.textContent.trim() || n.parentElement.closest(".sr, svg")) continue;
          const g = document.createRange(); g.selectNodeContents(n);
          for (const b of g.getClientRects()) if (b.left < c.left - 1 || b.right > c.right + 1) { out.push(id + ": '" + n.textContent.trim() + "' in ." + card.className.split(" ")[0]); break; }
        }
      });
    }
    check("map");
    LSCore.WORLDS.forEach(x => { LSApp.go(LSApp.screens.Map); document.querySelector(`[data-act=world][data-id="${x.id}"]`).click(); check("world " + x.id); });
    LSCore.playableActivities().forEach(a => {
      for (let lvl = 1; lvl <= 3; lvl++) for (let k = 0; k < 6; k++) {
        const p = LSApp.profile(); p.progress = LSCore.setLevelLock(p, a.id, lvl).progress;
        LSApp.startActivity(a.id); check(a.id);
      }
    });
    return out;
  });
  ok(`${w}×${h}, text size ${big}`, bad);
  if (w === 390) {
    const small = await page.evaluate(() => { for (let i = 0; i < 1; i++) LSApp.startActivity("object-recognition"); return parseFloat(getComputedStyle(document.querySelector(".display > span")).fontSize); });
    ok("the question picture is large", small >= 80 ? [] : ["only " + small + "px"]);
    await page.waitForTimeout(300);
  }
  if (w === 390 && big === 1) {
    const bad = [];
    await page.click("[data-act=pause]"); await page.waitForTimeout(200);
    await page.click("[data-act=changePlayer]"); if (!(await page.$("[data-act=add]"))) bad.push("pause → change player");
    await page.click("[data-act=guest]"); await page.waitForTimeout(200);
    await page.click(".back-btn"); if (!(await page.$("[data-act=add]"))) bad.push("map → players");
    await page.click("[data-act=guest]");
    const onWorld = () => page.$(".world-hero"), onMap = () => page.$(".map-wrap");
    for (const id of await page.evaluate(() => LSCore.playableActivities().map(a => a.id))) {
      await page.evaluate(i => LSApp.startActivity(i), id);
      if (!(await page.isVisible(".back-btn"))) { bad.push(id + " has no back button"); continue; }
      await page.click(".back-btn"); if (!(await onWorld())) bad.push(id + " → back");
      if (await page.$(".overlay")) bad.push(id + " left a box open");
    }
    await page.click(".back-btn"); if (!(await onMap())) bad.push("world → map");
    await page.click("[data-act=garden]"); await page.click("[data-act=home]"); if (!(await onMap())) bad.push("garden → map");
    // the phone's own back
    await page.click("[data-act=world][data-id=numbers]"); await page.click(".game-card");
    const swipe = async () => { await page.evaluate(() => history.back()); await page.waitForTimeout(250); };
    await page.click("[data-act=pause]"); await swipe(); if ((await page.$(".overlay")) || !(await page.$("[data-act=pause]"))) bad.push("swipe closes the pause box");
    await swipe(); if (!(await onWorld())) bad.push("swipe: game → world");
    await swipe(); if (!(await onMap())) bad.push("swipe: world → map");
    await swipe(); if (!(await page.$("[data-act=add]"))) bad.push("swipe: map → players");
    ok("back works from every game and screen, and with the phone's own back", bad);
  }
  await page.close();
}
await browser.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
