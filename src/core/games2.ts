/*
 * Second wave of games (catalogue #3–#55). All original content, all draft —
 * every item needs specialist review before public release.
 */
namespace LS {
  type G = (level: number, rng: Rng) => Round;
  interface P { id: string; emoji: string; label: string; }
  const p = (id: string, emoji: string, label?: string): P => ({ id, emoji, label: label || id });
  const pic = (x: P): Visual => ({ kind: "pic", emoji: x.emoji, label: x.label });
  const em = (x: P): Visual => ({ kind: "emoji", value: x.emoji });

  /** Generic "find the one that…" round over a pool, using choiceCount(level). */
  function choose(gameId: string, level: number, rng: Rng, answer: P, distractors: P[], prompt: string, speak: string, hint: string,
    opts: { display?: Visual; visual?: (x: P) => Visual } = {}): ChoiceRound {
    const others = sample(rng, distractors.filter(d => d.id !== answer.id), choiceCount(level) - 1);
    const all = shuffle(rng, [answer].concat(others));
    const vis = opts.visual || em;
    return {
      engine: "choice", gameId, level, prompt, speak, display: opts.display,
      choices: all.map(x => ({ id: x.id, visual: vis(x), label: x.label })),
      answerId: answer.id, hint
    };
  }

  function seq(gameId: string, level: number, rng: Rng, steps: Step[], q: string, speakSuffix = "Tap them in order."): SequenceRound {
    let shuffled = shuffle(rng, steps);
    if (shuffled.map(s => s.id).join() === steps.map(s => s.id).join()) shuffled = shuffled.slice(1).concat(shuffled[0]);
    return { engine: "sequence", gameId, level, prompt: q, speak: `${q} ${speakSuffix}`, shuffled, order: steps.map(s => s.id) };
  }

  function numbers(rng: Rng, answer: number, count: number, min: number, max: number): number[] {
    const set = [answer];
    let guard = 0;
    while (set.length < count && guard++ < 200) {
      const n = randInt(rng, min, max);
      if (set.indexOf(n) === -1) set.push(n);
    }
    return shuffle(rng, set);
  }
  function numberChoices(ns: number[]): Choice[] {
    return ns.map(x => ({ id: String(x), visual: { kind: "number", value: x } as Visual, label: String(x) }));
  }

  // ---------------- content banks ----------------
  export const CATEGORY_ITEMS: Record<string, P[]> = {
    food: [p("apple", "🍎"), p("bread", "🍞"), p("banana", "🍌"), p("carrot", "🥕"), p("cheese", "🧀"), p("rice", "🍚")],
    animals: [p("dog", "🐕"), p("cat", "🐈"), p("cow", "🐄"), p("fish", "🐟"), p("bird", "🐦"), p("rabbit", "🐇")],
    clothes: [p("shirt", "👕"), p("socks", "🧦"), p("dress", "👗"), p("shoe", "👟"), p("hat", "🧢"), p("jacket", "🧥")],
    transport: [p("car", "🚗"), p("bus", "🚌"), p("bicycle", "🚲"), p("train", "🚆"), p("aeroplane", "✈️"), p("boat", "⛵")],
    toys: [p("ball", "⚽"), p("teddy", "🧸"), p("kite", "🪁"), p("blocks", "🧱"), p("yo-yo", "🪀"), p("puzzle", "🧩")]
  };
  const CATEGORY_NAMES: Record<string, string> = { food: "a food", animals: "an animal", clothes: "something to wear", transport: "something we ride in", toys: "a toy" };
  const BINS: P[] = [p("food", "🧺", "Food basket"), p("clothes", "🚪", "Clothes cupboard"), p("toys", "📦", "Toy box"), p("animals", "🏡", "Animal home"), p("transport", "🅿️", "Parking")];

  const OBJECTS: P[] = [p("cup", "☕"), p("key", "🔑"), p("chair", "🪑"), p("clock", "⏰"), p("phone", "📱"), p("spoon", "🥄"), p("lamp", "💡"), p("bed", "🛏️"), p("door", "🚪"), p("book", "📖"), p("brush", "🪥"), p("bag", "🎒")];

  const PHONICS: P[] = [p("b", "⚽", "ball"), p("c", "🐈", "cat"), p("d", "🐕", "dog"), p("f", "🐟", "fish"), p("h", "🏠", "house"), p("m", "🌙", "moon"),
    p("s", "☀️", "sun"), p("t", "🌳", "tree"), p("p", "🐖", "pig"), p("r", "🌈", "rainbow"), p("e", "🥚", "egg"), p("a", "🍎", "apple")];

  const SIGHT = [["I", "a", "is", "go", "me", "up"], ["the", "and", "see", "you", "can", "my"], ["said", "here", "come", "look", "play", "they"]];

  const SPELL: { word: string; emoji: string }[][] = [
    [{ word: "up", emoji: "⬆️" }, { word: "on", emoji: "💡" }, { word: "at", emoji: "📍" }],
    [{ word: "cat", emoji: "🐈" }, { word: "dog", emoji: "🐕" }, { word: "sun", emoji: "☀️" }, { word: "bus", emoji: "🚌" }, { word: "hat", emoji: "👒" }, { word: "pig", emoji: "🐖" }],
    [{ word: "fish", emoji: "🐟" }, { word: "frog", emoji: "🐸" }, { word: "cake", emoji: "🎂" }, { word: "milk", emoji: "🥛" }, { word: "star", emoji: "⭐" }, { word: "ship", emoji: "🚢" }]
  ];

