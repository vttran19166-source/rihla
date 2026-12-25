import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { BUILD_LEVELS, BUILDINGS, GOODS, GOODS_MAX, OASIS, OASIS_FULL, OASIS_LIST, type BuildId } from "../src/content/oasis";
import { picture } from "../src/content/pictures";
import { Game, noInput } from "../src/core/game";
import { buildCamp, buildMap, flood } from "../src/core/map";
import { anyToRaise, BUILD_AT, builtLevel, canRaise, canSwap, mapsFor, oasisDone, oasisGives, oasisProps, oasisSize, poolStage, raise, raiseCost, swap, swapRate, wordPay, wordsFor } from "../src/core/oasis";
import { heroOf, newProfile, readProfile, type Profile } from "../src/core/profile";
import { ALL, TAUGHT, wordOf } from "../src/core/words";
import { empty, opened, player } from "./helpers";

const rich = (maps = 30, built: Partial<Record<BuildId, number>> = {}): Profile => { const p = player(); for (const s of STAGES.slice(0, maps)) p.cleared[s.id] = 1; p.goods = { wood: 5000, seeds: 5000, water: 5000 }; p.oasis.built = { ...built }; return p; };
const again = (p: Profile) => readProfile(JSON.parse(JSON.stringify(p)));

describe("the words of the oasis", () => {
  it("each building teaches three words with each level, and none is taught twice", () => {
    const all = BUILDINGS.flatMap(b => b.words.flat()); expect(all).toHaveLength(OASIS_FULL * 3); expect(new Set(all).size).toBe(all.length);
    for (const b of BUILDINGS) for (let n = 1; n <= BUILD_LEVELS; n++) { const words = wordsFor(b.id, n); expect(words, b.id).toHaveLength(3); expect(words.every(Boolean), `${b.id} ${n}`).toBe(true); }
  });
  it("its own words are complete, new, and not taught by the gate", () => {
    for (const [ar, en, pic] of OASIS_LIST) {
      const w = wordOf(ar)!; expect(w, en).toBeTruthy(); expect(w.tr, en).toBeTruthy(); expect(ar, en).toMatch(/^[\u0621-\u0652\u0670\u0671 ]+$/); expect(ar, en).toMatch(/[\u064b-\u0652]/);
      if (pic.startsWith("#")) expect(picture(pic), en).toContain("<svg"); expect(BUILDINGS.some(b => b.words.flat().includes(ar)), en).toBe(true); expect(TAUGHT.some(t => t.ar === ar), en).toBe(false);
      expect(ALL.filter(o => o.ar === ar), en).toHaveLength(1); expect(ALL.filter(o => o.en === en), en).toHaveLength(1); expect(ALL.filter(o => o.pic === pic), en).toHaveLength(1);
    }
  });
});

describe("building the oasis", () => {
  it("costs wood, seeds and water, and never more than there is", () => {
    const p = rich(1); expect(raise(p, "spring")).toBe(true); expect(p.goods.wood).toBe(5000 - BUILDINGS[0]!.cost[0].wood); expect(builtLevel(p, "spring")).toBe(1);
    const poor = rich(30); poor.goods = { ...raiseCost(poor, "orchard")! }; poor.goods.seeds--; expect(raise(poor, "orchard")).toBe(false); expect(poor.goods.wood).toBeGreaterThan(0); poor.goods.seeds++; expect(raise(poor, "orchard")).toBe(true); expect(poor.goods).toEqual({ wood: 0, seeds: 0, water: 0 });
  });
  it("opens with the maps that were beaten, the first building after the first map", () => {
    expect(anyToRaise(rich(0))).toBe(false); expect(BUILDINGS.filter(b => canRaise(rich(1), b.id)).map(b => b.id)).toEqual(["spring"]); expect(BUILDINGS.every(b => canRaise(rich(10), b.id))).toBe(true);
    for (const b of BUILDINGS) { const last = mapsFor(b.id, BUILD_LEVELS), p = rich(last - 1); while (raise(p, b.id)); expect(builtLevel(p, b.id)).toBe(BUILD_LEVELS - 1); expect(last).toBeLessThan(STAGES.length); }
  });
  it("is finished after eighteen levels and stays finished", () => {
    const p = rich(); for (const b of BUILDINGS) while (raise(p, b.id)); expect(oasisSize(p)).toBe(OASIS_FULL); expect(oasisDone(p)).toBe(true); expect(anyToRaise(p)).toBe(false); expect(raise(p, "shop")).toBe(false); expect(poolStage(OASIS_FULL)).toBe(5);
  });
  it("gets greener with every level and every place can be reached", () => {
    const p = rich(), green = () => oasisProps(p).filter(o => ["tree", "flowers", "bush", "reeds"].includes(o.type)).length; let last = green(); expect(last).toBe(0);
    for (const b of BUILDINGS) while (raise(p, b.id)) { expect(green()).toBeGreaterThanOrEqual(last); last = green(); } expect(last).toBeGreaterThan(40);
    const m = buildCamp(), way = flood(m, m.start); for (const b of BUILDINGS) { const t = m.things.find(t => t.type === b.id)!; expect(t, b.id).toBeTruthy(); expect(way[Math.floor(t.y) * m.width + Math.floor(t.x)], b.id).toBeGreaterThan(0); expect(Math.hypot(t.x - BUILD_AT[b.id].front.x, t.y - BUILD_AT[b.id].front.y)).toBeLessThan(1); }
  });
});

