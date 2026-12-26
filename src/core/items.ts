import { T } from "../lang";
import { BALANCE, EARLY, growth } from "../content/balance";
import { garbById, garbEarlyOn, garbsOn, type GarbId } from "../content/classarmor";
import type { WeaponId } from "../content/weapons";
import type { HeroId } from "../content/heroes";
import { AFFIXES, BASES, POWERS, powersFor, POWER_ODDS, RARITIES, SLOT_NAMES, SLOTS, uniquesFor, type PowerId, type Rarity, type Slot, type StatId } from "../content/items";
import { earlyOn, raresOn, STARTER, weaponById, weaponsOn } from "../content/weapons";
import { REGION_STYLES, STYLES } from "../content/styles";
import { pick, shuffle, weighted, type Rng } from "./rng";

export interface Item { uid: number; base: number; level: number; rarity: Rarity; /** Number in STYLES; items from before version 0.2 have none. */ style?: number; stats: Partial<Record<StatId, number>>; power?: PowerId; /** Only from merging legendary items. */ power2?: PowerId; up: number; /** A great find stays closed until its words are answered. */ sealed?: boolean; /** 0 new to 100 worn out; the smith repairs it. */ wear?: number; /** Craftwork, one number for each place: see core/crafts.ts. */ craft?: number[] }
export const baseOf = (i: Item) => BASES[i.base]!;
export const slotOf = (i: Item) => baseOf(i).slot;
/** The region of a level: 1-6 the first, 7-12 the second, and so on. */
const regionOf = (level: number) => Math.min(4, Math.floor((level - 1) / 6));
export const styleOf = (i: Item) => i.style ?? [0, 1, 4, 6, 7][regionOf(i.level)]!;
/** A sealed find only shows what kind of thing it is. */
export const nameOf = (i: Item) => i.sealed ? `Sealed ${RARITIES[i.rarity]!.name.toLowerCase()} ${({ chest: "chest armor", legs: "leg armor" } as Partial<Record<Slot, string>>)[slotOf(i)] ?? SLOT_NAMES[slotOf(i)].toLowerCase()}` : `${i.power && POWERS[i.power].unique ? POWERS[i.power].name : i.power ? T("{0} {1}//ability", plainName(i.base, styleOf(i)), POWERS[i.power].name) : plainName(i.base, styleOf(i))}${i.up ? ` +${i.up}` : ""}`;
/** The Arabic name: named items have their own. */
/** The named item this is; a sealed one keeps it secret. */
export const namedOf = (i: Item): PowerId | undefined => !i.sealed && i.power && POWERS[i.power].unique ? i.power : undefined;
export const arabicOf = (i: Item) => { const u = !i.sealed && i.power ? POWERS[i.power].unique : undefined, b = baseOf(i); return u ? { ar: u.ar, tr: u.tr } : { ar: b.ar, tr: b.tr }; };
/** Whether this class can use it. Armor fits everyone, weapons belong to one class. */
export const fits = (i: Item, hero: HeroId) => { const h = baseOf(i).hero; return !h || h === hero; };
/** Style and kind, without saying a word twice ("Oasis Guard Guard Belt"). Class armors keep their own crafted name. */
export const plainName = (base: number, style: number) => (BASES[base]!.garb ? BASES[base]!.names[0]! : T("{0} {1}//item", STYLES[style]!.name, BASES[base]!.names[style]).replace(/\b(\w+) \1\b/, "$1"));

/** Which items this hero can wear in a place; for a weapon or class armor there are several types. */
export const basesFor = (hero: HeroId, slot: Slot) => BASES.flatMap((b, i) => (b.slot === slot && (!b.hero || b.hero === hero) ? [i] : []));
/** The first one of a place: for a weapon the type the hero starts with, for armor the plain universal base. */
export const baseFor = (hero: HeroId, slot: Slot) => basesFor(hero, slot).find(i => !BASES[i]!.garb && (!BASES[i]!.type || BASES[i]!.type === STARTER[hero]))!;

