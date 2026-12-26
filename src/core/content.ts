/*
 * Educational content and catalogue.
 * Every activity follows the governance schema in docs/EDUCATIONAL_CURRICULUM.md.
 * All pictures are Unicode emoji rendered by the device font or original SVG drawn
 * by the app. None of it is Makaton material.
 */
namespace LS {
  export type Status = "planned" | "in-development" | "implemented" | "tested" | "validated";
  export type ReviewStatus = "draft" | "internal-review" | "specialist-review" | "approved";
  export type EngineKind = "choice" | "memory" | "sequence" | "draw" | "story" | "music" | "colour" | "trace" | "movement" | "touch";

  export interface World {
    id: string;
    name: string;
    short: string;
    colour: string;
    icon: string;
    blurb: string;
    x: number; // map position, 0..100
    y: number;
  }

  export const WORLDS: World[] = [
    { id: "forest", name: "Communication Forest", short: "Forest", colour: "#3FA34D", icon: "🌳", blurb: "Words, pictures and talking", x: 20, y: 12 },
    { id: "numbers", name: "Numbers Island", short: "Numbers", colour: "#4BA3E3", icon: "🏝️", blurb: "Counting, shapes and colours", x: 52, y: 8 },
    { id: "story", name: "Storybook Kingdom", short: "Stories", colour: "#7A5AA6", icon: "🏰", blurb: "Letters, sounds and stories", x: 82, y: 17 },
    { id: "village", name: "Independence Village", short: "Village", colour: "#E58A2E", icon: "🏡", blurb: "Everyday routines", x: 75, y: 40 },
    { id: "feelings", name: "Feelings Garden", short: "Feelings", colour: "#E85D8A", icon: "🌷", blurb: "Feelings and friends", x: 43, y: 32 },
    { id: "galaxy", name: "Discovery Galaxy", short: "Galaxy", colour: "#3D4E9E", icon: "🪐", blurb: "Memory and puzzles", x: 17, y: 46 },
    { id: "creative", name: "Creative Wonderland", short: "Create", colour: "#D9488F", icon: "🎨", blurb: "Draw, paint and play music", x: 25, y: 70 },
    { id: "animals", name: "Animal Adventure", short: "Animals", colour: "#8A6B3E", icon: "🦒", blurb: "Animals and their homes", x: 55, y: 58 },
    { id: "park", name: "Movement & Play Park", short: "Park", colour: "#2E9C8F", icon: "🛝", blurb: "Touch, trace and move", x: 82, y: 72 },
    { id: "myworld", name: "My World", short: "My World", colour: "#C9542E", icon: "🌍", blurb: "People, places and weather", x: 52, y: 88 }
  ];

  export interface Activity {
    id: string;
    number: number; // position in the catalogue in the brief
    title: string;
    worldId: string;
    engine: EngineKind;
    objective: string;
    category: string;
    levels: number;
    resources: string[];
    instructions: string;
    accessibility: string[];
    languages: string[];
    version: string;
    assets: string[]; // ids in the licensing register
    review: ReviewStatus;
    specialistApproved: boolean;
    status: Status;
  }

  const A11Y_TAP = ["Tap or press Enter/Space on any card", "Works with keyboard and switch scanning (sequential focus)", "No time limits", "Spoken prompt is also shown as text"];

  function act(
    number: number, id: string, title: string, worldId: string, engine: EngineKind,
    objective: string, category: string, status: Status, extra: Partial<Activity> = {}
  ): Activity {
    return Object.assign(
      {
        id, number, title, worldId, engine, objective, category,
        levels: 3,
        resources: ["emoji-system-font", "speech-synthesis"],
        instructions: "",
        accessibility: A11Y_TAP,
        languages: ["en"],
        version: "0.1.0",
        assets: ["asset-emoji-system", "asset-ui-original"],
        review: "draft" as ReviewStatus,
        specialistApproved: false,
        status
      },
      extra
    );
  }

