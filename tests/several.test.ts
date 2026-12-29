import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { heroOf, newProfile, wearItem } from "../src/core/profile";
import { makeItem, scrapFor } from "../src/core/items";
import { mergeItems } from "../src/core/merge";
import { seeded } from "../src/core/rng";
import { goTogether, isPrecious, ofRarity, scrapSeveral, storeRoom, storeSeveral } from "../src/core/several";
import { storeSize } from "../src/core/village";

const rng = seeded(5), player = () => { const p = newProfile(); p.hero = "wanderer"; heroOf(p).level = 10; return p; };
const helmet = (level: number, exact: 0 | 1 | 2 | 3 | 4) => { const i = makeItem(level, "wanderer", rng, { slot: "helmet", exact }); delete i.sealed; return i; };

describe("several items of the bag at once", () => {
  it("scraps exactly the chosen ones, each once", () => {
    const p = player(), all = [1, 2, 3, 4].map(l => helmet(l, 0)), [a, b, c, d] = all as [never, never, never, never]; p.bag = [...all]; const worth = scrapFor(a) + scrapFor(c);
    expect(scrapSeveral(p, [a, c, a])).toBe(worth); expect(p.scrap).toBe(worth); expect(p.bag).toEqual([b, d]);
  });
  it("leaves stronger ones out when a whole rarity is chosen", () => {
    const p = player(), worn = helmet(4, 0), weak = helmet(1, 1), strong = helmet(11, 1), other = helmet(1, 0); worn.stats = { health: 20, armor: 10 }; weak.stats = { health: 5, armor: 2 }; strong.stats = { health: 200, armor: 50 }; p.bag = [worn]; expect(wearItem(p, worn)).toBe(true); p.bag = [weak, strong, other];
    expect(ofRarity(p, 1)).toEqual([weak]); expect(ofRarity(p, 0)).toEqual([other]);
    expect(isPrecious(p, strong)).toBe(true); expect(isPrecious(p, weak)).toBe(false); expect(isPrecious(p, helmet(1, 3))).toBe(true);
  });
  it("stores all of them or none", () => {
    const p = player(), all = Array.from({ length: 14 }, () => helmet(1, 0)); p.bag = [...all]; expect(storeRoom(p)).toBe(0); expect(storeSeveral(p, all.slice(0, 2))).toBe(false);
    for (const s of STAGES.filter(s => s.goal === "rescue")) p.cleared[s.id] = 1; p.village.levels.wood = 1; expect(storeSize(p)).toBe(12);
    expect(storeSeveral(p, all)).toBe(false); expect(p.bag).toHaveLength(14); expect(storeSeveral(p, all.slice(0, 12))).toBe(true); expect(p.bag).toEqual(all.slice(12)); expect(p.store).toHaveLength(12); expect(storeSeveral(p, all.slice(12))).toBe(false);
  });
  it("offers to merge only what goes together", () => {
    const p = player(), three = [1, 2, 3].map(l => helmet(l, 0)); p.gold = 1e6; p.bag = [...three];
    expect(goTogether([])).toBe(false); expect(goTogether(three.slice(1))).toBe(false); expect(goTogether([three[0]!, three[1]!, helmet(1, 1)])).toBe(false); expect(goTogether([...three.slice(0, 2), { ...three[2]!, sealed: true }])).toBe(false);
    expect(goTogether(three)).toBe(true); expect(mergeItems(p, three, rng)?.rarity).toBe(1);
  });
});
