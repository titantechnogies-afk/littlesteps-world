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
  for (const c of L.AAC_CARDS) assert.ok((c.emoji || c.kind) && c.label && c.speak && L.AAC_CATEGORIES.some(k => k.id === c.cat), c.id);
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

test("larger board: over 400 words, sentences, and old cards keep their places", () => {
  assert.ok(L.AAC_CARDS.length > 400, String(L.AAC_CARDS.length));
  for (const cat of L.AAC_CATEGORIES.filter(c => c.id !== "mine")) {
    const list = L.cardsForCategory(cat.id, []); assert.ok(list.length >= 6, cat.id);
    const firstNew = list.findIndex(c => c.more); if (firstNew >= 0) assert.ok(list.slice(firstNew).every(c => c.more), cat.id + ": new words must come last");
    assert.equal(new Set(list.map(c => c.label.toLowerCase())).size, list.length, cat.id + " has a word twice");
  }
  const say = ids => L.sentenceText(ids.map(id => { const c = L.AAC_CARDS.find(x => x.id === id); assert.ok(c, id); return c; }));
  assert.equal(say(["words-i", "words-dont", "words-like", "words-this"]), "I don't like this");
  assert.equal(say(["words-i", "words-want", "words-different", "food-yoghurt"]), "I want different yoghurt");
  for (const id of L.CORE_ROW) assert.ok(L.AAC_CARDS.some(c => c.id === id), id);
});

test("smaller board and word finder", () => {
  const small = L.smallBoard(L.AAC_CARDS); assert.equal(small.length, 123 + 12);
  assert.equal(L.findCards("app", L.AAC_CARDS)[0].id, "food-apple");
  assert.equal(L.findCards("go", L.AAC_CARDS)[0].id, "words-go");
  assert.equal(L.findCards("", L.AAC_CARDS).length, 0);
});
