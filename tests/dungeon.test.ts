import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { CRAFT_PLACES } from "../src/content/crafts";
import { GADGET, GADGETS, TOOL } from "../src/content/gadgets";
import type { GadgetId } from "../src/content/gadgets";
import { STAR_STEPS, starsOf, TWISTS, type TwistId } from "../src/content/twists";
import { Game, noInput, type Input } from "../src/core/game";
import { choicesOf, craftAt, craftFree, craftSpent, raiseCraft } from "../src/core/crafts";
import { addGadget, gadgetLevel, pickGadget, toggleGadget, toolPlaces } from "../src/core/gadgets";
import { sheetOf } from "../src/core/hero";
import { makeItem, type Item } from "../src/core/items";
import { buildMap, flood } from "../src/core/map";
import { countPlay, dayOf, PLAYS, playsLeft } from "../src/core/plays";
import { canTwist, readProfile, takeOff, wearItem } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { fairProfile, slim } from "../src/net/protocol";
import { clearing, empty, player, opened } from "./helpers";

const run = (g: Game, seconds: number, input: Partial<Input> = {}) => { for (let t = 0; t < seconds; t += 1 / 60) g.step(1 / 60, { ...noInput(), ...input }); };
const foe = (g: Game, dx = 1.5, id = "tomato") => { const f = g.addFoe({ x: g.hero.x + dx, y: g.hero.y, foe: id, pack: 1 }, true); f.health = f.max = 1e6; f.stun = 99; return f; };
const made = (rarity: 0 | 1 | 2 | 3 | 4, slot: "weapon" | "armor" | "boots" = "weapon", seed = 3): Item => { const i = makeItem(1, "wanderer", seeded(seed), { exact: rarity, slot }); delete i.sealed; return i; };

