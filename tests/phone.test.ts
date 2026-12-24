import { describe, expect, it } from "vitest";
import { Game, inArea, noInput, type Area, type Input } from "../src/core/game";
import { BALANCE } from "../src/content/balance";
import { wayOut } from "../src/core/orders";
import { newProfile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { Mirror } from "../src/net/mirror";
import { PROTOCOL, slim, type ToClient, type ToServer } from "../src/net/protocol";
import { Room } from "../src/net/room";
import { empty } from "./helpers";

const run = (g: Game, seconds: number, input: Partial<Input> = {}) => { for (let t = 0; t < seconds; t += 1 / 60) g.step(1 / 60, { ...noInput(), ...input }); };
const once = (g: Game, input: Partial<Input>) => g.step(1 / 60, { ...noInput(), ...input });
const red = (g: Game, more: Partial<Area> = {}) => { const a: Area = { shape: "circle", x: g.hero.x, y: g.hero.y, r: 1.6, wait: 0.6, damage: 10, look: "warn", angle: 0, width: 0, t: 0, by: "foe", from: 0, life: 0, tick: 0, slow: 0, push: 0, done: false, owner: 0, id: 999, ...more }; g.areas.push(a); return a; };

describe("dodging with a thumb", () => {
  it("a dodge pressed a moment too early still comes", () => {
    const g = empty(); once(g, { dodge: true, x: 1 }); expect(g.hero.dodges).toBe(1); run(g, 0.2); once(g, { dodge: true, x: 1 }); expect(g.hero.dodges).toBe(1); run(g, 0.2, { x: 1 }); expect(g.hero.dodges).toBe(0);
    const h = empty(); h.hero.dodges = 0; h.hero.dodgeWait = 0.15; once(h, { dodge: true, x: 1 }); run(h, 0.2, { x: 1 }); expect(h.hero.dodge).toBeGreaterThan(0);
  });
  it("one that was pressed long ago is forgotten", () => { const g = empty(); g.hero.dodges = 0; g.hero.dodgeWait = BALANCE.dodgeKeep + 0.2; once(g, { dodge: true, x: 1 }); run(g, 1, { x: 1 }); expect(g.hero.dodges).toBe(1); });
  it("without a direction the hero rolls out of the red and away from the raider", () => {
    const g = empty(), f = g.addFoe({ x: g.hero.x + 1.4, y: g.hero.y, foe: "tomato", pack: 1 }, true); g.hero.angle = 0; const a = red(g); once(g, { dodge: true }); run(g, BALANCE.dodgeTime);
    expect(inArea(a, g.hero.x, g.hero.y, 0.22)).toBe(false); expect(Math.hypot(f.x - g.hero.x, f.y - g.hero.y)).toBeGreaterThan(2.5);
  });
  it("the thumb that walks decides, and without danger the roll goes ahead", () => {
    const g = empty(), y = g.hero.y; red(g); once(g, { dodge: true, y: 1 }); run(g, 0.1); expect(g.hero.y).toBeGreaterThan(y + 0.5);
    const h = empty(); h.hero.angle = 1.1; expect(wayOut(h)).toBe(1.1);
  });
});

describe("a dodge without a direction in a party", () => {
  it("goes the same way on the phone and in the room", () => {
    const clock = { t: 0 }, room = new Room("BCDFG", seeded(5)), inn: string[] = [], out: ToServer[] = [], p = newProfile(); p.hero = "wanderer"; let mirror: Mirror | null = null, id = 0;
    const seat = room.join(JSON.stringify({ k: "hello", v: PROTOCOL, name: "Test", key: "", me: slim(p) }), t => inn.push(t), () => {})!;
    const pass = (seconds: number, input: () => Input = noInput) => { for (let k = 0; k < seconds * 60; k++) { clock.t += 1 / 60; for (const t of inn.splice(0)) { const m = JSON.parse(t) as ToClient; if (m.k === "welcome") id = m.id; if (m.k === "map") mirror = new Mirror(m, id, p, x => out.push(x)); if (m.k === "s") mirror?.take(m.s, m.o); } mirror?.step(1 / 60, input()); for (const m of out.splice(0)) room.receive(seat, JSON.stringify(m)); if (k % 2) room.tick(1 / 30); } };
    pass(0.5); room.receive(seat, JSON.stringify({ k: "go", stage: 0, tier: 0, tw: [] })); pass(12); const g = room.game, h = () => g.playerOf(id)!.hero; expect(g.stage).not.toBeNull();
    g.foes = []; const f = g.addFoe({ x: h().x + 1.3, y: h().y, foe: "tomato", pack: 1 }, true); f.t = 99; pass(0.3); const x = h().x, y = h().y; let first = true; pass(0.6, () => { const i = noInput(); i.dodge = first; first = false; return i; });
    expect(Math.hypot(h().x - x, h().y - y)).toBeGreaterThan(1.5); expect(Math.hypot(h().x - mirror!.hero.x, h().y - mirror!.hero.y)).toBeLessThan(0.4); expect(Math.hypot(f.x - h().x, f.y - h().y)).toBeGreaterThan(1.3);
  });
});
