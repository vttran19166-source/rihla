import { BALANCE } from "../content/balance";
import type { Slot } from "../content/items";
import { powerOf, xpNeeded, type HeroSave } from "./hero";
import { slotOf, type Item } from "./items";
import { canWear, heroOf, wearItem, type Profile } from "./profile";

/** Where a hero stands on the way to the next level. */
export interface Standing { level: number; xp: number }
/** One filling of the bar: from and to are parts of the whole bar, 0 to 1. */
export interface BarStep { level: number; from: number; to: number }
/** What a map brought in XP, as the bar has to show it: once for each level that was reached on the way. */
export function xpRun(was: Standing, now: Standing): { gained: number; ups: number; top: boolean; steps: BarStep[] } {
  const top = now.level >= BALANCE.levelMax, steps: BarStep[] = []; let gained = 0;
  for (let level = was.level; level <= now.level; level++) {
    const need = xpNeeded(level), from = level === was.level ? was.xp : 0, to = level < now.level ? need : top ? 0 : now.xp;
    if (level === now.level && top) { steps.push({ level, from: 1, to: 1 }); break; }
    gained += Math.max(0, to - from); steps.push({ level, from: Math.min(1, from / need), to: Math.min(1, to / need) });
  }
  return { gained: Math.round(gained), ups: Math.max(0, now.level - was.level), top, steps };
}
/** Where the bar stands when a part of the whole way (0 to 1) is done. Every step takes the same time. */
export function barAt(steps: BarStep[], part: number): { level: number; fill: number } {
  const x = Math.max(0, Math.min(1, part)) * steps.length, i = Math.min(steps.length - 1, Math.floor(x)), s = steps[i]!;
  return { level: s.level, fill: s.from + (s.to - s.from) * Math.min(1, x - i) };
}
/** How much power the hero gains with this item; 0 when it cannot be worn or is not better. */
export const gainOf = (p: Profile, item: Item, h: HeroSave = heroOf(p)) => (canWear(p, item) ? Math.max(0, powerOf(h, item) - powerOf(h)) : 0);
/** Which of these finds are better than what is worn: the best one for each place, the largest gain first. Only what is still in the bag counts. */
export function betterFinds(p: Profile, uids: Iterable<number>): { item: Item; gain: number }[] {
  const wanted = new Set(uids), best = new Map<Slot, { item: Item; gain: number }>();
  for (const item of p.bag) { if (!wanted.has(item.uid)) continue; const gain = gainOf(p, item), slot = slotOf(item); if (gain > (best.get(slot)?.gain ?? 0)) best.set(slot, { item, gain }); }
  return [...best.values()].sort((a, b) => b.gain - a.gain);
}
/** How much power all of these together would bring. */
export function gainOfAll(p: Profile, items: Item[]): number { const h = heroOf(p); return Math.max(0, powerOf({ ...h, worn: { ...h.worn, ...Object.fromEntries(items.map(i => [slotOf(i), i])) } }) - powerOf(h)); }
/** Puts on whatever is better, one after the other, as long as there is something; returns how many. */
export function wearBetter(p: Profile, uids: number[]): number { let n = 0; for (let x = betterFinds(p, uids)[0]; x && n < 60 && wearItem(p, x.item); x = betterFinds(p, uids)[0]) n++; return n; }
