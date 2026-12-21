"use strict";
/*
 * Learner profiles and app state. Pure functions only — the UI persists the
 * result on the device. No date of birth, no photo, no surname is required.
 */
var LS;
(function (LS) {
    LS.STATE_VERSION = 1;
    function defaultSettings() {
        return {
            textSize: 2, contrast: false, reducedMotion: false, sound: true, voice: true, rate: 0.9,
            simplified: false, theme: "bright", companion: true, maxChoices: 4, language: "en"
        };
    }
    LS.defaultSettings = defaultSettings;
    function emptyState() {
        return { version: LS.STATE_VERSION, profiles: [], activeId: null };
    }
    LS.emptyState = emptyState;
    LS.AVATARS = ["🦊", "🐼", "🐯", "🐸", "🦄", "🐬", "🦁", "🐨", "🐙", "🦉"];
    LS.PIP_COLOURS = ["#3FA34D", "#4BA3E3", "#F29A38", "#9B6BD1", "#E85D8A"];
    LS.PIP_ACCESSORIES = ["none", "hat", "bow", "glasses", "crown"];
    function newProfile(name, avatar, now) {
        const clean = (name || "").trim().slice(0, 24) || "Explorer";
        return {
            id: "p" + now.toString(36) + Math.floor(Math.random() * 1e6).toString(36),
            name: clean, avatar: avatar || LS.AVATARS[0],
            pip: { colour: LS.PIP_COLOURS[0], accessory: "none" },
            settings: defaultSettings(), assigned: [], goals: "", progress: {}, words: {},
            garden: { flowers: 0, stars: 0, certificates: [] }, customCards: [],
            createdAt: now, activeMs: 0, sessionsSinceBreak: 0
        };
    }
    LS.newProfile = newProfile;
    function getProgress(p, gameId) {
        return p.progress[gameId] || LS.newGameProgress();
    }
    LS.getProgress = getProgress;
    /** Effective level: caregiver lock wins, otherwise the adaptive level. */
    function effectiveLevel(p, gameId) {
        const g = getProgress(p, gameId);
        return g.lockedLevel !== null ? g.lockedLevel : g.level;
    }
    LS.effectiveLevel = effectiveLevel;
    function applyRound(p, gameId, r, word) {
        const progress = Object.assign({}, p.progress);
        progress[gameId] = LS.recordRound(getProgress(p, gameId), r);
        const words = Object.assign({}, p.words);
        if (word)
            words[word] = (words[word] || 0) + 1;
        const garden = Object.assign({}, p.garden, { stars: p.garden.stars + 1 });
        return Object.assign({}, p, { progress, words, garden });
    }
    LS.applyRound = applyRound;
    function finishSession(p, gameId, worldId) {
        const g = getProgress(p, gameId);
        const decision = LS.decideLevel(g);
        const progress = Object.assign({}, p.progress);
        progress[gameId] = Object.assign({}, g, { level: g.lockedLevel !== null ? g.level : decision.level, sessions: g.sessions + 1 });
        const certs = p.garden.certificates.slice();
        let newCertificate = null;
        if (certs.indexOf(worldId) === -1) {
            certs.push(worldId);
            newCertificate = worldId;
        }
        const garden = { flowers: p.garden.flowers + 1, stars: p.garden.stars, certificates: certs };
        return {
            profile: Object.assign({}, p, { progress, garden, sessionsSinceBreak: p.sessionsSinceBreak + 1 }),
            decision, newCertificate
        };
    }
    LS.finishSession = finishSession;
    function setLevelLock(p, gameId, level) {
        const progress = Object.assign({}, p.progress);
        const g = getProgress(p, gameId);
        progress[gameId] = Object.assign({}, g, { lockedLevel: level === null ? null : LS.clampLevel(level) });
        return Object.assign({}, p, { progress });
    }
    LS.setLevelLock = setLevelLock;
    function butterflies(g) { return Math.floor(g.flowers / 5); }
    LS.butterflies = butterflies;
    // ---------- Reports ----------
    function csvCell(v) {
        const s = String(v);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    function progressCsv(p) {
        const rows = [["Learner", "Activity", "World", "Rounds", "Sessions", "Current level", "Caregiver lock", "First-try rate (last 6)", "Last played"]];
        for (const a of LS.playableActivities()) {
            const g = p.progress[a.id];
            if (!g)
                continue;
            const rate = LS.firstTryRate(g);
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
    LS.progressCsv = progressCsv;
    // ---------- Import / migration ----------
    function migrateState(raw) {
        if (!raw || typeof raw !== "object")
            return emptyState();
        const s = raw;
        if (!Array.isArray(s.profiles))
            return emptyState();
        const profiles = s.profiles
            .filter(p => p && typeof p === "object" && typeof p.id === "string")
            .map(p => {
            const base = newProfile(p.name, p.avatar, p.createdAt || Date.now());
            const merged = Object.assign(base, p);
            merged.settings = Object.assign(defaultSettings(), p.settings || {});
            merged.garden = Object.assign({ flowers: 0, stars: 0, certificates: [] }, p.garden || {});
            return merged;
        });
        const activeId = profiles.some(p => p.id === s.activeId) ? s.activeId : null;
        return { version: LS.STATE_VERSION, profiles, activeId };
    }
    LS.migrateState = migrateState;
})(LS || (LS = {}));