  const SENTENCES: string[][][] = [
    [["I", "eat"], ["Dog", "runs"], ["Birds", "fly"], ["I", "jump"]],
    [["I", "want", "juice"], ["Mom", "reads", "books"], ["The cat", "is", "sleeping"], ["I", "like", "music"]],
    [["I", "want", "to", "play"], ["Can", "I", "have", "water"], ["My", "friend", "is", "happy"], ["We", "go", "to", "school"]]
  ];
  const WORD_EMOJI: Record<string, string> = {
    I: "🙋", eat: "🍽️", Dog: "🐕", runs: "🏃", Birds: "🐦", fly: "🪽", jump: "🤸", want: "🙏", juice: "🧃", Mom: "👩", reads: "📖", books: "📚",
    "The cat": "🐈", is: "🟰", sleeping: "😴", like: "💛", music: "🎵", to: "➡️", play: "🧸", Can: "❓", have: "🤲", water: "💧", My: "👆",
    friend: "🧒", happy: "😊", We: "👫", go: "🚶", school: "🏫"
  };

  const STORY_SEQS: Step[][] = [
    [{ id: "s1", label: "Plant a seed", emoji: "🫘" }, { id: "s2", label: "It sprouts", emoji: "🌱" }, { id: "s3", label: "A flower grows", emoji: "🌻" }],
    [{ id: "e1", label: "An egg", emoji: "🥚" }, { id: "e2", label: "It hatches", emoji: "🐣" }, { id: "e3", label: "A chick", emoji: "🐥" }, { id: "e4", label: "A hen", emoji: "🐔" }],
    [{ id: "c1", label: "A caterpillar", emoji: "🐛" }, { id: "c2", label: "It eats leaves", emoji: "🍃" }, { id: "c3", label: "It rests", emoji: "💤" }, { id: "c4", label: "A butterfly!", emoji: "🦋" }],
    [{ id: "r1", label: "Clouds come", emoji: "☁️" }, { id: "r2", label: "It rains", emoji: "🌧️" }, { id: "r3", label: "Puddles", emoji: "💦" }, { id: "r4", label: "A rainbow", emoji: "🌈" }]
  ];

  const DRESS: Step[] = [{ id: "pants", label: "Underwear", emoji: "🩲" }, { id: "shirt", label: "T-shirt", emoji: "👕" }, { id: "trousers", label: "Trousers", emoji: "👖" }, { id: "socks", label: "Socks", emoji: "🧦" }, { id: "shoes", label: "Shoes", emoji: "👟" }];
  const DRESS_LEVELS = [["shirt", "socks", "shoes"], ["pants", "trousers", "socks", "shoes"], ["pants", "shirt", "trousers", "socks", "shoes"]];
  const TEETH: Step[] = [{ id: "brush", label: "Get your toothbrush", emoji: "🪥" }, { id: "paste", label: "Add toothpaste", emoji: "🧴" }, { id: "scrub", label: "Brush up and down", emoji: "😁" }, { id: "spit", label: "Spit", emoji: "💦" }, { id: "rinse", label: "Rinse the brush", emoji: "🚰" }];
  const TEETH_LEVELS = [["brush", "paste", "scrub"], ["brush", "paste", "scrub", "spit"], ["brush", "paste", "scrub", "spit", "rinse"]];

  const SOUNDS: (P & { sound: string })[] = [
    { id: "doorbell", emoji: "🔔", label: "bell", sound: "Ding dong" }, { id: "car", emoji: "🚗", label: "car", sound: "Beep beep" },
    { id: "clock", emoji: "⏰", label: "clock", sound: "Tick tock" }, { id: "train", emoji: "🚂", label: "train", sound: "Choo choo" },
    { id: "phone", emoji: "📱", label: "phone", sound: "Ring ring" }, { id: "baby", emoji: "👶", label: "baby", sound: "Waah waah" },
    { id: "sneeze", emoji: "🤧", label: "sneeze", sound: "Achoo" }, { id: "drum", emoji: "🥁", label: "drum", sound: "Boom boom" },
    { id: "rain", emoji: "🌧️", label: "rain", sound: "Pitter patter" }, { id: "siren", emoji: "🚑", label: "ambulance", sound: "Nee naw" }
  ];

  const SHOP: P[] = [p("milk", "🥛"), p("bread", "🍞"), p("eggs", "🥚"), p("apples", "🍎"), p("bananas", "🍌"), p("cheese", "🧀"), p("tomatoes", "🍅"), p("juice", "🧃"), p("carrots", "🥕"), p("rice", "🍚")];
  const BAG_YES: P[] = [p("book", "📕"), p("pencil", "✏️"), p("lunchbox", "🍱"), p("water bottle", "🧴"), p("crayons", "🖍️"), p("jersey", "🧥")];
  const BAG_NO: P[] = [p("pillow", "🛏️"), p("frying pan", "🍳"), p("bath", "🛁"), p("television", "📺"), p("plant", "🪴"), p("chair", "🪑")];

