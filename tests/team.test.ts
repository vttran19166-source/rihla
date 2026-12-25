import { existsSync } from "node:fs";
import { AILS, VOICES, voiceOf } from "../src/content/ails";
import { describe, expect, it } from "vitest";
import ART from "../src/content/art.json";
import { STAGES } from "../src/content/acts";
import { TEAM } from "../src/content/balance";
import { FOES, GUESTS } from "../src/content/foes";
import type { HeroId } from "../src/content/heroes";
import { Game, noInput, type Input } from "../src/core/game";
import { castOf, group, heftOf, toll } from "../src/core/packs";
import { seeded } from "../src/core/rng";
import { makeRoom } from "../src/core/team";
import { clearing, player } from "./helpers";

const DT = 1 / 60;
/** A wide open place with these heroes, two steps apart, and nobody else. */
function field(...heroes: HeroId[]) {
  const g = new Game(STAGES[23]!, null, 0, 3, true); heroes.forEach((h, i) => g.enter(i + 1, player(h))); g.foes = []; Object.assign(g.hero, g.map.arena); clearing(g, 9);
  g.players.forEach((p, i) => { p.sheet.health = p.hero.health = 1e7; p.sheet.crit = 0; p.allies = []; p.hero.safe = 0; p.hero.x = g.map.arena.x - i * 2; p.hero.y = g.map.arena.y; }); return g;
}
const put = (g: Game, id: string, dx = 3, pack = 1) => { const f = g.addFoe({ x: g.map.arena.x + dx, y: g.map.arena.y, foe: id, pack }, true); f.health = f.max = 1e6; f.cool = 0; return f; };
const run = (g: Game, seconds: number, stop: () => boolean = () => false, input: Partial<Input> = {}) => { for (let t = 0; t < seconds; t += DT) { g.step(DT, { ...noInput(), ...input }); if (stop()) return true; } return false; };
const by = (g: Game, id: number, does: () => void) => g.as(id, does);

