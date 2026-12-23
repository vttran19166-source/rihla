import { BALANCE, growth } from "../content/balance";
import type { HeroId } from "../content/heroes";
import { AFFIXES, BASES, POWERS, RARITIES, SLOTS, type PowerId, type Rarity, type Slot, type StatId } from "../content/items";
import { REGION_STYLES, STYLES } from "../content/styles";
import { pick, shuffle, weighted, type Rng } from "./rng";

export interface Item { uid: number; base: number; level: number; rarity: Rarity; /** Number in STYLES; items from before version 0.2 have none. */ style?: number; stats: Partial<Record<StatId, number>>; power?: PowerId; up: number }
export const baseOf = (i: Item) => BASES[i.base]!;
export const slotOf = (i: Item) => baseOf(i).slot;
/** The region of a level: 1-6 the first, 7-12 the second, and so on. */
const regionOf = (level: number) => Math.min(4, Math.floor((level - 1) / 6));
export const styleOf = (i: Item) => i.style ?? [0, 1, 4, 6, 7][regionOf(i.level)]!;
export const nameOf = (i: Item) => `${STYLES[styleOf(i)]!.name} ${baseOf(i).names[styleOf(i)]}${i.power ? ` ${POWERS[i.power].name}` : ""}${i.up ? ` +${i.up}` : ""}`;

export interface LootLuck { fortune?: number; least?: Rarity; slot?: Slot; style?: number }
export function makeItem(level: number, hero: HeroId, rng: Rng, luck: LootLuck = {}): Item {
  const more = 1 + (luck.fortune ?? 0) / 100;
  const list = RARITIES.map((r, i) => ({ i, w: i < (luck.least ?? 0) ? 0 : r.weight * (i ? more ** i : 1) }));
  const rarity = weighted(list, x => x.w, rng).i as Rarity, info = RARITIES[rarity]!;
  const slot = luck.slot ?? weighted(SLOTS, s => (s === "weapon" ? 1.4 : 1), rng);
  const base = BASES.findIndex(b => b.slot === slot && (!b.hero || b.hero === hero)), k = growth(level) * info.strength, wobble = () => 0.92 + rng() * 0.16;
  const stats: Item["stats"] = slot === "weapon" ? { damage: round(BALANCE.weaponDamage * k * wobble()) } : { health: round(BALANCE.gearHealth * k * wobble()), armor: round(BALANCE.gearArmor * k * wobble() * (slot === "armor" ? 1.5 : 1)) };
  for (const a of shuffle(AFFIXES.filter(a => !a.slots || a.slots.includes(slot)), rng).slice(0, info.affixes)) {
    const v = (a.min + (a.max - a.min) * rng()) * (a.grows ? growth(level) : 1);
    stats[a.id] = round((stats[a.id] ?? 0) + v);
  }
  // each region has its own styles; after the story everything is found everywhere
  const style = luck.style ?? pick(level > 31 ? STYLES.map((_, i) => i) : REGION_STYLES[regionOf(level)]!, rng);
  const item: Item = { uid: Math.floor(rng() * 2 ** 48), base, level, rarity, style, stats, up: 0 };
  if (rarity === 4) item.power = pick((Object.keys(POWERS) as PowerId[]).filter(p => POWERS[p].slots.includes(slot)), rng);
  return item;
}
const round = (n: number) => (n < 10 ? Math.max(0.1, Math.round(n * 10) / 10) : Math.round(n));
/** The smith makes the main values stronger. */
export function statsOf(i: Item): Item["stats"] {
  const k = 1 + BALANCE.upgradeStep * i.up, s = { ...i.stats };
  for (const id of ["damage", "health", "armor"] as const) if (s[id]) s[id] = round(s[id]! * k);
  return s;
}
export const upgradeCost = (i: Item) => ({ gold: Math.round((12 + i.level * 5) * (1 + i.up * 0.6) * (1 + i.rarity * 0.25)), scrap: 2 + i.up * 2 + i.rarity });
export const scrapFor = (i: Item) => RARITIES[i.rarity]!.scrap + i.up;
export const priceOf = (i: Item) => Math.round((30 + i.level * 12) * [1, 1.8, 3.6, 8, 20][i.rarity]!);
export function validItem(x: unknown): x is Item {
  const i = x as Item;
  return !!i && typeof i === "object" && BASES[i.base] !== undefined && RARITIES[i.rarity] !== undefined && Number.isFinite(i.level) && Number.isFinite(i.uid) && !!i.stats && typeof i.stats === "object" && Number.isFinite(i.up) && (i.power === undefined || i.power in POWERS) && (i.style === undefined || STYLES[i.style] !== undefined);
}
