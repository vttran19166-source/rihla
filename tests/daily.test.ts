import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { BALANCE, DAILY } from "../src/content/balance";
import { SLOTS } from "../src/content/items";
import { baseOf, makeItem } from "../src/core/items";
import { seeded } from "../src/core/rng";
import { Game } from "../src/core/game";
import { beatDaily, clock, countDaily, dailyLeft, dailyOf, dailyOpen, dailySeed, dailyStage, dailyTwists } from "../src/core/daily";
import { flood, type GameMap } from "../src/core/map";
import { dayAt } from "../src/core/plays";
import { heroOf, readProfile } from "../src/core/profile";
import { starsOf } from "../src/content/twists";
import { play } from "../tools/bot";
import { opened, player } from "./helpers";

const DAY = 20811, days = Array.from({ length: 60 }, (_, i) => DAY + i), open = (day: number, level: number, luck: number, hero: "archer" | "breaker" = "archer") => { const p = player(hero); heroOf(p).level = level; return new Game(dailyStage(day, level), p, 0, dailySeed(day), false, undefined, dailyTwists(day), luck); };
const shape = (m: GameMap) => JSON.stringify([m.width, m.height, [...m.tiles], m.start, m.exit, m.things, m.props]), who = (g: Game) => g.foes.map(f => [f.def.id, f.x, f.y, f.trait, f.captain]);
describe("the dungeon of the day", () => {
  it("is the same for everyone, whatever the hero, the level and the chance", () => { const a = open(DAY, 6, 1), b = open(DAY, 40, 2, "breaker"); expect(shape(a.map)).toBe(shape(b.map)); expect(who(a)).toEqual(who(b)); expect(b.level).toBeGreaterThan(a.level); expect(a.rng()).not.toBe(b.rng()); });
  it("is another one every day", () => { for (const d of days) { const a = dailyStage(d, 9), b = dailyStage(d + 1, 9); expect(a.act).not.toBe(b.act); expect(a.goal).not.toBe(b.goal); } expect(new Set(days.map(d => JSON.stringify(dailyStage(d, 9).foes))).size).toBeGreaterThan(50); expect(new Set(days.map(d => dailyTwists(d).join())).size).toBeGreaterThan(6); });
  it("can be finished on every day, and nobody sells anything", () => { for (const d of days) { const s = dailyStage(d, 9); expect(new Set(s.foes).size).toBe(5); expect(starsOf(dailyTwists(d))).toBe(3); const g = open(d, 9, 1), m = opened(g.map), from = flood(m, m.start), at = (x: number, y: number) => from[Math.floor(y) * m.width + Math.floor(x)]!; expect(at(m.exit.x, m.exit.y), `day ${d}`).toBeGreaterThan(60); for (const t of m.things) if (t.type === "cage" || t.type === "key") expect(at(t.x, t.y)).toBeGreaterThan(0); expect(m.things.some(t => t.type === "merchant" || t.type === "guide" || t.type === "fork" || t.type === "lost" || t.type === "ware")).toBe(false); if (s.goal === "rescue") expect(m.things.filter(t => t.type === "cage")).toHaveLength(3); if (s.goal === "hunt") expect(g.foes.filter(f => f.captain)).toHaveLength(3); } });
  it("has the weekday of its own day", () => { expect(dailyStage(dayAt(Date.UTC(2026, 11, 24, 23, 59)), 5).name).toBe("Thursday's dungeon"); expect(dailyStage(dayAt(Date.UTC(2026, 11, 25)), 5)).toMatchObject({ name: "Friday's dungeon", ar: "يَوْمُ الْجُمُعَة" }); });
  it("keeps up with the hero", () => { let was = 0; for (let l = 1; l <= BALANCE.levelMax; l++) { const n = dailyStage(DAY, l).level; expect(n).toBeGreaterThanOrEqual(was); expect(n).toBeLessThanOrEqual(Math.max(2, l)); was = n; } });
  it("pays once a day, counts the best time, and leaves the story alone", () => {
    const p = player("archer"); heroOf(p).level = 20; const run = (day: number, time: number) => { const g = new Game(dailyStage(day, 20), p, 0, dailySeed(day), false, undefined, dailyTwists(day), day + time); g.foes = []; g.goal.done = true; g.time = time; const { exit } = g.map; g.hero.x = exit.x; g.hero.y = exit.y; g.use(); expect(g.finished).toBe(true); return g.events; };
    const found = (e: Game["events"]) => e.flatMap(x => (x.k === "loot" ? [x.item] : [])), first = found(run(DAY, 200)); expect(first).toHaveLength(1); expect(first[0]).toMatchObject({ rarity: 3, sealed: true }); expect(baseOf(first[0]!).slot).not.toBe("weapon"); expect(p.gold).toBe(DAILY.gold * 20); expect(p.daily.best).toBe(200_000);
    expect(found(run(DAY, 150))).toHaveLength(0); expect(p.daily.best).toBe(150_000); run(DAY, 400); expect(p.daily.best).toBe(150_000); expect(found(run(DAY + 1, 300))).toHaveLength(1); expect(p.daily).toMatchObject({ day: DAY + 1, best: 300_000 });
    expect(p.cleared).toEqual({}); expect(p.stars).toEqual({}); expect(p.hunts).toEqual({});
  });
  it("never drops a weapon", () => { const g = open(DAY, 25, 3); for (let i = 0; i < 300; i++) g.dropItem(g.hero.x, g.hero.y); expect(g.drops).toHaveLength(300); expect(g.drops.some(d => baseOf(d.item!).slot === "weapon")).toBe(false); });
  it("gives every find a number of its own, also when a dungeon is played again", () => { const uids = [1, 2, 3].flatMap(luck => { const g = open(DAY, 25, luck); for (let i = 0; i < 20; i++) g.dropItem(0, 0); return g.drops.map(d => d.item!.uid); }); expect(new Set(uids).size).toBe(60); });
  it("has five tries a day, and all of it is saved", () => {
    const p = player("archer"); expect(dailyOpen(p)).toBe(false); for (const s of STAGES.slice(0, DAILY.after)) p.cleared[s.id] = 1; expect(dailyOpen(p)).toBe(true);
    for (let i = DAILY.tries; i > 0; i--) { expect(dailyLeft(p, DAY)).toBe(i); countDaily(p, DAY); } expect(dailyLeft(p, DAY)).toBe(0); expect(beatDaily(p, DAY, 90_000)).toEqual({ first: true, best: true }); expect(beatDaily(p, DAY, 95_000)).toEqual({ first: false, best: false }); expect(readProfile(JSON.parse(JSON.stringify(p))).daily).toEqual({ day: DAY, best: 90_000, n: 5 });
    expect(dailyLeft(p, DAY + 1)).toBe(DAILY.tries); expect(dailyOf(p, DAY + 1).best).toBe(0); expect(readProfile({ daily: "x" }).daily).toEqual({ day: 0, best: 0, n: 0 }); expect(readProfile({}).daily.n).toBe(0);
  });
  it("a loss brings no extra potions for the next try", () => { const g = open(DAY, 9, 1), p = g.profile; g.hero.health = 1; g.hero.safe = 0; for (let i = 0; i < 40 && !g.lost; i++) { g.addArea({ shape: "circle", x: g.hero.x, y: g.hero.y, angle: 0, r: 3, width: 0, t: 0, wait: 0.01, damage: 1e6, by: "foe", from: 0, life: 0, tick: 0, slow: 0, look: "warn", push: 0 }); g.step(0.05, { x: 0, y: 0, attack: false, skill: -1, dodge: false, potion: false, supply: -1, tool: -1, load: -1, unit: -1, aim: null }); } expect(g.lost).toBe(true); expect(p.fell).toBeUndefined(); });
  it("a strong hero gets through", () => { const p = player("archer"), h = heroOf(p); h.level = 40; for (const slot of SLOTS) h.worn[slot] = makeItem(40, "archer", seeded(4), { slot, exact: 2 }); const s = { ...dailyStage(DAY, 40), level: 2 }, r = play(s, p, 0.8, dailySeed(DAY), 900, dailyTwists(DAY), 5); expect(r.won).toBe(true); expect(p.daily).toMatchObject({ day: DAY }); expect(p.daily.best).toBeGreaterThan(45_000); });
  it("shows times", () => { expect(clock(61_540)).toBe("1:01"); expect(clock(61_540, true)).toBe("1:01.5"); expect(clock(5_000, true)).toBe("0:05.0"); });
});
