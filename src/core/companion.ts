/*
 * Pip, the learning companion: approved scripted lines + local rules only.
 * No generative AI. Pip never asks for personal information, never keeps
 * secrets, never claims to be a real person, and always points to trusted adults.
 */
namespace LS {
  export type CompanionEvent =
    | "welcome" | "worldIntro" | "gameIntro" | "correct" | "tryAgain" | "hint"
    | "sessionDone" | "levelUp" | "breakTime" | "garden" | "talkBoard" | "goodbye";

  export const COMPANION_SCRIPT: Record<CompanionEvent, string[]> = {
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
  export const COMPANION_FORBIDDEN = [
    /what('?s| is) your (name|address|school|phone|password)/i,
    /where do you live/i,
    /secret/i,
    /don'?t tell/i,
    /i('?m| am) (a )?real (person|human|child)/i,
    /only friend/i,
    /hurry|quick(ly)?!|too slow|wrong!/i,
    /buy|pay|purchase|upgrade/i
  ];

  export interface CompanionState { lastIndex: Record<string, number>; }

  /** Rotates through lines so Pip does not repeat the same words every time. */
  export function companionLine(event: CompanionEvent, state: CompanionState, vars: Record<string, string> = {}): string {
    const lines = COMPANION_SCRIPT[event];
    const prev = state.lastIndex[event] === undefined ? -1 : state.lastIndex[event];
    const idx = (prev + 1) % lines.length;
    state.lastIndex[event] = idx;
    return lines[idx].replace(/\{(\w+)\}/g, (_m, k: string) => (vars[k] !== undefined ? vars[k] : ""));
  }

  /** Rule: suggest (never force) a break after 15 minutes of active play or 4 sessions. */
  export function shouldSuggestBreak(activeMs: number, sessionsSinceBreak: number): boolean {
    return activeMs >= 15 * 60000 || sessionsSinceBreak >= 4;
  }

  // ---------- Original interactive story ----------
  export interface StoryPage {
    text: string;
    photo?: string;
    scene: string[];      // emoji drawn into the illustrated scene
    choice?: { prompt: string; options: { label: string; emoji: string; next: number }[] };
    question?: { prompt: string; options: { label: string; emoji: string; correct: boolean }[] };
    next?: number;        // explicit next page (for branches)
  }

  export interface Story { id: string; title: string; pages: StoryPage[]; }

  export const STORY_PIP: Story = {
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

  export const STORY_TEETH: Story = {
    id: "story-teeth",
    title: "Kiki Brushes Her Teeth",
    pages: [
      { text: "It is bedtime. Kiki goes to the bathroom.", scene: ["🐦", "🛁", "🌙"] },
      { text: "Kiki gets her toothbrush and a little toothpaste.", scene: ["🐦", "🪥", "🧴"] },
      { text: "Brush, brush, brush! Up and down, all around.", scene: ["🐦", "😁", "✨"] },
      {
        text: "What does Kiki do next?", scene: ["🐦", "🪥"],
        question: { prompt: "What does Kiki do next?", options: [
          { label: "Spit and rinse", emoji: "💦", correct: true },
          { label: "Go to the park", emoji: "🛝", correct: false }
        ] }
      },
      { text: "Kiki spits and rinses. Her teeth are clean and shiny!", scene: ["🐦", "🦷", "⭐"] },
      { text: "Good night, Kiki. Good night, Pip.", scene: ["🐦", "🛏️", "🌙"] }
    ]
  };

  export const STORY_SHOP: Story = {
    id: "story-shop",
    title: "Pip Goes Shopping",
    pages: [
      { text: "Pip and Gran go to the shop.", scene: ["👵", "🛒", "🏪"] },
      { text: "Gran has a list. We need bread and milk.", scene: ["📝", "🍞", "🥛"] },
      {
        text: "Pip sees the bread. What does Pip do?", scene: ["🍞", "🛒"],
        choice: { prompt: "What does Pip do?", options: [
          { label: "Put it in the trolley", emoji: "🛒", next: 3 },
          { label: "Ask Gran first", emoji: "🙋", next: 4 }
        ] }
      },
      { text: "Pip puts the bread in the trolley. Well done, Pip!", scene: ["🍞", "🛒", "😊"], next: 5 },
      { text: "Pip asks, “This one, Gran?” Gran says, “Yes, thank you!”", scene: ["👵", "💬", "😊"], next: 5 },
      { text: "Now they find the milk. Then they pay and say thank you.", scene: ["🥛", "💳", "🙏"] },
      {
        text: "What did they buy?", scene: ["🛍️"],
        question: { prompt: "What did they buy?", options: [
          { label: "Bread and milk", emoji: "🍞", correct: true },
          { label: "A big ball", emoji: "⚽", correct: false }
        ] }
      },
      { text: "Shopping done! Pip helped Gran today.", scene: ["👵", "🛍️", "💛"] }
    ]
  };

  export const STORY_RAIN: Story = {
    id: "story-rain",
    title: "A Rainy Day Feeling",
    pages: [
      { text: "Pip wants to play outside. But it is raining.", scene: ["🌧️", "☔", "🏠"] },
      { text: "Pip feels sad. That is okay. Everyone feels sad sometimes.", scene: ["😢", "🌧️"] },
      {
        text: "What can Pip do?", scene: ["🏠", "🌧️"],
        choice: { prompt: "What can Pip do?", options: [
          { label: "Tell Mom how I feel", emoji: "💬", next: 3 },
          { label: "Play inside", emoji: "🧸", next: 4 }
        ] }
      },
      { text: "Pip says, “I feel sad.” Mom gives Pip a big hug.", scene: ["👩", "🫂", "💛"], next: 5 },
      { text: "Pip builds a tall tower with blocks. Fun!", scene: ["🧱", "🏗️", "😊"], next: 5 },
      { text: "Look! The rain stops. There is a rainbow.", scene: ["🌈", "☀️"] },
      {
        text: "How does Pip feel now?", scene: ["🌈"],
        question: { prompt: "How does Pip feel now?", options: [
          { label: "Happy", emoji: "😊", correct: true },
          { label: "Angry", emoji: "😠", correct: false }
        ] }
      },
      { text: "Feelings can change. Pip feels happy now!", scene: ["😊", "🌈", "🌷"] }
    ]
  };

  export const STORIES: Story[] = [STORY_PIP, STORY_TEETH, STORY_SHOP, STORY_RAIN];

  export function findStory(id: string): Story | undefined {
    for (const st of STORIES) if (st.id === id) return st;
    return undefined;
  }

  /** Personal stories written by caregivers: simple pages of text + picture. */
  export interface PersonalPage { text: string; emoji: string; photo?: string; }
  export interface PersonalStory { id: string; title: string; pages: PersonalPage[]; }

  export function personalToStory(ps: PersonalStory): Story {
    return { id: ps.id, title: ps.title, pages: ps.pages.map(pg => ({ text: pg.text, scene: pg.emoji ? [pg.emoji] : [], photo: pg.photo } as StoryPage)) };
  }

  export function makePersonalStory(title: string, pages: PersonalPage[]): PersonalStory {
    const t = title.trim().slice(0, 60);
    const clean = pages.map(pg => ({ text: pg.text.trim().slice(0, 200), emoji: (pg.emoji || "").trim().slice(0, 8), photo: pg.photo }))
      .filter(pg => pg.text || pg.photo);
    if (!t) throw new Error("A story needs a title");
    if (!clean.length) throw new Error("A story needs at least one page");
    return { id: "my-" + Date.now().toString(36) + Math.floor(Math.random() * 1e5).toString(36), title: t, pages: clean.slice(0, 20) };
  }
}
