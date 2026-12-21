// Tests for the second wave: new games, stories, content packs.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const ctx = {}; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync("build/core.js", "utf8"), ctx);
const L = ctx.LSCore;

test("53+ playable activities; only the licensed sign game remains planned", () => {
  assert.ok(L.playableActivities().length >= 53, String(L.playableActivities().length));
  const planned = L.CATALOGUE.filter(a => a.status === "planned").map(a => a.id);
  assert.deepEqual(JSON.parse(JSON.stringify(planned)), ["sign-picture"]);
});

test("take-away, coins and sequence answers are correct", () => {
  for (let s = 1; s < 300; s++) {
    const t = L.makeRound("take-away", 3, s);
    assert.equal(Number(t.answerId), t.display.a - t.display.b);
    const c = L.makeRound("coins", 3, s);
    assert.equal(Number(c.answerId), c.display.cents.reduce((a, b) => a + b, 0) / 100);
    const q = L.makeRound("sequence-complete", 3, s);
    const ns = q.display.items.map(i => i.value), step = ns[1] - ns[0];
    assert.equal(Number(q.answerId), ns[ns.length - 1] + step);
  }
});

test("clock answers match the clock shown", () => {
  for (let s = 1; s < 200; s++) {
    const r = L.makeRound("clock-time", 3, s);
    assert.equal(r.answerId, `${r.display.hour}:${r.display.minute}`);
  }
});

test("grid games have exactly one different/target cell", () => {
  for (let s = 1; s < 200; s++) {
    const d = L.makeRound("spot-difference", 3, s);
    const diff = d.choices.filter((c, i) => c.visual.value !== d.display.cells[i]);
    assert.equal(diff.length, 1); assert.equal(diff[0].id, d.answerId);
    const h = L.makeRound("hidden-objects", 3, s);
    assert.equal(h.choices.length, 12);
    const j = L.makeRound("jigsaw", 3, s);
    assert.ok(j.choices.some(c => c.id === j.answerId));
    assert.equal(j.display.cells.filter(c => c === "❔").length, 1);
  }
});

test("safety and help scenarios always offer the safe answer and teach telling a trusted adult", () => {
  for (let s = 1; s < 200; s++) {
    const r = L.makeRound("asking-help", 3, s);
    assert.ok(r.choices.some(c => c.id === r.answerId));
  }
  const touch = L.makeRound("asking-help", 3, 1);
  void touch;
  const src = fs.readFileSync("src/core/games2.ts", "utf8");
  assert.match(src, /Say STOP and tell a grown-up you trust/);
});

test("word building spells the word in order", () => {
  for (let s = 1; s < 100; s++) {
    const r = L.makeRound("word-building", 2, s);
    const word = r.order.map(id => r.shuffled.find(x => x.id === id).label).join("");
    assert.match(r.prompt, new RegExp(word));
  }
});

test("memory-numbers pairs a numeral with the same number of dots", () => {
  const r = L.makeRound("memory-numbers", 3, 7);
  const byKey = {};
  for (const c of r.cards) (byKey[c.key] = byKey[c.key] || []).push(c.emoji);
  for (const pair of Object.values(byKey)) {
    const num = pair.find(x => /^\d$/.test(x)), dots = pair.find(x => /●/.test(x));
    assert.equal(dots.length, Number(num));
  }
});

test("all stories reach their end from every branch", () => {
  for (const st of L.STORIES) {
    const pages = st.pages;
    const starts = [0];
    pages.forEach(p => p.choice && p.choice.options.forEach(o => starts.push(o.next)));
    for (const s0 of starts) {
      let i = s0, guard = 0;
      while (i < pages.length - 1 && guard++ < 50) i = pages[i].next !== undefined ? pages[i].next : i + 1;
      assert.equal(i, pages.length - 1, st.id);
    }
    // stories may talk about paying in a shop; every other companion rule applies
    for (const p of pages) for (const re of L.COMPANION_FORBIDDEN.filter(r => !/buy/.test(r.source))) assert.doesNotMatch(p.text, re);
  }
});

test("personal stories validate and convert", () => {
  assert.throws(() => L.makePersonalStory("", [{ text: "x", emoji: "" }]));
  assert.throws(() => L.makePersonalStory("Title", [{ text: "  ", emoji: "" }]));
  const st = L.makePersonalStory("Going to the dentist", [{ text: "We go.", emoji: "🦷" }, { text: "", emoji: "" }]);
  assert.equal(st.pages.length, 1);
  const s2 = L.personalToStory(st);
  assert.equal(s2.pages[0].scene[0], "🦷");
});

const pack = JSON.parse(fs.readFileSync("packs/za-everyday.v1.json", "utf8"));

test("sample pack validates and is cleaned", () => {
  const c = L.validatePack(pack);
  assert.equal(c.ok, true, c.problems.join());
  assert.ok(c.pack.cards.every(x => x.id.startsWith("pack-za.titantech.everyday")));
  assert.equal(c.pack.review, "draft");
});

test("invalid packs are rejected with reasons", () => {
  assert.equal(L.validatePack(null).ok, false);
  assert.equal(L.validatePack({ format: "x" }).ok, false);
  const bad = Object.assign({}, pack, { id: "Bad ID!", version: 1.5 });
  const c = L.validatePack(bad);
  assert.equal(c.ok, false); assert.ok(c.problems.length >= 2);
});

test("pack version management: install, update, never downgrade", () => {
  const v1 = L.validatePack(pack).pack;
  const v2 = L.validatePack(Object.assign({}, pack, { version: 2 })).pack;
  let r = L.installPack([], v1); assert.equal(r.action, "installed");
  r = L.installPack(r.packs, v2); assert.equal(r.action, "updated"); assert.equal(r.packs[0].version, 2);
  r = L.installPack(r.packs, v1); assert.equal(r.action, "kept-newer"); assert.equal(r.packs[0].version, 2);
  assert.equal(L.removePack(r.packs, v1.id).length, 0);
  assert.ok(L.packCards(r.packs).length > 0 && L.packStories(r.packs).length === 1);
});

test("state migration keeps valid packs and drops invalid ones", () => {
  const s = L.migrateState({ profiles: [], packs: [pack, { format: "nope" }] });
  assert.equal(s.packs.length, 1);
});

test("new settings have safe defaults", () => {
  const d = L.defaultSettings();
  assert.equal(d.music, false); assert.equal(d.scan, false); assert.ok(d.scanSeconds >= 1);
});
