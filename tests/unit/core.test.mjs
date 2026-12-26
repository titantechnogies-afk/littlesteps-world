// Unit tests for the core engine (no dependencies: node:test + node:vm).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync("build/core.js", "utf8"), ctx);
const L = ctx.LSCore;
const plain = x => JSON.parse(JSON.stringify(x));

test("catalogue has at least 50 activities with full governance fields", () => {
  assert.ok(L.CATALOGUE.length >= 50);
  const ids = new Set();
  for (const a of L.CATALOGUE) {
    for (const k of ["id", "title", "worldId", "engine", "objective", "category", "instructions", "version", "review", "status"]) assert.ok(k in a, `${a.id} missing ${k}`);
    assert.ok(Array.isArray(a.accessibility) && a.accessibility.length, `${a.id} accessibility`);
    assert.ok(Array.isArray(a.assets), `${a.id} assets`);
    assert.ok(L.WORLDS.some(w => w.id === a.worldId), `${a.id} world`);
    assert.ok(!ids.has(a.id)); ids.add(a.id);
    assert.equal(a.specialistApproved, false, "nothing is claimed as specialist-approved yet");
    assert.notEqual(a.status, "validated", "nothing is claimed as independently validated");
  }
});

test("at least 10 playable games, each with a generator or dedicated engine", () => {
  const playable = L.playableActivities();
  assert.ok(playable.length >= 10, `only ${playable.length}`);
  for (const a of playable) {
    if (!["choice", "memory", "sequence"].includes(a.engine)) continue;
    assert.ok(L.GENERATORS[a.id], `no generator for ${a.id}`);
  }
});

test("every world has playable activities", () => {
  for (const w of L.WORLDS) assert.ok(L.activitiesForWorld(w.id).length >= 2, `${w.id} has too few`);
});

test("trace paths and colouring pages are well formed", () => {
  for (const [id, paths] of Object.entries(L.TRACE_PATHS)) for (const p of paths) {
    assert.ok(p.dots.length >= 3, id);
    for (const [x, y] of p.dots) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
  }
  for (const page of L.COLOURING) assert.equal(new Set(page.regions.map(r => r.id)).size, page.regions.length);
});

test("there are exactly 10 worlds", () => assert.equal(L.WORLDS.length, 10));

test("every generator produces valid rounds at every level (200 seeds)", () => {
  for (const id of Object.keys(L.GENERATORS)) {
    for (let level = 1; level <= L.maxLevel(id); level++) {
      for (let seed = 1; seed <= 200; seed++) {
        const r = L.makeRound(id, level, seed);
        assert.equal(r.level, level);
        assert.ok(r.prompt && r.speak, `${id} prompt`);
        if (r.engine === "choice") {
          if (!r.noCap) assert.ok(r.choices.length >= 2 && r.choices.length <= L.choiceCount(level), `${id} L${level} choices ${r.choices.length}`);
          assert.equal(r.choices.filter(c => c.id === r.answerId).length, 1, `${id} L${level} seed ${seed}: exactly one correct answer`);
          assert.equal(new Set(r.choices.map(c => c.id)).size, r.choices.length, `${id} duplicate choices`);
        } else if (r.engine === "memory") {
          assert.equal(r.cards.length, r.pairs * 2);
        } else {
          assert.equal(r.shuffled.length, r.order.length);
          assert.notEqual(r.shuffled.map(s => s.id).join(), r.order.join(), "never shown already in order");
        }
      }
    }
  }
});

test("level 1 always offers just two choices; difficulty grows gradually", () => {
  assert.deepEqual([1, 2, 3].map(L.choiceCount), [2, 3, 4]);
});

test("counting and addition answers are arithmetically correct", () => {
  for (let s = 1; s < 300; s++) {
    const c = L.makeRound("count-fruit", 3, s);
    assert.equal(Number(c.answerId), c.display.count);
    const a = L.makeRound("add-objects", 3, s);
    assert.equal(Number(a.answerId), a.display.a + a.display.b);
    assert.ok(a.display.a + a.display.b <= 10);
  }
});

test("pattern answer continues the pattern", () => {
  for (let s = 1; s < 300; s++) {
    for (let lv = 1; lv <= 3; lv++) {
      const r = L.makeRound("pattern-next", lv, s);
      const items = r.display.items.map(i => i.value);
      const unit = lv === 3 ? 3 : 2;
      assert.equal(r.answerId, items[items.length - unit]);
    }
  }
});

test("rounds are deterministic for the same seed", () => {
  assert.deepEqual(plain(L.makeRound("picture-word", 2, 99)), plain(L.makeRound("picture-word", 2, 99)));
});