  const SAFETY: (P & { meaning: string })[] = [
    { id: "stop", emoji: "🛑", label: "stop sign", meaning: "means stop" },
    { id: "red", emoji: "🔴", label: "red light", meaning: "means wait" },
    { id: "green", emoji: "🟢", label: "green light", meaning: "means go when it's safe" },
    { id: "hot", emoji: "🔥", label: "fire", meaning: "is hot — don't touch" },
    { id: "noentry", emoji: "⛔", label: "no entry sign", meaning: "means do not go in" },
    { id: "crossing", emoji: "🚸", label: "crossing sign", meaning: "means cross the road here with a grown-up" },
    { id: "warning", emoji: "⚠️", label: "warning sign", meaning: "means be careful" }
  ];

  interface Scenario { q: string; emoji: string; good: P; others: P[]; why: string; }
  const SOCIAL: Scenario[] = [
    { q: "Your friend falls down.", emoji: "🧒💥", good: p("help", "🤝", "Help them up"), others: [p("walk", "🚶", "Walk away"), p("ignore", "🙈", "Look away")], why: "Helping a friend is kind." },
    { q: "You want a turn on the swing.", emoji: "🛝", good: p("ask", "🙋", "Ask for a turn"), others: [p("push", "✋", "Push them off"), p("shout", "📢", "Shout")], why: "We ask and wait for our turn." },
    { q: "Someone says hello to you.", emoji: "👋", good: p("wave", "👋", "Wave or say hello"), others: [p("hide", "🫣", "Hide"), p("run", "🏃", "Run away")], why: "Saying hello back is friendly." },
    { q: "Your friend is sad.", emoji: "😢", good: p("hug", "🫂", "Ask if they want a hug"), others: [p("laugh", "😆", "Laugh"), p("take", "🫳", "Take their toy")], why: "We can ask how to help." },
    { q: "You have two biscuits and your friend has none.", emoji: "🍪🍪", good: p("share", "🤲", "Share one"), others: [p("hide", "🙈", "Hide them"), p("eat", "😋", "Eat both quickly")], why: "Sharing makes friends happy." }
  ];
  const HELP: Scenario[] = [
    { q: "You can't open your lunchbox.", emoji: "🍱", good: p("ask", "🙋", "Ask a grown-up for help"), others: [p("cry", "😭", "Give up"), p("throw", "🫳", "Throw it")], why: "It's okay to ask for help." },
    { q: "You are lost in the shop.", emoji: "🛒", good: p("staff", "🧑‍💼", "Stay still and ask a shop worker"), others: [p("leave", "🚪", "Go outside alone"), p("hide", "🫣", "Hide")], why: "Ask a shop worker, and say you are lost." },
    { q: "Someone touches you and you don't like it.", emoji: "✋", good: p("stop", "🛑", "Say STOP and tell a grown-up you trust"), others: [p("secret", "🤐", "Keep quiet"), p("okay", "🙂", "Pretend it's okay")], why: "Your body belongs to you. Always tell a grown-up you trust." },
    { q: "You feel sick at school.", emoji: "🤒", good: p("teacher", "🧑‍🏫", "Tell your teacher"), others: [p("nothing", "😶", "Say nothing"), p("run", "🏃", "Run home")], why: "Telling a grown-up helps you get better." },
    { q: "You don't understand what to do.", emoji: "🤔", good: p("show", "👀", "Ask: show me please"), others: [p("guess", "🎲", "Just guess"), p("stop", "😞", "Stop trying")], why: "Asking 'show me' is a smart thing to do." }
  ];

  const HABITATS: P[] = [p("sea", "🌊", "the sea"), p("farm", "🚜", "the farm"), p("jungle", "🌴", "the jungle"), p("desert", "🏜️", "the desert"), p("ice", "🧊", "the ice"), p("pond", "🪷", "the pond"), p("sky", "☁️", "the sky")];
  const HAB_ANIMALS: { emoji: string; name: string; home: string }[] = [
    { emoji: "🐟", name: "fish", home: "sea" }, { emoji: "🐙", name: "octopus", home: "sea" }, { emoji: "🐄", name: "cow", home: "farm" },
    { emoji: "🐑", name: "sheep", home: "farm" }, { emoji: "🐒", name: "monkey", home: "jungle" }, { emoji: "🦜", name: "parrot", home: "jungle" },
    { emoji: "🐫", name: "camel", home: "desert" }, { emoji: "🦎", name: "lizard", home: "desert" }, { emoji: "🐧", name: "penguin", home: "ice" },
    { emoji: "🐻‍❄️", name: "polar bear", home: "ice" }, { emoji: "🐸", name: "frog", home: "pond" }, { emoji: "🦆", name: "duck", home: "pond" }, { emoji: "🦅", name: "eagle", home: "sky" }
  ];