export interface LootLuck { fortune?: number; least?: Rarity; exact?: Rarity; /** Number in BASES. */ base?: number; slot?: Slot; style?: number; /** Also weapons of other classes. */ any?: boolean; /** Level of the map in the story, 1 to 30: every type of weapon is found only on certain maps. */ map?: number; /** How far ahead harder play looks for weapons of later maps: stepsOf. */ steps?: number; /** No weapons at all: for what does not come from a map. */ bare?: boolean }
/** Without a map only the ordinary types count. */
const isFound = (base: number, map?: number) => {
  const b = BASES[base]!, t = b.type;
  if (b.garb) return false;
  return !t || (map ? weaponsOn(map).some(w => w.id === t && !w.hard) : !weaponById(t).maps);
};
export const baseOfType = (type: WeaponId) => BASES.findIndex(b => b.type === type);
export const baseOfGarb = (id: GarbId) => BASES.findIndex(b => b.garb === id);
export const garbOf = (i: Item): GarbId | undefined => baseOf(i).garb;
/** The rest can be for any class, the own one too. */
const OWN_WEAPONS = 0.35;
/** Cached pools by hero, slot and map so makeItem never re-scans BASES and WEAPONS on every drop. */
interface Pool { own: number[]; all: number[]; rares: ReturnType<typeof raresOn>; garbs: ReturnType<typeof garbsOn> }
const pools = new Map<string, Pool>(), earlyW = new Map<string, ReturnType<typeof earlyOn>>(), earlyG = new Map<string, ReturnType<typeof garbEarlyOn>>(), powerCache = new Map<string, PowerId[]>(), uniqueCache = new Map<string, PowerId[]>();
function poolOf(hero: HeroId, slot: Slot, map?: number): Pool {
  const k = `${hero}.${slot}.${map ?? 0}`; let p = pools.get(k); if (p) return p;
  p = { own: basesFor(hero, slot).filter(i => isFound(i, map)), all: BASES.flatMap((b, i) => (b.slot === slot && isFound(i, map) ? [i] : [])), rares: slot === "weapon" && map ? raresOn(map).filter(w => !w.hard) : [], garbs: slot !== "weapon" && map ? garbsOn(map).filter(g => !g.hard && g.slot === slot) : [] };
  pools.set(k, p); return p;
}
const cachedPowers = (slot: Slot, level: number) => { const k = `${slot}.${level >= 7 ? 1 : 0}`; let p = powerCache.get(k); if (!p) { p = powersFor(slot, level); powerCache.set(k, p); } return p; };
const cachedUniques = (slot: Slot, type: WeaponId | undefined, level: number) => { const k = `${slot}.${type ?? ""}.${level >= 7 ? 1 : 0}`; let p = uniqueCache.get(k); if (!p) { p = uniquesFor(slot, type, level); uniqueCache.set(k, p); } return p; };

