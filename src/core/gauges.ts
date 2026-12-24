import { BALANCE, growth } from "../content/balance";
import { heroById, type Skill } from "../content/heroes";
import { RARITIES, SLOTS, type Slot } from "../content/items";
import type { TeamStat } from "../content/units";
import { WEAPONS, weaponById, type WeaponType } from "../content/weapons";
import { armOf, sheetOf, type HeroSave } from "./hero";
import { baseFor, baseOf, baseOfType, slotOf, statsOf, type Item } from "./items";

/** One bar in a window. part: how full it is, 0 to 1. was: how full it would be with the other item, to show what is won or lost. */
export interface Gauge { name: string; text: string; part: number; was?: number; /** What is won or lost, as a number to read. */ more?: number }
const LEGENDARY = 4, WOBBLE = 1.08;
const middle = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;
const fill = (n: number) => Math.max(0, Math.min(1, n));
const tidy = (n: number) => (Math.abs(n) < 10 ? Math.round(n * 10) / 10 : Math.round(n));

/** The attacks of a type of weapon, one row for each way to fight: from afar and close by. */
const waysOf = (w: WeaponType): Skill[][] => [[w.basic, w.chain] as const, ...(w.near ? [[w.near, w.nearChain ?? []] as const] : [])].map(([first, more]) => [{}, ...more].map(m => ({ ...heroById(w.hero).basic, ...first, ...m })));
/** How hard one attack is on average, how many come in a second, and how far they reach. Two ways to fight count half each, as in strengths.ts. */
export function handling(w: WeaponType) {
  const ways = waysOf(w);
  return { blow: middle(ways.map(s => middle(s.map(k => k.mult * (k.count ?? 1))))), pace: middle(ways.map(s => 1 / middle(s.map(k => k.wind + k.rest)))), reach: Math.max(...ways.flat().map(k => k.range ?? 0)) };
}
const ALL = WEAPONS.map(handling), MOST = { blow: Math.max(...ALL.map(x => x.blow)), pace: Math.max(...ALL.map(x => x.pace)), reach: Math.max(...ALL.map(x => x.reach)) };

/** A full bar: a legendary item of this level, fully improved, without extra values. */
function bestItem(slot: Slot, level: number, base: number, style: number): Item {
  const k = growth(level) * RARITIES[LEGENDARY]!.strength * WOBBLE;
  return { uid: 0, base, level, rarity: LEGENDARY, style, up: BALANCE.upgradeMax, stats: slot === "weapon" ? { damage: BALANCE.weaponDamage * k } : { health: BALANCE.gearHealth * k, armor: BALANCE.gearArmor * k * (slot === "armor" ? 1.5 : 1) } };
}
/** The bars of an item. old: what it is compared with. level: that of the hero. */
export function itemGauges(i: Item, level: number, old?: Item): Gauge[] {
  const slot = slotOf(i), best = statsOf(bestItem(slot, Math.max(level, i.level, old?.level ?? 0), i.base, 0));
  const bar = (name: string, now: number, was: number | undefined, most: number, show = tidy): Gauge => ({ name, text: String(show(now)), part: fill(now / most), ...(was === undefined ? {} : { was: fill(was / most), more: Math.round((show(now) - show(was)) * 10) / 10 }) });
  const s = statsOf(i), o = old && statsOf(old), type = baseOf(i).type;
  if (type) {
    const w = handling(weaponById(type)), v = old && handling(weaponById(baseOf(old).type!)), one = (n: number) => Math.round(n * 10) / 10;
    return [bar("Damage", (s.damage ?? 0) * w.blow, v && (o!.damage ?? 0) * v.blow, best.damage! * MOST.blow), bar("Speed", w.pace, v?.pace, MOST.pace, one), bar("Reach", w.reach, v?.reach, MOST.reach, one)];
  }
  return [bar("Health", s.health ?? 0, o && (o.health ?? 0), best.health!), bar("Armor", s.armor ?? 0, o && (o.armor ?? 0), best.armor!)];
}
/** The bars of a hero. Damage and health are full with the best equipment of this level, the others at the most the rules allow. */
export function heroGauges(h: HeroSave, team: Partial<Record<TeamStat, number>> = {}): Gauge[] {
  // every style at most twice, so that no set counts much
  const s = sheetOf(h, team), arm = armOf(h), blow = handling(arm).blow, best = sheetOf({ ...h, worn: Object.fromEntries(SLOTS.map((x, n) => [x, bestItem(x, h.level, x === "weapon" ? baseOfType(arm.id) : baseFor(h.id, x), n % 8)])) }, team);
  return [
    { name: "Damage", text: String(Math.round(s.damage * blow)), part: fill(s.damage / best.damage) },
    { name: "Health", text: String(s.health), part: fill(s.health / best.health) },
    { name: "Armor", text: `−${Math.round(s.reduction * 100)}%`, part: fill(s.reduction / BALANCE.armorMax) },
    { name: "Critical", text: `${Math.round(s.crit)}%`, part: fill(s.crit / 75) },
    { name: "Speed", text: `+${Math.round(s.haste)}%`, part: fill(s.haste / 80) },
    { name: "Skills", text: `+${Math.round(s.skill)}%`, part: fill(s.skill / 100) },
  ];
}
