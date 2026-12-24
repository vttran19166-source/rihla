import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { newProfile, readProfile } from "../src/core/profile";
import { ASIDE, KNOWN, LIVE, Lobby, readWord, SHOWN, type Word } from "../src/net/online";

const here = (stage: number | null = null, level = 3): Word => ({ say: "here", me: { hero: "archer", level, stage, party: false } });
const names = (l: Lobby, id: string, now: number) => l.others(id, now).list.map(p => p.name);

describe("who is online", () => {
  it("shows the others, not oneself", () => {
    const l = new Lobby(); l.hear("ali", "Ali", here(), 0); l.hear("yusuf", "Yusuf", here(2, 9), 0);
    expect(names(l, "ali", 1)).toEqual(["Yusuf"]); expect(l.others("yusuf", 1)).toEqual({ n: 1, list: [{ name: "Ali", hero: "archer", level: 3, stage: null, party: false }] }); expect(l.others("sara", 1).n).toBe(2);
  });
  it("a player who is silent or says bye is gone", () => {
    const l = new Lobby(); l.hear("ali", "Ali", here(), 0); l.hear("sara", "Sara", here(), 0); l.hear("sara", "Sara", { say: "bye" }, 5);
    expect(names(l, "x", 10)).toEqual(["Ali"]); expect(names(l, "x", LIVE - 1)).toEqual(["Ali"]); expect(names(l, "x", LIVE)).toEqual([]);
  });
  it("who hides is not on the list, but sees the others", () => { const l = new Lobby(); l.hear("ali", "Ali", here(), 0); l.hear("sara", "Sara", here(), 0); expect(l.hear("ali", "Ali", { say: "hidden" }, 1)).toBe(true); expect(names(l, "sara", 2)).toEqual([]); expect(names(l, "ali", 2)).toEqual(["Sara"]); });
  it("writes only when something changed or the last word is old", () => {
    const l = new Lobby(); expect(l.hear("ali", "Ali", here(), 0)).toBe(true); expect(l.hear("ali", "Ali", here(), 15_000)).toBe(false); expect(l.hear("ali", "Ali", here(1), 16_000)).toBe(true); expect(l.hear("ali", "Ali", here(1), 76_000)).toBe(true); expect(l.hear("sara", "Sara", { say: "hidden" }, 0)).toBe(false);
    expect(names(new Lobby(structuredClone(l.kept)), "x", 80_000)).toEqual(["Ali"]);
  });
  it("stays small with very many players", () => { const l = new Lobby(); for (let i = 0; i < KNOWN + 20; i++) l.hear(`p${i}`, `P${i}`, here(), i); expect(Object.keys(l.kept)).toHaveLength(KNOWN); const o = l.others("x", KNOWN); expect(o.n).toBe(KNOWN); expect(o.list).toHaveLength(SHOWN); });
  it("trusts nothing that comes in", () => {
    const say = (me: object) => readWord(JSON.stringify({ say: "here", me: { hero: "archer", level: 3, stage: null, party: false, ...me } }));
    expect(say({})).toEqual(here()); expect(say({ stage: STAGES.length - 1 })).toBeTruthy(); expect(say({ name: "Someone else", extra: 1 })).toEqual(here()); expect(say({ stage: ASIDE })).toBeTruthy();
    for (const bad of [{ hero: "<b>" }, { level: "9" }, { level: 1.5 }, { stage: STAGES.length }, { stage: -2 }, { stage: "0" }]) expect(say(bad)).toBeNull();
    expect((say({ level: 1e9 }) as { me: { level: number } }).me.level).toBeLessThan(1000); for (const t of ["", "null", "5", "[]", '{"say":"here"}', '{"say":"here","me":null}', '{"say":"x"}']) expect(readWord(t)).toBeNull();
  });
  it("old journeys are visible until the player hides", () => { expect(readProfile({ ...newProfile(), seen: undefined }).seen).toBe(true); expect(readProfile({ ...newProfile(), seen: false }).seen).toBe(false); });
});
