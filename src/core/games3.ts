/*
* Third wave of games (catalogue #59–#74). Each has five levels: level 1 is two big,
* very different choices; every level after that changes one thing at a time.
* All original content, all draft until specialists have reviewed it.
*/
namespace LS {
  type G3 = (level: number, rng: Rng) => Round;
  type Ask = { prompt: string; hint: string; speak?: string; display?: Visual; visual?: (x: P3) => Visual };
  interface P3 { id: string; emoji: string; label: string; say?: string; }
  const p3 = (id: string, emoji: string, label?: string): P3 => ({ id, emoji, label: label || id });
  const pic3 = (x: P3): Visual => ({ kind: "pic", emoji: x.emoji, label: x.label });
  const txt3 = (x: P3): Visual => ({ kind: "text", value: x.label });
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const upTo = <T>(tiers: T[][], level: number): T[] => tiers[level - 1].concat(level > 1 ? tiers[level - 2] : []);
  function ask(gameId: string, level: number, rng: Rng, answer: P3, distractors: P3[], o: Ask): ChoiceRound {
    const others = sample(rng, distractors.filter(d => d.id !== answer.id), choiceCount(level) - 1);
    const vis = o.visual || pic3;
    return {
      engine: "choice", gameId, level, prompt: o.prompt, speak: o.speak || o.prompt, display: o.display,
      choices: shuffle(rng, [answer].concat(others)).map(x => ({ id: x.id, visual: vis(x), label: x.say || x.label })),
      answerId: answer.id, hint: o.hint
    };
  }
  const num3 = (n: number): P3 => ({ id: String(n), emoji: "", label: String(n) });
  const numVis = (x: P3): Visual => ({ kind: "number", value: +x.id });
  const flat = <T>(lists: T[][]): T[] => ([] as T[]).concat(...lists);
  function near(answer: number, min: number, max: number): P3[] {
    const out: P3[] = [];
    for (let d = 1; out.length < 5 && d < 30; d++) [answer + d, answer - d].forEach(n => { if (n >= min && n <= max) out.push(num3(n)); });
    return out;
  }

