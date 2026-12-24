import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { HUNT } from "../src/content/balance";
import { HEROES, type HeroId } from "../src/content/heroes";
import { BASES } from "../src/content/items";
import { huntsOn, weaponById, WEAPONS, type WeaponId } from "../src/content/weapons";
import { Game, noInput, type GameEvent, type Input } from "../src/core/game";
import { hunt, huntChance, huntFor } from "../src/core/hunt";
import { baseOf, baseOfType, makeItem } from "../src/core/items";
import { heroOf, readProfile, wearItem } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { fairProfile, slim } from "../src/net/protocol";
import { empty, player } from "./helpers";

const run = (g: Game, seconds: number, input: Partial<Input> = {}, each?: () => void) => { const all: GameEvent[] = []; for (let t = 0; t < seconds; t += 1 / 60) { each?.(); g.step(1 / 60, { ...noInput(), ...input }); all.push(...g.events); g.events = []; } return all; };
const bigs = (e: GameEvent[]) => e.filter(e => e.k === "big").length;
/** A hero with this weapon and raiders at these places, that never fall, never strike and stay where they are. */
function field(type: WeaponId, places: [number, number][] = [[1.3, 0]]) {
  const w = weaponById(type), p = player(w.hero); p.team = []; heroOf(p).worn.weapon = { uid: 1, base: baseOfType(type), level: 5, rarity: 0, stats: { damage: 20 }, up: 0, style: 0 };
  const g = empty(0, w.hero, p), all = new Game(STAGES[0]!, player(w.hero), 0, 3).foes.filter(f => !f.def.trick && !f.boss).slice(0, places.length), at = { x: g.hero.x, y: g.hero.y }; g.sheet.crit = 0;
  g.foes = all; const hold = () => all.forEach((f, i) => { f.x = at.x + places[i]![0]; f.y = at.y + places[i]![1]; f.health = f.max = 1e9; f.damage = 0; f.guard = 0; f.trait = null; f.stun = Math.max(f.stun, 0.1); }); hold();
  return { g, foes: all, hold, me: g.me };
}
const near = (id: WeaponId): [number, number][] => (id === "greatbow" || id === "crossbow" ? [[3, 0]] : id === "spear" ? [[2.3, 0]] : id === "ram" ? [[1.3, 0], [2.3, 0]] : [[1.3, 0]]);

