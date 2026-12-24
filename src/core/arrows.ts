import { ARROW, arrowGold, ARROWS_MAX, BUNDLE, type ArrowId } from "../content/arrows";
import type { HeroId } from "../content/heroes";
import { heroOf, type Profile } from "./profile";

/** Only the Archer shoots them, with every weapon of the class. */
export const usesArrows = (id: HeroId) => id === "archer";
/** The smith knows how to make them for this hero. */
export const knowsArrow = (p: Profile, id: ArrowId) => usesArrows(heroOf(p).id) && heroOf(p).level >= ARROW[id].level;
export const canMake = (p: Profile, id: ArrowId) => { const a = ARROW[id]; return knowsArrow(p, id) && p.arrows[id] + BUNDLE <= ARROWS_MAX && p.herbs >= a.herbs && p.scrap >= a.scrap && p.gold >= arrowGold(a, heroOf(p).level); };
/** One bundle. The first arrows of all are loaded at once. */
export function makeArrows(p: Profile, id: ArrowId): boolean {
  if (!canMake(p, id)) return false; const a = ARROW[id];
  p.herbs -= a.herbs; p.scrap -= a.scrap; p.gold -= arrowGold(a, heroOf(p).level); if (!p.nock && !Object.values(p.arrows).some(n => n)) p.nock = id; p.arrows[id] += BUNDLE; return true;
}
/** Which kind lies on the string; null: plain arrows, which never run out. */
export const loadArrow = (p: Profile, id: ArrowId | null) => { p.nock = id; };
