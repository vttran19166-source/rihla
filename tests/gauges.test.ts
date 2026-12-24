import { describe, expect, it } from "vitest";
import { HEROES } from "../src/content/heroes";
import { WEAPONS } from "../src/content/weapons";
import { handling, heroGauges, itemGauges } from "../src/core/gauges";
import { newHero } from "../src/core/hero";
import { baseOfType, makeItem } from "../src/core/items";
import { seeded } from "../src/core/rng";

const between = (n: number) => n >= 0 && n <= 1;
describe("bars in the windows", () => {
  it("stay between empty and full for every hero and item", () => {
    for (const h of HEROES) for (const level of [1, 20, 50]) {
      expect(heroGauges({ ...newHero(h.id), level }).every(g => between(g.part))).toBe(true);
      for (let n = 0; n < 40; n++) { const rng = seeded(n), i = makeItem(level, h.id, rng), o = makeItem(level, h.id, rng, { base: i.base }); for (const g of itemGauges(i, level, o)) expect(between(g.part) && between(g.was!), `${g.name} ${g.part}`).toBe(true); }
    }
  });
  it("show what is won: a better item has a fuller bar", () => {
    const i = makeItem(10, "wanderer", seeded(1), { base: baseOfType("curved"), exact: 1 }), better = { ...i, up: 3 }, [damage, speed] = itemGauges(better, 10, i);
    expect(damage!.part).toBeGreaterThan(damage!.was!); expect(damage!.more).toBeGreaterThan(0); expect(speed!.more).toBe(0);
    expect(itemGauges(i, 10, better)[0]!.more).toBeLessThan(0);
  });
  it("tell the types of weapon apart: a hammer is slow and hard, twin swords are quick and light", () => {
    const [maul, twin, bow] = (["maul", "twin", "bow"] as const).map(id => handling(WEAPONS.find(w => w.id === id)!));
    expect(maul!.blow).toBeGreaterThan(twin!.blow); expect(maul!.pace).toBeLessThan(twin!.pace); expect(bow!.reach).toBeGreaterThan(twin!.reach);
  });
  it("an item without anything to compare says nothing about winning", () => { expect(itemGauges(makeItem(5, "guide", seeded(3)), 5).every(g => g.was === undefined && g.more === undefined)).toBe(true); });
});
