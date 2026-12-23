import { STAGES } from "../content/acts";
import { BALANCE } from "../content/balance";
import { HEROES, RANK_MAX, TALENTS, type HeroId } from "../content/heroes";
import { BASES, SLOTS, type Rarity, type Slot } from "../content/items";
import { DYES, STYLES } from "../content/styles";
import { STARS, UNITS } from "../content/units";
import { newHero, pointsSpent, type HeroSave } from "./hero";
import { baseFor, priceOf, scrapFor, slotOf, styleOf, upgradeCost, validItem, type Item } from "./items";

/** Everything that is remembered between visits. */
export interface Profile {
  version: 1; hero: HeroId | null; heroes: Record<HeroId, HeroSave>; gold: number; scrap: number; bag: Item[];
  /** Per map: the highest difficulty beaten, plus 1. */
  cleared: Record<string, number>; tier: number;
  /** Arabic words answered right, and how often. */
  words: Record<string, number>;
  /** Looks that were ever found, as "base.style". They can be shown over any item. */
  looks: string[];
  /** Items up to this rarity become scrap at once; -1 keeps everything. */
  autoScrap: number;
  /** Companions: for each kind how many there are with 1 to 5 stars, and who walks along. */
  units: Record<string, number[]>; team: string[];
  /** click: right mouse button walks and attacks, QWER are skills. keys: WASD walks. */
  controls: "click" | "keys"; sound: boolean; shake: boolean;
}
export const BAG_MAX = 48;
export function newProfile(): Profile {
  const p: Profile = ({ version: 1, hero: null, heroes: Object.fromEntries(HEROES.map(h => [h.id, newHero(h.id)])) as Record<HeroId, HeroSave>, gold: 0, scrap: 0, bag: [], cleared: {}, tier: 0, words: {}, looks: [], autoScrap: -1, units: { slinger: [1, 0, 0, 0, 0] }, team: ["slinger"], controls: "click", sound: true, shake: true });
  for (const h of HEROES) for (const i of Object.values(p.heroes[h.id].worn)) collect(p, i);
  return p;
}

