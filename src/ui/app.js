/* LittleSteps World — application shell and screens.
 * Plain JavaScript on top of the typed core (window.LSCore) and art (window.LSArt).
 * Everything is stored on this device only. */
(function () {
  "use strict";
  var L = window.LSCore, A = window.LSArt;
  var STORE_KEY = "littlesteps.v1";
  var app = document.getElementById("app");
  var live = document.getElementById("live");

  // ---------------------------------------------------------------- storage
  var memoryStore = null;
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      return L.migrateState(raw ? JSON.parse(raw) : null);
    } catch (e) {
      return memoryStore ? L.migrateState(memoryStore) : L.emptyState();
    }
  }
  function save() {
    var copy = { version: S.version, activeId: S.activeId, packs: S.packs || [], profiles: S.profiles.filter(function (p) { return !p.guest; }) };
    try { localStorage.setItem(STORE_KEY, JSON.stringify(copy)); }
    catch (e) { memoryStore = copy; }
  }

  var S = load();
  var P = null; // active profile
  function setActive(p) {
    if (p && p.settings && !p.settings.musicV2) p.settings = Object.assign({}, p.settings, { music: true, musicV2: true });
    var other = !P || !p || P.id !== p.id;
    if (P !== p) { resetTalk(); stopTimer(); }
    P = p;
    if (other) loadSigns();
    if (p && !p.guest) S.activeId = p.id;
    applySettings();
    save();
  }
  function updateProfile(next) {
    if (!P) return;
    var i = S.profiles.indexOf(P);
    next.guest = P.guest;
    if (i >= 0) S.profiles[i] = next;
    P = next;
    save();
  }
  function settings() { return P ? P.settings : L.defaultSettings(); }

  function applySettings() {
    var s = settings(), root = document.documentElement;
    root.classList.remove("ts1", "ts2", "ts3");
    root.classList.add("ts" + s.textSize);
    root.classList.toggle("hc", !!s.contrast);
    root.classList.toggle("rm", !!s.reducedMotion || !!s.simplified);
    root.classList.toggle("calm", s.theme === "calm");
    root.classList.toggle("easy", !!s.easyRead);
    root.classList.toggle("steady", !!s.steady);
    root.classList.toggle("cap", !!s.captions);
    if (!s.captions) caption("");
    var pack = L.languagePack(s.language);
    root.lang = pack.code; root.dir = pack.dir;
    if (typeof updateScan === "function") { try { updateMusic(); updateScan(); } catch (e) { /* not ready yet */ } }
  }
  /** Pip's words, written at the bottom of the screen for children who cannot hear them. */
  var captionTimer = 0;
  function caption(text) {
    var bar = document.getElementById("caption");
    if (!bar) { if (!text) return; bar = document.createElement("div"); bar.id = "caption"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar); }
    // Long lines are shown a sentence or two at a time, at a slow reading pace. The last part stays.
    var parts = [];
    (text.match(/[^.!?]+[.!?]*\s*/g) || [text]).forEach(function (s) { var l = parts.length - 1; if (l >= 0 && (parts[l] + s).length <= 75) parts[l] += s; else parts.push(s); });
    clearTimeout(captionTimer);
    (function next(i) { bar.textContent = (parts[i] || "").trim(); bar.scrollTop = 0; if (i < parts.length - 1) captionTimer = setTimeout(function () { next(i + 1); }, 1200 + parts[i].length * 70); })(0);
  }
  function T(key, vars) { return L.t(settings().language, key, vars); }

  // ---------------------------------------------------------------- utils
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function worldById(id) { return L.WORLDS.filter(function (w) { return w.id === id; })[0]; }
  function announce(text) { live.textContent = ""; setTimeout(function () { live.textContent = text; }, 30); }
  var GAME_ICON = { "ready-doctor": "🩺", "ready-dentist": "🪥", "ready-haircut": "💇", "ready-waiting": "⏳", "ready-loud": "🔊", "ready-change": "🔄", "ready-school": "🏫", "ready-goodbye": "👋", "touch-see": "🎆", "which-more": "⚖️", "number-neighbours": "🔢", "colour-shape": "🔷", "animal-families": "🐣", "feed-animals": "🥕", "who-am-i": "🕵️", "odd-one-out": "🧐", "rhyme-time": "🎤", "missing-letter": "✏️", "word-memory": "🃏", "opposite-words": "↔️", "pip-says": "📣", "days-week": "📅", "colour-mixing": "🖌️", "why-feel": "💭", "what-need": "🧰",
    "animal-sounds": "🐮", "picture-word": "🖼️", "number-find": "🔢", "count-animals": "🐞", "count-fruit": "🍓",
    "shape-find": "🔺", "colour-find": "🎨", "pattern-next": "🔴", "add-objects": "➕", "letter-find": "🔤",
    "emotion-find": "😊", "memory-pictures": "🃏", handwashing: "🧼", "morning-routine": "⏰",
    "story-pip": "📖", "free-drawing": "🖍️", "object-recognition": "🔑", "vocab-puzzles": "🧩", "sentence-builder-game": "💬",
    "take-away": "➖", supermarket: "🛒", "phonics-match": "🅱️", "sight-words": "👁️", "word-building": "🔡", "story-sequence": "🐣",
    "memory-numbers": "🎴", "sound-recognition": "👂", "hidden-objects": "🔍", jigsaw: "🧩", "object-sorting": "📦",
    "sequence-complete": "🔢", "spot-difference": "🕵️", "expression-match": "🎭", "social-choices": "🤝", dressing: "👕",
    "tooth-brushing": "🪥", "school-bag": "🎒", "safety-signals": "🛑", "asking-help": "🙋", "virtual-keyboard": "🎹",
    "rhythm-match": "👏", instruments: "🎺", colouring: "🖌️", "finger-trace": "☝️", "letter-trace": "✍️", habitats: "🐧",
    weather: "🌦️", "community-helpers": "🧑‍🚒", transport: "🚌", "clock-time": "🕒", coins: "🪙", "movement-break": "🤸",
    "body-parts": "👂", opposites: "🐘", "story-teeth": "🦷", "story-shop": "🛍️", "story-rain": "🌈"
  };
  function seed() { return (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0; }

  // ---------------------------------------------------------------- speech & sound
  var voice = null;
  var VOICE_KEY = "littlesteps.voice"; // chosen voice for this device (voices differ from device to device)
  var ROBOT_VOICES = /eloquence|^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|fred|ralph|junior|kathy)\b/i;
  var JOKE_VOICES = /speech\.synthesis\.voice\.(albert|bad|bahh|bells|boing|bubbles|cellos|deranged|good|hysterical|jester|organ|princess|superstar|trinoids|whisper|wobble|zarvox)|^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b/i;
  var SMOOTHER = ["samantha", "karen", "daniel", "moira", "tess", "rishi"]; // Apple's basic voices, most natural first
  /** Lower is better. Voices that need the internet come last: they would send words off the device. */
  function voiceScore(v) {
    var id = v.name + " " + (v.voiceURI || ""), lang = (v.lang || "").replace("_", "-"), n;
    var region = ["en-ZA", "en-GB", "en-AU", "en-IE", "en-US"].indexOf(lang); if (region < 0) region = 6;
    if (ROBOT_VOICES.test(v.name) || /eloquence/i.test(id)) n = 500;
    else if (/premium/i.test(id)) n = 0;
    else if (/enhanced|natural|neural/i.test(id)) n = 10;
    else { var k = SMOOTHER.indexOf(v.name.toLowerCase().split(/[ (]/)[0]); n = k >= 0 ? 100 + k * 10 : 170; }
    return n + region + (v.localService === false ? 300 : 0);
  }
  function voiceList() {
    var lang = settings().language, seen = {};
    var vs = "speechSynthesis" in window ? speechSynthesis.getVoices() || [] : [];
    return Array.prototype.filter.call(vs, function (v) {
      var id = v.name + "|" + v.lang;
      if (!v.lang || v.lang.toLowerCase().indexOf(lang) !== 0 || JOKE_VOICES.test(v.name) || JOKE_VOICES.test(v.voiceURI || "") || seen[id]) return false;
      return (seen[id] = true);
    }).sort(function (a, b) { return voiceScore(a) - voiceScore(b); });
  }
  function voiceId(v) { return v.name + "|" + v.lang; }
  function pickVoice() {
    var list = voiceList(), want = null;
    try { want = localStorage.getItem(VOICE_KEY); } catch (e) { /* storage unavailable */ }
    voice = list.filter(function (v) { return voiceId(v) === want; })[0] || list[0] || null;
  }
  function voicesHtml() {
    if (!voice) pickVoice();
    var places = { ZA: "South Africa", GB: "UK", AU: "Australia", IE: "Ireland", US: "USA", IN: "India", CA: "Canada", NZ: "New Zealand" };
    return voiceList().map(function (v) {
      var on = voice && voiceId(v) === voiceId(voice), cc = v.lang.split(/[-_]/)[1];
      return '<button class="btn small voice-pick" data-act="useVoice" data-v="' + esc(voiceId(v)) + '" aria-pressed="' + !!on + '">' + (on ? "✓ " : "▶ ") + esc(v.name.replace(/\s*\(.*\)$/, "")) +
        (cc ? " · " + esc(places[cc] || cc) : "") + (voiceScore(v) >= 500 ? " · robotic" : "") + (v.localService === false ? " · needs internet" : "") + "</button>";
    }).join("") || '<span class="hint-text">No voices found yet. Tap Test voice, then open this page again.</span>';
  }
  if ("speechSynthesis" in window) {
    try { speechSynthesis.onvoiceschanged = function () { voice = null; pickVoice(); var box = document.getElementById("voices"); if (box) box.innerHTML = voicesHtml(); }; } catch (e) { /* ignore */ }
  }
  // iPhones and iPads stay silent until the first touch, so the first line waits for it.
  var unlocked = false, waiting = null, primer = null, speakTimer = null, utter = null, readToken = 0;
  var aloud = false; // the child's own words are always spoken, even when Pip's instructions are switched off
  function speakOut(text) { aloud = true; try { speak(text); } finally { aloud = false; } }
  function canTalk() { return (settings().voice || aloud) && "speechSynthesis" in window; }

  /** Says one line now. onEnd(cancelled) always runs once, even on devices that never report the end. */
  function say(text, onEnd, onBoundary) {
    clearTimeout(speakTimer);
    waiting = null;
    if (!text) return;
    if (settings().captions) caption(text);
    if (!canTalk()) { if (onEnd) speakTimer = setTimeout(function () { onEnd(false); }, 400); return; }
    if (!unlocked) { waiting = [text, onEnd, onBoundary]; return; }
    var ended = false, polls = 0, rate = settings().rate || 0.9, u;
    function finish() {
      if (ended) return;
      ended = true;
      if (onEnd) onEnd(utter !== u);
    }
    function check() {
      if (ended) return;
      var busy = false;
      try { busy = utter === u && speechSynthesis.speaking; } catch (e) { /* ignore */ }
      if (busy && polls++ < 40) setTimeout(check, 500); else finish();
    }
    try {
      if (!voice) pickVoice();
      u = new SpeechSynthesisUtterance(text);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-ZA";
      u.rate = rate; u.pitch = 1; // raising the pitch makes device voices sound more robotic
      u.onend = finish; u.onerror = finish;
      if (onBoundary) u.onboundary = onBoundary;
      utter = u; // keeping a reference stops some browsers dropping the voice half-way
      var start = function () {
        try { speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) { finish(); }
        setTimeout(check, 1200 + text.length * 90 / rate);
      };
      // Safari can swallow a line that is spoken in the same moment as a cancel.
      if ((speechSynthesis.speaking || speechSynthesis.pending) && !primer) { speechSynthesis.cancel(); speakTimer = setTimeout(start, 90); }
      else start();
    } catch (e) { finish(); }
  }
  function speak(text, onEnd, onBoundary) { stopReading(); say(text, onEnd, onBoundary); }
  function stopSpeech() {
    stopReading();
    clearTimeout(speakTimer);
    waiting = null; utter = null;
    try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }

  /** Reads a list of { text, el } one by one and lights up each picture while its name is spoken. */
  function readList(items) {
    stopReading();
    var token = readToken, i = 0;
    if (!canTalk()) return;
    (function step() {
      if (token !== readToken) return;
      clearReading();
      var it = items[i++];
      if (!it) return;
      var el = it.el && it.el();
      if (el) {
        el.classList.add("reading");
        try { el.scrollIntoView({ block: "nearest", behavior: settings().reducedMotion ? "auto" : "smooth" }); } catch (e) { /* ignore */ }
      }
      say(it.text, function () { if (token === readToken) setTimeout(step, 180); });
    })();
  }
  function clearReading() { var l = document.querySelectorAll(".reading"); for (var i = 0; i < l.length; i++) l[i].classList.remove("reading"); }
  function stopReading() { readToken++; clearReading(); }
  /** List items for every element matching sel; label(el) gives the words. */
  function readable(sel, label) {
    return Array.prototype.map.call(app.querySelectorAll(sel), function (el) { return { text: label(el), el: function () { return el; } }; });
  }
  function boldText(el) { var b = el.querySelector("b"); return ((b || el).textContent || "").trim(); }

  function playbackMode() {
    try { if (navigator.audioSession && navigator.audioSession.type !== "playback" && navigator.audioSession.type !== "play-and-record") navigator.audioSession.type = "playback"; } catch (e) { /* older devices */ }
  }
  function wakeAudio() {
    if (!actx || actx.state === "running") return;
    try { var p = actx.resume(); if (p && p.catch) p.catch(function () { /* withAudio rebuilds it */ }); } catch (e) { /* ignore */ }
  }
  /** Plays a sound now. iPhones can leave the sound engine stuck: if its clock is not moving, start a new one and play again. */
  function withAudio(play) {
    if (!settings().sound) return;
    playbackMode();
    var c = ctxAudio(); if (!c) return;
    wakeAudio();
    var before = c.currentTime;
    try { play(c); } catch (e) { /* the check below retries */ }
    setTimeout(function () {
      if (c !== actx || c.currentTime > before || document.hidden) return;
      if (bg) { clearInterval(bg.timer); bg = null; }
      actx = null;
      try { var q = c.close(); if (q && q.catch) q.catch(function () { /* ignore */ }); } catch (e) { /* ignore */ }
      var n = ctxAudio(); if (!n) return;
      wakeAudio();
      try { play(n); } catch (e) { /* audio unavailable */ }
      updateMusic();
    }, 400);
  }

  function unlockSpeech() {
    // Pip's voice and other apps can take the phone's speaker, so claim it again on every touch.
    playbackMode();
    wakeAudio();
    if (unlocked || !("speechSynthesis" in window)) return;
    unlocked = true;
    try {
      primer = new SpeechSynthesisUtterance(" ");
      primer.volume = 0;
      speechSynthesis.speak(primer);
    } catch (e) { /* ignore */ }
    var held = waiting;
    setTimeout(updateMusic, 50);
    setTimeout(function () {
      primer = null;
      if (held && waiting === held) say(held[0], held[1], held[2]);
    }, 350);
  }
  ["touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, unlockSpeech, true); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { stopSpeech(); endParty(); } });

  // ---- names for things that are only shown as pictures or colours
  var COLOUR_NAMES = { "#2B2340": "Black", "#E53935": "Red", "#FB8C1E": "Orange", "#FFD12E": "Yellow", "#2EA84A": "Green", "#1E73D8": "Blue", "#8E44AD": "Purple", "#F48FB1": "Pink", "#8D5A3B": "Brown", "#26A69A": "Teal", "#FFFFFF": "White", "#9E9E9E": "Grey", "#3FA34D": "Green", "#4BA3E3": "Blue", "#F29A38": "Orange", "#9B6BD1": "Purple", "#E85D8A": "Pink" };
  var AVATAR_NAMES = { "🦊": "Fox", "🐼": "Panda", "🐯": "Tiger", "🐸": "Frog", "🦄": "Unicorn", "🐬": "Dolphin", "🦁": "Lion", "🐨": "Koala", "🐙": "Octopus", "🦉": "Owl" };
  var EMOJI_NAMES = { "🐶": "Dog", "🌟": "Star", "🍎": "Apple", "🚗": "Car", "🌈": "Rainbow", "🐠": "Fish", "🎈": "Balloon", "🦋": "Butterfly" };
  function emojiName(e) { return EMOJI_NAMES[e] || e; } // device voices read the name of any other emoji
  /** A choice's spoken name, or "" when it only has a picture or an internal name. */
  function choiceName(c) { return c.visual.kind !== "sized" && /^[a-z0-9]/i.test(c.label) ? c.label : ""; }
  function onwards() { return session && session.index === 0 ? " Tap the green button to go on." : ""; }

  var actx = null;
  function tone(freqs, dur, vol) {
    withAudio(function (actx) {
      var t = actx.currentTime;
      freqs.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0, t + i * dur);
        g.gain.linearRampToValueAtTime(vol, t + i * dur + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * dur + dur * 1.6);
        o.connect(g); g.connect(actx.destination);
        o.start(t + i * dur); o.stop(t + i * dur + dur * 1.7);
      });
    });
  }
  var sfx = {
    right: function () { tone([659, 880, 1047], 0.11, 0.12); },
    soft: function () { tone([392, 349], 0.12, 0.05); },     // gentle, never a buzzer
    tap: function () { tone([740], 0.05, 0.04); },
    done: function () { tone([523, 659, 784, 1047], 0.13, 0.12); }
  };

  // ---------------------------------------------------------------- celebration
  // Party poppers, confetti and clapping when something is right. Nothing flashes and it never blocks a tap.
  // Reduced movement shows a still picture; the calm theme is smaller and softer. Caregivers can turn it off.
  var party = null;
  function endParty() {
    if (!party) return;
    var p = party; party = null;
    cancelAnimationFrame(p.raf); clearTimeout(p.timer);
    if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
    if (p.out) { try { p.out.gain.cancelScheduledValues(0); p.out.gain.setTargetAtTime(0, actx.currentTime, 0.04); } catch (e) { /* ignore */ } }
  }
  function applause(seconds, soft) {
    if (!settings().sound) return null;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var c = actx, t0 = c.currentTime + 0.05, out = c.createGain();
      var len = Math.floor(c.sampleRate * 0.09), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 5);
      // Quiet enough for Pip's voice to be heard over it, and it fades away gently.
      out.gain.setValueAtTime(soft ? 0.12 : 0.24, t0);
      out.gain.setValueAtTime(soft ? 0.12 : 0.24, t0 + seconds * 0.55);
      out.gain.linearRampToValueAtTime(0.0001, t0 + seconds);
      out.connect(c.destination);
      for (var person = 0; person < (soft ? 3 : 7); person++) {
        var gap = 0.2 + Math.random() * 0.09, tone = 900 + Math.random() * 1300;
        for (var t = Math.random() * gap; t < seconds; t += gap * (0.92 + Math.random() * 0.16)) {
          var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
          src.buffer = buf; f.type = "bandpass"; f.frequency.value = tone; f.Q.value = 0.8;
          g.gain.value = 0.5 + Math.random() * 0.5;
          src.connect(f); f.connect(g); g.connect(out); src.start(t0 + t);
        }
      }
      return out;
    } catch (e) { return null; }
  }
  function celebrate(big, noClaps) {
    endParty();
    var s = settings();
    if (!s.celebrate) return;
    var calm = s.theme === "calm", still = s.reducedMotion || s.simplified;
    try { still = still || matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { /* ignore */ }
    var ms = big ? 3400 : 2400, el = document.createElement("div");
    el.className = "party" + (still ? " still" : ""); el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<canvas></canvas><span class="popper l">🎉</span><span class="popper r">🎉</span><span class="claps">👏' + (calm ? "" : "👏👏") + "</span>";
    document.body.appendChild(el);
    var me = party = { el: el, raf: 0, out: noClaps ? null : applause(ms / 1000 - 0.3, calm) };
    me.timer = setTimeout(function () { if (party === me) endParty(); }, ms);
    if (still) return;
    var cv = el.querySelector("canvas"), W = innerWidth, H = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    var g = cv.getContext("2d"), bits = [], cols = ["#E53935", "#FB8C1E", "#FFD12E", "#2EA84A", "#1E73D8", "#8E44AD", "#F48FB1", "#26C6DA"];
    function burst(at, n) {
      for (var i = 0; i < n; i++) {
        var left = i % 2 === 0, a = (50 + Math.random() * 36) * Math.PI / 180, v = H * (1.15 + Math.random() * 1.15);
        bits.push({ at: at, x: left ? 24 : W - 24, y: H - 90, vx: Math.cos(a) * v * 0.62 * (left ? 1 : -1), vy: -Math.sin(a) * v, c: cols[i % cols.length], w: 8 + Math.random() * 8, h: 10 + Math.random() * 10, r: Math.random() * 6, s: (Math.random() - 0.5) * 9, k: i % 3 });
      }
    }
    burst(0, calm ? 30 : 90);
    if (big && !calm) burst(0.8, 80);
    var began = 0;
    function frame(now) {
      if (party !== me) return;
      began = began || now;
      var T = (now - began) / 1000, left = ms / 1000 - T;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      g.globalAlpha = Math.max(0, Math.min(1, left / 0.5));
      bits.forEach(function (b) {
        var t = T - b.at; if (t < 0) return;
        // Quick up, then a slow flutter down: speed fades with air drag, gravity stays small.
        var drag = (1 - Math.exp(-2.4 * t)) / 2.4;
        var x = b.x + b.vx * drag + Math.sin(t * 3 + b.r) * 10, y = b.y + b.vy * drag + H * 0.13 * t * t;
        g.save(); g.translate(x, y); g.rotate(b.r + b.s * t); g.fillStyle = b.c;
        if (b.k === 0) { g.beginPath(); g.arc(0, 0, b.w / 2, 0, 7); g.fill(); }
        else if (b.k === 1) g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * 0.6);
        else { g.strokeStyle = b.c; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-5, -9, 0, 0); g.quadraticCurveTo(5, 9, 10, 0); g.stroke(); }
        g.restore();
      });
      me.raf = requestAnimationFrame(frame);
    }
    me.raf = requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- companion
  var pipState = { lastIndex: {} };
  function pipLine(event, vars) { return L.companionLine(event, pipState, vars || {}); }
  function pipHtml(size, mood, cls) {
    var pc = P ? P.pip : { colour: L.PIP_COLOURS[0], accessory: "none" };
    return '<span class="' + (cls || "bob") + '" style="display:inline-block">' + A.pip({ colour: pc.colour, accessory: pc.accessory, size: size, mood: mood }) + "</span>";
  }

  // ---------------------------------------------------------------- router
  var current = null;
  var actions = {};
  function go(screen, arg) {
    stopSpeech();
    endParty();
    closeOverlays();
    if (current && current.leave) current.leave();
    current = screen(arg) || {};
    actions = current.actions || {};
    app.innerHTML = current.html + (current.noTalk ? "" : talkFab()) + (current.listen && !current.ownListen ? listenFab() : "");
    var h1 = app.querySelector("h1");
    if (h1) { h1.setAttribute("tabindex", "-1"); try { h1.focus({ preventScroll: true }); } catch (e) { h1.focus(); } }
    window.scrollTo(0, 0);
    if (current.mount) current.mount();
    guardBack();
  }

  // The phone's own back (swipe or button) does the same as the back button on the screen.
  var guarded = false;
  function backTarget() {
    var order = ["leaveGame", "exitSimple", "exit", "back", "leave", "ready", "home", "who"];
    for (var i = 0; i < order.length; i++) if (actions[order[i]] || globalActions[order[i]]) {
      var el = app.querySelector('[data-act="' + order[i] + '"]');
      if (el) return el;
    }
    return null;
  }
  function guardBack() {
    if (guarded || !backTarget()) return;
    try { history.pushState({ littlesteps: 1 }, ""); guarded = true; } catch (e) { /* not allowed in some previews */ }
  }
  window.addEventListener("popstate", function () {
    guarded = false;
    var el = backTarget();
    if (document.querySelector(".talk")) closeTalk();
    else if (document.querySelector(".overlay")) closeOverlays();
    else if (el) el.click();
    guardBack();
  });
  // Unsteady hands: a second tap straight after the first is almost always an accident.
  var lastTap = 0;
  document.addEventListener("click", function (ev) {
    if (!settings().steady || document.querySelector(".adult") || (ev.target.closest && ev.target.closest(".pop, .touch-area"))) return;
    var now = performance.now();
    if (now - lastTap < 600) { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
    lastTap = now;
  }, true);
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest ? ev.target.closest("[data-act]") : null;
    if (!el || el.disabled) return;
    var name = el.getAttribute("data-act");
    var fn = document.querySelector(".overlay") ? (overlayActions && overlayActions[name]) : (globalActions[name] || actions[name]);
    if (fn) { ev.preventDefault(); fn(el, ev); }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      if (document.querySelector(".talk")) { closeTalk(); return; }
      if (document.querySelector(".overlay")) { closeOverlays(); }
    }
  });

  var globalActions = {
    talk: function () { openTalk(); },
    home: function () { go(MapScreen); },
    who: function () { go(WhoScreen); },
    garden: function () { go(GardenScreen); },
    listen: function () { if (current && current.listen) readList(current.listen()); },
    toggleMusic: function (el) {
      if (!P) return;
      updateProfile(Object.assign({}, P, { settings: Object.assign({}, P.settings, { music: !P.settings.music }) }));
      applySettings();
      el.outerHTML = musicButton();
      speak(P.settings.music ? "Music on" : "Music off");
    },
    grownups: function () { parentGate(function () { go(ParentScreen, { tab: "learners" }); }); }
  };

  function talkFab() {
    return '<button class="talk-fab" data-act="talk" aria-label="Open talk board"><span class="ico" aria-hidden="true">💬</span>' + esc(T("nav.talk")) + "</button>";
  }

  function listenFab() {
    return '<button class="talk-fab listen-fab" data-act="listen" aria-label="Listen. Reads this screen aloud"><span class="ico" aria-hidden="true">🔊</span>Listen</button>';
  }
  function listenButton() {
    return '<button class="btn small sun" data-act="listen" aria-label="Listen again"><span class="ico">🔊</span></button>';
  }
  /** Screens say how to use the Listen button the first time they open. */
  var helped = {};
  function firstHelp(key, text) { if (helped[key]) return ""; helped[key] = true; return " " + text; }

  // ---------------------------------------------------------------- overlays
  var overlayActions = null;
  function closeOverlays() {
    var o = document.querySelectorAll(".overlay");
    for (var i = 0; i < o.length; i++) o[i].parentNode.removeChild(o[i]);
    overlayActions = null;
  }
  function modal(html, acts, opts) {
    closeOverlays();
    var div = document.createElement("div");
    div.className = "overlay";
    div.setAttribute("role", "dialog");
    div.setAttribute("aria-modal", "true");
    div.innerHTML = '<div class="modal">' + html + "</div>";
    document.body.appendChild(div);
    overlayActions = acts || {};
    var first = div.querySelector(opts && opts.focus ? opts.focus : "input, button");
    if (first) first.focus();
    return div;
  }

  function parentGate(onPass) {
    var a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7), tries = 0;
    var div = modal(
      "<h2>" + esc(T("gate.title")) + "</h2>" +
      '<p style="text-align:center;font-weight:700;margin:0">' + esc(T("gate.prompt")) + "</p>" +
      '<div class="field"><label for="gate-in" style="text-align:center;font-size:1.6rem">' + a + " × " + b + " = ?</label>" +
      '<input id="gate-in" type="number" inputmode="numeric" autocomplete="off" style="text-align:center;font-size:1.6rem"></div>' +
      '<p id="gate-msg" class="hint-text" style="text-align:center" aria-live="polite"></p>' +
      '<div class="row"><button class="btn" data-act="gateCancel">' + esc(T("gate.cancel")) + '</button><button class="btn primary" data-act="gateGo">' + esc(T("gate.go")) + "</button></div>",
      {
        gateCancel: function () { closeOverlays(); },
        gateGo: function () {
          var v = parseInt(div.querySelector("#gate-in").value, 10);
          if (v === a * b) { closeOverlays(); onPass(); return; }
          tries++;
          if (tries >= 3) { closeOverlays(); return; }
          div.querySelector("#gate-msg").textContent = "That's not quite it. Please try again.";
        }
      }
    );
    div.querySelector("#gate-in").addEventListener("keydown", function (e) { if (e.key === "Enter") overlayActions.gateGo(); });
  }

  // ================================================================ SCREENS

  function SplashScreen() {
    var timer;
    return {
      noTalk: true,
      html: '<main class="screen splash" data-act="splashGo">' + pipHtml(170, "cheer", "cheer") +
        '<h1 class="logo-word"><span class="l">Little</span><span class="s">Steps</span> <span class="w">World</span></h1>' +
        '<p class="tag">' + esc(T("app.tagline")) + "</p>" +
        '<p class="byline">A free humanitarian initiative by TitanTech (Pty) Ltd · South Africa</p>' + (canTalk() ? '<button class="btn primary splash-play" data-act="splashGo" aria-label="Play"><span aria-hidden="true">▶</span></button>' : "") + "</main>",
      actions: { splashGo: function () { clearTimeout(timer); next(); } },
      // The voice needs one touch before it may speak, so wait for the big play button.
      mount: function () { if (!canTalk()) timer = setTimeout(next, 1800); },
      leave: function () { clearTimeout(timer); }
    };
    function next() {
      var p = S.profiles.filter(function (x) { return x.id === S.activeId; })[0];
      if (p) { setActive(p); goHome(); } else go(WhoScreen);
    }
  }

  /** Children who talk with pictures land on their talk board, with the map behind it. */
  function goHome() { go(MapScreen); if (settings().talkFirst) openTalk(); }

  var updateReady = false; // a newer version is saved and waiting
  function WhoScreen() {
    var list = S.profiles.map(function (p) {
      return '<button class="profile-btn" data-act="pick" data-id="' + esc(p.id) + '"><span class="av" aria-hidden="true">' + esc(p.avatar) + "</span>" + esc(p.name) + "</button>";
    }).join("");
    return {
      noTalk: !P,
      html: '<main class="screen who sky-bg">' + A.hills() +
        '<div class="pip-say" style="position:relative;z-index:1;margin-top:.6rem">' + pipHtml(96) + '<div class="say-bubble">' + esc(S.profiles.length ? "Who is playing today?" : "Hello! I'm Pip. Let's get started!") + "</div></div>" +
        "<h1>" + esc(T("who.title")) + "</h1>" +
        '<p class="preview-note"><b>Early preview.</b> Therapists and teachers have looked at this app and given informal feedback. It has not had a formal review yet. Please play alongside your child.</p>' +
        '<div class="profiles">' + list +
        '<button class="profile-btn add" data-act="add"><span class="av" aria-hidden="true">➕</span>' + esc(T("who.add")) + "</button></div>" +
        '<div class="who-foot"><button class="btn small ghost" data-act="guest">🎈 ' + esc(T("who.guest")) + '</button><button class="btn small ghost" data-act="grownups">🔒 ' + esc(T("nav.grownups")) + '</button><button class="btn small ghost" data-act="guide">❓ How to use</button><button class="btn small ghost" data-act="ideas">💡 Ideas by condition</button></div><p class="ver">Version ' + esc(L.VERSION) + '</p>' +
        "</main>",
      actions: {
        pick: function (el) {
          var p = S.profiles.filter(function (x) { return x.id === el.getAttribute("data-id"); })[0];
          if (p) { setActive(p); sfx.tap(); goHome(); }
        },
        add: function () { go(NewProfileScreen); },
        guide: function () { go(GuideScreen); },
        ideas: function () { go(IdeasScreen); },
        guest: function () {
          var g = L.newProfile("Explorer", "🎈", Date.now()); g.guest = true;
          setActive(g); go(MapScreen);
        }
      },
      listen: function () { return [{ text: S.profiles.length ? "Who is playing today?" : "Hello! I'm Pip." }].concat(readable(".profile-btn, [data-act=guest]", function (el) { return el.lastChild.textContent.replace(/^\W+/, ""); })); },
      mount: function () { if (updateReady) { location.reload(); return; } speak(S.profiles.length ? "Who is playing today? Tap your picture." : "Hello! I'm Pip. Let's get started!"); }
    };
  }

  function NewProfileScreen() {
    var avatar = L.AVATARS[0], colour = L.PIP_COLOURS[0], helps = [];
    function avatars() { return L.AVATARS.map(function (a) { return '<button class="pick" data-act="av" data-v="' + a + '" aria-pressed="' + (a === avatar) + '" aria-label="Picture ' + a + '">' + a + "</button>"; }).join(""); }
    function colours() { return L.PIP_COLOURS.map(function (c) { return '<button class="swatch" style="background:' + c + '" data-act="col" data-v="' + c + '" aria-pressed="' + (c === colour) + '" aria-label="Pip colour"></button>'; }).join(""); }
    return {
      noTalk: true,
      html: '<main class="screen sky-bg">' + A.hills() +
        '<div class="topbar">' + backBtn("who") + '<div class="spacer"></div>' + listenButton() + "</div>" +
        '<div class="form card"><h1 style="font-size:1.5rem">' + esc(T("who.add")) + "</h1>" +
        '<div class="field"><label for="np-name">Name or nickname (optional)</label><input id="np-name" type="text" maxlength="24" autocomplete="off" placeholder="Explorer">' +
        '<p class="hint-text">A first name or nickname is enough. No surname, birthday or photo is needed.</p></div>' +
        '<div class="field"><span class="lab">Pick a picture</span><div class="pickrow" id="avs">' + avatars() + "</div></div>" +
        '<div class="field"><span class="lab">Pick Pip\'s colour</span><div class="pickrow" id="cols">' + colours() + "</div></div>" +
        '<div class="field"><span class="lab">For grown-ups: what helps this child?</span><p class="hint-text" style="margin:0 0 .5rem">Choose any, or none. You can change this later in Grown-ups. Nothing about a diagnosis is saved.</p>' + conditionPicker() + '<div class="helps" id="helps">' + supportsHtml(helps) + "</div></div>" +
        '<div style="display:flex;justify-content:center" id="pv">' + A.pip({ colour: colour, size: 100 }) + "</div>" +
        '<button class="btn primary" data-act="create">Let\'s go! 🚀</button></div></main>',
      actions: {
        useCond: function () { condition(document.getElementById("cond").value)[1].forEach(function (id) { if (helps.indexOf(id) < 0) helps.push(id); }); document.getElementById("helps").innerHTML = supportsHtml(helps); document.getElementById("helps").scrollIntoView({ block: "center" }); toast("Switched on"); },
        sup: function (el) { helps = toggled(helps, el.getAttribute("data-id")); document.getElementById("helps").innerHTML = supportsHtml(helps); },
        av: function (el) { avatar = el.getAttribute("data-v"); document.getElementById("avs").innerHTML = avatars(); speak(AVATAR_NAMES[avatar] || avatar); },
        col: function (el) { colour = el.getAttribute("data-v"); document.getElementById("cols").innerHTML = colours(); document.getElementById("pv").innerHTML = A.pip({ colour: colour, size: 100 }); speak(COLOUR_NAMES[colour]); },
        create: function () {
          var p = L.newProfile(document.getElementById("np-name").value, avatar, Date.now());
          p.pip.colour = colour;
          p.settings = withSupports(p.settings, helps);
          S.profiles.push(p); setActive(p); goHome();
        }
      },
      ownListen: true,
      listen: function () { return [{ text: "Pick a picture.", el: function () { return document.getElementById("avs"); } }, { text: "Pick Pip's colour.", el: function () { return document.getElementById("cols"); } }, { text: "Then tap the green button.", el: function () { return app.querySelector("[data-act=create]"); } }]; },
      mount: function () { readList(this.listen()); }
    };
  }

  /** The same back button, in the same corner, on every screen. */
  function backBtn(act, word, label) {
    return '<button class="btn small back-btn" data-act="' + act + '" aria-label="' + esc(label || "Back") + '"><span class="arrow" aria-hidden="true">←</span><span class="bw">' + esc(word || "Back") + "</span></button>";
  }
  function topbarChild(title, back) {
    return '<div class="topbar">' + (back || backBtn("who", "Players", "Back to who is playing")) +
      '<div class="title opt">' + (title || "") + "</div>" +
      musicButton() + '<button class="btn small ghost" data-act="garden" aria-label="' + esc(T("nav.garden")) + '"><span class="ico">🌷</span></button>' +
      '<button class="btn small ghost" data-act="grownups" aria-label="' + esc(T("nav.grownups")) + '"><span class="ico">🔒</span></button></div>';
  }

  function MapScreen() {
    if (!P) { return WhoScreen(); }
    var s = settings();
    var greet = pipLine("welcome");
    var body;
    if (s.simplified) {
      body = '<h1 class="section-title" style="font-size:1.4rem">' + esc(T("map.title")) + '</h1><div class="world-list">' + L.WORLDS.map(function (w) {
        var n = suits(L.activitiesForWorld(w.id)).length;
        return '<button class="world-row" style="--c:' + w.colour + '" data-act="world" data-id="' + w.id + '"><span class="bubble" aria-hidden="true">' + w.icon + "</span><span><b>" + esc(w.name) + "</b><span>" + (n ? n + " to play" : "Growing soon 🌱") + "</span></span></button>";
      }).join("") + "</div>";
    } else {
      body = '<h1 class="sr">' + esc(T("map.title")) + '</h1><div class="map-wrap"><div class="map-sea">' + A.mapBackground(L.WORLDS) + "</div>" +
        '<div class="map-pip">' + pipHtml(110) + "</div>" +
        L.WORLDS.map(function (w) {
          var n = suits(L.activitiesForWorld(w.id)).length;
          return '<button class="world-node' + (n ? "" : " soon") + '" style="left:' + w.x + "%;top:" + w.y + "%;--c:" + w.colour + '" data-act="world" data-id="' + w.id + '" aria-label="' + esc(w.name) + (n ? ", " + n + " games" : ", growing soon") + '">' +
            '<span class="bubble" aria-hidden="true">' + w.icon + (n ? '<span class="count">' + n + "</span>" : '<span class="count">🌱</span>') + "</span>" +
            '<span class="name">' + esc(w.short) + "</span></button>";
        }).join("") + "</div>";
    }
    return {
      html: '<main class="screen sky-bg">' + topbarChild('<span class="logo-word top-logo"><span class="l">Little</span><span class="s">Steps</span> <span class="w">World</span></span>') +
        '<div class="pip-say" style="padding:0 1rem .6rem;' + (s.companion ? "" : "display:none") + '"><div class="say-bubble" style="margin-left:.4rem">' + esc(greet) + "</div></div>" + toolsRow() +
        body + "</main>",
      actions: { world: function (el) { sfx.tap(); go(WorldScreen, el.getAttribute("data-id")); }, day: function () { go(DayScreen); }, calm: function () { go(RegulateScreen); }, timer: function () { go(TimerScreen); }, choose: function () { go(ChooseScreen); } },
      listen: function () { return [{ text: "Where shall we go?" }].concat(readable(".tool", boldText)).concat(readable("[data-act=world]", function (el) { return worldById(el.getAttribute("data-id")).name; })); },
      mount: function () { speak((s.companion ? greet : "Where shall we go?") + firstHelp("map", "Tap a picture to go there. Tap Listen to hear the names.")); }
    };
  }

  function levelDots(level, max) { return '<span class="lvl" aria-label="Level ' + level + ' of ' + max + '">' + [1, 2, 3, 4, 5].slice(0, max).map(function (i) { return '<i class="' + (i <= level ? "on" : "") + '"></i>'; }).join("") + "</span>"; }

  function WorldScreen(worldId) {
    var w = worldById(worldId);
    var games = suits(L.activitiesForWorld(worldId));
    var ids = games.map(function (g) { return g.id; });
    var recs = L.recommend(P.progress, ids, P.assigned, Date.now(), ids.length);
    var line = pipLine("worldIntro", { world: w.name });
    var tint = A.shade(w.colour, 150);
    var cards = recs.map(function (r) {
      var g = L.findActivity(r.gameId);
      var why = (P.assigned.indexOf(g.id) >= 0 ? "⭐ " : "") + (r.reasons[0] || "");
      return '<button class="game-card" data-act="play" data-id="' + g.id + '">' + levelDots(L.effectiveLevel(P, g.id), g.levels) +
        '<span class="gi" style="--tint:' + tint + '" aria-hidden="true">' + (GAME_ICON[g.id] || "🎲") + "</span><b>" + esc(g.title) + '</b><span class="why">' + esc(why) + "</span></button>";
    }).join("");
    var empty = "";
    if (!games.length) {
      var others = L.recommend(P.progress, suits(L.playableActivities()).map(function (a) { return a.id; }), P.assigned, Date.now(), 3);
      empty = '<div class="empty-note">🌱 ' + esc(T("world.empty")) + '</div><div class="section-title">' + esc(T("world.forYou")) + '</div><div class="games">' + others.map(function (r) {
        var g = L.findActivity(r.gameId);
        return '<button class="game-card" data-act="play" data-id="' + g.id + '"><span class="gi" style="--tint:#FFF1C9" aria-hidden="true">' + (GAME_ICON[g.id] || "🎲") + "</span><b>" + esc(g.title) + '</b><span class="why">' + esc(worldById(g.worldId).name) + "</span></button>";
      }).join("") + "</div>";
    }
    return {
      html: '<main class="screen sky-bg">' + topbarChild("", backBtn("home", T("nav.home"), "Back to the map")) +
        '<section class="world-hero" style="--c:' + w.colour + '">' + A.deco() + '<span class="big" aria-hidden="true">' + w.icon + "</span><div><h1>" + esc(w.name) + "</h1><p>" + esc(w.blurb) + "</p></div></section>" +
        (games.length ? '<div class="section-title">' + esc(T("world.forYou")) + '</div><div class="games"' + (worldId === "story" ? ' style="padding-bottom:1rem"' : "") + ">" + cards + "</div>" : empty) +
        (worldId === "story" ? myStoriesHtml() : "") + "</main>",
      actions: { play: function (el) { startActivity(el.getAttribute("data-id")); }, mystory: function (el) { go(StoryScreen, el.getAttribute("data-id")); } },
      listen: function () { return [{ text: w.name + ". Pick a game." }].concat(readable(".game-card", boldText)); },
      mount: function () { speak((settings().companion ? line : w.name + ".") + firstHelp("world", "Tap Listen to hear the games.")); }
    };
  }

  function extraStories() {
    return (P && P.stories ? P.stories : []).concat(L.packStories(S.packs || []));
  }
  function myStoriesHtml() {
    var list = extraStories();
    if (!list.length) return "";
    return '<div class="section-title">📚 My stories</div><div class="games">' + list.map(function (st) {
      return '<button class="game-card" data-act="mystory" data-id="' + esc(st.id) + '"><span class="gi" style="--tint:#EFE6FA" aria-hidden="true">' + esc((st.pages[0] && st.pages[0].emoji) || "📘") + "</span><b>" + esc(st.title) + '</b><span class="why">' + st.pages.length + " pages</span></button>";
    }).join("") + "</div>";
  }

  // ---------------------------------------------------------------- game sessions
  var session = null;
  function roundsFor(engine) { return engine === "memory" ? (settings().shortGames ? 1 : 2) : engine === "sequence" ? (settings().shortGames ? 2 : 3) : settings().shortGames ? Math.ceil(L.ROUNDS_PER_SESSION / 2) : L.ROUNDS_PER_SESSION; }

  function startActivity(id) {
    var a = L.findActivity(id);
    if (!a) return;
    if (a.engine === "story") { go(StoryScreen, id); return; }
    if (a.engine === "draw") { go(DrawScreen, id); return; }
    if (a.engine === "music") { go(MusicScreen, id); return; }
    if (a.engine === "colour") { go(ColourScreen, id); return; }
    if (a.engine === "trace") { go(TraceScreen, id); return; }
    if (a.engine === "touch") { go(TouchScreen, id); return; }
    if (a.engine === "movement") { go(MovementScreen, id); return; }
    session = { id: id, activity: a, index: 0, total: roundsFor(a.engine), started: Date.now(), paused: false };
    nextRound();
  }

  function nextRound() {
    var level = L.effectiveLevel(P, session.id);
    session.round = L.makeRound(session.id, level, seed());
    session.attempts = 0; session.hints = 0; session.solved = false; session.roundStart = Date.now();
    var r = session.round;
    if (r.engine === "choice") {
      var cap = Math.min(settings().maxChoices, settings().simplified ? 2 : 4);
      if (!r.noCap && r.choices.length > cap) {
        var keep = r.choices.filter(function (c) { return c.id === r.answerId; }).concat(r.choices.filter(function (c) { return c.id !== r.answerId; }).slice(0, cap - 1));
        r.choices = r.choices.filter(function (c) { return keep.indexOf(c) >= 0; });
      }
      go(ChoiceScreen);
    } else if (r.engine === "memory") go(MemoryScreen);
    else go(SequenceScreen);
  }

  function gameTop() {
    var dots = "";
    for (var i = 0; i < session.total; i++) dots += '<i class="' + (i < session.index ? "done" : i === session.index ? "now" : "") + '"></i>';
    return '<div class="topbar">' + backBtn("leaveGame") + '<button class="btn small" data-act="pause" aria-label="' + esc(T("nav.pause")) + '"><span class="ico">⏸️</span></button>' +
      '<div class="title"><span class="sr">Round ' + (session.index + 1) + " of " + session.total + '</span><span class="dots" aria-hidden="true" style="justify-content:center">' + dots + "</span></div>" +
      '<button class="btn small sun" data-act="repeat" aria-label="' + esc(T("game.repeat")) + '"><span class="ico">🔊</span></button></div>';
  }
  function gamePip(text, mood) {
    if (!settings().companion) return "";
    return '<div class="game-pip" aria-hidden="true">' + pipHtml(76, mood || "happy", mood === "cheer" ? "cheer" : "bob") + (text ? '<div class="say-bubble">' + esc(text) + "</div>" : "") + "</div>";
  }
  function setPip(text, mood) {
    var el = app.querySelector(".game-pip");
    if (!el) return;
    el.outerHTML = gamePip(text, mood);
  }

  var commonGameActions = {
    leaveGame: function () { endSessionEarly(); },
    pause: function () {
      stopSpeech();
      endParty();
      modal("<h2>⏸️ " + esc(T("game.paused")) + "</h2>" + '<div style="display:flex;justify-content:center">' + pipHtml(90, "happy") + "</div>" +
        '<div class="row"><button class="btn" data-act="exitGame">🏠 ' + esc(T("game.exit")) + '</button><button class="btn primary" data-act="resume">▶️ ' + esc(T("game.resume")) + '</button></div><div class="row"><button class="btn small" data-act="calmNow">🌈 Regulate</button><button class="btn small" data-act="changePlayer">👥 Change player</button></div>',
        { calmNow: function () { closeOverlays(); addActiveTime(); session = null; go(RegulateScreen); }, changePlayer: function () { closeOverlays(); session = null; go(WhoScreen); }, resume: function () { closeOverlays(); }, exitGame: function () { closeOverlays(); endSessionEarly(); } }, { focus: ".btn.primary" });
      speak("Game paused. Tap the green button to keep playing, or the house to stop. To change player, tap the two people.");
    },
    repeat: function () { askRound(session.round.speak, true); }
  };

  /** The answer choices as spoken items. Left out when the question already says the answer word. */
  function choiceItems(r, always) {
    if (r.quietChoices) return []; // reading the shuffled list would drown out the order to remember
    var list = r.engine === "sequence" ? r.shuffled.map(function (x) { return { id: x.id, label: x.label }; })
      : r.engine === "choice" ? r.choices.filter(function (c) { return c.visual.kind === "pic" || c.visual.kind === "text"; }) : [];
    if (!list.length) return [];
    var asked = " " + r.speak.toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
    var given = r.engine === "sequence"
      ? list.every(function (c) { return asked.indexOf(" " + c.label.toLowerCase() + " ") >= 0; })
      : list.some(function (c) { return c.id === r.answerId && c.visual.kind === "text" && asked.indexOf(" " + c.label.toLowerCase() + " ") >= 0; });
    if (given && !(always && r.engine === "sequence")) return [];
    return list.map(function (c) {
      return { text: c.label + ".", el: function () { return app.querySelector('.choice[data-id="' + c.id + '"], .seq-opt[data-id="' + c.id + '"]'); } };
    });
  }
  /** Asks the question, then reads the choices (or plays the claps to count). */
  function askRound(text, always) {
    var r = session.round;
    if (r.display && r.display.kind === "beats") {
      speak(text, function (cancelled) { if (!cancelled && session && session.round === r && !session.solved && !document.querySelector(".overlay, .talk")) playBeats(r.display.count); });
    } else readList([{ text: text }].concat(session.solved ? [] : choiceItems(r, always)));
  }

  function endSessionEarly() {
    addActiveTime();
    var w = session ? session.activity.worldId : null;
    session = null;
    if (w) go(WorldScreen, w); else go(MapScreen);
  }
  function addActiveTime() {
    if (!session || !P) return;
    var ms = Math.min(Date.now() - session.started, 10 * 60000);
    var next = Object.assign({}, P, { activeMs: (P.activeMs || 0) + ms });
    session.started = Date.now();
    updateProfile(next);
  }

  function recordRound(word) {
    var r = session.round;
    var firstTry = r.engine === "memory" ? session.attempts <= r.pairs * 2 : session.attempts === 1;
    updateProfile(L.applyRound(P, session.id, { t: Date.now(), firstTry: firstTry, attempts: session.attempts, hints: session.hints, level: r.level }, word));
  }

  function afterSolved(mood, line) {
    session.solved = true;
    sfx.right();
    celebrate(false, session.id === "rhythm-match"); // no extra clapping in the game about counting claps
    setPip(line, "cheer");
    var next = app.querySelector("#next");
    if (next) { next.hidden = false; next.focus(); }
  }

  function goNext() {
    session.index++;
    if (session.index >= session.total) finishSession();
    else nextRound();
  }

  function finishSession() {
    addActiveTime();
    var res = L.finishSession(P, session.id, session.activity.worldId);
    updateProfile(res.profile);
    go(ResultScreen, { decision: res.decision, cert: res.newCertificate, id: session.id, world: session.activity.worldId });
  }

  // ---- visuals
  function visual(v, opts) {
    opts = opts || {};
    switch (v.kind) {
      case "emoji": return '<span aria-hidden="true">' + v.value + "</span>";
      case "text": return '<span class="' + (opts.inChoice ? "letter" : "word") + '" style="--len:' + String(v.value).length + '">' + esc(v.value) + "</span>";
      case "number": return '<span class="num" style="--len:' + String(v.value).length + '">' + v.value + "</span>";
      case "shape": return A.shape(v.value, v.colour);
      case "colour": return '<span class="cpatch" style="background:' + v.value + '">' + (opts.showName ? '<span class="cname">' + esc(v.name) + "</span>" : "") + "</span>";
      case "face": return A.face(v.value);
      case "group": { var s = ""; for (var i = 0; i < v.count; i++) s += "<span>" + v.emoji + "</span>"; return '<span class="grp" aria-hidden="true">' + s + "</span>"; }
      case "sum": {
        var a = "", b = "";
        for (var x = 0; x < v.a; x++) a += "<span>" + v.emoji + "</span>";
        for (var y = 0; y < v.b; y++) b += "<span>" + v.emoji + "</span>";
        return '<span class="grp" aria-hidden="true" style="max-width:11rem">' + a + '</span><span class="plus">+</span><span class="grp" aria-hidden="true" style="max-width:11rem">' + b + "</span>";
      }
      case "pattern": return '<span class="pat" style="--k:' + (v.items.length + 1) + '" aria-hidden="true">' + v.items.map(function (i) { return visual(i); }).join("") + '<span class="q">?</span></span>';
      case "sound": return '<span class="sound">🔊 ' + esc(v.value) + "!</span>";
      case "pic": return '<span class="picv"><span aria-hidden="true">' + v.emoji + '</span><span class="cap" style="--len:' + Math.max.apply(null, v.label.split(" ").map(function (x) { return x.length; })) + '">' + esc(v.label) + "</span></span>";
      case "minus": {
        var m = "";
        for (var k = 0; k < v.a; k++) m += '<span class="' + (k >= v.a - v.b ? "gone" : "") + '">' + v.emoji + "</span>";
        return '<span class="grp" aria-hidden="true">' + m + "</span>";
      }
      case "grid": return '<span class="gridv" style="--cols:' + v.cols + '" aria-hidden="true">' + v.cells.map(function (c) { return "<span>" + c + "</span>"; }).join("") + "</span>";
      case "faceTone": return A.face(v.value, v.tone);
      case "clock": return A.clock(v.hour, v.minute);
      case "beats": return '<span class="beats"><span class="ear" aria-hidden="true">👂</span><button class="btn small sun" data-act="playBeats">▶️ Listen</button><span class="dots-reveal" aria-hidden="true">' + (opts.reveal ? new Array(v.count + 1).join("👏") : "") + "</span></span>";
      case "coin": return A.coin(v.cents);
      case "coins": return '<span class="coinrow">' + v.cents.map(function (c) { return A.coin(c); }).join("") + "</span>";
      case "scene": return '<span class="scene"><span class="se" aria-hidden="true">' + v.emoji + "</span></span>";
      case "sized": return '<span aria-hidden="true" style="font-size:min(' + v.scale + 'rem, 66cqw);line-height:1">' + v.value + "</span>";
    }
    return "";
  }

  function ChoiceScreen() {
    var r = session.round, a = session.activity;
    var n = r.choices.length;
    var showNames = false;
    function choicesHtml() {
      return r.choices.map(function (c) {
        return '<button class="choice" data-act="choose" data-id="' + esc(c.id) + '" aria-label="' + esc(c.label) + '">' + visual(c.visual, { inChoice: true, showName: showNames }) + "</button>";
      }).join("");
    }
    return {
      html: '<main class="screen game">' + gameTop() +
        '<div class="stage"><h1 class="prompt">' + esc(r.prompt) + "</h1>" +
        (r.display ? '<div class="display" aria-hidden="true">' + visual(r.display) + "</div>" : "") +
        '<div class="choices n' + n + (r.cols ? " gridmode" : "") + '" style="--n:' + (r.cols || n) + '" id="choices">' + choicesHtml() + "</div>" +
        '<div class="game-actions"><button class="btn sky" data-act="hint">💡 ' + esc(T("game.hint")) + '</button><button class="btn primary" id="next" data-act="next" hidden>' + esc(T("game.next")) + " ➜</button></div>" +
        "</div>" + gamePip(session.index === 0 ? pipLine("gameIntro", { game: a.title.replace(/\?$/, "") }) : "") + "</main>",
      actions: Object.assign({}, commonGameActions, {
        choose: function (el) {
          if (session.solved) return;
          var id = el.getAttribute("data-id");
          session.attempts++;
          if (L.isCorrect(r, id)) {
            el.classList.add("right");
            var label = r.choices.filter(function (c) { return c.id === id; })[0].label;
            var line = pipLine("correct");
            var extra = a.id === "animal-sounds" ? " The " + label + " says " + L.ANIMALS.filter(function (x) { return x.id === id; })[0].sound + "." :
              a.id === "emotion-find" ? " That face looks " + label + "." : " " + label + "!";
            speak(line + extra + onwards());
            announce(line);
            recordRound(a.id === "picture-word" || a.id === "animal-sounds" ? label : undefined);
            afterSolved("cheer", line);
          } else {
            el.classList.add("tried");
            el.classList.remove("wobble"); void el.offsetWidth; el.classList.add("wobble");
            sfx.soft();
            var t = pipLine("tryAgain");
            setPip(t, "think");
            // Say what was tapped, so a child who cannot read learns its name.
            var picked = choiceName(r.choices.filter(function (c) { return c.id === id; })[0]);
            var help = session.attempts >= 2;
            if (help) showHint(true);
            speak((picked ? picked + ". " : "") + t + (help ? " " + r.hint : ""), function (cancelled) { if (help && !cancelled) replayBeats(); });
          }
        },
        hint: function () { showHint(false); },
        next: function () { goNext(); },
        playBeats: function () { playBeats(r.display.count); }
      }),
      mount: function () {
        var first = session.index === 0, intro = pipLine("gameIntro", { game: a.title.replace(/\?$/, "") });
        setTimeout(function () { if (session && session.round === r) askRound(first ? intro + " " + r.speak : r.speak); }, 250);
      }
    };
    function replayBeats() { if (r.display && r.display.kind === "beats" && session && session.round === r && !session.solved) playBeats(r.display.count); }
    function showHint(auto) {
      if (session.solved) return;
      session.hints++;
      showNames = r.choices[0].visual.kind === "colour";
      if (r.display && r.display.kind === "beats") { var dr = app.querySelector(".dots-reveal"); if (dr) dr.textContent = new Array(r.display.count + 1).join("👏"); }
      if (showNames) document.getElementById("choices").innerHTML = choicesHtml();
      var btns = app.querySelectorAll(".choice");
      for (var i = 0; i < btns.length; i++) if (btns[i].getAttribute("data-id") === r.answerId) btns[i].classList.add("glow");
      var line = pipLine("hint");
      setPip(line, "happy");
      if (!auto) speak(line + " " + r.hint, function (cancelled) { if (!cancelled) replayBeats(); });
    }
  }

  function MemoryScreen() {
    var r = session.round;
    var up = [], matched = {}, busy = false;
    var cols = r.cards.length <= 4 ? 2 : r.cards.length <= 6 ? 3 : 4;
    function cardHtml(c) {
      var isUp = up.indexOf(c.uid) >= 0 || matched[c.key];
      return '<button class="mem-card' + (isUp ? " up" : "") + (matched[c.key] ? " matched" : "") + '" data-act="flip" data-uid="' + c.uid + '" aria-label="' + (isUp ? "Card showing " + esc(c.text || c.emoji) : "Hidden card") + '">' +
        (isUp ? c.emoji : '<span class="back" aria-hidden="true">✦</span>') + "</button>";
    }
    function redraw() { document.getElementById("mem").innerHTML = r.cards.map(cardHtml).join(""); }
    return {
      html: '<main class="screen game">' + gameTop() + '<div class="stage"><h1 class="prompt">' + esc(r.prompt) + "</h1>" +
        '<div class="mem-grid" id="mem" style="--cols:' + cols + '">' + r.cards.map(cardHtml).join("") + "</div>" +
        '<div class="game-actions"><button class="btn sky" data-act="hint">💡 ' + esc(T("game.hint")) + '</button><button class="btn primary" id="next" data-act="next" hidden>' + esc(T("game.next")) + " ➜</button></div></div>" +
        gamePip(session.index === 0 ? pipLine("gameIntro", { game: session.activity.title.replace(/\?$/, "") }) : "") + "</main>",
      actions: Object.assign({}, commonGameActions, {
        flip: function (el) {
          if (busy || session.solved) return;
          var uid = el.getAttribute("data-uid");
          var card = r.cards.filter(function (c) { return c.uid === uid; })[0];
          if (matched[card.key] || up.indexOf(uid) >= 0) return;
          sfx.tap();
          up.push(uid); redraw();
          var name = card.text || emojiName(card.emoji);
          speak(name);
          if (up.length === 2) {
            session.attempts++;
            var a = r.cards.filter(function (c) { return c.uid === up[0]; })[0], b = card;
            if (a.key === b.key) {
              matched[a.key] = true; up = []; redraw(); sfx.right();
              if (Object.keys(matched).length === r.pairs) {
                var line = pipLine("correct"); speak(name + ". A match! " + line + onwards()); recordRound(); afterSolved("cheer", line);
              } else speak(name + ". A match!");
            } else {
              busy = true;
              setTimeout(function () { up = []; busy = false; redraw(); }, 1300);
            }
          }
        },
        hint: function () {
          if (session.solved || busy) return;
          session.hints++;
          var hidden = r.cards.filter(function (c) { return !matched[c.key]; });
          if (!hidden.length) return;
          var key = hidden[0].key;
          var pair = r.cards.filter(function (c) { return c.key === key; }).map(function (c) { return c.uid; });
          up = pair; busy = true; redraw(); setPip(pipLine("hint"), "happy"); speak("Here's a pair.");
          setTimeout(function () { up = []; busy = false; redraw(); }, 1600);
        },
        next: function () { goNext(); }
      }),
      mount: function () { setTimeout(function () { if (session && session.round === r) askRound(r.speak); }, 250); }
    };
  }

  function SequenceScreen() {
    var r = session.round, tapped = [], wrongInRow = 0;
    function slots() {
      return r.order.map(function (id, i) {
        var st = tapped[i] ? r.shuffled.filter(function (s) { return s.id === tapped[i]; })[0] : null;
        return '<div class="seq-slot' + (st ? " filled" : "") + '"><span class="n">' + (i + 1) + "</span>" + (st ? '<span aria-hidden="true">' + st.emoji + "</span><small>" + esc(st.label) + "</small>" : "") + "</div>";
      }).join("");
    }
    function opts() {
      return r.shuffled.map(function (s) {
        return '<button class="seq-opt' + (tapped.indexOf(s.id) >= 0 ? " used" : "") + '" data-act="step" data-id="' + s.id + '"><b aria-hidden="true">' + s.emoji + "</b><span>" + esc(s.label) + "</span></button>";
      }).join("");
    }
    function redraw() { document.getElementById("slots").innerHTML = slots(); document.getElementById("opts").innerHTML = opts(); }
    function glowNext() {
      var nextId = r.order[tapped.length];
      var el = app.querySelector('.seq-opt[data-id="' + nextId + '"]');
      if (el) el.classList.add("glow");
    }
    return {
      html: '<main class="screen game">' + gameTop() + '<div class="stage"><h1 class="prompt">' + esc(r.prompt) + "</h1>" +
        '<div class="seq-slots" id="slots" aria-label="Your order">' + slots() + "</div>" +
        '<div class="seq-options" id="opts">' + opts() + "</div>" +
        '<div class="game-actions"><button class="btn sky" data-act="hint">💡 ' + esc(T("game.hint")) + '</button><button class="btn primary" id="next" data-act="next" hidden>' + esc(T("game.next")) + " ➜</button></div></div>" +
        gamePip(session.index === 0 ? pipLine("gameIntro", { game: session.activity.title.replace(/\?$/, "") }) : "") + "</main>",
      actions: Object.assign({}, commonGameActions, {
        step: function (el) {
          if (session.solved) return;
          var id = el.getAttribute("data-id");
          session.attempts++;
          var trial = tapped.concat([id]);
          var res = L.sequenceProgress(r, trial);
          var st = r.shuffled.filter(function (s) { return s.id === id; })[0];
          if (res === "wrong") {
            wrongInRow++;
            el.classList.remove("wobble"); void el.offsetWidth; el.classList.add("wobble");
            sfx.soft();
            var t = tapped.length ? "Hmm. What comes after " + r.shuffled.filter(function (s) { return s.id === tapped[tapped.length - 1]; })[0].label.toLowerCase() + "?" : "Hmm. What do we do first?";
            setPip(t, "think"); speak(st.label + ". " + t);
            if (wrongInRow >= 2) { session.hints++; glowNext(); }
            return;
          }
          wrongInRow = 0;
          tapped = trial; sfx.tap(); redraw(); speak(st.label);
          if (res === "done") {
            session.attempts = session.attempts - r.order.length + 1; // count only extra tries
            var line = pipLine("correct");
            setTimeout(function () { if (session && session.round === r) speak(line + " " + r.order.map(function (sid) { return r.shuffled.filter(function (s) { return s.id === sid; })[0].label; }).join(", ") + "." + onwards()); }, 700);
            recordRound(); afterSolved("cheer", line);
          }
        },
        hint: function () { if (session.solved) return; session.hints++; glowNext(); setPip(pipLine("hint"), "happy"); speak("Look where it's shining."); },
        next: function () { goNext(); }
      }),
      mount: function () { setTimeout(function () { if (session && session.round === r) askRound(r.speak); }, 250); }
    };
  }

  function ResultScreen(res) {
    var line = pipLine("sessionDone");
    var w = worldById(res.world);
    var brk = L.shouldSuggestBreak(P.activeMs || 0, P.sessionsSinceBreak || 0);
    var extra = res.decision.changed === 1 ? pipLine("levelUp") : "";
    var cert = res.cert ? '<div class="cert">🏅 Adventure certificate<br>' + esc(w.name) + " Explorer</div>" : "";
    var brkHtml = brk ? '<div class="say-bubble" style="max-width:26rem">' + esc(pipLine("breakTime")) + '</div><div class="result-actions"><button class="btn sun" data-act="takeBreak">🌿 Take a break</button></div>' : "";
    return {
      html: '<main class="screen result"><div class="flower-grow" aria-hidden="true">🌻</div>' + pipHtml(120, "cheer", "cheer") +
        "<h1>" + esc(line) + "</h1>" + (extra ? '<p style="font-weight:800;margin:0">' + esc(extra) + "</p>" : "") + cert + brkHtml +
        '<div class="result-actions"><button class="btn primary" data-act="again">🔁 ' + esc(T("game.again")) + '</button><button class="btn" data-act="back">' + esc(w.icon) + " " + esc(w.short) + '</button><button class="btn" data-act="garden">🌷 ' + esc(T("nav.garden")) + '</button><button class="btn" data-act="home">🗺️ ' + esc(T("nav.home")) + "</button></div></main>",
      actions: {
        again: function () { if (res.story) go(StoryScreen, res.id); else startActivity(res.id); },
        back: function () { go(WorldScreen, res.world); },
        takeBreak: function () { go(BreakScreen); }
      },
      listen: function () { return [{ text: line }].concat(readable(".result-actions .btn", function (el) { return el.textContent.replace(/^[^A-Za-z]+/, ""); })); },
      mount: function () { sfx.done(); celebrate(true); speak(line + (extra ? " " + extra : "") + (res.cert ? " You earned a certificate for " + w.name + "!" : "") + (brk ? " " + pipLine("breakTime") : "")); }
    };
  }

  function BreakScreen() {
    return {
      html: '<main class="screen result"><h1>Break time 🌿</h1><div class="breathe">Breathe…</div>' +
        '<p style="font-weight:800;max-width:24rem">Breathe in as the circle grows. Breathe out as it gets smaller. Have a drink of water or a stretch.</p>' +
        '<button class="btn primary" data-act="ready">I\'m ready</button></main>',
      actions: { ready: function () { updateProfile(Object.assign({}, P, { activeMs: 0, sessionsSinceBreak: 0 })); go(MapScreen); } },
      listen: function () { return [{ text: "Breathe in as the circle grows. Breathe out as it gets smaller. Have a drink of water or a stretch." }, { text: "Tap the green button when you are ready.", el: function () { return app.querySelector("[data-act=ready]"); } }]; },
      mount: function () { speak("Break time. Breathe in, and breathe out. Tap the green button when you are ready."); }
    };
  }

  // ---------------------------------------------------------------- story
  function StoryScreen(id) {
    var story = L.findStory(id);
    var personal = !story;
    if (!story) { var ps = extraStories().filter(function (x) { return x.id === id; })[0]; story = ps ? L.personalToStory(ps) : L.STORY_PIP; }
    var act = L.findActivity(id);
    var homeWorld = act ? act.worldId : "story";
    var recId = personal ? "my-stories" : id;
    var page = 0, history = [], answered = false;
    session = { id: recId, activity: act || { worldId: homeWorld, title: story.title }, index: 0, total: 1, started: Date.now() };
    function words(text) {
      return text.split(" ").map(function (w, i) { return '<button class="w" data-act="word" data-i="' + i + '">' + esc(w) + "</button>"; }).join(" ");
    }
    function pageHtml() {
      var p = story.pages[page];
      var actors = p.scene.map(function (e, i) { return '<span style="font-size:' + (i === 0 ? 4 : 3.2) + 'rem">' + e + "</span>"; }).join("");
      var pipIn = !personal && (page === 0 || page >= 3) ? '<span style="display:inline-block">' + A.pip({ colour: P.pip.colour, accessory: P.pip.accessory, size: 90 }) + "</span>" : "";
      if (p.photo) actors = '<img class="story-photo" src="' + esc(p.photo) + '" alt="">' + actors;
      var interact = "";
      if (p.choice) interact = '<div class="story-choices">' + p.choice.options.map(function (o, i) { return '<button class="choice" data-act="pick" data-i="' + i + '"><span aria-hidden="true">' + o.emoji + "</span><span>" + esc(o.label) + "</span></button>"; }).join("") + "</div>";
      if (p.question) interact = '<div class="story-choices">' + p.question.options.map(function (o, i) { return '<button class="choice" data-act="answer" data-i="' + i + '"><span aria-hidden="true">' + o.emoji + "</span><span>" + esc(o.label) + "</span></button>"; }).join("") + "</div>";
      var canNext = !p.choice && (!p.question || answered);
      var last = page === story.pages.length - 1;
      return '<div class="story-scene" aria-hidden="true"><span class="sun"></span><div class="actors">' + pipIn + actors + "</div></div>" +
        '<p class="story-text" id="stxt">' + words(p.text) + "</p>" + interact +
        '<div class="game-actions">' + (history.length ? '<button class="btn" data-act="prev">⬅ Back</button>' : "") +
        '<button class="btn sun" data-act="read">🔊 Read again</button>' +
        (canNext ? (last ? '<button class="btn primary" data-act="finish">🌟 ' + esc(T("game.done")) + "</button>" : '<button class="btn primary" data-act="nextp">Next ➜</button>') : "") + "</div>";
    }
    function render() { document.getElementById("page").innerHTML = pageHtml(); read(); }
    function read() {
      var text = story.pages[page].text;
      var btns = app.querySelectorAll("#stxt .w");
      var starts = []; var pos = 0;
      text.split(" ").forEach(function (w) { starts.push(pos); pos += w.length + 1; });
      var shown = page;
      speak(text, function (cancelled) {
        for (var i = 0; i < btns.length; i++) btns[i].classList.remove("on");
        if (cancelled || shown !== page || !document.getElementById("stxt")) return;
        var p = story.pages[page], o = (p.choice || (!answered && p.question) || {}).options;
        if (o) readList(readable(".story-choices .choice", function (el) { return el.textContent.replace(/^[^A-Za-z]+/, "") + "."; }));
        else if (page === 0) say("Tap the green button to turn the page.");
      }, function (e) {
        var idx = 0;
        for (var i = 0; i < starts.length; i++) if (starts[i] <= e.charIndex) idx = i;
        for (var j = 0; j < btns.length; j++) btns[j].classList.toggle("on", j === idx);
      });
    }
    function goPage(n) { history.push(page); page = n; answered = false; render(); }
    return {
      html: '<main class="screen sky-bg"><div class="topbar">' + backBtn("exit") + '<h1 class="title">' + esc(story.title) + '</h1><span style="width:52px"></span></div>' +
        '<div class="story-page" id="page">' + pageHtml() + "</div></main>",
      actions: {
        word: function (el) { var w = story.pages[page].text.split(" ")[+el.getAttribute("data-i")]; speak(w.replace(/[.,!?]/g, "")); },
        read: read,
        nextp: function () { var p = story.pages[page]; goPage(p.next !== undefined ? p.next : page + 1); },
        prev: function () { page = history.pop() || 0; answered = false; render(); },
        pick: function (el) { var o = story.pages[page].choice.options[+el.getAttribute("data-i")]; sfx.tap(); goPage(o.next); },
        answer: function (el) {
          var o = story.pages[page].question.options[+el.getAttribute("data-i")];
          if (o.correct) { el.classList.add("right"); sfx.right(); celebrate(); answered = true; speak(pipLine("correct") + " " + o.label + ". Tap the green button to go on."); setTimeout(function () { document.getElementById("page").innerHTML = pageHtml(); }, 900); }
          else { el.classList.add("tried"); sfx.soft(); speak(o.label + ". Let's think again. Look back at the story."); }
        },
        finish: function () {
          addActiveTime();
          updateProfile(L.applyRound(P, recId, { t: Date.now(), firstTry: true, attempts: 1, hints: 0, level: 1 }));
          var res = L.finishSession(P, recId, homeWorld);
          updateProfile(res.profile);
          go(ResultScreen, { decision: res.decision, cert: res.newCertificate, id: id, world: homeWorld, story: true });
        },
        exit: function () { session = null; go(WorldScreen, homeWorld); }
      },
      mount: function () { setTimeout(read, 300); }
    };
  }

  // ---------------------------------------------------------------- drawing
  function DrawScreen(id) {
    var COLS = ["#2B2340", "#E53935", "#FB8C1E", "#FFD12E", "#2EA84A", "#1E73D8", "#8E44AD", "#F48FB1", "#8D5A3B"];
    var colour = COLS[1], size = 14, erase = false, ctx, canvas, drawing = false, last = null, strokes = 0;
    session = { id: id, activity: L.findActivity(id), index: 0, total: 1, started: Date.now() };
    function tools() {
      return COLS.map(function (c) { return '<button class="swatch" style="background:' + c + '" data-act="col" data-v="' + c + '" aria-pressed="' + (!erase && c === colour) + '" aria-label="Colour"></button>'; }).join("") +
        [["S", 6], ["M", 14], ["L", 28]].map(function (s) { return '<button class="btn small" data-act="size" data-v="' + s[1] + '" aria-pressed="' + (size === s[1]) + '" aria-label="Brush ' + s[0] + '">' + '<span style="display:inline-block;width:' + (s[1] / 1.4 + 4) + "px;height:" + (s[1] / 1.4 + 4) + 'px;border-radius:50%;background:currentColor"></span></button>'; }).join("") +
        '<button class="btn small" data-act="eraser" aria-pressed="' + erase + '">🧽</button><button class="btn small" data-act="clear">🗑️</button>';
    }
    function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    return {
      html: '<main class="screen sky-bg"><div class="topbar">' + backBtn("exit") + '<h1 class="title opt">🖍️ Drawing Studio</h1>' + listenButton() + '<button class="btn small primary" data-act="finish">🌟 ' + esc(T("game.done")) + "</button></div>" +
        '<div class="draw-tools" id="tools">' + tools() + '</div><div class="canvas-wrap"><canvas id="cv" aria-label="Drawing area. Draw with your finger, mouse or stylus."></canvas></div></main>',
      actions: {
        col: function (el) { colour = el.getAttribute("data-v"); erase = false; document.getElementById("tools").innerHTML = tools(); speak(COLOUR_NAMES[colour]); },
        size: function (el) { size = +el.getAttribute("data-v"); document.getElementById("tools").innerHTML = tools(); speak(size < 10 ? "Small brush" : size < 20 ? "Medium brush" : "Big brush"); },
        eraser: function () { erase = !erase; document.getElementById("tools").innerHTML = tools(); speak(erase ? "Rubbing out" : "Drawing"); },
        clear: function () {
          modal("<h2>Start a new picture?</h2>" + '<div class="row"><button class="btn" data-act="no">Keep it</button><button class="btn primary" data-act="yes">New picture</button></div>',
            { no: closeOverlays, yes: function () { closeOverlays(); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); } });
          speak("Start a new picture? Tap the green button for a new picture.");
        },
        finish: function () {
          addActiveTime();
          updateProfile(L.applyRound(P, id, { t: Date.now(), firstTry: true, attempts: 1, hints: 0, level: 1 }));
          var res = L.finishSession(P, id, "creative"); updateProfile(res.profile);
          go(ResultScreen, { decision: res.decision, cert: res.newCertificate, id: id, world: "creative" });
        },
        exit: function () { session = null; go(WorldScreen, "creative"); }
      },
      ownListen: true,
      listen: function () { return [{ text: "Pick a colour and draw anything you like! When you are finished, tap the green button." }]; },
      mount: function () {
        canvas = document.getElementById("cv");
        var wrap = canvas.parentNode, dpr = window.devicePixelRatio || 1;
        canvas.width = wrap.clientWidth * dpr; canvas.height = wrap.clientHeight * dpr;
        ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr);
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        canvas.addEventListener("pointerdown", function (e) { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); dot(last); });
        canvas.addEventListener("pointermove", function (e) { if (!drawing) return; var p = pos(e); ctx.strokeStyle = erase ? "#fff" : colour; ctx.lineWidth = erase ? size * 2 : size; ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; });
        canvas.addEventListener("pointerup", function () { drawing = false; strokes++; });
        canvas.addEventListener("pointercancel", function () { drawing = false; });
        function dot(p) { ctx.fillStyle = erase ? "#fff" : colour; ctx.beginPath(); ctx.arc(p.x, p.y, (erase ? size * 2 : size) / 2, 0, Math.PI * 2); ctx.fill(); }
        speak("Pick a colour and draw anything you like!");
      }
    };
  }

  // ---------------------------------------------------------------- garden
  function GardenScreen() {
    var g = P.garden, bf = L.butterflies(g);
    function dressHtml() {
      return '<div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;justify-content:center">' + A.pip({ colour: P.pip.colour, accessory: P.pip.accessory, size: 110, mood: "cheer" }) +
        '<div><div class="pickrow" style="margin-bottom:.5rem">' + L.PIP_COLOURS.map(function (c) { return '<button class="swatch" style="background:' + c + '" data-act="pcol" data-v="' + c + '" aria-pressed="' + (P.pip.colour === c) + '" aria-label="Pip colour"></button>'; }).join("") + "</div>" +
        '<div class="pickrow">' + L.PIP_ACCESSORIES.map(function (a) { return '<button class="pick" data-act="pacc" data-v="' + a + '" aria-pressed="' + (P.pip.accessory === a) + '" aria-label="' + a + '">' + { none: "🚫", hat: "🎩", bow: "🎀", glasses: "👓", crown: "👑" }[a] + "</button>"; }).join("") + "</div></div></div>";
    }
    var certs = g.certificates.map(function (id) { var w = worldById(id); return w ? '<span class="stat"><span class="ico">🏅</span>' + esc(w.short) + "</span>" : ""; }).join("");
    var line = pipLine("garden");
    return {
      html: '<main class="screen sky-bg">' + topbarChild(esc(T("garden.title"))) +
        '<div class="topbar" style="padding-top:0"><button class="btn small" data-act="home">🗺️ ' + esc(T("nav.home")) + '</button></div><h1 class="sr">' + esc(T("garden.title")) + "</h1>" +
        '<div class="garden-scene" role="img" aria-label="Your garden has ' + g.flowers + " flowers and " + bf + ' butterflies">' + A.garden(g.flowers, bf, g.stars) + "</div>" +
        '<div class="garden-stats"><span class="stat"><span class="ico">🌻</span>' + g.flowers + ' flowers</span><span class="stat"><span class="ico">⭐</span>' + g.stars + ' stars</span><span class="stat"><span class="ico">🦋</span>' + bf + " butterflies</span>" + certs + "</div>" +
        '<div class="dress"><b>Dress up Pip</b><div id="dress">' + dressHtml() + "</div></div></main>",
      actions: {
        pcol: function (el) { updateProfile(Object.assign({}, P, { pip: { colour: el.getAttribute("data-v"), accessory: P.pip.accessory } })); document.getElementById("dress").innerHTML = dressHtml(); speak(COLOUR_NAMES[P.pip.colour]); },
        pacc: function (el) { updateProfile(Object.assign({}, P, { pip: { colour: P.pip.colour, accessory: el.getAttribute("data-v") } })); document.getElementById("dress").innerHTML = dressHtml(); speak(P.pip.accessory === "none" ? "Just Pip" : P.pip.accessory); }
      },
      listen: function () {
        function n(c, one, many) { return c + " " + (c === 1 ? one : many); }
        return [{ text: "This is your garden. You have " + n(g.flowers, "flower", "flowers") + ", " + n(g.stars, "star", "stars") + ", and " + n(bf, "butterfly", "butterflies") + "." },
          { text: "You can dress up Pip.", el: function () { return document.getElementById("dress"); } }];
      },
      mount: function () { speak(line); }
    };
  }

  // ---------------------------------------------------------------- talk board (AAC)
  /** What one child typed or built must not show up for the next child. */
  function resetTalk() { talk.cat = "quick"; talk.strip = []; talk.typed = ""; talk.said = []; talk.sign = null; offer = []; }
  var talk = { cat: "quick", strip: [], typed: "", said: [] };
  var TYPE_CAT = { id: "type", label: "Type", emoji: "⌨️", colour: "#3D4E9E" };
  function openTalk() {
    if (document.querySelector(".talk")) return;
    stopSpeech();
    endParty();
    var div = document.createElement("div");
    div.className = "talk"; div.setAttribute("role", "dialog"); div.setAttribute("aria-modal", "true"); div.setAttribute("aria-label", T("talk.title"));
    document.body.appendChild(div);
    renderTalk();
    var f = div.querySelector(".aac-card"); if (f) f.focus();
  }
  function closeTalk() { var t = document.querySelector(".talk"); if (t) t.parentNode.removeChild(t); stopSpeech(); }
  // ---------------------------------------------------------------- the family's own signs
  // Videos are too big for localStorage, so they live in IndexedDB on this device. The app ships no signs of its own.
  var signs = {}; // the active child's signs: card id -> { url, video }
  var SIGN_MAX = 30 * 1024 * 1024;
  function signStore(mode, work) {
    return new Promise(function (done, fail) {
      var open = indexedDB.open("littlesteps-signs", 1);
      open.onupgradeneeded = function () { open.result.createObjectStore("signs"); };
      open.onerror = function () { fail(open.error); };
      open.onsuccess = function () {
        var db = open.result, tx = db.transaction("signs", mode), out = work(tx.objectStore("signs"));
        tx.oncomplete = function () { db.close(); done(out && out.result); };
        tx.onerror = tx.onabort = function () { db.close(); fail(tx.error); };
      };
    });
  }
  function signRange(pid) { return IDBKeyRange.bound(pid + "|", pid + "|\uffff"); }
  /** Every sign saved for one child: [{ card, type, data }]. */
  function signsOf(pid) {
    return Promise.resolve().then(function () { return signStore("readonly", function (st) { return st.getAll(signRange(pid)); }); }).catch(function () { return []; });
  }
  function dropSigns(pid) { return Promise.resolve().then(function () { return signStore("readwrite", function (st) { return pid ? st.delete(signRange(pid)) : st.clear(); }); }).catch(function () { /* nothing saved */ }); }
  function loadSigns() {
    Object.keys(signs).forEach(function (k) { URL.revokeObjectURL(signs[k].url); });
    signs = {};
    var pid = P && !P.guest ? P.id : null; if (!pid) return;
    signsOf(pid).then(function (list) {
      if (!P || P.id !== pid) return;
      list.forEach(function (x) { signs[x.card] = { url: URL.createObjectURL(new Blob([x.data], { type: x.type })), video: /^video/.test(x.type) }; });
      renderTalk();
    });
  }
  function signHtml(url, video, label) {
    return video ? '<video src="' + esc(url) + '" autoplay muted loop playsinline aria-label="Sign for ' + esc(label) + '"></video>' : '<img src="' + esc(url) + '" alt="Sign for ' + esc(label) + '">';
  }
  function customCards() { return (P ? P.customCards || [] : []).concat(L.packCards(S.packs || [])); }
  /** The groups and cards this child sees: everything, or the smaller board. */
  function boardCards(cat) { var l = L.cardsForCategory(cat, customCards()); return settings().talkFew ? L.smallBoard(l) : l; }
  function boardCats() { return L.AAC_CATEGORIES.filter(function (c) { return c.id === "mine" ? customCards().length : boardCards(c.id).length; }); }
  function wordCard(c, colour, extra) {
    return '<button class="aac-card' + (c.emoji || c.photo ? "" : " word-only") + (extra || "") + '" style="--c:' + colour + '" data-tact="card" data-id="' + esc(c.id) + '">' + (signs[c.id] ? '<i class="has-sign" aria-label="has a sign">👐</i>' : "") + cardVisual(c) + "<span>" + esc(c.label) + "</span></button>";
  }
  var KIND = { p: "#F2C230", v: "#3FA34D", d: "#3B8BE0", q: "#8E5BD0", l: "#8C8799", n: "#F08A2C" };
  function allCards() { return L.AAC_CARDS.concat(customCards()); }
  function cardVisual(c, small) {
    if (c.photo) return '<img src="' + esc(c.photo) + '" alt="">';
    if (!c.emoji) return "";
    return small ? esc(c.emoji) : '<span class="em" aria-hidden="true">' + esc(c.emoji) + "</span>";
  }
  /** Pictures that match the last word typed, so a word can be found without knowing its group. */
  function foundHtml() {
    var word = (talk.typed.match(/\S+$/) || [""])[0], pool = settings().talkFew ? L.smallBoard(allCards()) : allCards();
    return word.length < 2 ? "" : L.findCards(word, pool).map(function (c) { return wordCard(c, "#3D4E9E"); }).join("");
  }
  function renderTalk() {
    var div = document.querySelector(".talk"); if (!div) return;
    var cat = L.AAC_CATEGORIES.concat([TYPE_CAT]).filter(function (c) { return c.id === talk.cat; })[0];
    var cards = boardCards(talk.cat), core = talk.cat === "words", grid = div.querySelector(".talk-grid"), kept = grid && grid.getAttribute("data-cat") === talk.cat ? grid.scrollTop : 0;
    var strip = talk.strip.length ? talk.strip.map(function (c) { return '<span class="chip">' + cardVisual(c, true) + "<span>" + esc(c.label) + "</span></span>"; }).join("") : '<span class="placeholder">Tap pictures to build a sentence</span>';
    div.innerHTML =
      '<div class="talk-strip"><div class="strip" aria-live="polite" aria-label="Sentence">' + strip + "</div>" +
      '<button class="btn primary" data-tact="say" aria-label="' + esc(T("talk.speak")) + '"><span class="ico">🔊</span></button>' +
      '<button class="btn small" data-tact="undo" aria-label="' + esc(T("talk.undo")) + '">⌫</button>' +
      '<button class="btn small" data-tact="clear" aria-label="' + esc(T("talk.clear")) + '">✖</button>' +
      '<button class="btn small sun" data-tact="close" aria-label="' + esc(T("talk.close")) + '">' + esc(T("talk.close")) + "</button></div>" +
      '<div class="talk-cats" role="toolbar" aria-label="Categories">' + boardCats().concat([TYPE_CAT]).map(function (c) {
        return '<button class="cat-btn" style="--c:' + c.colour + '" data-tact="cat" data-id="' + c.id + '" aria-pressed="' + (c.id === talk.cat) + '"><span class="ico" aria-hidden="true">' + c.emoji + "</span>" + esc(c.label) + "</button>";
      }).join("") + "</div>" +
      (settings().talkFew || core || talk.cat === "type" ? "" : '<div class="core-row" role="toolbar" aria-label="Words for any sentence">' + L.CORE_ROW.map(function (id) { var c = L.AAC_CARDS.filter(function (x) { return x.id === id; })[0]; return wordCard(c, KIND[c.kind]); }).join("") + "</div>") +
      (talk.sign && signs[talk.sign.id] ? '<div class="sign-now">' + signHtml(signs[talk.sign.id].url, signs[talk.sign.id].video, talk.sign.label) + "<b>" + esc(talk.sign.label) + '</b><button class="btn small" data-tact="signOff" aria-label="Close the sign">✖</button></div>' : "") +
      (talk.cat === "type" ? '<div class="talk-type"><label for="talk-text">Type what you want to say, or find a picture</label><textarea id="talk-text" maxlength="300" rows="3" autocomplete="off">' + esc(talk.typed) + '</textarea><div id="found" class="found">' + foundHtml() + '</div><button class="btn primary" data-tact="sayTyped">🔊 Say it</button>' +
        (talk.said.length ? '<div class="said">' + talk.said.map(function (t, i) { return '<button class="btn small" data-tact="sayAgain" data-id="' + i + '">' + esc(t) + "</button>"; }).join("") + "</div>" : "") + "</div>" :
      '<div class="talk-grid' + (core ? " core" : settings().talkSmall ? " small" : "") + '" data-cat="' + talk.cat + '">' + cards.map(function (c) { return wordCard(c, core ? KIND[c.kind] : cat.colour); }).join("") + "</div>") +
      '<div class="talk-note">LittleSteps picture cards — original pictures, not Makaton symbols.</div>';
    if (kept) div.querySelector(".talk-grid").scrollTop = kept; // stay where the child was looking
    // Keep the chosen category in view: the row must not jump back to the start after every tap.
    var bar = div.querySelector(".talk-cats"), on = bar.querySelector("[aria-pressed=true]");
    if (on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
  }
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest ? ev.target.closest("[data-tact]") : null;
    if (!el) return;
    var a = el.getAttribute("data-tact");
    if (a === "close") closeTalk();
    else if (a === "signOff") { talk.sign = null; renderTalk(); }
    else if (a === "cat") { talk.sign = null; talk.cat = el.getAttribute("data-id"); renderTalk(); var onTab = document.querySelector(".cat-btn[aria-pressed=true]"); if (onTab) onTab.focus({ preventScroll: true }); speak(L.AAC_CATEGORIES.concat([TYPE_CAT]).filter(function (c) { return c.id === talk.cat; })[0].label); }
    else if (a === "clear") { talk.strip = []; renderTalk(); }
    else if (a === "undo") { talk.strip.pop(); renderTalk(); }
    else if (a === "say") { speakOut(L.sentenceText(talk.strip) || "Tap a picture first."); }
    else if (a === "sayTyped") {
      var words2 = talk.typed.trim(); if (!words2) return;
      speakOut(words2);
      talk.said = [words2].concat(talk.said.filter(function (t) { return t !== words2; })).slice(0, 8);
      talk.typed = ""; renderTalk();
    }
    else if (a === "sayAgain") speakOut(talk.said[+el.getAttribute("data-id")]);
    else if (a === "card") {
      var c = allCards().filter(function (x) { return x.id === el.getAttribute("data-id"); })[0];
      if (!c) return;
      if (c.audio) { stopSpeech(); try { var pl = new Audio(c.audio).play(); if (pl && pl.catch) pl.catch(function () { speakOut(c.speak); }); } catch (e) { speakOut(c.speak); } } else speakOut(c.speak);
      if (c.cat !== "quick") talk.strip.push(c); else talk.strip = [c];
      if (talk.strip.length > 12) talk.strip.shift();
      talk.sign = signs[c.id] ? c : null;
      if (P) { var words = Object.assign({}, P.words); words[c.label.toLowerCase()] = (words[c.label.toLowerCase()] || 0) + 1; updateProfile(Object.assign({}, P, { words: words })); }
      renderTalk();
      var again = document.querySelector('.talk [data-id="' + c.id + '"]'); if (again) again.focus({ preventScroll: true });
    }
  });

  document.addEventListener("input", function (ev) { if (ev.target.id !== "talk-text") return; talk.typed = ev.target.value; document.getElementById("found").innerHTML = foundHtml(); });

  // ================================================================ WHAT HELPS THIS CHILD
  // Chosen by need, never by diagnosis: two children with the same diagnosis can need opposite things.
  var SUPPORTS = [
    { id: "talk", emoji: "💬", label: "Talks with pictures", note: "Opens the talk board first", set: { talkFirst: true } },
    { id: "calm", emoji: "🌿", label: "Likes calm and quiet", note: "No music, sound effects, confetti or movement", set: { theme: "calm", music: false, sound: false, celebrate: false, reducedMotion: true } },
    { id: "simple", emoji: "✌️", label: "Fewer things at once", note: "A list, two answers, and a smaller talk board", set: { simplified: true, maxChoices: 2, talkFew: true } },
    { id: "big", emoji: "🔎", label: "Bigger and clearer", note: "Extra-large words, high contrast", set: { textSize: 3, contrast: true } },
    { id: "slow", emoji: "🐢", label: "Slower speech", note: "Pip speaks more slowly", set: { rate: 0.7 } },
    { id: "hear", emoji: "👂", label: "Hard to hear", note: "Pip's words are written on screen. Listening games are hidden", set: { captions: true, hideSound: true } },
    { id: "read", emoji: "📖", label: "Reading is hard", note: "Plain letters with more space", set: { easyRead: true } },
    { id: "steady", emoji: "✋", label: "Unsteady or tired hands", note: "Bigger buttons. Quick double taps are ignored", set: { steady: true } },
    { id: "short", emoji: "⏱️", label: "Short games", note: "About half as many questions", set: { shortGames: true } },
    { id: "still", emoji: "🛑", label: "No confetti or movement", note: "Keeps the screen still", set: { reducedMotion: true, celebrate: false } },
    { id: "food", emoji: "🍽️", label: "Less food", note: "Hides games that are mostly about food. A few may still show some", set: { hideFood: true } },
    { id: "switch", emoji: "🔘", label: "Uses a switch", note: "The highlight moves by itself", set: { scan: true, scanSeconds: 3 } }
  ];
  function toggled(list, id) { return list.indexOf(id) >= 0 ? list.filter(function (x) { return x !== id; }) : list.concat([id]); }
  function supportById(id) { return SUPPORTS.filter(function (x) { return x.id === id; })[0]; }
  function withSupports(base, ids) {
    return ids.reduce(function (s, id) { return Object.assign(s, supportById(id).set); }, Object.assign({}, base, { supports: ids }));
  }
  /** Switching one off puts back only what it had changed, and keeps whatever the other supports still need. */
  function switchSupport(s, id) {
    var had = (s.supports || []).indexOf(id) >= 0, ids = toggled(s.supports || [], id), next = Object.assign({}, s, { supports: ids }), d = L.defaultSettings();
    Object.keys(supportById(id).set).forEach(function (k) { next[k] = had ? d[k] : supportById(id).set[k]; });
    if (had) ids.forEach(function (o) { var set = supportById(o).set; Object.keys(supportById(id).set).forEach(function (k) { if (k in set) next[k] = set[k]; }); });
    return next;
  }
  function supportsHtml(on) {
    return SUPPORTS.map(function (x) {
      return '<button type="button" class="help" data-act="sup" data-id="' + x.id + '" aria-pressed="' + (on.indexOf(x.id) >= 0) + '"><span class="i" aria-hidden="true">' + x.emoji + "</span><span>" + esc(x.label) + "<small>" + esc(x.note) + "</small></span></button>";
    }).join("");
  }
  // Starting points for grown-ups, by condition. [name, supports to try, tip]. What is chosen here is never saved.
  var CONDITIONS = [
    ["Learning and development", [
      ["Down syndrome", ["talk", "simple"], "Play favourite games again and again. Point to the pictures while you talk."],
      ["Intellectual disability", ["simple", "slow", "short"], "Start with one game and one group of talk cards. Add more slowly."],
      ["Global developmental delay", ["simple", "slow"], "Follow what the child enjoys, not their age."],
      ["Fragile X syndrome", ["calm", "simple"], "Use My Day so changes are no surprise. Sitting side by side may be easier than face to face."],
      ["Williams syndrome", ["simple", "short"], "Many children enjoy music and stories. If sounds upset them, turn sound effects off too."],
      ["Prader-Willi syndrome", ["food", "simple"], "Follow the child's own food plan. Take care with meal steps in My Day. Food words stay on the talk board, so the child can still tell you things."],
      ["Rett syndrome", ["talk", "steady"], "Give plenty of time to answer. The app does not have eye-gaze control yet. Ask a therapist about it."],
      ["Angelman syndrome", ["talk", "simple", "steady"], "Use the talk board together every day, a few cards at a time."],
      ["Fetal alcohol spectrum disorder (FASD)", ["simple", "short", "calm"], "Keep the same routine and words. Expect to repeat things, kindly."],
      ["Multiple disabilities", ["talk", "steady", "simple"], "Try one support at a time, so you can see what helps."]
    ]],
    ["Autism, attention and senses", [
      ["Autism spectrum disorder (ASD)", ["calm"], "Use My Day and First, Then. Some children like bright and busy, so go by your child. Add Talks with pictures if they speak little."],
      ["Attention deficit hyperactivity disorder (ADHD)", ["short", "simple"], "Take movement breaks. In Regulate, try Shake it out or Push the wall."],
      ["Tourette syndrome", ["steady"], "Ignored double taps can help if a tic taps the screen. There is no need to comment on tics."],
      ["Sensory processing difficulties", ["calm"], "Show the child the Too much cards on the talk board."]
    ]],
    ["Reading, writing, numbers and coordination", [
      ["Dyslexia", ["read"], "Tap Listen to hear any screen read aloud."],
      ["Dyscalculia", ["simple"], "Count real things together too. You can keep number games on level 1 in the Learning plan."],
      ["Dysgraphia", ["steady"], "Tracing is never marked for neatness. Pictures and typing count as writing here."],
      ["Dyspraxia", ["steady", "short"], "Rest the phone or tablet on a table so it does not move."],
      ["Developmental coordination disorder", ["steady", "short"], "Rest the phone or tablet on a table so it does not move."],
      ["Visual processing difficulties", ["simple", "big"], "Fewer pictures on the screen can make each one easier to find."],
      ["Auditory processing disorder", ["hear", "slow"], "Play in a quiet room. Say one thing at a time."]
    ]],
    ["Speech and language", [
      ["Speech and language disorders", ["talk", "slow"], "Accept every way of telling you: a card, a point, a sound or a word."],
      ["Childhood apraxia of speech", ["talk"], "The talk board gives them words now. Keep up speech practice with a therapist."],
      ["Selective mutism", ["talk", "calm"], "Never ask the child to speak to the app. Pointing and typing are enough."]
    ]],
    ["Hearing and seeing", [
      ["Hearing impairment", ["hear"], "Sit where the child can see your face."],
      ["Deafness", ["hear"], "The app does not have its own sign language videos yet. You can add your family's signs in Grown-ups, under Signs."],
      ["Visual impairment", ["big"], "Turn the screen brightness up and use Listen."],
      ["Blindness", [], "Most games here need sight, so they may not suit. Turn on VoiceOver (iPhone) or TalkBack (Android) to hear the buttons. We have not fully tested this yet. Stories and Listen are the best places to start, with a grown-up."],
      ["Deafblindness", [], "This app is not enough on its own, because it needs sight or hearing. Ask a deafblind specialist about touch-based communication."]
    ]],
    ["Body and brain", [
      ["Cerebral palsy", ["steady", "talk"], "If touching the screen is hard, try Uses a switch instead."],
      ["Spina bifida", ["steady"], "Find a comfortable position first, with the screen at eye level."],
      ["Muscular dystrophy", ["steady", "short"], "Stop before the child gets tired. Uses a switch may help if tapping is hard. In Regulate, skip pushing and squeezing unless their therapist agrees."],
      ["Hydrocephalus", ["short", "simple"], "Rest often. A new or bad headache, vomiting or unusual sleepiness needs a doctor straight away."],
      ["Epilepsy", ["still"], "This keeps the screen still, but no app can promise to prevent a seizure. Follow the child's seizure plan and stop if they feel unwell."],
      ["Acquired brain injuries", ["short", "simple", "calm"], "Play for a few minutes, then rest. Ask their therapist how much screen time is right."],
      ["Traumatic brain injuries", ["short", "simple", "calm"], "Play for a few minutes, then rest. Ask their doctor when screen time is safe again."],
      ["Physical disabilities", ["steady"], "If touching the screen is hard, try Uses a switch instead."]
    ]],
    ["Feelings and behaviour", [
      ["Oppositional defiant disorder (ODD)", ["short"], "Offer two choices you are happy with. Use First, Then."],
      ["Obsessive-compulsive disorder (OCD)", ["calm"], "The Timer can help with stopping. If using the app starts to feel like a must, talk to their therapist."],
      ["Post-traumatic stress disorder (PTSD)", ["calm"], "Look through a game or story yourself first. Let the child stop at any time."],
      ["Anxiety disorders", ["calm"], "Use My Day to show what comes next. Practise Regulate on good days."],
      ["Emotional regulation difficulties", ["calm"], "Practise Regulate together when the child is already calm."],
      ["Attachment disorders", ["calm"], "Sit close and play together. Being with you matters more than the game."]
    ]]
  ];
  function condition(name) { var hit = null; CONDITIONS.forEach(function (g) { g[1].forEach(function (c) { if (c[0] === name) hit = c; }); }); return hit; }
  function conditionPicker(only) {
    return '<div class="field cond"><label for="cond">' + (only ? "Condition" : "Not sure? See ideas for a condition") + '</label><select id="cond"><option value="">Tap here to choose</option>' + CONDITIONS.map(function (g) {
      return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (c) { return "<option>" + esc(c[0]) + "</option>"; }).join("") + "</optgroup>";
    }).join("") + '</select><div id="cond-out" aria-live="polite"></div></div>';
  }
  function conditionHtml(name, only) {
    var c = condition(name); if (!c) return "";
    return '<div class="callout">' + (c[1].length ? "<b>You could try:</b><ul>" + c[1].map(function (id) { var x = supportById(id); return "<li>" + x.emoji + " " + esc(x.label) + "</li>"; }).join("") + "</ul>" : "") + "<p>" + esc(c[2]) + "</p>" +
      (c[1].length && !only ? '<button type="button" class="btn small primary" data-act="useCond">Switch these on</button>' : "") +
      '<p class="hint-text">Every child is different. These are ideas, not medical advice. The condition you choose is not saved.</p></div>';
  }
  document.addEventListener("change", function (ev) { if (ev.target.id === "cond") document.getElementById("cond-out").innerHTML = conditionHtml(ev.target.value, !!document.getElementById("ideas")); });

  // Games left out for a child who cannot hear them, or for whom food is a trigger.
  var SOUND_GAMES = ["phonics-match", "sound-recognition", "instruments", "rhythm-match", "rhyme-time", "virtual-keyboard"];
  var FOOD_GAMES = ["count-fruit", "add-objects", "take-away", "supermarket", "feed-animals", "spot-difference", "which-more", "jigsaw"];
  function suits(list) {
    var s = settings();
    return list.filter(function (a) { return !(s.hideSound && SOUND_GAMES.indexOf(a.id) >= 0) && !(s.hideFood && FOOD_GAMES.indexOf(a.id) >= 0); });
  }
  function toolsRow() {
    return '<div class="tools">' + [["day", "📅", "My Day"], ["calm", "🌈", "Regulate"], ["timer", "⏳", "Timer"], ["choose", "👉", "Choose"]].map(function (t) {
      return '<button class="tool" data-act="' + t[0] + '"><span aria-hidden="true">' + t[1] + "</span><b>" + t[2] + "</b></button>";
    }).join("") + "</div>";
  }

  // ================================================================ MY DAY (picture routine, First and Then)
  var DAY_LIB = [["⏰", "Wake up"], ["🚽", "Toilet"], ["👕", "Get dressed"], ["🥣", "Breakfast"], ["🪥", "Brush teeth"], ["🎒", "Pack my bag"], ["🚌", "Bus"], ["🚗", "Car"], ["🏫", "School"], ["🧑‍⚕️", "Doctor"], ["🗣️", "Therapy"], ["🛒", "Shop"], ["🏠", "Go home"], ["🍽️", "Lunch"], ["🧸", "Play"], ["📺", "TV"], ["🌳", "Go outside"], ["🤫", "Quiet time"], ["🍲", "Supper"], ["🛁", "Bath"], ["💊", "Medicine"], ["📖", "Story"], ["😴", "Sleep"], ["🔄", "Something different today"]];
  var DAY_TPL = [
    { emoji: "🏫", label: "School morning", steps: ["Wake up", "Toilet", "Get dressed", "Breakfast", "Brush teeth", "Pack my bag", "School"] },
    { emoji: "🏠", label: "Day at home", steps: ["Get dressed", "Breakfast", "Play", "Lunch", "Quiet time", "Go outside", "Supper"] },
    { emoji: "🌙", label: "Bedtime", steps: ["Supper", "Bath", "Brush teeth", "Toilet", "Story", "Sleep"] }
  ];
  function dayStep(emoji, label) { return { id: "d" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), emoji: emoji, label: label }; }
  function templateSteps(i) {
    return DAY_TPL[i].steps.map(function (name) { var x = DAY_LIB.filter(function (y) { return y[1] === name; })[0]; return dayStep(x[0], x[1]); });
  }
  function localDate() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  /** The ticks belong to one day; the pictures stay for the next. */
  function dayOf(p) {
    var d = p.day || {};
    return { steps: d.steps || [], done: d.date === localDate() ? d.done || [] : [] };
  }
  function withDay(p, steps, done) {
    return Object.assign({}, p, { day: { steps: steps.slice(0, 20), done: done || dayOf(p).done, date: localDate() } });
  }
  function stepPic(x) { return x.photo ? '<img src="' + esc(x.photo) + '" alt="">' : '<span class="pic" aria-hidden="true">' + esc(x.emoji) + "</span>"; }

  function DayScreen() {
    function left() { var d = dayOf(P); return d.steps.filter(function (x) { return d.done.indexOf(x.id) < 0; }); }
    function line() {
      var l = left();
      if (!dayOf(P).steps.length) return "Pick a day.";
      if (!l.length) return "Everything is done!";
      return "First, " + l[0].label + "." + (l[1] ? " Then, " + l[1].label + "." : " Then, all done.");
    }
    function ftCard(word, x, colour) {
      return '<button class="ft-card" style="--c:' + colour + '" data-act="hear" data-t="' + esc(word + ", " + (x ? x.label : "all done")) + '"><i>' + word + "</i>" + (x ? stepPic(x) + "<b>" + esc(x.label) + "</b>" : '<span class="pic" aria-hidden="true">🏁</span><b>All done</b>') + "</button>";
    }
    function body() {
      var d = dayOf(P), l = left();
      if (!d.steps.length) return "<p>Pick a day to start.</p>" + '<div class="helps" style="width:100%">' + DAY_TPL.map(function (t, i) { return '<button class="help" data-act="tpl" data-id="' + i + '"><span class="i" aria-hidden="true">' + t.emoji + "</span><b>" + esc(t.label) + "</b></button>"; }).join("") + '</div><p class="hint-text">Grown-ups can add their own steps and photos in 🔒 Grown-ups, under My Day.</p>';
      return (l.length ? '<div class="ft">' + ftCard("First", l[0], "var(--leaf)") + ftCard("Then", l[1], "var(--sky)") + '</div><button class="btn primary" data-act="done">✓ ' + esc(l[0].label) + " is done</button>" : '<div style="font-size:5rem" aria-hidden="true">🌟</div><p>Everything is done!</p>') +
        '<ul class="day-list">' + d.steps.map(function (x) {
          var isDone = d.done.indexOf(x.id) >= 0, now = l[0] && l[0].id === x.id;
          return '<li><button class="day-row' + (isDone ? " done" : "") + (now ? " now" : "") + '" data-act="hear" data-t="' + esc(x.label + (isDone ? ", done" : now ? ", now" : "")) + '">' + stepPic(x) + "<span>" + esc(x.label) + "</span>" + (isDone ? '<span class="tick" aria-label="done">✓</span>' : "") + "</button></li>";
        }).join("") + '</ul><div class="result-actions">' + (d.done.length ? '<button class="btn small" data-act="undo">↩ Undo</button><button class="btn small" data-act="restart">🔁 Start again</button>' : "") + "</div>";
    }
    function redraw() { document.getElementById("day").innerHTML = body(); }
    return {
      html: '<main class="screen sky-bg"><div class="topbar">' + backBtn("home", T("nav.home"), "Back to the map") + '<div class="spacer"></div><button class="btn small" data-act="timer">⏳ Timer</button><button class="btn small ghost" data-act="grownups" aria-label="Grown-ups"><span class="ico">🔒</span></button></div><div class="pane"><h1>📅 My Day</h1><div id="day" class="pane" style="padding:0">' + body() + "</div></div></main>",
      actions: {
        timer: function () { go(TimerScreen); },
        hear: function (el) { speak(el.getAttribute("data-t")); },
        tpl: function (el) { updateProfile(withDay(P, templateSteps(+el.getAttribute("data-id")), [])); redraw(); speak(line()); },
        done: function () {
          var d = dayOf(P), l = left(); if (!l.length) return;
          updateProfile(withDay(P, d.steps, d.done.concat([l[0].id])));
          sfx.right(); redraw(); if (!left().length) celebrate(false); speak(line());
          var nextBtn = app.querySelector("[data-act=done]"); if (nextBtn) nextBtn.focus({ preventScroll: true });
        },
        undo: function () { var d = dayOf(P); updateProfile(withDay(P, d.steps, d.done.slice(0, -1))); redraw(); speak(line()); },
        restart: function () { updateProfile(withDay(P, dayOf(P).steps, [])); redraw(); speak(line()); }
      },
      listen: function () { return dayOf(P).steps.length ? [{ text: line(), el: function () { return app.querySelector(".ft"); } }].concat(readable(".day-row", function (el) { return el.getAttribute("data-t"); })) : [{ text: "Pick a day." }].concat(readable("#day .help", boldText)); },
      mount: function () { speak("My day. " + line()); }
    };
  }
  function dayEditorHtml(p) {
    var d = dayOf(p);
    return "<p>A picture routine the child can follow. It shows <b>First</b> and <b>Then</b>, one step at a time. The ticks clear each morning and the pictures stay.</p>" +
      '<h2>Start from a ready-made day</h2><div class="btnrow">' + DAY_TPL.map(function (t, i) { return '<button class="btn small" data-act="dayTpl" data-id="' + i + '">' + t.emoji + " " + esc(t.label) + "</button>"; }).join("") + '</div><p class="hint-text">This replaces the steps below.</p>' +
      '<h2 style="margin-top:1rem">Steps</h2>' + (d.steps.length ? '<ol class="day-edit">' + d.steps.map(function (x, i) {
        return "<li>" + stepPic(x) + "<b>" + esc(x.label) + '</b><button class="btn small" data-act="dayUp" data-id="' + i + '" aria-label="Move ' + esc(x.label) + ' up"' + (i ? "" : " disabled") + '>↑</button><button class="btn small" data-act="dayDel" data-id="' + i + '" aria-label="Remove ' + esc(x.label) + '">✕</button></li>';
      }).join("") + "</ol>" : "<p>No steps yet.</p>") +
      '<h2 style="margin-top:1rem">Add a step</h2><div class="btnrow">' + DAY_LIB.map(function (x, i) { return '<button class="btn small" data-act="dayAdd" data-id="' + i + '">' + x[0] + " " + esc(x[1]) + "</button>"; }).join("") + "</div>" +
      '<div class="form" style="max-width:none;margin-top:1rem"><div class="field"><label for="dl">Your own step</label><input id="dl" type="text" maxlength="40" placeholder="e.g. Visit Gogo"></div><div class="field"><label for="de">Picture (emoji)</label><input id="de" type="text" maxlength="8" placeholder="⭐"></div><div class="field"><label for="dp">Or a photo (optional)</label><input id="dp" type="file" accept="image/*"></div><button class="btn primary" data-act="dayOwn">Add my step</button></div>';
  }

  // ================================================================ VISUAL TIMER (keeps going while the child plays)
  var clock = null; // { end, total, warned, tick }
  function stopTimer() { if (clock) { clearInterval(clock.tick); clock = null; } }
  function startTimer(min) {
    stopTimer();
    var me = clock = { end: Date.now() + min * 60000, total: min * 60000, warned: min < 2 };
    me.tick = setInterval(function () {
      if (clock !== me) return;
      var ms = me.end - Date.now(), busy = !!document.querySelector(".talk"); // never talk over the child's own words
      if (ms <= 0) {
        stopTimer(); sfx.done(); toast("⏳ Time is finished"); if (!busy) speak("Time is finished.");
      } else if (!me.warned && ms <= 60000) { me.warned = true; toast("⏳ One more minute"); if (!busy) speak("One more minute."); }
      if (current && current.tick) current.tick();
    }, 500);
  }
  function TimerScreen() {
    var ended = false, was = !!clock;
    function body() {
      if (!clock) return "<p>" + (ended ? "Time is finished." : "How long?") + '</p><div class="helps" style="width:100%">' + [1, 2, 5, 10, 15, 30].map(function (m) { return '<button class="help" data-act="set" data-id="' + m + '"><span class="i" aria-hidden="true">⏳</span><b>' + m + (m === 1 ? " minute" : " minutes") + "</b></button>"; }).join("") + "</div>";
      return '<div class="clockface" id="face" role="img" aria-label="Time left"></div><p id="tleft" style="font-size:1.4rem"></p><p class="hint-text">When the colour is gone, time is finished. You can go and play. The timer keeps going while the app is open.</p><button class="btn" data-act="stop">Stop the timer</button>';
    }
    function paint() {
      if (!clock) { if (was) { was = false; ended = true; document.getElementById("tm").innerHTML = body(); } return; }
      var ms = Math.max(0, clock.end - Date.now()), face = document.getElementById("face"), min = Math.ceil(ms / 60000); if (!face) return;
      face.style.background = "conic-gradient(var(--coral) " + (ms / clock.total * 360).toFixed(1) + "deg, #F1ECE2 0)";
      document.getElementById("tleft").textContent = ms <= 60000 ? "Less than 1 minute left" : "About " + min + " minutes left";
    }
    return {
      html: '<main class="screen sky-bg"><div class="topbar">' + backBtn("home", T("nav.home"), "Back to the map") + '<div class="spacer"></div><button class="btn small" data-act="day">📅 My Day</button></div><div class="pane"><h1>⏳ Timer</h1><div id="tm" class="pane" style="padding:0">' + body() + "</div></div></main>",
      tick: paint,
      actions: {
        day: function () { go(DayScreen); },
        set: function (el) { var m = +el.getAttribute("data-id"); startTimer(m); was = true; ended = false; document.getElementById("tm").innerHTML = body(); paint(); speak(m + (m === 1 ? " minute." : " minutes.")); },
        stop: function () { stopTimer(); was = false; ended = false; document.getElementById("tm").innerHTML = body(); }
      },
      listen: function () { return clock ? [{ text: document.getElementById("tleft").textContent }] : [{ text: "How long?" }].concat(readable("#tm .help", boldText)); },
      mount: function () { paint(); if (!clock) speak("Timer. How long?"); }
    };
  }

  // ================================================================ REGULATE (no music, no scores, nothing to get right)
  // How does my body feel? -> a few things to try -> how do I feel now? Nothing chosen here is saved.
  var FEELS = [
    { id: "angry", emoji: "😡", label: "Angry", c: 0, say: "You feel angry. That is okay. Let's help your body.", tools: ["push", "breathe", "squeeze", "tell"] },
    { id: "toomuch", emoji: "🤯", label: "Too much", c: 5, say: "It is all too much. Let's make it smaller.", tools: ["quiet", "breathe", "squeeze", "tell"] },
    { id: "worried", emoji: "😟", label: "Worried", c: 2, say: "You feel worried. I am here. Let's try something.", tools: ["breathe", "look", "squeeze", "tell"] },
    { id: "wiggly", emoji: "🤸", label: "Wiggly", c: 1, say: "Your body wants to move. Let's move.", tools: ["shake", "push", "sip", "breathe"] },
    { id: "low", emoji: "😢", label: "Sad or tired", c: 4, say: "You feel sad or tired. Let's be gentle.", tools: ["squeeze", "quiet", "sip", "tell"] },
    { id: "okay", emoji: "😊", label: "Okay", c: 3, say: "You feel okay. Let's keep it that way.", tools: ["pop", "breathe", "look", "shake"] }
  ];
  // steps: [picture, words, seconds to hold]
  var TOOLS = [
    { id: "breathe", emoji: "🫧", label: "Breathe", c: 4 },
    { id: "pop", emoji: "🔴", label: "Bubbles", c: 0 },
    { id: "push", emoji: "🧱", label: "Push the wall", c: 1, steps: [["🧱", "Stand by a strong wall."], ["✋", "Put your hands flat on the wall."], ["💪", "Push hard!", 5], ["😌", "Stop. Let your arms go soft."]] },
    { id: "squeeze", emoji: "🤗", label: "Tight hug", c: 5, steps: [["🙆", "Put your arms around yourself. Or hug a pillow."], ["🤗", "Squeeze tight.", 5], ["😌", "Let go slowly."]] },
    { id: "shake", emoji: "🤸", label: "Shake it out", c: 2, steps: [["👋", "Shake your hands.", 5], ["🦵", "Shake your legs.", 5], ["🤸", "Shake your whole body!", 5], ["🧍", "Stop. Stand still."]] },
    { id: "look", emoji: "👀", label: "Look and listen", c: 3, steps: [["👀", "Find 3 things you can see."], ["👂", "Find 2 things you can hear."], ["✋", "Find 1 thing you can touch."]] },
    { id: "sip", emoji: "🥤", label: "Drink water", c: 4, steps: [["🥤", "Get some water. Ask for help if you need it."], ["💧", "Take small, slow sips."], ["😌", "Feel the cool water."]] },
    { id: "quiet", emoji: "🤫", label: "Quiet place", c: 5, steps: [["🚶", "Go to a quiet place. Tell a grown-up where you are."], ["🛋️", "Sit or lie down."], ["😌", "Rest. Stay as long as you like."]] },
    { id: "tell", emoji: "💬", label: "Tell someone", c: 3 }
  ];
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }

  function RegulateScreen() {
    var part = "feel", feel = null, tool = null, at = 0, beat = 0, timer = null;
    var need = ["senses-loud", "senses-bright", "senses-people", "senses-touch", "senses-headphones", "senses-quietplace", "senses-alone", "senses-squeeze", "senses-move", "quick-break", "quick-help", "body-hurts"];
    function big(act, x) { return '<button class="reg-card" style="--b:var(--b' + x.c + ')" data-act="' + act + '" data-id="' + x.id + '"><span class="pic" aria-hidden="true">' + x.emoji + "</span><b>" + esc(x.label) + "</b></button>"; }
    function ideas() { return feel ? feel.tools.slice(0, settings().simplified ? 2 : 4).map(function (id) { return byId(TOOLS, id); }) : TOOLS; }
    function question() {
      if (part === "feel") return "How does your body feel?";
      if (part === "ideas") return feel ? "What would help?" : "Pick something to try.";
      if (part === "now") return "How do you feel now?";
      if (part === "better") return "Good. You helped your body.";
      if (tool.steps) return tool.steps[at][1];
      return { breathe: "Breathe with the circle.", pop: "Press the bubbles. Take as long as you like.", tell: "What do you need?" }[tool.id];
    }
    function dots(n) { var h = ""; while (n--) h += "<i></i>"; return '<div class="beats" id="beats" aria-hidden="true">' + h + "</div>"; }
    function body() {
      if (part === "feel") return '<div class="reg-grid">' + FEELS.map(function (x) { return big("feel", x); }).join("") + '</div><button class="btn small" data-act="all">See all the ideas</button>';
      if (part === "ideas") return '<div class="reg-grid">' + ideas().map(function (x) { return big("tool", x); }).join("") + "</div>" + (feel ? '<button class="btn small" data-act="all">See all the ideas</button>' : "");
      if (part === "now") return '<div class="reg-grid">' + [{ id: "better", emoji: "🙂", label: "Better", c: 3 }, { id: "same", emoji: "😐", label: "The same", c: 2 }, { id: "help", emoji: "🙋", label: "I need help", c: 0 }].map(function (x) { return big("now", x); }).join("") + "</div>";
      if (part === "better") return '<div class="reg-pic" aria-hidden="true">🌈</div><button class="btn primary" data-act="home">Back to the map</button><button class="btn small" data-act="again">Stay here</button>';
      if (tool.id === "breathe") return '<div class="lung-box"><div class="lung" id="lung"></div></div>' + dots(4);
      if (tool.id === "pop") { var b = ""; for (var i = 0; i < 25; i++) b += '<button class="pop" style="--b:var(--b' + (Math.floor(i / 5) + i % 5) % 6 + ')" data-act="pop" aria-pressed="false" aria-label="Bubble ' + (i + 1) + '"></button>'; return '<div class="bubbles">' + b + '</div><button class="btn small" data-act="fresh">New bubbles</button>'; }
      if (tool.id === "tell") return '<div class="calm-cards">' + need.map(function (id) { var c = byId(L.AAC_CARDS, id); return '<button class="aac-card" data-act="tell" data-id="' + id + '">' + cardVisual(c) + "<span>" + esc(c.label) + "</span></button>"; }).join("") + "</div>";
      var st = tool.steps[at], last = at === tool.steps.length - 1;
      return '<div class="reg-pic" aria-hidden="true">' + st[0] + "</div>" + (st[2] ? dots(st[2]) : "") + (last ? '<button class="btn" data-act="redo">🔁 Do it again</button>' : '<button class="btn primary" data-act="step">Next ➜</button>');
    }
    function foot() {
      if (part === "tool") return '<button class="btn small" data-act="ideas">← Ideas</button><button class="btn small sun" data-act="check">🙂 How do I feel now?</button>';
      return part === "ideas" ? '<button class="btn small" data-act="again">← Feelings</button>' : "";
    }
    function breathe() {
      var lung = document.getElementById("lung"); if (!lung) return;
      var n = beat % 8, inward = n < 4, k = n % 4, d = document.querySelectorAll("#beats i");
      lung.textContent = inward ? "Breathe in" : "Breathe out";
      lung.style.transform = "scale(" + (inward ? 0.7 + (k + 1) * 0.1 : 1.1 - (k + 1) * 0.1) + ")";
      for (var i = 0; i < 4; i++) d[i].className = (inward ? i <= k : i < 3 - k) ? "on" : "";
      beat++;
    }
    function hold() { var d = document.querySelectorAll("#beats i"); if (beat < d.length) d[beat++].className = "on"; else clearInterval(timer); }
    function show(say) {
      clearInterval(timer); beat = 0;
      document.getElementById("rq").textContent = question();
      document.getElementById("rfoot").innerHTML = foot();
      document.getElementById("calm").innerHTML = body();
      document.scrollingElement.scrollTop = 0;
      if (part === "tool" && tool.id === "breathe") { breathe(); timer = setInterval(breathe, 1000); }
      else if (part === "tool" && tool.steps && tool.steps[at][2]) timer = setInterval(hold, 1000);
      document.getElementById("rq").focus({ preventScroll: true });
      speak((say ? say + " " : "") + question());
    }
    function open(id) { tool = byId(TOOLS, id); at = 0; part = "tool"; show(); }
    return {
      html: '<main class="screen calm-bg"><div class="topbar">' + backBtn("home", T("nav.home"), "Back to the map") + '<h1 class="title">Regulate</h1></div><div class="pane"><p id="rq" class="reg-q" tabindex="-1"></p><div id="calm" class="pane" style="padding:0;flex:none"></div><div class="result-actions" id="rfoot"></div></div></main>',
      actions: {
        feel: function (el) { feel = byId(FEELS, el.getAttribute("data-id")); part = "ideas"; show(feel.say); },
        all: function () { feel = null; part = "ideas"; show(); },
        tool: function (el) { open(el.getAttribute("data-id")); },
        ideas: function () { part = "ideas"; show(); },
        again: function () { feel = null; part = "feel"; show(); },
        step: function () { at++; show(); },
        redo: function () { at = 0; show(); },
        check: function () { part = "now"; show(); },
        now: function (el) {
          var id = el.getAttribute("data-id");
          if (id === "help") return open("tell");
          part = id === "better" ? "better" : "ideas"; show(id === "same" ? "That's okay. Let's try something else." : "");
        },
        pop: function (el) { el.setAttribute("aria-pressed", el.getAttribute("aria-pressed") !== "true"); },
        fresh: function () { show(); },
        tell: function (el) { speakOut(byId(L.AAC_CARDS, el.getAttribute("data-id")).speak); }
      },
      listen: function () { return [{ text: question() }].concat(readable("#calm .reg-card", boldText)).concat(readable(".calm-cards .aac-card", function (el) { return el.lastChild.textContent; })); },
      mount: function () { quietScreen = true; updateMusic(); show(); },
      leave: function () { clearInterval(timer); quietScreen = false; updateMusic(); }
    };
  }

  // ================================================================ HOW TO USE (for grown-ups; open to everyone, works offline)
  var GUIDE = [
    { icon: "🚀", title: "Start here", steps: ["Tap the big play button, then New explorer.", "Type a nickname and pick a picture.", "Choose what helps this child, for example Talks with pictures. Not sure? Pick a condition from the list to see ideas.", "Sit together the first few times. Tap things yourself and let the child watch.", "Just looking? Tap Play without a profile. Nothing is saved."] },
    { icon: "💬", title: "Help a child talk", steps: ["Tap Talk. It is on the map and inside every game.", "Pick a group along the top, such as I want, My body or Too much.", "Tap one or more pictures, then tap Say it.", "Point to the pictures while you speak too. Children learn the board by watching you use it.", "Words has the small words that build real sentences: I, want, not, more, go. Six of them stay on every page.", "Start with one or two words you will use all day, like more and stop. Too many words at once? Switch on the smaller talk board in Grown-ups, under Accessibility.", "Give them time to answer, and accept any try.", "If a child ever tells you Someone hurt me or I don't feel safe, stay calm, believe them and get help straight away.", "Type, at the end of the row, speaks what is typed. It also finds the picture for any word."] },
    { icon: "🎲", title: "Play and learn", steps: ["Tap a world on the map, then a game.", "Tap Listen to hear the screen read aloud.", "Tap Help me if the child is stuck. A wrong answer never costs anything.", "Tap Pause to stop for a while. Your child's levels change by themselves, slowly."] },
    { icon: "📅", title: "My Day", steps: ["Tap My Day on the map and pick a ready-made day.", "Read it together: First this, Then that.", "Tap the green button when a step is done.", "To add your own steps or photos, go to Grown-ups, then My Day."] },
    { icon: "👉", title: "Choose: offer a choice", steps: ["Tap Choose on the map.", "Tap 2 or 3 things you can really give now, then Show the child.", "Wait. Count slowly to ten in your head before you help.", "Whatever they tap, give it to them straight away. That is how they learn that choosing works.", "Not these is a good answer too."] },
    { icon: "🩺", title: "Get ready for something new", steps: ["Get ready stories show what may happen at the doctor, dentist, haircut, a new class and more.", "Find them in Village, Feelings and My World.", "Read one together a few days before, and again on the day.", "Write your own in Grown-ups, under Personal stories, with photos of the real place."] },
    { icon: "🎆", title: "Touch and See", steps: ["For children who are not ready for games yet. It is in the Create world.", "Any touch, anywhere, makes a shape and a soft sound.", "Say what you see: a star! Then wait for them to do it again."] },
    { icon: "⏳", title: "Timer", steps: ["Tap Timer and choose how long.", "The coloured circle gets smaller. When it is gone, time is finished.", "The app says when one minute is left. Keep the app open while the timer runs."] },
    { icon: "🌈", title: "Regulate: help a child calm down", steps: ["Tap Regulate on the map, or Pause and then Regulate during a game.", "The child taps how their body feels. The app offers a few things to try.", "Do it with them. Stay close, stay calm and use few words.", "Tap How do I feel now? If it is the same, try something else. If they need help, the cards can tell you what is wrong.", "Practise when the child is already calm, so it is familiar when things are hard.", "Never make a child do it. If someone could get hurt, or the child is ill or in pain, put the app down and get help."] },
    { icon: "🔒", title: "The Grown-ups area", steps: ["Tap the lock and answer the sum.", "Accessibility: bigger text, calmer colours, fewer choices, music and sounds.", "Talk cards: add your own words with photos and your own voice.", "Signs: add videos or pictures of the signs your child uses.", "Voice: choose the clearest voice on your phone.", "Progress: see what your child has been practising."] },
    { icon: "📱", title: "Put it on your phone", steps: ["iPhone or iPad: open the app in Safari, tap Share, then Add to Home Screen.", "Android: open it in Chrome, tap the three dots, then Install app or Add to Home screen.", "Open it once with internet. After that it works offline.", "Everything stays on this device. Make a backup in Grown-ups, under Data and privacy."] }
  ];
  function guideHtml() {
    return GUIDE.map(function (g, i) {
      return '<details class="guide"' + (i ? "" : " open") + '><summary><span class="i" aria-hidden="true">' + g.icon + "</span>" + esc(g.title) + "</summary><ol>" + g.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") +
        '</ol><button class="btn small" data-act="readGuide" data-id="' + i + '">🔊 Read this to me</button></details>';
    }).join("") + '<p class="callout">LittleSteps World is for learning and talking. It does not replace a therapist, a teacher or a doctor, or a communication device your child already uses.</p>';
  }
  function readGuide(el) { var g = GUIDE[+el.getAttribute("data-id")]; speakOut(g.title + ". " + g.steps.join(" ")); }
  function IdeasScreen() {
    return {
      noTalk: true,
      html: '<main class="screen sky-bg"><div class="topbar">' + backBtn("who") + '</div><div class="pane guide-pane"><h1>Ideas by condition</h1><p>For parents, teachers and carers. Choose a condition to see what may help.</p><div class="card" id="ideas" style="width:100%">' + conditionPicker(true) + '</div><p class="hint-text">To switch these on, add a child with New explorer, or open Grown-ups, then Accessibility.</p></div></main>',
      actions: {}
    };
  }
  function GuideScreen() {
    return {
      noTalk: true,
      html: '<main class="screen sky-bg"><div class="topbar">' + backBtn("who") + '</div><div class="pane guide-pane"><h1>How to use the app</h1><p>For parents, teachers and carers. Tap a heading to open it.</p>' + guideHtml() + "</div></main>",
      actions: { readGuide: readGuide }
    };
  }

  // ================================================================ PARENT CENTRE
  var SIGN_LINKS = [
    ["https://wiredspace.wits.ac.za/bitstreams/5446cba9-a403-40d1-a94b-c9a2576508b3/download", "Basic South African Sign Language kit (Wits)", "Made for families, teachers and friends of young deaf children. A big download."],
    ["https://wiredspace.wits.ac.za/items/08d340ce-8b00-4e70-ba2c-8a7751bd7874", "SASL alphabet book (Wits)", "A rhyming alphabet book for young children."],
    ["https://www.learnsasl.com/", "SASL video dictionary (National Institute for the Deaf)", "Thousands of signs on video. Some parts may need payment."],
    ["https://www.makaton.co.za", "Makaton South Africa", "Training and advice on Makaton."]
  ];
  function ParentScreen(state) {
    state = state || {};
    var tab = state.tab || "learners";
    var sel = S.profiles.filter(function (p) { return p.id === state.sel; })[0] || (P && !P.guest ? P : S.profiles[0]) || null;
    var TABS = [["learners", "👪 Learners"], ["help", "❓ How to use"], ["voice", "🔊 Voice"], ["day", "📅 My Day"], ["plan", "🎯 Learning plan"], ["progress", "📈 Progress & reports"], ["cards", "🗂️ Talk cards"], ["signs", "👐 Signs"], ["stories", "📘 Personal stories"], ["packs", "📦 Content packs"], ["access", "♿ Accessibility"], ["privacy", "🔐 Data & privacy"], ["content", "📚 Content & licensing"], ["about", "ℹ️ About"]];
    function reopen(extra) { go(ParentScreen, Object.assign({ tab: tab, sel: sel && sel.id }, extra || {})); }
    function saveSel(next) {
      var i = S.profiles.indexOf(sel); if (i >= 0) S.profiles[i] = next;
      if (P && P.id === next.id) { P = next; applySettings(); }
      sel = next; save();
    }
    function learnerPicker() {
      if (!S.profiles.length) return '<p class="callout">No learner profiles yet. Add one in <b>Learners</b>.</p>';
      return '<div class="field"><label for="selp">Learner</label><select id="selp">' + S.profiles.map(function (p) { return '<option value="' + esc(p.id) + '"' + (sel && p.id === sel.id ? " selected" : "") + ">" + esc(p.avatar + " " + p.name) + "</option>"; }).join("") + "</select></div>";
    }
    var main = "";
    if (tab === "learners") {
      main = '<div class="card"><h2>Learner profiles</h2><p>Each child has their own progress, settings and talk cards. Profiles stay on this device. Only a first name or nickname is used.</p>' +
        '<table class="tbl people"><thead><tr><th></th><th>Name</th><th>Flowers</th><th>Practice rounds</th><th></th></tr></thead><tbody>' +
        S.profiles.map(function (p) {
          var rounds = Object.keys(p.progress).reduce(function (s, k) { return s + p.progress[k].rounds; }, 0);
          return "<tr><td style=\"font-size:1.6rem\">" + esc(p.avatar) + "</td><td><b>" + esc(p.name) + "</b></td><td data-l=\"🌸\">" + p.garden.flowers + "</td><td data-l=\"Rounds:\">" + rounds + '</td><td><div class="btnrow"><button class="btn small" data-act="rename" data-id="' + esc(p.id) + '">Rename</button><button class="btn small" data-act="delp" data-id="' + esc(p.id) + '">Delete</button></div></td></tr>';
        }).join("") + "</tbody></table>" +
        '<div class="btnrow" style="margin-top:1rem"><button class="btn primary" data-act="addp">➕ Add learner</button></div></div>';
    } else if (tab === "help") {
      main = '<div class="card"><h2>How to use the app</h2>' + guideHtml() + "</div>";
    } else if (tab === "day") {
      main = '<div class="card"><h2>My Day</h2>' + learnerPicker() + (sel ? dayEditorHtml(sel) : "") + "</div>";
    } else if (tab === "plan") {
      main = '<div class="card"><h2>Learning plan</h2>' + learnerPicker() + (sel ?
        '<p>Choose activities for Pip to suggest first (⭐), and set a level if you want to override automatic adjustment. Age never sets the level — practice does.</p>' +
        '<table class="tbl"><thead><tr><th>Activity</th><th>World</th><th>Suggest</th><th>Level</th></tr></thead><tbody>' +
        L.playableActivities().filter(function (a) { return a.engine === "choice" || a.engine === "memory" || a.engine === "sequence"; }).map(function (a) {
          var g = L.getProgress(sel, a.id);
          return "<tr><td><b>" + esc(a.title) + '</b><br><span class="hint-text">' + esc(a.objective) + "</span></td><td>" + esc(worldById(a.worldId).short) + '</td><td><input type="checkbox" data-assign="' + a.id + '"' + (sel.assigned.indexOf(a.id) >= 0 ? " checked" : "") + ' aria-label="Suggest ' + esc(a.title) + '" style="width:30px;height:30px"></td>' +
            '<td><select data-lock="' + a.id + '" aria-label="Level for ' + esc(a.title) + '"><option value="">Auto (now ' + g.level + ")</option>" + [1, 2, 3, 4, 5].slice(0, a.levels).map(function (l) { return '<option value="' + l + '"' + (g.lockedLevel === l ? " selected" : "") + ">Level " + l + "</option>"; }).join("") + "</select></td></tr>";
        }).join("") + "</tbody></table>" +
        '<div class="field" style="margin-top:1rem"><label for="goals">Individual learning goals (notes for the adults supporting this child)</label><textarea id="goals" maxlength="1000">' + esc(sel.goals) + '</textarea></div><button class="btn primary" data-act="saveGoals">Save goals</button>' : "") + "</div>";
    } else if (tab === "progress") {
      main = '<div class="card"><h2>Progress</h2>' + learnerPicker() +
        '<div class="callout"><b>What these numbers mean:</b> how many times an activity was practised in this app, the level it is set to, and how often recent answers were right on the first try.<br><b>What they do not mean:</b> they are not a test score, an IQ or developmental measure, or a diagnosis, and they are never compared with other children. Children may know more than an app can show.</div>' +
        (sel ? '<table class="tbl" style="margin-top:1rem"><thead><tr><th>Activity</th><th>Summary</th></tr></thead><tbody>' + L.playableActivities().map(function (a) {
          return "<tr><td><b>" + esc(a.title) + "</b></td><td>" + esc(L.describeProgress(sel.progress[a.id])) + "</td></tr>";
        }).join("") + "</tbody></table>" +
          "<h2 style=\"margin-top:1rem\">Words practised</h2><p>" + (Object.keys(sel.words).length ? Object.keys(sel.words).sort(function (x, y) { return sel.words[y] - sel.words[x]; }).slice(0, 40).map(function (w) { return esc(w) + " (" + sel.words[w] + ")"; }).join(", ") : "None yet.") + "</p>" +
          '<div class="btnrow"><button class="btn" data-act="printReport">🖨️ Printable report / PDF</button><button class="btn" data-act="csv">⬇️ Download CSV</button></div>' : "") + "</div>";
    } else if (tab === "signs") {
      main = '<div class="card"><h2>Signs</h2>' + learnerPicker() + (sel ?
        "<p>Add the signs this child uses, from South African Sign Language, Makaton or your own family. When the child taps the card, the sign shows and the word is spoken.</p>" +
        '<div class="form" style="max-width:none"><div class="field"><label for="sg-c">Talk card</label><select id="sg-c">' + L.AAC_CATEGORIES.map(function (cat) {
          var list = L.cardsForCategory(cat.id, sel.customCards.concat(L.packCards(S.packs || [])));
          return list.length ? '<optgroup label="' + esc(cat.label) + '">' + list.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.label) + "</option>"; }).join("") + "</optgroup>" : "";
        }).join("") + '</select></div><div class="field"><label for="sg-f">Video or picture of the sign</label><input id="sg-f" type="file" accept="video/*,image/*"><p class="hint-text">Film yourself, or choose one saved on your phone. A clip of 3 to 5 seconds is best. The sound is not played.</p></div>' +
        '<button class="btn primary" data-act="signAdd">Save this sign</button></div>' +
        '<h2 style="margin-top:1rem">This child\'s signs</h2><div class="mini-cards" id="signlist"><p class="hint-text">Looking…</p></div>' +
        '<p class="hint-text">Signs stay on this device. They are never sent anywhere, and they are not part of the encrypted backup, so keep your own copies.</p>' : "") + "</div>" +
        '<div class="card"><h2>Learn signs for free</h2><p>These open outside the app and need internet.</p><ul>' + SIGN_LINKS.map(function (x) { return '<li><a href="' + x[0] + '" target="_blank" rel="noopener">' + esc(x[1]) + "</a><br>" + esc(x[2]) + "</li>"; }).join("") + "</ul>" +
        '<p class="callout"><b>Pictures from the internet:</b> being on Google does not make a picture free, or the sign correct. Check the sign with a teacher, therapist or Deaf signer first, because signs differ between countries. Use pictures you made, or ones whose owner allows it.</p></div>';
    } else if (tab === "cards") {
      main = '<div class="card"><h2>Personal talk cards</h2>' + learnerPicker() + (sel ?
        "<p>Add words that matter to this child — family names, favourite foods, places. Photos and recordings are optional and stay on this device.</p>" +
        '<div class="form" style="max-width:none"><div class="field"><label for="cw">Word on the card</label><input id="cw" type="text" maxlength="40" placeholder="e.g. Gogo"></div>' +
        '<div class="field"><label for="cs">What it says aloud (optional)</label><input id="cs" type="text" maxlength="120" placeholder="e.g. I want to see Gogo"></div>' +
        '<div class="field"><label for="cc">Category</label><select id="cc">' + L.AAC_CATEGORIES.filter(function (c) { return c.id !== "quick"; }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.label) + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="ce">Picture (emoji)</label><input id="ce" type="text" maxlength="4" placeholder="⭐"></div>' +
        '<div class="field"><label for="cp">Or a photo (optional)</label><input id="cp" type="file" accept="image/*"></div>' +
        '<div class="field"><span class="lab">Your own voice (optional)</span><div class="btnrow"><button class="btn" data-act="rec" id="recbtn">🎙️ Record</button><span id="recmsg" class="hint-text"></span></div><p class="hint-text">The microphone is only used while you press Record, for up to 6 seconds.</p></div>' +
        '<button class="btn primary" data-act="addCard">Add card</button></div>' +
        '<h2 style="margin-top:1rem">This child\'s cards</h2><div class="mini-cards">' + (sel.customCards.length ? sel.customCards.map(function (c) {
          return '<div class="aac-card" style="--c:#3D4E9E">' + cardVisual(c) + "<span>" + esc(c.label) + '</span><button class="btn small" data-act="delCard" data-id="' + esc(c.id) + '">Remove</button></div>';
        }).join("") : "<p>No personal cards yet.</p>") + "</div>" : "") + "</div>";
    } else if (tab === "access") {
      var s = sel ? sel.settings : null;
      main = '<div class="card"><h2>Accessibility & comfort</h2>' + learnerPicker() + (s ?
        '<p><b>What helps this child?</b> Each button changes several settings at once. You can fine-tune them below.</p>' + conditionPicker() + '<div class="helps">' + supportsHtml(s.supports || []) + "</div>" +
        tog("Open the talk board first", "talkFirst", chk("talkFirst", s.talkFirst)) +
        tog("Smaller talk board (fewer words)", "talkFew", chk("talkFew", s.talkFew)) +
        tog("Smaller talk cards, more on the screen", "talkSmall", chk("talkSmall", s.talkSmall)) +
        tog("Write Pip's words on screen", "captions", chk("captions", s.captions)) +
        tog("Hide games that need hearing", "hideSound", chk("hideSound", s.hideSound)) +
        tog("Plain letters with more space", "easyRead", chk("easyRead", s.easyRead)) +
        tog("Bigger buttons, ignore quick double taps", "steady", chk("steady", s.steady)) +
        tog("Shorter games", "shortGames", chk("shortGames", s.shortGames)) +
        tog("Hide games that are mostly about food", "hideFood", chk("hideFood", s.hideFood)) +
        tog("Bigger text", "textSize", '<select data-set="textSize"><option value="1"' + (s.textSize === 1 ? " selected" : "") + '>Normal</option><option value="2"' + (s.textSize === 2 ? " selected" : "") + '>Large</option><option value="3"' + (s.textSize === 3 ? " selected" : "") + ">Extra large</option></select>") +
        tog("High contrast", "contrast", chk("contrast", s.contrast)) +
        tog("Reduce movement", "reducedMotion", chk("reducedMotion", s.reducedMotion)) +
        tog("Simple navigation (list instead of the map, two answer choices, calmer screens)", "simplified", chk("simplified", s.simplified)) +
        tog("Calm theme (softer colours; suits older learners)", "theme", chk("theme", s.theme === "calm")) +
        tog("Show Pip the companion", "companion", chk("companion", s.companion)) +
        tog("Spoken instructions (the talk board always speaks)", "voice", chk("voice", s.voice)) +
        tog("Sound effects", "sound", chk("sound", s.sound)) +
        tog("Party poppers and clapping when something is right", "celebrate", chk("celebrate", s.celebrate)) +
        tog("Gentle background music", "music", chk("music", s.music)) +
        tog("Switch scanning (highlight moves by itself; press Space or your switch to choose)", "scan", chk("scan", s.scan)) +
        tog("Scanning speed (seconds per item)", "scanSeconds", '<select data-set="scanSeconds">' + [1, 1.5, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '"' + (s.scanSeconds === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select>") +
        tog("Speaking speed", "rate", '<input type="range" min="0.5" max="1.3" step="0.1" value="' + s.rate + '" data-set="rate" aria-label="Speaking speed">') +
        tog("Most answer choices shown", "maxChoices", '<select data-set="maxChoices">' + [2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (s.maxChoices === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select>") +
        tog("Language", "language", '<select data-set="language">' + L.selectableLanguages().map(function (l) { return '<option value="' + l.code + '">' + esc(l.name) + "</option>"; }).join("") + "</select>") +
        '<p class="hint-text">Afrikaans and isiZulu are being prepared with human translators and specialist reviewers, and will appear here once approved.</p>' +
        '<button class="btn sky" data-act="tab" data-id="voice" style="margin-top:.8rem">🔊 Change Pip\'s voice</button>' : "") + "</div>";
    } else if (tab === "voice") {
      main = '<div class="card"><h2>Pip\'s voice</h2><p>Tap a voice to hear it. The last one you tap is the one Pip uses, for every learner on this device.</p>' +
        (settings().voice ? "" : '<p class="callout">Spoken instructions are switched off. Turn them on in <b>Accessibility</b> to hear Pip.</p>') +
        '<div id="voices">' + voicesHtml() + "</div>" +
        '<button class="btn sky" data-act="testVoice" style="margin-top:.8rem">🔊 Test voice</button></div>' +
        '<div class="card"><h2>Get a more natural voice</h2><p><b>iPhone or iPad:</b> open the Settings app, then Accessibility, and look for the spoken voices list (under Read &amp; Speak or Spoken Content). Choose English and download a voice marked Enhanced or Premium. Then close LittleSteps and open it again. Not every downloaded voice is shared with web apps, so it may not appear here.</p>' +
        '<p><b>Android:</b> look for Text-to-speech in the Settings app and install an English voice.</p>' +
        '<p class="hint-text"><b>No sound?</b> Turn the volume up and check the device is not on silent.</p></div>';
    } else if (tab === "privacy") {
      main = '<div class="card"><h2>Your data stays on this device</h2><p>LittleSteps World has no accounts, adverts, trackers, location tracking or analytics. Progress, photos and recordings are stored only in this browser on this device and are never uploaded. Clearing browser data or uninstalling removes them — so make a backup.</p></div>' +
        '<div class="card"><h2>Encrypted backup</h2><p>Creates a file protected with a passphrase you choose (AES-256). Keep the passphrase safe — it cannot be recovered.</p>' +
        '<div class="field"><label for="bp">Passphrase (at least 8 characters)</label><input id="bp" type="password" autocomplete="new-password"></div><button class="btn primary" data-act="backup">⬇️ Download backup</button></div>' +
        '<div class="card"><h2>Restore from backup</h2><div class="field"><label for="rf">Backup file</label><input id="rf" type="file" accept=".lsw,application/json"></div><div class="field"><label for="rp">Passphrase</label><input id="rp" type="password" autocomplete="off"></div><button class="btn" data-act="restore">⬆️ Restore</button><p class="hint-text">Restoring replaces everything on this device with the backup.</p></div>' +
        '<div class="card"><h2>Delete everything</h2><p>Permanently removes every profile, progress record, photo and recording from this device.</p><button class="btn danger" data-act="wipe">Delete all data…</button></div>';
    } else if (tab === "content") {
      main = '<div class="card"><h2>Makaton status</h2><div class="callout">No Makaton signs or symbols are included. The talk board and games use original LittleSteps pictures, clearly labelled as not Makaton. The licensing gate below blocks any Makaton asset until written permission, free-distribution licence terms, region, attribution and specialist approval are all recorded. A partnership proposal for The Makaton Charity is included in the project documents.</div></div>' +
        '<div class="card"><h2>Asset licensing register</h2><table class="tbl"><thead><tr><th>Asset</th><th>Owner</th><th>Licence</th><th>Can show (ZA)</th></tr></thead><tbody>' +
        L.ASSET_REGISTER.map(function (a) { var c = L.canPublish(a, "ZA"); return "<tr><td><b>" + esc(a.title) + '</b><br><span class="hint-text">' + esc(a.source) + "</span></td><td>" + esc(a.copyrightOwner) + "</td><td>" + esc(a.licence) + '</td><td><span class="pill ' + (c.ok ? "yes" : "no") + '">' + (c.ok ? "Yes" : "Blocked") + "</span>" + (c.ok ? "" : '<br><span class="hint-text">' + esc(c.problems.join("; ")) + "</span>") + "</td></tr>"; }).join("") + "</tbody></table></div>" +
        '<div class="card"><h2>Activity catalogue (' + L.CATALOGUE.length + ' planned, ' + L.playableActivities().length + ' playable)</h2><p class="hint-text">"Tested" means covered by automated tests. No activity has yet been independently validated by specialists.</p><table class="tbl"><thead><tr><th>#</th><th>Activity</th><th>World</th><th>Status</th><th>Specialist review</th></tr></thead><tbody>' +
        L.CATALOGUE.map(function (a) { return "<tr><td>" + a.number + "</td><td><b>" + esc(a.title) + '</b><br><span class="hint-text">' + esc(a.objective) + "</span></td><td>" + esc(worldById(a.worldId).short) + '</td><td><span class="pill ' + a.status + '">' + a.status + '</span></td><td><span class="pill ' + (a.specialistApproved ? "yes" : "planned") + '">' + (a.specialistApproved ? "Approved" : "Not yet") + "</span></td></tr>"; }).join("") + "</tbody></table></div>";
    } else if (tab === "stories") {
      main = '<div class="card"><h2>Personal stories</h2>' + learnerPicker() + (sel ?
        '<p>Write short stories about this child\'s own day — "Going to the dentist", "My new school". They appear in Storybook Kingdom under <b>My stories</b> and are read aloud. Photos are optional and stay on this device.</p>' +
        '<div class="form" style="max-width:none"><div class="field"><label for="st-title">Story title</label><input id="st-title" type="text" maxlength="60" placeholder="e.g. Going to Gogo\'s house"></div>' +
        '<div id="st-pages">' + [0, 1, 2].map(storyPageRow).join("") + '</div>' +
        '<div class="btnrow"><button class="btn" data-act="stAdd">➕ Add page</button><button class="btn primary" data-act="stSave">Save story</button></div></div>' +
        '<h2 style="margin-top:1rem">This child\'s stories</h2>' + (sel.stories.length ? '<table class="tbl"><tbody>' + sel.stories.map(function (st) {
          return "<tr><td><b>" + esc(st.title) + "</b><br><span class=\"hint-text\">" + st.pages.length + ' pages</span></td><td><button class="btn small" data-act="stDel" data-id="' + esc(st.id) + '">Remove</button></td></tr>';
        }).join("") + "</tbody></table>" : "<p>No personal stories yet.</p>") : "") + "</div>";
    } else if (tab === "packs") {
      var installed = S.packs || [];
      main = '<div class="card"><h2>Content packs</h2><p>Packs add extra talk cards and stories — for example regional words. Once installed they work offline. A newer version replaces an older one automatically; an older file never overwrites a newer one.</p>' +
        '<h2 style="margin-top:.8rem">Available</h2><table class="tbl"><tbody>' + builtinPacks().map(function (pk) {
          var have = installed.filter(function (x) { return x.id === pk.id; })[0];
          return "<tr><td><b>" + esc(pk.title) + '</b><br><span class="hint-text">' + pk.cards.length + " cards · " + pk.stories.length + " stories · v" + pk.version + " · " + esc(pk.publisher) + '</span> <span class="pill ' + (pk.review === "approved" ? "yes" : "planned") + '">' + (pk.review === "approved" ? "Reviewed" : "Not yet reviewed") + '</span></td><td><button class="btn small primary" data-act="pkInstall" data-id="' + esc(pk.id) + '"' + (have && have.version >= pk.version ? " disabled" : "") + ">" + (have ? (have.version >= pk.version ? "Installed" : "Update") : "Install") + "</button></td></tr>";
        }).join("") + "</tbody></table>" +
        '<h2 style="margin-top:.8rem">Add a pack file</h2><div class="field"><label for="pkf">Pack file (.json)</label><input id="pkf" type="file" accept=".json,application/json"></div><button class="btn" data-act="pkImport">⬆️ Add pack</button> <button class="btn" data-act="pkTemplate">📄 Pack template</button>' +
        '<h2 style="margin-top:1rem">Installed</h2>' + (installed.length ? '<table class="tbl"><tbody>' + installed.map(function (pk) {
          return "<tr><td><b>" + esc(pk.title) + '</b><br><span class="hint-text">v' + pk.version + " · " + pk.cards.length + " cards · " + pk.stories.length + " stories · " + esc(pk.licence) + '</span></td><td><button class="btn small" data-act="pkRemove" data-id="' + esc(pk.id) + '">Remove</button></td></tr>';
        }).join("") + "</tbody></table>" : "<p>No packs installed.</p>") + "</div>";
    } else if (tab === "about") {
      main = '<div class="card"><h2>About LittleSteps World</h2><p><b>' + esc(T("app.tagline")) + "</b></p><p>A free humanitarian learning and communication app for children with Down syndrome, autism and other support needs, including children who do not speak, by TitanTech (Pty) Ltd, South Africa. Version " + L.VERSION + ".</p>" +
        "<p>Free forever: no subscriptions, purchases, adverts or paywalls. Every feature is available to every child.</p>" +
        '<div class="callout">LittleSteps World supports learning and communication. It is not a medical device and does not assess, diagnose or treat any condition. Therapists and teachers have given informal feedback. The content has not had a formal review yet. The name is provisional pending trademark checks.</div></div>';
    }
    function storyPageRow(i) {
      return '<fieldset class="card" style="box-shadow:none;border:2px solid #EEE8DC;margin:0 0 .6rem;padding:.8rem"><legend style="font-weight:900">Page ' + (i + 1) + '</legend>' +
        '<div class="field"><label for="sp-t' + i + '">Words</label><input id="sp-t' + i + '" class="sp-t" type="text" maxlength="200" placeholder="' + ["Today we go to the dentist.", "The dentist counts my teeth.", "I get a sticker!"][i % 3] + '"></div>' +
        '<div class="btnrow"><div class="field" style="flex:1"><label for="sp-e' + i + '">Picture (emoji)</label><input id="sp-e' + i + '" class="sp-e" type="text" maxlength="8"></div>' +
        '<div class="field" style="flex:2"><label for="sp-p' + i + '">Photo (optional)</label><input id="sp-p' + i + '" class="sp-p" type="file" accept="image/*"></div></div></fieldset>';
    }
    function tog(label, key, control) { return '<label class="toggle"><span>' + esc(label) + "</span>" + control + "</label>"; }
    function chk(key, on) { return '<input type="checkbox" data-set="' + key + '"' + (on ? " checked" : "") + ">"; }

    var recorded = null, recorder = null;
    return {
      noTalk: true,
      html: '<main class="screen adult"><div class="topbar no-print"><button class="btn small" data-act="leave">← Back to games</button><h1 class="title">' + esc(T("nav.grownups")) + '</h1><span style="width:52px"></span></div>' +
        '<div class="adult-body"><nav class="adult-nav no-print" aria-label="Sections">' + TABS.map(function (t) { return '<button data-act="tab" data-id="' + t[0] + '" aria-current="' + (t[0] === tab) + '">' + t[1] + "</button>"; }).join("") + '</nav><div class="adult-main">' + main + "</div></div></main>",
      actions: {
        leave: function () { if (P && S.profiles.indexOf(P) < 0 && !P.guest) P = null; go(P ? MapScreen : WhoScreen); },
        tab: function (el) { tab = el.getAttribute("data-id"); reopen(); },
        addp: function () { go(NewProfileScreen); },
        readGuide: readGuide,
        useCond: function () { var st = sel.settings; condition(document.getElementById("cond").value)[1].forEach(function (id) { if ((st.supports || []).indexOf(id) < 0) st = switchSupport(st, id); }); saveSel(Object.assign({}, sel, { settings: st })); reopen(); toast("Switched on"); },
        sup: function (el) { saveSel(Object.assign({}, sel, { settings: switchSupport(sel.settings, el.getAttribute("data-id")) })); reopen(); },
        dayTpl: function (el) { saveSel(withDay(sel, templateSteps(+el.getAttribute("data-id")))); reopen(); },
        dayAdd: function (el) { var x = DAY_LIB[+el.getAttribute("data-id")]; saveSel(withDay(sel, dayOf(sel).steps.concat([dayStep(x[0], x[1])]))); reopen(); },
        dayOwn: function () {
          var label = document.getElementById("dl").value.trim().slice(0, 40), file = document.getElementById("dp").files[0], em = document.getElementById("de").value.trim() || "⭐";
          if (!label) { toast("Please type what happens"); return; }
          var put = function (photo) { var st = dayStep(em, label); if (photo) st.photo = photo; saveSel(withDay(sel, dayOf(sel).steps.concat([st]))); reopen(); };
          if (file) resizePhoto(file, put); else put();
        },
        dayUp: function (el) { var a = dayOf(sel).steps.slice(), i = +el.getAttribute("data-id"); if (i > 0) { a.splice(i - 1, 0, a.splice(i, 1)[0]); saveSel(withDay(sel, a)); reopen(); } },
        dayDel: function (el) { var a = dayOf(sel).steps.slice(); a.splice(+el.getAttribute("data-id"), 1); saveSel(withDay(sel, a)); reopen(); },
        rename: function (el) {
          var p = S.profiles.filter(function (x) { return x.id === el.getAttribute("data-id"); })[0];
          var div = modal('<h2>Rename</h2><div class="field"><label for="rn">Name or nickname</label><input id="rn" type="text" maxlength="24" value="' + esc(p.name) + '"></div><div class="field"><span class="lab">Picture</span><div class="pickrow">' + L.AVATARS.map(function (a) { return '<button class="pick" data-act="rav" data-v="' + a + '" aria-pressed="' + (a === p.avatar) + '">' + a + "</button>"; }).join("") + '</div></div><div class="row"><button class="btn" data-act="cx">Cancel</button><button class="btn primary" data-act="ok">Save</button></div>', {
            rav: function (b) { p.avatar = b.getAttribute("data-v"); var all = div.querySelectorAll("[data-act=rav]"); for (var i = 0; i < all.length; i++) all[i].setAttribute("aria-pressed", all[i] === b); },
            cx: closeOverlays,
            ok: function () { p.name = div.querySelector("#rn").value.trim().slice(0, 24) || p.name; save(); closeOverlays(); reopen(); }
          });
        },
        delp: function (el) {
          var p = S.profiles.filter(function (x) { return x.id === el.getAttribute("data-id"); })[0];
          modal("<h2>Delete " + esc(p.name) + "?</h2><p style=\"text-align:center\">This permanently removes this learner's progress, garden and talk cards from this device. It cannot be undone.</p>" + '<div class="row"><button class="btn" data-act="cx">Keep</button><button class="btn danger" data-act="ok">Delete</button></div>', {
            cx: closeOverlays,
            ok: function () { dropSigns(p.id); S.profiles = S.profiles.filter(function (x) { return x !== p; }); if (P === p) { P = null; S.activeId = null; } save(); closeOverlays(); reopen({ sel: null }); }
          });
        },
        saveGoals: function () { saveSel(Object.assign({}, sel, { goals: document.getElementById("goals").value })); toast("Saved"); },
        printReport: function () { go(ReportScreen, sel.id); },
        csv: function () { download("littlesteps-progress-" + sel.name.replace(/[^\w-]+/g, "") + ".csv", L.progressCsv(sel), "text/csv"); },
        rec: function () { recordVoice(function (data) { recorded = data; }); },
        addCard: function () {
          var label = document.getElementById("cw").value;
          if (!label.trim()) { toast("Please type a word for the card"); return; }
          var file = document.getElementById("cp").files[0];
          var finish = function (photo) {
            var card = L.makeCustomCard(label, document.getElementById("cs").value, document.getElementById("cc").value, document.getElementById("ce").value.trim(), photo, recorded || undefined);
            saveSel(Object.assign({}, sel, { customCards: sel.customCards.concat([card]) }));
            reopen();
          };
          if (file) resizePhoto(file, finish); else finish(undefined);
        },
        signAdd: function () {
          var file = document.getElementById("sg-f").files[0], card = document.getElementById("sg-c").value, pid = sel.id;
          if (!file) { toast("Please choose a video or picture"); return; }
          if (!/^(video|image)\//.test(file.type)) { toast("Please choose a video or picture"); return; }
          if (file.size > SIGN_MAX) { toast("That clip is too big. Please film a shorter one."); return; }
          toast("Saving…");
          new Response(file).arrayBuffer().then(function (data) {
            return signStore("readwrite", function (st) { return st.put({ card: card, type: file.type, data: data }, pid + "|" + card); });
          }).then(function () { if (P && P.id === pid) loadSigns(); reopen(); toast("Sign saved"); }).catch(function () { toast("This sign could not be saved. The device may be full."); });
        },
        signDel: function (el) {
          var pid = sel.id, card = el.getAttribute("data-id");
          signStore("readwrite", function (st) { return st.delete(pid + "|" + card); }).then(function () { if (P && P.id === pid) loadSigns(); reopen(); });
        },
        delCard: function (el) { saveSel(Object.assign({}, sel, { customCards: sel.customCards.filter(function (c) { return c.id !== el.getAttribute("data-id"); }) })); reopen(); },
        useVoice: function (el) {
          var id = el.getAttribute("data-v");
          try { localStorage.setItem(VOICE_KEY, id); } catch (e) { /* storage unavailable */ }
          voice = voiceList().filter(function (v) { return voiceId(v) === id; })[0] || null;
          document.getElementById("voices").innerHTML = voicesHtml();
          speak("Hello! I'm Pip. Can you find the red balloon?");
        },
        testVoice: function () { speak("Hello! I'm Pip. This is how I sound."); },
        stAdd: function () {
          var wrap = document.getElementById("st-pages"), n = wrap.querySelectorAll("fieldset").length;
          if (n >= 20) { toast("Stories can have up to 20 pages"); return; }
          wrap.insertAdjacentHTML("beforeend", storyPageRow(n));
        },
        stSave: function () {
          var title = document.getElementById("st-title").value;
          var ts = app.querySelectorAll(".sp-t"), es = app.querySelectorAll(".sp-e"), ps = app.querySelectorAll(".sp-p");
          var pages = [], pending = 0, idx = 0;
          for (var i = 0; i < ts.length; i++) pages.push({ text: ts[i].value, emoji: es[i].value, photo: undefined });
          function done() {
            try {
              var st = L.makePersonalStory(title, pages);
              saveSel(Object.assign({}, sel, { stories: (sel.stories || []).concat([st]) }));
              toast("Story saved"); reopen();
            } catch (err) { toast(err.message); }
          }
          for (var j = 0; j < ps.length; j++) {
            if (ps[j].files[0]) { pending++; (function (k) { resizePhoto(ps[k].files[0], function (data) { pages[k].photo = data; if (--pending === 0) done(); }); })(j); }
          }
          void idx;
          if (!pending) done();
        },
        stDel: function (el) { saveSel(Object.assign({}, sel, { stories: sel.stories.filter(function (x) { return x.id !== el.getAttribute("data-id"); }) })); reopen(); },
        pkInstall: function (el) {
          var pk = builtinPacks().filter(function (x) { return x.id === el.getAttribute("data-id"); })[0];
          var res = L.installPack(S.packs || [], pk); S.packs = res.packs; save(); toast("Pack " + res.action.replace("-", " ")); reopen();
        },
        pkImport: function () {
          var f = document.getElementById("pkf").files[0];
          if (!f) { toast("Choose a pack file"); return; }
          f.text().then(function (txt) {
            var chk = L.validatePack(JSON.parse(txt));
            if (!chk.ok) { toast("This pack can't be used: " + chk.problems[0]); return; }
            var res = L.installPack(S.packs || [], chk.pack); S.packs = res.packs; save();
            toast({ installed: "Pack installed", updated: "Pack updated", "kept-newer": "You already have a newer version", same: "Already installed" }[res.action]); reopen();
          }).catch(function () { toast("That file isn't a valid pack"); });
        },
        pkRemove: function (el) { S.packs = L.removePack(S.packs || [], el.getAttribute("data-id")); save(); reopen(); },
        pkTemplate: function () {
          download("littlesteps-pack-template.json", JSON.stringify({ format: "littlesteps-pack", id: "org.example.mywords", version: 1, title: "My words", language: "en", region: "ZA", review: "draft", publisher: "Your name", licence: "Describe who owns this content and how it may be shared", cards: [{ id: "word1", label: "word", speak: "what it says", emoji: "⭐", cat: "people" }], stories: [{ id: "story1", title: "My story", pages: [{ text: "First page", emoji: "🌞" }] }] }, null, 2), "application/json");
        },
        backup: function () {
          var pass = document.getElementById("bp").value;
          if (pass.length < 8) { toast("Please use at least 8 characters"); return; }
          encrypt(JSON.stringify({ version: S.version, profiles: S.profiles.filter(function (p) { return !p.guest; }) }), pass).then(function (txt) {
            download("littlesteps-backup-" + new Date().toISOString().slice(0, 10) + ".lsw", txt, "application/json");
          }).catch(function () { toast("Backup is not supported in this browser"); });
        },
        restore: function () {
          var f = document.getElementById("rf").files[0], pass = document.getElementById("rp").value;
          if (!f) { toast("Choose a backup file"); return; }
          f.text().then(function (txt) { return decrypt(txt, pass); }).then(function (json) {
            var st = L.migrateState(JSON.parse(json));
            modal("<h2>Replace everything?</h2><p style=\"text-align:center\">The backup has " + st.profiles.length + " learner(s). Everything currently on this device will be replaced.</p>" + '<div class="row"><button class="btn" data-act="cx">Cancel</button><button class="btn primary" data-act="ok">Restore</button></div>', {
              cx: closeOverlays, ok: function () { S = st; P = null; save(); closeOverlays(); toast("Restored"); reopen({ sel: null }); }
            });
          }).catch(function () { toast("Could not open that backup. Check the file and passphrase."); });
        },
        wipe: function () {
          var div = modal('<h2>Delete all data?</h2><p style="text-align:center">This permanently deletes every learner, all progress, photos and recordings on this device. It cannot be undone. Type <b>DELETE</b> to confirm.</p><div class="field"><input id="wd" type="text" autocomplete="off" aria-label="Type DELETE"></div><div class="row"><button class="btn" data-act="cx">Cancel</button><button class="btn danger" data-act="ok">Delete everything</button></div>', {
            cx: closeOverlays,
            ok: function () {
              if (div.querySelector("#wd").value.trim() !== "DELETE") { toast("Type DELETE to confirm"); return; }
              dropSigns();
              try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
              memoryStore = null; S = L.emptyState(); P = null; applySettings(); closeOverlays(); go(WhoScreen);
            }
          });
        }
      },
      mount: function () {
        if (tab === "signs" && sel) signsOf(sel.id).then(function (list) {
          var box = document.getElementById("signlist"); if (!box) return;
          var cards = L.AAC_CARDS.concat(sel.customCards, L.packCards(S.packs || []));
          box.innerHTML = list.length ? list.map(function (x) {
            var c = cards.filter(function (y) { return y.id === x.card; })[0], label = c ? c.label : "Removed card";
            return '<div class="aac-card sign-card" style="--c:#3D4E9E">' + signHtml(URL.createObjectURL(new Blob([x.data], { type: x.type })), /^video/.test(x.type), label) + "<span>" + esc(label) + '</span><button class="btn small" data-act="signDel" data-id="' + esc(x.card) + '">Remove</button></div>';
          }).join("") : "<p>No signs yet.</p>";
        });
        var sp = document.getElementById("selp");
        if (sp) sp.addEventListener("change", function () { reopen({ sel: sp.value }); });
        var boxes = app.querySelectorAll("[data-assign]");
        for (var i = 0; i < boxes.length; i++) boxes[i].addEventListener("change", function (e) {
          var id = e.target.getAttribute("data-assign");
          var as = sel.assigned.filter(function (x) { return x !== id; }); if (e.target.checked) as.push(id);
          saveSel(Object.assign({}, sel, { assigned: as }));
        });
        var locks = app.querySelectorAll("[data-lock]");
        for (var j = 0; j < locks.length; j++) locks[j].addEventListener("change", function (e) {
          var v = e.target.value; saveSel(L.setLevelLock(sel, e.target.getAttribute("data-lock"), v ? +v : null));
        });
        var sets = app.querySelectorAll("[data-set]");
        for (var k = 0; k < sets.length; k++) sets[k].addEventListener("change", function (e) {
          var key = e.target.getAttribute("data-set"), v;
          if (e.target.type === "checkbox") v = key === "theme" ? (e.target.checked ? "calm" : "bright") : e.target.checked;
          else if (key === "textSize" || key === "maxChoices" || key === "scanSeconds") v = +e.target.value;
          else if (key === "rate") v = parseFloat(e.target.value);
          else v = e.target.value;
          var ns = Object.assign({}, sel.settings); ns[key] = v;
          saveSel(Object.assign({}, sel, { settings: ns }));
          if (P && P.id === sel.id) applySettings();
          voice = null;
        });
      },
      leave: function () { if (recorder && recorder.state === "recording") recorder.stop(); }
    };

    function recordVoice(done) {
      var msg = document.getElementById("recmsg"), btn = document.getElementById("recbtn");
      if (recorder && recorder.state === "recording") { recorder.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { msg.textContent = "Recording is not supported in this browser."; return; }
      try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch (e) { /* older devices */ }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = function (e) { chunks.push(e.data); };
        recorder.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older devices */ }
          var fr = new FileReader();
          fr.onload = function () { done(fr.result); msg.textContent = "Recording saved ✓"; btn.textContent = "🎙️ Record again"; };
          fr.readAsDataURL(new Blob(chunks, { type: recorder.mimeType }));
        };
        recorder.start(); btn.textContent = "⏹️ Stop"; msg.textContent = "Recording…";
        setTimeout(function () { if (recorder.state === "recording") recorder.stop(); }, 6000);
      }).catch(function () { msg.textContent = "Microphone permission was not given."; });
    }
  }

  function ReportScreen(id) {
    var p = S.profiles.filter(function (x) { return x.id === id; })[0];
    var rows = L.playableActivities().map(function (a) { return "<tr><td>" + esc(a.title) + "</td><td>" + esc(L.describeProgress(p.progress[a.id])) + "</td></tr>"; }).join("");
    return {
      noTalk: true,
      html: '<main class="screen report"><div class="btnrow no-print" style="margin-bottom:1rem"><button class="btn" data-act="back">← Back</button><button class="btn primary" data-act="print">🖨️ Print or save as PDF</button></div>' +
        '<h1>LittleSteps World — practice report</h1><p><b>Learner:</b> ' + esc(p.name) + " &nbsp; <b>Date:</b> " + new Date().toLocaleDateString() + "</p>" +
        "<p><b>Garden:</b> " + p.garden.flowers + " flowers · " + p.garden.stars + " stars</p>" +
        (p.goals ? "<p><b>Goals:</b> " + esc(p.goals) + "</p>" : "") +
        '<table class="tbl"><thead><tr><th>Activity</th><th>Practice</th></tr></thead><tbody>' + rows + "</tbody></table>" +
        "<p><b>Words practised:</b> " + (Object.keys(p.words).map(function (w) { return esc(w) + " (" + p.words[w] + ")"; }).join(", ") || "none yet") + "</p>" +
        '<p class="callout">This report shows practice inside LittleSteps World only. It is not an assessment, a score of ability or a diagnosis, and should be read alongside the knowledge of the child\'s family, teachers and therapists.</p></main>',
      actions: { back: function () { go(ParentScreen, { tab: "progress", sel: id }); }, print: function () { try { window.print(); } catch (e) { /* blocked */ } toast("If nothing opened, use your browser's Share or Print menu"); } }
    };
  }

  // ================================================================ MORE ENGINES

  function finishActivity(id, world) {
    addActiveTime();
    updateProfile(L.applyRound(P, id, { t: Date.now(), firstTry: true, attempts: 1, hints: 0, level: L.effectiveLevel(P, id) }));
    var res = L.finishSession(P, id, world);
    updateProfile(res.profile);
    go(ResultScreen, { decision: res.decision, cert: res.newCertificate, id: id, world: world });
  }
  function simpleSession(id) { session = { id: id, activity: L.findActivity(id), index: 0, total: 1, started: Date.now() }; }
  function simpleTop(title, id) {
    return '<div class="topbar">' + backBtn("exitSimple") + '<h1 class="title opt">' + title + "</h1>" + listenButton() + '<button class="btn small primary" data-act="doneSimple">🌟 ' + esc(T("game.done")) + "</button></div>";
  }
  function simpleActions(id, extra) {
    var a = L.findActivity(id);
    return Object.assign({
      exitSimple: function () { stopMusicNotes(); session = null; go(WorldScreen, a.worldId); },
      doneSimple: function () { stopMusicNotes(); finishActivity(id, a.worldId); }
    }, extra || {});
  }

  // ---------------- audio instruments (WebAudio, original sounds)
  function ctxAudio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); return actx; } catch (e) { return null; } }
  function note(freq, kind) { withAudio(function (c) { playNote(c, freq, kind); }); }
  function playNote(c, freq, kind) {
    var t = c.currentTime + 0.01, o = c.createOscillator(), g = c.createGain();
    // Loud enough for a small phone speaker, with an octave above because phones play low notes very quietly.
    var shapes = { piano: ["triangle", 1.2, 0.4], xylo: ["sine", 0.6, 0.45], flute: ["sine", 1.0, 0.35], organ: ["square", 0.8, 0.14] };
    var sh = shapes[kind] || shapes.piano;
    o.type = sh[0]; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(sh[2], t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + sh[1]);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + sh[1] + 0.05);
    var o2 = c.createOscillator(), g2 = c.createGain();
    o2.type = "sine"; o2.frequency.value = freq * 2; g2.gain.value = 0.35;
    o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + sh[1] + 0.05);
  }
  function drum(kind) { withAudio(function (c) { playDrum(c, kind); }); }
  function playDrum(c, kind) {
    var t = c.currentTime;
    if (kind === "clap" || kind === "shaker") {
      var len = kind === "clap" ? 0.12 : 0.25, buf = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, kind === "clap" ? 3 : 1.5);
      var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = "bandpass"; f.frequency.value = kind === "clap" ? 1500 : 6000; g.gain.value = 0.5;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(c.destination); src.start(t);
    } else {
      var o = c.createOscillator(), gg = c.createGain();
      o.frequency.setValueAtTime(kind === "boom" ? 150 : 300, t); o.frequency.exponentialRampToValueAtTime(kind === "boom" ? 45 : 120, t + 0.3);
      gg.gain.setValueAtTime(0.5, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(gg); gg.connect(c.destination); o.start(t); o.stop(t + 0.4);
    }
  }
  var beatTimers = [];
  function playBeats(n) {
    beatTimers.forEach(clearTimeout); beatTimers = [];
    for (var i = 0; i < n; i++) beatTimers.push(setTimeout(function () { drum("clap"); }, i * 700));
  }
  function stopMusicNotes() { beatTimers.forEach(clearTimeout); beatTimers = []; }

  var KEYS = [["C", 261.63, "#E53935"], ["D", 293.66, "#FB8C1E"], ["E", 329.63, "#FFD12E"], ["F", 349.23, "#2EA84A"], ["G", 392.0, "#26A69A"], ["A", 440.0, "#1E73D8"], ["B", 493.88, "#8E44AD"], ["C2", 523.25, "#E85D8A"]];
  // Public-domain melodies (traditional), as key indexes
  var SONGS = { "Twinkle Twinkle": [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0], "Mary's Lamb": [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4], "Up the Scale": [0, 1, 2, 3, 4, 5, 6, 7] };

  function MusicScreen(id) {
    simpleSession(id);
    var inst = "piano", song = null, pos = 0;
    function keysHtml() {
      return KEYS.map(function (k, i) {
        var lit = song && SONGS[song][pos] === i;
        return '<button class="mkey' + (lit ? " lit" : "") + '" style="--k:' + k[2] + '" data-act="key" data-i="' + i + '" aria-label="Note ' + k[0].replace("2", "") + '"><span>' + k[0].replace("2", "") + "</span></button>";
      }).join("");
    }
    function bar() {
      return '<div class="draw-tools">' + [["piano", "🎹 Piano"], ["xylo", "🎶 Xylophone"], ["flute", "🪈 Flute"], ["organ", "🎛️ Robot"]].map(function (x) {
        return '<button class="btn small" data-act="inst" data-v="' + x[0] + '" aria-pressed="' + (inst === x[0]) + '">' + x[1] + "</button>";
      }).join("") + "</div>" +
        '<div class="draw-tools" style="margin-top:.5rem">' + Object.keys(SONGS).map(function (n) { return '<button class="btn small sun" data-act="song" data-v="' + esc(n) + '">' + (song === n ? "⭐ " : "▶️ ") + esc(n) + "</button>"; }).join("") +
        '<button class="btn small" data-act="free">Free play</button></div>';
    }
    function redraw() { document.getElementById("keys").innerHTML = keysHtml(); document.getElementById("mbar").innerHTML = bar(); document.getElementById("mmsg").textContent = song ? "Follow the lights: tap the shining key. Take your time." : "Tap the keys to make music!"; }
    return {
      html: '<main class="screen sky-bg">' + simpleTop("🎹 Music Keyboard", id) + '<div id="mbar">' + bar() + '</div><p id="mmsg" class="prompt" style="font-size:1.1rem;margin:.6rem 1rem">Tap the keys to make music!</p>' +
        '<div class="mkeys" id="keys">' + keysHtml() + '</div><div class="draw-tools" style="padding-bottom:8rem">' +
        [["boom", "🥁 Drum"], ["tap", "🪘 Tap"], ["clap", "👏 Clap"], ["shaker", "🪇 Shaker"]].map(function (d) { return '<button class="pad" data-act="pad" data-v="' + d[0] + '">' + d[1] + "</button>"; }).join("") + "</div></main>",
      actions: simpleActions(id, {
        key: function (el) {
          var i = +el.getAttribute("data-i");
          note(KEYS[i][1], inst);
          el.classList.add("hit"); setTimeout(function () { el.classList.remove("hit"); }, 180);
          if (song) {
            if (SONGS[song][pos] === i) {
              pos++;
              if (pos >= SONGS[song].length) { var done = song; song = null; pos = 0; redraw(); sfx.done(); celebrate(); speak("You played " + done + "! Wonderful!"); return; }
              redraw();
            }
          }
        },
        inst: function (el) { inst = el.getAttribute("data-v"); redraw(); note(KEYS[0][1], inst); },
        song: function (el) { song = el.getAttribute("data-v"); pos = 0; redraw(); speak("Let's play " + song + ". Tap the key that shines."); },
        free: function () { song = null; redraw(); },
        pad: function (el) { drum(el.getAttribute("data-v")); }
      }),
      ownListen: true,
      listen: function () { return [{ text: song ? "Let's play " + song + ". Tap the key that shines." : "Let's make music! Tap the keys. When you are finished, tap the green button." }]; },
      mount: function () { speak("Let's make music! Tap the keys."); }
    };
  }

  function ColourScreen(id) {
    simpleSession(id);
    var pageIx = 0, colour = "#E53935", fills = {};
    var PAL = ["#E53935", "#FB8C1E", "#FFD12E", "#2EA84A", "#26A69A", "#1E73D8", "#8E44AD", "#F48FB1", "#8D5A3B", "#FFFFFF", "#9E9E9E", "#2B2340"];
    function svg() {
      var pg = L.COLOURING[pageIx];
      return '<svg viewBox="0 0 200 160" class="colour-svg" role="img" aria-label="' + esc(pg.title) + ' colouring page">' + pg.regions.map(function (r) {
        var f = fills[pg.id + ":" + r.id] || "#FFFFFF";
        return '<path d="' + r.d + '" fill="' + f + '" stroke="#2B2340" stroke-width="1.6" stroke-linejoin="round" data-act="fill" data-r="' + r.id + '" tabindex="0" role="button" aria-label="Colour the ' + r.id + '"/>';
      }).join("") + "</svg>";
    }
    function tools() {
      return PAL.map(function (c) { return '<button class="swatch" style="background:' + c + '" data-act="pc" data-v="' + c + '" aria-pressed="' + (c === colour) + '" aria-label="Colour"></button>'; }).join("") +
        L.COLOURING.map(function (pg, i) { return '<button class="btn small" data-act="page" data-i="' + i + '" aria-pressed="' + (i === pageIx) + '">' + esc(pg.title) + "</button>"; }).join("");
    }
    return {
      html: '<main class="screen sky-bg">' + simpleTop("🖌️ Colouring", id) + '<div class="draw-tools" id="ctools">' + tools() + '</div><p class="hint-text" style="text-align:center">Tap a colour, then tap a part of the picture.</p><div class="colour-wrap" id="cpage">' + svg() + "</div></main>",
      actions: simpleActions(id, {
        pc: function (el) { colour = el.getAttribute("data-v"); document.getElementById("ctools").innerHTML = tools(); speak(COLOUR_NAMES[colour]); },
        page: function (el) { pageIx = +el.getAttribute("data-i"); document.getElementById("ctools").innerHTML = tools(); document.getElementById("cpage").innerHTML = svg(); speak(L.COLOURING[pageIx].title); },
        fill: function (el) { fills[L.COLOURING[pageIx].id + ":" + el.getAttribute("data-r")] = colour; el.setAttribute("fill", colour); sfx.tap(); }
      }),
      ownListen: true,
      listen: function () { return [{ text: "Pick a colour, then tap the picture. When you are finished, tap the green button." }]; },
      mount: function () {
        speak("Pick a colour, then tap the picture.");
        app.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.getAttribute && e.target.getAttribute("data-act") === "fill") { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
      }
    };
  }

  function TraceScreen(id) {
    simpleSession(id);
    var paths = L.TRACE_PATHS[id], level = L.effectiveLevel(P, id);
    var start = (level - 1) % paths.length, order = [], done = 0, total = 3, visited = 0, drawing = false;
    for (var i = 0; i < total; i++) order.push(paths[(start + i) % paths.length]);
    function cur() { return order[done]; }
    function svg() {
      var p = cur(), d = p.dots;
      var guide = d.map(function (pt, i) { return (i ? "L" : "M") + pt[0] + " " + pt[1]; }).join(" ");
      var doneLine = d.slice(0, Math.max(visited, 1)).map(function (pt, i) { return (i ? "L" : "M") + pt[0] + " " + pt[1]; }).join(" ");
      return '<svg viewBox="0 0 100 100" class="trace-svg" id="tsvg"><path d="' + guide + '" stroke="#E6DCC8" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="' + guide + '" stroke="#C9BFA8" stroke-width="1" stroke-dasharray="2 2" fill="none"/>' +
        '<path d="' + doneLine + '" stroke="#3FA34D" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        d.map(function (pt, i) { return [pt, i]; }).sort(function (a, b) { return (a[1] === visited) - (b[1] === visited) || (b[1] < visited) - (a[1] < visited); }).map(function (pair) {
          var pt = pair[0], i = pair[1];
          var st = i < visited ? "#3FA34D" : i === visited ? "#FFC845" : "#fff";
          return '<g data-act="dot" data-i="' + i + '" role="button" tabindex="0" aria-label="Dot ' + (i + 1) + '"><circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + (i === visited ? 6.5 : 5) + '" fill="' + st + '" stroke="#2B2340" stroke-width="1"/>' +
            '<text x="' + pt[0] + '" y="' + (pt[1] + 2.2) + '" font-size="5.5" font-weight="900" text-anchor="middle" fill="#2B2340" pointer-events="none">' + (i + 1) + "</text></g>";
        }).join("") + "</svg>";
    }
    function redraw() { document.getElementById("tw").innerHTML = svg(); document.getElementById("tlabel").textContent = cur().label + " (" + (done + 1) + " of " + total + ")"; bind(); }
    function visit(i) {
      if (i !== visited) return;
      visited++; sfx.tap();
      if (visited >= cur().dots.length) {
        done++; visited = 0;
        sfx.right(); celebrate(); speak(pipLine("correct") + (done < total ? " Now try: " + cur().label + "." : ""));
        if (done >= total) { setTimeout(function () { finishActivity(id, L.findActivity(id).worldId); }, 900); return; }
        setTimeout(function () { if (document.getElementById("tw")) redraw(); }, 900);
        return;
      }
      redraw();
    }
    function bind() {
      var s = document.getElementById("tsvg");
      function near(e) {
        var r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
        var pt = cur().dots[visited];
        if (pt && Math.hypot(pt[0] - x, pt[1] - y) < 9) visit(visited);
      }
      s.addEventListener("pointerdown", function (e) { drawing = true; near(e); });
      s.addEventListener("pointermove", function (e) { if (drawing) near(e); });
      s.addEventListener("pointerup", function () { drawing = false; });
      s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { var g = e.target.closest("[data-act=dot]"); if (g) { e.preventDefault(); visit(+g.getAttribute("data-i")); } } });
    }
    return {
      html: '<main class="screen sky-bg">' + simpleTop(id === "letter-trace" ? "✍️ Letter Tracing" : "☝️ Finger Tracing", id) +
        '<p class="prompt" style="font-size:1.2rem;margin:.3rem 1rem" id="tlabel"></p><p class="hint-text" style="text-align:center;margin:0 1rem">Slide your finger from dot to dot — or just tap the yellow dot each time.</p>' +
        '<div class="trace-wrap" id="tw"></div></main>',
      actions: simpleActions(id, { dot: function (el) { visit(+el.getAttribute("data-i")); } }),
      ownListen: true,
      listen: function () { return [{ text: (id === "letter-trace" ? "Let's trace the letter " : "Let's trace a ") + cur().label + ". Tap the yellow dot, then the next one." }]; },
      mount: function () { redraw(); speak((id === "letter-trace" ? "Let's trace the letter " : "Let's trace a ") + cur().label + ". Start at the yellow dot."); }
    };
  }

  // Touch and See: for children at the very start. Every touch, anywhere, does something gentle. Nothing flashes or asks.
  function TouchScreen(id) {
    simpleSession(id);
    var SHAPES = ["🌟", "🐟", "🌸", "🦋", "🎈", "🍀", "🐞", "🌙"], COLOURS = ["#FF4B5C", "#FF9416", "#FFD60A", "#2ECC58", "#1FA2FF", "#A855F7"], NOTES = [262, 294, 330, 392, 440, 523];
    var n = 0, last = 0;
    function touch(el, ev) {
      var now = performance.now(); if (now - last < 250) return; last = now;
      var box = el.getBoundingClientRect(), byHand = ev && (ev.clientX || ev.clientY);
      var x = byHand ? ev.clientX - box.left : box.width * (0.2 + Math.random() * 0.6), y = byHand ? ev.clientY - box.top : box.height * (0.2 + Math.random() * 0.6);
      var dot = document.createElement("span");
      dot.className = "touch-dot"; dot.textContent = SHAPES[n % SHAPES.length];
      dot.style.left = x + "px"; dot.style.top = y + "px"; dot.style.background = COLOURS[n % COLOURS.length];
      el.appendChild(dot);
      var dots = el.querySelectorAll(".touch-dot"); if (dots.length > 14) dots[0].remove();
      var hint = el.querySelector(".touch-hint"); if (hint) hint.remove();
      note(NOTES[n % NOTES.length], "xylo"); n++;
    }
    return {
      html: '<main class="screen touch-screen">' + simpleTop("Touch and See", id) + '<button class="touch-area" data-act="touch" aria-label="Touch anywhere"><span class="touch-hint"><i aria-hidden="true">👆</i>Touch anywhere</span></button></main>',
      actions: simpleActions(id, { touch: touch }),
      listen: function () { return [{ text: "Touch anywhere. There is no wrong way." }]; },
      mount: function () { quietScreen = true; updateMusic(); speak("Touch anywhere."); },
      leave: function () { quietScreen = false; updateMusic(); }
    };
  }

  // Choose: a grown-up picks two or three things that are really on offer, and the child points to one.
  var offer = [];
  function ChooseScreen() {
    var cat = "", stage = "pick", chosen = null;
    var CATS = ["activities", "food", "drinks", "things", "people", "places", "mine"].filter(function (id) {
      return !(settings().hideFood && (id === "food" || id === "drinks")) && boardCards(id).length;
    });
    cat = CATS[0];
    offer = offer.filter(function (c) { return CATS.indexOf(c.cat) >= 0 && allCards().some(function (x) { return x.id === c.id; }); });
    function question() { return "Which one? " + offer.map(function (c) { return c.label; }).join(", or ") + "?"; }
    function body() {
      if (stage === "pick") {
        return '<p>Grown-up: tap 2 or 3 things you can really offer now.</p><div class="talk-cats choose-cats">' + CATS.map(function (id) {
          var c = L.AAC_CATEGORIES.filter(function (x) { return x.id === id; })[0];
          return '<button class="cat-btn" style="--c:' + c.colour + '" data-act="ccat" data-id="' + id + '" aria-pressed="' + (id === cat) + '"><span class="ico" aria-hidden="true">' + c.emoji + "</span>" + esc(c.label) + "</button>";
        }).join("") + '</div><button class="btn primary" data-act="ask"' + (offer.length < 2 ? " disabled" : "") + ">Show the child (" + offer.length + ')</button><div class="calm-cards">' + boardCards(cat).map(function (c) {
          var on = offer.some(function (x) { return x.id === c.id; });
          return '<button class="aac-card' + (on ? " picked" : "") + '" data-act="offer" data-id="' + esc(c.id) + '" aria-pressed="' + on + '">' + cardVisual(c) + "<span>" + esc(c.label) + "</span></button>";
        }).join("") + "</div>";
      }
      if (stage === "done") return '<div class="choice-big only">' + cardVisual(chosen) + "<b>" + esc(chosen.label) + '</b></div><button class="btn primary" data-act="askAgain">🔁 Choose again</button><button class="btn small" data-act="change">Change the pictures</button>';
      return '<div class="choice-row">' + offer.map(function (c, i) { return '<button class="choice-big" style="--b:' + ["#1FA2FF", "#FF9416", "#2ECC58"][i] + '" data-act="take" data-id="' + esc(c.id) + '">' + cardVisual(c) + "<b>" + esc(c.label) + "</b></button>"; }).join("") +
        '</div><button class="btn" data-act="none">🙅 Not these</button><button class="btn small" data-act="change">Change the pictures</button>';
    }
    function show() { document.getElementById("chq").textContent = stage === "pick" ? "Choose" : stage === "ask" ? "Which one?" : "You chose"; document.getElementById("chb").innerHTML = body(); }
    return {
      html: '<main class="screen sky-bg"><div class="topbar">' + backBtn("home", T("nav.home"), "Back to the map") + '</div><div class="pane"><h1 id="chq">Choose</h1><div id="chb" class="pane" style="padding:0">' + body() + "</div></div></main>",
      actions: {
        ccat: function (el) { cat = el.getAttribute("data-id"); show(); },
        offer: function (el) {
          var id = el.getAttribute("data-id"), had = offer.some(function (x) { return x.id === id; });
          if (!had && offer.length === 3) { toast("Three is enough. Tap one to take it away."); return; }
          offer = had ? offer.filter(function (x) { return x.id !== id; }) : offer.concat(allCards().filter(function (x) { return x.id === id; })[0]);
          show(); var b = app.querySelector('[data-act=offer][data-id="' + id + '"]'); if (b) b.focus({ preventScroll: true });
        },
        ask: function () { stage = "ask"; show(); document.scrollingElement.scrollTop = 0; speak(question()); },
        askAgain: function () { stage = "ask"; show(); speak(question()); },
        change: function () { stage = "pick"; show(); },
        take: function (el) { var id = el.getAttribute("data-id"); chosen = offer.filter(function (x) { return x.id === id; })[0]; stage = "done"; sfx.tap(); show(); speakOut("I choose " + chosen.label + "."); },
        none: function () { speakOut("I don't want these."); }
      },
      listen: function () { return stage === "ask" ? [{ text: "Which one?" }].concat(readable(".choice-big", boldText)) : [{ text: stage === "done" ? "You chose " + chosen.label : "Grown-up: tap two or three things you can really offer now." }]; },
      mount: function () { speak("Choose."); }
    };
  }

  function MovementScreen(id) {
    simpleSession(id);
    var i = 0, steps = L.MOVEMENT_STEPS;
    function body() {
      var st = steps[i];
      return '<div class="move-emoji" aria-hidden="true">' + st.emoji + '</div>' + pipHtml(110, "cheer", "cheer") +
        '<h2 class="prompt">' + esc(st.text) + '</h2><p class="hint-text" style="font-size:1rem">' + esc(st.sit) + "</p>" +
        '<div class="game-actions"><button class="btn sun" data-act="again">🔊 Again</button><button class="btn primary" data-act="nextMove">' + (i === steps.length - 1 ? "🌟 All done" : "Next move ➜") + "</button></div>" +
        '<p class="hint-text">Move ' + (i + 1) + " of " + steps.length + ". Skip anything that doesn't feel good.</p>";
    }
    return {
      html: '<main class="screen result"><div class="topbar" style="position:absolute;top:0;left:0">' + backBtn("exitSimple") + '</div><h1 class="sr">Wiggle Break</h1><div id="mv" style="display:flex;flex-direction:column;align-items:center;gap:.8rem">' + body() + "</div></main>",
      actions: simpleActions(id, {
        again: function () { speak(steps[i].text + " " + steps[i].sit); },
        nextMove: function () {
          if (i === steps.length - 1) { updateProfile(Object.assign({}, P, { activeMs: 0, sessionsSinceBreak: 0 })); finishActivity(id, "park"); return; }
          i++; document.getElementById("mv").innerHTML = body(); speak(steps[i].text + " " + steps[i].sit);
        }
      }),
      mount: function () { speak("Wiggle break! " + steps[0].text + " " + steps[0].sit + " Tap the green button for the next move."); }
    };
  }

  // ---------------- background music: an original, gentle music-box lullaby
  // A slow 8-bar tune over soft chords. Very quiet, and it drops lower whenever Pip talks so words stay clear.
  var bg = null, quietScreen = false;
  var BG_BPM = 66, BG_BEAT = 60 / BG_BPM;
  var BG_CHORDS = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59], [48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 55]]; // C Am F G
  // Melody: [beat in bar, MIDI note, beats long] for each bar.
  var BG_TUNE = [
    [[0, 72, 1], [1, 76, 1], [2, 79, 2]], [[0, 76, 1], [1, 72, 1], [2, 69, 2]],
    [[0, 72, 1], [1, 69, 1], [2, 65, 1], [3, 69, 1]], [[0, 71, 2], [2, 67, 2]],
    [[0, 72, 1], [1, 76, 1], [2, 79, 1], [3, 81, 1]], [[0, 79, 1], [1, 76, 1], [2, 72, 2]],
    [[0, 74, 1], [1, 72, 1], [2, 69, 1], [3, 71, 1]], [[0, 72, 4]]
  ];
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function bgNote(c, out, midi, t, len, vol, bell) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = bell ? "sine" : "triangle"; o.frequency.value = mtof(midi);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (bell ? 0.01 : 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.05);
    if (bell) { // a soft shimmer an octave up makes it sound like a music box
      var o2 = c.createOscillator(), g2 = c.createGain();
      o2.type = "sine"; o2.frequency.value = mtof(midi + 12);
      g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(vol * 0.25, t + 0.01); g2.gain.exponentialRampToValueAtTime(0.0001, t + len * 0.5);
      o2.connect(g2); g2.connect(out); o2.start(t); o2.stop(t + len);
    }
  }
  function bgLevel() {
    var s = settings(), base = s.theme === "calm" ? 0.05 : 0.08;
    if (session) base *= 0.6; // softer while a game is being played
    var talking = false;
    try { talking = "speechSynthesis" in window && speechSynthesis.speaking; } catch (e) { /* ignore */ }
    if (talking || party) base *= 0.3;
    return base;
  }
  function updateMusic() {
    var want = !quietScreen && settings().music && settings().sound && !document.hidden && unlocked;
    if (want && !bg) {
      var c = ctxAudio(); if (!c) return;
      if (c.state === "suspended") { try { c.resume(); } catch (e) { /* ignore */ } }
      var out = c.createGain(); out.gain.value = 0.0001; out.connect(c.destination);
      bg = { out: out, bar: 0, next: c.currentTime + 0.3 };
      bg.timer = setInterval(function () {
        if (!bg || c.state !== "running") return;
        out.gain.setTargetAtTime(bgLevel(), c.currentTime, 0.25);
        while (bg.next < c.currentTime + 1) {
          var b = bg.bar % 8, t0 = bg.next;
          BG_CHORDS[b].forEach(function (m, k) { bgNote(c, out, m, t0 + k * 0.04, BG_BEAT * 4.2, k === 0 ? 0.5 : 0.28, false); });
          BG_TUNE[b].forEach(function (n) { bgNote(c, out, n[1], t0 + n[0] * BG_BEAT, n[2] * BG_BEAT * 1.6, 0.6, true); });
          bg.bar++; bg.next += BG_BEAT * 4;
        }
      }, 200);
    } else if (!want && bg) {
      var old = bg; bg = null; clearInterval(old.timer);
      try { old.out.gain.setTargetAtTime(0.0001, actx.currentTime, 0.2); setTimeout(function () { old.out.disconnect(); }, 1500); } catch (e) { /* ignore */ }
    }
  }
  document.addEventListener("visibilitychange", updateMusic);
  function musicButton() {
    var on = settings().music;
    return '<button class="btn small ghost" data-act="toggleMusic" aria-pressed="' + on + '" aria-label="Music ' + (on ? "on" : "off") + '"><span class="ico">' + (on ? "🎵" : "🔇") + "</span></button>";
  }

  // ---------------- switch scanning
  var scanTimer = null, scanIx = -1;
  function scanTargets() {
    var root = document.querySelector(".talk") || document.querySelector(".overlay") || document;
    var list = root.querySelectorAll("button:not([disabled]), [role=button][tabindex], select, input, textarea");
    return Array.prototype.filter.call(list, function (el) { return el.offsetParent !== null && !el.closest("[hidden]") && getComputedStyle(el).visibility !== "hidden"; });
  }
  function updateScan() {
    var s = settings();
    if (scanTimer) { clearInterval(scanTimer); scanTimer = null; }
    document.documentElement.classList.toggle("scanning", !!s.scan);
    if (!s.scan) return;
    scanTimer = setInterval(function () {
      var t = scanTargets(); if (!t.length) return;
      var curIx = t.indexOf(document.activeElement);
      scanIx = (curIx + 1) % t.length;
      try { t[scanIx].focus({ preventScroll: false }); } catch (e) { t[scanIx].focus(); }
    }, Math.max(1, s.scanSeconds || 2) * 1000);
  }

  // ---------------- built-in pack catalogue
  function builtinPacks() { return (window.LS_BUILTIN_PACKS || []).map(function (raw) { return L.validatePack(raw).pack; }).filter(Boolean); }

  // ---------------------------------------------------------------- helpers: files, crypto, toast
  function toast(text) {
    var t = document.createElement("div");
    t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;left:50%;bottom:110px;transform:translateX(-50%);background:#2B2340;color:#fff;padding:.7rem 1.2rem;border-radius:16px;font-weight:800;z-index:90;max-width:90vw;text-align:center";
    t.textContent = text; document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
  }
  var dlCap = null;
  try { if (window.claude && window.claude.use) window.claude.use("downloads").then(function (d) { dlCap = d; }).catch(function () { /* none */ }); } catch (e) { /* none */ }
  function download(name, text, type) {
    if (dlCap) {
      dlCap.save({ filename: name, data: text }).then(function () { toast("Saved " + name); }).catch(function () { copyModal(name, text); });
      return;
    }
    // Try a normal download; always also offer the text, because some hosts block downloads.
    try {
      var url = URL.createObjectURL(new Blob([text], { type: type }));
      var a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 1000);
    } catch (e) { /* fall through to copy */ }
    copyModal(name, text);
  }
  function copyModal(name, text) {
    var div = modal('<h2>' + esc(name) + '</h2><p style="text-align:center;margin:0">If the download did not start, copy this text and save it as <b>' + esc(name) + '</b>.</p>' +
      '<textarea id="dl-text" style="width:100%;min-height:180px;font-size:.8rem" readonly>' + esc(text) + '</textarea>' +
      '<div class="row"><button class="btn" data-act="cx">Close</button><button class="btn primary" data-act="cp">📋 Copy</button></div>', {
      cx: closeOverlays,
      cp: function () {
        var ta = div.querySelector("#dl-text"); ta.select();
        var done = function () { toast("Copied"); };
        try { navigator.clipboard.writeText(text).then(done, function () { document.execCommand("copy"); done(); }); }
        catch (e) { try { document.execCommand("copy"); done(); } catch (e2) { toast("Select the text and copy it"); } }
      }
    });
  }
  function resizePhoto(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 240, scale = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement("canvas"); c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () { cb(undefined); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function b64(buf) { var s = "", b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64(str) { var s = atob(str), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  function deriveKey(pass, salt) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: 200000, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  }
  function encrypt(text, pass) {
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    return deriveKey(pass, salt).then(function (key) { return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, new TextEncoder().encode(text)); })
      .then(function (ct) { return JSON.stringify({ app: "littlesteps-world", format: 1, kdf: "PBKDF2-SHA256-200000", salt: b64(salt), iv: b64(iv), data: b64(ct) }); });
  }
  function decrypt(txt, pass) {
    var o = JSON.parse(txt);
    if (o.app !== "littlesteps-world") throw new Error("Not a LittleSteps backup");
    return deriveKey(pass, unb64(o.salt)).then(function (key) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(o.iv) }, key, unb64(o.data)); })
      .then(function (pt) { return new TextDecoder().decode(pt); });
  }

  // ---------------------------------------------------------------- start
  document.addEventListener("pointerdown", function () { playbackMode(); if (settings().music) { ctxAudio(); wakeAudio(); } updateMusic(); });
  window.LSApp = { go: go, state: function () { return S; }, profile: function () { return P; }, screens: { Choose: ChooseScreen, Guide: GuideScreen, Ideas: IdeasScreen, Day: DayScreen, Regulate: RegulateScreen, Timer: TimerScreen, Map: MapScreen, Who: WhoScreen, Garden: GardenScreen, Parent: ParentScreen }, startActivity: startActivity, music: function () { return !!bg; }, round: function () { return session && session.round; }, encrypt: encrypt, decrypt: decrypt };
  applySettings();
  go(SplashScreen);

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    try {
      var hadWorker = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register("sw.js").then(function (reg) {
        // An installed app can stay open for days, so look for a new version whenever it comes back into view.
        document.addEventListener("visibilitychange", function () { if (!document.hidden) reg.update().catch(function () { /* offline */ }); });
      }).catch(function () { /* offline cache unavailable here */ });
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (!hadWorker) { hadWorker = true; return; }
        if (performance.now() < 15000) return; // just opened, so this page is already the newest one
        updateReady = true;
        if (document.querySelector(".splash")) location.reload(); // never in the middle of a game or a sentence
      });
    } catch (e) { /* ignore */ }
  }
})();
