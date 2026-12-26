/*
 * Adaptive learning engine — transparent rules, no AI service, works offline.
 * It never scores intelligence, never diagnoses and never compares children.
 * Every decision returns a plain-language reason a caregiver can read.
 */
namespace LS {
  export interface RoundRecord {
    t: number;          // timestamp
    firstTry: boolean;  // answered correctly on the first attempt
    attempts: number;   // total attempts in the round
    hints: number;      // hints used
    level: number;
  }

  export interface GameProgress {
    level: number;
    lockedLevel: number | null; // caregiver override
    history: RoundRecord[];     // last N rounds, newest last
    rounds: number;
    sessions: number;
    lastPlayed: number;
  }

  export const HISTORY_LIMIT = 30;
  export const WINDOW = 6;            // rounds considered for a level change
  export const LEVEL_UP_RATE = 0.8;   // 80% first-try with few hints
  export const LEVEL_DOWN_RATE = 0.34;

  export function newGameProgress(): GameProgress {
    return { level: 1, lockedLevel: null, history: [], rounds: 0, sessions: 0, lastPlayed: 0 };
  }

  export function recordRound(p: GameProgress, r: RoundRecord): GameProgress {
    const history = p.history.concat([r]).slice(-HISTORY_LIMIT);
    return Object.assign({}, p, { history, rounds: p.rounds + 1, lastPlayed: r.t });
  }

  export interface LevelDecision { level: number; changed: -1 | 0 | 1; reason: string; }

  /** Called at the end of a session. Changes are gradual: at most one level at a time. */
  export function decideLevel(p: GameProgress, max = 3): LevelDecision {
    if (p.lockedLevel !== null) {
      return { level: p.lockedLevel, changed: 0, reason: `A caregiver set this game to level ${p.lockedLevel}.` };
    }
    const recent = p.history.filter(h => h.level === p.level).slice(-WINDOW);
    if (recent.length < WINDOW) {
      return { level: p.level, changed: 0, reason: `Still getting to know this game (${recent.length} of ${WINDOW} practice rounds at this level).` };
    }
    const rate = recent.filter(h => h.firstTry).length / recent.length;
    const hints = recent.reduce((s, h) => s + h.hints, 0);
    if (rate >= LEVEL_UP_RATE && hints <= 1 && p.level < max) {
      return { level: p.level + 1, changed: 1, reason: `Most recent answers were right first time with few hints, so the next level was opened.` };
    }
    if (rate <= LEVEL_DOWN_RATE && p.level > 1) {
      return { level: p.level - 1, changed: -1, reason: `Recent rounds needed several tries, so practice moved to an easier level for now.` };
    }
    return { level: p.level, changed: 0, reason: `Practising at level ${p.level}. This is a good level for now.` };
  }

  export function firstTryRate(p: GameProgress, last = WINDOW): number | null {
    const recent = p.history.slice(-last);
    if (!recent.length) return null;
    return recent.filter(h => h.firstTry).length / recent.length;
  }

  export interface Recommendation { gameId: string; score: number; reasons: string[]; }

  /**
   * Suggest what to play next. Rules (all additive and explainable):
   *  +5 assigned by a caregiver
   *  +3 not tried yet (introduce new concepts progressively, easiest worlds first)
   *  +2 revision: recent first-try rate below 60%
   *  +1 not played for 3+ days (reinforce familiar concepts)
   *  +1 a favourite activity type (played most)
   *  -2 played in the last 10 minutes (variety, avoids repetition fatigue)
   */
  export function recommend(
    progress: Record<string, GameProgress>, gameIds: string[], assigned: string[], now: number, limit = 3
  ): Recommendation[] {
    const DAY = 86400000;
    let favourite = "";
    let most = 0;
    for (const id of gameIds) {
      const g = progress[id];
      if (g && g.rounds > most) { most = g.rounds; favourite = id; }
    }
    const recs = gameIds.map((id, idx) => {
      const g = progress[id];
      const reasons: string[] = [];
      let score = 0;
      if (assigned.indexOf(id) >= 0) { score += 5; reasons.push("Chosen by a caregiver"); }
      if (!g || g.rounds === 0) {
        score += 3 - idx * 0.01; // stable order: earlier catalogue entries first
        reasons.push("Something new to try");
      } else {
        const rate = firstTryRate(g);
        if (rate !== null && rate < 0.6) { score += 2; reasons.push("Good for more practice"); }
        if (now - g.lastPlayed > 3 * DAY) { score += 1; reasons.push("Time for a reminder"); }
        if (id === favourite && most > 0) { score += 1; reasons.push("A favourite"); }
        if (now - g.lastPlayed < 10 * 60000) { score -= 2; }
      }
      return { gameId: id, score, reasons };
    });
    return recs.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  /** Plain-language summary for the caregiver report. Never a score of the child. */
  export function describeProgress(p: GameProgress | undefined): string {
    if (!p || p.rounds === 0) return "Not tried yet.";
    const rate = firstTryRate(p);
    const pct = rate === null ? "" : `${Math.round(rate * 100)}% of the last ${Math.min(WINDOW, p.history.length)} rounds were answered on the first try. `;
    return `${p.rounds} practice rounds, now at level ${p.level}. ${pct}This shows practice in this app only — it is not an assessment.`;
  }
}
