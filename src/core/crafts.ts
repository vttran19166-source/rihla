import { ATTACK_SLOTS, CRAFT, CRAFT_CAP, CRAFT_LEVELS, CRAFT_PLACES, CRAFTS, type CraftId } from "../content/crafts";
import type { HeroSave } from "./hero";
import { slotOf, type Item } from "./items";
import { seeded, shuffle } from "./rng";

/** The two choices of every place on an item. They belong to the item and never change. */
export function choicesOf(i: Item): [CraftId, CraftId][] {
  if (i.sealed) return []; const kind = ATTACK_SLOTS.includes(slotOf(i)) ? "attack" : "guard", list = shuffle(CRAFTS.filter(c => c.kind === kind).map(c => c.id), seeded(Math.floor(i.uid) % 2147483647));
  return Array.from({ length: CRAFT_PLACES[i.rarity]! }, (_, n) => [list[n * 2]!, list[n * 2 + 1]!]);
}
/** What is in a place: an item keeps choice × 10 + level, or 0. */
export function craftAt(i: Item, place: number): { id: CraftId; choice: number; level: number } | null { const v = i.craft?.[place] ?? 0, c = choicesOf(i)[place]; return v && c ? { id: c[Math.floor(v / 10)]!, choice: Math.floor(v / 10), level: v % 10 } : null; }
/** Level 1 costs one point, level 2 two more, level 3 three more. */
const costOf = (level: number) => (level * (level + 1)) / 2;
export const craftSpent = (h: HeroSave) => Object.values(h.worn).reduce((n, i) => n + (i.craft ?? []).reduce((a, v) => a + costOf(v % 10), 0), 0);
/** One point for every level of the hero. */
export const craftFree = (h: HeroSave) => Math.max(0, h.level - craftSpent(h));
/** One level more in a place. Another choice than before starts again at 1, and gives the old points back. */
export function raiseCraft(h: HeroSave, i: Item, place: number, choice: 0 | 1): boolean {
  if (h.worn[slotOf(i)] !== i || !choicesOf(i)[place]) return false; const now = craftAt(i, place), level = now?.choice === choice ? now.level + 1 : 1, back = now && now.choice !== choice ? costOf(now.level) : 0;
  if (level > CRAFT_LEVELS || craftFree(h) + back < level) return false;
  i.craft = choicesOf(i).map((_, n) => (n === place ? choice * 10 + level : i.craft?.[n] ?? 0)); return true;
}
/** How strong every craft is with all that is worn. */
export function craftsOf(worn: HeroSave["worn"]): Partial<Record<CraftId, number>> {
  const n: Partial<Record<CraftId, number>> = {}; for (const i of Object.values(worn)) if (i.craft) for (let k = 0; k < i.craft.length; k++) { const c = craftAt(i, k); if (c) n[c.id] = Math.min(CRAFT_CAP, (n[c.id] ?? 0) + c.level); }
  for (const id of Object.keys(n) as CraftId[]) n[id] = Math.round(n[id]! * CRAFT[id].step * 10) / 10; return n;
}
/** Anything odd in a save goes; with more points than the hero has, all craftwork of it goes. */
export function readCrafts(h: HeroSave) {
  for (const i of Object.values(h.worn)) if (i.craft !== undefined) { const n = choicesOf(i).length, c: unknown = i.craft; if (!Array.isArray(c) || !n) { delete i.craft; continue; } i.craft = Array.from({ length: n }, (_, k) => ([1, 2, 3, 11, 12, 13].includes(c[k]) ? c[k] : 0)); }
  if (craftSpent(h) > h.level) for (const i of Object.values(h.worn)) delete i.craft;
}