  /** The 50-game catalogue from the brief. Status is honest and updated by hand. */
  export const CATALOGUE: Activity[] = [
    act(1, "animal-sounds", "Animal Sound Match", "animals", "choice", "Link an animal to the sound it makes", "Listening & vocabulary", "tested", { instructions: "Listen to the sound. Tap the animal that makes it." }),
    act(2, "picture-word", "Picture & Word", "forest", "choice", "Match a written and spoken word to its picture", "Vocabulary & early reading", "tested", { instructions: "Listen to the word. Tap the matching picture." }),
    act(3, "object-recognition", "What Is It?", "forest", "choice", "Name everyday objects", "Vocabulary", "tested"),
    act(4, "vocab-puzzles", "Word Puzzles", "forest", "choice", "Group everyday words by category", "Vocabulary", "tested"),
    act(5, "sentence-builder-game", "Sentence Builder Game", "forest", "sequence", "Put picture words in order to make a sentence", "Communication", "tested"),
    act(6, "sign-picture", "Sign to Picture (licensed signs only)", "forest", "choice", "Match an authorised sign video to a picture", "Signing", "planned", { assets: ["asset-makaton-placeholder"] }),
    act(7, "number-find", "Find the Number", "numbers", "choice", "Recognise written numerals", "Number", "tested", { instructions: "Listen to the number. Tap it." }),
    act(8, "count-animals", "Count the Animals", "numbers", "choice", "Count a small group of objects", "Number", "tested", { instructions: "Count the animals. Tap how many." }),
    act(9, "count-fruit", "Count the Fruit", "numbers", "choice", "Count a small group of objects", "Number", "tested", { instructions: "Count the fruit. Tap how many." }),
    act(10, "shape-find", "Shape Finder", "numbers", "choice", "Recognise and name 2D shapes", "Shape", "tested", { instructions: "Listen to the shape name. Tap that shape." }),
    act(11, "colour-find", "Colour Finder", "numbers", "choice", "Recognise and name colours", "Colour", "tested", { instructions: "Listen to the colour. Tap it.", accessibility: A11Y_TAP.concat(["Each colour patch shows its name on hint, for children with colour vision differences"]) }),
    act(12, "pattern-next", "What Comes Next?", "galaxy", "choice", "Continue a repeating pattern", "Patterns & logic", "tested", { instructions: "Look at the pattern. Tap what comes next." }),
    act(13, "add-objects", "Adding Up", "numbers", "choice", "Add two small groups using pictures", "Number", "tested", { instructions: "Count both groups together. Tap the total." }),
    act(14, "take-away", "Taking Away", "numbers", "choice", "Subtract from a small group using pictures", "Number", "tested"),
    act(15, "supermarket", "Virtual Supermarket", "village", "choice", "Choose items from a shopping list", "Life skills & money", "tested"),
    act(16, "letter-find", "Letter Finder", "story", "choice", "Recognise letters of the alphabet", "Literacy", "tested", { instructions: "Listen to the letter. Tap it." }),
    act(17, "letter-trace", "Letter Tracing", "story", "trace", "Form letters with a finger", "Literacy & fine motor", "tested"),
    act(18, "phonics-match", "Sound Match", "story", "choice", "Match a letter sound to a picture", "Phonics", "tested"),
    act(19, "word-building", "Word Building", "story", "sequence", "Build short words from letters", "Spelling", "tested"),
    act(20, "sight-words", "Sight Words", "story", "choice", "Recognise common sight words", "Reading", "tested"),
    act(21, "story-pip", "Story: Pip Finds a Friend", "story", "story", "Follow and take part in a short story", "Reading & comprehension", "tested", { instructions: "Listen to each page. Tap words to hear them. Choose what happens." }),
    act(22, "story-sequence", "Story Order", "story", "sequence", "Put story pictures in order", "Comprehension", "tested"),
    act(23, "memory-pictures", "Picture Memory", "galaxy", "memory", "Remember where matching pictures are", "Memory & attention", "tested", { instructions: "Turn over two cards. Find the pairs. Take as long as you like." }),
    act(24, "memory-numbers", "Number Memory", "galaxy", "memory", "Match numerals to quantities from memory", "Memory & number", "tested"),
    act(25, "sound-recognition", "What's That Sound?", "galaxy", "choice", "Identify everyday sounds", "Listening", "tested"),
    act(26, "hidden-objects", "Hidden Objects", "galaxy", "choice", "Find objects in a scene", "Attention", "tested"),
    act(27, "jigsaw", "Puzzle Gap", "galaxy", "choice", "Complete simple picture puzzles", "Spatial reasoning", "tested"),
    act(28, "object-sorting", "Sorting Fun", "galaxy", "choice", "Sort objects into groups", "Classification", "tested"),
    act(29, "sequence-complete", "Finish the Sequence", "galaxy", "choice", "Complete number and picture sequences", "Logic", "tested"),
    act(30, "spot-difference", "Spot the Difference", "galaxy", "choice", "Notice differences between pictures", "Attention", "tested"),
    act(31, "emotion-find", "How Do They Feel?", "feelings", "choice", "Recognise feelings from faces", "Emotional understanding", "tested", { instructions: "Listen to the feeling. Tap the face that shows it." }),
    act(32, "expression-match", "Face Match", "feelings", "choice", "Match two faces showing the same feeling", "Emotional understanding", "tested"),
    act(33, "social-choices", "What Would You Do?", "feelings", "choice", "Choose kind and safe responses", "Social skills", "tested"),
    act(34, "morning-routine", "My Morning", "village", "sequence", "Order the steps of a morning routine", "Routines", "tested", { instructions: "Tap the pictures in the order you do them." }),
    act(35, "dressing", "Getting Dressed", "village", "sequence", "Order clothing steps", "Independence", "tested"),
    act(36, "tooth-brushing", "Brush Your Teeth", "village", "sequence", "Practise tooth-brushing steps", "Hygiene", "tested"),
    act(37, "handwashing", "Wash Your Hands", "village", "sequence", "Order the steps for washing hands", "Hygiene", "tested", { instructions: "Tap the pictures in the right order." }),
    act(38, "school-bag", "Pack My School Bag", "village", "choice", "Choose what goes in a school bag", "Independence", "tested"),
    act(39, "safety-signals", "Safety Signs", "village", "choice", "Recognise everyday safety signals", "Safety", "tested"),
    act(40, "asking-help", "Asking for Help", "feelings", "choice", "Practise asking a trusted adult for help", "Safety & communication", "tested"),
    act(41, "virtual-keyboard", "Music Keyboard", "creative", "music", "Explore musical notes", "Music", "tested"),
    act(42, "rhythm-match", "How Many Claps?", "creative", "choice", "Listen and count claps (untimed)", "Music", "tested"),
    act(43, "instruments", "Meet the Instruments", "creative", "choice", "Recognise musical instruments", "Music", "tested"),
    act(44, "free-drawing", "Drawing Studio", "creative", "draw", "Express ideas through drawing", "Creativity & fine motor", "tested", { instructions: "Pick a colour and draw with your finger." }),
    act(45, "colouring", "Colouring Pages", "creative", "colour", "Colour original line art", "Creativity", "tested"),
    act(46, "finger-trace", "Finger Tracing", "park", "trace", "Follow paths with a finger", "Fine motor", "tested"),
    act(47, "habitats", "Animal Homes", "animals", "choice", "Match animals to habitats", "Science", "tested"),
    act(48, "weather", "What's the Weather?", "myworld", "choice", "Recognise weather types", "World knowledge", "tested"),
    act(49, "community-helpers", "Community Helpers", "myworld", "choice", "Recognise people who help us", "Community", "tested"),
    act(50, "transport", "Ways to Travel", "myworld", "choice", "Match transport to where it travels", "World knowledge", "tested"),
    act(51, "clock-time", "What Time Is It?", "numbers", "choice", "Read o'clock and half-past times", "Time", "tested", { instructions: "Look at the clock hands. Tap the right time." }),
    act(52, "coins", "Rands and Cents", "village", "choice", "Recognise coin values and add small amounts", "Money", "tested", { instructions: "Find the coin, or count the money.", assets: ["asset-ui-original"] }),
    act(53, "movement-break", "Wiggle Break", "park", "movement", "Take an active, guided movement break", "Movement & regulation", "tested", { instructions: "Copy Pip. Every move can be done sitting down too." }),
    act(54, "body-parts", "My Body", "myworld", "choice", "Name parts of the body", "Vocabulary", "tested"),
    act(56, "story-teeth", "Story: Kiki Brushes Her Teeth", "story", "story", "Follow a routine story and answer a question", "Reading & routines", "tested", { assets: ["asset-story-pip"] }),
    act(57, "story-shop", "Story: Pip Goes Shopping", "village", "story", "Follow a story with a choice about helping", "Reading & life skills", "tested", { assets: ["asset-story-pip"] }),
    act(58, "story-rain", "Story: A Rainy Day Feeling", "feelings", "story", "Talk about feelings changing", "Reading & emotions", "tested", { assets: ["asset-story-pip"] }),
    act(59, "which-more", "More or Fewer?", "numbers", "choice", "Compare groups and numbers", "Number", "tested", { levels: 5 }),
    act(60, "number-neighbours", "Number Neighbours", "numbers", "choice", "Know the number before, after or between", "Number", "tested", { levels: 5 }),
    act(61, "colour-shape", "Colour and Shape", "numbers", "choice", "Follow an instruction with two details", "Colour & shape", "tested", { levels: 5 }),
    act(62, "animal-families", "Animal Families", "animals", "choice", "Match a baby animal to the grown-up animal", "Vocabulary & science", "tested", { levels: 5 }),
    act(63, "feed-animals", "Feed the Animals", "animals", "choice", "Learn what animals eat", "Science", "tested", { levels: 5 }),
    act(64, "who-am-i", "Who Am I?", "animals", "choice", "Work out an animal from spoken clues", "Listening & reasoning", "tested", { levels: 5 }),
    act(65, "odd-one-out", "Odd One Out", "galaxy", "choice", "Notice what does not belong", "Classification", "tested", { levels: 5 }),
    act(66, "rhyme-time", "Rhyme Time", "story", "choice", "Hear words that rhyme", "Phonics", "tested", { levels: 5 }),
    act(67, "missing-letter", "Missing Letter", "story", "choice", "Find the missing letter in a word", "Spelling", "tested", { levels: 5 }),
    act(68, "word-memory", "Word and Picture Pairs", "story", "memory", "Match written words to pictures from memory", "Reading & memory", "tested", { levels: 5 }),
    act(69, "opposite-words", "Opposites", "forest", "choice", "Understand opposite words", "Vocabulary", "tested", { levels: 5 }),
    act(70, "pip-says", "Pip Says", "park", "sequence", "Remember and follow spoken steps in order", "Listening & memory", "tested", { levels: 5 }),
    act(71, "days-week", "Days of the Week", "myworld", "choice", "Know the order of the days", "Time", "tested", { levels: 5 }),
    act(72, "colour-mixing", "Mixing Colours", "creative", "choice", "Learn what two colours make", "Art", "tested", { levels: 5 }),
    act(73, "why-feel", "How Might That Feel?", "feelings", "choice", "Link what happens to a feeling", "Emotional understanding", "tested", { levels: 5 }),
    act(74, "what-need", "What Do I Need?", "village", "choice", "Choose the right object for a job", "Life skills", "tested", { levels: 5 }),
    act(75, "ready-doctor", "Get ready: Going to the Doctor", "village", "story", "Know what may happen at the doctor", "Getting ready", "tested"),
    act(76, "ready-dentist", "Get ready: Going to the Dentist", "village", "story", "Know what may happen at the dentist", "Getting ready", "tested"),
    act(77, "ready-haircut", "Get ready: Getting a Haircut", "village", "story", "Know what may happen at a haircut", "Getting ready", "tested"),
    act(78, "ready-waiting", "Get ready: Waiting", "village", "story", "Know what to do while waiting", "Getting ready", "tested"),
    act(79, "ready-loud", "Get ready: Loud Noises", "feelings", "story", "Know what to do when it is loud", "Getting ready", "tested"),
    act(80, "ready-change", "Get ready: When Plans Change", "feelings", "story", "Cope when a plan changes", "Getting ready", "tested"),
    act(81, "ready-school", "Get ready: A New Class", "myworld", "story", "Know what may happen in a new class", "Getting ready", "tested"),
    act(82, "ready-goodbye", "Get ready: Saying Goodbye", "myworld", "story", "Cope with saying goodbye for a while", "Getting ready", "tested"),
    act(83, "touch-see", "Touch and See", "creative", "touch", "Discover that touching makes something happen", "Cause and effect", "tested", { instructions: "Touch anywhere. There is no wrong way." }),
    act(55, "opposites", "Big and Small", "galaxy", "choice", "Understand size and opposites", "Concepts", "tested")
  ];

