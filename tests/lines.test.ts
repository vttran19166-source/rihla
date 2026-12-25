import { describe, expect, it } from "vitest";
import { ARABIC, STEP_FROM, STEPS } from "../src/content/arabic";
import { picture } from "../src/content/pictures";
import { SCENES, sceneById } from "../src/content/story";
import { fewerMarks, againWords, askLines, askWord, helpOf, KEYS, keysFor, quietWords, sameLetter, stepOf, tilesOf, timesSaid, withoutMarks, wordsIn } from "../src/core/lines";
import { newProfile, readProfile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { answered, dueWords, lettersOf, meet, questionFor, STORY_WORDS, WORDS } from "../src/core/words";

const knowing = (arabic: number | null) => ({ ...newProfile(), arabic, today: 100 }), scene = (id: string) => sceneById(id)!;
describe("the Arabic of the story", () => {
  it("the words of the story are complete, new, and said in it", () => {
    const all = [...WORDS, ...STORY_WORDS]; expect(new Set(all.map(w => w.ar)).size).toBe(all.length); expect(new Set(all.map(w => w.en)).size, "no English twice").toBe(new Set(WORDS.map(w => w.en)).size + STORY_WORDS.length);
    for (const w of STORY_WORDS) { expect(w.ar).toMatch(/^[\u0621-\u0652]+$/); expect(w.tr, w.ar).toMatch(/^[a-zāīūʾʿḥṣḍṭẓ-]+$/); expect(picture(w.pic)).toBeTruthy(); expect(timesSaid(w), w.en).toBeGreaterThan(0); }
    expect(new Set(STORY_WORDS.map(w => w.pic)).size).toBe(STORY_WORDS.length);
  });
  it("finds words with an article or an ending, and not the ones that only look alike", () => {
    const en = (ar: string) => wordsIn(ar).map(f => f.word.en); expect(en("لِلْحَدِيقَةِ بَابٌ وَخَمْسَةُ مَفَاتِيح.")).toEqual(["garden", "door", "five", "keys"]); expect(en("أَبْيَضُ وَأَسْوَد. مَا هُوَ؟")).not.toContain("water"); expect(en("الْمِفْتَاحُ أَغْلَى مِنَ الذَّهَب.")).toEqual(["key", "gold"]); expect(en("إِذَنْ نَمْشِي بِسُرْعَة.")).toEqual([]);
    for (const s of SCENES) for (const [, ar] of s.lines) for (const f of wordsIn(ar)) expect(ar.split(" ")[f.at]).toBe(f.front + f.core + f.end);
  });
  it("the first maps stay as they were, then it gets harder and never easier", () => {
    const p = knowing(0); expect(STEP_FROM).toHaveLength(STEPS.length - 1); for (const s of SCENES.slice(0, 4)) { expect(askLines(p, s, seeded(1))).toEqual([]); expect(helpOf(s, STEPS[stepOf(p, s)]!).every(h => h.english && h.sound)).toBe(true); }
    for (let a = 0; a < ARABIC.length; a++) { const steps = SCENES.map(s => stepOf(knowing(a), s)); expect(steps).toEqual([...steps].sort((x, y) => x - y)); expect(steps.at(-1), "the last step is only for whoever speaks Arabic").toBe(STEPS.length - (a === ARABIC.length - 1 ? 1 : 2)); if (a) expect(steps[0]).toBeGreaterThan(stepOf(knowing(a - 1), SCENES[0]!)); }
    for (let i = 1; i < STEPS.length; i++) { expect(STEPS[i]!.english).toBeLessThanOrEqual(STEPS[i - 1]!.english); expect(STEPS[i]!.sound).toBeLessThanOrEqual(STEPS[i - 1]!.sound); }
    expect(STEPS.at(-1)!.english).toBe(0); expect(stepOf(knowing(null), SCENES[0]!)).toBe(0);
  });
  it("every question has one right answer, and a line is asked about once", () => {
    const kinds = new Set<string>(); for (const a of [0, 1, 2, 3]) for (const s of SCENES) for (let n = 0; n < 4; n++) {
      const p = knowing(a), rng = seeded(n * 100 + a), step = STEPS[stepOf(p, s)]!, asks = askLines(p, s, rng); expect(asks.length, s.id).toBe(Math.min(s.lines.length, step.asks[0].length)); expect(new Set(asks.map(x => x.line)).size).toBe(asks.length);
      for (const q of asks) {
        kinds.add(q.kind); const [, ar, en] = s.lines[q.line]!; if (q.kind === "mean" || q.kind === "gap") { expect(new Set(q.options).size, s.id).toBe(q.options.length); expect(q.options.filter(o => o === q.answer)).toHaveLength(1); expect(q.options).toHaveLength(q.kind === "mean" ? 3 : 4); }
        if (q.kind === "mean") { expect(q.answer).toBe(en); for (const l of s.lines) if (l[2] !== en) expect(q.options).not.toContain(l[2]); } if (q.kind === "order") { const left = [...q.options]; for (const t of tilesOf(ar)) { expect(left).toContain(t); left.splice(left.indexOf(t), 1); } expect(left).toHaveLength(step.strays); for (const t of left) expect(tilesOf(ar).map(withoutMarks)).not.toContain(withoutMarks(t)); expect(ar).toContain(q.answer.split(" ")[0]); }
        if (q.kind === "type") for (const k of [step.keys, 0]) { const keys = keysFor(q.found!.core, k, rng); for (const l of lettersOf(q.found!.core)) expect(keys.some(x => sameLetter(x, l)), `${q.found!.core} ${l}`).toBe(true); if (k) expect(keys.length).toBeLessThanOrEqual(k); }
      }
    }
    expect([...kinds].sort()).toEqual(["gap", "mean", "order", "type"]); expect(KEYS).toHaveLength(32); expect(sameLetter("أَ", "ا") && sameLetter("ة", "ه") && !sameLetter("ب", "ت")).toBe(true);
  });
  it("words come back: from earlier scenes, the shaky ones first, and then at the gate", () => {
    const p = knowing(1); expect(againWords(p, scene("oasis-2"), [], seeded(1))).toEqual([]); p.story.push("start", "oasis-1"); const road = WORDS.find(w => w.en === "road")!, bridge = WORDS.find(w => w.en === "bridge")!;
    for (const w of [...WORDS, ...STORY_WORDS]) { p.words[w.ar] = 5; p.review[w.ar] = [160, 6]; } p.words[bridge.ar] = 0; answered(p, bridge, false); expect(againWords(p, scene("oasis-2"), [], seeded(1))[0]).toBe(bridge); expect(againWords(p, scene("oasis-2"), [bridge], seeded(1))).not.toContain(bridge); expect(dueWords(p)).toEqual([bridge]);
    const q = askWord(p, road, "write", seeded(3)); expect(q.options).toHaveLength(4); expect(q.options.filter(o => o === road)).toHaveLength(1);
    const fresh = knowing(0), quiet = quietWords(fresh, scene("oasis-1")); expect(quiet).toHaveLength(2); quiet.forEach(w => meet(fresh, w)); expect(quietWords(fresh, scene("oasis-1"))).not.toContain(quiet[0]);
  });
  it("a journey says some words again and again", () => { const p = knowing(1), n = new Map<string, number>(); for (const s of SCENES) { const asks = askLines(p, s, seeded(7)), again = againWords(p, s, asks.flatMap(a => (a.found ? [a.found.word] : [])), seeded(8)); for (const w of [...asks.flatMap(a => (a.found ? [a.found.word] : [])), ...again]) { n.set(w.ar, (n.get(w.ar) ?? 0) + 1); answered(p, w, true); } p.story.push(s.id); p.today++; } expect([...n.values()].filter(x => x >= 3).length).toBeGreaterThan(15); });
  it("the save keeps the level and the words of the story", () => {
    const p = knowing(2), w = STORY_WORDS[0]!; answered(p, w, true); const q = readProfile(JSON.parse(JSON.stringify(p))); expect(q.arabic).toBe(2); expect(q.review[w.ar]).toEqual(p.review[w.ar]); const old = JSON.parse(JSON.stringify(p)); delete old.arabic; expect(readProfile(old).arabic).toBeNull(); expect(readProfile({ arabic: 99 }).arabic).toBe(3); expect(readProfile({ arabic: "x" }).arabic).toBeNull();
  });
  it("who knows more is asked harder everywhere, also words of the story", () => { const w = WORDS[0]!; expect(questionFor(knowing(null), w, seeded(1)).ask).toBe("mean"); expect(questionFor(knowing(1), w, seeded(1)).ask).toBe("write"); for (const x of STORY_WORDS) { const q = questionFor(knowing(0), x, seeded(2)); expect(new Set(q.options.map(o => o.en)).size).toBe(4); expect(q.options).toContain(x); } });
  it("at the end only words that are known well lose their vowel marks, and all of them for who speaks Arabic", () => {
    const ar = "أَيْنَ الْمِفْتَاح؟", p = knowing(0), key = WORDS.find(w => w.en === "key")!; expect(fewerMarks(p, ar)).toBe(ar); p.words[key.ar] = 2; expect(fewerMarks(p, ar)).toBe(ar); p.words[key.ar] = 3; expect(fewerMarks(p, ar)).toBe("أَيْنَ المفتاح؟"); expect(fewerMarks(knowing(3), ar)).toBe("أين المفتاح؟");
  });
});
