/*
 * Learner profiles and app state. Pure functions only — the UI persists the
 * result on the device. No date of birth, no photo, no surname is required.
 */
namespace LS {
  export interface Settings {
    textSize: 1 | 2 | 3;
    contrast: boolean;
    reducedMotion: boolean;
    sound: boolean;
    voice: boolean;
    rate: number;          // speech rate 0.5..1.3
    simplified: boolean;   // simple list navigation instead of the map
    theme: "bright" | "calm";
    companion: boolean;
    maxChoices: 2 | 3 | 4;
    language: string;
    celebrate: boolean;    // confetti and clapping for right answers
    music: boolean;        // gentle original background music (on by default, easy to turn off)
    musicV2?: boolean;     // set once the new lullaby has been switched on for this learner
    scan: boolean;         // automatic switch scanning
    scanSeconds: number;   // time each item stays highlighted while scanning
    talkFirst: boolean;    // open the talk board first, for children who talk with pictures
    captions: boolean;     // write what Pip says on the screen
    hideSound: boolean;    // leave out games that need hearing
    hideFood: boolean;     // leave out games that are mostly about food
    easyRead: boolean;     // plain letters, more space
    steady: boolean;       // bigger buttons, ignore accidental double taps
    shortGames: boolean;   // about half the questions
    talkFew: boolean;      // the smaller talk board
    talkSmall: boolean;    // smaller cards, more on the screen
    supports: string[];    // "what helps this child" choices (needs, never a diagnosis)
  }

  export interface Garden { flowers: number; stars: number; certificates: string[]; }

  /** One picture step in My Day. */
  export interface DayStep { id: string; emoji: string; label: string; photo?: string; }

  export interface Profile {
    id: string;
    name: string;
    avatar: string;
    pip: { colour: string; accessory: string };
    settings: Settings;
    assigned: string[];
    goals: string;
    progress: Record<string, GameProgress>;
    words: Record<string, number>;
    garden: Garden;
    customCards: AacCard[];
    stories: PersonalStory[];
    createdAt: number;
    activeMs: number;
    sessionsSinceBreak: number;
    day?: { steps: DayStep[]; done: string[]; date: string }; // My Day; ticks clear when the date changes
  }

  export interface AppState { version: number; profiles: Profile[]; activeId: string | null; packs: ContentPack[]; }

  export const STATE_VERSION = 1;

  export function defaultSettings(): Settings {
    return {
      textSize: 2, contrast: false, reducedMotion: false, sound: true, voice: true, rate: 0.9,
      simplified: false, theme: "bright", companion: true, maxChoices: 4, language: "en",
      celebrate: true, music: true, musicV2: true, scan: false, scanSeconds: 2, talkFirst: false,
      captions: false, hideSound: false, hideFood: false, easyRead: false, steady: false, shortGames: false, talkFew: false, talkSmall: false, supports: []
    };
  }

  export function emptyState(): AppState {
    return { version: STATE_VERSION, profiles: [], activeId: null, packs: [] };
  }

  export const AVATARS = ["🦊", "🐼", "🐯", "🐸", "🦄", "🐬", "🦁", "🐨", "🐙", "🦉"];
  export const PIP_COLOURS = ["#3FA34D", "#4BA3E3", "#F29A38", "#9B6BD1", "#E85D8A"];
  export const PIP_ACCESSORIES = ["none", "hat", "bow", "glasses", "crown"];

  export function newProfile(name: string, avatar: string, now: number): Profile {
    const clean = (name || "").trim().slice(0, 24) || "Explorer";
    return {
      id: "p" + now.toString(36) + Math.floor(Math.random() * 1e6).toString(36),
      name: clean, avatar: avatar || AVATARS[0],
      pip: { colour: PIP_COLOURS[0], accessory: "none" },
      settings: defaultSettings(), assigned: [], goals: "", progress: {}, words: {},
      garden: { flowers: 0, stars: 0, certificates: [] }, customCards: [], stories: [],
      createdAt: now, activeMs: 0, sessionsSinceBreak: 0
    };
  }

  export function getProgress(p: Profile, gameId: string): GameProgress {
    return p.progress[gameId] || newGameProgress();
  }

  /** Effective level: caregiver lock wins, otherwise the adaptive level. */
  export function effectiveLevel(p: Profile, gameId: string): number {
    const g = getProgress(p, gameId);
    return g.lockedLevel !== null ? g.lockedLevel : g.level;
  }

