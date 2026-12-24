/* Looking for the best moment in the history of an account. */
/** What was in the account at one moment. best: the highest level of any hero. */
export interface Moment { at: number; mark: string; hero: string | null; level: number; best: number; maps: number; gold: number }
/** Moments in one request: each one starts the account again, and a request must not take long. */
export const LOOKS = 6;
/** What a save says, without needing it to be right. */
export function glance(save: string | null): Omit<Moment, "at" | "mark"> {
  type Any = Record<string, unknown>; const obj = (x: unknown): Any => (typeof x === "object" && x ? (x as Any) : {}), num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : 0);
  let p: Any = {}; try { p = obj(JSON.parse(save ?? "null")); } catch { /* nothing readable */ }
  const heroes = obj(p.heroes), hero = typeof p.hero === "string" ? p.hero : null;
  return { hero, level: hero ? Math.max(1, num(obj(heroes[hero]).level)) : 0, best: hero ? Math.max(1, ...Object.values(heroes).map(h => num(obj(h).level))) : 0, maps: Object.keys(obj(p.cleared)).length, gold: num(p.gold) };
}
/** Goes to each mark, looks, and always comes back to where it began, also when something fails on the way. */
export async function lookBack(marks: { at: number; mark: string }[], jump: (mark: string) => Promise<string>, look: () => Promise<string | null>): Promise<Moment[]> {
  let home: string | null = null; const found: Moment[] = [];
  try { for (const m of marks) { const before = await jump(m.mark); home ??= before; found.push({ ...m, ...glance(await look()) }); } }
  finally { if (home !== null) for (let i = 1; ; i++) try { await jump(home); break; } catch (error) { if (i === 5) throw error; await new Promise(r => setTimeout(r, 200 * i)); } }
  return found;
}
const better = (a: Moment, b: Moment) => a.best - b.best || a.maps - b.maps || a.at - b.at;
const spread = (from: number, to: number, n: number) => Array.from({ length: n }, (_, i) => Math.round(from + ((to - from) * (i + 1)) / (n + 1)));
/**
 * First looks at moments over the whole time, then closer and closer after the best one, until it is a minute from the loss.
 * ask gives what was found, without the moments that have no history. Null: it could not be asked.
 */
export async function findBest(from: number, to: number, ask: (times: number[]) => Promise<Moment[] | null>, step: (done: number) => void = () => {}): Promise<Moment | null | "failed"> {
  const seen: Moment[] = []; let times = spread(from, to, LOOKS * 4), best: Moment | null = null;
  for (let round = 0; round < 6; round++) {
    for (let i = 0; i < times.length; i += LOOKS) { const got = await ask(times.slice(i, i + LOOKS)); if (!got) return "failed"; seen.push(...got); step(seen.length); }
    if (!seen.length) return null; best = seen.reduce((a, b) => (better(b, a) > 0 ? b : a)); if (!best.best) return null;
    const next = Math.min(to, ...seen.filter(m => m.at > best!.at).map(m => m.at)); if (next - best.at < 60_000) break; times = spread(best.at, next, LOOKS);
  }
  return best;
}