  const WEATHER: P[] = [p("sunny", "☀️"), p("rainy", "🌧️"), p("cloudy", "☁️"), p("windy", "🌬️"), p("snowy", "❄️"), p("stormy", "⛈️"), p("foggy", "🌫️"), p("rainbow", "🌈", "a rainbow")];
  const HELPERS: (P & { does: string })[] = [
    { id: "doctor", emoji: "🧑‍⚕️", label: "doctor", does: "helps us when we are sick" },
    { id: "firefighter", emoji: "🧑‍🚒", label: "firefighter", does: "puts out fires" },
    { id: "police", emoji: "👮", label: "police officer", does: "helps keep us safe" },
    { id: "teacher", emoji: "🧑‍🏫", label: "teacher", does: "helps us learn" },
    { id: "cook", emoji: "🧑‍🍳", label: "cook", does: "makes our food" },
    { id: "builder", emoji: "👷", label: "builder", does: "builds houses" },
    { id: "farmer", emoji: "🧑‍🌾", label: "farmer", does: "grows our food" },
    { id: "pilot", emoji: "🧑‍✈️", label: "pilot", does: "flies aeroplanes" },
    { id: "dentist", emoji: "🦷", label: "dentist", does: "looks after our teeth" }
  ];
  const TRANSPORT: (P & { where: string })[] = [
    { id: "car", emoji: "🚗", label: "car", where: "road" }, { id: "bus", emoji: "🚌", label: "bus", where: "road" }, { id: "taxi", emoji: "🚐", label: "taxi", where: "road" },
    { id: "boat", emoji: "⛵", label: "boat", where: "water" }, { id: "ship", emoji: "🚢", label: "ship", where: "water" },
    { id: "plane", emoji: "✈️", label: "aeroplane", where: "sky" }, { id: "helicopter", emoji: "🚁", label: "helicopter", where: "sky" },
    { id: "train", emoji: "🚆", label: "train", where: "rails" }
  ];
  const WHERE_TEXT: Record<string, string> = { road: "on the road", water: "on the water", sky: "in the sky", rails: "on the railway track" };

  const INSTRUMENTS: P[] = [p("drum", "🥁"), p("guitar", "🎸"), p("piano", "🎹"), p("trumpet", "🎺"), p("violin", "🎻"), p("saxophone", "🎷"), p("maracas", "🪇"), p("bell", "🔔")];
  const BODY: P[] = [p("eyes", "👀"), p("ear", "👂"), p("nose", "👃"), p("mouth", "👄"), p("hand", "✋"), p("foot", "🦶"), p("leg", "🦵"), p("tooth", "🦷"), p("arm", "💪")];
  const TONES = ["#FFD27A", "#E0A879", "#B97A50", "#8A5A3C", "#F5C9A8"];
  const HIDE_FILL = ["🌳", "🌿", "🍄", "🌼", "🪨", "🍂"];
  const DIFF_SET = ["🍎", "🍌", "🍇", "🍓", "🐶", "🐱", "⚽", "🚗", "⭐", "🌙"];

