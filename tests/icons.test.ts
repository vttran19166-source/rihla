import { describe, expect, it } from "vitest";
import { HEROES, TALENTS } from "../src/content/heroes";
import { SUPPLIES } from "../src/content/supplies";
import { GADGETS } from "../src/content/gadgets";
import { ARROWS } from "../src/content/arrows";
import { emblem, PICTURES, SUPPLY_ART } from "../src/ui/icons";

describe("coloured icons", () => {
  it("has a picture of its own for every ability, talent, supply, gadget, arrow and menu button", () => {
    const ids = [...HEROES.flatMap(h => h.skills.map(s => s.id)), ...TALENTS.map(t => t.id), "dodge", ...SUPPLIES.map(x => SUPPLY_ART[x.id]), ...GADGETS.map(g => g.id), "arrowplain", ...ARROWS.map(a => `arrow${a.id}`), "bag", "skills", "units", "party"];
    expect(ids.length).toBe(58); expect(new Set(ids).size).toBe(58);
    for (const id of ids) expect(PICTURES[id], id).toBeDefined();
    expect(new Set(ids.map(emblem)).size).toBe(58);
  });
});
