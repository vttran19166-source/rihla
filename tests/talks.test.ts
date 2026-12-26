import { describe, expect, it } from "vitest";
import ART from "../src/content/art.json";
import { STAGES } from "../src/content/acts";
import { SUPPLIES } from "../src/content/supplies";
import { PEOPLE, TALK, TALK_FROM, TALK_STEPS, TALKS, type Gift } from "../src/content/talks";
import { baseOf } from "../src/core/items";
import { BAG_MAX, heroOf, readProfile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { saidWhich } from "../src/core/said";
import { pronounce } from "../src/core/script";
import { buildFrom, endTalk, isThere, nextTalk, replied, talkStep, wantsTalk } from "../src/core/talks";
import { passMap } from "../src/core/village";
import { knows, met, wordOf } from "../src/core/words";
import { player } from "./helpers";

const of = (id: string) => TALKS.find(t => t.id === id)!, bare = (s: string) => s.replace(/[\p{M}،؟.!]/gu, "");
const gifts = (id: string) => of(id).turns.at(-1)!.replies.flatMap(r => (r.gift ? [r.gift] : []));
describe("conversations in the camp", () => {
  it("everyone has some, the first from the start, and each ends with something for the player", () => {
    expect(new Set(TALKS.map(t => t.id)).size).toBe(TALKS.length); for (const x of PEOPLE) { expect(x.art in ART).toBe(true); const own = TALKS.filter(t => t.who === x.id); expect(own.length, x.id).toBeGreaterThan(1); expect(own[0]!.from).toBe(0); }
    for (const t of TALKS) { expect(t.turns.length).toBeGreaterThan(1); t.turns.forEach((q, i) => { const last = i === t.turns.length - 1; expect(q.replies.length).toBeGreaterThan(1); expect(q.replies.some(r => r.fits), q.en).toBe(true); for (const r of q.replies) { expect(!!r.gift, `${t.id}: ${r.en}`).toBe(last && r.fits); if (r.word) expect(wordOf(r.word), r.word).toBeTruthy(); } }); expect(t.turns.some(q => q.replies.some(r => !r.fits)), t.id).toBe(true); }
  });
  it("the Arabic is easy: short lines with all vowel marks, and it can be pronounced", () => {
    for (const t of TALKS) for (const q of t.turns) for (const [ar, en] of [[q.ar, q.en], ...q.replies.flatMap(r => [[r.ar, r.en], r.back])] as [string, string][]) {
      expect(ar, en).toMatch(/^[\u0621-\u0652 ،؟.!:]+$/); expect(ar.split(" ").length, ar).toBeLessThanOrEqual(t.hard ? 14 : 8); expect(en).not.toMatch(/[\u0600-\u06ff]/); if (/لِل/.test(ar)) expect(pronounce(ar), ar).toMatch(/li-/); expect(pronounce(ar), ar).toMatch(/^[a-zāīūʾʿḥṣḍṭẓ ,.!?:-]+$/i);
      for (const w of ar.replace(/[،؟.!:]/g, "").split(" ")) expect(w.replace(/ال(?=.)|^لِل/, "").replace(/[اىآ]/g, "").replace(/(?<=[\u064b-\u0652])[وي](?![\u064b-\u0652])/g, "").replace(/[\u0621-\u064a][\u064b-\u0652]*$/, ""), w).not.toMatch(/[\u0621-\u064a](?![\u064b-\u0652])/);
    }
  });
  it("nobody gives a weapon", () => { for (const t of TALKS) for (const g of t.turns.flatMap(q => q.replies.flatMap(r => (r.gift ? [r.gift] : [])))) if ("item" in g) expect(g.item).not.toBe("weapon"); });
  it("an answer said aloud is understood, whole or only its own word, and never taken for another", () => {
    for (const t of TALKS) for (const q of t.turns) q.replies.forEach((r, i) => expect(saidWhich([bare(r.ar)], q.replies.map(x => x.ar)), `${t.id}: ${r.en}`).toBe(i));
    const want = of("smith-1").turns[1]!.replies.map(r => r.ar); expect(saidWhich(["سيف"], want)).toBe(0); expect(saidWhich(["اريد خوذه"], want)).toBe(1); expect(saidWhich(["أريد"], want)).toBe(-1); expect(saidWhich(["hello", ""], want)).toBe(-1); expect(saidWhich(["أرى 3 سيوف"], of("smith-3").turns[0]!.replies.map(r => r.ar))).toBe(0);
  });
  it("each person gives something once, and again after the next beaten map", () => {
    const p = player(), t = nextTalk(p, "cook"), g = gifts(t.id)[0]!; expect(wantsTalk(p, "cook")).toBe(true); expect(endTalk(p, t, g, seeded(1))).not.toBeNull(); const stock = { ...p.stock }; expect(wantsTalk(p, "cook")).toBe(false); expect(endTalk(p, t, g, seeded(1))).toBeNull(); expect(p.stock).toEqual(stock); expect(wantsTalk(p, "smith")).toBe(true); passMap(p); expect(wantsTalk(p, "cook")).toBe(true);
  });
  it("the smith repairs what was asked for, and gives scrap when it is whole", () => {
    const p = player(), t = of("smith-1"), fix: Gift = { fix: "weapon" }, w = heroOf(p).worn.weapon!; w.wear = 80; expect(endTalk(p, t, fix, seeded(1))).toMatchObject({ done: true }); expect(w.wear).toBeUndefined(); expect(p.scrap).toBe(0); passMap(p); expect(endTalk(p, t, fix, seeded(1))).toMatchObject({ n: TALK.scrap }); expect(p.scrap).toBe(TALK.scrap);
  });
  it("the trader gives the piece that was asked for, also when the bag is full", () => {
    for (const id of ["trader-1", "trader-2", "trader-3"]) for (const gift of gifts(id)) for (let seed = 0; seed < 40; seed++) { const p = player(), i = endTalk(p, of(id), gift, seeded(seed))!.item!; expect("item" in gift && baseOf(i).slot === gift.item).toBe(true); expect(i.rarity).toBeGreaterThan(0); expect(!!i.sealed).toBe(i.rarity >= 3); expect(p.bag).toHaveLength(1); }
    const p = player(), gift: Gift = { item: "helmet" }; for (let i = 0; i < 40; i++) { passMap(p); endTalk(p, of("trader-1"), gift, seeded(i)); } expect(p.bag).toHaveLength(40); expect(p.bag.length).toBeLessThan(BAG_MAX);
  });
  it("the others give herbs, experience, scrap and gold", () => {
    const p = player(); for (const s of STAGES) if (s.goal === "rescue") p.cleared[s.id] = 1; for (const { id } of SUPPLIES) expect(p.stock[id]).toBe(0); const was = { herbs: p.herbs, gold: p.gold };
    for (const who of ["farm", "school", "wood", "stable"] as const) { const t = nextTalk(p, who); expect(endTalk(p, t, gifts(t.id)[0]!, seeded(1))!.n, who).toBeGreaterThan(0); } expect(p.herbs).toBe(was.herbs + TALK.herbs); expect(p.gold).toBeGreaterThan(was.gold); expect(p.scrap).toBe(TALK.scrap); expect(heroOf(p).xp).toBeGreaterThan(0);
  });
  it("new conversations come with the maps, and the one held least comes next", () => {
    const p = player(); expect(isThere(p, "farm")).toBe(false); expect(wantsTalk(p, "farm")).toBe(false); expect(nextTalk(p, "smith").id).toBe("smith-1"); p.talks["smith-1"] = 2; expect(nextTalk(p, "smith").id).toBe("smith-1"); for (const s of STAGES.slice(0, 8)) p.cleared[s.id] = 1; expect(nextTalk(p, "smith").id).toBe("smith-2"); p.talks["smith-2"] = 1; expect(nextTalk(p, "smith").id).toBe("smith-3"); p.talks["smith-3"] = 2; expect(nextTalk(p, "smith").id).toBe("smith-hard-1");
  });
  it("they get harder with the maps and with the level, never easier, and every step has something to talk about", () => {
    const at = (arabic: number | null, maps: number) => { const p = player(); p.arabic = arabic; for (const s of STAGES.slice(0, maps)) p.cleared[s.id] = 1; return p; }, step = (a: number | null, n: number) => TALK_STEPS.indexOf(talkStep(at(a, n)));
    expect([null, 0, 1, 2, 3].map(a => step(a, 0))).toEqual([0, 0, 0, 1, 3]); expect([0, 6, 14, 28].map(n => step(null, n))).toEqual([0, 1, 2, 3]); for (const l of TALK_FROM) expect([...l].sort((a, b) => a - b)).toEqual(l);
    for (const x of PEOPLE) { expect(nextTalk(at(3, 0), x.id).hard, x.id).toBe(true); expect(nextTalk(at(0, 0), x.id).hard, x.id).toBeUndefined(); expect(TALKS.filter(t => t.who === x.id && t.hard), x.id).toHaveLength(2); }
    for (const t of TALKS) if (t.hard) { expect(t.turns, t.id).toHaveLength(3); expect(t.turns.filter(q => q.replies.length === 3), t.id).toHaveLength(3); }
  });
  it("an answer can be put together again from its words, with some too many", () => {
    for (const t of TALKS) for (const q of t.turns) for (const r of q.replies) { const { parts, tiles } = buildFrom(q, r, seeded(2)); expect(parts.join(" ")).toBe(r.ar.replace(/[،؟.!:]/g, "")); const left = [...tiles]; for (const w of parts) { expect(left).toContain(w); left.splice(left.indexOf(w), 1); } expect(left.length).toBeLessThanOrEqual(3); for (const w of left) expect(parts).not.toContain(w); }
  });
  it("an answer counts for its word only at the first go, without help, and when others did not fit", () => {
    const p = player(), q = of("smith-2").turns[0]!, water = q.replies[0]!, w = wordOf(water.word!)!; replied(p, q, water, false); expect(met(p, w)).toBe(true); expect(knows(p, w)).toBe(0); replied(p, q, water, true); expect(knows(p, w)).toBe(1); replied(p, q, q.replies[1]!, true); expect(met(p, wordOf(q.replies[1]!.word!)!)).toBe(false);
    const open = of("cook-1").turns[1]!; replied(p, open, open.replies[0]!, true); expect(knows(p, wordOf(open.replies[0]!.word!)!)).toBe(0);
  });
  it("the save keeps them, and older or broken saves are fine", () => {
    const p = player(); endTalk(p, of("cook-1"), { stock: "power" }, seeded(1)); const raw = JSON.parse(JSON.stringify(p)), back = readProfile(raw); expect(back.talks).toEqual({ "cook-1": 1 }); expect(back.village.spoke).toEqual(["cook"]);
    delete raw.talks; delete raw.village.spoke; expect(readProfile(raw)).toMatchObject({ talks: {}, village: { spoke: [] } }); expect(readProfile({ ...raw, talks: { "cook-1": "x", nobody: 4 }, village: { spoke: ["cook", "cook", 5, "nobody"] } })).toMatchObject({ talks: {}, village: { spoke: ["cook"] } });
  });
});
