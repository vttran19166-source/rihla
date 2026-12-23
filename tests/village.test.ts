import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { PLOTS, VILLAGE } from "../src/content/village";
import { Game, noInput } from "../src/core/game";
import { makeItem } from "../src/core/items";
import { newProfile, readProfile, type Profile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { build, canBuild, canSend, endLesson, greet, harvest, lives, passMap, plotLevel, putAway, rescues, schoolWords, send, storeSize, takeOut, villageProps, welcome } from "../src/core/village";

const rescue = STAGES.filter(s => s.goal === "rescue");
const beaten = (n: number, levels: Profile["village"]["levels"] = {}) => { const p = newProfile(); for (const s of rescue.slice(0, n)) p.cleared[s.id] = 1; p.gold = 1e6; p.scrap = 1e4; p.village.levels = { ...levels }; return p; };
const thing = (seed: number) => makeItem(5, "breaker", seeded(seed), { any: true });
const again = (p: Profile) => readProfile(JSON.parse(JSON.stringify(p)));

describe("the camp grows", () => {
  it("rescued travelers come to live there, also in a save from before", () => {
    expect(rescue.length).toBe(5); const p = beaten(0); expect(PLOTS.some(x => lives(p, x.id))).toBe(false); expect(build(p, "farm")).toBe(false);
    const one = beaten(1); expect(PLOTS.filter(x => lives(one, x.id)).map(x => x.id)).toEqual(["farm", "school"]); expect(PLOTS.every(x => lives(beaten(2), x.id))).toBe(true);
    const old = JSON.parse(JSON.stringify(beaten(3))); delete old.village; delete old.store; const now = readProfile(old); expect(rescues(now)).toBe(3); expect(now.store).toEqual([]); expect(welcome(now)).toHaveLength(4); expect(welcome(now)).toEqual([]);
  });
  it("a place costs gold and scrap, and grows only as far as the rescues allow", () => {
    const p = beaten(2), gold = p.gold; expect(build(p, "farm")).toBe(true); expect(p.gold).toBe(gold - VILLAGE.gold[0]); expect(build(p, "farm")).toBe(true); expect(canBuild(p, "farm")).toBe(false); expect(plotLevel(p, "farm")).toBe(2);
    const poor = beaten(5); poor.gold = 10; expect(build(poor, "farm")).toBe(false); const rich = beaten(5); for (let i = 0; i < 9; i++) build(rich, "wood"); expect(plotLevel(rich, "wood")).toBe(5); expect(storeSize(rich)).toBe(50);
  });
  it("the field grows with every map and stops when it is full", () => {
    const p = beaten(5, { farm: 3 }), herbs = p.herbs; for (let i = 0; i < 20; i++) passMap(p); expect(p.village.field).toBe(VILLAGE.herbs[2] * VILLAGE.fieldWaits); const food = p.stock.power + p.stock.guard;
    expect(harvest(p)).toBe(true); expect(p.herbs).toBe(herbs + 40); expect(p.stock.power + p.stock.guard).toBeGreaterThan(food); expect(harvest(p)).toBe(false);
  });
  it("the teacher pays once for each lesson", () => {
    const p = beaten(1, { school: 1 }); p.village.lessons = 0; expect(endLesson(p)).toBe(-1); passMap(p); passMap(p); passMap(p); expect(p.village.lessons).toBe(VILLAGE.lessonsWait);
    const words = schoolWords(p, seeded(1)); expect(new Set(words).size).toBe(words.length); expect(words.length).toBeGreaterThan(1); expect(endLesson(p)).toBeGreaterThanOrEqual(0); expect(p.village.lessons).toBe(VILLAGE.lessonsWait - 1);
  });
  it("the store keeps items and never loses one", () => {
    const p = beaten(2, { wood: 1 }), i = thing(1); p.bag = [i]; expect(putAway(p, i)).toBe(true); expect(p.bag).toHaveLength(0); expect(again(p).store[0]!.uid).toBe(i.uid); expect(takeOut(p, i)).toBe(true); expect(p.bag).toEqual([i]); expect(takeOut(p, i)).toBe(false);
    p.store = Array.from({ length: 12 }, (_, n) => thing(n)); expect(putAway(p, i)).toBe(false); expect(p.bag).toEqual([i]);
  });
  it("companions at home go on missions and come back", () => {
    const p = beaten(2, { stable: 1 }); p.units = { spear: [1, 0, 0, 0, 0] }; const id = Object.keys(p.units)[0]!; p.team = [id]; expect(canSend(p, id, 1)).toBe(false); p.units[id]![0] = 2; expect(send(p, id, 1, "scrap")).toBe(true); expect(p.units[id]![0]).toBe(1); expect(canSend(p, id, 1)).toBe(false);
    const scrap = p.scrap; expect(greet(p, 0, seeded(1))).toBeNull(); expect(passMap(p)).toBe(0); expect(passMap(p)).toBe(1); expect(greet(p, 0, seeded(1))!.n).toBe(p.scrap - scrap); expect(p.units[id]![0]).toBe(2); expect(p.village.trips).toHaveLength(0);
    p.team = []; p.units[id]![0] = 1; expect(send(p, id, 1, "find")).toBe(true); for (let i = 0; i < 4; i++) passMap(p); expect(greet(p, 0, seeded(1))!.item!.rarity).toBeGreaterThan(0); expect(p.bag).toHaveLength(1);
  });
  it("a broken save is repaired, and its companions go home", () => {
    const raw = JSON.parse(JSON.stringify(beaten(2))); raw.units = {}; raw.village = { levels: { farm: 99, wood: "x", other: 3 }, field: 1e9, lessons: -4, met: 77, trips: [{ unit: "guard", star: 1, kind: "gold", left: 2 }, { unit: "nobody", star: 1, kind: "herbs", left: 1 }, 5] }; raw.store = [{ bad: 1 }, thing(3)];
    const p = readProfile(raw); expect(p.village.levels).toEqual({ farm: 5 }); expect(p.village.field).toBe(72); expect(p.village.lessons).toBe(0); expect(p.village.met).toBe(4); expect(p.village.trips).toEqual([]); expect(p.store).toHaveLength(1);
  });
  it("more stands on the places with every level", () => { let last = 0; for (let n = 1; n <= 5; n++) { const k = villageProps(beaten(5, { farm: n, wood: n, school: n, stable: n })).length; expect(k).toBeGreaterThan(last); last = k; } });
});

describe("putting an item on the ground", () => {
  const game = () => { const p = newProfile(), g = new Game(null, p, 0, 1), i = thing(4); p.bag = [i]; return { p, g, i }; };
  const wait = (g: Game, s: number) => { for (let t = 0; t < s; t += 1 / 60) g.step(1 / 60, noInput()); };
  it("it stays there until the hero walks away and comes back", () => {
    const { p, g, i } = game(); expect(g.putDown(i)).toBe(true); expect(p.bag).toHaveLength(0); const d = g.drops[0]!; g.hero.x = d.x; g.hero.y = d.y; wait(g, 2); expect(p.bag).toHaveLength(0);
    g.hero.x = 18; g.hero.y = 16; d.x = 21; d.y = 21; wait(g, 0.2); g.hero.x = d.x; g.hero.y = d.y; wait(g, 0.2); expect(p.bag).toHaveLength(1); expect(p.bag[0]!.base).toBe(i.base); expect(g.drops.filter(x => !x.done)).toHaveLength(0);
  });
  it("leaving the map brings it back into the bag, once", () => { const { p, g, i } = game(); g.putDown(i); g.reclaim(); g.reclaim(); expect(p.bag).toHaveLength(1); });
  it("a full bag leaves it on the ground", () => { const { p, g, i } = game(); g.putDown(i); p.bag = Array.from({ length: p.bagSize }, (_, n) => thing(n)); const d = g.drops[0]!; d.off = true; d.t = 1; g.hero.x = d.x; g.hero.y = d.y; wait(g, 0.5); expect(p.bag).toHaveLength(p.bagSize); expect(d.done).toBe(false); });
});
