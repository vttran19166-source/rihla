import { describe, expect, it } from "vitest";
import { Notices, readTime, type Notice } from "../src/core/notices";

const setup = () => { const log: string[] = [], n = new Notices(), make = (name: string, more: Partial<Notice> = {}): Notice => ({ rank: 1, time: 2, keep: 8, show: () => log.push(`+${name}`), hide: () => log.push(`-${name}`), ...more }); return { log, n, make }; };

describe("messages in the middle of the world", () => {
  it("come one at a time, and one that started is finished", () => {
    const { log, n, make } = setup(); n.add(make("level")); n.add(make("danger", { rank: 3 })); expect(log).toEqual(["+level"]);
    n.step(1.9); expect(log).toEqual(["+level"]); n.step(0.2); expect(log).toEqual(["+level", "-level", "+danger"]);
  });
  it("the most important goes first, equal ones in the order they came", () => {
    const { log, n, make } = setup(); for (const [name, rank] of [["a", 1], ["b", 1], ["c", 1], ["big", 2]] as const) n.add(make(name, { rank })); for (let i = 0; i < 9; i++) n.step(1);
    expect(log.filter(x => x[0] === "+")).toEqual(["+a", "+big", "+b", "+c"]);
  });
  it("one that waited too long, or is no longer true, is left out", () => {
    const { log, n, make } = setup(); let low = true; n.add(make("a")); n.add(make("old", { keep: 1 })); n.add(make("danger", { rank: 3, still: () => low })); low = false; n.step(2.1); expect(log).toEqual(["+a", "-a"]); expect(n.now).toBeNull();
  });
  it("nothing is left after a new map", () => { const { log, n, make } = setup(); n.add(make("a")); n.add(make("b")); n.clear(); n.step(5); expect(log).toEqual(["+a", "-a"]); });
  it("longer texts stay longer, within bounds", () => { expect(readTime(4, 2, 6)).toBe(2); expect(readTime(60, 2, 6)).toBeCloseTo(4.4); expect(readTime(500, 2, 6)).toBe(6); });
});
