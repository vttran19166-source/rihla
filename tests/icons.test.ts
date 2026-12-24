import { describe, expect, it } from "vitest";
import { HEROES, TALENTS } from "../src/content/heroes";
import { emblem, PICTURES, tint } from "../src/ui/icons";

describe("coloured icons", () => {
  it("has a picture of its own for every ability, talent and menu button", () => {
    const ids = [...HEROES.flatMap(h => h.skills.map(s => s.id)), ...TALENTS.map(t => t.id), "bag", "skills", "units", "party"];
    expect(ids.length).toBe(30); expect(new Set(ids).size).toBe(30);
    for (const id of ids) expect(PICTURES[id], id).toBeDefined();
    expect(new Set(ids.map(emblem)).size).toBe(30);
  });
  it("gives the round buttons a colour, but not the menu buttons", () => { expect(tint("crescent")).toContain("background:#"); expect(tint("bag")).toBe(""); });
});
