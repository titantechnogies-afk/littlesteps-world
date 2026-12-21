"use strict";
/*
 * Pip, the learning companion: approved scripted lines + local rules only.
 * No generative AI. Pip never asks for personal information, never keeps
 * secrets, never claims to be a real person, and always points to trusted adults.
 */
var LS;
(function (LS) {
    LS.COMPANION_SCRIPT = {
        welcome: ["Hello! I'm Pip. Let's explore together!", "Hi again! I'm happy to see you.", "Welcome back, explorer!"],
        worldIntro: ["Let's look around {world}!", "Welcome to {world}. Pick a game!"],
        gameIntro: ["Let's play {game}!", "{game}! Watch, then you try."],
        correct: ["Yes! Well done!", "You did it!", "Great job!", "Brilliant!", "That's right!"],
        tryAgain: ["Let's try again.", "Good try! Have another go.", "Nearly! Try one more time.", "That's okay. Let's look again."],
        hint: ["Here's a little help.", "Look where it's shining."],
        sessionDone: ["What great practice! A new flower grew in your garden.", "You worked so hard! Look at your garden grow."],
        levelUp: ["You're ready for something new!"],
        breakTime: ["We've played for a while. Shall we take a little break?", "Time to stretch? Wiggle your fingers and toes!"],
        garden: ["Look at all the flowers you've grown!", "Your garden grows every time you practise."],
        talkBoard: ["Tap a picture to say it.", "You can always talk to the grown-ups who look after you."],
        goodbye: ["Bye for now! See you soon."]
    };
    /** Phrases Pip must never say. Checked by automated tests against the whole script. */
    LS.COMPANION_FORBIDDEN = [
        /what('?s| is) your (name|address|school|phone|password)/i,
        /where do you live/i,
        /secret/i,
        /don'?t tell/i,
        /i('?m| am) (a )?real (person|human|child)/i,
        /only friend/i,
        /hurry|quick(ly)?!|too slow|wrong!/i,
        /buy|pay|purchase|upgrade/i
    ];
    /** Rotates through lines so Pip does not repeat the same words every time. */
    function companionLine(event, state, vars = {}) {
        const lines = LS.COMPANION_SCRIPT[event];
        const prev = state.lastIndex[event] === undefined ? -1 : state.lastIndex[event];
        const idx = (prev + 1) % lines.length;
        state.lastIndex[event] = idx;
        return lines[idx].replace(/\{(\w+)\}/g, (_m, k) => (vars[k] !== undefined ? vars[k] : ""));
    }
    LS.companionLine = companionLine;
    /** Rule: suggest (never force) a break after 15 minutes of active play or 4 sessions. */
    function shouldSuggestBreak(activeMs, sessionsSinceBreak) {
        return activeMs >= 15 * 60000 || sessionsSinceBreak >= 4;
    }
    LS.shouldSuggestBreak = shouldSuggestBreak;
    LS.STORY_PIP = {
        id: "story-pip",
        title: "Pip Finds a Friend",
        pages: [
            { text: "This is Pip. Pip lives in the Feelings Garden.", scene: ["🌷", "🌼", "🌱"] },
            { text: "One day Pip sees a little bird. The bird looks sad.", scene: ["🐦", "🌳"] },
            {
                text: "What should Pip do?", scene: ["🐦", "🌳"],
                choice: { prompt: "What should Pip do?", options: [
                        { label: "Say hello", emoji: "👋", next: 3 },
                        { label: "Share a snack", emoji: "🍎", next: 4 }
                    ] }
            },
            { text: "Pip says hello. The bird smiles. Hello is a kind word!", scene: ["👋", "🐦", "😊"], next: 5 },
            { text: "Pip shares an apple. The bird smiles. Sharing is kind!", scene: ["🍎", "🐦", "😊"], next: 5 },
            { text: "The bird is called Kiki. Now Pip and Kiki are friends.", scene: ["🐦", "💛", "🌈"] },
            {
                text: "How does Kiki feel now?", scene: ["🐦", "🌈"],
                question: { prompt: "How does Kiki feel now?", options: [
                        { label: "Happy", emoji: "😊", correct: true },
                        { label: "Sad", emoji: "😢", correct: false }
                    ] }
            },
            { text: "The end. You can be a kind friend too!", scene: ["⭐", "🌷", "⭐"] }
        ]
    };
})(LS || (LS = {}));
