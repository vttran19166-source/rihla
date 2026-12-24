import { describe, expect, it } from "vitest";
import { BALANCE } from "../src/content/balance";
import { gainXp, newHero, powerOf, xpNeeded } from "../src/core/hero";
import { makeItem, slotOf, type Item } from "../src/core/items";
import { heroOf, newProfile, wearItem } from "../src/core/profile";
import { barAt, betterFinds, gainOf, gainOfAll, wearBetter, xpRun } from "../src/core/rewards";
import { seeded } from "../src/core/rng";

const player = () => { const p = newProfile(); p.hero = "wanderer"; p.heroes.wanderer ??= newHero("wanderer"); heroOf(p).level = 12; return p; };
describe("what a map brought", () => {
  it("adds up the XP over several levels", () => {
    const h = newHero("wanderer"); h.level = 5; h.xp = 40; const was = { level: 5, xp: 40 }, n = xpNeeded(5) + xpNeeded(6) + 10; gainXp(h, n); const run = xpRun(was, h);
    expect(run.gained).toBe(n); expect(run.ups).toBe(2); expect(run.steps.map(s => s.level)).toEqual([5, 6, 7]); expect(run.steps[1]).toEqual({ level: 6, from: 0, to: 1 });
  });
  it("shows nothing gained when nothing was", () => { const run = xpRun({ level: 3, xp: 10 }, { level: 3, xp: 10 }); expect(run.gained).toBe(0); expect(run.steps).toHaveLength(1); });
  it("keeps a full bar at the highest level", () => { const top = { level: BALANCE.levelMax, xp: 0 }, run = xpRun(top, top); expect(run.top).toBe(true); expect(barAt(run.steps, 1)).toEqual({ level: BALANCE.levelMax, fill: 1 }); });
  it("never runs the bar backwards within a level", () => {
    const { steps } = xpRun({ level: 5, xp: 40 }, { level: 7, xp: 90 }); let at = barAt(steps, 0);
    for (let i = 1; i <= 60; i++) { const next = barAt(steps, i / 60); expect(next.level).toBeGreaterThanOrEqual(at.level); if (next.level === at.level) expect(next.fill).toBeGreaterThanOrEqual(at.fill); at = next; }
    expect(at.level).toBe(7); expect(at.fill).toBeCloseTo(90 / xpNeeded(7));
  });
});
describe("finds that are better", () => {
  it("offers the best one for each place, and nothing after it is worn", () => {
    const p = player(), r = seeded(4), finds: Item[] = []; for (let i = 0; i < 40; i++) finds.push(makeItem(10, "wanderer", r)); p.bag.push(...finds); const uids = finds.map(i => i.uid), list = betterFinds(p, uids);
    expect(list.length).toBeGreaterThan(1); expect(new Set(list.map(x => slotOf(x.item))).size).toBe(list.length); expect(list[0]!.gain).toBeGreaterThanOrEqual(list.at(-1)!.gain);
    for (let k = 0; k < 40; k++) { const x = betterFinds(p, uids)[0]; if (!x) break; const was = powerOf(heroOf(p)); expect(wearItem(p, x.item)).toBe(true); expect(powerOf(heroOf(p)) - was).toBe(x.gain); }
    expect(betterFinds(p, uids)).toEqual([]);
  });
  it("leaves out sealed finds, finds that are not in the bag and those of too high a level", () => {
    const p = player(), r = seeded(4); let i = makeItem(10, "wanderer", r); while (!gainOf(p, i)) i = makeItem(10, "wanderer", r);
    expect(betterFinds(p, [i.uid])).toEqual([]); p.bag.push(i); expect(betterFinds(p, [i.uid])).toHaveLength(1); expect(betterFinds(p, [])).toEqual([]);
    i.sealed = true; expect(gainOf(p, i)).toBe(0); delete i.sealed; heroOf(p).level = 1; expect(gainOf(p, i)).toBe(0);
  });
  it("wears everything that is better at once, and keeps what was worn in the bag", () => {
    const p = player(), r = seeded(9), finds: Item[] = []; for (let i = 0; i < 20; i++) finds.push(makeItem(10, "wanderer", r)); p.bag.push(...finds); const uids = finds.map(i => i.uid), was = powerOf(heroOf(p)), worn = Object.values(heroOf(p).worn), all = worn.length + p.bag.length, gain = gainOfAll(p, betterFinds(p, uids).map(x => x.item));
    expect(gain).toBeGreaterThan(0); expect(wearBetter(p, uids)).toBeGreaterThan(1); expect(powerOf(heroOf(p)) - was).toBeGreaterThanOrEqual(gain); expect(betterFinds(p, uids)).toEqual([]);
    expect(Object.values(heroOf(p).worn).length + p.bag.length).toBe(all); expect(wearBetter(p, uids)).toBe(0);
  });
});
