import { describe, expect, it } from "vitest";
import { heroById, HEROES } from "../src/content/heroes";
import { BASES, POWERS, RARITIES, uniquesFor, type PowerId } from "../src/content/items";
import { EARLY } from "../src/content/balance";
import { TWISTS } from "../src/content/twists";
import { levelForStars, needLevel, STAGES } from "../src/content/acts";
import { earlyMapsOf, earlyOn, EDGES, homesOn, levelsUp, huntsOn, mapsOf, raresOn, STARTER, stepsOf, WEAPONS, weaponsOn } from "../src/content/weapons";
import { noInput, type Input } from "../src/core/game";
import { baseOf, baseOfType, fits, makeItem, slotOf } from "../src/core/items";
import { heroOf, wearItem } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { weaponById } from "../src/content/weapons";
import { empty, player, clearing } from "./helpers";
import type { Game } from "../src/core/game";

const run = (g: Game, seconds: number, input: Partial<Input> = {}) => { const all: Game["events"] = []; for (let t = 0; t < seconds; t += 1 / 60) { g.step(1 / 60, { ...noInput(), ...input }); all.push(...g.events); g.events = []; } return all; };
/** A hero with this weapon, in front of a raider that never falls and never strikes. */
function duel(type: string, style = 0, power?: PowerId) {
  const w = WEAPONS.find(w => w.id === type)!, p = player(w.hero), base = BASES.findIndex(b => b.type === type); heroOf(p).worn.weapon = { uid: 1, base, level: 5, rarity: power ? 4 : 1, stats: { damage: 20 }, up: 0, style, ...(power ? { power } : {}) };
  const full = empty(0, w.hero, p), one = new (full.constructor as typeof Game)(full.stage, player(w.hero), 0, 3).foes[0]!; one.x = full.hero.x + (w.near ? 4 : w.basic.range! > 4 ? 2.6 : 1.2); one.y = full.hero.y; one.health = one.max = 1e9; one.damage = 0; full.foes = [one]; clearing(full); return { g: full, foe: one };
}
describe("weapons", () => {
  it("every kind of weapon has its own row of attacks", () => {
    const seen = new Set<string>();
    for (const w of WEAPONS) { const { g } = duel(w.id), casts = run(g, w.near ? 3 : 6, { attack: true }).flatMap(e => (e.k === "cast" ? [`${e.skill.shape} ${e.skill.range} ${e.skill.angle ?? ""} ${e.skill.mult} ${e.skill.count ?? ""}`] : [])); expect(new Set(casts).size, w.id).toBeGreaterThan(1); seen.add([...new Set(casts)].join()); expect(w.moves.length).toBeGreaterThan(5); }
    expect(seen.size).toBe(WEAPONS.length);
  });
  it("the metal decides what the last attack adds", () => { expect(EDGES).toHaveLength(8); for (let style = 0; style < 8; style++) { const { g } = duel("curved", style), found = run(g, 4, { attack: true }).filter(e => e.k === "edge"); expect(found.length, EDGES[style]!.name).toBeGreaterThan(0); } });
  it("every named item can be worn and fought with", () => {
    const names = Object.entries(POWERS).filter(([, p]) => p.unique); expect(names.length).toBe(70);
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
  const two = special.filter(w => new Set(w.maps!.map(l => STAGES[l - 1]!.act)).size === 3 && w.home), local = special.filter(w => w.home && !two.includes(w)), wide = special.filter(w => !w.home);
  it("every class has one on one map of each of the last three regions", () => {
    expect(wide.map(w => w.hero).sort()).toEqual(HEROES.map(h => h.id).sort()); const all = wide.flatMap(w => w.maps!); expect(new Set(all).size).toBe(all.length);
    for (const w of wide) expect(w.maps!.map(l => STAGES[l - 1]!.act)).toEqual([2, 3, 4]); for (const l of all) expect(STAGES[l - 1]!.goal).not.toBe("boss");
  });
  it("every region after the Oasis has five types of its own, one for each class, and the leader's map has them all", () => {
    for (let act = 1; act < 5; act++) {
      const here = local.filter(w => STAGES[w.home! - 1]!.act === act), boss = act * 6 + 6; expect(here.map(w => w.hero).sort()).toEqual(HEROES.map(h => h.id).sort()); expect(new Set(here.map(w => w.home)).size).toBe(5);
      for (const w of here) { expect(w.maps, w.id).toHaveLength(3); expect(w.maps).toContain(w.home); expect(w.maps).toContain(boss); expect(w.maps!.every(l => STAGES[l - 1]!.act === act)).toBe(true); expect([...w.maps!].sort((a, b) => a - b)).toEqual(w.maps); }
      for (let l = act * 6 + 1; l < boss; l++) { expect(raresOn(l).filter(w => local.includes(w))).toHaveLength(2); expect([...homesOn(l), ...huntsOn(l)].filter(w => w.home === l && local.includes(w))).toHaveLength(1); expect(new Set(raresOn(l).map(w => w.hero)).size).toBe(raresOn(l).length); }
    }
    for (let l = 1; l <= 6; l++) expect(raresOn(l)).toHaveLength(0);
  });
  it("every class has ten types; two of them are on one map in each of three regions, and in Red Canyon and Storm Plains every map has a rare one for everybody", () => {
    for (const h of HEROES) { expect(WEAPONS.filter(w => w.hero === h.id), h.id).toHaveLength(10); expect(two.filter(w => w.hero === h.id), h.id).toHaveLength(2); }
    for (const w of two) { expect(w.maps, w.id).toHaveLength(3); expect(w.maps, w.id).toContain(w.home); for (const l of w.maps!) expect(STAGES[l - 1]!.goal, w.id).not.toBe("boss"); }
    for (let l = 13; l <= 24; l++) expect(new Set(raresOn(l).map(w => w.hero)).size, String(l)).toBe(5);
  });
  it("a hero mostly finds the rare types of the own class", () => { for (const h of HEROES.filter(h => h.id !== "breaker")) { const rng = seeded(9), n = { own: 0, other: 0 }; for (let i = 0; i < 4000; i++) { const t = weaponById(baseOf(makeItem(12, h.id, rng, { any: true, slot: "weapon", map: 12 })).type!); if (t.maps) n[t.hero === h.id ? "own" : "other"]++; } expect(n.own / 4000, h.id).toBeGreaterThan(0.17); expect(n.other).toBeGreaterThan(0); } }, 30000);
  it("every type drops on its own maps and nowhere else", () => {
    for (const s of STAGES) { const seen = finds(s.level, 1500), here = weaponsOn(s.level).filter(w => !w.hard).map(w => w.id); expect([...seen.keys()].sort(), s.name).toEqual([...here].sort()); for (const h of HEROES) expect(weaponsOn(s.level).some(w => w.hero === h.id)).toBe(true); }
    for (const w of WEAPONS) expect(mapsOf(w.id), w.id).toHaveLength(w.maps ? 3 : 10); expect(weaponsOn(1).map(w => w.id).sort()).toEqual(Object.values(STARTER).sort());
  }, 30000);
  it("what does not come from a map is never a weapon", () => { const rng = seeded(3); for (let i = 0; i < 500; i++) expect(slotOf(makeItem(12, "archer", rng, { bare: true, any: true }))).not.toBe("weapon"); });
  it("a map gives its weapon for sure when the goal is reached for the first time, on that map only", () => {
    for (const [index, again] of [[12, false], [12, true], [3, false]] as const) {
      const p = player("archer"); if (again) p.cleared[STAGES[index]!.id] = 1; const g = empty(index, "archer", p), homes = homesOn(index + 1).map(w => w.id); g.goal.need = 1; (g as unknown as { progress(): void }).progress();
      expect(g.drops.flatMap(d => (d.item && d.item.rarity >= 1 ? [baseOf(d.item).type] : [])).sort()).toEqual(again ? [] : homes.sort()); expect(homes).toHaveLength(index === 12 ? 2 : 0);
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
    const ids: PowerId[] = ["leech", "rising", "absorb", "twice", "net", "fist", "ripe", "soft", "seeds", "calm", "hand", "nut", "company", "lungs"], rng = seeded(4);
    for (const w of WEAPONS) { const seen = new Set<string>(); for (let i = 0; i < 700; i++) { const it = makeItem(9, w.hero, rng, { base: baseOfType(w.id), exact: i % 2 ? 2 : 3 }); expect(it.power).toBeDefined(); seen.add(it.power!); } for (const id of ids) expect(seen.has(id), `${id} on ${w.id}`).toBe(true); }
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
  it("the Whirlpool pulls raiders into the crash", () => { const { g, foe } = duel("maul", 0, "u-eddy"); clearing(g); const far = { ...foe, id: 77, x: foe.x, y: foe.y + 3 }; foe.stun = far.stun = 1e6; g.foes.push(far); run(g, 1.6, { attack: true }); expect(Math.hypot(far.x - foe.x, far.y - foe.y)).toBeLessThan(2); });
  it("Three Strings shoot three bolts that jump, Two Wings shoot at two", () => {
    const { g } = duel("crossbow", 0, "u-strings"); g.step(1 / 60, { ...noInput(), attack: true }); let most = 0; for (let i = 0; i < 40; i++) { g.step(1 / 60, noInput()); most = Math.max(most, g.shots.filter(s => s.by === "hero" && !s.ally).length); } expect(most).toBe(3);
    const w = duel("crossbow", 0, "u-wings"), other = { ...w.foe, id: 77, x: w.g.hero.x, y: w.g.hero.y + 3 }; w.foe.stun = other.stun = 1e6; w.g.foes.push(other); run(w.g, 3, { attack: true }); expect(other.health).toBeLessThan(1e9); expect(w.foe.health).toBeLessThan(1e9); expect(damage("crossbow", "u-wings").done).toBeGreaterThan(0);
  });
});

describe("the weapons of the regions after the Oasis", () => {
  /** A raider beside the other one; both stand still and never fall. */
  const second = (g: Game, foe: Game["foes"][number], x: number, y: number) => { const o = { ...foe, id: 900 + g.foes.length, x: g.hero.x + x, y: g.hero.y + y }; g.foes.push(o); foe.stun = o.stun = 1e6; return o; };
  const swing = (g: Game, seconds: number) => run(g, seconds, { attack: true }), hitsOn = (all: Game["events"], id: number) => all.flatMap(e => (e.k === "hit" && e.foe === id ? [e.n] : []));
  it("the ribbon strikes again on its way back", () => { const { g, foe } = duel("ribbon"); foe.stun = 1e6; g.allies = []; const e = swing(g, 0.5); expect(hitsOn(e, foe.id)).toHaveLength(2); });
  it("stabs in the same raider get harder, and start again at another one", () => { const { g, foe } = duel("needle"); foe.stun = 1e6; swing(g, 4); expect(g.me.spotHits).toBeGreaterThan(8); const o = second(g, foe, -1.2, 0); foe.gone = true; g.foes = [o]; swing(g, 0.3); expect(g.me.spot).toBe(o.id); expect(g.me.spotHits).toBeLessThan(4); });
  it("the buckler catches some hits, but only while attacking", () => { const caught = (attack: boolean) => { const { g, foe } = duel("buckler"); foe.stun = 1e6; g.hero.health = g.sheet.health = 1e6; let n = 0; for (let i = 0; i < 200; i++) { run(g, 0.1, { attack }); g.hero.safe = 0; g.hurtHero(10, foe); n += g.events.filter(e => e.k === "blocked").length; g.events = []; } return n; }; expect(caught(false)).toBe(0); expect(caught(true)).toBeGreaterThan(8); });
  it("a first cut after waiting is harder", () => { const first = (wait: number) => { const { g, foe } = duel("sheath"); foe.stun = 1e6; g.allies = []; g.hero.focus = 0; g.sheet.crit = 0; swing(g, 1.2); run(g, wait); const was = foe.health; for (let i = 0; i < 40 && foe.health === was; i++) swing(g, 1 / 60); return was - foe.health; }; expect(first(2.4)).toBeGreaterThan(first(0.1) * 1.4); });
  it("cracks count for everyone, three at most, and close again", () => { const { g, foe } = duel("pick"); foe.stun = 1e6; g.me.plain = true; swing(g, 5); expect(foe.crack).toBe(3); const n = (f: () => void) => { const was = foe.health; f(); return was - foe.health; }; g.sheet.crit = 0; const hard = n(() => g.hitFoe(foe, 1e5, null, true, true, true)); run(g, 6); expect(foe.crack).toBe(0); expect(hard).toBeGreaterThan(n(() => g.hitFoe(foe, 1e5, null, true, true, true)) * 1.02); });
  it("stone fists make skills ready sooner", () => { const left = (type: string) => { const { g, foe } = duel(type); foe.stun = 1e6; g.hero.waits[0] = 10; swing(g, 4); return g.hero.waits[0]!; }; expect(left("fists")).toBeLessThan(left("great") - 0.7); });
  it("the ram hits harder when there is nowhere to go", () => { const n = (behind: boolean) => { const { g, foe } = duel("ram"); foe.stun = 1e6; g.sheet.crit = 0; if (behind) second(g, foe, foe.x - g.hero.x + foe.r + 0.6, 0); g.hitFoe(foe, 1e5, null, false); return 1e9 - foe.health; }; expect(n(true)).toBeGreaterThan(n(false) * 1.15); });
  it("a millstone rolls over everyone, harder each time", () => { const { g, foe } = duel("millstone"); g.sheet.crit = 0; const o = second(g, foe, 4, 0), p = second(g, foe, 5, 0), e = swing(g, 1.3); expect(hitsOn(e, foe.id).length).toBeGreaterThan(0); expect(hitsOn(e, p.id)[0]!).toBeGreaterThan(hitsOn(e, foe.id)[0]!); expect(hitsOn(e, o.id).length).toBeGreaterThan(0); });
  it("the standard cheers everyone, also companions", () => { const { g, foe } = duel("standard"); foe.stun = 1e6; expect(g.me.cheerTime).toBe(0); swing(g, 1); expect(g.me.cheerTime).toBeGreaterThan(3); expect(g.me.cheer).toBeGreaterThan(5); run(g, 5); expect(g.me.cheerTime).toBe(0); });
  it("the water heals, but only when it hits", () => { const { g, foe } = duel("waterpole"); foe.stun = 1e6; g.sheet.regen = 0; g.hero.health = 10; swing(g, 3); expect(g.hero.health).toBeGreaterThan(12); const b = duel("waterpole").g; b.foes = []; b.sheet.regen = 0; b.hero.health = 10; swing(b, 3); expect(b.hero.health).toBe(10); });
  it("the net holds raiders far away, and they are hurt more", () => { const { g, foe } = duel("net"); foe.x = g.hero.x + 2.4; let held = 0; for (let i = 0; i < 90; i++) { swing(g, 1 / 60); held = Math.max(held, foe.stun); } expect(held).toBeGreaterThan(0.8); });
  it("the tower shield covers its owner half as much as the others", () => { const { g } = duel("tower"), hurt = (type: string) => { const d = duel(type).g; d.hero.health = d.sheet.health = 1e6; for (let i = 0; i < 60; i++) { d.hero.safe = 0; d.hurtHero(1000, null); } return 1e6 - d.hero.health; }; expect(g.me.armPower).toBeGreaterThan(14); expect(hurt("tower") / hurt("spear")).toBeLessThan(0.96); });
  it("every third throw of the rope dart ties up feet", () => { const { g, foe } = duel("dart"); foe.stun = 1e6; let slow = 0; for (let i = 0; i < 120; i++) { swing(g, 1 / 60); slow = Math.max(slow, foe.slow); } expect(slow).toBeGreaterThan(0.4); });
  it("cuts of the hand blades go on hurting, five at most", () => { const { g, foe } = duel("claws"); foe.x = g.hero.x + 1.2; foe.stun = 1e6; g.allies = []; swing(g, 3); expect(foe.cuts).toBe(5); const was = foe.health; run(g, 1); expect(foe.health).toBeLessThan(was); run(g, 5); const after = foe.health; run(g, 1); expect(foe.health).toBe(after); });
  it("a raider that falls by its cuts counts as defeated", () => { const { g, foe } = duel("claws"); foe.x = g.hero.x + 1.2; foe.stun = 1e6; swing(g, 1); run(g, 0.5); foe.health = 1; const e = run(g, 1); expect(e.some(x => x.k === "defeat")).toBe(true); expect(e.some(x => x.k === "xp")).toBe(true); });
  it("a pepper jar leaves hot ground", () => { const { g, foe } = duel("jars"); foe.x = g.hero.x + 3; foe.stun = 1e6; swing(g, 1); expect(g.areas.some(a => a.look === "fire" && a.by === "hero")).toBe(true); });
  it("a defeat with the long knife makes the next hits critical", () => { const { g, foe } = duel("longknife"); foe.health = 1; g.hitFoe(foe, 50, null, false); expect(g.hero.focus).toBeGreaterThan(1); });
  it("arrows of the great bow get harder from the same place, not while walking", () => { const n = (x: number) => { const { g, foe } = duel("greatbow"); foe.stun = 1e6; g.me.plain = true; run(g, 6, { attack: true, x }); return g.me.stance; }; expect(n(0)).toBe(4); expect(n(-1)).toBeLessThan(3); });
  it("the last two bolts of the repeating crossbow are harder", () => { const { g, foe } = duel("repeater"); foe.stun = 1e6; g.sheet.crit = 0; const n = hitsOn(swing(g, 2.2), foe.id); expect(n[5]!).toBeGreaterThan(n[1]! * 1.3); });
  it("tied raiders share what one of them gets", () => { const { g, foe } = duel("cord"), o = second(g, foe, 2.6, 3); foe.tied = o.tied = 4; g.hitFoe(foe, 1000, null, true); expect(o.health).toBeLessThan(1e9); const b = duel("bow"), q = second(b.g, b.foe, 2.6, 3); b.foe.tied = q.tied = 4; b.g.hitFoe(b.foe, 1000, null, true); expect(q.health).toBe(1e9); });
  it("the fan crossbow kicks back from raiders close by", () => { const { g, foe } = duel("fan"); foe.x = g.hero.x + 1.4; foe.stun = 1e6; const x = g.hero.x; swing(g, 0.5); expect(g.hero.x).toBeLessThan(x - 0.3); });
  it("named weapons do what they say", () => {
    const with_ = (type: string, power: PowerId) => { const d = duel(type, 0, power); d.foe.stun = 1e6; return d; };
    { const { g, foe } = with_("longknife", "u-word"); foe.max = 100; foe.health = 36; foe.guard = 0; foe.stun = 0; g.sheet.crit = 0; g.hero.focus = 0; g.hitFoe(foe, 18, null, false); expect(foe.gone).toBe(true); }
    { const { g, foe } = with_("pick", "u-miner"), o = second(g, foe, 1.2, 2); g.me.plain = true; swing(g, 5); foe.health = 1; g.hitFoe(foe, 99, null, false); expect(foe.gone).toBe(true); expect(o.crack).toBe(3); }
    { const { g, foe } = with_("claws", "u-cat"); foe.x = g.hero.x + 1.2; const o = second(g, foe, 1.2, 1.9); let most = 0; for (let i = 0; i < 120; i++) { swing(g, 1 / 60); most = Math.max(most, foe.cuts); } expect(most).toBeLessThan(5); expect(o.health).toBeLessThan(1e9); }
    { const { g } = with_("standard", "u-camp"); swing(g, 3); expect(g.areas.filter(a => a.look === "banner")).toHaveLength(1); }
    { const { g, foe } = with_("millstone", "u-oldmill"), e = swing(g, 2); expect(hitsOn(e, foe.id).length).toBeGreaterThan(1); }
    { const { g } = with_("waterpole", "u-well"); swing(g, 12); expect(g.hero.shell).toBeGreaterThan(g.sheet.health * 0.1); expect(g.hero.shell).toBeLessThanOrEqual(g.sheet.health * 0.181); }
    { const { g } = with_("twin", "u-breeze"); g.hero.dodges = 0; g.hero.dodgeWait = 99; swing(g, 4); expect(g.hero.dodges).toBeGreaterThan(0); }
    { const { g, foe } = with_("cord", "u-rope"), o = second(g, foe, 2.6, 2); o.tied = 4; const was = Math.abs(o.y - foe.y); swing(g, 3); o.tied = 4; swing(g, 1); expect(Math.abs(o.y - foe.y)).toBeLessThan(was); }
  });
  it("the new abilities of any weapon", () => {
    const with_ = (power: PowerId) => { const d = duel("curved", 0, power); d.foe.stun = 1e6; d.g.sheet.crit = 0; return d; };
    { const { g, foe } = with_("soft"); swing(g, 3); expect(foe.soft).toBeGreaterThan(0); }
    { const { g } = with_("seeds"); expect(swing(g, 4).some(e => e.k === "shot" && e.look === "seed")).toBe(true); }
    { const { g, foe } = with_("calm"), n = hitsOn(swing(g, 0.7), foe.id); expect(n[0]!).toBeGreaterThan(n[1]! * 1.5); }
    { const { g } = with_("hand"); run(g, 0.5, { skill: 0 }); expect(g.me.ready).toBe(3); swing(g, 1.6); expect(g.me.ready).toBe(0); }
    { const guard = (p: PowerId) => { const { g, foe } = with_(p); foe.guard = 1e6; g.hitFoe(foe, 1000, null, false); return 1e6 - foe.guard; }; expect(guard("nut")).toBeGreaterThan(guard("cold") * 1.8); }
    { const { g } = with_("lungs"); Object.assign(g, { rng: () => 0.2 }); g.hero.vigor = 0; swing(g, 3); const a = g.hero.vigor, b = with_("cold").g; b.hero.vigor = 0; swing(b, 3); expect(a).toBeGreaterThan(b.hero.vigor); }
  });
  it("what belongs to the regions after the Oasis is never found in it", () => { const rng = seeded(2), late = (map: number) => { let n = 0; for (let i = 0; i < 3000; i++) { const p = makeItem(map, "wanderer", rng, { any: true, slot: "weapon", map, exact: i % 2 ? 4 : 3 }).power!; if (POWERS[p].late) n++; } return n; }; for (const m of [1, 3, 6]) expect(late(m)).toBe(0); expect(late(7)).toBeGreaterThan(100); });
  it("special arrows work with every new weapon of the Archer", () => {
    for (const type of ["repeater", "greatbow", "cord", "fan", "blowpipe", "skybow"]) { const { g, foe } = duel(type); foe.stun = 1e6; g.profile.arrows.pepper = 5; g.profile.nock = "pepper"; g.hero.quiver = [5, 0]; const e = swing(g, 4); expect(e.some(x => x.k === "arrow"), type).toBe(true); expect(g.profile.arrows.pepper, type).toBeLessThan(5); }
  });
});

describe("weapons of later maps on earlier ones, when playing harder", () => {
  const types = (map: number, steps: number | undefined, hero: "wanderer" | "archer" = "wanderer", n = 4000) => { const rng = seeded(11), seen = new Map<string, number>(); for (let i = 0; i < n; i++) { const t = baseOf(makeItem(map, hero, rng, { any: true, slot: "weapon", map, steps })).type!; seen.set(t, (seen.get(t) ?? 0) + 1); } return seen; };
  it("Hard or 4 stars count as one step, Master or 8 stars as two, and never more", () => { expect([[0, 0], [0, 3], [0, 4], [0, 7], [0, 8], [0, 13], [1, 0], [1, 4], [2, 0], [2, 13]].map(([t, s]) => stepsOf(t!, s!))).toEqual([0, 0, 1, 1, 2, 2, 1, 2, 2, 2]); });
  it("without more difficulty nothing changes, to the last number", () => { for (const map of [1, 9, 18, 30]) { const make = (steps?: number) => { const rng = seeded(5); return Array.from({ length: 300 }, () => makeItem(map, "archer", rng, { any: true, map, steps })); }; expect(make(0)).toEqual(make()); } });
  it("each step brings the rare types of the next region, and nothing else", () => {
    for (const s of STAGES) for (const steps of [1, 2]) { const here = [...weaponsOn(s.level).filter(w => !w.hard), ...earlyOn(s.level, steps)].map(w => w.id); expect([...types(s.level, steps, "wanderer", 2500).keys()].sort(), `${s.name} ${steps}`).toEqual([...here].sort()); }
    expect(earlyOn(1, 1).map(w => w.id).sort()).toEqual(["hook", "ribbon", "standard"]); expect(earlyOn(30, 2)).toHaveLength(0);
  }, 60000);
  it("they stay rarer than on their own maps, and mostly fit the own class", () => { const own = types(1, 1).get("ribbon")!, home = types(7, 0).get("ribbon")!; expect(own).toBeGreaterThan(400); expect(own).toBeLessThan(home * 0.7); expect(types(1, 1).get("standard")!).toBeLessThan(own); expect([...types(1, 2)].filter(([t]) => earlyOn(1, 2).some(w => w.id === t)).reduce((n, [, c]) => n + c, 0) / 4000).toBeCloseTo(EARLY.part, 1); });
  it("those that are hard to get never come early", () => { for (const w of WEAPONS.filter(w => w.hard)) for (const step of [1, 2]) expect(earlyMapsOf(w.id, step), w.id).toHaveLength(0); });
  it("any rarity works, also a legendary one in the first region", () => { for (let rarity = 0; rarity < 5; rarity++) { const rng = seeded(rarity); for (let i = 0; i < 400; i++) { const it = makeItem(3, "archer", rng, { any: true, slot: "weapon", map: 3, steps: 2, exact: rarity as 0 | 1 | 2 | 3 | 4 }); if (rarity > 2) expect(it.power).toBeDefined(); if (rarity === 4) expect(POWERS[it.power!].unique!.type).toBe(baseOf(it).type); } } });
  it("a map gives them only when it is played harder", () => {
    const found = (tier: number, twists: (typeof TWISTS)[number]["id"][]) => { const p = player("wanderer"), base = empty(0, "wanderer", p), g = new (base.constructor as typeof Game)(STAGES[0]!, p, tier, 3, false, undefined, twists); for (let i = 0; i < 600; i++) g.dropItem(g.hero.x, g.hero.y, { slot: "weapon" }); return g.drops.some(d => d.item && baseOf(d.item).type === "ribbon"); };
    expect(found(0, [])).toBe(false); expect(found(0, ["fast"])).toBe(false); expect(found(0, ["fast", "tough"])).toBe(true); expect(found(1, [])).toBe(true);
  });
  it("the stars that bring them bring raiders as strong as there, and finds of that level; fewer stars change nothing", () => {
    const at = (index: number, twists: (typeof TWISTS)[number]["id"][], tier = 0) => { const p = player("wanderer"), base = empty(index, "wanderer", p); return new (base.constructor as typeof Game)(STAGES[index]!, p, tier, 3, false, undefined, twists); }, four = ["named", "traps", "dry", "tired"] as const, eight = ["fast", "crowd", "fierce", "tough"] as const;
    expect([[0, 3], [0, 4], [0, 8], [1, 0], [1, 4], [1, 8], [2, 13]].map(([t, s]) => levelsUp(t!, s!))).toEqual([0, 6, 12, 0, 6, 6, 0]);
    expect(at(0, ["named", "traps", "dry"]).level).toBe(1); const a = at(0, [...four]), b = at(0, [...eight]), there = at(6, []); expect(a.level).toBe(7); expect(b.level).toBe(13);
    expect(a.land.health).toBeCloseTo(there.land.health * EARLY.hard); expect(a.land.damage).toBeCloseTo(there.land.damage * EARLY.hard); expect(a.land.xp).toBeLessThanOrEqual(there.land.xp); expect(at(13, [...four]).land.health).toBeGreaterThan(at(13, []).land.health);
    const weakest = (g: Game) => Math.min(...g.foes.filter(f => f.def.id === "tomato" && !f.trait).map(f => f.health)); expect(weakest(a)).toBeGreaterThan(weakest(at(0, [])) * 2.5);
    a.dropItem(a.hero.x, a.hero.y, { slot: "weapon" }); expect(a.drops.at(-1)!.item!.level).toBeGreaterThanOrEqual(7);
    expect([levelForStars(STAGES[0]!, 0, 4), levelForStars(STAGES[0]!, 0, 8), levelForStars(STAGES[5]!, 0, 4)]).toEqual([needLevel(STAGES[6]!, 0), needLevel(STAGES[12]!, 0), needLevel(STAGES[11]!, 0)]); expect(levelForStars(STAGES[29]!, 0, 8)).toBeGreaterThan(needLevel(STAGES[29]!, 0));
  });
});

describe("two more weapons for every class", () => {
  const swing = (g: Game, seconds: number) => run(g, seconds, { attack: true }), hitsOn = (all: Game["events"], id: number) => all.flatMap(e => (e.k === "hit" && e.foe === id ? [e.n] : []));
  const second = (g: Game, foe: Game["foes"][number], x: number, y: number) => { const o = { ...foe, id: 900 + g.foes.length, x: g.hero.x + x, y: g.hero.y + y }; g.foes.push(o); foe.stun = o.stun = 1e6; return o; };
  const calm = (type: string, power?: PowerId) => { const d = duel(type, 0, power); clearing(d.g); d.foe.stun = 1e6; d.g.sheet.crit = 0; d.g.allies = []; d.foe.guard = 0; return d; };
  it("the lantern sets down one light, and everyone hits harder in it", () => { const { g, foe } = calm("lantern"); swing(g, 4); const all = g.areas.filter(a => a.look === "light" && !a.done); expect(all).toHaveLength(1); const n = () => { const was = foe.health; g.hitFoe(foe, 1e5, null, true, true, true); return was - foe.health; }; const lit = n(); g.areas = []; expect(lit).toBeGreaterThan(n() * 0.95); let a = 0, b = 0; for (let i = 0; i < 40; i++) { g.areas = all; a += n(); g.areas = []; b += n(); } expect(a / b).toBeGreaterThan(1.08); });
  it("the harbor light heals whoever stands in it", () => { const { g } = calm("lantern", "u-harbor"); g.sheet.regen = 0; swing(g, 1.5); g.hero.health = 10; run(g, 1); expect(g.hero.health).toBeGreaterThan(10 + g.sheet.health * 0.015); });
  it("two attacks after a dodge are harder, and bring the next dodge closer", () => { const { g, foe } = calm("cape"); foe.r = 3; const first = hitsOn(swing(g, 0.3), foe.id)[0]!; run(g, 2); run(g, 1 / 60, { dodge: true }); run(g, 0.4); foe.x = g.hero.x + 1.2; foe.y = g.hero.y; expect(g.me.aside).toBe(2); g.hero.dodges = 0; g.hero.dodgeWait = 50; const n = hitsOn(swing(g, 1.6), foe.id); expect(n[0]!).toBeGreaterThan(first * 1.3); expect(g.me.aside).toBe(0); expect(g.hero.dodgeWait).toBeLessThan(47); });
  it("the passing shadow cuts whom it dodges past, once", () => { const { g, foe } = calm("cape", "u-passing"); foe.x = g.hero.x + 1; const e = run(g, 0.5, { dodge: true, x: 1 }); expect(hitsOn(e, foe.id).length).toBeGreaterThan(0); expect(hitsOn(e, foe.id).length).toBeLessThan(3); });
  it("darts make a raider strike softer, five at most, and then it is as strong as before", () => { const { g, foe } = calm("blowpipe"); foe.damage = 100; swing(g, 3); expect(foe.weak).toBe(5); expect(foe.damage).toBeLessThan(75); expect(foe.damage).toBeGreaterThan(35); run(g, 6); expect(foe.weak).toBe(0); expect(foe.damage).toBeCloseTo(100, 5); });
  it("the hook pulls a raider in, and the hero to a captain", () => {
    const { g, foe } = calm("hook"), x = g.hero.x; foe.x = x + 4.4; swing(g, 0.8); expect(foe.x - g.hero.x).toBeLessThan(2.6); expect(g.hero.x).toBeCloseTo(x, 3);
    const c = calm("hook"); c.foe.captain = true; c.foe.x = c.g.hero.x + 4.4; const at = c.g.hero.x, was = c.foe.x; swing(c.g, 0.3); expect(c.g.hero.x).toBeGreaterThan(at + 2); expect(c.foe.x).toBeCloseTo(was, 3);
    const b = calm("hook", "u-boat"), o = second(b.g, b.foe, 4.4, 1.8); b.foe.x = b.g.hero.x + 4.4; swing(b.g, 0.8); expect(Math.hypot(o.x - b.g.hero.x, o.y - b.g.hero.y)).toBeLessThan(3.2);
  });
  it("the first cut after the hook is harder", () => { const { g, foe } = calm("hook"), n = (reeled: number) => { foe.reeled = reeled; let got = 0; for (let i = 0; i < 90 && !got; i++) got = hitsOn(swing(g, 1 / 60), foe.id)[0] ?? 0; return got; }; foe.x = g.hero.x + 1.2; n(0); run(g, 2); const plain = n(0); run(g, 2); expect(n(2)).toBeGreaterThan(plain * 1.4); });
  it("the forge hammer sets on fire, and glows after seven blows", () => { const { g, foe } = calm("forge"); swing(g, 1); expect(foe.burnTime).toBeGreaterThan(0); expect(g.areas.some(a => a.look === "fire")).toBe(false); swing(g, 8); expect(g.areas.some(a => a.look === "fire") || g.me.lastBig > 0).toBe(true); });
  it("fire spreads from a burning raider that falls", () => { const { g, foe } = calm("forge", "u-straw"), o = second(g, foe, 2.6, 1.6); foe.burn = 5; foe.burnTime = 3; foe.health = 1; g.hitFoe(foe, 99, null, true, true); expect(foe.gone).toBe(true); expect(o.burnTime).toBeGreaterThan(0); });
  it("the crack of the pillar reaches raiders far behind", () => { const { g, foe } = calm("pillar"), o = second(g, foe, 5.5, 0); expect(hitsOn(swing(g, 1.4), o.id).length).toBeGreaterThan(0); });
  it("gusts blow away what raiders shoot", () => { const { g, foe } = calm("gust"); let hurt = 0; for (const attack of [false, true]) { g.shots = []; g.hero.health = g.sheet.health = 1e6; hurt = 0; for (let i = 0; i < 40; i++) { g.hero.safe = 0; if (i % 4 === 0) g.shoot(g.hero.x + 4, g.hero.y, Math.PI, 6, 6, 0.2, 50, "foe", "seed"); hurt += run(g, 0.1, { attack, aim: { x: g.hero.x + 3, y: g.hero.y } }).filter(e => e.k === "hurt").length; } if (!attack) expect(hurt).toBeGreaterThan(5); } expect(hurt).toBeLessThan(4); expect(foe.slow).toBeGreaterThan(0); });
  it("high arrows fly over the first raider, land behind it, and hit harder from afar", () => { const { g, foe } = calm("skybow"), o = second(g, foe, 6, 0), aim = { x: o.x, y: o.y }; foe.x = g.hero.x + 2; const e = run(g, 1, { attack: true, aim }); expect(hitsOn(e, o.id).length).toBeGreaterThan(0); expect(hitsOn(e, foe.id)).toHaveLength(0); });
  it("traps wait, at most six, and snap shut when someone steps in", () => {
    const { g, foe } = calm("traps"); g.foes = []; swing(g, 6); const traps = () => g.shots.filter(s => s.look === "trap" && !s.done); expect(traps().length).toBeGreaterThan(3); expect(traps().length).toBeLessThanOrEqual(6); run(g, 1.5); const t = traps()[0]!; expect(t.vx).toBe(0);
    foe.x = t.x; foe.y = t.y; foe.stun = 0; g.foes = [foe]; const was = traps().length; run(g, 0.05); expect(foe.health).toBeLessThan(1e9); expect(foe.stun).toBeGreaterThan(0.3); expect(traps().length).toBeLessThan(was); run(g, 14); expect(traps()).toHaveLength(0);
  });
  it("the clever fox leaves two new traps, which leave none", () => { const { g, foe } = calm("traps", "u-fox"); foe.x = g.hero.x + 4; run(g, 0.3, { attack: true }); let most = 0; for (let i = 0; i < 60; i++) { run(g, 1 / 60); most = Math.max(most, g.shots.filter(s => s.look === "trap" && !s.done).length); } expect(most).toBe(2); });
  it("the shield jumps on, comes back, and gives a rind", () => { const { g, foe } = calm("disc"), all = [[4, 1.8], [5, 3.4], [3.4, 4.6]].map(([x, y]) => second(g, foe, x!, y!)); foe.x = g.hero.x + 3; const e = run(g, 0.3, { attack: true }); e.push(...run(g, 2.2)); for (const o of all) expect(hitsOn(e, o.id).length, String(o.id)).toBeGreaterThan(0); expect(g.hero.shell).toBeGreaterThan(g.sheet.health * 0.03); expect(g.shots.filter(s => s.look === "disc" && !s.done)).toHaveLength(0); });
});