describe("raiders that ask for friends", () => {
  it("each has a picture, a line that explains it, and comes only from its level on", () => { for (const q of GUESTS) { const f = FOES[q.id]!; expect(f.about, q.id).toBeTruthy(); expect(f.ar, q.id).toBeTruthy(); expect(f.art in ART, q.id).toBe(true); expect(STAGES.some(s => s.foes.includes(q.id))).toBe(false); } const early = new Game(STAGES[2]!, player(), 0, 3); expect(early.foes.some(f => GUESTS.some(q => q.id === f.def.id))).toBe(false); });
  it("they take the place of others, so a group is worth about the same", () => {
    const rng = seeded(4); let was = 0, now = 0, n = 0; for (const s of STAGES.slice(8)) for (let i = 0; i < 60; i++) { const who = group(castOf(s), 7, heftOf(s), rng), sum = who.reduce((a, f) => a + toll(f), 0), room = makeRoom(who, who.map((_, i) => i).slice(1), s.level, 1, rng); if (!room.length) continue; n++; was += sum; now += sum - room.reduce((a, m) => a + toll(who[m.at]!) - (m.foe ? toll(FOES[m.foe]!) : 0), 0); }
    expect(n).toBeGreaterThan(500); expect(now / was).toBeGreaterThan(0.85); expect(now / was).toBeLessThan(1.12);
  });
  it("more of them come when friends play together", () => { const count = (shared: boolean) => { let n = 0; for (const s of STAGES.slice(6)) for (let seed = 1; seed < 4; seed++) n += new Game(s, null, 0, seed, shared).foes.filter(f => GUESTS.some(q => q.id === f.def.id)).length; return n; }; expect(count(true)).toBeGreaterThan(count(false) * 1.7); });
});
describe("lime", () => {
  it("runs past the strong to the weakest, and a friend's hit stops it", () => { const g = field("breaker", "archer"), f = put(g, "lime"); run(g, 0.1); expect(f.mark).toBe(2); by(g, 2, () => g.hitFoe(f, 1, null, false)); expect(f.stun).toBe(0); f.cool = 0; g.players[0]!.kind = g.players[1]!.kind; by(g, 1, () => g.hitFoe(f, 1, null, false)); expect(f.stun).toBeGreaterThan(0.5); });
  it("whoever the Heavy Swordsman hits goes for him, but leaders do not care", () => { const g = field("archer", "breaker"), f = put(g, "tomato", 2); run(g, 0.1); expect(f.mark).toBe(1); by(g, 2, () => g.hitFoe(f, 1, null, false)); run(g, 0.2); expect(f.mark).toBe(2); run(g, TEAM.taunt + 0.2); expect(f.taunt).toBe(0); });
});
describe("a pair, a helper and a bodyguard", () => {
  it("a fallen cherry gets up again while the other one stands, and both go when both are down", () => {
    const g = field("wanderer"), a = put(g, "cherry", 5), b = put(g, "cherry", 7); expect(a.twin).toBe(b.id); expect(b.twin).toBe(a.id); a.stun = b.stun = 0; g.hitFoe(a, 1e9, null, true); expect(a.gone).toBe(false); expect(a.act).toBe("down"); const hp = a.health; g.hitFoe(a, 1e9, null, true); expect(a.health).toBe(hp);
    run(g, TEAM.rise + 0.3); expect(a.act).not.toBe("down"); expect(a.hidden).toBe(false); expect(a.health).toBe(a.max * TEAM.risePart); g.hitFoe(a, 1e9, null, true); g.hitFoe(b, 1e9, null, true); run(g, 0.1); expect(g.foes.length).toBe(0); expect(g.defeated).toBe(2);
  });
  it("one alone is an ordinary raider", () => { const g = field("wanderer"), a = put(g, "cherry"); g.hitFoe(a, 1e9, null, true); expect(a.gone).toBe(true); });
  it("garlic bandages the others, and a stun stops it", () => { for (const stop of [false, true]) { const g = field("wanderer"), f = put(g, "garlic", 6), o = put(g, "onion", 5); o.stun = 99; o.health = o.max / 2; const was = o.health; expect(run(g, 5, () => f.act === "mend")).toBe(true); if (stop) g.hitFoe(f, 1, { stun: 0.5 }, true); f.cool = Math.max(f.cool, 0); run(g, TEAM.mendTime + 0.2); expect(o.health > was).toBe(!stop); } });
  it("turnip: hits on the others count for little until its guard breaks", () => { const g = field("wanderer"), f = put(g, "turnip", 3), o = put(g, "onion", 4), loss = () => { const was = o.health; g.hitFoe(o, 1000, null, true); return was - o.health; }; f.guard = 1e6; const less = loss(); f.guard = 0; expect(loss()).toBeGreaterThan(less * 1.8); });
});
describe("what they do to a hero", () => {
  const caught = (...heroes: HeroId[]) => { const g = field(...heroes), f = put(g, "zucchini", 4); expect(run(g, 4, () => g.players[0]!.hero.held > 0)).toBe(true); return { g, f, h: g.players[0]!.hero }; };
  it("zucchini shows its rope before it throws, and stepping aside is enough", () => { const g = field("wanderer"), f = put(g, "zucchini", 4), h = g.players[0]!.hero; expect(run(g, 3, () => f.act === "grab")).toBe(true); expect(g.areas.some(a => a.shape === "line" && a.from === f.id)).toBe(true); h.y += 2.5; run(g, TEAM.grabTime + 0.1); expect(h.held).toBe(0); });
  it("held: no walking and no dodge, but it ends by itself", () => { const { g, h } = caught("wanderer"), x = h.x; run(g, 1, undefined, { x: -1, dodge: true }); expect(Math.abs(h.x - x)).toBeLessThan(0.05); expect(run(g, TEAM.hold, () => h.held <= 0)).toBe(true); });
  it("held: one hit of a friend or three own ones tear the rope", () => { let { g, f, h } = caught("wanderer", "archer"); by(g, 2, () => g.hitFoe(f, 1, null, false)); expect(h.held).toBe(0); ({ g, f, h } = caught("wanderer")); for (let i = 1; i <= 3; i++) { by(g, 1, () => g.hitFoe(f, 1, null, false)); expect(h.held > 0).toBe(i < 3); } });
  it("the Support takes everything away from a friend", () => { const g = field("archer", "guide"), h = g.players[0]!.hero; h.poison = h.dark = h.sticky = 5; g.step(DT, p => ({ ...noInput(), skill: p.id === 2 ? 0 : -1 })); run(g, 0.6); expect([h.poison, h.dark, h.sticky]).toEqual([0, 0, 0]); });
  it("poison takes health but never the last of it, and a potion stops it", () => { const g = field("archer"), p = g.players[0]!, h = p.hero, f = put(g, "greentomato", 0.9); expect(run(g, 5, () => h.poison > 0)).toBe(true); f.stun = 1e6; h.safe = 1e6; /* no lightning meanwhile */ const was = h.health; run(g, 1); expect(h.health).toBeLessThan(was * 0.99); h.health = p.sheet.health * 0.13; run(g, 5); expect(h.health).toBeGreaterThanOrEqual(p.sheet.health * TEAM.poisonLeast - 1); h.poison = 5; h.potions = 1; h.potionWait = 0; g.step(DT, { ...noInput(), potion: true }); expect(h.poison).toBe(0); });
  it("tears: aiming only reaches what is close, and a friend makes it shorter", () => { const g = field("archer", "wanderer"), h = g.players[0]!.hero; put(g, "onion", 6).stun = 99; g.me = g.players[0]!; expect(g.target(8)).toBeTruthy(); h.dark = 3; expect(g.target(8)).toBe(null); g.players[1]!.hero.x = h.x - 6; run(g, 0.5); expect(h.dark).toBeCloseTo(2.5, 1); g.players[1]!.hero.x = h.x - 1; run(g, 0.5); expect(h.dark).toBeCloseTo(1, 0); });
  it("syrup: no skills until it is shaken off", () => { const g = field("wanderer"), h = g.players[0]!.hero; h.sticky = 5; g.me = g.players[0]!; expect(g.canCast(0)).toBe(false); const f = put(g, "onion", 1); for (let i = 0; i < 8; i++) g.hitFoe(f, 1, null, false); expect(h.sticky).toBe(0); expect(g.canCast(0)).toBe(true); });
  it("onion tears and date syrup really reach a hero", () => { for (const [id, what] of [["redonion", "dark"], ["date", "sticky"]] as const) { const g = field("wanderer"), h = g.players[0]!.hero; put(g, id, 2.5); expect(run(g, 8, () => h[what] > 0), id).toBe(true); } });
  it("a friend close by cures poison and syrup faster", () => { for (const what of ["poison", "sticky"] as const) { const g = field("archer", "wanderer"), h = g.players[0]!.hero; h[what] = 3; g.players[1]!.hero.x = h.x - 6; run(g, 0.5); expect(h[what]).toBeCloseTo(2.5, 0); g.players[1]!.hero.x = h.x - 1; run(g, 0.5); expect(h[what]).toBeLessThan(1.4); } });
  it("everything a hero can have is said in Arabic, to the hero and to the friends", () => { for (const a of AILS) for (const mine of [true, false]) { const id = voiceOf(a.id, mine); expect(VOICES[id]![0], id).toMatch(/[\u064b-\u0652]/); expect(existsSync(`public/voice/${id}.mp3`), id).toBe(true); } });
});
