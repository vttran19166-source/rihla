import { describe, expect, it } from "vitest";
import { DAY_MS } from "../src/core/plays";
import { boardKind, boardsNow, ENDLESS, KNOWN, readDeed, Records, SHOWN, type Deed } from "../src/net/board";

const DAY = 20811, noon = (DAY + 0.5) * DAY_MS, deed = (n: number, level = 9): Deed => ({ hero: "archer", level, n });
describe("lists of records", () => {
  it("knows the lists of today and yesterday, and no others", () => {
    expect(boardKind(`day-${DAY}`, noon)).toMatchObject({ best: "low", open: true }); expect(boardKind(`day-${DAY - 1}`, noon)).toMatchObject({ open: false }); expect(boardKind(`day-${DAY - 1}`, DAY * DAY_MS + 3_600_000)).toMatchObject({ open: true });
    for (const id of [`day-${DAY + 1}`, `day-${DAY - 2}`, "day-", "day-20811x", "other", ""]) expect(boardKind(id, noon)).toBeNull(); expect(boardsNow(noon).every(id => boardKind(id, noon))).toBe(true);
  });
  it("keeps the deepest floors for ever", () => { const k = boardKind(ENDLESS, noon)!; expect(k).toMatchObject({ best: "high", open: true, until: 0 }); expect(readDeed(JSON.stringify(deed(17)), k)?.n).toBe(17); for (const n of [0, -1, 2.5, 999]) expect(readDeed(JSON.stringify(deed(n)), k)).toBeNull(); expect(boardsNow(noon)).toContain(ENDLESS); });
  it("refuses what cannot be true", () => {
    const k = boardKind(`day-${DAY}`, noon)!; expect(readDeed(JSON.stringify(deed(200_000)), k)).toEqual(deed(200_000)); expect(readDeed(JSON.stringify(deed(200_000, 9999)), k)?.level).toBe(50);
    for (const bad of ["", "null", "[]", "{}", JSON.stringify(deed(1000)), JSON.stringify(deed(1e9)), JSON.stringify({ ...deed(200_000.5) }), JSON.stringify({ ...deed(200_000), hero: "nobody" })]) expect(readDeed(bad, k)).toBeNull();
  });
  it("keeps only the best of each player, and says the own place", () => {
    const r = new Records(); expect(r.hear("a", "A", deed(300), "low", 1)).toBe(true); expect(r.hear("a", "A", deed(400), "low", 2)).toBe(false); expect(r.hear("b", "B", deed(200), "low", 3)).toBe(true); expect(r.hear("c", "C", deed(200), "low", 4)).toBe(true); expect(r.hear("a", "A", deed(250), "low", 5)).toBe(true);
    const x = r.show("a", "low", 6); expect(x.top.map(l => `${l.place}${l.name}${l.n}`)).toEqual(["1B200", "2C200", "3A250"]); expect(x).toMatchObject({ of: 3, me: { place: 3, n: 250 }, now: 6 }); expect(r.show("z", "low", 6).me).toBeNull(); expect(JSON.stringify(x)).not.toContain('"at"');
    expect(r.forget("b")).toBe(true); expect(r.forget("b")).toBe(false); expect(r.show("a", "low", 6).me?.place).toBe(2);
  });
  it("can also keep the highest", () => { const r = new Records(); r.hear("a", "A", deed(3), "high", 1); expect(r.hear("a", "A", deed(2), "high", 2)).toBe(false); expect(r.hear("a", "A", deed(8), "high", 2)).toBe(true); r.hear("b", "B", deed(5), "high", 3); expect(r.show("b", "high", 4).top.map(l => l.n)).toEqual([8, 5]); });
  it("stays small", () => { const r = new Records(); for (let i = 0; i < KNOWN + 50; i++) r.hear(`p${i}`, `P${i}`, deed(100_000 - i), "low", i); expect(Object.keys(r.kept)).toHaveLength(KNOWN); expect(r.kept.p0).toBeUndefined(); const x = r.show("p60", "low", 1); expect(x.top).toHaveLength(SHOWN); expect(x.me?.place).toBe(KNOWN - 10); });
});
