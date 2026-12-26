/*
 * Reusable game engine: each game is a small generator that produces rounds
 * for one of three interaction engines (choice, memory, sequence).
 * Adding a new game = adding a generator + a catalogue entry.
 */
namespace LS {
  export type Visual =
    | { kind: "emoji"; value: string }
    | { kind: "text"; value: string }
    | { kind: "number"; value: number }
    | { kind: "shape"; value: string; colour: string }
    | { kind: "colour"; value: string; name: string }
    | { kind: "face"; value: string }
    | { kind: "group"; emoji: string; count: number }
    | { kind: "sum"; emoji: string; a: number; b: number }
    | { kind: "pattern"; items: Visual[] }
    | { kind: "sound"; value: string }
    | { kind: "pic"; emoji: string; label: string }
    | { kind: "minus"; emoji: string; a: number; b: number }
    | { kind: "grid"; cells: string[]; cols: number }
    | { kind: "faceTone"; value: string; tone: string }
    | { kind: "clock"; hour: number; minute: number }
    | { kind: "beats"; count: number }
    | { kind: "coin"; cents: number }
    | { kind: "coins"; cents: number[] }
    | { kind: "scene"; emoji: string; text?: string }
    | { kind: "sized"; value: string; scale: number };

  export interface Choice { id: string; visual: Visual; label: string; }

  export interface ChoiceRound {
    engine: "choice";
    gameId: string;
    level: number;
    prompt: string;
    speak: string;
    display?: Visual;
    choices: Choice[];
    answerId: string;
    hint: string;
    noCap?: boolean;        // grid games: every cell is a choice, never trimmed
    cols?: number;          // grid games: columns for the choice grid
  }

  export interface MemoryRound {
    engine: "memory";
    gameId: string;
    level: number;
    prompt: string;
    speak: string;
    cards: { uid: string; key: string; emoji: string; text?: string }[];
    pairs: number;
  }

  export interface SequenceRound {
    engine: "sequence";
    gameId: string;
    level: number;
    prompt: string;
    speak: string;
    shuffled: Step[];
    order: string[];
  }

  export type Round = ChoiceRound | MemoryRound | SequenceRound;

  /** Number of answer choices per level. Level 1 is always just two big choices. */
  export function choiceCount(level: number): number {
    return [2, 3, 4][clampLevel(level) - 1];
  }

  export function clampLevel(level: number, max = 3): number {
    return Math.max(1, Math.min(max, Math.round(level) || 1));
  }

  const SHAPE_COLOURS = ["#E53935", "#1E73D8", "#2EA84A", "#FB8C1E", "#8E44AD"];

