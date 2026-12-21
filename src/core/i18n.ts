/*
 * Internationalisation. Interface text goes through t(). Language packs carry a
 * review status: only "approved" packs can be selected by families. Afrikaans and
 * isiZulu are registered but have no strings yet — they need human translators and
 * specialist review (no machine translation is shipped).
 */
namespace LS {
  export interface LanguagePack {
    code: string;
    name: string;      // name in its own language
    dir: "ltr" | "rtl";
    review: ReviewStatus;
    strings: Record<string, string>;
  }

  const EN: Record<string, string> = {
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

  export const LANGUAGES: LanguagePack[] = [
    { code: "en", name: "English", dir: "ltr", review: "approved", strings: EN },
    { code: "af", name: "Afrikaans", dir: "ltr", review: "draft", strings: {} },
    { code: "zu", name: "isiZulu", dir: "ltr", review: "draft", strings: {} }
  ];

  export function languagePack(code: string): LanguagePack {
    for (const l of LANGUAGES) if (l.code === code) return l;
    return LANGUAGES[0];
  }

  export function selectableLanguages(): LanguagePack[] {
    return LANGUAGES.filter(l => l.review === "approved");
  }

  export function t(code: string, key: string, vars: Record<string, string> = {}): string {
    const pack = languagePack(code);
    const raw = pack.strings[key] !== undefined ? pack.strings[key] : EN[key] !== undefined ? EN[key] : key;
    return raw.replace(/\{(\w+)\}/g, (_m, k: string) => (vars[k] !== undefined ? vars[k] : ""));
  }

  /** Keys missing from a pack — used by the translation workflow and tests. */
  export function missingKeys(code: string): string[] {
    const pack = languagePack(code);
    return Object.keys(EN).filter(k => pack.strings[k] === undefined);
  }
}
