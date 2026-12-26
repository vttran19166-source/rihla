import { STAGES } from "../src/content/acts";
import type { HeroId } from "../src/content/heroes";
import { Game } from "../src/core/game";
import { unlock, type GameMap } from "../src/core/map";
import { newProfile, type Profile } from "../src/core/profile";
export const player = (hero: HeroId = "wanderer"): Profile => ({ ...newProfile(), hero });
/** A map with the raiders taken away, so a test can place its own. */
export function empty(stage = 0, hero: HeroId = "wanderer", p = player(hero)) { const g = new Game(STAGES[stage]!, p, 0, 3); g.foes = []; g.hero.safe = 0; return g; }
/** Open ground around the hero, so a test of fighting does not depend on what stands on this map. */
export function clearing(g: Game, r = 6) { const { map: m, hero: h } = g; for (let y = Math.max(1, Math.floor(h.y - r)); y < Math.min(m.height - 1, h.y + r); y++) for (let x = Math.max(1, Math.floor(h.x - r)); x < Math.min(m.width - 1, h.x + r); x++) m.tiles[y * m.width + x] = 1; m.things = m.things.filter(t => t.type !== "keg" || Math.hypot(t.x - h.x, t.y - h.y) > r + 3); return g; }
/** The map with every door open. */
export function opened(m: GameMap) { for (const t of m.things) if (t.shuts) unlock(m, t); return m; }
