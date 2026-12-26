import { BALANCE, growth } from "../content/balance";
import { garbById, garbValue, type GarbId } from "../content/classarmor";
import { heroById, HEROES, RANK_MAX, TALENTS, type HeroId, type Skill, type TalentId } from "../content/heroes";
import { SLOTS, type PowerId, type Slot, type StatId } from "../content/items";
import type { TeamStat } from "../content/units";
import { SET_STEPS, STYLES, type Bonus } from "../content/styles";
import { STARTER, weaponById, type WeaponType } from "../content/weapons";
import type { CraftId } from "../content/crafts";
import type { GadgetId } from "../content/gadgets";
import { craftsOf } from "./crafts";
import { baseFor, baseOf, styleOf, slotOf as slotFor, statsOf, type Item } from "./items";

/** One hero of the player: each class has its own level, equipment and points. */
export interface HeroSave { id: HeroId; level: number; xp: number; worn: Partial<Record<Slot, Item>>; ranks: Record<string, number>; /** How often each skill was used. */ practice: Record<string, number>; talents: Partial<Record<TalentId, number>>; /** Which style is shown in a place, instead of what is worn there; -1 shows nothing. */ look: Partial<Record<Slot, number>>; /** Number in DYES. */ dye: Partial<Record<Slot, number>>; /** Gadgets that are carried, at most three. */ tools: GadgetId[] }
export const newHero = (id: HeroId): HeroSave => ({ id, level: 1, xp: 0, worn: starterGear(id), ranks: {}, practice: {}, talents: {}, look: {}, dye: {}, tools: [] });
/** Everyone starts in plain travelling gear: a weapon, gloves, belt, trousers and boots. The rest has to be found. */
export function starterGear(id: HeroId): HeroSave["worn"] {
  const at = HEROES.findIndex(h => h.id === id), make = (slot: Slot, n: number): Item => ({ uid: 100 + at * 10 + n, base: baseFor(id, slot), level: 1, rarity: 0, style: 0, stats: slot === "weapon" ? { damage: 7 } : { health: 5, armor: 3 }, up: 0 });
  return { weapon: make("weapon", 0), gloves: make("gloves", 1), belt: make("belt", 2), legs: make("legs", 3), boots: make("boots", 4) };
}
/** How many pieces of each style are worn, and which steps of the set bonus that gives. */
export function setsOf(worn: HeroSave["worn"]): { style: number; pieces: number; steps: number }[] {
  const n = new Map<number, number>();
  for (const i of Object.values(worn)) n.set(styleOf(i), (n.get(styleOf(i)) ?? 0) + 1);
  return [...n].map(([style, pieces]) => ({ style, pieces, steps: SET_STEPS.filter(s => pieces >= s).length })).sort((a, b) => b.pieces - a.pieces || a.style - b.style);
}

