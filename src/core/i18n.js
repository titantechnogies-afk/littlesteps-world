"use strict";
/*
 * Internationalisation. Interface text goes through t(). Language packs carry a
 * review status: only "approved" packs can be selected by families. Afrikaans and
 * isiZulu are registered but have no strings yet — they need human translators and
 * specialist review (no machine translation is shipped).
 */
var LS;
(function (LS) {
    const EN = {
        "app.name": "LittleSteps World",
        "app.tagline": "Every Child. Every Achievement. Every Possibility.",
        "who.title": "Who is learning today?",
        "who.add": "New explorer",
        "who.guest": "Play without a profile",
        "map.title": "Choose a world",
        "nav.home": "Map",
        "nav.talk": "Talk",
        "nav.garden": "Garden",
        "nav.grownups": "Grown-ups",
        "nav.back": "Back",
        "nav.pause": "Pause",
        "game.hint": "Help me",
        "game.repeat": "Hear again",
        "game.next": "Next",
        "game.again": "Play again",
        "game.done": "All done",
        "game.paused": "Paused",
        "game.resume": "Keep playing",
        "game.exit": "Stop",
        "world.forYou": "Pip suggests",
        "world.empty": "New games are growing here. Try another world!",
        "talk.title": "Talk board",
        "talk.speak": "Say it",
        "talk.clear": "Clear",
        "talk.undo": "Undo",
        "talk.close": "Close",
        "garden.title": "My garden",
        "gate.title": "For grown-ups",
        "gate.prompt": "Please answer to continue:",
        "gate.go": "Continue",
        "gate.cancel": "Cancel"
    };
    LS.LANGUAGES = [
        { code: "en", name: "English", dir: "ltr", review: "approved", strings: EN },
        { code: "af", name: "Afrikaans", dir: "ltr", review: "draft", strings: {} },
        { code: "zu", name: "isiZulu", dir: "ltr", review: "draft", strings: {} }
    ];
    function languagePack(code) {
        for (const l of LS.LANGUAGES)
            if (l.code === code)
                return l;
        return LS.LANGUAGES[0];
    }
    LS.languagePack = languagePack;
    function selectableLanguages() {
        return LS.LANGUAGES.filter(l => l.review === "approved");
    }
    LS.selectableLanguages = selectableLanguages;
    function t(code, key, vars = {}) {
        const pack = languagePack(code);
        const raw = pack.strings[key] !== undefined ? pack.strings[key] : EN[key] !== undefined ? EN[key] : key;
        return raw.replace(/\{(\w+)\}/g, (_m, k) => (vars[k] !== undefined ? vars[k] : ""));
    }
    LS.t = t;
    /** Keys missing from a pack — used by the translation workflow and tests. */
    function missingKeys(code) {
        const pack = languagePack(code);
        return Object.keys(EN).filter(k => pack.strings[k] === undefined);
    }
    LS.missingKeys = missingKeys;
})(LS || (LS = {}));
