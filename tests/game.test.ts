import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { FOES } from "../src/content/foes";
import { HEROES } from "../src/content/heroes";
import { Game, noInput, type Input } from "../src/core/game";
import { tileAt, walkable } from "../src/core/map";
import { makeItem } from "../src/core/items";
import { seeded } from "../src/core/rng";
import { empty, player } from "./helpers";

const run = (g: Game, seconds: number, input: Partial<Input> = {}) => { for (let t = 0; t < seconds; t += 1 / 60) g.step(1 / 60, { ...noInput(), ...input }); };
const foe = (g: Game, id = "tomato", dx = 1.2) => g.addFoe({ x: g.hero.x + dx, y: g.hero.y, foe: id, pack: 1 }, true);
const wear = (g: Game, slot: "weapon" | "boots" | "armor", power: "wave" | "sandstep" | "thorns") => { const i = makeItem(1, g.save.id, seeded(2), { slot, least: 4 }); i.power = power; g.save.worn[slot] = i; g.refresh(); };
describe("fighting", () => {
  it("every hero can defeat a raider with basic attacks, and gets XP", () => { for (const { id } of HEROES) { const g = empty(0, id); g.sheet.health = g.hero.health = 9999; foe(g); run(g, 9, { attack: true }); expect(g.defeated, id).toBe(1); expect(g.save.xp + g.save.level, id).toBeGreaterThan(1); } });
  it("a dodge goes right through a hit, standing still does not", () => {
    for (const dodge of [true, false]) { const g = empty(), f = foe(g, "pumpkin", 1); while (f.state !== "wind") run(g, 1 / 60); run(g, f.t - 0.12); if (dodge) g.step(1 / 60, { ...noInput(), dodge: true, x: -1 }); run(g, 0.3); expect(g.hero.health < g.sheet.health).toBe(!dodge); }
  });
  it("a hit is always shown before it lands", () => { for (const id of ["tomato", "carrot", "pumpkin", "eggplant", "durian"]) expect(FOES[id]!.wind).toBeGreaterThanOrEqual(0.34); const g = empty(); foe(g, "pumpkin", 1); while (!g.areas.length) run(g, 1 / 60); expect(g.areas[0]!.wait).toBeGreaterThan(0.5); expect(g.hero.health).toBe(g.sheet.health); });
  it("every skill works and costs vigor", () => { for (const h of HEROES) for (let i = 0; i < 4; i++) { const p = player(h.id); p.heroes[h.id].level = 20; const g = empty(0, h.id, p); g.sheet.health = g.hero.health = 99999; const f = foe(g, "sandgolem", 1.5); f.health = f.max = 1e6; f.t = 99; g.step(1 / 60, { ...noInput(), skill: i }); expect(g.hero.vigor, h.skills[i]!.id).toBeLessThan(100 - h.skills[i]!.cost + 1); run(g, 2.5); if (h.skills[i]!.shape !== "ward") expect(f.health, h.skills[i]!.id).toBeLessThan(1e6); } });
  it("a skill stays closed until its level", () => { const g = empty(); foe(g); expect(g.canCast(0)).toBe(true); expect(g.canCast(1)).toBe(false); });
  it("guards block half until their guard breaks", () => { const g = empty(), f = foe(g, "carrot"); f.health = f.max = 1000; f.guard = 50; g.sheet.crit = 0; g.hitFoe(f, 40, null, false); const first = 1000 - f.health; f.guard = 0; const now = f.health; g.hitFoe(f, 40, null, false); expect(now - f.health).toBeGreaterThan(first * 1.5); });
  it("a raider that stands against a rock still comes", () => { const g = empty(3), m = g.map; for (let y = 2; y < m.height - 2; y++) for (let x = 2; x < m.width - 2; x++) if (tileAt(m, x, y) === 1 && tileAt(m, x, y + 1) === 4) { const f = g.addFoe({ x: x + 0.5, y: y + 0.97, foe: "tomato", pack: 1 }, true), from = f.y; for (let i = 0; i < 40; i++) (g as unknown as { go(e: object, x: number, y: number, r: number): boolean }).go(f, 0, -0.05, 0.28); expect(f.y).toBeLessThan(from - 0.2); return; } throw new Error("no rock found"); });
  it("nobody walks out of the land", () => { const rng = seeded(4); for (const s of [0, 8, 14, 28]) { const g = empty(s); for (let i = 0; i < 900; i++) { g.step(1 / 30, { ...noInput(), x: rng() * 2 - 1, y: rng() * 2 - 1, dodge: rng() < 0.05 }); if (!walkable(tileAt(g.map, g.hero.x, g.hero.y))) throw new Error("outside"); } } });
  it("legendary powers do what they say", () => {
    let g = empty(); wear(g, "weapon", "wave"); foe(g).health = 1e6; g.sheet.health = g.hero.health = 9999; run(g, 3, { attack: true }); expect(g.events.some(e => e.k === "shot" && e.look === "wave")).toBe(true);
    g = empty(); wear(g, "boots", "sandstep"); run(g, 0.05, { dodge: true }); expect(g.areas.some(a => a.look === "sand")).toBe(true);
    g = empty(); wear(g, "armor", "thorns"); foe(g).t = 0; run(g, 2); expect(g.events.some(e => e.k === "shot" && e.look === "thorn")).toBe(true);
  });
});
describe("goals and loot", () => {
  const at = (g: Game, type: string) => { const t = g.map.things.find(x => x.type === type && !x.used)!; g.hero.x = t.x; g.hero.y = t.y; return t; };
  it("cages, captains, waves and leaders open the gate", () => {
    let g = empty(1); for (let i = 0; i < 3; i++) { expect(g.goal.done).toBe(false); at(g, "cage"); g.use(); } expect(g.goal.done).toBe(true); at(g, "exit"); g.use(); expect(g.finished).toBe(true); expect(g.profile.cleared["oasis-2"]).toBe(1);
    g = new Game(STAGES[2]!, player(), 0, 3); for (const f of g.foes.filter(f => f.captain)) g.hitFoe(f, 1e9, null, false); expect(g.goal.done).toBe(true);
    g = new Game(STAGES[5]!, player(), 0, 3); at(g, "exit"); g.use(); expect(g.finished).toBe(false); g.hitFoe(g.foes.find(f => f.boss)!, 1e9, null, false); expect(g.goal.done).toBe(true); expect(g.drops.filter(d => d.item && d.item.rarity >= 3).length).toBeGreaterThan(0);
    g = empty(3); g.hero.x = g.map.arena.x; g.hero.y = g.map.arena.y; for (let i = 0; i < 4000 && !g.goal.done; i++) { g.hero.safe = 1; g.step(1 / 30, noInput()); for (const f of [...g.foes]) g.hitFoe(f, 1e9, null, false); } expect(g.goal.done).toBe(true); expect(g.wave).toBe(5);
  });
  it("a right word opens the chest wide, a wrong one still gives something", () => { for (const right of [true, false]) { const g = empty(0); at(g, "wordchest"); g.use(); const e = g.events.find(e => e.k === "word"); if (e?.k !== "word") throw new Error("no word"); expect(g.paused).toBe(true); expect(new Set(e.options.map(o => o.pic)).size).toBe(4); expect(e.options).toContain(e.word); g.answer(right ? e.word.ar : "x"); expect(g.paused).toBe(false); expect(g.drops.filter(d => d.item).length).toBe(right ? 3 : 1); expect(!!g.profile.words[e.word.ar]).toBe(right); } });
  it("loot that lies on the ground comes along at the gate", () => { const g = empty(0); g.goal.done = true; g.dropItem(g.hero.x, g.hero.y); at(g, "exit"); g.use(); expect(g.finished).toBe(true); expect(g.profile.bag).toHaveLength(1); });
});
