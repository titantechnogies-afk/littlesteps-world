/*
 * Downloadable content packs: extra talk cards and stories delivered as one JSON file.
 * Packs are versioned, validated, and stored on the device; a newer version replaces
 * an older one, an older version never overwrites a newer one.
 */
namespace LS {
  export interface ContentPack {
    format: "littlesteps-pack";
    id: string;          // reverse-domain style, e.g. "za.titantech.everyday"
    version: number;     // integer, increases with each release
    title: string;
    language: string;
    region: string;
    review: ReviewStatus;
    publisher: string;
    licence: string;
    cards: AacCard[];
    stories: PersonalStory[];
  }

  export interface PackCheck { ok: boolean; problems: string[]; pack?: ContentPack; }

  const ID_RE = /^[a-z0-9]+(\.[a-z0-9-]+)+$/;

  export function validatePack(raw: unknown): PackCheck {
    const problems: string[] = [];
    if (!raw || typeof raw !== "object") return { ok: false, problems: ["Not a pack file"] };
    const r = raw as Record<string, unknown>;
    if (r.format !== "littlesteps-pack") problems.push("Not a LittleSteps content pack");
    if (typeof r.id !== "string" || !ID_RE.test(r.id)) problems.push("Pack id is missing or invalid");
    if (typeof r.version !== "number" || r.version < 1 || Math.floor(r.version) !== r.version) problems.push("Pack version must be a whole number");
    if (typeof r.title !== "string" || !r.title.trim()) problems.push("Pack title is missing");
    if (typeof r.licence !== "string" || !r.licence.trim()) problems.push("Pack licence is missing");
    const cards = Array.isArray(r.cards) ? r.cards : [];
    const stories = Array.isArray(r.stories) ? r.stories : [];
    if (!cards.length && !stories.length) problems.push("Pack has no cards or stories");
    if (cards.length > 500 || stories.length > 50) problems.push("Pack is too large");
    const catIds = AAC_CATEGORIES.map(c => c.id);
    const cleanCards: AacCard[] = [];
    cards.forEach((c, i) => {
      const x = c as AacCard;
      if (!x || typeof x.label !== "string" || !x.label.trim()) { problems.push(`Card ${i + 1} has no word`); return; }
      cleanCards.push({
        id: `pack-${r.id}-${String(x.id || i)}`.replace(/[^\w.-]/g, ""),
        label: x.label.trim().slice(0, 40),
        speak: (typeof x.speak === "string" && x.speak.trim() ? x.speak : x.label).trim().slice(0, 120),
        emoji: typeof x.emoji === "string" && x.emoji ? x.emoji.slice(0, 8) : "⭐",
        cat: catIds.indexOf(x.cat) >= 0 && x.cat !== "quick" ? x.cat : "mine",
        custom: true
      });
    });
    const cleanStories: PersonalStory[] = [];
    stories.forEach((s, i) => {
      const x = s as PersonalStory;
      if (!x || typeof x.title !== "string" || !Array.isArray(x.pages) || !x.pages.length) { problems.push(`Story ${i + 1} is incomplete`); return; }
      cleanStories.push({
        id: `pack-${r.id}-${String(x.id || i)}`.replace(/[^\w.-]/g, ""),
        title: x.title.slice(0, 60),
        pages: x.pages.slice(0, 20).map(pg => ({ text: String(pg.text || "").slice(0, 200), emoji: String(pg.emoji || "").slice(0, 8) }))
      });
    });
    if (problems.length) return { ok: false, problems };
    const review = (["draft", "internal-review", "specialist-review", "approved"] as ReviewStatus[]).indexOf(r.review as ReviewStatus) >= 0 ? (r.review as ReviewStatus) : "draft";
    return {
      ok: true, problems,
      pack: {
        format: "littlesteps-pack", id: r.id as string, version: r.version as number, title: (r.title as string).slice(0, 80),
        language: typeof r.language === "string" ? r.language : "en", region: typeof r.region === "string" ? r.region : "*",
        review, publisher: typeof r.publisher === "string" ? r.publisher.slice(0, 80) : "Unknown", licence: (r.licence as string).slice(0, 200),
        cards: cleanCards, stories: cleanStories
      }
    };
  }

  export interface InstallResult { packs: ContentPack[]; action: "installed" | "updated" | "kept-newer" | "same"; }

  export function installPack(packs: ContentPack[], pack: ContentPack): InstallResult {
    const existing = packs.filter(p => p.id === pack.id)[0];
    if (!existing) return { packs: packs.concat([pack]), action: "installed" };
    if (pack.version > existing.version) return { packs: packs.map(p => (p.id === pack.id ? pack : p)), action: "updated" };
    return { packs, action: pack.version === existing.version ? "same" : "kept-newer" };
  }

  export function removePack(packs: ContentPack[], id: string): ContentPack[] {
    return packs.filter(p => p.id !== id);
  }

  export function packCards(packs: ContentPack[]): AacCard[] {
    const out: AacCard[] = [];
    packs.forEach(p => p.cards.forEach(c => out.push(c)));
    return out;
  }

  export function packStories(packs: ContentPack[]): PersonalStory[] {
    const out: PersonalStory[] = [];
    packs.forEach(p => p.stories.forEach(s => out.push(s)));
    return out;
  }
}
