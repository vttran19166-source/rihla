import { describe, expect, it } from "vitest";
import { ACTS, STAGES, themeOf, type WildKind } from "../src/content/acts";
import { WILD } from "../src/render/scenery";

const KINDS: WildKind[] = ["tree", "rock", "bush", "stump", "pillar", "lamp", "flowers"];
describe("scenery", () => {
  it("every name in the regions and maps is a drawing", () => { for (const s of [null, ...STAGES]) for (const k of KINDS) { const list = themeOf(s).wild[k]; expect(list.length, `${s?.id} ${k}`).toBeGreaterThan(0); for (const id of list) expect(WILD as string[], `${s?.id} ${k}`).toContain(id); } });
  it("no drawing stands in two regions, and none is left over", () => {
    const home = new Map<string, number>(); for (const s of STAGES) for (const k of KINDS) for (const id of themeOf(s).wild[k]) { expect(home.get(id) ?? s.act, id).toBe(s.act); home.set(id, s.act); }
    expect([...home.keys()].sort()).toEqual([...WILD].sort());
  });
  it("each region has three trees, rocks, bushes and pillars of its own", () => { for (const a of ACTS) for (const k of ["tree", "rock", "bush", "pillar"] as const) expect(new Set(a.theme.wild[k]).size, `${a.id} ${k}`).toBe(3); });
  // the treasure keeper says "next to the tree": the first one must not be a cactus, and the first rock no cut stone
  it("the first tree and rock are plain to see as such", () => { for (const s of STAGES) { const w = themeOf(s).wild; expect(["saguaro", "saguaroBloom", "pricklyPear", "topiary"]).not.toContain(w.tree[0]); expect(["cutStone", "fallenWall", "rubble"]).not.toContain(w.rock[0]); } });
});
