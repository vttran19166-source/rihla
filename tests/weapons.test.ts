import { describe, expect, it } from "vitest";
import { heroById, HEROES } from "../src/content/heroes";
import { BASES, POWERS, RARITIES, uniquesFor, type PowerId } from "../src/content/items";
import { STAGES } from "../src/content/acts";
import { EDGES, mapsOf, rareOn, STARTER, WEAPONS, weaponsOn } from "../src/content/weapons";
import { noInput, type Input } from "../src/core/game";
import { baseOf, baseOfType, fits, makeItem, slotOf } from "../src/core/items";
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
    const names = Object.entries(POWERS).filter(([, p]) => p.unique); expect(names.length).toBe(34);
    for (const [id, p] of names) { expect(p.unique!.ar).toMatch(/[\u064B-\u0652]/); const { g, foe } = duel(p.unique!.type ?? "curved", p.unique!.style, id as PowerId); run(g, 5, { attack: true }); foe.damage = 5; run(g, 3, { attack: true, dodge: true }); expect(Number.isFinite(g.hero.health) && Number.isFinite(foe.health), id).toBe(true); }
  });
});
describe("finds for every class", () => {
  it("weapons of other classes drop too, but can only be worn by their own class", () => {
    const rng = seeded(5), classes = new Set<string>(); let own = 0, all = 0; for (let i = 0; i < 4000; i++) { const it = makeItem(8, "archer", rng, { any: true }); if (slotOf(it) !== "weapon") { expect(fits(it, "archer")).toBe(true); continue; } all++; classes.add(BASES[it.base]!.hero!); if (fits(it, "archer")) own++; }
    expect(classes.size).toBe(HEROES.length); expect(own / all).toBeGreaterThan(0.35); expect(own / all).toBeLessThan(0.65);
    const p = player("archer"), axe = makeItem(8, "breaker", rng, { slot: "weapon" }); p.bag.push(axe); expect(wearItem(p, axe)).toBe(false); expect(p.bag).toContain(axe); p.hero = "breaker"; expect(wearItem(p, axe)).toBe(false); p.heroes.breaker.level = 7; expect(wearItem(p, axe)).toBe(true); expect(heroById("breaker").id).toBe("breaker");
  });
  it("a legendary find is always a named item of its own kind", () => { const rng = seeded(6); for (let i = 0; i < 300; i++) { const it = makeItem(10, "archer", rng, { exact: 4, any: true }), b = BASES[it.base]!; expect(RARITIES[it.rarity]!.name).toBe("Legendary"); expect(uniquesFor(b.slot, b.type)).toContain(it.power); } });
});
describe("weapons that are found only on certain maps", () => {
  const special = WEAPONS.filter(w => w.maps), finds = (map: number | undefined, n = 3000) => { const rng = seeded(8), seen = new Map<string, number>(); for (let i = 0; i < n; i++) { const t = baseOf(makeItem(20, "archer", rng, { any: true, slot: "weapon", map })).type!; seen.set(t, (seen.get(t) ?? 0) + 1); } return seen; };
  it("every class has one, on one map of each of the last three regions, and no map has two", () => {
    expect(special.map(w => w.hero).sort()).toEqual(HEROES.map(h => h.id).sort()); const all = special.flatMap(w => w.maps!); expect(new Set(all).size).toBe(all.length);
    for (const w of special) expect(w.maps!.map(l => STAGES[l - 1]!.act)).toEqual([2, 3, 4]); for (const l of all) expect(STAGES[l - 1]!.goal).not.toBe("boss");
  });
  it("every type drops on its own maps and nowhere else", () => {
    for (const s of STAGES) { const seen = finds(s.level, 700), here = weaponsOn(s.level).map(w => w.id); expect([...seen.keys()].sort(), s.name).toEqual([...here].sort()); for (const h of HEROES) expect(weaponsOn(s.level).some(w => w.hero === h.id)).toBe(true); }
    for (const w of WEAPONS) expect(mapsOf(w.id), w.id).toHaveLength(w.maps ? 3 : 10); expect(weaponsOn(1).map(w => w.id).sort()).toEqual(Object.values(STARTER).sort());
  });
  it("what does not come from a map is never a weapon", () => { const rng = seeded(3); for (let i = 0; i < 500; i++) expect(slotOf(makeItem(12, "archer", rng, { bare: true, any: true }))).not.toBe("weapon"); });
  it("a map gives its weapon for sure when the goal is reached for the first time, on that map only", () => {
    for (const [index, again] of [[12, false], [12, true], [3, false]] as const) {
      const p = player("archer"); if (again) p.cleared[STAGES[index]!.id] = 1; const g = empty(index, "archer", p), w = rareOn(index + 1); g.goal.need = 1; (g as unknown as { progress(): void }).progress();
      expect(g.drops.filter(d => d.item && baseOf(d.item).type === w?.id && d.item.rarity >= 1)).toHaveLength(w && !again ? 1 : 0);
    }
  });
  it("a legendary one is the named item of its type", () => { for (const w of special) { const it = makeItem(20, w.hero, seeded(1), { base: baseOfType(w.id), exact: 4 }); expect(POWERS[it.power!].unique!.type).toBe(w.id); } });
  it("the double blade knocks shots away, but only while it turns", () => {
    const hits = (attack: boolean) => { const { g, foe } = duel("double"); g.hero.health = g.sheet.health = 1e6; foe.stun = 1e6; let n = 0; for (let i = 0; i < 200; i++) { g.hero.safe = 0; g.shoot(g.hero.x + 0.4, g.hero.y, Math.PI, 5, 3, 0.3, 50, "foe", "seed"); n += run(g, 0.2, { attack }).filter(e => e.k === "blocked").length; } return n; };
    expect(hits(false)).toBe(0); expect(hits(true)).toBeGreaterThan(50); expect(hits(true)).toBeLessThan(140);
  });
  it("the third javelin tears all of them loose, and the reeds pass them on", () => {
    const { g, foe } = duel("javelin", 0, "u-reeds"), other = { ...foe, id: 999, x: foe.x, y: foe.y + 2.2 }; foe.stun = other.stun = 1e6; g.foes.push(other); const seen = run(g, 3, { attack: true }).flatMap(e => (e.k === "stuck" && e.foe === foe.id ? [e.n] : []));
    expect(seen.slice(0, 4)).toEqual([1, 2, 0, 1]); expect(other.stuck).toBeGreaterThan(0);
  });
  it("the chain ball grows with every attack without a pause, and lands near or far", () => {
    const { g, foe } = duel("flail"); foe.stun = 1e6; run(g, 6, { attack: true }); expect(g.me.swing).toBeGreaterThan(4); run(g, 2); run(g, 0.1, { attack: true }); expect(g.me.swing).toBeLessThan(2);
    for (const d of [0.9, 2.8]) { const t = duel("flail"); t.foe.stun = 1e6; t.foe.x = t.g.hero.x + d; run(t.g, 0.9, { attack: true }); expect(t.foe.health, String(d)).toBeLessThan(1e9); }
  });
  it("the crook pulls a raider close, and the companions go for it", () => {
    const { g, foe } = duel("crook"); foe.x = g.hero.x + 2.8; foe.stun = 1e6; run(g, 0.7, { attack: true }); expect(foe.x - g.hero.x).toBeLessThan(2.5); expect(g.me.flock).toBe(foe.id); expect(g.me.flockTime).toBeGreaterThan(3); run(g, 5); expect(g.me.flockTime).toBe(0);
  });
  it("the sickles leap only at someone, and a leap that hits keeps the hero safe", () => {
    const { g, foe } = duel("sickles"), x = g.hero.x; foe.x = x + 3.5; foe.stun = 1e6; run(g, 0.15, { attack: true }); expect(g.hero.x).toBeGreaterThan(x + 1.5); expect(g.hero.safe).toBeGreaterThan(0.25);
    const alone = duel("sickles").g; alone.foes = []; const at = alone.hero.x; run(alone, 1, { attack: true }); expect(alone.hero.x).toBeCloseTo(at, 3);
  });
});
describe("abilities that any weapon can have", () => {
  it("every type can get each of them; rare and epic weapons always have one", () => {
    const ids: PowerId[] = ["leech", "rising", "absorb", "twice", "net", "fist", "ripe"], rng = seeded(4);
    for (const w of WEAPONS) { const seen = new Set<string>(); for (let i = 0; i < 400; i++) { const it = makeItem(9, w.hero, rng, { base: baseOfType(w.id), exact: i % 2 ? 2 : 3 }); expect(it.power).toBeDefined(); seen.add(it.power!); } for (const id of ids) expect(seen.has(id), `${id} on ${w.id}`).toBe(true); }
  });
  const with_ = (power: PowerId, type = "curved") => { const d = duel(type, 0, power); d.foe.stun = 1e6; return d; };
  it("juice heals, speed rises and falls again", () => {
    const a = with_("leech"); a.g.hero.health = 10; run(a.g, 3, { attack: true }); const b = with_("fist"); b.g.hero.health = 10; run(b.g, 3, { attack: true }); expect(a.g.hero.health).toBeGreaterThan(b.g.hero.health + 5);
    const c = with_("rising"), casts = (g: Game) => run(g, 3, { attack: true }).filter(e => e.k === "cast").length, n = casts(c.g); expect(c.g.hero.rising).toBe(10); expect(n).toBeGreaterThan(casts(with_("fist").g)); run(c.g, 4); expect(c.g.hero.rising).toBe(0);
  });
  it("the rind takes the damage first, and never grows past a fifth of the health", () => {
    const { g } = with_("absorb"); run(g, 15, { attack: true }); expect(g.hero.shell).toBeCloseTo(g.sheet.health * 0.2, 1); const was = g.hero.health = g.sheet.health; g.hero.safe = 0; g.hurtHero(5, null); expect(g.hero.health).toBe(was); expect(g.hero.shell).toBeLessThan(g.sheet.health * 0.2); g.hero.safe = 0; g.hurtHero(1e4, null); expect(g.hero.dead).toBe(true);
  });
  it("some hits strike twice, some stun, and the net pulls", () => {
    const hits = (p: PowerId) => { const d = with_(p), e = run(d.g, 12, { attack: true }); return e.filter(x => x.k === "hit").length / e.filter(x => x.k === "cast").length; }; expect(hits("twice")).toBeGreaterThan(hits("leech") * 1.05);
    const f = duel("curved", 0, "fist"); let most = 0; for (let i = 0; i < 40; i++) { run(f.g, 0.3, { attack: true }); most = Math.max(most, f.foe.stun); } expect(most).toBeGreaterThan(0.3);
    const n = with_("net"), far = { ...n.foe, id: 77, x: n.g.hero.x, y: n.g.hero.y + 4 }; far.stun = 1e6; n.g.foes.push(far); run(n.g, 3, { attack: true }); expect(Math.hypot(far.x - n.g.hero.x, far.y - n.g.hero.y)).toBeLessThan(2.5);
  });
  it("ripe fruit bursts when it falls", () => { const { g, foe } = with_("ripe"), next = { ...foe, id: 78, x: foe.x + 1.5, health: 1e6, max: 1e6 }; next.stun = 1e6; foe.health = 1; g.foes.push(next); g.hitFoe(foe, 5, null, false); run(g, 0.4); expect(next.health).toBeLessThan(1e6); });
});
describe("named weapons after the owner's examples", () => {
  const damage = (type: string, power?: PowerId, setup?: (g: Game, foe: Game["foes"][number]) => void) => { const { g, foe } = duel(type, 0, power); foe.stun = 1e6; setup?.(g, foe); run(g, 10, { attack: true }); return { done: 1e9 - foe.health, g, foe }; };
  it("the Champion's Blade hits harder and throws far back", () => { const push = (p: PowerId) => { const { g, foe } = duel("great", 0, p); foe.stun = 1e6; const x = foe.x; run(g, 0.9, { attack: true }); return { back: foe.x - x, done: 1e9 - foe.health }; }, a = push("u-champion"), b = push("u-mountain"); expect(a.back).toBeGreaterThan(b.back + 0.5); expect(a.done).toBeGreaterThan(b.done * 1.05); });
  it("the Evening Storm shoots faster", () => { const n = (p: PowerId) => run(duel("shortbow", 0, p).g, 5, { attack: true }).filter(e => e.k === "cast").length; expect(n("u-evening")).toBeGreaterThan(n("u-locust") * 1.2); });
  it("the Echo of the Valley reaches further", () => { const far = (p: PowerId) => { const { g, foe } = duel("spear", 0, p); foe.stun = 1e6; foe.x = g.hero.x + 3.1 + foe.r; run(g, 0.35, { attack: true, aim: { x: foe.x, y: foe.y } }); return foe.health < 1e9; }; expect(far("u-valley")).toBe(true); expect(far("u-anchor")).toBe(false); });
  it("the Whirlpool pulls raiders into the crash", () => { const { g, foe } = duel("maul", 0, "u-eddy"), far = { ...foe, id: 77, x: foe.x, y: foe.y + 3 }; foe.stun = far.stun = 1e6; g.foes.push(far); run(g, 1.6, { attack: true }); expect(Math.hypot(far.x - foe.x, far.y - foe.y)).toBeLessThan(2); });
  it("Three Strings shoot three bolts that jump, Two Wings shoot at two", () => {
    const { g } = duel("crossbow", 0, "u-strings"); g.step(1 / 60, { ...noInput(), attack: true }); let most = 0; for (let i = 0; i < 40; i++) { g.step(1 / 60, noInput()); most = Math.max(most, g.shots.filter(s => s.by === "hero" && !s.ally).length); } expect(most).toBe(3);
    const w = duel("crossbow", 0, "u-wings"), other = { ...w.foe, id: 77, x: w.g.hero.x, y: w.g.hero.y + 3 }; w.foe.stun = other.stun = 1e6; w.g.foes.push(other); run(w.g, 3, { attack: true }); expect(other.health).toBeLessThan(1e9); expect(w.foe.health).toBeLessThan(1e9); expect(damage("crossbow", "u-wings").done).toBeGreaterThan(0);
  });
});
