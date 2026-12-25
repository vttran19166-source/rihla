import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { NOUNS, RULES, the } from "../src/content/grammar";
import { CLUES, HUES, MARKS, type Pick } from "../src/content/riddles";
import { Game, noInput, type GameEvent } from "../src/core/game";
import { askAgain, askRule, GATE_ANSWERS, gateQuestions, knownFrom, learned, nextRule } from "../src/core/grammar";
import { clueOf, openFork, picksOf } from "../src/core/keepers";
import { buildMap, flood, type Spot } from "../src/core/map";
import { newProfile, readProfile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { pronounce } from "../src/core/script";
import { ALL } from "../src/core/words";
import { PARTY } from "../src/content/balance";
import { player } from "./helpers";

const kinds = (g: Game) => g.events.map(e => e.k), has = (g: Game, type: string) => g.map.things.find(t => t.type === type)!;
/** A map with both keepers and nobody else on it. */
const visit = (index = 4, shared = false) => { for (let seed = 1; ; seed++) { const g = new Game(STAGES[index]!, shared ? null : player(), 0, seed, shared); if (!has(g, "gatekeep") || !has(g, "teller")) continue; g.foes = []; g.map.ambush = []; return g; } };
const party = (n: number) => { const g = visit(4, true); for (let i = 1; i <= n; i++) g.enter(i, player(), `P${i}`); return g; };
const put = (g: Game, id: number, at: Spot) => { const h = g.playerOf(id)!.hero; h.x = at.x; h.y = at.y; }, useAt = (g: Game, id: number, at: Spot) => { put(g, id, at); g.as(id, () => g.use()); };

describe("the grammar of the gatekeeper", () => {
  it("uses words of the game, and ة always tells the gender", () => { for (const n of NOUNS) { expect(ALL.some(w => w.ar === n.ar), n.ar).toBe(true); expect(n.fem).toBe(n.ar.endsWith("ة")); } expect(NOUNS.filter(n => n.fem).length).toBeGreaterThan(8); });
  it("asks هَذَا and هَذِهِ first, and only one answer is right", () => {
    expect(RULES[0]!.id).toBe("this"); const rng = seeded(3);
    for (const r of RULES) for (let i = 0; i < 80; i++) { const q = askRule(r, rng, i % 2 === 0); expect(q.options.filter(o => o === q.right)).toHaveLength(1); expect(new Set(q.options).size).toBe(q.options.length); expect(pronounce(q.right + q.ask.ar)).not.toMatch(/[\u0600-\u06ff]/); if (r.id === "this") expect(q.right.startsWith("هَذِهِ")).toBe(q.right.endsWith("ة")); expect(askAgain(q, rng).rule).toBe(r.id); }
  });
  it("puts the article right", () => { expect(pronounce(the("شَجَرَة"))).toBe("ash-shajara"); expect(pronounce(the("بَاب"))).toBe("al-bāb"); });
  it("every gate asks about masculine and feminine, and rules follow each other", () => {
    const p = newProfile(), rng = seeded(5); expect(nextRule(p).id).toBe("this");
    for (let i = 0; i < 30; i++) { const q = gateQuestions(p, RULES[0]!, rng); expect(q).toHaveLength(GATE_ANSWERS); expect(new Set(q.map(x => x.right.split(" ")[0])).size).toBe(2); }
    for (let gate = 0; gate < 2; gate++) { expect(nextRule(p).id).toBe("this"); for (const q of gateQuestions(p, nextRule(p), rng)) learned(p, q); } expect(p.grammar.this).toBe(knownFrom(p)); expect(nextRule(p).id).toBe("isit");
    // later gates repeat an older rule too, and it never ends
    learned(p, askRule(RULES[1]!, rng)); expect(gateQuestions(p, nextRule(p), rng).map(q => q.rule)).toEqual(["isit", "isit", "this"]); for (let i = 0; i < 80; i++) for (const q of gateQuestions(p, nextRule(p), rng)) learned(p, q); expect(Object.keys(p.grammar)).toHaveLength(RULES.length);
  });
  it("whoever speaks Arabic begins with the hard rules, the others get them last", () => {
    const p = newProfile(), rng = seeded(6); p.arabic = 3; const seen: string[] = []; for (let i = 0; i < RULES.length; i++) { const r = nextRule(p); seen.push(r.id); while (nextRule(p) === r) learned(p, askRule(r, rng)); if (i === RULES.length - 1) break; }
    const hard = RULES.filter(r => r.upper).map(r => r.id); expect(hard).toHaveLength(5); expect(seen.slice(0, 5)).toEqual(hard); expect(RULES.slice(-5).every(r => r.upper)).toBe(true);
  });
  it("only says what makes sense: no new mountains, and nobody owns a bridge", () => { const rng = seeded(9); for (const r of RULES) for (let i = 0; i < 300; i++) { const q = askRule(r, rng); if (/جَبَل|شَجَر|وَرْد|تُفَّاح|جِبَال/.test(q.right)) expect(q.right).not.toMatch(/جَدِيد/); if (["mine", "which", "not"].includes(r.id)) expect(q.right).not.toMatch(/جَبَل|جِسْر|قِطَار/); } });
  it("is kept in a save, and an old save has none", () => { const p = newProfile(); p.grammar = { this: 4 }; expect(readProfile(JSON.parse(JSON.stringify(p))).grammar).toEqual({ this: 4 }); expect(readProfile({ version: 1 }).grammar).toEqual({}); expect(readProfile({ grammar: { this: -1, nothing: 4, the: "x" } }).grammar).toEqual({}); });
});

describe("the places of the keepers", () => {
  it("the gate closes the way, he can be reached, and the first map and the waves have none", () => {
    let gates = 0, maps = 0;
    for (const s of STAGES) for (let k = 0; k < 4; k++) {
      const m = buildMap(s, k * 77 + 5), gate = m.things.find(t => t.type === "gatekeep"), keeper = m.things.find(t => t.type === "keeper"); if (!s.index || s.goal === "waves") { expect(gate).toBeUndefined(); continue; }
      maps++; expect(!!gate).toBe(!!keeper); if (!gate) continue; gates++; for (const f of m.things) if (f.type === "fork") openFork(m, f); const seen = flood(m, m.start), at = (p: Spot) => seen[Math.floor(p.y) * m.width + Math.floor(p.x)]!; expect(at(keeper!)).toBeGreaterThanOrEqual(0); expect(at(m.exit)).toBe(-1);
    }
    expect(gates / maps).toBeGreaterThan(0.9);
  }, 20_000);
  it("three different chests stand around the treasure keeper, and nobody disturbs him", () => {
    for (let seed = 1; seed < 30; seed++) {
      const m = buildMap(STAGES[7]!, seed), list = picksOf(m), q = m.rooms.find(r => r.role === "riddle"); if (!q) continue; expect(list).toHaveLength(3); expect(list.filter(t => t.pick.right)).toHaveLength(1);
      expect(new Set(list.map(t => t.pick.hue)).size).toBe(3); expect(new Set(list.map(t => t.pick.mark)).size).toBe(3); const right = list.find(t => t.pick.right)!; expect(list.filter(t => t.pick.big === right.pick.big)).toHaveLength(2);
      for (const t of list) { const near = [...m.props].filter(p => MARKS.some(x => x.id === p.type)).sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y))[0]!; expect(near.type).toBe(t.pick.mark); }
      expect(m.foes.some(f => Math.hypot(f.x - q.x, f.y - q.y) < q.r)).toBe(false); expect(clueOf(m, 0, 0)!.ar).toContain(HUES.find(h => h.id === right.pick.hue)!.the); expect(clueOf(m, 29, 3)).not.toBeNull();
    }
  });
  it("every way to say it fits only the right chest", () => {
    const right: Pick = { hue: "red", mark: "tree", big: true, right: true }, others: Pick[] = [{ hue: "blue", mark: "rock", big: false, right: false }, { hue: "green", mark: "lamp", big: true, right: false }];
    expect(CLUES.map(c => c(right, others).en)).toEqual(["The treasure is in the red chest.", "The treasure is next to the tree.", "The treasure is not in the blue chest, and it is not next to the lamp.", "The treasure is in a big chest, and not in the green one."]);
  });
});