  // ---------------- generators ----------------
  const NEW: Record<string, G> = {
    "object-recognition": (level, rng) => {
      const pool = OBJECTS;
      const ans = pick(rng, pool);
      const r = choose("object-recognition", level, rng, ans, pool, "What is this?", "", `It's a ${ans.label}.`,
        { display: { kind: "emoji", value: ans.emoji }, visual: x => ({ kind: "text", value: x.label }) });
      r.speak = level === 1 ? `What is this? Is it ${r.choices.map(c => "a " + c.label).join(", or ")}?` : "What is this?";
      return r;
    },

    "vocab-puzzles": (level, rng) => {
      const cats = Object.keys(CATEGORY_ITEMS);
      const cat = pick(rng, cats);
      const ans = pick(rng, CATEGORY_ITEMS[cat]);
      const others: P[] = [];
      cats.filter(c => c !== cat).forEach(c => others.push(pick(rng, CATEGORY_ITEMS[c])));
      return choose("vocab-puzzles", level, rng, ans, others, `Which one is ${CATEGORY_NAMES[cat]}?`, `Which one is ${CATEGORY_NAMES[cat]}?`, `The ${ans.label} is ${CATEGORY_NAMES[cat]}.`);
    },

    "object-sorting": (level, rng) => {
      const bins = BINS.slice(0, level + 1);
      const bin = pick(rng, bins);
      const item = pick(rng, CATEGORY_ITEMS[bin.id]);
      return {
        engine: "choice", gameId: "object-sorting", level,
        prompt: `Where does the ${item.label} go?`, speak: `Where does the ${item.label} go?`,
        display: { kind: "emoji", value: item.emoji },
        choices: shuffle(rng, bins).map(b => ({ id: b.id, visual: pic(b), label: b.label })),
        answerId: bin.id, hint: `The ${item.label} goes in the ${bin.label.toLowerCase()}.`
      };
    },

    "sentence-builder-game": (level, rng) => {
      const words = pick(rng, SENTENCES[level - 1]);
      const steps = words.map((w, i) => ({ id: "w" + i, label: w, emoji: WORD_EMOJI[w] || "💬" }));
      const r = seq("sentence-builder-game", level, rng, steps, `Make: “${words.join(" ")}”`, "Tap the words in order.");
      r.speak = `Let's make a sentence. ${words.join(" ")}. Tap the words in order.`;
      return r;
    },

    "take-away": (level, rng) => {
      const max = [3, 5, 10, 12, 15][level - 1];
      const a = randInt(rng, level > 3 ? 8 : 2, max);
      const b = randInt(rng, 1, a - 1);
      const emoji = pick(rng, FRUIT);
      return {
        engine: "choice", gameId: "take-away", level,
        prompt: `${a} take away ${b}…`, speak: `There are ${a}. ${b} go away. How many are left?`,
        display: { kind: "minus", emoji, a, b },
        choices: numberChoices(numbers(rng, a - b, choiceCount(level), 0, max)),
        answerId: String(a - b), hint: "Count the ones that are not crossed out."
      };
    },

    supermarket: (level, rng) => {
      const ans = pick(rng, SHOP);
      return choose("supermarket", level, rng, ans, SHOP, `Shopping list: ${ans.label}`, `We need ${ans.label}. Put the ${ans.label} in the basket.`, `Look for the ${ans.label}.`,
        { display: { kind: "pic", emoji: "📝", label: ans.label } });
    },

    "phonics-match": (level, rng) => {
      const ans = pick(rng, PHONICS);
      return choose("phonics-match", level, rng, ans, PHONICS, `Which starts with “${ans.id}”?`, `Which picture starts with the letter ${ans.id.toUpperCase()}?`,
        `${ans.label} starts with ${ans.id.toUpperCase()}.`, { display: { kind: "text", value: ans.id.toUpperCase() + " " + ans.id } });
    },

    "sight-words": (level, rng) => {
      const pool = SIGHT[level - 1].map(w => p(w, "", w));
      const ans = pick(rng, pool);
      return choose("sight-words", level, rng, ans, pool, `Find the word “${ans.id}”`, `Find the word: ${ans.id}.`, `Look for ${ans.id.split("").join(", ")}.`,
        { visual: x => ({ kind: "text", value: x.id }) });
    },

    "word-building": (level, rng) => {
      const w = pick(rng, SPELL[level - 1]);
      const steps = w.word.split("").map((l, i) => ({ id: "l" + i, label: l, emoji: l }));
      const r = seq("word-building", level, rng, steps, `Spell ${w.word} ${w.emoji}`, "");
      r.speak = `Let's spell ${w.word}. ${w.word.split("").join(", ")}.`;
      return r;
    },

    "story-sequence": (level, rng) => {
      const pool = level === 1 ? STORY_SEQS.slice(0, 1) : level === 2 ? STORY_SEQS.slice(0, 2) : STORY_SEQS;
      return seq("story-sequence", level, rng, pick(rng, pool), "What happens first?");
    },

    "memory-numbers": (level, rng) => {
      const pairs = [2, 3, 4][level - 1];
      const max = [3, 5, 6][level - 1];
      const ns = sample(rng, [1, 2, 3, 4, 5, 6].slice(0, max), pairs);
      const cards: { uid: string; key: string; emoji: string; text?: string }[] = [];
      ns.forEach(n => {
        cards.push({ uid: `n${n}a`, key: `k${n}`, emoji: String(n), text: String(n) });
        cards.push({ uid: `n${n}b`, key: `k${n}`, emoji: "●".repeat(n), text: `${n} dots` });
      });
      return { engine: "memory", gameId: "memory-numbers", level, prompt: "Match number and dots", speak: "Find a number and the dots that match it.", cards: shuffle(rng, cards), pairs };
    },

    "sound-recognition": (level, rng) => {
      const ans = pick(rng, SOUNDS);
      return choose("sound-recognition", level, rng, ans, SOUNDS, `What goes “${ans.sound}”?`, `${ans.sound}! What makes that sound?`, `The ${ans.label} goes ${ans.sound}.`,
        { display: { kind: "sound", value: ans.sound } });
    },

    "hidden-objects": (level, rng) => {
      const n = [4, 9, 12, 16, 20][level - 1];
      const cols = [2, 3, 4, 4, 4][level - 1];
      const target = pick(rng, [p("star", "⭐"), p("ladybird", "🐞"), p("snail", "🐌"), p("butterfly", "🦋"), p("apple", "🍎")]);
      const pos = randInt(rng, 0, n - 1);
      const cells = Array.from({ length: n }, (_v, i) => (i === pos ? target.emoji : pick(rng, HIDE_FILL)));
      return {
        engine: "choice", gameId: "hidden-objects", level, prompt: `Find the ${target.label}`, speak: `Can you find the ${target.label}?`,
        choices: cells.map((c, i) => ({ id: "c" + i, visual: { kind: "emoji", value: c } as Visual, label: i === pos ? target.label : "leaf" })),
        answerId: "c" + pos, hint: `Look for the ${target.label}.`, noCap: true, cols
      };
    },

    jigsaw: (level, rng) => {
      const cols = level === 3 ? 3 : 2;
      const rows = level === 1 ? 2 : 3;
      const palette = sample(rng, DIFF_SET, cols + 1);
      const row = palette.slice(0, cols);
      const cells: string[] = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push(row[c]);
      const gap = randInt(rng, 0, cells.length - 1);
      const answer = cells[gap];
      cells[gap] = "❔";
      const opts = shuffle(rng, palette.slice(0, Math.min(choiceCount(level), palette.length)));
      return {
        engine: "choice", gameId: "jigsaw", level, prompt: "Which piece fills the gap?", speak: "Look at the puzzle. Which piece fills the gap?",
        display: { kind: "grid", cells, cols },
        choices: opts.map(e => ({ id: e, visual: { kind: "emoji", value: e } as Visual, label: e })),
        answerId: answer, hint: "Look at the pictures above and below the gap."
      };
    },

    "spot-difference": (level, rng) => {
      const n = [4, 6, 9][level - 1];
      const cols = [2, 3, 3][level - 1];
      const left = Array.from({ length: n }, () => pick(rng, DIFF_SET));
      const pos = randInt(rng, 0, n - 1);
      const right = left.slice();
      let swap = pick(rng, DIFF_SET);
      while (swap === left[pos]) swap = pick(rng, DIFF_SET);
      right[pos] = swap;
      return {
        engine: "choice", gameId: "spot-difference", level, prompt: "Tap what changed", speak: "Look at the top picture. In the bottom picture, one thing is different. Tap it.",
        display: { kind: "grid", cells: left, cols },
        choices: right.map((c, i) => ({ id: "c" + i, visual: { kind: "emoji", value: c } as Visual, label: c })),
        answerId: "c" + pos, hint: "Check each picture, one at a time.", noCap: true, cols
      };
    },

    "expression-match": (level, rng) => {
      const pool = EMOTIONS.slice(0, [3, 4, 6][level - 1]);
      const ans = pick(rng, pool);
      const [t1, t2] = sample(rng, TONES, 2);
      return choose("expression-match", level, rng, p(ans, ""), pool.map(e => p(e, "")), "Find the same feeling", "Which face shows the same feeling?",
        `This face looks ${ans}.`, { display: { kind: "faceTone", value: ans, tone: t1 }, visual: x => ({ kind: "faceTone", value: x.id, tone: t2 }) });
    },

    "social-choices": (level, rng) => scenario("social-choices", level, rng, SOCIAL),
    "asking-help": (level, rng) => scenario("asking-help", level, rng, HELP),

    "safety-signals": (level, rng) => {
      const pool = SAFETY.slice(0, [3, 5, 7][level - 1]);
      const ans = pick(rng, pool);
      return choose("safety-signals", level, rng, ans, pool, `Which one ${ans.meaning}?`, `Which one ${ans.meaning}?`, `The ${ans.label} ${ans.meaning}.`);
    },

    dressing: (level, rng) => seq("dressing", level, rng, DRESS_LEVELS[level - 1].map(id => DRESS.filter(s => s.id === id)[0]), "What do we put on first?"),
    "tooth-brushing": (level, rng) => seq("tooth-brushing", level, rng, TEETH_LEVELS[level - 1].map(id => TEETH.filter(s => s.id === id)[0]), "How do we brush our teeth?"),

    "school-bag": (level, rng) => {
      const ans = pick(rng, BAG_YES);
      return choose("school-bag", level, rng, ans, BAG_NO, "What goes in your school bag?", "Which one goes in your school bag?", `The ${ans.label} goes in your bag.`);
    },

    "rhythm-match": (level, rng) => {
      const max = [3, 4, 6][level - 1];
      const n = randInt(rng, 1, max);
      return {
        engine: "choice", gameId: "rhythm-match", level, prompt: "How many claps?", speak: "Listen. How many claps?",
        display: { kind: "beats", count: n },
        choices: numberChoices(numbers(rng, n, choiceCount(level), 1, max)),
        answerId: String(n), hint: "Listen again and count on your fingers."
      };
    },

    instruments: (level, rng) => {
      const ans = pick(rng, INSTRUMENTS);
      return choose("instruments", level, rng, ans, INSTRUMENTS, `Find the ${ans.label}`, `Can you find the ${ans.label}?`, `Look for the ${ans.label}.`);
    },

    habitats: (level, rng) => {
      const a = pick(rng, HAB_ANIMALS);
      const home = HABITATS.filter(h => h.id === a.home)[0];
      return choose("habitats", level, rng, home, HABITATS, `Where does the ${a.name} live?`, `Where does the ${a.name} live?`, `The ${a.name} lives in ${home.label}.`,
        { display: { kind: "emoji", value: a.emoji }, visual: pic });
    },

    weather: (level, rng) => {
      const pool = WEATHER.slice(0, [4, 6, 8][level - 1]);
      const ans = pick(rng, pool);
      const word = ans.id === "rainbow" ? "a rainbow" : ans.label;
      return choose("weather", level, rng, ans, pool, ans.id === "rainbow" ? "Find the rainbow" : `Which one is ${word}?`, ans.id === "rainbow" ? "Can you find the rainbow?" : `Which weather is ${word}?`, `This is ${word}.`);
    },

    "community-helpers": (level, rng) => {
      const ans = pick(rng, HELPERS);
      return choose("community-helpers", level, rng, ans, HELPERS, `Who ${ans.does}?`, `Who ${ans.does}?`, `The ${ans.label} ${ans.does}.`, { visual: pic });
    },

    transport: (level, rng) => {
      if (level === 1) {
        const ans = pick(rng, TRANSPORT);
        return choose("transport", level, rng, ans, TRANSPORT, `Find the ${ans.label}`, `Can you find the ${ans.label}?`, `Look for the ${ans.label}.`);
      }
      const where = pick(rng, ["road", "water", "sky"]);
      const ans = pick(rng, TRANSPORT.filter(t => t.where === where));
      return choose("transport", level, rng, ans, TRANSPORT.filter(t => t.where !== where), `What goes ${WHERE_TEXT[where]}?`, `Which one goes ${WHERE_TEXT[where]}?`, `The ${ans.label} goes ${WHERE_TEXT[where]}.`);
    },

    "clock-time": (level, rng) => {
      const half = level === 3 && rng() < 0.5;
      const hour = randInt(rng, 1, 12);
      const label = (h: number, m: number) => (m === 30 ? `half past ${h}` : `${h} o'clock`);
      const minute = half ? 30 : 0;
      const ansId = `${hour}:${minute}`;
      const opts: string[] = [ansId];
      let guard = 0;
      while (opts.length < choiceCount(level) && guard++ < 50) {
        const h = randInt(rng, 1, 12), m = level === 3 && rng() < 0.5 ? 30 : 0;
        const id = `${h}:${m}`;
        if (opts.indexOf(id) === -1) opts.push(id);
      }
      const asText = level >= 2;
      return {
        engine: "choice", gameId: "clock-time", level,
        prompt: asText ? "What time is it?" : `Find ${label(hour, minute)}`,
        speak: asText ? "Look at the clock. What time is it?" : `Which clock says ${label(hour, minute)}?`,
        display: asText ? { kind: "clock", hour, minute } : undefined,
        choices: shuffle(rng, opts).map(id => {
          const [h, m] = id.split(":").map(Number);
          return { id, label: label(h, m), visual: (asText ? { kind: "text", value: label(h, m) } : { kind: "clock", hour: h, minute: m }) as Visual };
        }),
        answerId: ansId, hint: half ? "The long hand points down to the 6. That's half past." : `The short hand points to ${hour}. The long hand points up to 12.`
      };
    },

    coins: (level, rng) => {
      const COINS = [10, 20, 50, 100, 200, 500];
      const name = (c: number) => (c < 100 ? `${c} cents` : `${c / 100} rand`);
      if (level === 1) {
        const ans = pick(rng, COINS);
        return {
          engine: "choice", gameId: "coins", level, prompt: `Find ${name(ans)}`, speak: `Can you find ${name(ans)}?`,
          choices: shuffle(rng, [ans].concat(sample(rng, COINS.filter(c => c !== ans), 1))).map(c => ({ id: String(c), visual: { kind: "coin", cents: c } as Visual, label: name(c) })),
          answerId: String(ans), hint: `Read the number on each coin.`
        };
      }
      if (level === 2) {
        const [a, b] = sample(rng, COINS, 2);
        const big = Math.max(a, b);
        return {
          engine: "choice", gameId: "coins", level, prompt: "Which is worth more?", speak: "Which coin is worth more?",
          choices: [a, b].map(c => ({ id: String(c), visual: { kind: "coin", cents: c } as Visual, label: name(c) })),
          answerId: String(big), hint: `${name(big)} is more.`
        };
      }
      const rands = Array.from({ length: randInt(rng, 2, 3) }, () => pick(rng, [100, 200, 500].slice(0, 2 + (rng() < 0.4 ? 1 : 0))));
      const total = rands.reduce((s, c) => s + c, 0) / 100;
      return {
        engine: "choice", gameId: "coins", level, prompt: "How many rand altogether?", speak: "Count the money. How many rand altogether?",
        display: { kind: "coins", cents: rands },
        choices: numberChoices(numbers(rng, total, 4, 2, 15)).map(c => Object.assign(c, { label: c.label + " rand" })),
        answerId: String(total), hint: "Add the coins one at a time."
      };
    },

    "sequence-complete": (level, rng) => {
      const step = level === 3 ? pick(rng, [2, 10]) : 1;
      const start = step === 10 ? 10 : randInt(rng, step === 2 ? 0 : 1, level === 1 ? 3 : 8) * (step === 2 ? 2 : 1);
      const len = level === 1 ? 3 : 4;
      const seqN = Array.from({ length: len }, (_v, i) => start + i * step);
      const ans = start + len * step;
      const max = ans + step * 3;
      const opts: number[] = [ans];
      for (const d of shuffle(rng, [-step, step, step * 2, -1, 1])) if (opts.length < choiceCount(level) && ans + d > 0 && opts.indexOf(ans + d) === -1) opts.push(ans + d);
      void max;
      return {
        engine: "choice", gameId: "sequence-complete", level, prompt: `${seqN.join(", ")}, …?`, speak: `${seqN.join(", ")}. What comes next?`,
        display: { kind: "pattern", items: seqN.map(n => ({ kind: "number", value: n } as Visual)) },
        choices: numberChoices(shuffle(rng, opts)), answerId: String(ans),
        hint: step === 1 ? "Count on by one." : `Count on by ${step}s.`
      };
    },

    "body-parts": (level, rng) => {
      const pool = BODY.slice(0, [5, 7, 9][level - 1]);
      const ans = pick(rng, pool);
      return choose("body-parts", level, rng, ans, pool, `Find: ${ans.label}`, `Where is the ${ans.label}?`, `We use this: the ${ans.label}.`);
    },

    opposites: (level, rng) => {
      const big = rng() < 0.5;
      const item = pick(rng, ["🐘", "🍎", "⭐", "🚗", "🌳", "🐟"]);
      const n = choiceCount(level);
      const sizes = [2.2, 4.6, 3.2, 1.6].slice(0, n);
      const target = big ? Math.max.apply(null, sizes) : Math.min.apply(null, sizes);
      return {
        engine: "choice", gameId: "opposites", level, prompt: big ? "Find the big one" : "Find the small one", speak: big ? "Which one is the biggest?" : "Which one is the smallest?",
        choices: shuffle(rng, sizes).map(s => ({ id: String(s), visual: { kind: "sized", value: item, scale: s } as Visual, label: s === target ? (big ? "big" : "small") : "other" })),
        answerId: String(target), hint: big ? "Big takes up lots of space." : "Small is tiny."
      };
    }
  };