describe("gadgets", () => {
  it("each one works, then has to wait", () => {
    for (const { id, wait, cost } of GADGETS) {
      const p = player(); addGadget(p, id); const g = empty(0, "wanderer", p), f = foe(g); g.sheet.crit = 0; g.hero.health = 10; const x = f.x; g.shoot(g.hero.x + 3, g.hero.y, 0, 0.01, 9, 0.2, 5, "foe", "seed"); f.pushX = 0;
      g.step(1 / 60, { ...noInput(), tool: 0 }); expect(g.hero.toolWaits[0], id).toBeGreaterThan(wait - 0.1); expect(g.events.filter(e => e.k === "tool"), id).toHaveLength(1);
      expect(g.hero.vigor, id).toBeLessThan(100 - cost + 1); if (id === "shield") expect(g.hero.safe).toBeGreaterThan(1.5); if (id === "whetstone") expect(g.hero.focus).toBeGreaterThan(3); if (id === "skin") expect(g.hero.health).toBeGreaterThan(g.sheet.health * 0.2); if (id === "wind") expect(g.shots.some(s => s.by === "foe")).toBe(false);
      run(g, 1.5, { tool: 0 }); expect(g.events.filter(e => e.k === "tool"), id).toHaveLength(1); if (["pepper", "net", "rope", "barrel", "wind", "sand", "firework", "catapult", "hive"].includes(id)) expect(f.health, id).toBeLessThan(f.max); if (id === "rope") expect(f.x).toBeLessThan(x);
    }
  });
  const armed = (id: GadgetId, finds = 1) => { const p = player(); p.gadgets[id] = finds; p.heroes.wanderer.tools = [id]; return clearing(empty(0, "wanderer", p)); }, use = (g: Game) => g.step(1 / 60, { ...noInput(), tool: 0 });
  it("fireworks: the sparks reach raiders that the rocket misses, and stun", () => { const g = armed("firework"), f = foe(g, 4), o = foe(g, 4); o.x += 1.4; o.y += 2.4; o.stun = 0; run(g, 0.7, { tool: 0, aim: { x: f.x, y: f.y } }); expect(f.health).toBeLessThan(f.max); expect(o.health).toBe(o.max); let dizzy = 0; for (let i = 0; i < 60; i++) { g.step(1 / 60, noInput()); dizzy = Math.max(dizzy, o.stun); } expect(o.health).toBeLessThan(o.max); expect(dizzy).toBeGreaterThan(0.3); });
  it("pepper oil: harder hits that burn, stronger with its level, and it ends", () => {
    const hurt = (g: Game, on: boolean) => { const f = foe(g); g.sheet.crit = 0; if (on) use(g); let n = 0; for (let i = 0; i < 40; i++) { const was = f.health; g.hitFoe(f, 1000, null, false); n += was - f.health; } return { n, f }; };
    const plain = hurt(armed("oil"), false), one = hurt(armed("oil"), true), five = hurt(armed("oil", 11), true); expect(one.n / plain.n).toBeCloseTo(1 + TOOL.oil, 1); expect(five.n / plain.n).toBeCloseTo(1 + TOOL.oil * 1.8, 1); expect(plain.f.burnTime).toBe(0); expect(one.f.burnTime).toBeGreaterThan(0);
    const g = armed("oil"); foe(g); use(g); run(g, TOOL.oilTime + 0.1); expect(g.hero.oily).toBe(0);
  });
  it("iron plates: less hurt, and the raider is hit back", () => { const g = armed("plates"), f = foe(g), take = () => { let n = 0; for (let i = 0; i < 40; i++) { g.hero.health = g.sheet.health; g.hero.safe = 0; g.hurtHero(30, f); n += g.sheet.health - g.hero.health; } return n; }; const plain = take(); expect(f.health).toBe(f.max); use(g); expect(take() / plain).toBeCloseTo(1 - TOOL.plates, 1); expect(f.health).toBeLessThan(f.max); });
  it("soup kettle: heals who stays near, and waits while everyone is healthy", () => { const heal = (away: number) => { const g = armed("kettle"); g.sheet.regen = 0; g.hero.health = 1; use(g); g.hero.x += away; run(g, TOOL.kettleTime + 0.5); return g.hero.health / g.sheet.health; }; expect(heal(0)).toBeCloseTo(TOOL.kettle * TOOL.kettleTime, 1); expect(heal(3.5)).toBeLessThan(0.05); const g = armed("kettle"); use(g); expect(g.hero.toolWaits[0]).toBe(0); });
  it("coffee: attacks faster, and skills take no stamina", () => { const g = armed("coffee"); foe(g); const swing = () => { g.hero.cast = null; g.step(1 / 60, { ...noInput(), attack: true }); const n = g.hero.cast!.wind; g.hero.cast = null; return n; }, plain = swing(); use(g); expect(plain / swing()).toBeGreaterThan(1.25); g.hero.vigor = 0; g.step(1 / 60, { ...noInput(), skill: 0 }); expect(g.hero.cast!.index).toBe(0); expect(g.hero.vigor).toBeGreaterThanOrEqual(0); });
  it("a gadget takes stamina, and stays ready without enough of it", () => { const g = armed("net"); foe(g); g.hero.vigor = GADGET.net.cost - 5; use(g); expect(g.hero.toolWaits[0]).toBe(0); expect(g.events.some(e => e.k === "tired")).toBe(true); g.hero.vigor = 100; use(g); expect(g.hero.vigor).toBeLessThan(101 - GADGET.net.cost); });
  it("running boots: much faster, and raiders in the way fall over, each only now and then", () => { const walk = (on: boolean) => { const g = armed("boots"); if (on) use(g); const x = g.hero.x; run(g, 0.4, { x: 1 }); return g.hero.x - x; }; expect(walk(true) / walk(false)).toBeGreaterThan(1.8); const g = armed("boots"), f = foe(g, 0.8); f.stun = 0; g.sheet.crit = 0; use(g); g.events = []; run(g, 0.3, { x: 1 }); expect(g.events.filter(e => e.k === "hit")).toHaveLength(1); expect(f.stun).toBeGreaterThan(0); });
  it("bush: raiders lose the hero, the first hit is harder and ends it, leaders are not fooled", () => { const g = armed("bush"), f = foe(g, 3), at = { x: g.hero.x, y: g.hero.y }; use(g); run(g, 0.5, { y: 1 }); expect(g.prey(f)).toEqual(at); const b = g.addFoe({ x: f.x, y: f.y, foe: "boss0", pack: 2, boss: true }, true); expect(g.prey(b)).toBe(g.hero); g.foes = [f]; g.sheet.crit = 0; const hurt = () => { const was = f.health; g.hitFoe(f, 1000, null, false); return was - f.health; }, first = hurt(); run(g, 0.1); expect(g.prey(f)).toBe(g.hero); expect(first / hurt()).toBeGreaterThan(2.3); });
  it("bee hive: the bees stay with the hero and sting the nearest three", () => { const g = armed("hive"), all = [1.5, 2, 2.5, 3].map(d => foe(g, d)); use(g); run(g, 1); expect(all.map(f => f.health < f.max)).toEqual([true, true, true, false]); expect(all[0]!.slow).toBeGreaterThan(0); g.hero.x += 0.5; run(g, 0.6); expect(g.areas[0]!.x).toBeCloseTo(g.hero.x, 1); run(g, TOOL.hiveTime); expect(g.areas).toHaveLength(0); });
  it("whistle: a friend who is not in the team comes, fights, and leaves again", () => { const p = player(); p.gadgets.whistle = 1; p.heroes.wanderer.tools = ["whistle"]; p.units = { slinger: [1] }; p.team = ["slinger"]; const g = empty(3, "wanderer", p), f = foe(g, 2), own = g.allies.length; use(g); expect(g.allies).toHaveLength(own + 1); const a = g.allies.at(-1)!; expect(a.star).toBe(2); expect(g.allies.filter(o => o.kind === a.kind)).toHaveLength(1); g.refresh(); expect(g.allies).toHaveLength(own + 1); run(g, 6); expect(f.health).toBeLessThan(f.max); run(g, TOOL.friend); expect(g.allies).toHaveLength(own); });
  it("red flag: raiders close to it are hit harder", () => { const g = armed("flag"), f = foe(g, 2), hurt = () => { g.sheet.crit = 0; const was = f.health; for (let i = 0; i < 40; i++) g.hitFoe(f, 1000, null, false); return was - f.health; }, plain = hurt(); g.step(1 / 60, { ...noInput(), tool: 0, aim: { x: f.x, y: f.y } }); expect(hurt() / plain).toBeCloseTo(1 + TOOL.flagHit, 1); });
  it("red flag: raiders go for it, leaders do not, and then it is over", () => { const g = armed("flag"), f = foe(g, 2), to = { x: g.hero.x + 3, y: g.hero.y }; g.step(1 / 60, { ...noInput(), tool: 0, aim: to }); expect(g.prey(f).x).toBeCloseTo(to.x, 1); const b = g.addFoe({ x: f.x, y: f.y, foe: "boss0", pack: 2, boss: true }, true); expect(g.prey(b)).toBe(g.hero); g.foes = g.foes.filter(o => o !== b); run(g, TOOL.flag + 0.2); expect(g.prey(f)).toBe(g.hero); });
  it("catapult: keeps throwing by itself", () => { const g = armed("catapult"), f = foe(g, 4); let hits = 0; use(g); for (let i = 0; i < 60 * TOOL.catapultTime; i++) { const was = f.health; g.step(1 / 60, noInput()); hits += Number(f.health < was); } run(g, 0.6); expect(hits).toBeGreaterThanOrEqual(5); expect(g.areas).toHaveLength(0); });
  it("new gadgets turn up more easily than known ones", () => { const p = player(); for (const g of GADGETS.slice(0, 8)) p.gadgets[g.id] = 1; const rng = seeded(4); let fresh = 0; for (let i = 0; i < 6000; i++) if (!p.gadgets[pickGadget(p, rng)!]) fresh++; expect(fresh / 6000).toBeCloseTo((2 * (GADGETS.length - 8)) / (2 * (GADGETS.length - 8) + 8), 1); });
  it("nothing is wasted without a raider", () => { const p = player(); addGadget(p, "net"); const g = empty(0, "wanderer", p); g.step(1 / 60, { ...noInput(), tool: 0 }); expect(g.hero.toolWaits[0]).toBe(0); });
  it("finding one again makes it stronger, up to level 5", () => { const p = player(); const levels = Array.from({ length: 13 }, () => { addGadget(p, "rope"); return gadgetLevel(p, "rope"); }); expect(levels).toEqual([1, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5]); for (const g of GADGETS) p.gadgets[g.id] = 11; expect(pickGadget(p, () => 0)).toBeNull(); });
  it("one gadget comes along, and only a found one; another one takes its place", () => { const p = player(), h = p.heroes.wanderer; h.level = 40; expect(toolPlaces(h)).toBe(1); expect(toggleGadget(p, "net")).toBe(false); addGadget(p, "net"); addGadget(p, "rope"); expect(h.tools).toEqual(["net"]); expect(toggleGadget(p, "rope")).toBe(true); expect(h.tools).toEqual(["rope"]); expect(toggleGadget(p, "rope")).toBe(true); expect(h.tools).toEqual([]); });
  it("a save with three carried gadgets keeps the first and all that were found", () => { const p = player(); p.gadgets = { net: 3, rope: 1, skin: 2 }; p.heroes.wanderer.level = 20; p.heroes.wanderer.tools = ["rope", "net", "skin"]; const q = readProfile(JSON.parse(JSON.stringify(p)))!; expect(q.heroes.wanderer.tools).toEqual(["rope"]); expect(q.gadgets).toEqual({ net: 3, rope: 1, skin: 2 }); });
  it("the first map brings the first one", () => { const g = empty(0); g.goal.done = true; Object.assign(g.hero, g.map.exit); g.use(); expect(Object.keys(g.profile.gadgets)).toHaveLength(1); expect(g.save.tools).toHaveLength(1); });
});
describe("craftwork", () => {
  it("places come with rarity, and choices never change", () => { for (const r of [0, 1, 2, 3, 4] as const) { const i = made(r); expect(choicesOf(i)).toHaveLength(CRAFT_PLACES[r]!); expect(choicesOf(i)).toEqual(choicesOf(structuredClone(i))); expect(new Set(choicesOf(i).flat()).size).toBe(CRAFT_PLACES[r]! * 2); } });
  it("costs 1, 2 and 3 points, changes for free, and comes back when taken off", () => {
    const p = player(), h = p.heroes.wanderer, i = made(2); h.level = 6; p.bag.push(i); wearItem(p, i); expect(craftFree(h)).toBe(6); for (let n = 1; n <= 3; n++) expect(raiseCraft(h, i, 0, 0)).toBe(true); expect(craftFree(h)).toBe(0); expect(raiseCraft(h, i, 0, 0)).toBe(false); expect(raiseCraft(h, i, 1, 0)).toBe(false);
    expect(raiseCraft(h, i, 0, 1)).toBe(true); expect(craftAt(i, 0)).toMatchObject({ choice: 1, level: 1 }); expect(craftSpent(h)).toBe(1); expect(takeOff(p, "weapon")).toBe(true); expect(i.craft).toBeUndefined(); expect(craftFree(h)).toBe(6);
  });
  it("counts in a fight", () => {
    const g = empty(), f = foe(g); g.sheet.crit = 0; const hit = () => { const was = f.health; g.hitFoe(f, 1000, null, true, true); return was - f.health; }, avg = () => Array.from({ length: 40 }, hit).reduce((a, b) => a + b) / 40;
    f.health = f.max * 0.3; const plain = avg(); g.sheet.craft = { last: 50 }; expect(avg() / plain).toBeCloseTo(1.5, 1); g.sheet.craft = { mirror: 100 }; f.stun = 0; f.t = 0; f.x = g.hero.x + 0.9; const was = f.health; g.sheet.health = g.hero.health = 9999; run(g, 2); expect(f.health).toBeLessThan(was);
  });
  it("walking speed and stamina show in the sheet", () => { for (let seed = 1; seed < 60; seed++) { const i = made(4, "armor", seed), n = choicesOf(i).findIndex(c => c.includes("soles")); if (n < 0) continue; const h = player().heroes.wanderer; h.level = 9; h.worn.armor = i; const was = sheetOf(h).speed; raiseCraft(h, i, n, choicesOf(i)[n]!.indexOf("soles") as 0 | 1); expect(sheetOf(h).speed).toBe(was + 3); return; } throw new Error("never offered"); });
  it("a save or a friend cannot have more than their points", () => { const p = player(), h = p.heroes.wanderer, i = made(4); h.level = 2; h.worn.weapon = i; i.craft = [3, 13, 3]; expect(readProfile(structuredClone(p)).heroes.wanderer.worn.weapon!.craft).toBeUndefined(); h.level = 18; expect(fairProfile(slim(p)).heroes.wanderer.worn.weapon!.craft).toEqual([3, 13, 3]); i.craft = [99, "x", 1] as never; expect(readProfile(p).heroes.wanderer.worn.weapon!.craft).toEqual([0, 0, 1]); });
});
describe("challenges", () => {
  const game = (tw: TwistId[], stage = 1, p = player()) => new Game(STAGES[stage]!, p, 0, 5, false, undefined, tw);
  it("each twist does what it says", () => {
    const plain = game([]), f = (g: Game) => g.foes.find(f => !f.trait && !f.boss)!, same = (g: Game) => g.foes.find(o => o.def.id === f(plain).def.id && !o.trait)!;
    expect(same(game(["fast"])).speed).toBeCloseTo(f(plain).speed * 1.2); expect(same(game(["tough"])).max / f(plain).max).toBeCloseTo(1.5, 1); expect(same(game(["fierce"])).damage).toBeCloseTo(f(plain).damage * 1.5); expect(game(["crowd"]).foes.length).toBeGreaterThan(plain.foes.length * 1.15); expect(game(["named"]).foes.filter(f => f.trait).length).toBeGreaterThan(plain.foes.filter(f => f.trait).length);
    expect(game(["alone"]).allies).toHaveLength(0); expect(plain.allies.length).toBeGreaterThan(0); const p = player(); p.stock.health = 1; expect(game(["dry"], 1, p).hero.potions).toBe(1); expect(game([], 1, p).hero.potions).toBe(3);
    const vigor = (tw: TwistId[]) => { const g = game(tw); g.foes = []; g.hero.vigor = 10; run(g, 2); return g.hero.vigor - 10; }; expect(vigor(["tired"]) / vigor([])).toBeCloseTo(0.5, 1);
  });
  it("more stars, more gold; the best is kept, and steps bring gadgets once", () => {
    const p = player(), all = TWISTS.map(t => t.id), win = (tw: TwistId[]) => { const g = game(tw, 1, p); g.foes = []; g.goal.done = true; Object.assign(g.hero, g.map.exit); g.use(); return g; }, count = () => Object.values(p.gadgets).reduce((a, b) => a + b, 0);
    win([]); expect(count()).toBe(1); expect(p.stars).toEqual({}); win(["fast", "dry"]); expect(p.stars["oasis-2"]).toBe(3); expect(count()).toBe(2); win(["fast", "dry"]); expect(count()).toBe(2); win(all); expect(p.stars["oasis-2"]).toBe(starsOf(all)); expect(count()).toBe(1 + STAR_STEPS.length); win([]); expect(p.stars["oasis-2"]).toBe(starsOf(all));
  });
  it("is only for maps that were beaten", () => { const p = player(); expect(canTwist(p, 0)).toBe(false); p.cleared["oasis-1"] = 1; expect(canTwist(p, 0)).toBe(true); expect(canTwist(p, 0, 1)).toBe(false); });
});
describe("tries of a day", () => {
  it("five for each map, and new ones the next day", () => { const p = player(); for (let i = 0; i < 7; i++) countPlay(p, "oasis-1", 100); expect(PLAYS).toBe(5); expect(playsLeft(p, "oasis-1", 100)).toBe(0); expect(playsLeft(p, "oasis-2", 100)).toBe(5); expect(playsLeft(p, "oasis-1", 101)).toBe(5); countPlay(p, "oasis-1", 101); expect(playsLeft(p, "oasis-1", 101)).toBe(4); expect(playsLeft(readProfile(JSON.parse(JSON.stringify(p))), "oasis-1", 101)).toBe(4); });
  it("a day begins at midnight where the player is", () => { const at = Date.UTC(2026, 0, 10, 23, 30); expect(dayOf(at, -60) - dayOf(at, 0)).toBe(1); expect(dayOf(at, 60)).toBe(dayOf(at, 0)); });
});
describe("on the map", () => {
  it("a keg bursts after a hit, for raiders and heroes, but shows it first", () => {
    const g = empty(), f = foe(g, 1.6), t = { x: g.hero.x + 1, y: g.hero.y, type: "keg" as const, used: false }; g.map.things.push(t); g.sheet.health = g.hero.health = 9999; run(g, 0.5, { attack: true }); expect(t.used).toBe(true); expect(g.areas.some(a => a.look === "keg")).toBe(true); const was = f.health; run(g, 1); expect(was - f.health).toBeGreaterThan(f.max * 0.4); expect(g.events.some(e => e.k === "hurt")).toBe(true);
  });
  it("a runaway keeps away, and leaves a lot when it is caught or nothing when it is not", () => {
    const make = () => { const g = empty(1); return { g, f: g.addFoe({ x: g.hero.x + 2, y: g.hero.y, foe: "tomato", pack: 3000, sack: true }, true) }; }; let { g, f } = make(); run(g, 2); expect(Math.hypot(f.x - g.hero.x, f.y - g.hero.y)).toBeGreaterThan(3); g.hitFoe(f, 1e9, null, false); expect(g.drops.filter(d => d.kind === "item")).toHaveLength(3); expect(g.goal.have).toBe(0);
    ({ g, f } = make()); f.sack = 0.5; run(g, 1); expect(g.foes).toHaveLength(0); expect(g.drops).toHaveLength(0); expect(g.events.some(e => e.k === "fled")).toBe(true);
  });
  it("kegs and runaways are on many maps, never on the first, and always in reach", () => { let kegs = 0, sacks = 0; for (const s of STAGES) for (let seed = 1; seed < 5; seed++) { const m = opened(buildMap(s, seed)), way = flood(m, m.start), k = m.things.filter(t => t.type === "keg"); kegs += k.length; sacks += m.foes.filter(f => f.sack).length; if (!s.index) expect(k.length).toBe(0); for (const t of k) expect(way[Math.floor(t.y) * m.width + Math.floor(t.x)]).toBeGreaterThanOrEqual(0); } expect(kegs).toBeGreaterThan(100); expect(sacks).toBeGreaterThan(8); expect(sacks).toBeLessThan(45); }, 20_000);
});
it("an old save gets everything new without losing anything", () => { const old = JSON.parse(JSON.stringify(player())); for (const k of ["gadgets", "stars", "plays", "asked"]) delete old[k]; for (const h of Object.values(old.heroes) as { tools?: unknown }[]) delete h.tools; old.gold = 77; const p = readProfile(old); expect(p).toMatchObject({ gold: 77, gadgets: {}, stars: {}, asked: false }); expect(p.heroes.wanderer.tools).toEqual([]); expect(GADGET.net.ar).toBe("شَبَكَة"); });