  CATALOGUE.sort((a, b) => a.number - b.number);

  export function playableActivities(): Activity[] {
    return CATALOGUE.filter(a => a.status === "implemented" || a.status === "tested" || a.status === "validated");
  }

  export function activitiesForWorld(worldId: string): Activity[] {
    return playableActivities().filter(a => a.worldId === worldId);
  }

  export function findActivity(id: string): Activity | undefined {
    for (const a of CATALOGUE) if (a.id === id) return a;
    return undefined;
  }

  // ---------- Content banks ----------
  // These existing number, memory and looking games also go on to levels 4 and 5.
  ["number-find", "count-animals", "count-fruit", "add-objects", "take-away", "memory-pictures", "hidden-objects"].forEach(id => { findActivity(id)!.levels = 5; });
  export function maxLevel(id: string): number { const a = findActivity(id); return a ? a.levels : 3; }

  export interface Item { id: string; word: string; emoji: string; }

  export const ANIMALS: (Item & { sound: string })[] = [
    { id: "cow", word: "cow", emoji: "🐄", sound: "Moo" },
    { id: "dog", word: "dog", emoji: "🐕", sound: "Woof woof" },
    { id: "cat", word: "cat", emoji: "🐈", sound: "Meow" },
    { id: "duck", word: "duck", emoji: "🦆", sound: "Quack quack" },
    { id: "sheep", word: "sheep", emoji: "🐑", sound: "Baa" },
    { id: "pig", word: "pig", emoji: "🐖", sound: "Oink oink" },
    { id: "lion", word: "lion", emoji: "🦁", sound: "Roar" },
    { id: "horse", word: "horse", emoji: "🐴", sound: "Neigh" },
    { id: "chicken", word: "chicken", emoji: "🐔", sound: "Cluck cluck" },
    { id: "frog", word: "frog", emoji: "🐸", sound: "Ribbit" },
    { id: "bee", word: "bee", emoji: "🐝", sound: "Buzz" },
    { id: "owl", word: "owl", emoji: "🦉", sound: "Hoo hoo" }
  ];