export function makeItem(level: number, hero: HeroId, rng: Rng, luck: LootLuck = {}): Item {
  const more = 1 + (luck.fortune ?? 0) / 100;
  const list = RARITIES.map((r, i) => ({ i, w: i < (luck.least ?? 0) ? 0 : r.weight * more ** (i * 0.6) }));
  const rarity = luck.exact ?? (weighted(list, x => x.w, rng).i as Rarity), info = RARITIES[rarity]!;
  const slot = (luck.base !== undefined ? BASES[luck.base]!.slot : luck.slot) ?? weighted(SLOTS, s => (s === "weapon" ? (luck.bare ? 0 : 1.4) : 1), rng);
  const { own, all, rares, garbs } = poolOf(hero, slot, luck.map);
  // on the road everything is found: a bit less than half of the weapons are for the own class; maps also have crafted armor for a class
  const steps = luck.steps ?? 0, wk = `${luck.map}.${steps}`;
  const later = slot === "weapon" && luck.map && steps > 0 && luck.base === undefined ? (earlyW.get(wk) ?? (earlyW.set(wk, earlyOn(luck.map, steps)), earlyW.get(wk)!)) : [], mine = (all: typeof later) => baseOfType(weighted(all, w => (w.hero === hero ? BALANCE.placeOwn : 1), rng).id);
  const early = later.length && rng() < EARLY.part ? mine(later) : undefined;
  const gLaterAll = slot !== "weapon" && !luck.bare && luck.map && steps > 0 && luck.base === undefined ? (earlyG.get(wk) ?? (earlyG.set(wk, garbEarlyOn(luck.map, steps)), earlyG.get(wk)!)) : [];
  const gLater = gLaterAll.length ? gLaterAll.filter(g => g.slot === slot && (luck.any || g.hero === hero)) : [];
  const gRares = !luck.bare && luck.base === undefined && garbs.length ? (luck.any ? garbs : garbs.filter(g => g.hero === hero)) : [];
  const mineGarb = (all: typeof gRares) => baseOfGarb(weighted(all, g => (g.hero === hero ? BALANCE.placeOwn : 1), rng).id);
  const earlyGarb = gLater.length && rng() < EARLY.part ? mineGarb(gLater) : undefined;
  const base = luck.base ?? early ?? earlyGarb ?? (rares.length && rng() < BALANCE.placeWeapon ? mine(rares) : undefined) ?? (gRares.length && rng() < BALANCE.placeGarb ? mineGarb(gRares) : undefined) ?? pick(luck.any && rng() > OWN_WEAPONS ? all : own, rng);
  const garb = BASES[base]!.garb ? garbById(BASES[base]!.garb!) : undefined, gk = garb ? (garb.hard ? 1.18 : 1.1) : 1, k = growth(level) * info.strength, wobble = () => 0.92 + rng() * 0.16;
  const stats: Item["stats"] = slot === "weapon" ? { damage: round(BALANCE.weaponDamage * k * wobble()) } : { health: round(BALANCE.gearHealth * k * gk * wobble()), armor: round(BALANCE.gearArmor * k * gk * (garb?.hero === "breaker" ? 1.06 : 1) * wobble() * (slot === "armor" ? 1.5 : 1)) };
  for (const a of shuffle(AFFIXES.filter(a => !a.slots || a.slots.includes(slot)), rng).slice(0, info.affixes)) {
    const v = (a.min + (a.max - a.min) * rng()) * (a.grows ? growth(level) : 1);
    stats[a.id] = round((stats[a.id] ?? 0) + v);
  }
  // each region has its own styles; the first region starts in Traveler gear unless played harder, and after the story everything is everywhere
  const region = regionOf(level), styles = level > 31 ? STYLES.map((_, i) => i) : region === 0 && steps > 0 ? [0, 1] : REGION_STYLES[region]!;
  const style = luck.style ?? (garb ? garb.style : pick(styles, rng));
  const item: Item = { uid: Math.floor(rng() * 2 ** 48), base, level, rarity, style, stats, up: 0 };
  // what comes early has the abilities and names of the region it belongs to
  const found = early !== undefined || earlyGarb !== undefined ? luck.map! + EARLY.ahead : luck.map ?? level;
  if (rarity === 4) {
    if (garb) item.power = pick(cachedPowers(slot, found), rng);
    else { const named = cachedUniques(slot, BASES[base]!.type, found); item.power = named.length > 1 ? pick(named, rng) : named[0]!; item.style = POWERS[item.power].unique!.style; }
  } else if (rarity === 3 || rng() < POWER_ODDS[slot === "weapon" ? "weapon" : "other"][rarity]) item.power = pick(cachedPowers(slot, found), rng);
  return item;
}
const round = (n: number) => (n < 10 ? Math.max(0.1, Math.round(n * 10) / 10) : Math.round(n));
/** What is left of the main values of a worn item. */
export const conditionOf = (i: Item) => 1 - Math.max(0, (i.wear ?? 0) - BALANCE.wearFree) / (100 - BALANCE.wearFree) * (1 - BALANCE.wearLeast);
export const repairCost = (i: Item) => (i.wear ? Math.max(1, Math.round((i.wear / 100) * (14 + i.level * 11) * (1 + i.rarity * 0.5))) : 0);
/** Equipment that was hard to get stays useful: it grows with the hero who carries it, as if it had just been found. */
export function keepUp(i: Item | undefined, level: number) {
  if (!i || i.level >= level) return;
  const b = baseOf(i), hard = (b.type && weaponById(b.type).hard) || (b.garb && garbById(b.garb).hard);
  if (!hard) return;
  const k = growth(level) / growth(i.level);
  for (const id of ["damage", "health", "armor"] as const) if (i.stats[id]) i.stats[id] = round(i.stats[id]! * k);
  for (const a of AFFIXES) if (a.grows && a.id !== "damage" && a.id !== "health" && a.id !== "armor" && i.stats[a.id]) i.stats[a.id] = round(i.stats[a.id]! * k);
  i.level = level;
}
/** The level a hero needs to wear it. */
export const levelFor = (i: Item) => Math.max(1, Math.min(BALANCE.levelMax, i.level) - BALANCE.wearAhead);
/** The smith makes the main values stronger. */
export function statsOf(i: Item): Item["stats"] {
  const k = (1 + BALANCE.upgradeStep * i.up) * conditionOf(i), s = { ...i.stats };
  for (const id of ["damage", "health", "armor"] as const) if (s[id]) s[id] = round(s[id]! * k);
  return s;
}
export const upgradeCost = (i: Item) => ({ gold: Math.round((12 + i.level * 5) * (1 + i.up * 0.6) * (1 + i.rarity * 0.25)), scrap: 2 + i.up * 2 + i.rarity });
export const scrapFor = (i: Item) => RARITIES[i.rarity]!.scrap + i.up;
/** An ordinary find has this rarity once in so many times. */
export const oddsOf = (rarity: number) => Math.round(RARITIES.reduce((n, r) => n + r.weight, 0) / RARITIES[rarity]!.weight);
export const priceOf = (i: Item) => Math.round((30 + i.level * 12) * [1, 1.8, 3.6, 8, 20][i.rarity]!);
export function validItem(x: unknown): x is Item {
  const i = x as Item;
  return !!i && typeof i === "object" && BASES[i.base] !== undefined && RARITIES[i.rarity] !== undefined && Number.isFinite(i.level) && Number.isFinite(i.uid) && !!i.stats && typeof i.stats === "object" && Number.isFinite(i.up) && (i.power === undefined || i.power in POWERS) && (i.power2 === undefined || i.power2 in POWERS) && (i.style === undefined || STYLES[i.style] !== undefined);
}
