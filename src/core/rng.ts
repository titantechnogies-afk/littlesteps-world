/* Seeded, deterministic random numbers so rounds are reproducible in tests. */
namespace LS {
  export type Rng = () => number;

  export function makeRng(seed: number): Rng {
    let a = seed >>> 0 || 1;
    return function () {
      // mulberry32
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  export function pick<T>(rng: Rng, list: readonly T[]): T {
    return list[Math.floor(rng() * list.length)];
  }

  export function shuffle<T>(rng: Rng, list: readonly T[]): T[] {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /** Pick `n` distinct items. */
  export function sample<T>(rng: Rng, list: readonly T[], n: number): T[] {
    return shuffle(rng, list).slice(0, Math.min(n, list.length));
  }

  export function randInt(rng: Rng, min: number, max: number): number {
    return min + Math.floor(rng() * (max - min + 1));
  }
}
