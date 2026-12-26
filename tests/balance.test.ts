import { expect, it } from "vitest";
import { HEROES } from "../src/content/heroes";
import { beat, STAGES } from "../tools/bot";
import { player } from "./helpers";
/** The road asks for work: a player of normal skill beats every map with every hero, but goes back to older maps for levels and gear, and loses now and then. In front of a leader ten words take the place of a lost visit, so standing up again counts as work too. */
let work = 0, lost = 0, stood = 0, visits = 0;
it.each(HEROES.map(h => h.id))("%s can beat all 30 maps", hero => {
  const p = player(hero); let n = 0, again = 0;
  for (const s of STAGES) { const r = beat(s, p, 0.6); if (!r.won && r.time >= 600) throw new Error(`stuck in ${s.name}`); expect(r.won, s.name).toBe(true); n += r.visits; again += r.comebacks; lost += r.lost; }
  visits += n; work += n + again; stood += again; expect(n).toBeGreaterThan(36); expect(n + again).toBeGreaterThan(42); expect(n).toBeLessThan(160);
}, 120_000);
it("the five stories together ask for a good deal of extra work, and some losses", () => { expect(work).toBeGreaterThan(5 * 50); expect(lost).toBeGreaterThan(15); /* how often one story needs the ten words is chance: 5 to 25 times with the same hero */ expect(stood).toBeGreaterThan(5 * 5); });
/** One story can be an unlucky one: a hero with old armor may need twenty tries for one map. All five together show whether the road has become too hard. */
it("the five stories together are not too long", () => { expect(visits).toBeLessThan(5 * 100); });