  export const WORDS: Item[][] = [
    [
      { id: "cat", word: "cat", emoji: "🐈" }, { id: "dog", word: "dog", emoji: "🐕" },
      { id: "sun", word: "sun", emoji: "☀️" }, { id: "cup", word: "cup", emoji: "🥤" },
      { id: "bed", word: "bed", emoji: "🛏️" }, { id: "hat", word: "hat", emoji: "👒" },
      { id: "car", word: "car", emoji: "🚗" }, { id: "bus", word: "bus", emoji: "🚌" },
      { id: "egg", word: "egg", emoji: "🥚" }, { id: "ball", word: "ball", emoji: "⚽" }
    ],
    [
      { id: "apple", word: "apple", emoji: "🍎" }, { id: "banana", word: "banana", emoji: "🍌" },
      { id: "fish", word: "fish", emoji: "🐟" }, { id: "tree", word: "tree", emoji: "🌳" },
      { id: "book", word: "book", emoji: "📕" }, { id: "shoe", word: "shoe", emoji: "👟" },
      { id: "cake", word: "cake", emoji: "🎂" }, { id: "milk", word: "milk", emoji: "🥛" },
      { id: "bird", word: "bird", emoji: "🐦" }, { id: "house", word: "house", emoji: "🏠" }
    ],
    [
      { id: "rainbow", word: "rainbow", emoji: "🌈" }, { id: "bicycle", word: "bicycle", emoji: "🚲" },
      { id: "flower", word: "flower", emoji: "🌻" }, { id: "sandwich", word: "sandwich", emoji: "🥪" },
      { id: "umbrella", word: "umbrella", emoji: "☂️" }, { id: "rocket", word: "rocket", emoji: "🚀" },
      { id: "elephant", word: "elephant", emoji: "🐘" }, { id: "giraffe", word: "giraffe", emoji: "🦒" },
      { id: "pencil", word: "pencil", emoji: "✏️" }, { id: "orange", word: "orange", emoji: "🍊" }
    ]
  ];

