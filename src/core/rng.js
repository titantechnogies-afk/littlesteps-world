"use strict";
/* Seeded, deterministic random numbers so rounds are reproducible in tests. */
var LS;
(function (LS) {
    function makeRng(seed) {
        let a = seed >>> 0 || 1;
        return function () {
            // mulberry32
            a = (a + 0x6d2b79f5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    LS.makeRng = makeRng;
    function pick(rng, list) {
        return list[Math.floor(rng() * list.length)];
    }
    LS.pick = pick;
    function shuffle(rng, list) {
        const out = list.slice();
        for (let i = out.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            const tmp = out[i];
            out[i] = out[j];
            out[j] = tmp;
        }
        return out;
    }
    LS.shuffle = shuffle;
    /** Pick `n` distinct items. */
    function sample(rng, list, n) {
        return shuffle(rng, list).slice(0, Math.min(n, list.length));
    }
    LS.sample = sample;
    function randInt(rng, min, max) {
        return min + Math.floor(rng() * (max - min + 1));
    }
    LS.randInt = randInt;
})(LS || (LS = {}));
