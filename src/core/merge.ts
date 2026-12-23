import { BALANCE, growth } from "../content/balance";
import { BASES, powersFor, RARITIES, type Rarity } from "../content/items";
import { STARS, unitById, UNITS, type TeamStat, passiveTimes } from "../content/units";
import { makeItem, slotOf, styleOf, type Item } from "./items";
import { collect, heroOf, type Profile } from "./profile";
import { pick, type Rng } from "./rng";

/* ---------- several items become a better one ---------- */
/** How many go together, by rarity: the way to the top is long. */
export const MERGE_NEEDS = [3, 4, 5, 6, 3] as const;
export const mergeNeed = (i: Item) => MERGE_NEEDS[i.rarity]!;
const kindOf = (i: Item) => `${slotOf(i)}.${BASES[i.base]!.hero ?? ""}`;
/** Items can merge when they belong in the same place and have the same rarity; weapons of one class may be of different types. */
export const alike = (a: Item, b: Item) => kindOf(a) === kindOf(b) && a.rarity === b.rarity;
/** Legendary items stay legendary, but get a second power; those with two powers are finished. */
export const canMerge = (i: Item) => !i.power2 && !i.sealed;
export const mergeCost = (i: Item) => Math.round((10 + i.level * 3) * [1, 2, 4, 8, 16][i.rarity]!);
/** All groups in the bag that can merge now, the best first. The weakest of each are used. */
export function mergeGroups(p: Profile): Item[][] {
  const groups = new Map<string, Item[]>();
  for (const i of p.bag) if (canMerge(i)) { const k = `${kindOf(i)}.${i.rarity}`; groups.set(k, [...(groups.get(k) ?? []), i]); }
  return [...groups.values()].map(g => g.sort((a, b) => a.level + a.up - b.level - b.up)).sort((a, b) => Number(b.length >= mergeNeed(b[0]!)) - Number(a.length >= mergeNeed(a[0]!)) || b[0]!.rarity - a[0]!.rarity || b.length - a.length);
}
/** What goes together with this one: itself and the weakest others. */
export const mergeWith = (p: Profile, i: Item) => [i, ...p.bag.filter(o => o !== i && canMerge(o) && alike(o, i)).sort((a, b) => a.level + a.up - b.level - b.up)].slice(0, mergeNeed(i));
/** Makes the better item: the highest level of them all, the look and the best extra values of the first, and always a little stronger than an ordinary find. */
export function mergeItems(p: Profile, items: Item[], rng: Rng): Item | null {
  const [first] = items;
  if (!first || items.length !== mergeNeed(first) || new Set(items).size !== items.length || !items.every(i => p.bag.includes(i) && canMerge(i) && alike(i, first)) || p.gold < mergeCost(first)) return null;
  const level = Math.max(...items.map(i => i.level)), rarity = Math.min(4, first.rarity + 1) as Rarity, owner = BASES[first.base]!.hero ?? heroOf(p).id;
  const made = makeItem(level, owner, rng, { exact: rarity, base: first.base, style: styleOf(first) });
  // nothing that was good gets lost: every value is at least as high as the best of the three
  for (const i of items) for (const [k, v] of Object.entries(i.stats) as [keyof Item["stats"], number][]) if (made.stats[k] !== undefined || k === "damage" || k === "health" || k === "armor") made.stats[k] = Math.max(made.stats[k] ?? 0, k === "damage" || k === "health" || k === "armor" ? Math.round(v * RARITIES[rarity]!.strength / RARITIES[first.rarity]!.strength * growth(level) / growth(i.level) * 1.04) : v);
  made.up = Math.max(...items.map(i => i.up));
  // an ability that was there stays
  if (rarity < 4) made.power = items.map(i => i.power).find(x => x) ?? made.power;
  if (first.rarity === 4) {
    made.power = first.power; made.style = styleOf(first);
    made.power2 = items.slice(1).map(i => i.power).find(x => x && x !== first.power) ?? pick(powersFor(slotOf(first)).filter(x => x !== first.power), rng);
  }
  p.gold -= mergeCost(first); p.bag = p.bag.filter(i => !items.includes(i)); p.bag.push(made); collect(p, made); return made;
}

/* ---------- companions ---------- */
export const MERGE_UNITS = 2;
/** How many companions walk along: more as the journey goes on. */
export const teamSize = (p: Profile) => { const n = Object.keys(p.cleared).length; return n >= 12 ? 3 : n >= 4 ? 2 : 1; };
export const countOf = (p: Profile, id: string, star: number) => p.units[id]?.[star - 1] ?? 0;
/** The best star of a kind that the player has; 0 for none. */
export const starOf = (p: Profile, id: string) => { for (let s = STARS; s > 0; s--) if (countOf(p, id, s)) return s; return 0; };
export const teamOf = (p: Profile) => p.team.filter(id => starOf(p, id) > 0).slice(0, teamSize(p)).map(id => ({ kind: unitById(id)!, star: starOf(p, id) }));
export function addUnit(p: Profile, id: string) {
  if (!unitById(id)) return;
  (p.units[id] ??= [0, 0, 0, 0, 0])[0]!++;
  if (!p.team.includes(id) && p.team.length < teamSize(p)) p.team.push(id);
}
export const canMergeUnit = (p: Profile, id: string, star: number) => star < STARS && countOf(p, id, star) >= MERGE_UNITS;
export function mergeUnit(p: Profile, id: string, star: number): boolean {
  if (!canMergeUnit(p, id, star)) return false;
  p.units[id]![star - 1]! -= MERGE_UNITS; p.units[id]![star]!++; return true;
}
/** Merges everything that can merge; returns how often. */
export function mergeAllUnits(p: Profile): number { let n = 0; for (const { id } of UNITS) for (let s = 1; s < STARS; s++) while (mergeUnit(p, id, s)) n++; return n; }
/** In or out of the team. A full team swaps its last one. */
export function toggleTeam(p: Profile, id: string): boolean {
  if (!starOf(p, id)) return false;
  if (p.team.includes(id)) p.team = p.team.filter(x => x !== id); else p.team = [...p.team.slice(0, teamSize(p) - 1), id];
  return true;
}
export const hireCost = (id: string) => BALANCE.hireGold * (1 + unitById(id)!.region * 1.6);
/** Companions of a region can be hired once that region is open. */
export const canHire = (p: Profile, id: string) => Object.keys(p.cleared).length >= unitById(id)!.region * 6;
export function hire(p: Profile, id: string): boolean { if (!canHire(p, id) || p.gold < hireCost(id)) return false; p.gold -= hireCost(id); addUnit(p, id); return true; }
/** What the team adds to the hero. */
export function teamBonus(p: Profile): Partial<Record<TeamStat, number>> { const sum: Partial<Record<TeamStat, number>> = {}; for (const { kind, star } of teamOf(p)) sum[kind.passive[0]] = (sum[kind.passive[0]] ?? 0) + kind.passive[1] * passiveTimes(star); return sum; }
