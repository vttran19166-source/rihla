import { expect, it } from "vitest";
import { HEROES } from "../src/content/heroes";
import { beat, STAGES } from "../tools/bot";
import { player } from "./helpers";
/** The road asks for work: a player of normal skill beats every map with every hero, but goes back to older maps for levels and gear, and loses now and then. */
let visits = 0, lost = 0;
it.each(HEROES.map(h => h.id))("%s can beat all 30 maps", hero => {
  const p = player(hero); let n = 0;
  for (const s of STAGES) { const r = beat(s, p, 0.6); if (!r.won && r.time >= 600) throw new Error(`stuck in ${s.name}`); expect(r.won, s.name).toBe(true); n += r.visits; lost += r.lost; }
  visits += n; expect(n).toBeGreaterThan(42); expect(n).toBeLessThan(100);
}, 60000);
it("the five stories together ask for a good deal of extra work, and some losses", () => { expect(visits).toBeGreaterThan(5 * 50); expect(lost).toBeGreaterThan(15); });
