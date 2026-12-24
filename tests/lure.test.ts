import { describe, expect, it } from "vitest";
import { LURE } from "../src/content/balance";
import { STAGES } from "../src/content/acts";
import { ELSEWHERE, HE, PIT, SAYS, SHE, THINGS } from "../src/content/lure";
import { ORDER } from "../src/content/order";
import { Game, noInput, type GameEvent } from "../src/core/game";
import { isRight, meaningOf, questionOf, the, whyNot } from "../src/core/lure";
import { TAUGHT, wordOf } from "../src/core/words";
import { clearing, player } from "./helpers";

const DT = 1 / 60, STAGE = 17;
/** The Carrot Chieftain, awake, alone with the hero, who is hard to beat, on open ground. asBuilt: on the map as it is, with its walls. */
function meet(seed = 3, asBuilt = false) {
  const g = new Game(STAGES[STAGE]!, player(), 0, seed), f = g.foes.find(f => f.boss)!; g.foes = [f]; g.hero.x = f.x - 2.5; g.hero.y = f.y; if (!asBuilt) clearing(g, 9); g.sheet.crit = 0; f.health = f.max = 1e7; f.state = "walk";
  const seen: GameEvent[] = [], run = (ok: () => boolean, most = 40) => { for (let t = 0; t < most; t += DT) { for (const p of g.players) p.hero.safe = 9; g.step(DT, noInput()); seen.push(...g.events.splice(0)); if (ok()) return true; } return false; };
  g.step(DT, noInput()); return { g, f, l: g.lure!, seen, run };
}
type Fight = ReturnType<typeof meet>;
const right = (t: Fight) => t.l.options.findIndex((_, n) => isRight(t.l, n)), wrong = (t: Fight) => t.l.options.findIndex((_, n) => !isRight(t.l, n) && !(t.l.out & (1 << n)));
const asks = (t: Fight) => t.run(() => t.l.open), lead = (t: Fight, pit: number) => { const p = t.l.pits[pit]!; t.f.state = "walk"; t.f.x = p.x + 1.5; t.f.y = p.y; t.g.hero.x = p.x - 2; t.g.hero.y = p.y; };
const hit = (t: Fight, n = 1000) => { const was = t.f.health; t.g.hitFoe(t.f, n, null, false); return was - t.f.health; };
const fall = (t: Fight) => { expect(asks(t)).toBe(true); expect(t.g.sayTo(right(t))).toBe(true); lead(t, t.l.item); expect(t.run(() => t.l.phase === "stuck", 6)).toBe(true); };