  export const FRUIT = ["🍎", "🍌", "🍓", "🍊", "🍇", "🍐"];
  export const FRUIT_NAMES = ["apples", "bananas", "strawberries", "oranges", "grapes", "pears"];
  export const SMALL_ANIMALS = ["🐥", "🐞", "🐟", "🐢", "🐰", "🐝"];
  export const SMALL_ANIMAL_NAMES = ["chicks", "ladybirds", "fish", "tortoises", "rabbits", "bees"];

  export interface Colour { id: string; name: string; hex: string; }
  export const COLOURS: Colour[] = [
    { id: "red", name: "red", hex: "#E53935" },
    { id: "blue", name: "blue", hex: "#1E73D8" },
    { id: "yellow", name: "yellow", hex: "#FFD12E" },
    { id: "green", name: "green", hex: "#2EA84A" },
    { id: "orange", name: "orange", hex: "#FB8C1E" },
    { id: "purple", name: "purple", hex: "#8E44AD" },
    { id: "pink", name: "pink", hex: "#F48FB1" },
    { id: "brown", name: "brown", hex: "#8D5A3B" },
    { id: "black", name: "black", hex: "#222222" },
    { id: "white", name: "white", hex: "#FFFFFF" }
  ];

  export const SHAPES = ["circle", "square", "triangle", "star", "heart", "rectangle", "oval", "diamond"];
  export const EMOTIONS = ["happy", "sad", "angry", "scared", "surprised", "tired"];

