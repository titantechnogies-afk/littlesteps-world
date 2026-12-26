// Everyday-support features: wider talk board, five-level games and support settings.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const ctx = {}; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync("build/core.js", "utf8"), ctx);
const L = ctx.LSCore;

test("talk board has chat, body and sensory words, each with a picture and unique id", () => {
  for (const cat of ["chat", "body", "senses"]) {
    assert.ok(L.AAC_CATEGORIES.some(c => c.id === cat));
    assert.ok(L.cardsForCategory(cat, []).length >= 10, cat);
  }
  assert.equal(new Set(L.AAC_CARDS.map(c => c.id)).size, L.AAC_CARDS.length);
  for (const c of L.AAC_CARDS) assert.ok(c.emoji && c.speak && L.AAC_CATEGORIES.some(k => k.id === c.cat), c.id);
});

test("body cards build a clear sentence", () => {
  const card = id => L.AAC_CARDS.find(c => c.id === id);
  assert.equal(L.sentenceText([card("body-hurts"), card("body-tummy")]), "It hurts here: my tummy");
  assert.match(card("body-tummy").photo, /^data:image\/svg\+xml,/);
});

test("saved profiles from older versions gain the new settings and keep My Day", () => {
  const day = { steps: [{ id: "d1", emoji: "🛁", label: "Bath" }], done: ["d1"], date: "2026-1-1" };
  const s = L.migrateState({ profiles: [{ id: "a", name: "A", settings: { music: false }, day }] });
  assert.equal(s.profiles[0].settings.talkFirst, false);
  assert.equal(s.profiles[0].settings.supports.length, 0);
  assert.equal(s.profiles[0].settings.music, false);
  assert.equal(JSON.stringify(s.profiles[0].day), JSON.stringify(day));
});

test("levels stop at each game's own maximum", () => {
  assert.equal(L.maxLevel("which-more"), 5);
  assert.equal(L.maxLevel("shape-find"), 3);
  assert.equal(L.makeRound("shape-find", 5, 1).level, 3);
});