test("sequence progress rule", () => {
  const r = L.makeRound("handwashing", 1, 5);
  assert.equal(L.sequenceProgress(r, [r.order[0]]), "ok");
  assert.equal(L.sequenceProgress(r, [r.order[1]]), "wrong");
  assert.equal(L.sequenceProgress(r, r.order), "done");
});

// ---------------- adaptive engine
function rounds(p, n, firstTry, level, hints = 0) {
  for (let i = 0; i < n; i++) p = L.recordRound(p, { t: i, firstTry, attempts: firstTry ? 1 : 3, hints, level });
  return p;
}

test("adaptive: needs enough evidence before changing level", () => {
  const p = rounds(L.newGameProgress(), 3, true, 1);
  assert.equal(L.decideLevel(p).changed, 0);
});

test("adaptive: levels up one step after consistent first-try success", () => {
  const d = L.decideLevel(rounds(L.newGameProgress(), 6, true, 1));
  assert.equal(d.changed, 1); assert.equal(d.level, 2); assert.ok(d.reason.length > 10);
});

test("adaptive: does not level up when many hints were needed", () => {
  const d = L.decideLevel(rounds(L.newGameProgress(), 6, true, 1, 1));
  assert.equal(d.changed, 0);
});

test("adaptive: eases down after repeated difficulty, never below 1", () => {
  let p = Object.assign(L.newGameProgress(), { level: 2 });
  assert.equal(L.decideLevel(rounds(p, 6, false, 2)).level, 1);
  assert.equal(L.decideLevel(rounds(L.newGameProgress(), 6, false, 1)).level, 1);
});

test("adaptive: caregiver lock overrides automatic changes", () => {
  const p = Object.assign(rounds(L.newGameProgress(), 6, true, 1), { lockedLevel: 1 });
  const d = L.decideLevel(p);
  assert.equal(d.level, 1); assert.equal(d.changed, 0); assert.match(d.reason, /caregiver/i);
});

test("adaptive: history is bounded", () => {
  const p = rounds(L.newGameProgress(), 100, true, 1);
  assert.equal(p.history.length, L.HISTORY_LIMIT);
  assert.equal(p.rounds, 100);
});

test("recommendations: assigned first, then new, with reasons", () => {
  const now = Date.now();
  const prog = { "number-find": Object.assign(rounds(L.newGameProgress(), 6, false, 1), { lastPlayed: now - 5 * 86400000 }) };
  const recs = L.recommend(prog, ["count-fruit", "number-find", "shape-find"], ["shape-find"], now, 3);
  assert.equal(recs[0].gameId, "shape-find");
  assert.ok(recs.every(r => r.reasons.length > 0));
});

test("progress descriptions never claim to assess the child", () => {
  const txt = L.describeProgress(rounds(L.newGameProgress(), 6, true, 1));
  assert.match(txt, /not an assessment/);
  assert.doesNotMatch(txt, /IQ|intelligence|score|diagnos/i);
});

// ---------------- profiles
test("profiles need no personal data and default safely", () => {
  const p = L.newProfile("", "", 1);
  assert.equal(p.name, "Explorer");
  for (const k of ["dob", "birthday", "surname", "email", "photo", "location"]) assert.ok(!(k in p), `profile must not have ${k}`);
});

test("finishing a session grows the garden and awards a world certificate once", () => {
  let p = L.newProfile("A", "🦊", 1);
  p = L.applyRound(p, "count-fruit", { t: 1, firstTry: true, attempts: 1, hints: 0, level: 1 });
  let r = L.finishSession(p, "count-fruit", "numbers");
  assert.equal(r.profile.garden.flowers, 1);
  assert.equal(r.newCertificate, "numbers");
  r = L.finishSession(r.profile, "count-fruit", "numbers");
  assert.equal(r.newCertificate, null);
  assert.equal(r.profile.garden.flowers, 2);
});

test("CSV export escapes values and includes words", () => {
  let p = L.newProfile('Sam "S"', "🦊", 1);
  p = L.applyRound(p, "picture-word", { t: Date.UTC(2026, 0, 1), firstTry: true, attempts: 1, hints: 0, level: 1 }, "cat");
  const csv = L.progressCsv(p);
  assert.match(csv, /"Sam ""S"""/);
  assert.match(csv, /cat,1/);
});

test("state migration tolerates garbage and fills defaults", () => {
  assert.deepEqual(plain(L.migrateState(null)), plain(L.emptyState()));
  assert.deepEqual(plain(L.migrateState({ profiles: "x" })), plain(L.emptyState()));
  const s = L.migrateState({ profiles: [{ id: "p1", name: "Z", settings: { contrast: true } }], activeId: "p1" });
  assert.equal(s.profiles[0].settings.contrast, true);
  assert.equal(s.profiles[0].settings.voice, true);
  assert.equal(s.activeId, "p1");
});

