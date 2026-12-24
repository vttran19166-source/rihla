import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { COUNT, LINES, MARKET, PHRASES } from "../src/content/market";
import { baseOf, priceOf } from "../src/core/items";
import { costOf, haggle, inEnglish, meaning, openMarket, understood, type Deal } from "../src/core/market";
import { buildMap, flood } from "../src/core/map";
import { buyItem } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { pronounce } from "../src/core/script";
import { ALL } from "../src/core/words";
import { Game } from "../src/core/game";
import { player } from "./helpers";

const deal = (least = 5): Deal => ({ ...openMarket(10, "wanderer", 10, seeded(1)).deals[0]!, least }), offer = (n: number) => ({ k: "offer", n }) as const;

describe("bargaining", () => {
  it("counts with numbers that the game teaches", () => { for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) expect(ALL.some(w => w.ar === COUNT[n]), COUNT[n]).toBe(true); });
  it("too expensive, please and walking away help once each", () => {
    const d = deal(); expect(haggle(d, { k: "dear" }).off).toBe(1); expect(haggle(d, { k: "dear" }).off).toBe(0); expect(haggle(d, { k: "please" }).off).toBe(1); const wait = haggle(d, { k: "bye" }); expect(wait.off).toBe(1); expect(wait.gone).toBeUndefined(); expect(d.ask).toBe(6); expect(haggle(d, { k: "bye" }).gone).toBe(true);
  });
  it("comes towards a number, never below his least, and never goes up again", () => {
    for (const least of MARKET.least) for (let o = 1; o <= 9; o++) { const d = deal(least); let was = d.ask; for (let i = 0; i < 12 && !d.agreed; i++) { haggle(d, offer(o)); expect(d.ask).toBeLessThanOrEqual(was); expect(d.ask).toBeGreaterThanOrEqual(least); was = d.ask; } expect(d.agreed).toBe(o >= least); }
  });
  it("takes no more than he asks for", () => { const d = deal(); haggle(d, { k: "dear" }); haggle(d, offer(10)); expect(d.agreed).toBe(true); expect(d.ask).toBe(8); });
  it("every line can be read aloud", () => { for (const f of Object.values(LINES)) { const [ar, en] = (f as (n: number, o: number) => [string, string])(7, 5); expect(pronounce(ar)).not.toMatch(/undefined|[\u0621-\u064a]/); expect(en.length).toBeGreaterThan(2); } });
  it("understands Arabic with and without vowel marks, in daily speech, in Latin letters and as digits", () => {
    for (const p of PHRASES) expect(meaning(p.ar)?.k, p.ar).toBe(p.id);
    for (let n = 1; n <= 10; n++) expect(meaning(COUNT[n]!)).toEqual(offer(n));
    for (const t of ["ghali", "Ghali!", "ghālin", "4ali", "غالي", "غالي جدا", "غالية", "هذا غالي", "كثير", "la, ghali"].filter(t => t !== "4ali")) expect(meaning(t)?.k, t).toBe("dear");
    for (const [t, n] of [["khamsa", 5], ["بخمسة", 5], ["خمسه أكياس", 5], ["٦", 6], ["6", 6], ["sab3a", 7], ["sabʿa", 7], ["tis3a", 9], ["سبعة", 7], ["تسعة", 9], ["غالي، خمسة", 5], ["arba3a", 4], ["thamāniya", 8]] as const) expect(meaning(t), t).toEqual(offer(n));
    for (const [t, k] of [["min fadlik", "please"], ["bikam", "price"], ["la shukran", "bye"], ["ma3a salama", "bye"], ["مع السلامة", "bye"], ["na3am", "yes"], ["السلام عليكم", "hello"], ["لا", "no"], ["شكرا", "thanks"]] as const) expect(meaning(t)?.k, t).toBe(k);
    expect(meaning("hello there")).toBeNull(); expect(meaning("")).toBeNull(); expect(meaning("500")).toBeNull(); expect(understood(["xx", "ستة"])).toEqual(offer(6)); expect(inEnglish("that is expensive")).toBe("dear"); expect(inEnglish("five")).toBe(5);
  });
});

describe("the merchant", () => {
  it("sells three good things of one rarity, dear at first and a little below the camp in the end", () => {
    for (let s = 1; s < 60; s++) { const m = openMarket(12, "archer", 12, seeded(s)); expect(m.deals).toHaveLength(3); expect(m.deals.every(d => d.item.rarity === m.deals[0]!.item.rarity && d.item.rarity >= 2 && !d.item.sealed)).toBe(true); expect(baseOf(m.deals[0]!.item).hero).toBe("archer"); const p = priceOf(m.deals[0]!.item); expect(m.sack * 9).toBeGreaterThan(p * 1.35); expect(m.sack * 5).toBeGreaterThan(p * 0.75); expect(m.sack * 5).toBeLessThan(p); }
  });
  it("takes exactly the agreed gold", () => { const p = player(), m = openMarket(5, "wanderer", 5, seeded(4)), d = m.deals[1]!; haggle(d, { k: "dear" }); p.gold = costOf(m, d) - 1; expect(buyItem(p, d.item, costOf(m, d))).toBe(false); p.gold += 6; expect(buyItem(p, d.item, costOf(m, d))).toBe(true); expect(p.gold).toBe(5); expect(p.bag).toContain(d.item); });
  it("stands on some maps from the fourth on, where one can reach him and no raider waits", () => {
    let found = 0, all = 0; for (const s of STAGES) for (let seed = 1; seed <= 6; seed++) { const m = buildMap(s, seed * 7), t = m.things.find(t => t.type === "merchant"); if (s.index < MARKET.from || s.goal === "waves") { expect(t).toBeUndefined(); continue; } all++; if (!t) continue; found++; const doors = new Set(m.things.flatMap(t => t.shuts ?? [])), d = flood({ ...m, tiles: m.tiles.map((x, i) => (doors.has(i) ? 2 : x)) }, m.start); expect(d[Math.floor(t.y) * m.width + Math.floor(t.x)]).toBeGreaterThan(0); expect(m.foes.every(f => Math.hypot(f.x - t.x, f.y - t.y) > 5)).toBe(true); expect(m.things.filter(o => o !== t && o.type !== "gatekeep" && o.type !== "sign").every(o => d[Math.floor(o.y) * m.width + Math.floor(o.x)]! >= 0 || o.shuts)).toBe(true); }
    expect(found / all).toBeGreaterThan(0.3); expect(found / all).toBeLessThan(0.6);
  }, 20_000);
  it("opens his goods when one talks to him", () => { for (let seed = 1; ; seed++) { const g = new Game(STAGES[4]!, player(), 0, seed), t = g.map.things.find(t => t.type === "merchant"); if (!t) continue; g.foes = []; g.hero.x = t.x; g.hero.y = t.y + 0.5; g.events.length = 0; g.use(); expect(g.events.some(e => e.k === "place" && e.type === "merchant")).toBe(true); break; } });
});
