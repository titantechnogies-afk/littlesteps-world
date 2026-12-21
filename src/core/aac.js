"use strict";
/*
 * Communication board (AAC) vocabulary. Original LittleSteps picture cards —
 * clearly NOT Makaton. Always available; never locked behind progress.
 */
var LS;
(function (LS) {
    LS.AAC_CATEGORIES = [
        { id: "quick", label: "Quick talk", emoji: "💬", colour: "#FFC845" },
        { id: "want", label: "I want", emoji: "🙋", colour: "#4BA3E3" },
        { id: "need", label: "I need", emoji: "🆘", colour: "#E58A2E" },
        { id: "feel", label: "I feel", emoji: "😊", colour: "#E85D8A" },
        { id: "food", label: "Food", emoji: "🍞", colour: "#8BC34A" },
        { id: "drinks", label: "Drinks", emoji: "🥤", colour: "#26A69A" },
        { id: "people", label: "People", emoji: "👪", colour: "#7A5AA6" },
        { id: "places", label: "Places", emoji: "🏠", colour: "#C9542E" },
        { id: "activities", label: "Activities", emoji: "⚽", colour: "#3FA34D" },
        { id: "help", label: "Help", emoji: "🤝", colour: "#D9488F" },
        { id: "safety", label: "Safety", emoji: "🛑", colour: "#E53935" },
        { id: "mine", label: "My cards", emoji: "⭐", colour: "#3D4E9E" }
    ];
    function c(cat, id, emoji, label, speak) {
        return { id: `${cat}-${id}`, cat, emoji, label, speak: speak || label };
    }
    LS.AAC_CARDS = [
        // Quick talk: the core phrases from the brief, spoken as whole sentences
        c("quick", "yes", "👍", "Yes"),
        c("quick", "no", "👎", "No"),
        c("quick", "stop", "✋", "Stop"),
        c("quick", "help", "🙏", "I need help"),
        c("quick", "hungry", "🍽️", "I am hungry"),
        c("quick", "thirsty", "🥤", "I am thirsty"),
        c("quick", "toilet", "🚽", "I need the toilet"),
        c("quick", "break", "⏸️", "I need a break"),
        c("quick", "dontknow", "🤔", "I don't understand"),
        c("quick", "play", "🧸", "I want to play"),
        c("quick", "home", "🏠", "I want to go home"),
        c("quick", "uncomfortable", "😣", "I am uncomfortable"),
        c("quick", "happy", "😊", "I am happy"),
        c("quick", "sad", "😢", "I am sad"),
        c("quick", "scared", "😨", "I am scared"),
        c("quick", "tired", "😴", "I am tired"),
        // Sentence starters
        c("want", "iwant", "🙋", "I want"),
        c("want", "more", "➕", "more"),
        c("want", "finished", "✅", "finished"),
        c("want", "play", "🧸", "to play"),
        c("want", "go", "🚶", "to go"),
        c("want", "that", "👉", "that"),
        c("need", "ineed", "🆘", "I need"),
        c("need", "toilet", "🚽", "the toilet"),
        c("need", "help", "🤝", "help"),
        c("need", "break", "⏸️", "a break"),
        c("need", "hug", "🤗", "a hug"),
        c("need", "quiet", "🤫", "quiet"),
        c("feel", "ifeel", "🫶", "I feel"),
        c("feel", "happy", "😊", "happy"),
        c("feel", "sad", "😢", "sad"),
        c("feel", "angry", "😠", "angry"),
        c("feel", "scared", "😨", "scared"),
        c("feel", "tired", "😴", "tired"),
        c("feel", "sick", "🤒", "sick"),
        c("feel", "excited", "🤩", "excited"),
        c("food", "bread", "🍞", "bread"),
        c("food", "apple", "🍎", "an apple"),
        c("food", "banana", "🍌", "a banana"),
        c("food", "rice", "🍚", "rice"),
        c("food", "pap", "🥣", "porridge"),
        c("food", "chicken", "🍗", "chicken"),
        c("food", "egg", "🥚", "an egg"),
        c("food", "snack", "🍪", "a snack"),
        c("drinks", "water", "💧", "water"),
        c("drinks", "milk", "🥛", "milk"),
        c("drinks", "juice", "🧃", "juice"),
        c("drinks", "tea", "🍵", "tea"),
        c("people", "mom", "👩", "Mom"),
        c("people", "dad", "👨", "Dad"),
        c("people", "gran", "👵", "Granny"),
        c("people", "teacher", "🧑‍🏫", "teacher"),
        c("people", "friend", "🧒", "my friend"),
        c("people", "me", "🙂", "me"),
        c("places", "home", "🏠", "home"),
        c("places", "school", "🏫", "school"),
        c("places", "park", "🌳", "the park"),
        c("places", "shop", "🛒", "the shop"),
        c("places", "outside", "☀️", "outside"),
        c("places", "bed", "🛏️", "bed"),
        c("activities", "music", "🎵", "music"),
        c("activities", "draw", "🖍️", "drawing"),
        c("activities", "ball", "⚽", "ball"),
        c("activities", "tv", "📺", "TV"),
        c("activities", "swim", "🏊", "swimming"),
        c("activities", "book", "📖", "a story"),
        c("help", "help", "🤝", "Help me please"),
        c("help", "again", "🔁", "Again please"),
        c("help", "show", "👀", "Show me"),
        c("help", "wait", "⏳", "Wait please"),
        c("help", "slow", "🐢", "Slower please"),
        c("help", "thanks", "💛", "Thank you"),
        c("safety", "stop", "✋", "Stop"),
        c("safety", "no", "🙅", "No, I don't want that"),
        c("safety", "hurt", "🤕", "It hurts"),
        c("safety", "lost", "😟", "I am lost"),
        c("safety", "adult", "🧑", "I want a grown-up I trust"),
        c("safety", "private", "🚫", "That is private")
    ];
    function cardsForCategory(cat, custom) {
        const base = LS.AAC_CARDS.filter(x => x.cat === cat);
        const mine = custom.filter(x => x.cat === cat || (cat === "mine" && x.custom));
        return cat === "mine" ? custom.slice() : base.concat(mine);
    }
    LS.cardsForCategory = cardsForCategory;
    /** Joins the sentence strip into natural speech. */
    function sentenceText(cards) {
        return cards.map(x => x.speak).join(" ").replace(/\s+/g, " ").trim();
    }
    LS.sentenceText = sentenceText;
    function makeCustomCard(label, speak, cat, emoji, photo, audio) {
        const clean = label.trim().slice(0, 40);
        if (!clean)
            throw new Error("A card needs a word");
        return {
            id: "custom-" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
            label: clean,
            speak: (speak || clean).trim().slice(0, 120),
            emoji: emoji || "⭐",
            cat: cat || "mine",
            photo, audio, custom: true
        };
    }
    LS.makeCustomCard = makeCustomCard;
})(LS || (LS = {}));