  function scenario(gameId: string, level: number, rng: Rng, bank: Scenario[]): ChoiceRound {
    const s = pick(rng, bank);
    const opts = level === 1 ? [s.good, s.others[0]] : [s.good].concat(s.others);
    return {
      engine: "choice", gameId, level, prompt: s.q, speak: `${s.q} What can you do?`,
      display: { kind: "scene", emoji: s.emoji, text: s.q },
      choices: shuffle(rng, opts).map(o => ({ id: o.id, visual: pic(o), label: o.label })),
      answerId: s.good.id, hint: s.why
    };
  }

  for (const id of Object.keys(NEW)) GENERATORS[id] = NEW[id];

  // ---------------- non-round engines: content ----------------
  /** Tracing paths in a 100x100 box. Dots are visited in order; tapping dots in order is the accessible alternative. */
  export const TRACE_PATHS: Record<string, { label: string; dots: [number, number][] }[]> = {
    "finger-trace": [
      { label: "Straight line", dots: [[15, 50], [32, 50], [50, 50], [68, 50], [85, 50]] },
      { label: "Hill", dots: [[12, 75], [28, 45], [50, 25], [72, 45], [88, 75]] },
      { label: "Zig-zag", dots: [[12, 30], [30, 70], [50, 30], [70, 70], [88, 30]] },
      { label: "Circle", dots: [[50, 15], [75, 25], [85, 50], [75, 75], [50, 85], [25, 75], [15, 50], [25, 25], [50, 15]] },
      { label: "Wave", dots: [[10, 50], [22, 32], [36, 50], [50, 68], [64, 50], [78, 32], [90, 50]] }
    ],
    "letter-trace": [
      { label: "L", dots: [[35, 15], [35, 40], [35, 65], [35, 85], [55, 85], [72, 85]] },
      { label: "T", dots: [[20, 18], [50, 18], [80, 18], [50, 18], [50, 50], [50, 85]] },
      { label: "O", dots: [[50, 15], [74, 28], [80, 50], [74, 72], [50, 85], [26, 72], [20, 50], [26, 28], [50, 15]] },
      { label: "C", dots: [[75, 25], [52, 15], [28, 28], [20, 50], [28, 72], [52, 85], [75, 75]] },
      { label: "V", dots: [[20, 15], [35, 50], [50, 85], [65, 50], [80, 15]] },
      { label: "Z", dots: [[22, 18], [50, 18], [78, 18], [50, 50], [22, 82], [50, 82], [78, 82]] }
    ]
  };

