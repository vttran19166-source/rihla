import { describe, expect, it } from "vitest";
import { HEROES, TALENTS } from "../src/content/heroes";
import { SUPPLIES } from "../src/content/supplies";
import { GADGETS } from "../src/content/gadgets";
import { ARROWS } from "../src/content/arrows";
import { BOONS } from "../src/content/deep";
import { NOUNS, RULES } from "../src/content/grammar";
import { COLOURS, CRASH, THINGS } from "../src/content/lure";
import { OASIS_LIST } from "../src/content/oasis";
import { picture } from "../src/content/pictures";
import { sign, signUrl } from "../src/content/signs";
import { TALKS } from "../src/content/talks";
import { wordOf } from "../src/core/words";
import { emblem, PICTURES, SUPPLY_ART } from "../src/ui/icons";

describe("coloured icons", () => {
  it("has a picture of its own for every ability, talent, supply, gadget, arrow and menu button", () => {
    const ids = [...HEROES.flatMap(h => h.skills.map(s => s.id)), ...TALENTS.map(t => t.id), "dodge", ...SUPPLIES.map(x => SUPPLY_ART[x.id]), ...GADGETS.map(g => g.id), "arrowplain", ...ARROWS.map(a => `arrow${a.id}`), "bag", "skills", "units", "party"];
    expect(ids.length).toBe(58); expect(new Set(ids).size).toBe(58);
    for (const id of ids) expect(PICTURES[id], id).toBeDefined();
    expect(new Set(ids.map(emblem)).size).toBe(58);
  });
  it("has a picture for everything on the stairs of the endless dungeon", () => { for (const b of BOONS) expect(PICTURES[b.icon], b.id).toBeDefined(); expect(new Set(BOONS.map(b => b.icon)).size).toBe(BOONS.length); });
  it("draws every sign at the gates, in camp talks, with the leaders and in the oasis", () => {
    const plain = (html: string) => html.replace(/<svg.*?<\/svg>/gu, "").replace("\uFE0F", "");
    for (const pic of [...NOUNS.map(n => n.pic), ...RULES.flatMap(r => r.shows.map(s => s.pic)), ...TALKS.flatMap(t => t.turns.flatMap(q => (q.see ? [q.see] : [])))]) expect(plain(sign(pic)), pic).toBe("");
    for (const [ar, , pic] of OASIS_LIST) { expect(picture(pic), ar).toContain("<svg"); expect(plain(picture(pic)), ar).toBe(""); }
    for (const ar of [...Object.keys(CRASH), ...Object.keys(THINGS), ...Object.keys(COLOURS)]) expect(signUrl(wordOf(ar)!.pic), ar).toContain("data:image/svg+xml");
    expect(sign("🚪🚪").match(/<svg/g)).toHaveLength(2);
  });
});