/** The type of weapon in the hands; without one the hero fights with the plain first type. */
export const armOf = (h: HeroSave): WeaponType => weaponById((h.worn.weapon && baseOf(h.worn.weapon).type) ?? STARTER[h.id]);
export interface Sheet { health: number; damage: number; armor: number; reduction: number; crit: number; critPower: number; haste: number; speed: number; vigor: number; regen: number; skill: number; fortune: number; onDefeat: number; powers: Set<PowerId>; /** Worn class armors and the strength of each passive. */ garbs: Map<GarbId, number>; /** Craftwork, added up. */ craft: Partial<Record<CraftId, number>> }
/** Everything that class, level, equipment and talents add up to. */
export function sheetOf(h: HeroSave, team: Partial<Record<TeamStat, number>> = {}): Sheet {
  const c = heroById(h.id), sum: Record<StatId, number> = { damage: 0, health: 0, armor: 0, power: 0, crit: 0, critPower: 0, haste: 0, speed: 0, vigor: 0, regen: 0, skill: 0, fortune: 0 }, powers = new Set<PowerId>(), garbs = new Map<GarbId, number>();
  for (const slot of SLOTS) {
    const item = h.worn[slot];
    if (!item) continue;
    for (const [k, v] of Object.entries(statsOf(item))) sum[k as StatId] += v;
    if (item.power) powers.add(item.power);
    if (item.power2) powers.add(item.power2);
    const gid = baseOf(item).garb;
    if (gid) { const g = garbById(gid); if (g.hero === h.id) garbs.set(gid, garbValue(g, item.rarity)); }
  }
  const part = { healthPart: 0, armorPart: 0 };
  for (const b of [team as Bonus, ...setsOf(h.worn).flatMap(({ style, steps }) => STYLES[style]!.set.slice(0, steps))]) for (const [k, v] of Object.entries(b) as [keyof Bonus, number][]) { if (k === "healthPart" || k === "armorPart") part[k] += v; else sum[k] += v; }
  sum.armor *= 1 + part.armorPart / 100;
  const craft = craftsOf(h.worn); sum.speed += craft.soles ?? 0; sum.vigor += craft.breath ?? 0;
  const t = (id: TalentId) => h.talents[id] ?? 0;
  return {
    health: Math.round((c.health * (1 + BALANCE.heroHealthPerLevel * (h.level - 1)) + sum.health) * (1 + 0.06 * t("guard") + part.healthPart / 100)),
    damage: Math.max(5, sum.damage) * c.damage * (1 + BALANCE.heroDamagePerLevel * (h.level - 1)) * (1 + sum.power / 100),
    armor: Math.round(sum.armor), reduction: Math.min(BALANCE.armorMax, sum.armor / (sum.armor + BALANCE.armorHalf * growth(h.level))),
    crit: Math.min(75, 5 + sum.crit + 3 * t("edge")), critPower: 60 + sum.critPower, haste: Math.min(80, sum.haste + 4 * t("haste")), speed: Math.min(35, sum.speed),
    vigor: sum.vigor + 12 * t("vigor"), regen: sum.regen, skill: sum.skill, fortune: sum.fortune + 8 * t("fortune"), onDefeat: 0.004 * t("breath") + (craft.mend ?? 0) / 100, powers, garbs, craft,
  };
}
export const xpNeeded = (level: number) => Math.round((BALANCE.xpBase + BALANCE.xpPerLevel * level) * Math.min(78, 16 + level * 8) * Math.min(BALANCE.xpSlow, 1 + level * 0.15));
/** Adds XP; returns how many levels were gained. */
export function gainXp(h: HeroSave, xp: number): number {
  const before = h.level;
  h.xp += xp;
  while (h.level < BALANCE.levelMax && h.xp >= xpNeeded(h.level)) { h.xp -= xpNeeded(h.level); h.level++; }
  if (h.level >= BALANCE.levelMax) h.xp = 0;
  return h.level - before;
}
/** One point per level, for skills (first rank is free once unlocked) and talents. */
export const pointsSpent = (h: HeroSave) => Object.values(h.ranks).reduce((a, b) => a + b, 0) + Object.values(h.talents).reduce((a, b) => a + (b ?? 0), 0);
export const pointsFree = (h: HeroSave) => Math.max(0, h.level - 1 - pointsSpent(h));
export function raiseSkill(h: HeroSave, id: string): boolean {
  const skill = heroById(h.id).skills.find(s => s.id === id), rank = h.ranks[id] ?? 0;
  if (!skill || !pointsFree(h) || rank >= RANK_MAX || h.level < skill.unlock) return false;
  h.ranks[id] = rank + 1; return true;
}
export function raiseTalent(h: HeroSave, id: TalentId): boolean {
  const rank = h.talents[id] ?? 0;
  if (!pointsFree(h) || rank >= RANK_MAX || !TALENTS.some(t => t.id === id)) return false;
  h.talents[id] = rank + 1; return true;
}
/** Steps of practice with a skill, 0 to 5. */
export const practiceOf = (h: HeroSave, id: string) => BALANCE.practice.filter(n => (h.practice[id] ?? 0) >= n).length;
export const skillPower = (h: HeroSave, id: string) => (1 + 0.18 * (h.ranks[id] ?? 0)) * (1 + BALANCE.practicePower * practiceOf(h, id));
export const skillWait = (h: HeroSave, s: Skill) => s.cooldown * (1 - BALANCE.practiceHaste * practiceOf(h, s.id));
/** One number to compare items with: how much damage and toughness the hero has with them. */
export function powerOf(h: HeroSave, item?: Item): number {
  const s = sheetOf(item ? { ...h, worn: { ...h.worn, [slotFor(item)]: item } } : h);
  const hit = s.damage * (1 + (s.crit / 100) * (s.critPower / 100)) * (1 + s.haste / 100) * (1 + s.skill / 250) * (1 + s.vigor / 500) * (1 + s.powers.size * 0.07) * (1 + s.garbs.size * 0.08);
  return Math.round(Math.sqrt(hit * (s.health / (1 - s.reduction)) * (1 + s.speed / 200)) * 4);
}
