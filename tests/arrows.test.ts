import { describe, expect, it } from "vitest";
import { ARROW, ARROWS, ARROWS_MAX, BUNDLE, TIP, type ArrowId } from "../src/content/arrows";
import { STAGES } from "../src/content/acts";
import type { HeroId } from "../src/content/heroes";
import { knowsArrow, makeArrows } from "../src/core/arrows";
import { Game, noInput, type Input } from "../src/core/game";
import { heroOf, readProfile } from "../src/core/profile";
import { baseOfType } from "../src/core/items";
import type { WeaponId } from "../src/content/weapons";
import { player } from "./helpers";

/** An Archer with arrows, and raiders that do not move at these places next to the hero. */
function range(id: ArrowId | null, at: [number, number][], hero: HeroId = "archer", weapon?: WeaponId) {
  const p = player(hero); heroOf(p).level = 20; for (const a of ARROWS) p.arrows[a.id] = 30; p.nock = id; p.team = []; if (weapon) heroOf(p).worn.weapon!.base = baseOfType(weapon);
  const g = new Game(STAGES[0]!, p, 0, 3); g.foes = []; g.map.things = [];
  const foes = at.map(([x, y]) => { const f = g.addFoe({ x: g.hero.x + x, y: g.hero.y + y, foe: "tomato", pack: 1 }, true); f.health = f.max = 1e9; f.speed = 0; f.damage = 0; return f; });
  const run = (seconds: number, input: Partial<Input> = {}) => { for (let t = 0; t < seconds; t += 1 / 60) { for (const f of foes) f.t = 9; g.step(1 / 60, { ...noInput(), attack: true, ...input }); } };
  return { g, p, foes, run, hurt: () => foes.map(f => f.health < f.max) };
}
describe("special arrows", () => {
  it("are made from finds, by an Archer of the right level, up to what the store holds", () => {
    const p = player("archer"); p.gold = p.herbs = p.scrap = 1e5; expect(makeArrows(p, "pepper")).toBe(false); heroOf(p).level = ARROW.pepper.level;
    expect(makeArrows(p, "pepper")).toBe(true); expect(p.arrows.pepper).toBe(BUNDLE); expect(p.nock).toBe("pepper"); expect(p.herbs).toBe(1e5 - ARROW.pepper.herbs); expect(makeArrows(p, "lightning")).toBe(false);
    while (makeArrows(p, "pepper")); expect(p.arrows.pepper).toBeLessThanOrEqual(ARROWS_MAX); p.arrows.pepper = 0; p.herbs = 0; expect(makeArrows(p, "pepper")).toBe(false);
    const q = player("assassin"); heroOf(q).level = 40; expect(knowsArrow(q, "pepper")).toBe(false);
  });
  it("a save without them opens with none, and nonsense is thrown away", () => {
    const old = JSON.parse(JSON.stringify(player("archer"))); delete old.arrows; delete old.nock; expect(readProfile(old)).toMatchObject({ arrows: { pepper: 0, lightning: 0 }, nock: null });
    expect(readProfile({ ...old, arrows: { pepper: 1e9, lightning: "x", other: 4 }, nock: "toString" })).toMatchObject({ arrows: { pepper: ARROWS_MAX, lightning: 0 }, nock: null });
    expect(readProfile({ ...old, arrows: { pepper: 7 }, nock: "pepper" })).toMatchObject({ arrows: { pepper: 7 }, nock: "pepper" });
  });
  it("pepper bursts for everyone close to the raider, plain arrows do not", () => {
    const at: [number, number][] = [[4, 0], [4.6, 1], [4.6, -1], [4, 4]]; const a = range("pepper", at); a.run(0.6); expect(a.hurt()).toEqual([true, true, true, false]);
    const b = range(null, at); b.run(0.3); expect(b.hurt().slice(1)).toEqual([false, false, false]); expect(b.p.arrows.pepper).toBe(30);
  });
  it("lightning jumps from one raider to the next, and stuns", () => {
    const a = range("lightning", [[3, 0], [4, 3], [4, 6], [4, 9], [4, 12], [4, 15], [4, 18]]); a.run(0.45); expect(a.hurt()).toEqual([true, true, true, true, true, false, false]); expect(a.foes[1]!.stun).toBeGreaterThan(0);
  });
  it("takes no more than there are, at most one every half second, with every weapon of the Archer", () => {
    for (const w of ["bow", "crossbow", "shortbow", "javelin"] as const) { const { g, p, run } = range("pepper", [[4, 0]], "archer", w); expect(g.hero.quiver[0]).toBe(ARROW.pepper.carry); run(4); const used = ARROW.pepper.carry - g.hero.quiver[0]!; expect(used).toBeGreaterThan(3); expect(used).toBeLessThanOrEqual(4 / TIP.every + 1); expect(p.arrows.pepper).toBe(30 - used); run(20); expect(g.hero.quiver[0]).toBe(0); expect(p.arrows.pepper).toBe(30 - ARROW.pepper.carry); }
  });
  it("stays in the quiver without a raider in its way, and for other classes", () => {
    const a = range("pepper", [[-4, 0]]); a.run(2, { aim: { x: a.g.hero.x + 5, y: a.g.hero.y } }); expect(a.g.hero.quiver[0]).toBe(ARROW.pepper.carry);
    const b = range("pepper", [[4, 0]], "assassin"); b.run(2); expect(b.p.arrows.pepper).toBe(30);
  });
  it("is changed while playing", () => { const { g, p, run } = range("pepper", [[4, 0]]); run(0.02, { load: 2, attack: false }); expect(p.nock).toBe("lightning"); run(1); expect(g.hero.quiver).toEqual([18, 18 - (30 - p.arrows.lightning)]); run(0.02, { load: 0 }); expect(p.nock).toBeNull(); });
});
