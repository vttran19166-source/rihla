import { describe, expect, it } from "vitest";
import { needLevel, STAGES } from "../src/content/acts";
import { BALANCE, landOf } from "../src/content/balance";
import { STOCK_MAX, SUPPLY, supplyGold } from "../src/content/supplies";
import { BOUNTIES, bountyDone, bountyPay, claim, fillBoard, track } from "../src/core/bounties";
import { Game, noInput, type Input } from "../src/core/game";
import { practiceOf, skillPower, skillWait } from "../src/core/hero";
import { conditionOf, levelFor, makeItem, repairCost, statsOf } from "../src/core/items";
import { buildMap } from "../src/core/map";
import { bagPrice, BAG_MAX, biggerBag, canWear, cookOne, heroOf, isOpen, isReached, newProfile, readProfile, repairAll, takeItem, tire, tooLow } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { empty, player } from "./helpers";

const run = (g: Game, seconds: number, input: Partial<Input> = {}) => { for (let t = 0; t < seconds; t += 1 / 60) g.step(1 / 60, { ...noInput(), ...input }); };
const once = (g: Game, input: Partial<Input>) => g.step(1 / 60, { ...noInput(), ...input });

describe("levels open the road", () => {
  it("a map asks for a level, a beaten one never does", () => {
    const p = player(), s = STAGES[5]!; p.cleared[STAGES[4]!.id] = 1; expect(isReached(p, 5)).toBe(true); expect(isOpen(p, 5)).toBe(false); expect(tooLow(p, 5)).toBe(needLevel(s, 0));
    heroOf(p).level = needLevel(s, 0); expect(isOpen(p, 5)).toBe(true); heroOf(p).level = 1; p.cleared[s.id] = 1; expect(isOpen(p, 5)).toBe(true);
  });
  it("no map asks for more than a hero can reach, and the need never goes down", () => { for (let t = 0; t < 3; t++) { let last = 0; for (const s of STAGES) { const p = player(); heroOf(p).level = BALANCE.levelMax; expect(tooLow(p, s.index, t)).toBe(0); expect(needLevel(s, t)).toBeGreaterThanOrEqual(last); last = needLevel(s, t) - 1; } } });
  it("the gate of a road opens when enough raiders are gone", () => {
    const g = new Game(STAGES[0]!, player(), 0, 3), need = g.goal.need; expect(g.goal.done).toBe(false); expect(need).toBe(Math.ceil(g.foes.length * BALANCE.roadPart));
    Object.assign(g.hero, { x: g.map.exit.x, y: g.map.exit.y }); g.use(); expect(g.finished).toBe(false); for (const f of g.foes.slice(0, need)) g.hitFoe(f, 1e6, null, false); expect(g.goal.done).toBe(true); g.foes = []; g.use(); expect(g.finished).toBe(true);
  });
});

describe("work on the notice board", () => {
  it("counts what happens on a map, pays once and hangs up new work", () => {
    const p = player(), rng = seeded(2); fillBoard(p, rng); expect(p.bounties).toHaveLength(BOUNTIES); expect(new Set(p.bounties.map(b => b.kind)).size).toBe(BOUNTIES);
    p.bounties[0] = { kind: "raiders", have: 0, need: 2, level: 3 }; const e = { k: "defeat", id: 1, x: 0, y: 0, art: "", big: false } as never;
    track(p, e, null); expect(p.bounties[0]!.have).toBe(0); track(p, e, "bridge"); expect(claim(p, 0, rng)).toBe(-1); track(p, e, "bridge"); track(p, e, "bridge"); expect(bountyDone(p.bounties[0]!)).toBe(true);
    const pay = bountyPay(p.bounties[0]!), gold = p.gold, herbs = p.herbs; expect(claim(p, 0, rng)).toBeGreaterThanOrEqual(0); expect(p.gold).toBe(gold + pay.gold); expect(p.herbs).toBe(herbs + pay.herbs); expect(p.bounties).toHaveLength(BOUNTIES);
  });
  it("never asks to beat a map again that was not beaten", () => { for (let i = 0; i < 60; i++) { const p = player(); fillBoard(p, seeded(i)); expect(p.bounties.some(b => b.kind === "again")).toBe(false); } });
});

