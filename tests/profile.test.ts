import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { BALANCE } from "../src/content/balance";
import { POWERS, SLOTS } from "../src/content/items";
import WORDS from "../src/content/words.json";
import { gainXp, newHero, pointsFree, raiseSkill, sheetOf } from "../src/core/hero";
import { baseOf, makeItem, slotOf, statsOf } from "../src/core/items";
import { BAG_MAX, buyItem, heroOf, isOpen, newProfile, readProfile, takeItem, upgradeItem, wearItem } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { player } from "./helpers";

describe("equipment", () => {
  it("5000 random items are valid, fit the hero and are never empty", () => { const rng = seeded(1); for (let i = 0; i < 5000; i++) { const it = makeItem(1 + (i % 60), "archer", rng, { fortune: 50 }), b = baseOf(it); expect(!b.hero || b.hero === "archer").toBe(true); expect(Object.values(it.stats).every(v => v! > 0)).toBe(true); expect(!!it.power).toBe(it.rarity === 4); if (it.power) expect(POWERS[it.power].slots).toContain(slotOf(it)); } });
  it("higher levels and improvements are stronger", () => { const d = (l: number) => makeItem(l, "wanderer", seeded(3), { slot: "weapon" }).stats.damage!; expect(d(20)).toBeGreaterThan(d(5) * 2); const i = makeItem(9, "wanderer", seeded(3), { slot: "weapon" }), before = statsOf(i).damage!; i.up = 5; expect(statsOf(i).damage!).toBeGreaterThan(before * 1.3); });
  it("wearing swaps with the bag and counts", () => { const p = player(), a = makeItem(5, "wanderer", seeded(1), { slot: "armor" }), b = makeItem(6, "wanderer", seeded(2), { slot: "armor" }), base = sheetOf(heroOf(p)).health; p.bag.push(a, b); expect(wearItem(p, a)).toBe(true); expect(sheetOf(heroOf(p)).health).toBeGreaterThan(base); wearItem(p, b); expect(p.bag).toEqual([a]); });
  it("a full bag turns finds into scrap; nothing is lost silently", () => { const p = player(), rng = seeded(4); for (let i = 0; i < BAG_MAX; i++) expect(takeItem(p, makeItem(1, "wanderer", rng))).toBe("bag"); expect(takeItem(p, makeItem(1, "wanderer", rng))).toBe("scrap"); expect(p.scrap).toBeGreaterThan(0); expect(p.bag).toHaveLength(BAG_MAX); });
  it("nobody pays without getting something", () => { const p = player(), i = makeItem(3, "wanderer", seeded(1)); expect(buyItem(p, i)).toBe(false); expect(upgradeItem(p, i)).toBe(false); expect(p.gold).toBe(0); p.gold = p.scrap = 9999; expect(buyItem(p, i)).toBe(true); expect(upgradeItem(p, i)).toBe(true); expect(i.up).toBe(1); });
});
describe("growth and saves", () => {
  it("levels give points, skills have a level and a limit", () => { const h = newHero("wanderer"); expect(raiseSkill(h, "crescent")).toBe(false); gainXp(h, 5e4); expect(h.level).toBeGreaterThan(8); expect(pointsFree(h)).toBe(h.level - 1); for (let i = 0; i < 5; i++) expect(raiseSkill(h, "crescent")).toBe(true); expect(raiseSkill(h, "crescent")).toBe(false); gainXp(h, 1e12); expect(h.level).toBe(BALANCE.levelMax); });
  it("maps open one after the other, difficulties after the story", () => { const p = player(); expect(isOpen(p, 0)).toBe(true); expect(isOpen(p, 1)).toBe(false); p.cleared[STAGES[0]!.id] = 1; expect(isOpen(p, 1)).toBe(true); expect(isOpen(p, 0, 1)).toBe(false); for (const s of STAGES) p.cleared[s.id] = 1; expect(isOpen(p, 0, 1)).toBe(true); expect(isOpen(p, 1, 1)).toBe(false); });
  it("a save comes back the same", () => { const p = player("breaker"); p.gold = 77; p.bag = [makeItem(4, "breaker", seeded(1), { least: 4 })]; p.heroes.breaker.level = 9; p.heroes.breaker.ranks = { slam: 3 }; p.heroes.breaker.worn.weapon = makeItem(4, "breaker", seeded(2), { slot: "weapon" }); p.cleared["oasis-1"] = 1; p.words["بَاب"] = 2; expect(readProfile(JSON.parse(JSON.stringify(p)))).toEqual(p); });
  it("damaged saves never break the game", () => { for (const bad of [null, 5, "x", [], { bag: [1, null, {}], heroes: 3, gold: -4, hero: "nobody" }, { heroes: { archer: { level: 1e9, ranks: { fan: 99 }, worn: { weapon: { base: 99 } } } } }]) { const p = readProfile(bad); expect(p.bag).toEqual([]); expect(p.gold).toBe(0); expect(p.heroes.archer.level).toBeLessThanOrEqual(BALANCE.levelMax); sheetOf(p.heroes.archer); } expect(readProfile(null)).toEqual(newProfile()); });
  it("words have vowel marks, a translation and a picture", () => { expect(new Set(WORDS.map(w => w.ar)).size).toBe(WORDS.length); for (const w of WORDS) { expect(w.ar).toMatch(/[\u064B-\u0652]/); expect(w.en && w.tr && w.pic).toBeTruthy(); } expect(SLOTS).toHaveLength(6); });
});
