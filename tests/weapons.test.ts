import { describe, expect, it } from "vitest";
import { heroById, HEROES } from "../src/content/heroes";
import { BASES, POWERS, RARITIES, uniqueFor, type PowerId } from "../src/content/items";
import { EDGES, WEAPONS } from "../src/content/weapons";
import { noInput, type Input } from "../src/core/game";
import { fits, makeItem, slotOf } from "../src/core/items";
import { heroOf, wearItem } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { empty, player } from "./helpers";
import type { Game } from "../src/core/game";

const run = (g: Game, seconds: number, input: Partial<Input> = {}) => { const all: Game["events"] = []; for (let t = 0; t < seconds; t += 1 / 60) { g.step(1 / 60, { ...noInput(), ...input }); all.push(...g.events); g.events = []; } return all; };
/** A hero with this weapon, in front of a raider that never falls and never strikes. */
function duel(type: string, style = 0, power?: PowerId) {
  const w = WEAPONS.find(w => w.id === type)!, p = player(w.hero), base = BASES.findIndex(b => b.type === type); heroOf(p).worn.weapon = { uid: 1, base, level: 5, rarity: power ? 4 : 1, stats: { damage: 20 }, up: 0, style, ...(power ? { power } : {}) };
  const full = empty(0, w.hero, p), one = new (full.constructor as typeof Game)(full.stage, player(w.hero), 0, 3).foes[0]!; one.x = full.hero.x + (w.near ? 4 : w.basic.range! > 4 ? 2.6 : 1.2); one.y = full.hero.y; one.health = one.max = 1e9; one.damage = 0; full.foes = [one]; return { g: full, foe: one };
}
describe("weapons", () => {
  it("every kind of weapon has its own row of attacks", () => {
    const seen = new Set<string>();
    for (const w of WEAPONS) { const { g } = duel(w.id), casts = run(g, w.near ? 3 : 6, { attack: true }).flatMap(e => (e.k === "cast" ? [`${e.skill.shape} ${e.skill.range} ${e.skill.angle ?? ""} ${e.skill.mult} ${e.skill.count ?? ""}`] : [])); expect(new Set(casts).size, w.id).toBeGreaterThan(1); seen.add([...new Set(casts)].join()); expect(w.moves.length).toBeGreaterThan(5); }
    expect(seen.size).toBe(WEAPONS.length);
  });
  it("the metal decides what the last attack adds", () => { expect(EDGES).toHaveLength(8); for (let style = 0; style < 8; style++) { const { g } = duel("curved", style), found = run(g, 4, { attack: true }).filter(e => e.k === "edge"); expect(found.length, EDGES[style]!.name).toBeGreaterThan(0); } });
  it("every named item can be worn and fought with", () => {
    const names = Object.entries(POWERS).filter(([, p]) => p.unique); expect(names.length).toBe(23);
    for (const [id, p] of names) { expect(p.unique!.ar).toMatch(/[\u064B-\u0652]/); const { g, foe } = duel(p.unique!.type ?? "curved", p.unique!.style, id as PowerId); run(g, 5, { attack: true }); foe.damage = 5; run(g, 3, { attack: true, dodge: true }); expect(Number.isFinite(g.hero.health) && Number.isFinite(foe.health), id).toBe(true); }
  });
});
describe("finds for every class", () => {
  it("weapons of other classes drop too, but can only be worn by their own class", () => {
    const rng = seeded(5), classes = new Set<string>(); let own = 0, all = 0; for (let i = 0; i < 4000; i++) { const it = makeItem(8, "archer", rng, { any: true }); if (slotOf(it) !== "weapon") { expect(fits(it, "archer")).toBe(true); continue; } all++; classes.add(BASES[it.base]!.hero!); if (fits(it, "archer")) own++; }
    expect(classes.size).toBe(HEROES.length); expect(own / all).toBeGreaterThan(0.35); expect(own / all).toBeLessThan(0.65);
    const p = player("archer"), axe = makeItem(8, "breaker", rng, { slot: "weapon" }); p.bag.push(axe); expect(wearItem(p, axe)).toBe(false); expect(p.bag).toContain(axe); p.hero = "breaker"; expect(wearItem(p, axe)).toBe(false); p.heroes.breaker.level = 7; expect(wearItem(p, axe)).toBe(true); expect(heroById("breaker").id).toBe("breaker");
  });
  it("a legendary find is always a named item of its own kind", () => { const rng = seeded(6); for (let i = 0; i < 300; i++) { const it = makeItem(10, "archer", rng, { exact: 4, any: true }), b = BASES[it.base]!; expect(RARITIES[it.rarity]!.name).toBe("Legendary"); expect(it.power).toBe(uniqueFor(b.slot, b.type)); } });
});
