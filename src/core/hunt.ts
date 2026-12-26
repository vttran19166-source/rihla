import { HUNT } from "../content/balance";
import { garbHuntsOn, type ClassArmor } from "../content/classarmor";
import { huntsOn, type WeaponType } from "../content/weapons";
import type { HeroId } from "../content/heroes";
import type { Profile } from "./profile";
import type { Rng } from "./rng";

/** Equipment that is hard to get. It is never an ordinary find: only whoever reaches the goal of one of its maps, with its own class, can find it. Every time without it makes the next time more likely, so nobody hunts for ever. */
export const huntFor = (level: number, hero: HeroId): WeaponType | undefined => huntsOn(level).find(w => w.hero === hero);
export const garbHuntFor = (level: number, hero: HeroId): ClassArmor | undefined => garbHuntsOn(level).find(g => g.hero === hero);
/** The chance of the next time, 0 to 1. stars: those of the challenge. */
export const huntChance = (p: Profile, w: { id: string }, stars = 0) => Math.min(1, (HUNT.first + HUNT.more * (p.hunts[w.id] ?? 0)) * (1 + HUNT.star * stars));
/** The goal was reached. True when the prize is there. */
export function hunt(p: Profile, w: { id: string }, stars: number, rng: Rng): boolean {
  const found = rng() < huntChance(p, w, stars); p.hunts[w.id] = found ? 0 : (p.hunts[w.id] ?? 0) + 1; return found;
}
