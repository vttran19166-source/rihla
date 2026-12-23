import { expect, it } from "vitest";
import { HEROES } from "../src/content/heroes";
import { play, STAGES, tidy } from "../tools/bot";
import { player } from "./helpers";
/** The game is meant to be hard: a player of normal skill loses now and then, but can beat every map with every hero. */
let all = 0;
it.each(HEROES.map(h => h.id))("%s can beat all 30 maps", hero => {
  const p = player(hero); let tries = 0;
  for (const s of STAGES) { let won = false; for (let k = 0; k < 16 && !won; k++) { const r = play(s, p, 0.6, s.index * 100 + k + 1); won = r.won; if (!won && r.time >= 600) throw new Error(`stuck in ${s.name}`); tries++; tidy(p); } expect(won, s.name).toBe(true); }
  all += tries; expect(tries).toBeLessThan(30 + 50);
}, 60000);
it("the five stories together cost clearly more tries than there are maps", () => { expect(all).toBeGreaterThan(5 * 30 + 15); });
