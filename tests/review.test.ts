import { describe, expect, it } from "vitest";
import { newProfile, readProfile, type Profile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { schoolWords } from "../src/core/village";
import { answered, backIn, byNeed, dueWords, GAPS, isDue, knows, lessonOf, meet, noteAnswer, pickWord, REVIEW, sealWords, setLesson, answeredNew, freshFor, LESSON, isPhrase, TAUGHT, WORDS } from "../src/core/words";
import { fairProfile, slim } from "../src/net/protocol";
import { empty, player } from "./helpers";

const on = (today: number): Profile => ({ ...newProfile(), today }), w = WORDS[0]!;
/** A word that was answered right on this day, for the first time. */
const learned = (p: Profile, i: number, day: number) => { const now = p.today; p.today = day; answered(p, WORDS[i]!, true); p.today = now; return WORDS[i]!; };

describe("words that come back on time", () => {
  it("each right answer on time doubles the wait or more, up to the longest", () => {
    const p = on(100), waits: number[] = []; for (let i = 0; i < 8; i++) { answered(p, w, true); const d = backIn(p, w)!; waits.push(d); p.today += d - 1; expect(isDue(p, w)).toBe(false); p.today++; expect(isDue(p, w)).toBe(true); }
    expect(waits).toEqual([1, 3, 7, 14, 30, 60, 60, 60]); expect(waits.at(-1)).toBe(GAPS.at(-1));
  });
  it("a right answer before its day does not push a word away", () => { const p = on(100); for (let i = 0; i < 5; i++) answered(p, w, true); expect(backIn(p, w)).toBe(1); expect(knows(p, w)).toBe(5); });
  it("a mistake brings it back today, and then it starts again with a day", () => { const p = on(100); p.words[w.ar] = 4; p.review[w.ar] = [120, 5]; answered(p, w, false); expect(isDue(p, w)).toBe(true); expect(knows(p, w)).toBe(3); answered(p, w, true); expect(backIn(p, w)).toBe(1); });
  it("a word that was known before it had a date does not start all over", () => { for (const [n, days] of [[0, 1], [1, 3], [2, 7], [9, 7]] as const) { const p = on(100); p.words[w.ar] = n; answered(p, w, true); expect(backIn(p, w)).toBe(days); } });
  it("what is due comes first: at the gate, in school, for a sealed find, at a chest and when all words are met", () => {
    const p = on(100); for (const x of WORDS.slice(0, 40)) { meet(p, x); p.words[x.ar] = 1; p.review[x.ar] = [103, 2]; } const due = [learned(p, 7, 90), learned(p, 21, 95), learned(p, 33, 97)]; for (const x of due) { p.words[x.ar] = 4; p.review[x.ar] = [100, 3]; }
    expect(dueWords(p)).toEqual(due); const has = (l: { ar: string }[]) => due.filter(d => l.some(x => x.ar === d.ar)).length;
    /* two new words and a phrase leave two places */ expect(has(schoolWords(p, seeded(1)))).toBe(2); expect(has(sealWords(p, 3, seeded(1)))).toBe(3); for (let i = 0; i < 20; i++) expect(due).toContain(pickWord(p, WORDS.slice(0, 40), seeded(i)));
    setLesson(p, WORDS.slice(40, 44), seeded(1)); expect(REVIEW).toBe(3); expect(due.every(d => p.lesson.includes(d.ar))).toBe(true);
    for (const x of TAUGHT) if (!p.review[x.ar]) { p.words[x.ar] = 1; p.review[x.ar] = [103, 2]; } expect(has(lessonOf(p, 4, seeded(1)))).toBe(3);
  });
  it("the word nearest to being forgotten is first, and one that is not due is last", () => {
    const p = on(100), [a, b, c, d, e] = WORDS as [typeof w, typeof w, typeof w, typeof w, typeof w]; for (const x of [a, b, c, d, e]) p.words[x.ar] = 4;
    p.review[a.ar] = [98, 5]; p.review[b.ar] = [98, 1]; p.review[c.ar] = [101, 1]; p.review[d.ar] = [105, 3];
    expect(byNeed(p, [d, c, a, e, b], seeded(1))).toEqual([b, e, a, c, d]);
  });
  it("a clock that was wrong does not hide a word for years", () => { const p = on(90000); answered(p, w, true); p.today = 100; expect(isDue(p, w)).toBe(true); answered(p, w, true); expect(backIn(p, w)).toBe(3); });
  it("a chest sets the date too, alone and with friends", () => {
    const p = { ...player(), today: 100 }; for (const x of WORDS.slice(0, 20)) meet(p, x); p.review[WORDS[5]!.ar] = [100, 2]; const g = empty(0, "wanderer", p), t = g.map.things.find(t => t.type === "wordchest")!;
    g.hero.x = t.x; g.hero.y = t.y; g.use(); expect(g.me.word!.word.ar).toBe(WORDS[5]!.ar); g.answer(WORDS[5]!.ar); expect(backIn(p, WORDS[5]!)).toBe(7); noteAnswer(p, WORDS[6]!, true); expect(p.words[WORDS[6]!.ar]).toBe(1);
  });
  it("the save keeps the dates; a save from before has none and loses nothing; nonsense is left out", () => {
    const p = on(100); answered(p, w, true); answered(p, WORDS[1]!, false); const q = readProfile(JSON.parse(JSON.stringify(p))); expect(q.review).toEqual(p.review); expect(q.words).toEqual(p.words);
    const { review: _, today: __, ...old } = p, o = readProfile(JSON.parse(JSON.stringify(old))); expect(o.review).toEqual({}); expect(o.words).toEqual(p.words); expect(dueWords(o)).toEqual([]);
    const bad = readProfile({ words: { [w.ar]: 2 }, review: { [w.ar]: [1e99, 77], nobody: [1, 1], [WORDS[1]!.ar]: "x", [WORDS[2]!.ar]: [null, -3] } }); bad.today = 5; expect(Object.keys(bad.review)).toHaveLength(2); expect(isDue(bad, w)).toBe(true); expect(Number.isFinite(backIn(bad, WORDS[2]!)!)).toBe(true);
  });
  it("friends' maps know what is due for each player", () => { const p = { ...player(), today: 100 }; learned(p, 3, 99); const q = fairProfile(JSON.parse(JSON.stringify(slim(p)))); expect(dueWords(q)).toEqual([WORDS[3]]); });
  it("whoever is behind gets fewer new words, but always one, and as many questions as before", () => {
    const p = on(100), l = (n: number) => { p.review = {}; TAUGHT.slice(0, 40).forEach((x, i) => { p.words[x.ar] = 2; p.review[x.ar] = [i < n ? 99 : 103, 2]; }); return lessonOf(p, LESSON, seeded(1)); }, fresh = (n: number) => l(n).filter(x => p.words[x.ar] === undefined && !isPhrase(x)).length;
    expect([0, 7, 8, 16, 24, 40].map(fresh)).toEqual([4, 4, 3, 2, 1, 1]); expect(freshFor(p, 2)).toBe(1); expect(l(4)).toHaveLength(LESSON + 1); for (const n of [8, 20, 40]) { const all = l(n); expect(all).toHaveLength(LESSON); expect(all.filter(x => p.words[x.ar] !== undefined).every(x => isDue(p, x))).toBe(true); }
  });
  it("a new word stays in the lesson until its second right answer, and still comes back tomorrow", () => {
    const p = on(100); setLesson(p, WORDS.slice(0, 2), seeded(1)); answeredNew(p, w, false); expect(p.lesson).toHaveLength(2); answeredNew(p, w, true); expect(p.lesson).toEqual([WORDS[1]!.ar, w.ar]); answered(p, w, true); expect(p.lesson).toEqual([WORDS[1]!.ar]); expect(backIn(p, w)).toBe(1);
    /* in the school it was not waiting for the gate */ answeredNew(p, WORDS[9]!, true); expect(p.lesson).toEqual([WORDS[1]!.ar]);
  });
});
