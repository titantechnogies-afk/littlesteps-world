"use strict";
/*
 * Educational content and catalogue.
 * Every activity follows the governance schema in docs/EDUCATIONAL_CURRICULUM.md.
 * All pictures are Unicode emoji rendered by the device font or original SVG drawn
 * by the app. None of it is Makaton material.
 */
var LS;
(function (LS) {
    LS.WORLDS = [
        { id: "forest", name: "Communication Forest", short: "Forest", colour: "#3FA34D", icon: "🌳", blurb: "Words, pictures and talking", x: 18, y: 20 },
        { id: "numbers", name: "Numbers Island", short: "Numbers", colour: "#4BA3E3", icon: "🏝️", blurb: "Counting, shapes and colours", x: 50, y: 13 },
        { id: "story", name: "Storybook Kingdom", short: "Stories", colour: "#7A5AA6", icon: "🏰", blurb: "Letters, sounds and stories", x: 82, y: 22 },
        { id: "village", name: "Independence Village", short: "Village", colour: "#E58A2E", icon: "🏡", blurb: "Everyday routines", x: 72, y: 42 },
        { id: "feelings", name: "Feelings Garden", short: "Feelings", colour: "#E85D8A", icon: "🌷", blurb: "Feelings and friends", x: 40, y: 38 },
        { id: "galaxy", name: "Discovery Galaxy", short: "Galaxy", colour: "#3D4E9E", icon: "🪐", blurb: "Memory and puzzles", x: 12, y: 50 },
        { id: "creative", name: "Creative Wonderland", short: "Create", colour: "#D9488F", icon: "🎨", blurb: "Draw, paint and play music", x: 28, y: 70 },
        { id: "animals", name: "Animal Adventure", short: "Animals", colour: "#8A6B3E", icon: "🦒", blurb: "Animals and their homes", x: 58, y: 64 },
        { id: "park", name: "Movement & Play Park", short: "Park", colour: "#2E9C8F", icon: "🛝", blurb: "Touch, trace and move", x: 86, y: 70 },
        { id: "myworld", name: "My World", short: "My World", colour: "#C9542E", icon: "🌍", blurb: "People, places and weather", x: 52, y: 88 }
    ];
    const A11Y_TAP = ["Tap or press Enter/Space on any card", "Works with keyboard and switch scanning (sequential focus)", "No time limits", "Spoken prompt is also shown as text"];
    function act(number, id, title, worldId, engine, objective, category, status, extra = {}) {
        return Object.assign({
            id, number, title, worldId, engine, objective, category,
            levels: 3,
            resources: ["emoji-system-font", "speech-synthesis"],
            instructions: "",
            accessibility: A11Y_TAP,
            languages: ["en"],
            version: "0.1.0",
            assets: ["asset-emoji-system", "asset-ui-original"],
            review: "draft",
            specialistApproved: false,
            status
        }, extra);
    }
    /** The 50-game catalogue from the brief. Status is honest and updated by hand. */
    LS.CATALOGUE = [
        act(1, "animal-sounds", "Animal Sound Match", "animals", "choice", "Link an animal to the sound it makes", "Listening & vocabulary", "tested", { instructions: "Listen to the sound. Tap the animal that makes it." }),
        act(2, "picture-word", "Picture & Word", "forest", "choice", "Match a written and spoken word to its picture", "Vocabulary & early reading", "tested", { instructions: "Listen to the word. Tap the matching picture." }),
        act(3, "object-recognition", "What Is It?", "forest", "choice", "Name everyday objects", "Vocabulary", "planned"),
        act(4, "vocab-puzzles", "Word Puzzles", "forest", "choice", "Group everyday words by category", "Vocabulary", "planned"),
        act(5, "sentence-builder-game", "Sentence Builder Game", "forest", "sequence", "Put picture words in order to make a sentence", "Communication", "planned"),
        act(6, "sign-picture", "Sign to Picture (licensed signs only)", "forest", "choice", "Match an authorised sign video to a picture", "Signing", "planned", { assets: ["asset-makaton-placeholder"] }),
        act(7, "number-find", "Find the Number", "numbers", "choice", "Recognise written numerals", "Number", "tested", { instructions: "Listen to the number. Tap it." }),
        act(8, "count-animals", "Count the Animals", "numbers", "choice", "Count a small group of objects", "Number", "tested", { instructions: "Count the animals. Tap how many." }),
        act(9, "count-fruit", "Count the Fruit", "numbers", "choice", "Count a small group of objects", "Number", "tested", { instructions: "Count the fruit. Tap how many." }),
        act(10, "shape-find", "Shape Finder", "numbers", "choice", "Recognise and name 2D shapes", "Shape", "tested", { instructions: "Listen to the shape name. Tap that shape." }),
        act(11, "colour-find", "Colour Finder", "numbers", "choice", "Recognise and name colours", "Colour", "tested", { instructions: "Listen to the colour. Tap it.", accessibility: A11Y_TAP.concat(["Each colour patch shows its name on hint, for children with colour vision differences"]) }),
        act(12, "pattern-next", "What Comes Next?", "galaxy", "choice", "Continue a repeating pattern", "Patterns & logic", "tested", { instructions: "Look at the pattern. Tap what comes next." }),
        act(13, "add-objects", "Adding Up", "numbers", "choice", "Add two small groups using pictures", "Number", "tested", { instructions: "Count both groups together. Tap the total." }),
        act(14, "take-away", "Taking Away", "numbers", "choice", "Subtract from a small group using pictures", "Number", "planned"),
        act(15, "supermarket", "Virtual Supermarket", "village", "choice", "Choose items from a shopping list", "Life skills & money", "planned"),
        act(16, "letter-find", "Letter Finder", "story", "choice", "Recognise letters of the alphabet", "Literacy", "tested", { instructions: "Listen to the letter. Tap it." }),
        act(17, "letter-trace", "Letter Tracing", "story", "draw", "Form letters with a finger", "Literacy & fine motor", "planned"),
        act(18, "phonics-match", "Sound Match", "story", "choice", "Match a letter sound to a picture", "Phonics", "planned"),
        act(19, "word-building", "Word Building", "story", "sequence", "Build short words from letters", "Spelling", "planned"),
        act(20, "sight-words", "Sight Words", "story", "choice", "Recognise common sight words", "Reading", "planned"),
        act(21, "story-pip", "Story: Pip Finds a Friend", "story", "story", "Follow and take part in a short story", "Reading & comprehension", "tested", { instructions: "Listen to each page. Tap words to hear them. Choose what happens." }),
        act(22, "story-sequence", "Story Order", "story", "sequence", "Put story pictures in order", "Comprehension", "planned"),
        act(23, "memory-pictures", "Picture Memory", "galaxy", "memory", "Remember where matching pictures are", "Memory & attention", "tested", { instructions: "Turn over two cards. Find the pairs. Take as long as you like." }),
        act(24, "memory-numbers", "Number Memory", "galaxy", "memory", "Match numerals to quantities from memory", "Memory & number", "planned"),
        act(25, "sound-recognition", "What's That Sound?", "galaxy", "choice", "Identify everyday sounds", "Listening", "planned"),
        act(26, "hidden-objects", "Hidden Objects", "galaxy", "choice", "Find objects in a scene", "Attention", "planned"),
        act(27, "jigsaw", "Jigsaw Puzzles", "galaxy", "choice", "Complete simple picture puzzles", "Spatial reasoning", "planned"),
        act(28, "object-sorting", "Sorting Fun", "galaxy", "choice", "Sort objects into groups", "Classification", "planned"),
        act(29, "sequence-complete", "Finish the Sequence", "galaxy", "choice", "Complete number and picture sequences", "Logic", "planned"),
        act(30, "spot-difference", "Spot the Difference", "galaxy", "choice", "Notice differences between pictures", "Attention", "planned"),
        act(31, "emotion-find", "How Do They Feel?", "feelings", "choice", "Recognise feelings from faces", "Emotional understanding", "tested", { instructions: "Listen to the feeling. Tap the face that shows it." }),
        act(32, "expression-match", "Face Match", "feelings", "choice", "Match two faces showing the same feeling", "Emotional understanding", "planned"),
        act(33, "social-choices", "What Would You Do?", "feelings", "choice", "Choose kind and safe responses", "Social skills", "planned"),
        act(34, "morning-routine", "My Morning", "village", "sequence", "Order the steps of a morning routine", "Routines", "tested", { instructions: "Tap the pictures in the order you do them." }),
        act(35, "dressing", "Getting Dressed", "village", "sequence", "Order clothing steps", "Independence", "planned"),
        act(36, "tooth-brushing", "Brush Your Teeth", "village", "sequence", "Practise tooth-brushing steps", "Hygiene", "planned"),
        act(37, "handwashing", "Wash Your Hands", "village", "sequence", "Order the steps for washing hands", "Hygiene", "tested", { instructions: "Tap the pictures in the right order." }),
        act(38, "school-bag", "Pack My School Bag", "village", "choice", "Choose what goes in a school bag", "Independence", "planned"),
        act(39, "safety-signals", "Safety Signs", "village", "choice", "Recognise everyday safety signals", "Safety", "planned"),
        act(40, "asking-help", "Asking for Help", "feelings", "choice", "Practise asking a trusted adult for help", "Safety & communication", "planned"),
        act(41, "virtual-keyboard", "Music Keyboard", "creative", "draw", "Explore musical notes", "Music", "planned"),
        act(42, "rhythm-match", "Rhythm Match", "creative", "choice", "Copy a simple rhythm (untimed scoring)", "Music", "planned"),
        act(43, "instruments", "Meet the Instruments", "creative", "choice", "Recognise musical instruments", "Music", "planned"),
        act(44, "free-drawing", "Drawing Studio", "creative", "draw", "Express ideas through drawing", "Creativity & fine motor", "implemented", { instructions: "Pick a colour and draw with your finger." }),
        act(45, "colouring", "Colouring Pages", "creative", "draw", "Colour original line art", "Creativity", "planned"),
        act(46, "finger-trace", "Finger Tracing", "park", "draw", "Follow paths with a finger", "Fine motor", "planned"),
        act(47, "habitats", "Animal Homes", "animals", "choice", "Match animals to habitats", "Science", "planned"),
        act(48, "weather", "What's the Weather?", "myworld", "choice", "Recognise weather types", "World knowledge", "planned"),
        act(49, "community-helpers", "Community Helpers", "myworld", "choice", "Recognise people who help us", "Community", "planned"),
        act(50, "transport", "Ways to Travel", "myworld", "choice", "Match transport to where it travels", "World knowledge", "planned")
    ];
    function playableActivities() {
        return LS.CATALOGUE.filter(a => a.status === "implemented" || a.status === "tested" || a.status === "validated");
    }
    LS.playableActivities = playableActivities;
    function activitiesForWorld(worldId) {
        return playableActivities().filter(a => a.worldId === worldId);
    }
    LS.activitiesForWorld = activitiesForWorld;
    function findActivity(id) {
        for (const a of LS.CATALOGUE)
            if (a.id === id)
                return a;
        return undefined;
    }
    LS.findActivity = findActivity;
    LS.ANIMALS = [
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
    LS.WORDS = [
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
    LS.FRUIT = ["🍎", "🍌", "🍓", "🍊", "🍇", "🍐"];
    LS.FRUIT_NAMES = ["apples", "bananas", "strawberries", "oranges", "grapes", "pears"];
    LS.SMALL_ANIMALS = ["🐥", "🐞", "🐟", "🐢", "🐰", "🐝"];
    LS.SMALL_ANIMAL_NAMES = ["chicks", "ladybirds", "fish", "tortoises", "rabbits", "bees"];
    LS.COLOURS = [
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
    LS.SHAPES = ["circle", "square", "triangle", "star", "heart", "rectangle", "oval", "diamond"];
    LS.EMOTIONS = ["happy", "sad", "angry", "scared", "surprised", "tired"];
    LS.ROUTINES = {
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
    LS.ROUTINE_LEVEL_STEPS = {
        handwashing: [["wet", "soap", "dry"], ["wet", "soap", "rinse", "dry"], ["tap", "wet", "soap", "rub", "rinse", "dry"]],
        morning: [["wake", "dress", "bag"], ["wake", "dress", "eat", "bag"], ["wake", "wash", "dress", "eat", "teeth", "bag"]]
    };
    LS.MEMORY_PICTURES = ["🐶", "🌟", "🍎", "🚗", "🌈", "🐠", "🎈", "🦋"];
})(LS || (LS = {}));