const ALL_LOOKS = new Set(BASES.flatMap((_, b) => STYLES.map((_, s) => `${b}.${s}`)));
const HIDE: Slot[] = ["helmet", "shoulders", "cloak"];
export const canHide = (s: Slot) => HIDE.includes(s);
/** Looks belong to a kind of item: a weapon can look like another one of the same type. */
export const lookBase = (p: Profile, hero: HeroId, slot: Slot) => p.heroes[hero].worn[slot]?.base ?? baseFor(hero, slot);
export const hasLook = (p: Profile, hero: HeroId, slot: Slot, style: number) => p.looks.includes(`${lookBase(p, hero, slot)}.${style}`);
/** Keeps the look of an item for the wardrobe. True when it is a new one. */
export function collect(p: Profile, i: Item): boolean { const k = `${i.base}.${styleOf(i)}`; if (p.looks.includes(k)) return false; p.looks.push(k); return true; }
/** Shows a collected style in a place (-1: nothing, null: what is really worn). */
export function setLook(p: Profile, slot: Slot, style: number | null): boolean {
  const h = heroOf(p);
  if (style === null) { delete h.look[slot]; return true; }
  if (style === -1 ? !canHide(slot) : !hasLook(p, h.id, slot, style)) return false;
  h.look[slot] = style; return true;
}
export function setDye(p: Profile, slot: Slot, dye: number): boolean { if (!DYES[dye]) return false; if (dye) heroOf(p).dye[slot] = dye; else delete heroOf(p).dye[slot]; return true; }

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
    // plain gear for everyone who never set out
    if (heroes[id] && (hero.level > 1 || hero.xp || Object.keys(worn).length)) hero.worn = {};
    for (const s of SLOTS) if (validItem(worn[s]) && slotOf(worn[s] as Item) === s) hero.worn[s] = worn[s] as Item;
    const ranks = nums(h.ranks, RANK_MAX), talents = nums(h.talents, RANK_MAX);
    for (const s of skills) if (ranks[s.id]) hero.ranks[s.id] = ranks[s.id]!;
    for (const t of TALENTS) if (talents[t.id]) hero.talents[t.id] = talents[t.id]!;
    for (const s of SLOTS) { const l = obj(h.look)[s], d = obj(h.dye)[s]; if (typeof l === "number" && (STYLES[l] || (l === -1 && canHide(s)))) hero.look[s] = l; if (typeof d === "number" && d > 0 && DYES[d]) hero.dye[s] = d; }
    if (pointsSpent(hero) > hero.level - 1) { hero.ranks = {}; hero.talents = {}; }
  }
  const p: Profile = {
    ...base, hero: HEROES.some(h => h.id === r.hero) ? (r.hero as HeroId) : null, gold: num(r.gold, 0), scrap: num(r.scrap, 0), bag: (Array.isArray(r.bag) ? r.bag : []).filter(validItem).slice(0, BAG_MAX),
    cleared: nums(r.cleared, 3), tier: num(r.tier, 0, 2), words: nums(r.words, 9999), autoScrap: typeof r.autoScrap === "number" ? Math.max(-1, Math.min(2, Math.floor(r.autoScrap))) : -1, controls: r.controls === "keys" ? "keys" : "click", sound: r.sound !== false, shake: r.shake !== false,
    looks: [...new Set((Array.isArray(r.looks) ? r.looks : []).filter((x): x is string => typeof x === "string" && ALL_LOOKS.has(x)))],
  };
  if (r.units) p.units = Object.fromEntries(UNITS.flatMap(u => { const n = obj(r.units)[u.id]; return Array.isArray(n) ? [[u.id, Array.from({ length: STARS }, (_, s) => num(n[s], 0, 9999))]] : []; }));
  p.team = [...new Set((Array.isArray(r.team) ? r.team : base.team).filter((x): x is string => typeof x === "string" && !!p.units[x]?.some(n => n > 0)))].slice(0, 3);
  for (const i of [...p.bag, ...HEROES.flatMap(h => Object.values(p.heroes[h.id].worn))]) collect(p, i);
  for (const { id } of HEROES) for (const s of SLOTS) if ((p.heroes[id].look[s] ?? -1) >= 0 && !hasLook(p, id, s, p.heroes[id].look[s]!)) delete p.heroes[id].look[s];
  return p;
}
export const heroOf = (p: Profile): HeroSave => p.heroes[p.hero ?? "wanderer"];
/** A map is open when the one before it was beaten on this difficulty. */
export const isOpen = (p: Profile, index: number, tier = p.tier) => tierOpen(p, tier) && (index === 0 || (p.cleared[STAGES[index - 1]!.id] ?? 0) > tier);
export const tierOpen = (p: Profile, tier: number) => tier === 0 || (p.cleared[STAGES.at(-1)!.id] ?? 0) >= tier;
export const nextStage = (p: Profile) => STAGES.find(s => (p.cleared[s.id] ?? 0) <= p.tier) ?? STAGES.at(-1)!;

/** Puts a found item in the bag. "scrap": turned into scrap at once, because the bag is full or the player asked for it. */
export function takeItem(p: Profile, item: Item): "bag" | "scrap" {
  collect(p, item);
  if (item.rarity <= p.autoScrap || p.bag.length >= BAG_MAX) { p.scrap += scrapFor(item); return "scrap"; }
  p.bag.push(item); return "bag";
}
export function wearItem(p: Profile, item: Item): boolean {
  const hero = heroOf(p), at = p.bag.indexOf(item), slot = slotOf(item);
  if (at < 0) return false;
  const old = hero.worn[slot];
  if (old && old.base !== item.base) delete hero.look[slot];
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
  p.gold -= priceOf(item); collect(p, item); p.bag.push(item); return true;
}