// ---------------- AAC
test("communication board includes every required phrase and category", () => {
  const phrases = ["I am hungry", "I am thirsty", "I need the toilet", "I need help", "I am happy", "I am sad", "I am scared", "I am tired", "I am uncomfortable", "I need a break", "Yes", "No", "Stop", "I don't understand", "I want to play", "I want to go home"];
  const spoken = L.AAC_CARDS.map(c => c.speak);
  for (const ph of phrases) assert.ok(spoken.includes(ph), `missing phrase ${ph}`);
  for (const cat of ["want", "need", "feel", "food", "drinks", "people", "places", "activities", "help", "safety"]) {
    assert.ok(L.AAC_CARDS.some(c => c.cat === cat), `missing category ${cat}`);
  }
});

test("sentence builder joins cards naturally", () => {
  const want = L.AAC_CARDS.find(c => c.id === "want-iwant");
  const apple = L.AAC_CARDS.find(c => c.id === "food-apple");
  assert.equal(L.sentenceText([want, apple]), "I want an apple");
});

test("custom cards require a word and are trimmed", () => {
  assert.throws(() => L.makeCustomCard("   ", "", "food", ""));
  const c = L.makeCustomCard("  Gogo ", "", "people", "");
  assert.equal(c.label, "Gogo"); assert.equal(c.speak, "Gogo"); assert.equal(c.emoji, "⭐"); assert.ok(c.custom);
});

// ---------------- companion safety
test("companion script never asks for personal info, secrets or money", () => {
  for (const [event, lines] of Object.entries(L.COMPANION_SCRIPT)) {
    for (const line of lines) for (const re of L.COMPANION_FORBIDDEN) assert.doesNotMatch(line, re, `${event}: "${line}"`);
  }

});

test("companion rotates lines and fills variables", () => {
  const st = { lastIndex: {} };
  const a = L.companionLine("correct", st), b = L.companionLine("correct", st);
  assert.notEqual(a, b);
  assert.match(L.companionLine("worldIntro", st, { world: "Numbers Island" }), /Numbers Island/);
});

test("break suggestions are rule-based", () => {
  assert.equal(L.shouldSuggestBreak(5 * 60000, 1), false);
  assert.equal(L.shouldSuggestBreak(16 * 60000, 1), true);
  assert.equal(L.shouldSuggestBreak(0, 4), true);
});

test("story branches all reach the end", () => {
  const pages = L.STORY_PIP.pages;
  for (const opt of pages[2].choice.options) {
    let i = opt.next, guard = 0;
    while (i < pages.length - 1 && guard++ < 20) i = pages[i].next !== undefined ? pages[i].next : i + 1;
    assert.equal(i, pages.length - 1);
  }
});

// ---------------- licensing
test("Makaton content is blocked until fully licensed and approved", () => {
  const mk = L.ASSET_REGISTER.find(a => a.system === "makaton");
  const c = L.canPublish(mk, "ZA");
  assert.equal(c.ok, false);
  assert.ok(c.problems.length >= 4);
  assert.ok(!L.publishableAssets("ZA").some(a => a.system === "makaton"));
});

test("a fully licensed and approved asset passes the gate, wrong region fails", () => {
  const ok = {
    id: "t", title: "t", kind: "sign-video", system: "makaton", source: "x", copyrightOwner: "The Makaton Charity",
    licence: "Written humanitarian licence", distribution: "allowed-free", regions: ["ZA"], writtenPermission: true,
    permissionRef: "MC-2027-001", attribution: "Makaton symbols © The Makaton Charity", review: "approved",
    specialistApproved: true, specialistName: "Licensed Makaton tutor"
  };
  assert.equal(L.canPublish(ok, "ZA").ok, true);
  assert.equal(L.canPublish(ok, "GB").ok, false);
});

test("every catalogue asset id exists in the register", () => {
  const ids = new Set(L.ASSET_REGISTER.map(a => a.id));
  for (const a of L.CATALOGUE) for (const id of a.assets) assert.ok(ids.has(id), `${a.id} → ${id}`);
});

// ---------------- i18n
test("i18n falls back to English and only approved packs are selectable", () => {
  assert.equal(L.t("zu", "nav.talk"), "Talk");
  assert.deepEqual(plain(L.selectableLanguages().map(l => l.code)), ["en"]);
  assert.ok(L.missingKeys("af").length > 0);
  assert.equal(L.missingKeys("en").length, 0);
});
