import { describe, expect, it } from "vitest";
import { ACTS, STAGES } from "../src/content/acts";
import { FOES } from "../src/content/foes";
import { noInput } from "../src/core/game";
import { buildMap } from "../src/core/map";
import { castOf, formsOf, group, heftOf, toll } from "../src/core/packs";
import { seeded } from "../src/core/rng";
import { clearing, empty } from "./helpers";

const DT = 1 / 60;
describe("who waits on a map", () => {
  it("every map has its own raiders: no two have the same first pair, and neighbours never the same first one", () => {
    expect(new Set(STAGES.map(s => [...s.foes.slice(0, 2)].sort().join())).size).toBe(STAGES.length);
    STAGES.forEach((s, i) => { expect(s.foes.length, s.name).toBeGreaterThanOrEqual(3); expect(new Set(s.foes).size).toBe(s.foes.length); for (const f of s.foes) expect(FOES[f], f).toBeTruthy(); if (i) expect(s.foes[0], s.name).not.toBe(STAGES[i - 1]!.foes[0]); });
  });
  it("every raider is a main raider somewhere", () => { const main = new Set(STAGES.flatMap(s => s.foes.slice(0, 2))); for (const f of new Set(ACTS.flatMap(a => a.foes))) if (f !== "eggplant") expect(main.has(f), f).toBe(true); expect(main.has("eggplant")).toBe(true); });
  it("the main raiders are really met most, and all others are met too", () => { for (const s of STAGES) { if (s.goal === "waves") continue; const n: Record<string, number> = {}; for (let seed = 1; seed < 9; seed++) for (const f of buildMap(s, seed).foes) if (!f.boss) n[f.foe] = (n[f.foe] ?? 0) + 1; const all = Object.values(n).reduce((a, b) => a + b, 0); for (const f of s.foes) expect(n[f] ?? 0, `${s.name}: ${f}`).toBeGreaterThan(0); expect((n[s.foes[0]!]! + n[s.foes[1]!]!) / all, s.name).toBeGreaterThan(0.25); for (const v of Object.values(n)) expect(v / all, s.name).toBeLessThan(0.65); } }, 20_000);
});
describe("groups", () => {
  it("are worth the same, whatever they are made of", () => { for (const s of STAGES) for (const form of formsOf(castOf(s))) { const rng = seeded(s.index + 1), heft = heftOf(s); let sum = 0; for (let i = 0; i < 400; i++) sum += group(castOf(s), 7, heft, rng, form).reduce((n, f) => n + toll(f), 0); expect(sum / 400 / (7 * heft), `${s.name} ${form}`).toBeGreaterThan(0.85); expect(sum / 400 / (7 * heft), `${s.name} ${form}`).toBeLessThan(1.15); } });
  it("a wall has its shields in front, a big one walks with light helpers, a swarm is of one kind", () => {
    const rng = seeded(4), cast = castOf(STAGES[23]!), heft = heftOf(STAGES[23]!);
    for (let i = 0; i < 50; i++) { const wall = group(cast, 7, heft, rng, "wall").map(f => f.ai); expect(wall[0]).toBe("guard"); expect(wall.at(-1)).toBe("shoot"); expect(wall.lastIndexOf("guard")).toBeLessThan(wall.indexOf("shoot")); expect(new Set(group(castOf(STAGES[5]!), 7, 1.2, rng, "swarm")).size).toBe(1); const [big, ...rest] = group(cast, 7, heft, rng, "brute"); expect(big!.id).toBe("bluegolem"); for (const f of rest) expect(toll(f)).toBeLessThan(1.9); }
  });
});
describe("how they move", () => {
  const strong = (stage: number) => { const g = empty(stage); g.sheet.health = g.hero.health = 1e7; Object.assign(g.hero, g.map.arena); return g; }, put = (g: ReturnType<typeof strong>, id: string, dx: number, dy = 0) => { const f = g.addFoe({ x: g.hero.x + dx, y: g.hero.y + dy, foe: id, pack: 1 }, true); f.health = f.max = 1e6; f.cool = 0; return f; };
  it("tomato: the circle shows where it lands, and stepping out of it is enough", () => {
    for (const away of [false, true]) { const g = strong(5), f = put(g, "tomato", 3.5); let t = 0; while (f.act !== "hop" && t++ < 200) g.step(DT, noInput()); expect(f.act).toBe("hop"); const c = g.areas[0]!; expect(c.wait).toBeGreaterThan(0.9); expect(Math.hypot(c.x - g.hero.x, c.y - g.hero.y)).toBeLessThan(0.1); const at = { x: c.x, y: c.y }; if (away) g.hero.x -= 2; const was = g.hero.health; for (let i = 0; i < 66; i++) g.step(DT, noInput()); expect(g.hero.health < was).toBe(!away); expect(Math.hypot(f.x - at.x, f.y - at.y)).toBeLessThan(0.9); expect(f.act).toBe(""); }
  });
  it("tomato: a stun stops the jump", () => { const g = strong(5), f = put(g, "tomato", 3.5); let t = 0; while (f.act !== "hop" && t++ < 200) g.step(DT, noInput()); const was = g.hero.health; g.hitFoe(f, 1, { stun: 1 }, true); for (let i = 0; i < 50; i++) g.step(DT, noInput()); expect(g.hero.health).toBe(was); });
  it("melon spits five seeds with room between them", () => { const g = strong(5); put(g, "melon", 4); let t = 0; const seeds = () => g.shots.filter(s => s.by === "foe"); while (!seeds().length && t++ < 300) g.step(DT, noInput()); const a = seeds().map(s => Math.atan2(s.vy, -s.vx)).sort((a, b) => a - b); expect(a).toHaveLength(5); for (let i = 1; i < 5; i++) expect(a[i]! - a[i - 1]!).toBeCloseTo(0.3); });
  it("radish jumps back after a hit, tomato does not", () => { const far = (id: string) => { const g = strong(13), f = put(g, id, 0.9); f.n = 1; f.cool = 99; let t = 0; while (f.state !== "rest" && t++ < 200) g.step(DT, noInput()); for (let i = 0; i < 20; i++) g.step(DT, noInput()); return Math.hypot(f.x - g.hero.x, f.y - g.hero.y); }; expect(far("radish")).toBeGreaterThan(far("tomato") + 0.6); });
  it("lemon comes from the side", () => { const side = (id: string) => { const g = clearing(strong(7), 6), f = put(g, id, 5.5); f.cool = 99; let most = 0; for (let i = 0; i < 240 && f.state === "walk"; i++) { g.step(DT, noInput()); most = Math.max(most, Math.abs(f.y - g.hero.y)); } expect(f.state, id).not.toBe("walk"); return most; }; expect(side("lemon")).toBeGreaterThan(1.2); });
  it("throwers stay behind a shield of their group", () => { const g = strong(23), shield = put(g, "pepper", 3), thrower = put(g, "chili", 3.5, 2.5); shield.guard = 1e6; shield.stun = 1e6; for (let i = 0; i < 200; i++) g.step(DT, noInput()); expect(Math.hypot(thrower.x - g.hero.x, thrower.y - g.hero.y)).toBeGreaterThan(Math.hypot(shield.x - g.hero.x, shield.y - g.hero.y) + 0.8); expect(Math.abs(thrower.y - shield.y)).toBeLessThan(0.8); });
});
