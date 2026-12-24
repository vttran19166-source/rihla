import { describe, expect, it } from "vitest";
import { findBest, glance, lookBack, type Moment } from "../src/net/history";

const save = (level: number, maps = 0) => JSON.stringify({ hero: level ? "wanderer" : null, gold: level * 100, cleared: Object.fromEntries(Array.from({ length: maps }, (_, i) => [i, 1])), heroes: { wanderer: { level }, archer: { level: 3 } } });
/** An account like the one on the server: a jump gives the mark that leads back. */
const world = (states: Record<string, string>, fail: (mark: string, n: number) => boolean = () => false) => { let at = "now", n = 0; return { get at() { return at; }, jump: async (m: string) => { if (fail(m, ++n)) throw new Error("no"); const old = at; at = m; return old; }, look: async () => states[at] ?? null }; };
describe("looking back", () => {
  it("sees every moment and comes back to now", async () => {
    const w = world({ now: save(1), a: save(5), b: save(9, 4) }), f = await lookBack([{ at: 1, mark: "a" }, { at: 2, mark: "b" }], w.jump, w.look);
    expect(f.map(m => [m.at, m.level, m.maps])).toEqual([[1, 5, 0], [2, 9, 4]]); expect(w.at).toBe("now");
  });
  it("comes back to now when a moment fails, and tries that more than once", async () => {
    const broken = world({ now: save(1), a: save(5) }, m => m === "b"); await expect(lookBack([{ at: 1, mark: "a" }, { at: 2, mark: "b" }], broken.jump, broken.look)).rejects.toThrow(); expect(broken.at).toBe("now");
    const slow = world({ now: save(1), a: save(5) }, (m, n) => m === "now" && n < 4); expect(await lookBack([{ at: 1, mark: "a" }], slow.jump, slow.look)).toHaveLength(1); expect(slow.at).toBe("now");
  });
  it("goes nowhere without moments", async () => { const w = world({}); expect(await lookBack([], w.jump, w.look)).toEqual([]); expect(w.at).toBe("now"); });
  it("reads broken and empty saves", () => { for (const s of [null, "x", "[]", "{}", save(0)]) expect(glance(s)).toMatchObject({ hero: null, best: 0 }); expect(glance(save(12, 7))).toEqual({ hero: "wanderer", level: 12, best: 12, maps: 7, gold: 1200 }); });
});
describe("the search for the highest level", () => {
  const H = 3_600_000, search = (level: (t: number) => number, from = 0, to = 26 * H, none = 0) => { let asked = 0; return findBest(from, to, async ts => { asked += ts.length; expect(ts.length).toBeLessThanOrEqual(6); return ts.filter(t => t >= none).map((at): Moment => ({ at, mark: String(at), ...glance(save(level(at))) })); }).then(best => ({ best, asked })); };
  it("finds the moment just before the loss", async () => { const lost = 15.3 * H, { best, asked } = await search(t => (t < lost ? 1 + Math.floor(t / H) : 1)); expect(best).toMatchObject({ level: 16 }); expect(lost - (best as Moment).at).toBeGreaterThan(0); expect(lost - (best as Moment).at).toBeLessThan(5 * 60_000); expect(asked).toBeLessThanOrEqual(54); });
  it("also in a month of history", async () => { const lost = 400 * H, { best } = await search(t => (t < lost ? 20 : 2), 0, 696 * H); expect(best).toMatchObject({ level: 20 }); expect(lost - (best as Moment).at).toBeLessThan(5 * 60_000); });
  it("leaves out times without history, and says when there is nothing", async () => { expect((await search(() => 4, 0, 26 * H, 20 * H)).best).toMatchObject({ level: 4 }); expect((await search(() => 4, 0, 26 * H, 99 * H)).best).toBeNull(); expect((await search(() => 0)).best).toBeNull(); expect(await findBest(0, H, async () => null)).toBe("failed"); });
});