describe("meeting them alone", () => {
  it("the game waits during the lesson, and the gate opens after the last answer", () => {
    const g = visit(), gate = has(g, "gatekeep"); put(g, 1, has(g, "keeper")); g.use(); expect(kinds(g)).toContain("lesson"); expect(g.paused).toBe(true); expect(g.answer("")).toBe(false); g.learn(2); expect(gate.used).toBe(false); g.learn(0); expect(gate.used).toBe(true); expect(g.paused).toBe(false); expect(kinds(g)).toContain("passed");
    const seen = flood(g.map, g.map.start); for (const i of gate.shuts!) expect(seen[i]).toBeGreaterThanOrEqual(0);
  });
  it("one can come back later", () => { const g = visit(); put(g, 1, has(g, "keeper")); g.use(); g.learn(-1); expect(has(g, "gatekeep").used).toBe(false); expect(g.paused).toBe(false); g.use(); expect(g.me.word?.lesson).toBe(true); });
  it("the right chest brings more, and only one can be opened", () => {
    const finds = (right: boolean) => { const g = visit(), t = picksOf(g.map).find(t => t.pick.right === right)!; put(g, 1, t); g.use(); expect(t.used).toBe(false); put(g, 1, has(g, "teller")); g.use(); expect(g.events.find(e => e.k === "tell")).toMatchObject({ first: true }); put(g, 1, t); g.use(); expect(picksOf(g.map).every(t => t.used)).toBe(true); expect(g.events.find(e => e.k === "picked")).toMatchObject({ right }); return g.drops.filter(d => d.item).length; };
    expect(finds(true)).toBe(3); expect(finds(false)).toBe(1);
  });
});

