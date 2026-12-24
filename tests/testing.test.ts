import { describe, expect, it } from "vitest";
import { BASES, POWERS, powersFor, RARITIES, SLOTS, uniquesFor, type Rarity } from "../src/content/items";
import { GADGETS } from "../src/content/gadgets";
import { STAGES } from "../src/content/acts";
import { WEAPONS } from "../src/content/weapons";
import { baseOf, baseOfType, validItem } from "../src/core/items";
import { armOf, pointsSpent } from "../src/core/hero";
import { heroOf, isOpen, readProfile } from "../src/core/profile";
import { everything, forge, isFull, putOn, setLevel } from "../src/core/testing";
import { Game, noInput } from "../src/core/game";

describe("the test version", () => {
  it("has a save with everything, and nothing of it is lost when it is loaded again", () => {
    const p = everything(); expect(isFull(p)).toBe(true); expect(readProfile(JSON.parse(JSON.stringify(p)))).toEqual(p);
    for (const tier of [0, 1, 2]) for (const s of STAGES) expect(isOpen(p, s.index, tier)).toBe(true);
    for (const g of GADGETS) expect(p.gadgets[g.id]).toBeGreaterThan(0);
  });
  it("makes every type of weapon in every rarity, with every ability, and a hero can fight with it", () => {
    const p = everything();
    for (const w of WEAPONS) {
      const base = baseOfType(w.id);
      for (let r = 0; r < RARITIES.length; r++) expect(forge({ base, rarity: r as Rarity, level: 20 })).toMatchObject({ base, rarity: r, level: 20 });
      for (const power of [...powersFor("weapon"), ...uniquesFor("weapon", w.id)]) {
        const i = forge({ base, rarity: 4, level: 50, style: 3, power }); expect(validItem(i)).toBe(true); expect(i.power).toBe(power); expect(i.style).toBe(POWERS[power].unique?.style ?? 3);
        putOn(p, i); expect(p.hero).toBe(w.hero); expect(armOf(heroOf(p)).id).toBe(w.id);
      }
      const g = new Game(STAGES[0]!, p, 0, 3); for (let n = 0; n < 60; n++) g.step(1 / 60, { ...noInput(), attack: true }); expect(g.arm.id).toBe(w.id);
    }
  });
  it("changes the level together with the equipment, and spends the points", () => {
    const h = everything().heroes.archer; for (const level of [1, 12, 50, 90]) { setLevel(h, level); expect(h.level).toBe(Math.min(50, level)); expect(pointsSpent(h)).toBeLessThanOrEqual(h.level - 1); for (const s of SLOTS) { expect(h.worn[s]!.level).toBe(h.level); expect(baseOf(h.worn[s]!).slot).toBe(s); } }
    expect(BASES.length).toBeGreaterThan(40);
  });
});
