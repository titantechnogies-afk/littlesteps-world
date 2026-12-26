/*
 * Communication board (AAC) vocabulary. Original LittleSteps picture cards —
 * clearly NOT Makaton. Always available; never locked behind progress.
 */
namespace LS {
  export interface AacCard {
    id: string;
    label: string;
    speak: string;
    emoji: string;
    cat: string;
    photo?: string;   // caregiver photo (data URL, stored on device only)
    audio?: string;   // caregiver recording (data URL, stored on device only)
    custom?: boolean;
  }

  export interface AacCategory { id: string; label: string; emoji: string; colour: string; }

  export const AAC_CATEGORIES: AacCategory[] = [
    { id: "quick", label: "Quick talk", emoji: "💬", colour: "#FFC845" },
    { id: "want", label: "I want", emoji: "🙋", colour: "#4BA3E3" },
    { id: "need", label: "I need", emoji: "🆘", colour: "#E58A2E" },
    { id: "feel", label: "I feel", emoji: "😊", colour: "#E85D8A" },
    { id: "chat", label: "Chat", emoji: "🗣️", colour: "#2F7FB8" },
    { id: "body", label: "My body", emoji: "🤕", colour: "#C2475B" },
    { id: "senses", label: "Too much", emoji: "🎧", colour: "#5E6FB5" },
    { id: "food", label: "Food", emoji: "🍞", colour: "#8BC34A" },
    { id: "drinks", label: "Drinks", emoji: "🥤", colour: "#26A69A" },
    { id: "people", label: "People", emoji: "👪", colour: "#7A5AA6" },
    { id: "places", label: "Places", emoji: "🏠", colour: "#C9542E" },
    { id: "activities", label: "Activities", emoji: "⚽", colour: "#3FA34D" },
    { id: "help", label: "Help", emoji: "🤝", colour: "#D9488F" },
    { id: "safety", label: "Safety", emoji: "🛑", colour: "#E53935" },
    { id: "mine", label: "My cards", emoji: "⭐", colour: "#3D4E9E" }
  ];

  function c(cat: string, id: string, emoji: string, label: string, speak?: string): AacCard {
    return { id: `${cat}-${id}`, cat, emoji, label, speak: speak || label };
  }