describe("the big moment of a weapon", () => {
  const own = WEAPONS.filter(w => w.big);
  it("two or more types of every class have one, with a name in Arabic", () => { for (const h of HEROES) expect(own.filter(w => w.hero === h.id).length, h.id).toBeGreaterThanOrEqual(2); for (const w of own) { expect(w.big!.ar).toMatch(/[\u064B-\u0652]/); expect(w.big!.text.length).toBeLessThan(150); } });
  it("comes in a fight, again and again, and makes a real difference", () => {
    const special: WeaponId[] = ["mace", "daggers", "knives"];
    for (const w of own.filter(w => !special.includes(w.id))) { const { g, hold } = field(w.id, near(w.id)), e = run(g, 25, { attack: true }, hold); expect(bigs(e), w.id).toBeGreaterThanOrEqual(2); expect(bigs(e), w.id).toBeLessThan(20); }
    for (const w of own) { const { g, hold, me } = field(w.id, near(w.id)); me.plain = true; expect(bigs(run(g, 12, { attack: true }, hold)), w.id).toBe(0); }
  });
  it("types without one never have it", () => { for (const id of ["curved", "bow", "maul", "ribbon"] as const) { const { g, hold, me } = field(id); expect(bigs(run(g, 10, { attack: true }, hold))).toBe(0); expect(me.load).toBe(0); } });
  it("is lost when nothing fills it for a while, and with another weapon", () => { const { g, me } = field("great"); me.load = 0.6; me.loadLeft = 8; run(g, 7); expect(me.load).toBeCloseTo(0.6); run(g, 2); expect(me.load).toBe(0); me.load = 1; heroOf(g.profile).worn.weapon!.base = baseOfType("maul"); g.refresh(); expect(me.load).toBe(0); });
  it("twin swords cut twice for a while, and the hero walks", () => { const { g, hold, foes, me } = field("twin"); for (let i = 0; i < 40 && me.frenzy <= 0; i++) run(g, 0.25, { attack: true }, hold); expect(me.frenzy).toBeGreaterThan(0); const x = g.hero.x; run(g, 0.4, { attack: true, x: -1 }); expect(x - g.hero.x).toBeGreaterThan(0.7); expect(foes[0]!.health).toBeLessThan(1e9); });
  it("the thrusting sword goes through to those far behind", () => { const { g, hold, foes, me } = field("needle", [[1.3, 0], [4.8, 0]]); me.load = 1; me.loadLeft = 8; me.spot = me.needled = foes[0]!.id; let least = 1e9; run(g, 2, { attack: true }, () => { least = Math.min(least, foes[1]!.health); hold(); }); expect(least).toBeLessThan(1e9); });
  it("hits taken fill the greatsword and the tower shield", () => { for (const id of ["great", "tower"] as const) { const { g, me, foes } = field(id); g.hero.safe = 0; g.hurtHero(g.sheet.health * 0.2, foes[0]!); expect(me.load, id).toBeGreaterThan(0.1); } });
  it("the axe spins after five defeats", () => { const { g, me, foes } = field("axe"); for (let i = 0; i < 5; i++) { const f = g.addFoe({ x: g.hero.x + 1, y: g.hero.y, foe: foes[0]!.def.id, pack: 1 }, true); f.health = 1; g.hitFoe(f, 99, null, false); } expect(me.load).toBe(1); foes[0]!.stun = 9; const e = run(g, 0.5); expect(bigs(e)).toBe(1); expect(me.whirl).toBeGreaterThan(1); });
  it("three cracks break open with the long split, and the pieces hit those around", () => { const { g, hold, foes } = field("pick", [[1.3, 0], [1.3, 2.2]]); let side = 0; const e = run(g, 9, { attack: true }, () => { side = Math.max(side, 1e9 - foes[1]!.health); hold(); }); expect(bigs(e)).toBeGreaterThan(0); expect(side).toBeGreaterThan(0); });
  it("the ram needs a wall or somebody behind", () => { const alone = field("ram"); expect(bigs(run(alone.g, 6, { attack: true }, alone.hold))).toBe(0); });
  it("the mace catches one hit every eight seconds, whole", () => { const { g, me, foes, hold } = field("mace"); run(g, 8.2, {}, hold); expect(me.load).toBe(1); const was = g.hero.health; g.hero.safe = 0; expect(g.hurtHero(50, foes[0]!)).toBe(false); expect(g.hero.health).toBe(was); expect(me.load).toBe(0); g.hero.safe = 0; expect(g.hurtHero(50, foes[0]!)).toBe(true); });
  it("the bolt breaks and flies on", () => { const { g, hold, foes, me } = field("crossbow", [[3, 0], [5, 0.9]]); me.load = 1; me.loadLeft = 8; me.step = 2; me.stepTime = 1; let far = 0; run(g, 2.5, { attack: true }, () => { far = Math.max(far, 1e9 - foes[1]!.health); hold(); }); expect(far).toBeGreaterThan(0); });
  it("the fifth arrow of the great bow is three times as hard", () => { const { g, hold } = field("greatbow", [[3, 0]]), hits: number[] = []; for (const e of run(g, 9, { attack: true }, hold)) if (e.k === "hit") hits.push(e.n); expect(Math.max(...hits)).toBeGreaterThan(hits[0]! * 2.8); });
  it("bow and daggers: the first attack after the change", () => { const { g, hold } = field("daggers"); run(g, 1, { attack: true }, hold); g.time += 5; g.hero.close = false; expect(bigs(run(g, 0.6, { attack: true }, hold))).toBe(1); });
  it("six knives nail a raider, and the next stab is far harder", () => { const { g, foes, hold } = field("knives"), f = foes[0]!; f.nailed = 2; const e = run(g, 1.2, { attack: true }, hold), n = e.flatMap(e => (e.k === "hit" ? [e.n] : [])); expect(n[0]!).toBeGreaterThan(n[1]! * 2.5); expect(bigs(e)).toBe(1); expect(f.nailed).toBe(0); const b = field("knives", [[2.6, 0]]); let most = 0; run(b.g, 6, { attack: true }, () => { b.hold(); most = Math.max(most, b.foes[0]!.nailed); }); expect(most).toBeGreaterThan(1); });
  it("a hit caught by the buckler fills it, and the bash always catches", () => { const { g, me, foes } = field("buckler"); g.hero.safe = 0; g.hero.cast = { skill: me.steps.at(-1)!, index: -1, t: 0, hit: false, angle: 0, to: g.hero, wind: 1, total: 1 }; expect(g.hurtHero(50, foes[0]!)).toBe(false); expect(me.load).toBeGreaterThanOrEqual(0.5); });
  it("a defeat readies the long knife", () => { const { g, me, foes } = field("longknife"); const f = g.addFoe({ x: g.hero.x + 1, y: g.hero.y, foe: foes[0]!.def.id, pack: 1 }, true); f.health = 1; g.hitFoe(f, 99, null, false); expect(me.load).toBe(1); });
  it("the wall covers the hero", () => { const { g, hold, me } = field("tower"); me.load = 1; me.loadLeft = 8; run(g, 2, { attack: true }, hold); expect(g.hero.shell).toBeGreaterThan(0); });
});
describe("weapons that are hard to get", () => {
  const hard = WEAPONS.filter(w => w.hard);
  it("one for each class, each with a big moment, in every region after the Oasis", () => { expect(hard.map(w => w.hero).sort()).toEqual(HEROES.map(h => h.id).sort()); expect(new Set(hard.map(w => STAGES[w.home! - 1]!.act))).toEqual(new Set([1, 2, 3, 4])); for (const w of hard) { expect(w.big).toBeDefined(); for (const l of w.maps!) expect(huntFor(l, w.hero)).toBe(w); } expect(huntsOn(1)).toHaveLength(0); });
  it("they are never an ordinary find", () => { const rng = seeded(4); for (const w of hard) for (const map of w.maps!) for (let i = 0; i < 800; i++) expect(baseOf(makeItem(20, w.hero, rng, { any: true, slot: "weapon", map })).type).not.toBe(w.id); });
  it("take about nine maps, and never for ever", () => { const w = hard[0]!, tries: number[] = []; for (let s = 0; s < 3000; s++) { const p = player(w.hero), rng = seeded(s); let n = 1; while (!hunt(p, w, 0, rng)) n++; tries.push(n); } const mean = tries.reduce((a, b) => a + b) / tries.length; expect(mean).toBeGreaterThan(7.5); expect(mean).toBeLessThan(10.5); expect(Math.max(...tries)).toBeLessThan(45); });
  it("every time without it and every star of a challenge adds to the chance", () => { const w = hard[0]!, p = player(w.hero), first = huntChance(p, w); expect(first).toBe(HUNT.first); p.hunts[w.id] = 4; expect(huntChance(p, w)).toBeCloseTo(first + 4 * HUNT.more); expect(huntChance(p, w, 3)).toBeGreaterThan(huntChance(p, w)); });
  it("drops at the goal, Epic at least, only for the own class", () => {
    const win = (hero: HeroId, level: number, n: number) => { const p = player(hero); p.cleared[STAGES[level - 1]!.id] = 1; p.hunts.pick = n; const g = empty(level - 1, hero, p); g.goal.need = 1; (g as unknown as { progress(): void }).progress(); return { p, item: g.drops.map(d => d.item).find(i => i && baseOf(i).type === "pick") }; };
    const a = win("breaker", 9, 99); expect(a.item!.rarity).toBeGreaterThanOrEqual(3); expect(a.p.hunts.pick).toBe(0); expect(win("archer", 9, 99).item).toBeUndefined(); expect(win("breaker", 8, 99).item).toBeUndefined(); expect(win("breaker", 9, 0).p.hunts.pick).toBe(1);
  });
  it("grow with the hero who wears them; others do not", () => {
    for (const [type, grows] of [["pick", true], ["maul", false]] as const) { const p = player("breaker"), item = makeItem(9, "breaker", seeded(1), { base: baseOfType(type), exact: 3 }), was = item.stats.damage!; heroOf(p).level = 15; p.bag.push(item); expect(wearItem(p, item)).toBe(true); expect(item.level).toBe(grows ? 15 : 9); if (grows) expect(item.stats.damage!).toBeGreaterThan(was * 1.2); else expect(item.stats.damage).toBe(was); }
    const p = player("breaker"), g = empty(8, "breaker", p); heroOf(p).worn.weapon = makeItem(1, "breaker", seeded(1), { base: baseOfType("pick"), exact: 3 }); (g as unknown as { gain(n: number): void }).gain(5000); expect(heroOf(p).level).toBeGreaterThan(1); expect(heroOf(p).worn.weapon!.level).toBe(heroOf(p).level);
  });
  it("the save and the party know the count; old saves have none", () => { const p = player("breaker"); p.hunts = { pick: 6, bow: 3, nonsense: 2 }; const read = (x: unknown) => readProfile(JSON.parse(JSON.stringify(x))); expect(read(p).hunts).toEqual({ pick: 6 }); expect(fairProfile(JSON.parse(JSON.stringify(slim(p)))).hunts).toEqual({ pick: 6 }); const old = JSON.parse(JSON.stringify(p)); delete old.hunts; expect(read(old).hunts).toEqual({}); });
  it("every base has its weapon", () => { for (const w of hard) expect(BASES[baseOfType(w.id)]!.type).toBe(w.id); });
});