  export interface Step { id: string; label: string; emoji: string; }
  export const ROUTINES: Record<string, Step[]> = {
    handwashing: [
      { id: "tap", label: "Turn on the tap", emoji: "🚰" },
      { id: "wet", label: "Wet your hands", emoji: "💧" },
      { id: "soap", label: "Add soap", emoji: "🧼" },
      { id: "rub", label: "Rub, rub, rub", emoji: "👐" },
      { id: "rinse", label: "Rinse the soap off", emoji: "🫧" },
      { id: "dry", label: "Dry your hands", emoji: "🧻" }
    ],
    morning: [
      { id: "wake", label: "Wake up", emoji: "⏰" },
      { id: "wash", label: "Wash", emoji: "🚿" },
      { id: "dress", label: "Get dressed", emoji: "👕" },
      { id: "eat", label: "Eat breakfast", emoji: "🥣" },
      { id: "teeth", label: "Brush teeth", emoji: "🪥" },
      { id: "bag", label: "Take your bag", emoji: "🎒" }
    ]
  };
  /** Which steps are used at each level (always in correct relative order). */
  export const ROUTINE_LEVEL_STEPS: Record<string, string[][]> = {
    handwashing: [["wet", "soap", "dry"], ["wet", "soap", "rinse", "dry"], ["tap", "wet", "soap", "rub", "rinse", "dry"]],
    morning: [["wake", "dress", "bag"], ["wake", "dress", "eat", "bag"], ["wake", "wash", "dress", "eat", "teeth", "bag"]]
  };

  export const MEMORY_PICTURES = ["🐶", "🌟", "🍎", "🚗", "🌈", "🐠", "🎈", "🦋"];
}