describe("the Carrot Chieftain and the pits", () => {
  it("only this leader has pits, and every journey finds at least three places for them", () => { for (const s of STAGES) { const g = new Game(s, player(), 0, 5); g.step(DT, noInput()); expect(!!g.lure, s.id).toBe(s.index === STAGE); } for (let seed = 1; seed < 40; seed++) expect(meet(seed, true).l.pits.length, `seed ${seed}`).toBeGreaterThanOrEqual(3); });
  it("weapons, fire and cuts do almost nothing until he sits in the pit", () => {
    const t = meet(); expect(hit(t)).toBeLessThan(1000 * LURE.hard * 1.1); t.f.burn = 1000; t.f.burnTime = 1; const was = t.f.health; t.run(() => t.f.burnTime <= 0, 2); expect(was - t.f.health).toBeLessThan(1000 * LURE.hard * 1.1);
    fall(t); expect(hit(t)).toBeGreaterThan(1000 * LURE.soft * 0.9); const { x, y } = t.f; t.run(() => false, LURE.stuck - 1); expect([t.f.x, t.f.y, t.l.phase]).toEqual([x, y, "stuck"]); expect(t.f.stun).toBe(0);
    expect(t.run(() => t.l.phase === "talk", 3)).toBe(true); expect(hit(t)).toBeLessThan(1000 * LURE.hard * 1.1); expect(t.g.areas.some(a => a.from === t.f.id && a.wait >= 1)).toBe(true);
  });
  it("he falls again and again, each time with other words, and later the answer needs he or she", () => {
    const t = meet(); let words: string[] = []; for (let round = 0; round < 5; round++) { expect(t.l.pits.some(p => words.includes(p.ar))).toBe(false); expect(new Set(t.l.pits.map(p => p.ar)).size).toBe(t.l.pits.length); words = t.l.pits.map(p => p.ar); expect(t.l.pits[t.l.item]!.shut).toBe(false); expect(t.l.options.filter((_, n) => isRight(t.l, n))).toHaveLength(1); expect(new Set(t.l.options).size).toBe(t.l.options.length); if (round) expect(t.l.options[right(t)]).toBe(`${THINGS[t.l.pits[t.l.item]!.ar] ? SHE : HE} ${PIT.ar}`); else expect(t.l.options[right(t)]).toBe(PIT.ar); fall(t); t.run(() => t.l.phase === "talk", 9); }
  });
  it("a wrong sentence makes him stronger, never more than three times, and it fades", () => {
    const t = meet(), damage = t.f.damage; fall(t); t.run(() => t.l.phase === "talk", 9);
    for (let i = 0; i < 3; i++) { expect(asks(t)).toBe(true); const n = wrong(t); expect(whyNot(t.l, n)).toBeTruthy(); expect(t.g.sayTo(n)).toBe(false); expect(t.l.out & (1 << n)).toBeTruthy(); expect(t.l.might).toBe(i + 1); }
    expect(t.f.damage).toBeCloseTo(damage * (1 + LURE.most * LURE.might)); expect(asks(t)).toBe(true); t.g.sayTo(right(t)); const other = t.l.pits.findIndex((p, i) => i !== t.l.item && !p.shut); lead(t, other); expect(t.run(() => t.l.phase === "talk", 6)).toBe(true); expect(t.l.might).toBe(LURE.most); expect(t.seen.some(e => e.k === "lure" && e.what === "not")).toBe(true);
    t.run(() => t.l.might === 0, LURE.fades * 4); expect(t.l.might).toBe(0); expect(t.f.damage).toBeCloseTo(damage);
  });
  it("no answer costs nothing, he asks again, and a word counts only without a slip", () => {
    const t = meet(); expect(asks(t)).toBe(true); expect(t.run(() => !t.l.open, LURE.ask + 1)).toBe(true); expect(t.l.might).toBe(0); expect(t.g.sayTo(right(t))).toBe(false); t.seen.length = 0; fall(t); expect(t.seen.filter(e => e.k === "learn")).toHaveLength(1);
    t.run(() => t.l.phase === "talk", 9); t.seen.length = 0; asks(t); t.g.sayTo(wrong(t)); fall(t); expect(t.seen.some(e => e.k === "learn")).toBe(false);
  });
  it("he follows only the one who answered, and lets go when that player is down", () => {
    const t = meet(), g = t.g, o = g.enter(2, player("breaker"), "Two"); expect(asks(t)).toBe(true); g.me = o; expect(g.sayTo(right(t))).toBe(true); expect(t.l.by).toBe(o.id); const p = t.l.pits[t.l.item]!; t.f.x = p.x + 1.5; t.f.y = p.y; t.f.state = "walk"; o.hero.x = p.x - 2; o.hero.y = p.y; g.players[0]!.hero.x = p.x + 3; g.players[0]!.hero.y = p.y;
    expect(t.run(() => t.l.phase === "stuck", 6)).toBe(true);
    t.run(() => t.l.phase === "talk", 9); asks(t); g.me = o; g.sayTo(right(t)); o.hero.dead = true; o.hero.down = 99; expect(t.run(() => t.l.phase === "talk", 3)).toBe(true); expect(t.l.might).toBe(0);
  });
  it("the Arabic: all things are taught by this map, he and she agree with the ending, the article is right", () => {
    for (const [ar, she] of Object.entries(THINGS)) { expect(wordOf(ar)?.pic, ar).toBeTruthy(); expect(TAUGHT.some(w => w.ar === ar), ar).toBe(true); expect(ar.endsWith("ة"), ar).toBe(she); }
    expect(the("مِفْتَاح")).toBe("الْمِفْتَاح"); expect(the("شَمْعَة")).toBe("الشَّمْعَة".normalize("NFC")); expect(questionOf({ ...meet().l, pits: [{ x: 0, y: 0, ar: "مِفْتَاح", shut: false }], item: 0 })).toBe("أَيْنَ الْمِفْتَاح؟");
    expect(ORDER).toContain("حُفْرَة"); for (const p of [PIT, ...ELSEWHERE.flat()]) expect(meaningOf(`${SHE} ${p.ar}`)).toBe(`It (she) is ${p.en}`); for (const s of Object.values(SAYS)) expect(s).toMatch(/[\u064B-\u0652]/);
  });
});
