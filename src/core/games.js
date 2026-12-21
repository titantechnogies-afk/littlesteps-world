"use strict";
/*
 * Reusable game engine: each game is a small generator that produces rounds
 * for one of three interaction engines (choice, memory, sequence).
 * Adding a new game = adding a generator + a catalogue entry.
 */
var LS;
(function (LS) {
    /** Number of answer choices per level. Level 1 is always just two big choices. */
    function choiceCount(level) {
        return [2, 3, 4][clampLevel(level) - 1];
    }
    LS.choiceCount = choiceCount;
    function clampLevel(level) {
        return Math.max(1, Math.min(3, Math.round(level) || 1));
    }
    LS.clampLevel = clampLevel;
    const SHAPE_COLOURS = ["#E53935", "#1E73D8", "#2EA84A", "#FB8C1E", "#8E44AD"];
    function buildChoice(rng, gameId, level, pool, idOf, makeVisual, labelOf, prompt, speak, hint, display) {
        const picks = LS.sample(rng, pool, choiceCount(level));
        const answer = LS.pick(rng, picks);
        return {
            engine: "choice",
            gameId,
            level,
            prompt: prompt(answer),
            speak: speak(answer),
            display: display ? display(answer) : undefined,
            choices: picks.map(p => ({ id: idOf(p), visual: makeVisual(p), label: labelOf(p) })),
            answerId: idOf(answer),
            hint: hint(answer)
        };
    }
    function numberChoices(rng, answer, count, min, max) {
        const set = [answer];
        let guard = 0;
        while (set.length < count && guard++ < 100) {
            const n = LS.randInt(rng, min, max);
            if (set.indexOf(n) === -1)
                set.push(n);
        }
        return LS.shuffle(rng, set);
    }
    function countingGen(gameId, emojis, names) {
        return (level, rng) => {
            const max = [3, 5, 10][level - 1];
            const n = LS.randInt(rng, 1, max);
            const idx = Math.floor(rng() * emojis.length);
            const nums = numberChoices(rng, n, choiceCount(level), 1, max);
            return {
                engine: "choice", gameId, level,
                prompt: `How many ${names[idx]}?`,
                speak: `Let's count. How many ${names[idx]} can you see?`,
                display: { kind: "group", emoji: emojis[idx], count: n },
                choices: nums.map(x => ({ id: String(x), visual: { kind: "number", value: x }, label: String(x) })),
                answerId: String(n),
                hint: `Touch each one and count with me.`
            };
        };
    }
    LS.GENERATORS = {
        "animal-sounds": (level, rng) => buildChoice(rng, "animal-sounds", level, LS.ANIMALS, a => a.id, a => ({ kind: "emoji", value: a.emoji }), a => a.word, a => `Who says “${a.sound}”?`, a => `${a.sound}! Who says ${a.sound}?`, a => `It's the ${a.word}. The ${a.word} says ${a.sound}.`, a => ({ kind: "sound", value: a.sound })),
        "picture-word": (level, rng) => {
            const bank = LS.WORDS[level - 1];
            return buildChoice(rng, "picture-word", level, bank, w => w.id, w => ({ kind: "emoji", value: w.emoji }), w => w.word, w => `Find: ${w.word}`, w => (level === 3 ? `Can you read this word? Find the picture.` : `Find the ${w.word}.`), w => `This word says ${w.word}.`, w => ({ kind: "text", value: w.word }));
        },
        "number-find": (level, rng) => {
            const max = [5, 10, 20][level - 1];
            const n = LS.randInt(rng, 1, max);
            const nums = numberChoices(rng, n, choiceCount(level), 1, max);
            return {
                engine: "choice", gameId: "number-find", level,
                prompt: `Find number ${n}`,
                speak: `Can you find the number ${n}?`,
                choices: nums.map(x => ({ id: String(x), visual: { kind: "number", value: x }, label: String(x) })),
                answerId: String(n),
                hint: `${n}. Look for the number ${n}.`
            };
        },
        "count-animals": countingGen("count-animals", LS.SMALL_ANIMALS, LS.SMALL_ANIMAL_NAMES),
        "count-fruit": countingGen("count-fruit", LS.FRUIT, LS.FRUIT_NAMES),
        "shape-find": (level, rng) => {
            const pool = LS.SHAPES.slice(0, [4, 6, 8][level - 1]);
            return buildChoice(rng, "shape-find", level, pool, s => s, s => ({ kind: "shape", value: s, colour: LS.pick(rng, SHAPE_COLOURS) }), s => s, s => `Find the ${s}`, s => `Can you find the ${s}?`, s => `Look for the ${s}.`);
        },
        "colour-find": (level, rng) => {
            const pool = LS.COLOURS.slice(0, [4, 7, 10][level - 1]);
            return buildChoice(rng, "colour-find", level, pool, c => c.id, c => ({ kind: "colour", value: c.hex, name: c.name }), c => c.name, c => `Find ${c.name}`, c => `Can you find ${c.name}?`, c => `This one is ${c.name}.`);
        },
        "pattern-next": (level, rng) => {
            const unitLen = level === 3 ? 3 : 2;
            const showUnits = level === 1 ? 3 : 2;
            const palette = LS.sample(rng, ["🔴", "🔵", "🟡", "🟢", "🟣", "🍎", "🌟", "🐟"], Math.max(unitLen, choiceCount(level)));
            const unit = palette.slice(0, unitLen);
            const seq = [];
            for (let i = 0; i < unitLen * showUnits; i++)
                seq.push(unit[i % unitLen]);
            const answer = unit[seq.length % unitLen];
            const opts = LS.shuffle(rng, palette.slice(0, choiceCount(level)).indexOf(answer) >= 0
                ? palette.slice(0, choiceCount(level))
                : [answer].concat(palette.slice(0, choiceCount(level) - 1)));
            return {
                engine: "choice", gameId: "pattern-next", level,
                prompt: "What comes next?",
                speak: "Look at the pattern. What comes next?",
                display: { kind: "pattern", items: seq.map(e => ({ kind: "emoji", value: e })) },
                choices: opts.map(e => ({ id: e, visual: { kind: "emoji", value: e }, label: e })),
                answerId: answer,
                hint: "Say the pattern out loud with me, then see what comes next."
            };
        },
        "add-objects": (level, rng) => {
            const maxTotal = [3, 5, 10][level - 1];
            const a = LS.randInt(rng, 1, maxTotal - 1);
            const b = LS.randInt(rng, 1, maxTotal - a);
            const total = a + b;
            const emoji = LS.pick(rng, LS.FRUIT);
            const nums = numberChoices(rng, total, choiceCount(level), 1, Math.max(maxTotal, 3));
            return {
                engine: "choice", gameId: "add-objects", level,
                prompt: `${a} and ${b} makes…`,
                speak: `${a} and ${b} more. How many altogether?`,
                display: { kind: "sum", emoji, a, b },
                choices: nums.map(x => ({ id: String(x), visual: { kind: "number", value: x }, label: String(x) })),
                answerId: String(total),
                hint: `Count all of them together.`
            };
        },
        "letter-find": (level, rng) => {
            const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
            const pool = level === 1 ? letters.slice(0, 10) : letters;
            const lower = level === 3;
            return buildChoice(rng, "letter-find", level, pool, l => l, l => ({ kind: "text", value: lower ? l.toLowerCase() : l }), l => l, l => lower ? `Find small ${l.toLowerCase()} (like ${l})` : `Find the letter ${l}`, l => `Can you find the letter ${l}?`, l => `Look for ${l}.`, lower ? (l => ({ kind: "text", value: l })) : undefined);
        },
        "emotion-find": (level, rng) => {
            const pool = LS.EMOTIONS.slice(0, [3, 4, 6][level - 1]);
            return buildChoice(rng, "emotion-find", level, pool, e => e, e => ({ kind: "face", value: e }), e => e, e => `Who feels ${e}?`, e => `Who feels ${e}?`, e => `Look at the eyes and the mouth.`);
        },
        "memory-pictures": (level, rng) => {
            const pairs = [2, 3, 5][level - 1];
            const pics = LS.sample(rng, LS.MEMORY_PICTURES, pairs);
            const cards = [];
            pics.forEach((p, i) => {
                cards.push({ uid: `c${i}a`, key: `k${i}`, emoji: p });
                cards.push({ uid: `c${i}b`, key: `k${i}`, emoji: p });
            });
            return {
                engine: "memory", gameId: "memory-pictures", level,
                prompt: "Find the pairs",
                speak: "Turn over two cards. Can you find the ones that match?",
                cards: LS.shuffle(rng, cards),
                pairs
            };
        },
        handwashing: (level, rng) => sequenceRound("handwashing", "handwashing", level, rng, "How do we wash our hands?"),
        "morning-routine": (level, rng) => sequenceRound("morning-routine", "morning", level, rng, "What do we do in the morning?")
    };
    function sequenceRound(gameId, routine, level, rng, q) {
        const ids = LS.ROUTINE_LEVEL_STEPS[routine][level - 1];
        const all = LS.ROUTINES[routine];
        const steps = ids.map(id => all.filter(s => s.id === id)[0]);
        let shuffled = LS.shuffle(rng, steps);
        // never present the steps already in order
        if (shuffled.map(s => s.id).join() === ids.join())
            shuffled = shuffled.slice(1).concat(shuffled[0]);
        return {
            engine: "sequence", gameId, level,
            prompt: q,
            speak: `${q} Tap the pictures in order. What comes first?`,
            shuffled,
            order: ids.slice()
        };
    }
    function makeRound(gameId, level, seed) {
        const gen = LS.GENERATORS[gameId];
        if (!gen)
            throw new Error("Unknown game: " + gameId);
        return gen(clampLevel(level), LS.makeRng(seed));
    }
    LS.makeRound = makeRound;
    /** Checks a choice answer. Pure, so the UI and tests share one rule. */
    function isCorrect(round, choiceId) {
        return round.answerId === choiceId;
    }
    LS.isCorrect = isCorrect;
    /** Sequence engine: is `tapped` (so far) a correct prefix of the order? */
    function sequenceProgress(round, tapped) {
        for (let i = 0; i < tapped.length; i++)
            if (tapped[i] !== round.order[i])
                return "wrong";
        return tapped.length === round.order.length ? "done" : "ok";
    }
    LS.sequenceProgress = sequenceProgress;
    LS.ROUNDS_PER_SESSION = 5;
})(LS || (LS = {}));
