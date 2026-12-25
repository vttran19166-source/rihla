import { describe, expect, it } from "vitest";
import { type Box, CROWD, placeFor } from "../src/render/lanes";

const at = (x: number, y: number, w = 60, h = 24): Box => ({ x, y, w, h });
const meet = (a: Box, b: Box) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;

describe("texts in the fight with a leader", () => {
  it("stay where they want to be when nothing is in the way", () => { expect(placeFor(at(10, 50), [], -100)).toEqual(at(10, 50)); expect(placeFor(at(10, 50), [at(10, 200)], -100)).toEqual(at(10, 50)); });
  it("never cover each other, however many there are", () => {
    const all: Box[] = []; for (let i = 0; i < 25; i++) { const b = placeFor(at((i * 7) % 20, (i * 5) % 16, 40 + (i % 4) * 30), all, 0)!; expect(all.some(o => meet(o, b))).toBe(false); all.push(b); }
  });
  it("stay below the name of the leader and his question", () => {
    expect(placeFor(at(0, 0), [], 100)!.y).toBe(112); const all = [at(0, 112)], b = placeFor(at(0, 90), all, 100)!; expect(b.y - b.h / 2).toBeGreaterThanOrEqual(100); expect(meet(b, all[0]!)).toBe(false);
  });
  it("leave out small ones when there is enough to read, but never the others", () => {
    const full = Array.from({ length: CROWD }, (_, i) => at(i * 500, 0)); expect(placeFor(at(0, 900), full, -100, true)).toBeNull(); expect(placeFor(at(0, 0), full, -100)).not.toBeNull(); expect(placeFor(at(0, 0), [at(0, 0)], -100, true)).not.toBeNull();
  });
});
