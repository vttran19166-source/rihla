import { STAGES } from "../src/content/acts";
import type { HeroId } from "../src/content/heroes";
import { Game } from "../src/core/game";
import { newProfile, type Profile } from "../src/core/profile";
export const player = (hero: HeroId = "wanderer"): Profile => ({ ...newProfile(), hero });
/** A map with the raiders taken away, so a test can place its own. */
export function empty(stage = 0, hero: HeroId = "wanderer", p = player(hero)) { const g = new Game(STAGES[stage]!, p, 0, 3); g.foes = []; g.hero.safe = 0; return g; }