describe("what the oasis gives", () => {
  it("nothing while nothing stands", () => { const p = rich(3); p.today = 5; expect(oasisGives(p)).toEqual({ water: 0, dates: 0, gold: 0, xp: 0 }); expect(wordPay(p)).toBe(3); expect(swapRate(p)).toBe(0); });
  it("water and gold after every map, dates after some, bread once a day", () => {
    const p = rich(30, { spring: 2, guests: 1, orchard: 1, bakery: 1 }), h = heroOf(p); h.level = 10; p.today = 5; p.stock.power = 0; const gold = p.gold, xp = h.xp, got = [0, 1, 2, 3].map(() => oasisGives(p));
    expect(got.map(g => g.water)).toEqual([2, 2, 2, 2]); expect(p.gold).toBe(gold + 4 * 10 * OASIS.gold[0]); expect(got.map(g => g.dates)).toEqual([0, 0, 1, 0]); expect(p.stock.power).toBe(1);
    expect(got[0]!.xp).toBeGreaterThan(0); expect(got.slice(1).every(g => !g.xp)).toBe(true); expect(h.xp).toBe(xp + got[0]!.xp); p.today = 6; expect(oasisGives(p).xp).toBeGreaterThan(0);
  });
  it("the library pays more for a word, the shop swaps", () => {
    const p = rich(30, { library: 3, shop: 1 }); expect(wordPay(p)).toBe(6); p.goods = { wood: 4, seeds: 0, water: GOODS_MAX }; expect(swap(p, "wood", "seeds")).toBe(true); expect(p.goods).toEqual({ wood: 1, seeds: 1, water: GOODS_MAX });
    expect(canSwap(p, "wood", "seeds")).toBe(false); expect(canSwap(p, "water", "water")).toBe(false); p.goods.wood = 9; expect(canSwap(p, "wood", "water")).toBe(false);
  });
});

describe("saves with an oasis", () => {
  it("keep everything, and older ones begin with a dry one", () => {
    const p = rich(20, { spring: 2, shop: 1 }); p.oasis.dates = 2; p.oasis.bread = 20000; const now = again(p); expect(now.oasis).toEqual(p.oasis); expect(now.goods).toEqual(p.goods);
    const old = JSON.parse(JSON.stringify(p)); delete old.oasis; delete old.goods; const read = readProfile(old); expect(read.oasis).toEqual(newProfile().oasis); expect(read.goods).toEqual({ wood: 0, seeds: 0, water: 0 }); expect(read.cleared).toEqual(p.cleared);
  });
  it("refuse nonsense", () => {
    const raw = JSON.parse(JSON.stringify(rich(5))); raw.oasis = { built: { spring: 99, shop: -1, castle: 3, bakery: "2", guests: 1.9 }, dates: null, bread: "x" }; raw.goods = { wood: 1e12, seeds: -4, water: "lots", gold: 5 };
    const p = readProfile(raw); expect(p.oasis).toEqual({ built: { spring: 3, guests: 1 }, dates: 0, bread: 0 }); expect(p.goods).toEqual({ wood: GOODS_MAX, seeds: 0, water: 0 }); raw.oasis = "gone"; raw.goods = null; expect(oasisSize(readProfile(raw))).toBe(0);
  });
});

describe("wood, seeds and water on the maps", () => {
  it("every map has piles of wood that can be reached", () => {
    for (const s of STAGES) for (const seed of [1, 7]) { const m = opened(buildMap(s, seed)), piles = m.things.filter(t => t.type === "pile"), way = flood(m, m.start); expect(piles.length, s.name).toBeGreaterThanOrEqual(OASIS.pilesLeast); for (const t of piles) expect(way[Math.floor(t.y) * m.width + Math.floor(t.x)], s.name).toBeGreaterThanOrEqual(0); }
  });
  it("walking into a pile gives its wood, once", () => {
    const p = player(), g = empty(0, "wanderer", p), pile = g.map.things.find(t => t.type === "pile")!; g.hero.x = pile.x; g.hero.y = pile.y; let n = 0;
    for (let i = 0; i < 120; i++) { g.step(1 / 30, noInput()); for (const e of g.events) if (e.k === "good") n += e.n; g.events.length = 0; } expect(pile.used).toBe(true); expect(p.goods.wood).toBe(OASIS.pile[0]); expect(n).toBe(OASIS.pile[0]);
  });
  it("a well gives water", () => {
    const s = STAGES.find(s => new Game(s, player(), 0, 3).map.things.some(t => t.type === "well"))!, p = player(), g = empty(s.index, "wanderer", p), well = g.map.things.find(t => t.type === "well")!; g.hero.x = well.x; g.hero.y = well.y; g.use();
    for (let i = 0; i < 120; i++) g.step(1 / 30, noInput()); expect(p.goods.water).toBeGreaterThanOrEqual(OASIS.well[s.act]!);
  });
  it("later regions give more", () => { for (const list of [OASIS.pile, OASIS.well]) list.forEach((n, i) => expect(n).toBeGreaterThanOrEqual(list[i - 1] ?? 1)); expect(GOODS).toHaveLength(3); });
});