  const FAMILIES: [string, string, string][][] = [
    [["puppy", "dog", "🐕"], ["kitten", "cat", "🐈"], ["chick", "hen", "🐔"]],
    [["duckling", "duck", "🦆"], ["lamb", "sheep", "🐑"], ["piglet", "pig", "🐖"]],
    [["calf", "cow", "🐄"], ["foal", "horse", "🐎"], ["bunny", "rabbit", "🐇"]],
    [["tadpole", "frog", "🐸"], ["lion cub", "lion", "🦁"], ["caterpillar", "butterfly", "🦋"]],
    [["joey", "kangaroo", "🦘"], ["cygnet", "swan", "🦢"], ["owlet", "owl", "🦉"], ["kid", "goat", "🐐"]]
  ];
  const FOODS = [p3("carrot", "🥕"), p3("banana", "🍌"), p3("bone", "🦴"), p3("fish", "🐟"), p3("grass", "🌿"), p3("bamboo", "🎋"), p3("nuts", "🥜"), p3("honey", "🍯"), p3("cheese", "🧀"), p3("meat", "🥩"), p3("mealies", "🌽")];
  // eats = the answer; also = foods it might eat too, so they are never offered as a wrong choice
  const EATERS: [string, string, string, string[]][][] = [
    [["rabbit", "🐇", "carrot", ["grass"]], ["monkey", "🐒", "banana", ["nuts", "mealies", "carrot"]], ["dog", "🐕", "bone", ["meat", "carrot", "cheese", "fish"]]],
    [["cat", "🐈", "fish", ["meat", "cheese"]], ["cow", "🐄", "grass", ["mealies", "carrot", "bamboo"]], ["mouse", "🐁", "cheese", ["nuts", "mealies", "carrot", "banana", "meat"]]],
    [["squirrel", "🐿️", "nuts", ["mealies", "carrot", "banana"]], ["bear", "🐻", "honey", ["fish", "nuts", "meat", "grass", "mealies"]], ["chicken", "🐔", "mealies", ["grass", "nuts", "banana", "carrot", "cheese"]]],
    [["panda", "🐼", "bamboo", ["grass", "carrot"]], ["lion", "🦁", "meat", ["bone", "fish"]], ["sheep", "🐑", "grass", ["mealies", "carrot", "bamboo"]]],
    [["penguin", "🐧", "fish", ["meat"]], ["crocodile", "🐊", "meat", ["fish", "bone"]], ["zebra", "🦓", "grass", ["bamboo", "carrot", "mealies"]]]
  ];
  const CLUES: [string, string, string][][] = [
    [["elephant", "🐘", "I am very big. I have a long trunk."], ["rabbit", "🐇", "I have long ears. I love to hop."], ["fish", "🐟", "I live in water. I have fins and a tail."]],
    [["giraffe", "🦒", "I have a very long neck."], ["monkey", "🐒", "I climb trees. I love bananas."], ["snake", "🐍", "I am long and thin. I have no legs."]],
    [["penguin", "🐧", "I am a bird, but I cannot fly. I like the cold."], ["tortoise", "🐢", "I walk slowly. My house is on my back."], ["zebra", "🦓", "I look like a horse with black and white stripes."]],
    [["bee", "🐝", "I am very small. I make honey."], ["spider", "🕷️", "I have eight legs. I spin a web."], ["camel", "🐫", "I live in the desert. I have humps on my back."]],
    [["butterfly", "🦋", "First I was a caterpillar. Now I have pretty wings."], ["octopus", "🐙", "I live in the sea. I have eight arms."], ["hedgehog", "🦔", "I am covered in spikes. I roll into a ball."], ["bat", "🦇", "I fly at night. I sleep upside down."]]
  ];
  const RHYMES: P3[][] = [
    [p3("cat", "🐈"), p3("hat", "🎩"), p3("bat", "🦇")], [p3("bee", "🐝"), p3("tree", "🌳"), p3("key", "🔑")], [p3("car", "🚗"), p3("star", "⭐")],
    [p3("dog", "🐕"), p3("frog", "🐸")], [p3("moon", "🌙"), p3("spoon", "🥄")], [p3("cake", "🎂"), p3("snake", "🐍")],
    [p3("house", "🏠"), p3("mouse", "🐁")], [p3("boat", "⛵"), p3("goat", "🐐")], [p3("king", "🤴"), p3("ring", "💍")],
    [p3("clock", "⏰"), p3("sock", "🧦")], [p3("bear", "🐻"), p3("pear", "🍐"), p3("chair", "🪑")], [p3("fox", "🦊"), p3("box", "📦")], [p3("train", "🚆"), p3("rain", "🌧️")]
  ];
  const SPELL_WORDS: [string, string][] = [["cat", "🐈"], ["dog", "🐕"], ["sun", "☀️"], ["bus", "🚌"], ["pig", "🐖"], ["bed", "🛏️"], ["hat", "🎩"], ["fox", "🦊"]];
  const LONG_WORDS: [string, string][] = [["fish", "🐟"], ["frog", "🐸"], ["cake", "🎂"], ["milk", "🥛"], ["star", "⭐"], ["moon", "🌙"], ["bread", "🍞"], ["apple", "🍎"], ["house", "🏠"], ["train", "🚆"]];
  const OPP: P3[][][] = [
    [[p3("hot", "🔥"), p3("cold", "🧊")], [p3("day", "☀️"), p3("night", "🌙")], [p3("happy", "😊"), p3("sad", "😢")]],
    [[p3("up", "⬆️"), p3("down", "⬇️")], [p3("big", "🐘"), p3("small", "🐜")], [p3("stop", "🛑"), p3("go", "🟢")]],
    [[p3("fast", "🐇"), p3("slow", "🐌")], [p3("loud", "📢"), p3("quiet", "🤫")], [p3("awake", "👀"), p3("asleep", "😴")]],
    [[p3("wet", "💧"), p3("dry", "🏜️")], [p3("young", "👶"), p3("old", "👵")], [p3("left", "⬅️"), p3("right", "➡️")]],
    [[p3("full", "🔋"), p3("empty", "🪫")], [p3("push", "🫸"), p3("pull", "🪢")], [p3("summer", "🏖️"), p3("winter", "⛄")], [p3("yes", "👍"), p3("no", "👎")]]
  ];
  const MOVES = [p3("clap", "👏", "Clap"), p3("jump", "🤸", "Jump"), p3("wave", "👋", "Wave"), p3("stamp", "🦶", "Stamp"), p3("reach", "🙆", "Reach up"), p3("hug", "🤗", "Hug yourself"), p3("sleep", "😴", "Pretend to sleep")];
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const HEX: Record<string, string> = { red: "#E53935", blue: "#1E73D8", yellow: "#FFD12E", green: "#2EA84A", orange: "#FB8C1E", purple: "#8E44AD", pink: "#F48FB1", brown: "#8D5A3B", grey: "#9E9E9E", black: "#222222", white: "#FFFFFF" };
  const DOT: Record<string, string> = { red: "🔴", blue: "🔵", yellow: "🟡", green: "🟢", black: "⚫", white: "⚪", orange: "🟠", purple: "🟣" };
  const MIXES = [["red", "yellow", "orange"], ["blue", "yellow", "green"], ["red", "blue", "purple"], ["red", "white", "pink"], ["black", "white", "grey"], ["red", "green", "brown"]];
  const FEEL = [p3("happy", "😊"), p3("sad", "😢"), p3("angry", "😠"), p3("scared", "😨"), p3("surprised", "😲"), p3("tired", "😴")];
  // [what happened, answer, feelings that would also be fair, scene, why]
  const WHY: [string, string, string[], string][][] = [
    [["Thandi gets a big birthday cake.", "happy", ["surprised"], "🎂"], ["Sipho's balloon popped and it is gone.", "sad", ["angry", "scared", "surprised"], "🎈"], ["Anna played all day. Now it is bedtime.", "tired", ["happy"], "🛏️"]],
    [["Lebo is playing with a best friend.", "happy", [], "🧒"], ["Ben's ice cream fell on the ground.", "sad", ["angry", "surprised"], "🍦"], ["Zanele hears very loud thunder.", "scared", ["surprised", "sad"], "⛈️"]],
    [["Someone broke Sipho's toy on purpose.", "angry", ["sad", "surprised"], "🧸"], ["Anna opens a box and a clown jumps out!", "surprised", ["scared", "happy"], "🎁"], ["Ben went for a very long walk.", "tired", ["happy"], "🥾"]],
    [["Thandi's friend has moved far away.", "sad", ["angry", "scared", "surprised"], "🚚"], ["A big dog barks loudly at Lebo.", "scared", ["surprised", "angry", "sad"], "🐕"], ["Someone pushed in front of Zanele in the line.", "angry", ["sad", "surprised"], "🧍"]],
    [["Ben worked hard and finished his puzzle.", "happy", ["tired", "surprised"], "🧩"], ["Anna cannot find her mom in the shop.", "scared", ["sad"], "🛒"], ["Lebo thought it was an ordinary day, then everyone shouted happy birthday!", "surprised", ["happy", "scared"], "🎉"], ["Sipho did not sleep well last night.", "tired", ["sad", "angry"], "🌙"]]
  ];
  const NEEDS: [string, string, string][][] = [
    [["It is raining.", "umbrella", "☂️"], ["Your teeth need cleaning.", "toothbrush", "🪥"], ["You want to eat soup.", "spoon", "🥄"]],
    [["Your hands are dirty.", "soap", "🧼"], ["It is very cold outside.", "jacket", "🧥"], ["The door is locked.", "key", "🔑"]],
    [["The room is dark.", "torch", "🔦"], ["You want to cut paper.", "scissors", "✂️"], ["You have a small cut on your finger.", "plaster", "🩹"]],
    [["You want to draw a picture.", "crayon", "🖍️"], ["The floor is dusty.", "broom", "🧹"], ["You want to pay at the shop.", "money", "💵"]],
    [["You are riding a bicycle.", "helmet", "⛑️"], ["You want to know the time.", "clock", "⏰"], ["You want to send a letter.", "envelope", "✉️"], ["You need to hit a nail.", "hammer", "🔨"]]
  ];
  const ODD_NEAR: [string, P3[], P3[]][] = [
    ["fruit", [p3("apple", "🍎"), p3("banana", "🍌"), p3("grapes", "🍇"), p3("pear", "🍐"), p3("orange", "🍊")], [p3("carrot", "🥕"), p3("broccoli", "🥦")]],
    ["things that live in the sea", [p3("fish", "🐟"), p3("octopus", "🐙"), p3("whale", "🐋"), p3("shark", "🦈"), p3("dolphin", "🐬")], [p3("cow", "🐄"), p3("giraffe", "🦒")]],
    ["things with wheels", [p3("car", "🚗"), p3("bus", "🚌"), p3("bicycle", "🚲"), p3("tractor", "🚜"), p3("truck", "🚚")], [p3("boat", "⛵"), p3("rocket", "🚀")]],
    ["things that play music", [p3("drum", "🥁"), p3("guitar", "🎸"), p3("trumpet", "🎺"), p3("violin", "🎻"), p3("piano", "🎹")], [p3("hammer", "🔨"), p3("spoon", "🥄")]],
    ["things you can wear", [p3("shirt", "👕"), p3("socks", "🧦"), p3("dress", "👗"), p3("shoe", "👟"), p3("jacket", "🧥")], [p3("pillow", "🛏️", "bed"), p3("cup", "☕")]]
  ];
  const MEM_WORDS: [string, string][] = [["cat", "🐈"], ["dog", "🐕"], ["sun", "☀️"], ["bus", "🚌"], ["cup", "☕"], ["hat", "🎩"], ["fish", "🐟"], ["star", "⭐"], ["cake", "🎂"], ["tree", "🌳"]];