  export function applyRound(p: Profile, gameId: string, r: RoundRecord, word?: string): Profile {
    const progress = Object.assign({}, p.progress);
    progress[gameId] = recordRound(getProgress(p, gameId), r);
    const words = Object.assign({}, p.words);
    if (word) words[word] = (words[word] || 0) + 1;
    const garden = Object.assign({}, p.garden, { stars: p.garden.stars + 1 });
    return Object.assign({}, p, { progress, words, garden });
  }

  export interface SessionResult { profile: Profile; decision: LevelDecision; newCertificate: string | null; }

  export function finishSession(p: Profile, gameId: string, worldId: string): SessionResult {
    const g = getProgress(p, gameId);
    const decision = decideLevel(g, maxLevel(gameId));
    const progress = Object.assign({}, p.progress);
    progress[gameId] = Object.assign({}, g, { level: g.lockedLevel !== null ? g.level : decision.level, sessions: g.sessions + 1 });
    const certs = p.garden.certificates.slice();
    let newCertificate: string | null = null;
    if (certs.indexOf(worldId) === -1) { certs.push(worldId); newCertificate = worldId; }
    const garden = { flowers: p.garden.flowers + 1, stars: p.garden.stars, certificates: certs };
    return {
      profile: Object.assign({}, p, { progress, garden, sessionsSinceBreak: p.sessionsSinceBreak + 1 }),
      decision, newCertificate
    };
  }

  export function setLevelLock(p: Profile, gameId: string, level: number | null): Profile {
    const progress = Object.assign({}, p.progress);
    const g = getProgress(p, gameId);
    progress[gameId] = Object.assign({}, g, { lockedLevel: level === null ? null : clampLevel(level, maxLevel(gameId)) });
    return Object.assign({}, p, { progress });
  }

  export function butterflies(g: Garden): number { return Math.floor(g.flowers / 5); }

  // ---------- Reports ----------
  function csvCell(v: string | number): string {
    const s = String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  export function progressCsv(p: Profile): string {
    const rows: (string | number)[][] = [["Learner", "Activity", "World", "Rounds", "Sessions", "Current level", "Caregiver lock", "First-try rate (last 6)", "Last played"]];
    for (const a of playableActivities()) {
      const g = p.progress[a.id];
      if (!g) continue;
      const rate = firstTryRate(g);
      rows.push([
        p.name, a.title, a.worldId, g.rounds, g.sessions, g.level,
        g.lockedLevel === null ? "" : g.lockedLevel,
        rate === null ? "" : Math.round(rate * 100) + "%",
        g.lastPlayed ? new Date(g.lastPlayed).toISOString().slice(0, 10) : ""
      ]);
    }
    rows.push([]);
    rows.push(["Words practised", "Times"]);
    Object.keys(p.words).sort().forEach(w => rows.push([w, p.words[w]]));
    return rows.map(r => r.map(csvCell).join(",")).join("\n");
  }

  // ---------- Import / migration ----------
  export function migrateState(raw: unknown): AppState {
    if (!raw || typeof raw !== "object") return emptyState();
    const s = raw as Partial<AppState>;
    if (!Array.isArray(s.profiles)) return emptyState();
    const profiles = s.profiles
      .filter(p => p && typeof p === "object" && typeof (p as Profile).id === "string")
      .map(p => {
        const base = newProfile((p as Profile).name, (p as Profile).avatar, (p as Profile).createdAt || Date.now());
        const merged = Object.assign(base, p);
        merged.settings = Object.assign(defaultSettings(), (p as Profile).settings || {});
        merged.garden = Object.assign({ flowers: 0, stars: 0, certificates: [] }, (p as Profile).garden || {});
        if (!Array.isArray(merged.stories)) merged.stories = [];
        if (!Array.isArray(merged.customCards)) merged.customCards = [];
        return merged;
      });
    const activeId = profiles.some(p => p.id === s.activeId) ? (s.activeId as string) : null;
    const packs: ContentPack[] = [];
    (Array.isArray(s.packs) ? s.packs : []).forEach(raw => { const c = validatePack(raw); if (c.ok && c.pack) packs.push(c.pack); });
    return { version: STATE_VERSION, profiles, activeId, packs };
  }
}