describe("meeting them with friends", () => {
  const lessons = (g: Game) => (g.events.filter(e => e.k === "lesson") as GameEvent[]).map(e => e.p), start = (n: number) => { const g = party(n); useAt(g, 1, has(g, "keeper")); return g; }, open = (g: Game) => has(g, "gatekeep").used, step = (g: Game, s = 0.1) => g.step(s, noInput());
  it("the gate opens only when everyone has it right", () => {
    const g = start(3); expect(lessons(g)).toEqual([1, 2, 3]); g.as(1, () => g.learn(0)); g.as(2, () => g.learn(0)); step(g); expect(open(g)).toBe(false); g.as(3, () => g.learn(1)); step(g); expect(open(g)).toBe(false); g.as(3, () => g.learn(0)); step(g); expect(open(g)).toBe(true); expect(g.asking).toBe(null);
  });
  it("nobody is hurt meanwhile, and nobody can leave the lesson", () => { const g = start(2); g.as(1, () => g.learn(-1)); expect(g.playerOf(1)!.word?.lesson).toBe(true); step(g); expect(g.playerOf(2)!.hero.safe).toBeGreaterThan(0); });
  it("who lost the connection holds nobody up, but is asked again when back in time", () => {
    const g = start(2); g.as(1, () => g.learn(0)); g.leave(2, true); step(g); expect(open(g)).toBe(true);
    const h = start(3); h.as(1, () => h.learn(0)); h.leave(2, true); h.back(2); h.as(3, () => h.learn(0)); step(h); expect(open(h)).toBe(false); h.as(2, () => h.learn(0)); step(h); expect(open(h)).toBe(true);
    // who had passed is not asked again
    const k = start(2); k.as(1, () => k.learn(0)); k.leave(1, true); k.back(1); expect(k.playerOf(1)!.word).toBe(null); step(k); expect(open(k)).toBe(false);
  });
  it("a silent player is waited for long, and every answer starts the time again", () => {
    const g = start(2); g.as(1, () => g.learn(0)); step(g, PARTY.lessonTime - 1); g.as(2, () => g.learn(2)); step(g, PARTY.lessonTime - 1); expect(open(g)).toBe(false); step(g, 2); expect(open(g)).toBe(true);
    // when nobody answers the gate stays closed
    const h = start(2); step(h, PARTY.lessonTime + 1); expect(open(h)).toBe(false); expect(h.asking).toBe(null);
  });
  it("everyone hears the treasure keeper, and nobody opens a chest alone", () => {
    const g = party(2), t = picksOf(g.map)[0]!; useAt(g, 1, has(g, "teller")); expect(g.events.filter(e => e.k === "tell").map(e => e.p)).toEqual([1, 2]); put(g, 2, g.map.start); useAt(g, 1, t); expect(t.used).toBe(false); put(g, 2, t); useAt(g, 1, t); expect(t.used).toBe(true); expect(g.events.filter(e => e.k === "picked")).toHaveLength(2);
  });
});