  /** An original, simple figure with a red spot, for body parts that have no clear emoji. */
  function bodyPic(x: number, y: number, back?: boolean): string {
    const line = 'fill="none" stroke="#C98F64" stroke-width="11" stroke-linecap="round"';
    return "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M38 44 22 63M62 44 78 63M44 72V92M56 72V92" ' + line + '/><rect x="34" y="37" width="32" height="38" rx="11" fill="#4BA3E3"/><circle cx="50" cy="20" r="16" fill="#C98F64"/>' +
      (back ? '<path d="M34 20a16 16 0 0 1 32 0v6a16 9 0 0 1-32 0z" fill="#3B2A20"/><path d="M50 42V70" stroke="#2B6FA3" stroke-width="3" stroke-dasharray="4 4"/>' : '<path d="M34 18a16 16 0 0 1 32 0q-16-9-32 0z" fill="#3B2A20"/><circle cx="44" cy="22" r="2.2" fill="#2B2340"/><circle cx="56" cy="22" r="2.2" fill="#2B2340"/>') +
      '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#E53935" fill-opacity=".85" stroke="#fff" stroke-width="3"/></svg>');
  }
  const BODY_SPOTS: Record<string, [number, number, boolean?]> = { head: [50, 8], chest: [50, 46], tummy: [50, 64], back: [50, 56, true], arm: [27, 57], leg: [44, 84] };
  export const AAC_CARDS: AacCard[] = [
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
    // Chat: talking is more than asking for things
    c("chat", "hello", "👋", "Hello"),
    c("chat", "pictures", "💬", "I talk with pictures", "I talk with pictures. Please give me time."),
    c("chat", "myturn", "🙋", "My turn"),
    c("chat", "yourturn", "👉", "Your turn"),
    c("chat", "look", "👀", "Look at this"),
    c("chat", "whatsthat", "❓", "What is that?"),
    c("chat", "like", "😍", "I like it"),
    c("chat", "dontlike", "🙁", "I don't like it"),
    c("chat", "funny", "😂", "That is funny"),
    c("chat", "notwhat", "🔄", "Not what I meant", "That is not what I meant."),
    c("chat", "wrong", "⚠️", "Something is wrong"),
    c("chat", "notsure", "🤷", "I don't know"),
    c("chat", "notonboard", "🔎", "It is not here", "The word I want is not on this board."),
    c("chat", "bye", "🚪", "Goodbye"),
    c("body", "hurts", "🤕", "It hurts here", "It hurts here:"),
    c("body", "head", "👤", "my head"),
    c("body", "ear", "👂", "my ear"),
    c("body", "eye", "👁️", "my eye"),
    c("body", "tooth", "🦷", "my tooth"),
    c("body", "mouth", "👄", "my mouth or throat"),
    c("body", "chest", "🫁", "my chest"),
    c("body", "tummy", "🫃", "my tummy"),
    c("body", "back", "🧍", "my back"),
    c("body", "arm", "💪", "my arm"),
    c("body", "hand", "✋", "my hand"),
    c("body", "leg", "🦵", "my leg"),
    c("body", "foot", "🦶", "my foot"),
    c("body", "privatepart", "🩲", "my private parts"),
    c("body", "little", "🤏", "a little"),
    c("body", "lot", "🆘", "a lot"),
    c("body", "sickfeel", "🤢", "I feel sick"),
    c("body", "itchy", "🐜", "It is itchy"),
    c("senses", "loud", "🔊", "Too loud", "It is too loud."),
    c("senses", "bright", "💡", "Too bright", "It is too bright."),
    c("senses", "people", "👥", "Too many people", "There are too many people."),
    c("senses", "smell", "👃", "Bad smell", "I don't like the smell."),
    c("senses", "clothes", "👕", "Clothes bother me", "My clothes are bothering me."),
    c("senses", "hot", "🥵", "Too hot", "I am too hot."),
    c("senses", "cold", "🥶", "Too cold", "I am too cold."),
    c("senses", "touch", "🙅", "Don't touch me", "Please don't touch me."),
    c("senses", "headphones", "🎧", "My headphones", "I want my headphones."),
    c("senses", "quietplace", "🤫", "A quiet place", "I want to go to a quiet place."),
    c("senses", "alone", "🧘", "Time alone", "I want some time alone."),
    c("senses", "squeeze", "🫂", "A tight hug", "I want a tight hug."),
    c("senses", "move", "🏃", "I need to move"),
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

  AAC_CARDS.forEach(x => { const spot = x.cat === "body" && BODY_SPOTS[x.id.slice(5)]; if (spot) x.photo = bodyPic(...spot); });

  export function cardsForCategory(cat: string, custom: AacCard[]): AacCard[] {
    const base = AAC_CARDS.filter(x => x.cat === cat);
    const mine = custom.filter(x => x.cat === cat || (cat === "mine" && x.custom));
    return cat === "mine" ? custom.slice() : base.concat(mine);
  }

  /** Joins the sentence strip into natural speech. */
  export function sentenceText(cards: AacCard[]): string {
    return cards.map(x => x.speak).join(" ").replace(/\s+/g, " ").trim();
  }

  export function makeCustomCard(label: string, speak: string, cat: string, emoji: string, photo?: string, audio?: string): AacCard {
    const clean = label.trim().slice(0, 40);
    if (!clean) throw new Error("A card needs a word");
    return {
      id: "custom-" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
      label: clean,
      speak: (speak || clean).trim().slice(0, 120),
      emoji: emoji || "⭐",
      cat: cat || "mine",
      photo, audio, custom: true
    };
  }
}
