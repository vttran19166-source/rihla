import { picture } from "../src/content/pictures";
import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { RARITIES } from "../src/content/items";
import { buildMap, SIGNS } from "../src/core/map";
import { makeItem, nameOf } from "../src/core/items";
import { mergeGroups } from "../src/core/merge";
import { mustLearn, newProfile, readProfile, scrapItem, unseal, wearItem } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { ALL, answered, chestOptions, clueOf, isPhrase, partsOf, PHRASE_FROM, PHRASES, knows, LESSON, LESSON_MAX, lessonOf, lettersOf, meet, metWords, questionFor, REVIEW, sealOf, sealWords, setLesson, STORY_WORDS, TAUGHT, typedRight, UPPER, UPPER_PHRASES, withoutMarks, WORDS } from "../src/core/words";
import { noInput } from "../src/core/game";
import { empty, player } from "./helpers";

describe("words", () => {
  it("every word is complete, once, with vowel marks", () => { expect(WORDS.length).toBeGreaterThan(150); expect(new Set(WORDS.map(w => w.ar)).size).toBe(WORDS.length); for (const w of WORDS) { expect(w.ar, w.en).toMatch(/^[\u0621-\u0652\u0670\u0671 ]+$/); expect(w.ar, w.en).toMatch(/[\u064b-\u0652]/); expect(w.tr && w.en && w.pic).toBeTruthy(); expect(lettersOf(w.ar).join(""), w.en).toBe(w.ar.replace(/ /g, "")); } });
  it("useful words are taught first, each word once, and words of one kind apart", () => {
    expect(TAUGHT.every(Boolean)).toBe(true); expect(TAUGHT).toHaveLength(WORDS.length + STORY_WORDS.length); expect(new Set(TAUGHT).size).toBe(TAUGHT.length);
    const first = TAUGHT.slice(0, 48).map(w => w.en); for (const en of ["water", "yes", "no", "I", "you", "where?", "I want", "big", "good", "here", "now"]) expect(first).toContain(en); for (const en of ["submarine", "paper clip", "umbrella", "duck"]) expect(first).not.toContain(en);
    const kinds = [["red", "blue", "green", "yellow", "black", "white", "brown", "purple", "orange colour"], ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "hundred"], ["right", "left", "above", "below", "here", "there", "near"], ["big", "small", "hot", "cold", "open", "closed"], ["yes", "no"], ["who?", "where?", "why?", "how many?"]];
    TAUGHT.forEach((w, i) => { for (const k of kinds) if (k.includes(w.en)) for (const o of TAUGHT.slice(i + 1, i + LESSON)) expect(k, `${w.en}, ${o.en}`).not.toContain(o.en); });
  });
  it("every drawn picture exists", () => { for (const w of WORDS) expect(picture(w.pic), w.en).not.toBe(""); });
  it("every map teaches new words until all have been met", () => { const p = newProfile(), seen = new Set<string>(); for (let i = 0; i < 30; i++) { const l = lessonOf(p); expect(l.filter(w => !isPhrase(w))).toHaveLength(LESSON); expect(l.filter(isPhrase)).toHaveLength(i * LESSON >= PHRASE_FROM ? 1 : 0); for (const w of l) { expect(seen.has(w.ar)).toBe(false); seen.add(w.ar); } setLesson(p, l, seeded(i)); p.lesson = []; } expect(metWords(p).filter(w => !isPhrase(w)).length).toBe(30 * LESSON); for (const w of [...WORDS, ...PHRASES]) meet(p, w); expect(lessonOf(p)).toHaveLength(LESSON); });
  it("the gate asks the new words and some weak old ones, and closes new maps until they are answered", () => {
    const p = newProfile(), first = lessonOf(p); setLesson(p, first, seeded(1)); expect(p.lesson).toHaveLength(LESSON); expect(mustLearn(p, 1)).toBe(true); p.cleared[STAGES[0]!.id] = 1; expect(mustLearn(p, 0)).toBe(false);
    answered(p, first[0]!, false); expect(p.lesson).toHaveLength(LESSON); for (const w of first) answered(p, w, true); expect(p.lesson).toHaveLength(0); expect(mustLearn(p, 1)).toBe(false); setLesson(p, lessonOf(p), seeded(2)); expect(p.lesson).toHaveLength(LESSON + REVIEW); for (let i = 0; i < 9; i++) setLesson(p, lessonOf(p), seeded(i)); expect(p.lesson).toHaveLength(LESSON_MAX);
  });
  it("questions get harder and always have one right answer", () => { const p = newProfile(), rng = seeded(4), kinds = new Set<string>(); for (const w of [...WORDS, ...PHRASES]) for (const n of [0, 1, 2, 5]) { p.words[w.ar] = n; const q = questionFor(p, w, rng, true); kinds.add(q.ask); if (n === 0) expect(q.ask).toBe("mean"); expect(q.options.filter(o => o.en === w.en)).toHaveLength(1); expect(new Set(q.options.map(o => o.pic)).size).toBe(4); if (q.ask === "spell") { const left = [...q.letters]; for (const l of partsOf(w)) { expect(left).toContain(l); left.splice(left.indexOf(l), 1); } expect(q.need).toBe(partsOf(w).length); } } expect([...kinds].sort()).toEqual(["dictate", "hear", "mean", "read", "spell", "type", "write"]); }, 30000);
  it("a mistake lowers a word but never below nothing", () => { const p = newProfile(), w = WORDS[0]!; answered(p, w, false); expect(knows(p, w)).toBe(0); answered(p, w, true); answered(p, w, true); answered(p, w, false); expect(knows(p, w)).toBe(1); });
  it("every map has eight signs that can be walked to, and each shows its word once", () => {
    for (const s of STAGES) for (const seed of [1, 2]) expect(buildMap(s, seed).things.filter(t => t.type === "sign").length, s.name).toBe(SIGNS);
    const g = empty(), t = g.map.things.find(t => t.type === "sign")!; g.hero.x = t.x; g.hero.y = t.y; expect(g.nearby()?.type).not.toBe("sign"); g.step(1 / 60, noInput()); g.step(1 / 60, noInput()); expect(g.events.filter(e => e.k === "sign")).toHaveLength(1);
  });
  it("the save keeps lessons and treasures, and old saves have none", () => { const p = newProfile(); meet(p, PHRASES[0]!); setLesson(p, [...lessonOf(p), PHRASES[0]!], seeded(1)); const i = makeItem(3, "archer", seeded(2), { exact: 4 }); i.sealed = true; p.bag.push(i); const q = readProfile(JSON.parse(JSON.stringify(p))); expect(q.lesson).toEqual(p.lesson); expect(q.bag[0]!.sealed).toBe(true); expect(q.words).toEqual(p.words); unseal(q, q.bag[0]!, 5); expect(readProfile(JSON.parse(JSON.stringify(q))).treasures).toEqual(q.treasures); const { lesson: _, treasures: __, ...old } = p; expect(readProfile(old)).toMatchObject({ lesson: [], treasures: [] }); });
});
describe("words for whoever speaks Arabic", () => {
  const speaker = () => { const p = newProfile(); p.arabic = 3; return p; };
  it("are new, with vowel marks, and Arabic says what each one is without naming it", () => {
    expect(UPPER).toHaveLength(64); expect(UPPER_PHRASES).toHaveLength(16); expect(new Set(ALL.map(w => withoutMarks(w.ar))).size).toBeGreaterThan(ALL.length - 4); const own = [...UPPER, ...UPPER_PHRASES], others = ALL.filter(w => !own.includes(w));
    for (const w of own) { expect(w.ar, w.en).toMatch(/^[\u0621-\u0652 ]+$/); expect(w.tr, w.ar).not.toMatch(/[\u0600-\u06ff]/); expect(own.filter(o => o.ar === w.ar || o.en === w.en), w.en).toHaveLength(1); expect(others.some(o => withoutMarks(o.ar) === withoutMarks(w.ar) || o.en === w.en), w.en).toBe(false); }
    for (const w of UPPER) { expect(clueOf(w), w.en).toMatch(/^[\u0621-\u0652 :؟،]+$/); expect(withoutMarks(clueOf(w)).split(/[ :؟،]+/).map(t => t.replace(/^ال/, "")), w.en).not.toContain(withoutMarks(w.ar)); } expect(new Set(UPPER.map(clueOf)).size).toBe(64);
  });
  it("come first for them, one of each kind, and nobody else gets them before the others", () => {
    const p = speaker(), first = lessonOf(p, LESSON, seeded(1)); expect(first).toHaveLength(LESSON); for (const w of first) expect(UPPER).toContain(w); const at = first.map(w => UPPER.indexOf(w)); expect(new Set(at.map(i => Math.floor(i / 16))).size).toBe(4); expect(lessonOf(newProfile(), LESSON, seeded(1)).some(w => UPPER.includes(w))).toBe(false);
  });
  it("are never asked with a picture or the first letters, and have one right answer", () => {
    const p = speaker(), rng = seeded(4), kinds = new Set<string>();
    for (const w of [...UPPER, ...UPPER_PHRASES, ...WORDS.slice(0, 60)]) for (const n of [0, 1, 3, 5]) { p.words[w.ar] = n; const q = questionFor(p, w, rng, true); kinds.add(q.ask); expect(q.ask).not.toBe("mean"); expect(q.options.filter(o => o === w), w.en).toHaveLength(1); expect(new Set(q.options.map(o => o.en)).size).toBe(q.options.length); if (UPPER.includes(w)) expect(q.ask).not.toBe("write"); if (q.ask === "clue") for (const o of q.options) expect(UPPER).toContain(o); }
    expect([...kinds].sort()).toEqual(["clue", "dictate", "hear", "read", "spell", "type", "write"]);
  });
  it("a typed word may have another hamza, and nothing else", () => { const w = WORDS.find(x => x.en === "door")!; expect(typedRight(w, ["ب", "ا", "ب"])).toBe(true); expect(typedRight(w, ["ب", "أ", "ب"])).toBe(true); expect(typedRight(w, ["ب", "ا"])).toBe(false); expect(typedRight(w, ["ب", "ا", "ت"])).toBe(false); for (const x of UPPER) expect(typedRight(x, [...withoutMarks(x.ar)]), x.en).toBe(true); });
  it("a chest has three wrong answers that differ", () => { const rng = seeded(3); for (const p of [newProfile(), speaker()]) for (const w of [...WORDS.slice(0, 40), ...UPPER, ...UPPER_PHRASES]) { const o = chestOptions(p, w, rng); expect(o, w.en).toHaveLength(3); expect(new Set([w, ...o].map(x => x.en)).size, w.en).toBe(4); } });
});
describe("great finds", () => {
  it("are rare: about 1 in 200 epic, 1 in 1250 legendary", () => { const rng = seeded(8), n = [0, 0, 0, 0, 0], all = 60_000; for (let i = 0; i < all; i++) n[makeItem(5, "archer", rng).rarity]!++; expect(n[4]! / all).toBeLessThan(0.0015); expect(n[4]).toBeGreaterThan(10); expect(n[3]! / all).toBeLessThan(0.008); expect(n[2]! / all).toBeLessThan(0.06); });
  it("are clearly stronger than anything below", () => { for (let r = 1; r < 5; r++) expect(RARITIES[r]!.strength).toBeGreaterThan(RARITIES[r - 1]!.strength); expect(RARITIES[4]!.strength / RARITIES[2]!.strength).toBeGreaterThan(1.3); });
  it("come sealed: they cannot be worn or merged until the words are answered", () => {
    const g = empty(), p = player(); g.dropItem(g.hero.x, g.hero.y, { least: 3 }); expect(g.drops[0]!.item!.sealed).toBe(true); g.dropItem(g.hero.x, g.hero.y, { exact: 2 }); expect(g.drops[1]!.item!.sealed).toBeUndefined();
    const i = { ...makeItem(2, "wanderer", seeded(1), { exact: 4, slot: "boots" }), sealed: true }; p.bag = [i]; expect(nameOf(i)).toBe("Sealed legendary boots"); expect(wearItem(p, i)).toBe(false); expect(mergeGroups(p)).toHaveLength(0); expect(unseal(p, i, 1)).toBe(true); expect(unseal(p, i, 1)).toBe(false); expect(p.treasures).toHaveLength(1); expect(wearItem(p, i)).toBe(true); expect(scrapItem(p, i)).toBe(false);
  });
  it("ask as many different words as they need, also of someone who knows none", () => { for (const known of [0, 1, 20]) { const p = newProfile(); for (const w of WORDS.slice(0, known)) meet(p, w); for (const r of [3, 4]) expect(new Set(sealWords(p, sealOf(r), seeded(known)).map(w => w.ar)).size).toBe(sealOf(r)); } });
});