describe("stamina, potions and food", () => {
  it("dodging costs stamina, and is refused without it", () => { const g = empty(); g.hero.vigor = 50; once(g, { dodge: true, x: 1 }); expect(g.hero.vigor).toBeLessThan(40); run(g, 1); g.hero.vigor = 3; g.events = []; const n = g.hero.dodges; once(g, { dodge: true, x: 1 }); expect(g.hero.dodges).toBe(n); expect(g.events.some(e => e.k === "tired")).toBe(true); });
  it("free ones go first, then the store at home; what is not used stays there", () => {
    const p = player(); p.stock.health = 1; const g = new Game(STAGES[0]!, p, 0, 3); g.foes = []; expect(g.hero.potions).toBe(SUPPLY.health.free + 1);
    for (let i = 0; i < SUPPLY.health.free; i++) { g.hero.health = 5; once(g, { potion: true }); g.hero.potionWait = 0; } expect(p.stock.health).toBe(1); g.hero.health = 5; once(g, { potion: true }); expect(p.stock.health).toBe(0); expect(g.hero.potions).toBe(0);
  });
  it("a map only lets you take along what can be carried", () => { const p = player(); p.stock.health = STOCK_MAX; p.stock.power = STOCK_MAX; const g = new Game(STAGES[0]!, p, 0, 3); expect(g.hero.potions).toBe(SUPPLY.health.carry); expect(g.hero.belt[1]).toBe(SUPPLY.power.carry); });
  it("each does what it says, and is not wasted", () => {
    const hurt = (n: number) => (g as unknown as { hurtHero(n: number, f: null): boolean }).hurtHero(n, null), p = player(); Object.assign(p.stock, { stamina: 2, power: 2, guard: 2 }); const g = new Game(STAGES[0]!, p, 0, 3), h = g.hero; g.foes = []; h.safe = 0;
    h.vigor = 100; once(g, { supply: 1 }); expect(h.belt[0]).toBe(3); h.vigor = 10; once(g, { supply: 1 }); expect(h.vigor).toBeGreaterThanOrEqual(10 + BALANCE.staminaPotion);
    h.drinkWait = 0; once(g, { supply: 2 }); expect(h.strong).toBeGreaterThan(14); h.drinkWait = 0; once(g, { supply: 2 }); expect(h.belt[1]).toBe(1); expect(p.stock.power).toBe(1);
    const before = h.health; hurt(20); const plain = before - h.health; h.health = before; h.safe = 0; h.drinkWait = 0; once(g, { supply: 3 }); h.health = before; h.safe = 0; hurt(20); expect(before - h.health).toBeLessThan(plain);
  });
  it("the cook asks for herbs and gold", () => { const p = player(); p.herbs = 3; p.gold = 0; expect(cookOne(p, "health")).toBe(false); p.gold = 100; expect(cookOne(p, "health")).toBe(true); expect(p).toMatchObject({ herbs: 0, gold: 100 - supplyGold(SUPPLY.health, 1) }); expect(p.stock.health).toBe(1); expect(cookOne(p, "health")).toBe(false); });
});

describe("looking after equipment", () => {
  it("wears out on the road, gets weaker below half and is repaired for gold", () => {
    const p = player(), i = makeItem(5, "wanderer", seeded(1), { slot: "armor" }), full = statsOf(i).armor!; heroOf(p).worn.armor = i; tire(p, true); expect(i.wear).toBe(BALANCE.wearWon); tire(p, false); expect(i.wear).toBe(BALANCE.wearWon + BALANCE.wearLost); expect(conditionOf(i)).toBe(1);
    for (let k = 0; k < 20; k++) tire(p, false); expect(i.wear).toBe(100); expect(statsOf(i).armor!).toBeLessThan(full * 0.7); for (const w of Object.values(heroOf(p).worn)) if (w !== i) delete w.wear;
    p.gold = repairCost(i) - 1; expect(repairAll(p)).toBe(0); p.gold++; expect(repairAll(p)).toBe(1); expect(p.gold).toBe(0); expect(statsOf(i).armor!).toBe(full); expect(repairCost(i)).toBe(0);
  });
  it("an item asks for a level", () => { const p = player(), i = makeItem(9, "wanderer", seeded(1), { slot: "armor" }); expect(levelFor(i)).toBe(9 - BALANCE.wearAhead); expect(canWear(p, i)).toBe(false); heroOf(p).level = 8; expect(canWear(p, i)).toBe(true); expect(levelFor({ ...i, level: 90 })).toBeLessThanOrEqual(BALANCE.levelMax); });
  it("the bag starts small and grows for gold", () => { const p = player(); for (let i = 0; i < BALANCE.bagStart; i++) takeItem(p, makeItem(1, "wanderer", seeded(i))); expect(takeItem(p, makeItem(1, "wanderer", seeded(99)))).toBe("scrap"); expect(biggerBag({ ...p, gold: 0 })).toBe(false); let last = 0; while (p.bagSize < BAG_MAX) { p.gold = bagPrice(p); expect(p.gold).toBeGreaterThan(last); last = p.gold; expect(biggerBag(p)).toBe(true); } p.gold = 1e9; expect(biggerBag(p)).toBe(false); });
});

it("a skill gets better with practice", () => {
  const p = player(), h = heroOf(p), g = empty(0, "wanderer", p), s = g.kind.skills[0]!; h.level = 10; const power = skillPower(h, s.id); g.addFoe({ x: g.hero.x + 1, y: g.hero.y, foe: "tomato", pack: 1 }, true); g.hero.vigor = 100; g.events = []; once(g, { skill: 0 }); run(g, 0.6);
  for (const e of g.events) track(p, e, "bridge", g.me.id); expect(h.practice[s.id]).toBe(1); h.practice[s.id] = BALANCE.practice[1]!; expect(practiceOf(h, s.id)).toBe(2); expect(skillPower(h, s.id)).toBeGreaterThan(power); expect(skillWait(h, s)).toBeLessThan(s.cooldown);
});

