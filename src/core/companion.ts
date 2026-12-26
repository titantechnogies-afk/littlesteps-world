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

  /**
   * Getting-ready stories: what may happen, what it may feel like and what the child can do.
   * Honest wording on purpose ("may sting", never "won't hurt"). Draft until specialists have reviewed them.
   */
  export const READY_STORIES: Story[] = [
    {
      id: "ready-doctor", title: "Going to the Doctor",
      pages: [
        { text: "Today we are going to the doctor. The doctor helps my body.", scene: ["🏥", "🧑‍⚕️"] },
        { text: "First, we wait. I can hold a toy or look at a book.", scene: ["🪑", "🧸"] },
        { text: "The doctor may listen to my chest. It can feel cold.", scene: ["🩺", "🫁"] },
        { text: "The doctor may look in my ears and my mouth.", scene: ["👂", "👄"] },
        { text: "Sometimes there is an injection. It may sting. Then it stops. I can squeeze a hand.", scene: ["💉", "🤝"] },
        { text: "I can say stop, or show the stop card, if I need a break.", scene: ["✋", "💬"] },
        { text: "When it is finished, we go home.", scene: ["🚗", "🏠"] }
      ]
    },
    {
      id: "ready-dentist", title: "Going to the Dentist",
      pages: [
        { text: "The dentist helps to look after my teeth.", scene: ["🦷", "🧑‍⚕️"] },
        { text: "I sit in a big chair. The chair can move.", scene: ["💺", "⬆️"] },
        { text: "There is a bright light. I can close my eyes or wear sunglasses.", scene: ["💡", "🕶️"] },
        { text: "I open my mouth. The dentist looks at my teeth.", scene: ["😮", "🦷"] },
        { text: "Some tools are loud. I can wear headphones.", scene: ["🔊", "🎧"] },
        { text: "I can lift my hand when I need a break.", scene: ["✋", "⏸️"] },
        { text: "When it is finished, I get up and we go home.", scene: ["🙂", "🏠"] }
      ]
    },
    {
      id: "ready-haircut", title: "Getting a Haircut",
      pages: [
        { text: "My hair is getting long. Today I am having a haircut.", scene: ["💇", "✂️"] },
        { text: "I sit on a chair. I may wear a big cape.", scene: ["🪑", "🧣"] },
        { text: "The scissors go snip, snip. Cutting hair does not hurt hair.", scene: ["✂️", "👂"] },
        { text: "Small hairs may feel itchy. Someone can brush them off.", scene: ["🐜", "🧹"] },
        { text: "If it is too much, I can ask for a break.", scene: ["✋", "⏸️"] },
        { text: "All done! I can look in the mirror.", scene: ["🪞", "🙂"] }
      ]
    },
    {
      id: "ready-waiting", title: "Waiting",
      pages: [
        { text: "Sometimes I have to wait. Waiting can be hard.", scene: ["⏳", "😐"] },
        { text: "I may wait at a shop, for a taxi, or for my turn.", scene: ["🛒", "🚐"] },
        { text: "I can look at my timer to see the time get smaller.", scene: ["⏱️", "👀"] },
        { text: "I can hold something I like, or count, or breathe.", scene: ["🧸", "🫧"] },
        { text: "Then the waiting is finished. I did it.", scene: ["✅", "🙂"] }
      ]
    },
    {
      id: "ready-loud", title: "Loud Noises",
      pages: [
        { text: "Some noises are very loud. Thunder, hooters and vacuum cleaners can be loud.", scene: ["⛈️", "🚗"] },
        { text: "A loud noise can make my body jump. That is okay.", scene: ["😨", "💓"] },
        { text: "I can cover my ears or put on my headphones.", scene: ["🙉", "🎧"] },
        { text: "I can go to a quiet place with someone I trust.", scene: ["🤫", "🧑"] },
        { text: "Loud noises stop. Then it is quiet again.", scene: ["🤫", "🙂"] }
      ]
    },
    {
      id: "ready-change", title: "When Plans Change",
      pages: [
        { text: "I had a plan for today. Now the plan is different.", scene: ["📅", "🔄"] },
        { text: "I may feel cross or worried. That is okay.", scene: ["😠", "😟"] },
        { text: "Someone can show me the new plan with pictures.", scene: ["🖼️", "👉"] },
        { text: "Some things stay the same. I still have the people who love me.", scene: ["👪", "💛"] },
        { text: "I can breathe slowly. Then we do the new plan, one step at a time.", scene: ["🫧", "👣"] }
      ]
    },
    {
      id: "ready-school", title: "A New Class",
      pages: [
        { text: "Soon I am going to a new class. New places can feel strange.", scene: ["🏫", "😟"] },
        { text: "There will be a teacher. The teacher is there to help me.", scene: ["🧑‍🏫", "🤝"] },
        { text: "There will be other children. I can wave, smile or just watch.", scene: ["🧒", "👋"] },
        { text: "I can show my talk board when I need something.", scene: ["💬", "🚽"] },
        { text: "When school is finished, I go home.", scene: ["🎒", "🏠"] }
      ]
    },
    {
      id: "ready-goodbye", title: "Saying Goodbye",
      pages: [
        { text: "Sometimes my grown-up has to go for a while.", scene: ["👋", "🚪"] },
        { text: "I may feel sad. I can have a hug first.", scene: ["😢", "🫂"] },
        { text: "Another grown-up stays with me.", scene: ["🧑", "🧒"] },
        { text: "I can play, eat and rest while I wait.", scene: ["🧸", "🍽️"] },
        { text: "Later, my grown-up plans to come back for me.", scene: ["🚪", "🙂"] }
      ]
    }
  ];

  export const STORIES: Story[] = [STORY_PIP, STORY_TEETH, STORY_SHOP, STORY_RAIN].concat(READY_STORIES);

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