  const WAVE3: Record<string, G3> = {
    "which-more": (level, rng) => {
      const more = level < 3 || rng() < 0.5;
      if (level >= 4) {
        const ns = sample(rng, Array.from({ length: level === 4 ? 10 : 50 }, (_v, i) => num3(i + 1)), level === 4 ? 3 : 4);
        const vals = ns.map(x => +x.id), ans = num3(more ? Math.max.apply(null, vals) : Math.min.apply(null, vals));
        const q = more ? "Which number is the biggest?" : "Which number is the smallest?";
        return { engine: "choice", gameId: "which-more", level, prompt: q, speak: q, choices: ns.map(x => ({ id: x.id, visual: numVis(x), label: x.label })), answerId: ans.id, hint: `${ans.id} is the ${more ? "biggest" : "smallest"}.` };
      }
      const counts = level === 1 ? [randInt(rng, 1, 2), randInt(rng, 5, 6)] : level === 2 ? (n => [n, n + 2])(randInt(rng, 1, 4)) : sample(rng, [1, 2, 3, 4, 5, 6], 3);
      const i = Math.floor(rng() * FRUIT.length);
      const ans = more ? Math.max.apply(null, counts) : Math.min.apply(null, counts);
      const q = `Which has ${counts.length > 2 ? (more ? "the most" : "the fewest") : "more"} ${FRUIT_NAMES[i]}?`;
      return {
        engine: "choice", gameId: "which-more", level, prompt: q, speak: q,
        choices: shuffle(rng, counts).map(n => ({ id: String(n), visual: { kind: "group", emoji: FRUIT[i], count: n }, label: String(n) })),
        answerId: String(ans), hint: `Count each group. This one has ${ans}.`
      };
    },
    "number-neighbours": (level, rng) => {
      const max = [4, 6, 10, 10, 20][level - 1];
      if (level === 5) {
        const n = randInt(rng, 2, max - 1);
        return ask("number-neighbours", level, rng, num3(n), near(n, 1, max).filter(x => +x.id !== n - 1 && +x.id !== n + 1), { visual: numVis, prompt: `${n - 1}, ?, ${n + 1}`, speak: `Which number goes between ${n - 1} and ${n + 1}?`, hint: `Count with me. ${n - 1}, ${n}, ${n + 1}.` });
      }
      const before = level === 4;
      const n = before ? randInt(rng, 2, max) : randInt(rng, 1, max - 1);
      const a = before ? n - 1 : n + 1;
      return ask("number-neighbours", level, rng, num3(a), near(a, 1, max).filter(x => +x.id !== n), {
        visual: numVis, display: { kind: "text", value: String(n) },
        prompt: before ? `What comes before ${n}?` : `What comes after ${n}?`,
        hint: before ? `Count with me. ${a}, ${n}.` : `Count with me. ${n}, ${a}.`
      });
    },
    "colour-shape": (level, rng) => {
      const cs = sample(rng, ["red", "blue", "yellow", "green"], 4), ss = sample(rng, level < 3 ? ["circle", "square", "star", "heart"] : SHAPES.slice(0, 6), 4);
      let combos;
      if (level <= 2) combos = cs.slice(0, level + 1).map(c => [c, ss[0]]);
      else if (level === 3) combos = ss.map(s => [cs[0], s]);
      else combos = [[cs[0], ss[0]], [cs[1], ss[0]], [cs[0], ss[1]], [cs[1], ss[1]]];
      const [c, s] = combos[0];
      const q = level === 5 ? `Find the ${s} that is not ${combos[1][0]}` : `Find the ${c} ${s}`;
      return {
        engine: "choice", gameId: "colour-shape", level, prompt: q, speak: q + ".",
        choices: shuffle(rng, combos).map(x => ({ id: x.join("-"), visual: { kind: "shape", value: x[1], colour: HEX[x[0]] }, label: x.join(" ") })),
        answerId: `${c}-${s}`, hint: `Look for the ${c} ${s}.`
      };
    },
    "animal-families": (level, rng) => {
      const all = flat(FAMILIES).map(f => p3(f[1], f[2]));
      const f = pick(rng, upTo(FAMILIES, level));
      const an = /^[aeiou]/.test(f[0]) ? "an" : "a";
      return ask("animal-families", level, rng, p3(f[1], f[2]), level < 3 ? all.slice(0, 6) : all, { prompt: `${cap(an)} ${f[0]} grows up to be a…`, speak: `${cap(an)} ${f[0]} is a baby. What does it grow up to be?`, hint: `${cap(an)} ${f[0]} grows up to be ${/^[aeiou]/.test(f[1]) ? "an" : "a"} ${f[1]}.` });
    },
    "feed-animals": (level, rng) => {
      const e = pick(rng, upTo(EATERS, level));
      const ans = FOODS.filter(x => x.id === e[2])[0];
      return ask("feed-animals", level, rng, ans, FOODS.filter(x => e[3].indexOf(x.id) < 0), { display: { kind: "emoji", value: e[1] }, prompt: `What does the ${e[0]} eat?`, speak: `The ${e[0]} is hungry. What does the ${e[0]} eat?`, hint: `The ${e[0]} eats ${/^(carrot|banana|bone)$/.test(ans.id) ? ans.id + "s" : ans.label}.` });
    },
    "who-am-i": (level, rng) => {
      const all = flat(CLUES).map(c => p3(c[0], c[1]));
      const c = pick(rng, upTo(CLUES, level));
      return ask("who-am-i", level, rng, p3(c[0], c[1]), all, { prompt: c[2], speak: `${c[2]} Who am I?`, hint: `It's the ${c[0]}.` });
    },
    "odd-one-out": (level, rng) => {
      let same, odd, hint;
      if (level <= 2) {
        const two = sample(rng, MEM_WORDS, 2);
        same = Array.from({ length: level + 1 }, () => p3(two[0][0], two[0][1]));
        odd = p3(two[1][0], two[1][1]);
        hint = `The ${odd.label} is different.`;
      } else if (level === 3) {
        const cats = sample(rng, ["food", "animals", "clothes", "toys"], 2);
        same = sample(rng, CATEGORY_ITEMS[cats[0]], 3);
        odd = pick(rng, CATEGORY_ITEMS[cats[1]]);
        hint = `The others are all ${cats[0]}. The ${odd.label} is different.`;
      } else {
        const g = pick(rng, ODD_NEAR);
        same = sample(rng, g[1], level === 4 ? 3 : 5);
        odd = pick(rng, g[2]);
        hint = `The others are all ${g[0]}. The ${odd.label} is different.`;
      }
      const items = shuffle(rng, same.map(x => ({ x, odd: false })).concat([{ x: odd, odd: true }]));
      return {
        engine: "choice", gameId: "odd-one-out", level, prompt: "Which one is different?", speak: level <= 2 ? "One of these is different. Can you find it?" : "These go together, but one does not belong. Which one?",
        choices: items.map((it, i) => ({ id: "c" + i, visual: { kind: level <= 2 ? "emoji" : "pic", value: it.x.emoji, emoji: it.x.emoji, label: it.x.label }, label: it.x.label })),
        answerId: "c" + items.map(it => it.odd).indexOf(true), hint, noCap: true, cols: items.length === 4 ? 2 : 3
      };
    },
    "rhyme-time": (level, rng) => {
      const fam = pick(rng, level === 1 ? RHYMES.slice(0, 6) : RHYMES);
      const two = sample(rng, fam, 2);
      let others = flat(RHYMES.filter(f => f !== fam).map(f => [pick(rng, f)]));
      if (level >= 4) { // trickier: words that start with the same letter come first
        const alike = flat(RHYMES.filter(f => f !== fam)).filter(x => x.id.charAt(0) === two[0].id.charAt(0)).slice(0, 2);
        others = alike.concat(others.filter(x => alike.every(y => y.id !== x.id && RHYMES.every(f => f.indexOf(x) < 0 || f.indexOf(y) < 0)))).slice(0, 3);
      }
      return ask("rhyme-time", level, rng, two[1], others, { display: pic3(two[0]), visual: level === 5 ? txt3 : pic3, prompt: `What rhymes with ${two[0].id}?`, speak: `Which word sounds like ${two[0].id}?`, hint: `${cap(two[0].id)}, ${two[1].id}. They sound the same at the end.` });
    },
    "missing-letter": (level, rng) => {
      const w = pick(rng, level === 5 ? LONG_WORDS : SPELL_WORDS);
      const at = level <= 2 ? 0 : level === 3 ? 2 : level === 4 ? 1 : randInt(rng, 0, w[0].length - 1);
      const l = w[0].charAt(at);
      const pool = (level === 4 ? "aeiou" : level === 1 ? "bcdfhmpst" : "abcdefghiklmnoprstuvw").split("").filter(x => x !== l).map(x => ({ id: x, emoji: "", label: x, say: x.toUpperCase() }));
      return ask("missing-letter", level, rng, { id: l, emoji: "", label: l, say: l.toUpperCase() }, pool, {
        visual: txt3, display: { kind: "pic", emoji: w[1], label: w[0].slice(0, at) + "_" + w[0].slice(at + 1) },
        prompt: "Which letter is missing?", speak: `This word is ${w[0]}. Which letter is missing?`, hint: `${cap(w[0])} is spelled ${w[0].toUpperCase().split("").join(", ")}.`
      });
    },
    "word-memory": (level, rng) => {
      const pairs = [2, 3, 4, 5, 6][level - 1];
      const cards: MemoryRound["cards"] = [];
      sample(rng, MEM_WORDS, pairs).forEach(w => {
        cards.push({ uid: w[0] + "-w", key: w[0], emoji: `<span style="font-size:1.25rem;font-weight:900">${w[0]}</span>`, text: w[0] });
        cards.push({ uid: w[0] + "-p", key: w[0], emoji: w[1], text: w[0] });
      });
      return { engine: "memory", gameId: "word-memory", level, prompt: "Match the word and picture", speak: "Turn over two cards. Match each word to its picture.", cards: shuffle(rng, cards), pairs };
    },
    "opposite-words": (level, rng) => {
      const pair = shuffle(rng, pick(rng, upTo(OPP, level)));
      const pool = flat(OPP.slice(0, Math.max(2, level)).filter(Boolean)).filter(x => x[0] !== pair[0] && x[1] !== pair[0]).map(x => pick(rng, x));
      return ask("opposite-words", level, rng, pair[1], pool, { display: pic3(pair[0]), prompt: `What is the opposite of ${pair[0].id}?`, hint: `The opposite of ${pair[0].id} is ${pair[1].id}.` });
    },
    "pip-says": (level, rng) => {
      const steps = sample(rng, MOVES, level + 1);
      let shown = shuffle(rng, steps);
      if (shown.every((s, i) => s === steps[i])) shown = shown.slice(1).concat(shown[0]); // never shown already in order
      const said = steps.map((s, i) => (i ? "then " : "first ") + s.label.toLowerCase()).join(", ");
      return {
        engine: "sequence", gameId: "pip-says", level, prompt: level <= 2 ? steps.map((s, i) => (i ? s.label.toLowerCase() : s.label)).join(", then ") : "Listen, then tap them in order",
        speak: `Pip says: ${said}. Now you! Tap them in order.`,
        shuffled: shown.map(s => ({ id: s.id, label: s.label, emoji: s.emoji })), order: steps.map(s => s.id), quietChoices: true
      };
    },
    "days-week": (level, rng) => {
      const day = (i: number) => { const d = DAYS[(i + 7) % 7]; return p3(d, "", d); };
      const i = level === 1 ? randInt(rng, 0, 3) : randInt(rng, 0, 6);
      const move = level <= 3 ? 1 : level === 4 ? -1 : pick(rng, [2, -2]);
      const ans = day(i + move), from = DAYS[i];
      const q = move === 1 ? `What day comes after ${from}?` : move === -1 ? `What day comes before ${from}?` : move === 2 ? `What day is two days after ${from}?` : `What day is two days before ${from}?`;
      const run = move > 0 ? Array.from({ length: move + 1 }, (_v, k) => DAYS[(i + k) % 7]) : Array.from({ length: 1 - move }, (_v, k) => DAYS[(i + move + k + 7) % 7]);
      return ask("days-week", level, rng, ans, DAYS.map((_d, k) => day(k)).filter(x => x.id !== from), { visual: txt3, prompt: q, hint: `Say it with me. ${run.join(", ")}.` });
    },
    "colour-mixing": (level, rng) => {
      const m = pick(rng, MIXES.slice(0, [2, 3, 4, 6, 3][level - 1]));
      const [a, b] = shuffle(rng, m.slice(0, 2));
      const c = (x: string) => p3(x, "", x);
      const vis = (x: P3): Visual => ({ kind: "colour", value: HEX[x.id], name: x.id });
      const dot = (x: string): Visual => ({ kind: "emoji", value: DOT[x] });
      if (level === 5) return ask("colour-mixing", level, rng, c(b), Object.keys(HEX).filter(x => x !== a && x !== m[2]).map(c), { visual: vis, prompt: `${cap(a)} and what make ${m[2]}?`, display: { kind: "pattern", items: [dot(a), { kind: "emoji", value: "➕" }] }, hint: `${cap(a)} and ${b} make ${m[2]}.` });
      return ask("colour-mixing", level, rng, c(m[2]), Object.keys(HEX).filter(x => level >= 3 || (x !== a && x !== b)).map(c), { visual: vis, prompt: `${cap(a)} and ${b} make…`, speak: `Mix ${a} and ${b}. What colour do you get?`, display: { kind: "pattern", items: [dot(a), { kind: "emoji", value: "➕" }, dot(b), { kind: "emoji", value: "➡️" }] }, hint: `${cap(a)} and ${b} make ${m[2]}.` });
    },
    "why-feel": (level, rng) => {
      const w = pick(rng, upTo(WHY, level));
      const ans = FEEL.filter(x => x.id === w[1])[0];
      return ask("why-feel", level, rng, ans, FEEL.filter(x => w[2].indexOf(x.id) < 0), { display: { kind: "scene", emoji: w[3] }, prompt: w[0], speak: `${w[0]} How might that feel?`, hint: `Many people would feel ${w[1]}.` });
    },
    "what-need": (level, rng) => {
      const all = flat(NEEDS);
      const n = pick(rng, upTo(NEEDS, level));
      return ask("what-need", level, rng, p3(n[1], n[2]), all.map(x => p3(x[1], x[2])), { prompt: n[0], speak: `${n[0]} What do you need?`, hint: `The ${n[1]} will help.` });
    }
  };
  for (const id of Object.keys(WAVE3)) GENERATORS[id] = WAVE3[id];
}
