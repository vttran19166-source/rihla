import { STAGES } from "../content/acts";
import { BALANCE } from "../content/balance";
import { HEROES, RANK_MAX, TALENTS, type HeroId } from "../content/heroes";
import { SLOTS, type Rarity } from "../content/items";
import { newHero, pointsSpent, type HeroSave } from "./hero";
import { priceOf, scrapFor, slotOf, upgradeCost, validItem, type Item } from "./items";

/** Everything that is remembered between visits. */
export interface Profile {
  version: 1; hero: HeroId | null; heroes: Record<HeroId, HeroSave>; gold: number; scrap: number; bag: Item[];
  /** Per map: the highest difficulty beaten, plus 1. */
  cleared: Record<string, number>; tier: number;
  /** Arabic words answered right, and how often. */
  words: Record<string, number>;
  /** Items up to this rarity become scrap at once; -1 keeps everything. */
  autoScrap: number; sound: boolean; shake: boolean;
}
export const BAG_MAX = 48;
export const newProfile = (): Profile => ({ version: 1, hero: null, heroes: { wanderer: newHero("wanderer"), archer: newHero("archer"), breaker: newHero("breaker") }, gold: 0, scrap: 0, bag: [], cleared: {}, tier: 0, words: {}, autoScrap: -1, sound: true, shake: true });

type Loose = Record<string, unknown>;
const obj = (x: unknown): Loose => (typeof x === "object" && x !== null && !Array.isArray(x) ? (x as Loose) : {});
const num = (x: unknown, or: number, max = 1e9) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? Math.min(max, Math.floor(x)) : or);
const nums = (x: unknown, max: number) => Object.fromEntries(Object.entries(obj(x)).map(([k, v]) => [k, num(v, 0, max)]));

/** Turns anything found in storage into a valid profile. Players must never lose progress when the format grows. */
export function readProfile(raw: unknown): Profile {
  const base = newProfile(), r = obj(raw), heroes = obj(r.heroes);
  for (const { id, skills } of HEROES) {
    const h = obj(heroes[id]), worn = obj(h.worn), hero = base.heroes[id];
    hero.level = Math.max(1, num(h.level, 1, BALANCE.levelMax)); hero.xp = num(h.xp, 0);
    for (const s of SLOTS) if (validItem(worn[s]) && slotOf(worn[s] as Item) === s) hero.worn[s] = worn[s] as Item;
    const ranks = nums(h.ranks, RANK_MAX), talents = nums(h.talents, RANK_MAX);
    for (const s of skills) if (ranks[s.id]) hero.ranks[s.id] = ranks[s.id]!;
    for (const t of TALENTS) if (talents[t.id]) hero.talents[t.id] = talents[t.id]!;
    if (pointsSpent(hero) > hero.level - 1) { hero.ranks = {}; hero.talents = {}; }
  }
  return {
    ...base, hero: HEROES.some(h => h.id === r.hero) ? (r.hero as HeroId) : null, gold: num(r.gold, 0), scrap: num(r.scrap, 0), bag: (Array.isArray(r.bag) ? r.bag : []).filter(validItem).slice(0, BAG_MAX),
    cleared: nums(r.cleared, 3), tier: num(r.tier, 0, 2), words: nums(r.words, 9999), autoScrap: typeof r.autoScrap === "number" ? Math.max(-1, Math.min(2, Math.floor(r.autoScrap))) : -1, sound: r.sound !== false, shake: r.shake !== false,
  };
}
export const heroOf = (p: Profile): HeroSave => p.heroes[p.hero ?? "wanderer"];
/** A map is open when the one before it was beaten on this difficulty. */
export const isOpen = (p: Profile, index: number, tier = p.tier) => tierOpen(p, tier) && (index === 0 || (p.cleared[STAGES[index - 1]!.id] ?? 0) > tier);
export const tierOpen = (p: Profile, tier: number) => tier === 0 || (p.cleared[STAGES.at(-1)!.id] ?? 0) >= tier;
export const nextStage = (p: Profile) => STAGES.find(s => (p.cleared[s.id] ?? 0) <= p.tier) ?? STAGES.at(-1)!;

/** Puts a found item in the bag. "scrap": turned into scrap at once, because the bag is full or the player asked for it. */
export function takeItem(p: Profile, item: Item): "bag" | "scrap" {
  if (item.rarity <= p.autoScrap || p.bag.length >= BAG_MAX) { p.scrap += scrapFor(item); return "scrap"; }
  p.bag.push(item); return "bag";
}
export function wearItem(p: Profile, item: Item): boolean {
  const hero = heroOf(p), at = p.bag.indexOf(item), slot = slotOf(item);
  if (at < 0) return false;
  const old = hero.worn[slot];
  hero.worn[slot] = item;
  if (old) p.bag[at] = old; else p.bag.splice(at, 1);
  return true;
}
export function scrapItem(p: Profile, item: Item): boolean {
  const at = p.bag.indexOf(item);
  if (at < 0) return false;
  p.bag.splice(at, 1); p.scrap += scrapFor(item); return true;
}
export const scrapAll = (p: Profile, upTo: Rarity) => p.bag.filter(i => i.rarity <= upTo).filter(i => scrapItem(p, i)).length;
export function upgradeItem(p: Profile, item: Item): boolean {
  const cost = upgradeCost(item);
  if (item.up >= BALANCE.upgradeMax || p.gold < cost.gold || p.scrap < cost.scrap) return false;
  p.gold -= cost.gold; p.scrap -= cost.scrap; item.up++; return true;
}
export function buyItem(p: Profile, item: Item): boolean {
  if (p.gold < priceOf(item) || p.bag.length >= BAG_MAX) return false;
  p.gold -= priceOf(item); p.bag.push(item); return true;
}
