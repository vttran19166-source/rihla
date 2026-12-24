import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { BASES, POWERS, type PowerId } from "../src/content/items";
import type { WeaponId } from "../src/content/weapons";
import { dressed } from "../src/core/look";
import { packMarks, readMarks, SLOWS } from "../src/core/marks";
import { heroOf } from "../src/core/profile";
import { everything, forge, putOn } from "../src/core/testing";
import { Game, noInput } from "../src/core/game";
import { GIFTS } from "../src/render/gifts";

/** A game with one raider in reach that never falls, and a hero with this weapon. */
function duel(arm: WeaponId, power?: PowerId, style = 0) {
  const p = everything(BASES.find(b => b.type === arm)!.hero!); p.team = []; for (const [s, i] of Object.entries(heroOf(p).worn)) if (s !== "weapon") delete i.power;
  putOn(p, forge({ base: BASES.findIndex(b => b.type === arm), rarity: 3, level: 50, style, ...(power && { power }) }));
  const g = new Game(STAGES[0]!, p, 0, 5), f = g.foes.find(f => !f.boss && !f.trait)!; g.foes = [f]; f.health = f.max = 1e9; f.damage = 0; f.speed = 0; f.guard = 0; f.x = g.hero.x + 1; f.y = g.hero.y;
  const seen = new Set<string>(), gains = new Set<string>(); const run = (seconds: number) => { for (let t = 0; t < seconds; t += 1 / 60) { g.hero.health = g.sheet.health * 0.5; g.step(1 / 60, { ...noInput(), attack: true }); if (f.slow > 0) seen.add(f.slowBy); for (const e of g.events) if (e.k === "gain") gains.add(e.what); g.events = []; } };
  return { g, f, run, seen, gains };
}

describe("what a weapon does can be seen", () => {
  it("every ability that any weapon can have has a look of its own", () => {
    const all = (Object.keys(POWERS) as PowerId[]).filter(p => !POWERS[p].unique && POWERS[p].slots.includes("weapon")), looks = all.map(p => GIFTS[p] && `${GIFTS[p]!.bit}${GIFTS[p]!.color}`);
    expect(looks.every(Boolean)).toBe(true); expect(new Set(looks).size).toBe(all.length);
  });
  it("cold, ropes and knives slow in different ways", () => {
    const cold = duel("curved", "cold"), rope = duel("dart"), pin = duel("knives"); for (const d of [cold, rope, pin]) d.run(4);
    expect([...cold.seen]).toEqual(["cold"]); expect([...rope.seen]).toEqual(["rope"]); expect(pin.f.pins > 0 || pin.seen.has("pin")).toBe(true);
  });
  it("a weapon that heals says where the health came from, and only when it healed", () => {
    const leech = duel("curved", "leech"), twin = duel("twin"), plain = duel("curved"); for (const d of [leech, twin, plain]) d.run(3);
    expect([...leech.gains]).toEqual(["life"]); expect([...twin.gains]).toEqual(["life"]); expect(plain.gains.size).toBe(0);
    leech.g.events = []; leech.g.hero.health = leech.g.sheet.health; leech.g.drain(leech.f, 10); expect(leech.g.events).toEqual([]);
  });
  it("friends in a party see the same marks", () => {
    const { f } = duel("curved"), to = { ...f, slow: 0.4 };
    Object.assign(f, { burnTime: 2, slow: 0.3, slowBy: SLOWS[4], cuts: 5, cutTime: 1, crack: 3, crackTime: 2, tied: 1, soft: 1, nailed: 1, pins: 5 });
    readMarks(to, packMarks(f)); expect(packMarks(to)).toBe(packMarks({ ...f })); expect([to.slowBy, to.cuts, to.crack, to.pins, to.nailed]).toEqual(["pin", 5, 3, 5, 1]);
    readMarks(to, 0); expect(packMarks({ ...to, slow: 0 })).toBe(0);
    const h = heroOf(duel("curved", "leech").g.me.profile); expect(dressed(h).gifts).toEqual(["leech"]);
  });
});