describe("dangers of the maps", () => {
  it("the first map has no traps; later ones do, and never where the hero starts", () => { expect(buildMap(STAGES[0]!, 1).props.some(p => p.type === "spikes" || p.type === "vent")).toBe(false); let n = 0; for (const s of STAGES.slice(1)) { const m = buildMap(s, 7); for (const p of m.props) if (p.type === "spikes" || p.type === "vent") { n++; expect(p.solid).toBe(false); expect(Math.hypot(p.x - m.start.x, p.y - m.start.y)).toBeGreaterThan(4); } } expect(n).toBeGreaterThan(60); });
  it("a trap warns before it hits, and leaves gaps in time", () => {
    const g = empty(1); g.map.ambush = []; g.map.props = [{ x: g.hero.x, y: g.hero.y, type: "spikes", size: 1, look: 0, solid: false }]; const full = g.hero.health; let seen = 0, first = 0;
    for (let t = 0; t < 8 && !first; t += 1 / 60) { once(g, {}); if (g.areas.length && !seen) seen = g.time; if (g.hero.health < full) first = g.time; } expect(seen).toBeGreaterThan(0); expect(first - seen).toBeGreaterThan(0.8); expect(BALANCE.trapEvery).toBeGreaterThan(2);
  });
  it("hidden raiders jump out once, and wait a moment before they strike", () => { const g = empty(1); g.map.ambush = [{ x: g.hero.x, y: g.hero.y, r: 3, n: 4, used: false }]; once(g, {}); const n = g.foes.length; expect(n).toBeGreaterThanOrEqual(2); expect(n).toBeLessThanOrEqual(8); expect(g.events.some(e => e.k === "ambush")).toBe(true); run(g, 0.3); expect(g.foes).toHaveLength(n); expect(g.hero.health).toBe(g.sheet.health); });
});

it("an old save keeps its places in the bag and gets the new things", () => {
  const old = JSON.parse(JSON.stringify({ ...newProfile(), hero: "archer" })); for (const k of ["herbs", "stock", "bagSize", "bounties"]) delete old[k]; for (const h of Object.values(old.heroes) as Record<string, unknown>[]) delete h.practice;
  const p = readProfile(old); expect(p.bagSize).toBe(BAG_MAX); expect(p.herbs).toBeGreaterThan(0); expect(p.stock.health).toBe(0); expect(p.bounties).toEqual([]); expect(p.heroes.archer.practice).toEqual({});
  p.bagSize = 30; p.stock.guard = 999; p.herbs = 55; p.heroes.archer.practice = { [Object.keys(p.heroes.archer.practice)[0] ?? "nonsense"]: 5 }; p.heroes.archer.worn.weapon!.wear = 40; fillBoard(p, seeded(1)); const q = readProfile(JSON.parse(JSON.stringify(p)));
  expect(q.bagSize).toBe(30); expect(q.stock.guard).toBe(STOCK_MAX); expect(q.herbs).toBe(55); expect(q.heroes.archer.practice).toEqual({}); expect(q.heroes.archer.worn.weapon!.wear).toBe(40); expect(q.bounties).toEqual(p.bounties);
});

describe("Sea of Dunes and Red Canyon ask for more", () => {
  const hard = STAGES.filter(s => s.act === 1 || s.act === 2);
  it("every map there asks for one level more than the one before it", () => { for (const s of hard) expect(needLevel(s, 0)).toBe(s.level + 3); });
  it("raiders are stronger and teach less, but only in these regions and on the first journey", () => {
    for (const s of STAGES) for (const tier of [0, 1, 2]) {
      const l = landOf(s.act, tier); if (hard.includes(s) && !tier) { expect(l.health).toBeGreaterThan(1); expect(l.damage).toBeGreaterThan(1); expect(l.xp).toBeLessThan(0.5); } else if (s.act === 3 && !tier) { expect(l.health).toBeLessThan(1.2); expect(l.xp).toBe(1); expect(l.need).toBeUndefined(); } else { expect(l).toEqual({ health: 1, damage: 1, xp: 1 }); }
    }
  });
  it("a leader there keeps its strength", () => {
    const at = (tier: number, boss: boolean) => { const g = new Game(STAGES[11]!, player(), tier, 1), f = g.addFoe({ x: 1, y: 1, foe: boss ? "boss1" : "lemon", pack: 1, boss }); return f.damage / (BALANCE.growth ** (g.level - 1) * (1 + (g.level - 1) * BALANCE.foeDamageMore)); };
    expect(at(0, true)).toBeCloseTo(at(1, true)); expect(at(0, false) / at(1, false)).toBeCloseTo(landOf(1, 0).damage);
  });
});
