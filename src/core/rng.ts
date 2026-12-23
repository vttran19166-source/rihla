export type Rng = () => number;
/** Repeatable random numbers (mulberry32). */
export function seeded(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = <T>(list: readonly T[], rng: Rng): T => list[Math.floor(rng() * list.length)]!;
export const between = (a: number, b: number, rng: Rng) => a + (b - a) * rng();
export function weighted<T>(list: readonly T[], weight: (x: T) => number, rng: Rng): T {
  let at = rng() * list.reduce((s, x) => s + weight(x), 0);
  return list.find(x => (at -= weight(x)) < 0) ?? list.at(-1)!;
}
export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}