  function buildChoice<T>(
    rng: Rng, gameId: string, level: number, pool: readonly T[], idOf: (t: T) => string,
    makeVisual: (t: T) => Visual, labelOf: (t: T) => string,
    prompt: (t: T) => string, speak: (t: T) => string, hint: (t: T) => string,
    display?: (t: T) => Visual
  ): ChoiceRound {
    const picks = sample(rng, pool, choiceCount(level));
    const answer = pick(rng, picks);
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

  function numberChoices(rng: Rng, answer: number, count: number, min: number, max: number): number[] {
    const set: number[] = [answer];
    let guard = 0;
    while (set.length < count && guard++ < 100) {
      const n = randInt(rng, min, max);
      if (set.indexOf(n) === -1) set.push(n);
    }
    return shuffle(rng, set);
  }

  type Gen = (level: number, rng: Rng) => Round;

  function countingGen(gameId: string, emojis: string[], names: string[]): Gen {
    return (level, rng) => {
      const max = [3, 5, 10, 15, 20][level - 1];
      const n = randInt(rng, level > 3 ? 6 : 1, max);
      const idx = Math.floor(rng() * emojis.length);
      const nums = numberChoices(rng, n, choiceCount(level), 1, max);
      return {
        engine: "choice", gameId, level,
        prompt: `How many ${names[idx]}?`,
        speak: `Let's count. How many ${names[idx]} can you see?`,
        display: { kind: "group", emoji: emojis[idx], count: n },
        choices: nums.map(x => ({ id: String(x), visual: { kind: "number", value: x } as Visual, label: String(x) })),
        answerId: String(n),
        hint: `Touch each one and count with me.`
      };
    };
  }

  export const GENERATORS: Record<string, Gen> = {
    "animal-sounds": (level, rng) =>
      buildChoice(rng, "animal-sounds", level, ANIMALS, a => a.id,
        a => ({ kind: "emoji", value: a.emoji }), a => a.word,
        a => `Who says “${a.sound}”?`,
        a => `${a.sound}! Who says ${a.sound}?`,
        a => `It's the ${a.word}. The ${a.word} says ${a.sound}.`,
        a => ({ kind: "sound", value: a.sound })),

    "picture-word": (level, rng) => {
      const bank = WORDS[level - 1];
      return buildChoice(rng, "picture-word", level, bank, w => w.id,
        w => ({ kind: "emoji", value: w.emoji }), w => w.word,
        w => `Find: ${w.word}`,
        w => (level === 3 ? `Can you read this word? Find the picture.` : `Find the ${w.word}.`),
        w => `This word says ${w.word}.`,
        w => ({ kind: "text", value: w.word }));
    },

    "number-find": (level, rng) => {
      const max = [5, 10, 20, 50, 100][level - 1];
      const n = randInt(rng, 1, max);
      const nums = numberChoices(rng, n, choiceCount(level), 1, max);
      return {
        engine: "choice", gameId: "number-find", level,
        prompt: `Find number ${n}`,
        speak: `Can you find the number ${n}?`,
        choices: nums.map(x => ({ id: String(x), visual: { kind: "number", value: x } as Visual, label: String(x) })),
        answerId: String(n),
        hint: `${n}. Look for the number ${n}.`
      };
    },

    "count-animals": countingGen("count-animals", SMALL_ANIMALS, SMALL_ANIMAL_NAMES),
    "count-fruit": countingGen("count-fruit", FRUIT, FRUIT_NAMES),

    "shape-find": (level, rng) => {
      const pool = SHAPES.slice(0, [4, 6, 8][level - 1]);
      return buildChoice(rng, "shape-find", level, pool, s => s,
        s => ({ kind: "shape", value: s, colour: pick(rng, SHAPE_COLOURS) }), s => s,
        s => `Find the ${s}`, s => `Can you find the ${s}?`, s => `Look for the ${s}.`);
    },

    "colour-find": (level, rng) => {
      const pool = COLOURS.slice(0, [4, 7, 10][level - 1]);
      return buildChoice(rng, "colour-find", level, pool, c => c.id,
        c => ({ kind: "colour", value: c.hex, name: c.name }), c => c.name,
        c => `Find ${c.name}`, c => `Can you find ${c.name}?`, c => `This one is ${c.name}.`);
    },

    "pattern-next": (level, rng) => {
      const unitLen = level === 3 ? 3 : 2;
      const showUnits = level === 1 ? 3 : 2;
      const palette = sample(rng, ["🔴", "🔵", "🟡", "🟢", "🟣", "🍎", "🌟", "🐟"], Math.max(unitLen, choiceCount(level)));
      const unit = palette.slice(0, unitLen);
      const seq: string[] = [];
      for (let i = 0; i < unitLen * showUnits; i++) seq.push(unit[i % unitLen]);
      const answer = unit[seq.length % unitLen];
      const opts = shuffle(rng, palette.slice(0, choiceCount(level)).indexOf(answer) >= 0
        ? palette.slice(0, choiceCount(level))
        : [answer].concat(palette.slice(0, choiceCount(level) - 1)));
      return {
        engine: "choice", gameId: "pattern-next", level,
        prompt: "What comes next?",
        speak: "Look at the pattern. What comes next?",
        display: { kind: "pattern", items: seq.map(e => ({ kind: "emoji", value: e } as Visual)) },
        choices: opts.map(e => ({ id: e, visual: { kind: "emoji", value: e } as Visual, label: e })),
        answerId: answer,
        hint: "Say the pattern out loud with me, then see what comes next."
      };
    },

    "add-objects": (level, rng) => {
      const maxTotal = [3, 5, 10, 12, 15][level - 1];
      const a = randInt(rng, 1, maxTotal - 1);
      const b = randInt(rng, 1, maxTotal - a);
      const total = a + b;
      const emoji = pick(rng, FRUIT);
      const nums = numberChoices(rng, total, choiceCount(level), 1, Math.max(maxTotal, 3));
      return {
        engine: "choice", gameId: "add-objects", level,
        prompt: `${a} and ${b} makes…`,
        speak: `${a} and ${b} more. How many altogether?`,
        display: { kind: "sum", emoji, a, b },
        choices: nums.map(x => ({ id: String(x), visual: { kind: "number", value: x } as Visual, label: String(x) })),
        answerId: String(total),
        hint: `Count all of them together.`
      };
    },

    "letter-find": (level, rng) => {
      const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
      const pool = level === 1 ? letters.slice(0, 10) : letters;
      const lower = level === 3;
      return buildChoice(rng, "letter-find", level, pool, l => l,
        l => ({ kind: "text", value: lower ? l.toLowerCase() : l }), l => l,
        l => lower ? `Find small ${l.toLowerCase()} (like ${l})` : `Find the letter ${l}`,
        l => `Can you find the letter ${l}?`, l => `Look for ${l}.`,
        lower ? (l => ({ kind: "text", value: l } as Visual)) : undefined);
    },

    "emotion-find": (level, rng) => {
      const pool = EMOTIONS.slice(0, [3, 4, 6][level - 1]);
      return buildChoice(rng, "emotion-find", level, pool, e => e,
        e => ({ kind: "face", value: e }), e => e,
        e => `Who feels ${e}?`, e => `Who feels ${e}?`, e => `Look at the eyes and the mouth.`);
    },

    "memory-pictures": (level, rng) => {
      const pairs = [2, 3, 5, 6, 8][level - 1];
      const pics = sample(rng, MEMORY_PICTURES, pairs);
      const cards: { uid: string; key: string; emoji: string }[] = [];
      pics.forEach((p, i) => {
        cards.push({ uid: `c${i}a`, key: `k${i}`, emoji: p });
        cards.push({ uid: `c${i}b`, key: `k${i}`, emoji: p });
      });
      return {
        engine: "memory", gameId: "memory-pictures", level,
        prompt: "Find the pairs",
        speak: "Turn over two cards. Can you find the ones that match?",
        cards: shuffle(rng, cards),
        pairs
      };
    },

    handwashing: (level, rng) => sequenceRound("handwashing", "handwashing", level, rng, "How do we wash our hands?"),
    "morning-routine": (level, rng) => sequenceRound("morning-routine", "morning", level, rng, "What do we do in the morning?")
  };

  function sequenceRound(gameId: string, routine: string, level: number, rng: Rng, q: string): SequenceRound {
    const ids = ROUTINE_LEVEL_STEPS[routine][level - 1];
    const all = ROUTINES[routine];
    const steps = ids.map(id => all.filter(s => s.id === id)[0]);
    let shuffled = shuffle(rng, steps);
    // never present the steps already in order
    if (shuffled.map(s => s.id).join() === ids.join()) shuffled = shuffled.slice(1).concat(shuffled[0]);
    return {
      engine: "sequence", gameId, level,
      prompt: q,
      speak: `${q} Tap the pictures in order. What comes first?`,
      shuffled,
      order: ids.slice()
    };
  }

  export function makeRound(gameId: string, level: number, seed: number): Round {
    const gen = GENERATORS[gameId];
    if (!gen) throw new Error("Unknown game: " + gameId);
    return gen(clampLevel(level, maxLevel(gameId)), makeRng(seed));
  }

  /** Checks a choice answer. Pure, so the UI and tests share one rule. */
  export function isCorrect(round: ChoiceRound, choiceId: string): boolean {
    return round.answerId === choiceId;
  }

  /** Sequence engine: is `tapped` (so far) a correct prefix of the order? */
  export function sequenceProgress(round: SequenceRound, tapped: string[]): "ok" | "wrong" | "done" {
    for (let i = 0; i < tapped.length; i++) if (tapped[i] !== round.order[i]) return "wrong";
    return tapped.length === round.order.length ? "done" : "ok";
  }

  export const ROUNDS_PER_SESSION = 5;
}
