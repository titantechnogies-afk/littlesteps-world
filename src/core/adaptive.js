"use strict";
/*
 * Adaptive learning engine — transparent rules, no AI service, works offline.
 * It never scores intelligence, never diagnoses and never compares children.
 * Every decision returns a plain-language reason a caregiver can read.
 */
var LS;
(function (LS) {
    LS.HISTORY_LIMIT = 30;
    LS.WINDOW = 6; // rounds considered for a level change
    LS.LEVEL_UP_RATE = 0.8; // 80% first-try with few hints
    LS.LEVEL_DOWN_RATE = 0.34;
    function newGameProgress() {
        return { level: 1, lockedLevel: null, history: [], rounds: 0, sessions: 0, lastPlayed: 0 };
    }
    LS.newGameProgress = newGameProgress;
    function recordRound(p, r) {
        const history = p.history.concat([r]).slice(-LS.HISTORY_LIMIT);
        return Object.assign({}, p, { history, rounds: p.rounds + 1, lastPlayed: r.t });
    }
    LS.recordRound = recordRound;
    /** Called at the end of a session. Changes are gradual: at most one level at a time. */
    function decideLevel(p) {
        if (p.lockedLevel !== null) {
            return { level: p.lockedLevel, changed: 0, reason: `A caregiver set this game to level ${p.lockedLevel}.` };
        }
        const recent = p.history.filter(h => h.level === p.level).slice(-LS.WINDOW);
        if (recent.length < LS.WINDOW) {
            return { level: p.level, changed: 0, reason: `Still getting to know this game (${recent.length} of ${LS.WINDOW} practice rounds at this level).` };
        }
        const rate = recent.filter(h => h.firstTry).length / recent.length;
        const hints = recent.reduce((s, h) => s + h.hints, 0);
        if (rate >= LS.LEVEL_UP_RATE && hints <= 1 && p.level < 3) {
            return { level: p.level + 1, changed: 1, reason: `Most recent answers were right first time with few hints, so the next level was opened.` };
        }
        if (rate <= LS.LEVEL_DOWN_RATE && p.level > 1) {
            return { level: p.level - 1, changed: -1, reason: `Recent rounds needed several tries, so practice moved to an easier level for now.` };
        }
        return { level: p.level, changed: 0, reason: `Practising at level ${p.level}. This is a good level for now.` };
    }
    LS.decideLevel = decideLevel;
    function firstTryRate(p, last = LS.WINDOW) {
        const recent = p.history.slice(-last);
        if (!recent.length)
            return null;
        return recent.filter(h => h.firstTry).length / recent.length;
    }
    LS.firstTryRate = firstTryRate;
    /**
     * Suggest what to play next. Rules (all additive and explainable):
     *  +5 assigned by a caregiver
     *  +3 not tried yet (introduce new concepts progressively, easiest worlds first)
     *  +2 revision: recent first-try rate below 60%
     *  +1 not played for 3+ days (reinforce familiar concepts)
     *  +1 a favourite activity type (played most)
     *  -2 played in the last 10 minutes (variety, avoids repetition fatigue)
     */
    function recommend(progress, gameIds, assigned, now, limit = 3) {
        const DAY = 86400000;
        let favourite = "";
        let most = 0;
        for (const id of gameIds) {
            const g = progress[id];
            if (g && g.rounds > most) {
                most = g.rounds;
                favourite = id;
            }
        }
        const recs = gameIds.map((id, idx) => {
            const g = progress[id];
            const reasons = [];
            let score = 0;
            if (assigned.indexOf(id) >= 0) {
                score += 5;
                reasons.push("Chosen by a caregiver");
            }
            if (!g || g.rounds === 0) {
                score += 3 - idx * 0.01; // stable order: earlier catalogue entries first
                reasons.push("Something new to try");
            }
            else {
                const rate = firstTryRate(g);
                if (rate !== null && rate < 0.6) {
                    score += 2;
                    reasons.push("Good for more practice");
                }
                if (now - g.lastPlayed > 3 * DAY) {
                    score += 1;
                    reasons.push("Time for a reminder");
                }
                if (id === favourite && most > 0) {
                    score += 1;
                    reasons.push("A favourite");
                }
                if (now - g.lastPlayed < 10 * 60000) {
                    score -= 2;
                }
            }
            return { gameId: id, score, reasons };
        });
        return recs.sort((a, b) => b.score - a.score).slice(0, limit);
    }
    LS.recommend = recommend;
    /** Plain-language summary for the caregiver report. Never a score of the child. */
    function describeProgress(p) {
        if (!p || p.rounds === 0)
            return "Not tried yet.";
        const rate = firstTryRate(p);
        const pct = rate === null ? "" : `${Math.round(rate * 100)}% of the last ${Math.min(LS.WINDOW, p.history.length)} rounds were answered on the first try. `;
        return `${p.rounds} practice rounds, now at level ${p.level}. ${pct}This shows practice in this app only — it is not an assessment.`;
    }
    LS.describeProgress = describeProgress;
})(LS || (LS = {}));
