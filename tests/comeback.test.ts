import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { COMEBACK, PARTY } from "../src/content/balance";
import { Game, noInput } from "../src/core/game";
import { player } from "./helpers";

const run = (g: Game, seconds: number) => { for (let t = 0; t < seconds; t += 1 / 60) g.step(1 / 60, noInput()); };
/** A fight with the melon, for so many players; its other raiders are gone. */
function fight(n: number) {
  const g = n > 1 ? new Game(STAGES[5]!, null, 0, 3, true) : new Game(STAGES[5]!, player(), 0, 3); if (n > 1) for (let i = 1; i <= n; i++) g.enter(i, player());
  g.foes = g.foes.filter(f => f.boss); const boss = g.foes[0]!; boss.state = "walk"; boss.health = boss.max * 0.6; return { g, boss };
}
const fall = (g: Game) => { g.each(() => { g.hero.safe = 0; g.hurtHero(1e9, null); }); run(g, 0.05); };
const say = (g: Game, id: number, right = true) => { g.me = g.playerOf(id)!; return g.answer(right ? g.me.word!.word.ar : "?"); };

describe("words to stand up again in front of a leader", () => {
  it("alone: ten right words, and the leader keeps its wounds", () => {
    const { g, boss } = fight(1), health = boss.health, seen = new Set<string>(); fall(g); expect(g.hero.dead).toBe(true); expect(g.events.some(e => e.k === "dead")).toBe(false);
    for (let i = 0; i < COMEBACK.words; i++) { expect(g.hero.dead).toBe(true); seen.add(g.me.word!.word.ar); say(g, 1); }
    run(g, 0.05); expect(g.hero.dead).toBe(false); expect(g.hero.health).toBe(g.sheet.health); expect(g.hero.safe).toBeGreaterThan(2); expect(g.hero.potions).toBeGreaterThanOrEqual(COMEBACK.potions); expect(boss.health).toBe(health); expect(seen.size).toBeGreaterThan(3); expect(g.finished).toBe(false);
    fall(g); expect(g.me.word).toBeTruthy();
  });
  it("a mistake does not count and takes nothing away", () => { const { g } = fight(1); fall(g); say(g, 1); say(g, 1, false); expect(g.asking!.gave.get(1)).toBe(1); expect(g.events.filter(e => e.k === "word").map(e => e.left)).toEqual([10, 9, 9]); });
  it("giving up loses the map as before", () => { const { g } = fight(1); fall(g); g.giveUp(); expect(g.lost).toBe(true); expect(g.events.some(e => e.k === "dead")).toBe(true); expect(g.profile.fell).toEqual({ stage: STAGES[5]!.id, n: 1 }); });
  it("whoever falls while the leader still sleeps, or on another map, loses as before", () => { const { g, boss } = fight(1); boss.state = "sleep"; fall(g); expect(g.lost).toBe(true); const o = new Game(STAGES[0]!, player(), 0, 3); fall(o); expect(o.lost).toBe(true); expect(o.me.word).toBeNull(); });
  const all = (g: Game) => g.players.every(p => !p.hero.dead);
  it("with friends right words count together: the quick ones answer for the slow ones", () => {
    const { g } = fight(3); g.me = g.players[0]!; g.hero.safe = 0; g.hurtHero(1e9, null); run(g, 0.1); expect(g.asking).toBeNull(); fall(g); expect(g.players.every(p => p.word)).toBe(true);
    for (let i = 0; i < 17; i++) say(g, 1); for (let i = 0; i < 12; i++) say(g, 2); say(g, 3, false); run(g, 1); expect(g.players.every(p => p.hero.dead)).toBe(true); expect(g.events.filter(e => e.k === "answers").at(-1)).toMatchObject({ left: [1, 2, 3], have: 29, all: 30 });
    say(g, 3); run(g, 0.05); expect(all(g)).toBe(true); expect(g.players.some(p => p.word)).toBe(false);
  });
  it("nobody answers for a silent player, who stays down, and when all are silent the map is lost", () => {
    const { g } = fight(2); fall(g); say(g, 2); for (let i = 0; i < 10; i++) say(g, 1); run(g, PARTY.wordTime / 2); say(g, 1, false); run(g, PARTY.wordTime / 2 + 0.2); expect(g.playerOf(1)!.hero.dead).toBe(false); expect(g.playerOf(2)!.hero.dead).toBe(true); expect(g.lost).toBe(false);
    const o = fight(2).g; fall(o); run(o, PARTY.wordTime + 0.2); expect(o.lost).toBe(true);
  });
  it("whoever loses the connection is not counted, and answers along again when back", () => {
    const { g } = fight(2); fall(g); for (let i = 0; i < 4; i++) say(g, 2); g.leave(2, true); run(g, 0.1); expect(g.events.filter(e => e.k === "answers").at(-1)).toMatchObject({ have: 4, all: 14 }); g.back(2); expect(g.events.filter(e => e.k === "word").at(-1)).toMatchObject({ p: 2, left: 16 });
    g.leave(2, true); for (let i = 0; i < 10; i++) say(g, 1); run(g, 0.05); expect(g.playerOf(1)!.hero.dead).toBe(false);
  });
});