  export const MOVEMENT_STEPS: { emoji: string; text: string; sit: string }[] = [
    { emoji: "🙆", text: "Reach up high like a tall tree!", sit: "Sitting is fine too." },
    { emoji: "👐", text: "Wiggle your fingers.", sit: "Wiggle, wiggle, wiggle!" },
    { emoji: "🙌", text: "Clap your hands three times.", sit: "Clap, clap, clap!" },
    { emoji: "🦶", text: "Stamp your feet, or tap them softly.", sit: "Stamp, stamp." },
    { emoji: "🐢", text: "Turn your head slowly, side to side.", sit: "Nice and slow." },
    { emoji: "🌬️", text: "Take a big breath in… and blow it out.", sit: "Like blowing out candles." }
  ];

  /** Colouring pages: original line art; each region is an SVG path with an id. */
  export const COLOURING: { id: string; title: string; regions: { id: string; d: string }[] }[] = [
    { id: "house", title: "My House", regions: [
      { id: "sky", d: "M0 0H200V120H0Z" }, { id: "grass", d: "M0 120H200V160H0Z" },
      { id: "wall", d: "M50 70H150V140H50Z" }, { id: "roof", d: "M40 72L100 25L160 72Z" },
      { id: "door", d: "M88 100H112V140H88Z" }, { id: "win1", d: "M60 85H80V105H60Z" }, { id: "win2", d: "M120 85H140V105H120Z" },
      { id: "sun", d: "M170 25m-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0" }
    ] },
    { id: "flower", title: "Big Flower", regions: [
      { id: "bg", d: "M0 0H200V160H0Z" },
      { id: "stem", d: "M96 80H104V150H96Z" }, { id: "leaf", d: "M104 120C125 105 140 110 145 118C130 128 115 128 104 125Z" },
      { id: "p1", d: "M100 30C115 30 120 50 100 62C80 50 85 30 100 30Z" }, { id: "p2", d: "M138 62C138 77 118 82 106 62C118 42 138 47 138 62Z" },
      { id: "p3", d: "M100 94C85 94 80 74 100 62C120 74 115 94 100 94Z" }, { id: "p4", d: "M62 62C62 47 82 42 94 62C82 82 62 77 62 62Z" },
      { id: "centre", d: "M100 62m-12 0a12 12 0 1 0 24 0a12 12 0 1 0 -24 0" }
    ] },
    { id: "fish", title: "Happy Fish", regions: [
      { id: "sea", d: "M0 0H200V160H0Z" },
      { id: "body", d: "M40 80C60 40 130 40 150 80C130 120 60 120 40 80Z" }, { id: "tail", d: "M150 80L185 55L180 80L185 105Z" },
      { id: "fin", d: "M85 52C95 35 115 35 120 50Z" }, { id: "stripe", d: "M95 50C105 65 105 95 95 110L110 112C120 95 120 65 110 48Z" },
      { id: "eye", d: "M70 75m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0" }, { id: "sand", d: "M0 140C50 130 150 150 200 135V160H0Z" }
    ] }
  ];
}
