import { T } from "../lang";
import type { StatId } from "./items";

/** Companions that walk along and fight. Two equal ones merge into one with a star more; see docs/GAME_DESIGN.md. */
export type UnitAbility = "stones" | "water" | "whirl" | "swoop" | "volley" | "roar" | "cannon" | "wall" | "pounce" | "stampede";
export type TeamStat = StatId | "healthPart" | "armorPart";
export interface UnitKind { id: string; name: string; ar: string; tr: string; art: string; role: "Fighter" | "Shooter" | "Guard"; about: string; region: number;
  size: number; speed: number; range: number; /** Seconds between attacks. */ pace: number; /** Damage of a hit and health, as a part of the hero's. */ hit: number; health: number; splash?: number;
  passive: [TeamStat, number]; ability: UnitAbility; abilityName: string; abilityInfo: string; cooldown: number }
const U = (u: UnitKind) => u;
export const UNITS: UnitKind[] = [
  U({ id: "slinger", name: "Slinger", ar: "رَامٍ", tr: "rāmin", art: "u_slinger", role: "Shooter", about: "Throws stones from afar.", region: 0, size: 0.84, speed: 4.4, range: 6, pace: 1.1, hit: 0.34, health: 0.6, passive: ["fortune", 8], ability: "stones", abilityName: "Hail of Stones", abilityInfo: "Stones fall on the raiders for 3 seconds and slow them", cooldown: 14 }),
  U({ id: "camel", name: "Camel", ar: "جَمَل", tr: "jamal", art: "camel", role: "Shooter", about: "Carries water, and spits.", region: 0, size: 1.12, speed: 4.6, range: 4.5, pace: 1.6, hit: 0.36, health: 1, passive: ["vigor", 8], ability: "water", abilityName: "Water Bags", abilityInfo: "Heals you and all companions for 22% health", cooldown: 20 }),
  U({ id: "blade", name: "Blindfold Fencer", ar: "مُبَارِز", tr: "mubāriz", art: "u_blade", role: "Fighter", about: "Fights blindfolded and still never misses.", region: 1, size: 0.86, speed: 5.2, range: 1.1, pace: 0.7, hit: 0.36, health: 0.8, passive: ["haste", 4], ability: "whirl", abilityName: "Turning Blade", abilityInfo: "Cuts every raider around him", cooldown: 11 }),
  U({ id: "tortoise", name: "Fort Tortoise", ar: "سُلَحْفَاة", tr: "sulaḥfāh", art: "u_tortoise", role: "Guard", about: "Slow, tough, and carries a cannon.", region: 1, size: 0.98, speed: 3.9, range: 6, pace: 2.4, hit: 0.75, health: 1.7, splash: 1.1, passive: ["healthPart", 4], ability: "cannon", abilityName: "Big Shot", abilityInfo: "One heavy ball that crashes down and stuns", cooldown: 15 }),
  U({ id: "falconer", name: "Falconer", ar: "صَقَّار", tr: "ṣaqqār", art: "u_falconer", role: "Shooter", about: "His falcon finds the weak spot.", region: 2, size: 0.98, speed: 4.6, range: 6.5, pace: 1, hit: 0.38, health: 0.7, passive: ["crit", 2.5], ability: "swoop", abilityName: "Falcon Swoop", abilityInfo: "The falcon strikes up to 6 raiders, one after the other", cooldown: 13 }),
  U({ id: "golem", name: "Moss Golem", ar: "صَخْر", tr: "ṣakhr", art: "u_golem", role: "Guard", about: "A walking rock garden. Raiders go for it first.", region: 2, size: 1.08, speed: 3.9, range: 1.2, pace: 1.5, hit: 0.5, health: 2.4, splash: 0.9, passive: ["armorPart", 5], ability: "wall", abilityName: "Stand Behind Me", abilityInfo: "Shakes the ground; all raiders nearby attack the golem for 5 seconds", cooldown: 16 }),
  U({ id: "crossbow", name: "Crossbowman", ar: "نَشَّاب", tr: "nashshāb", art: "u_crossbow", role: "Shooter", about: "Yawns, aims, hits.", region: 3, size: 0.94, speed: 4.3, range: 7.5, pace: 1.7, hit: 0.72, health: 0.8, passive: ["critPower", 9], ability: "volley", abilityName: "Bolt Volley", abilityInfo: "Seven bolts in a fan, right through everything", cooldown: 13 }),
  U({ id: "tiger", name: "White Tiger", ar: "نَمِر", tr: "namir", art: "u_tiger", role: "Fighter", about: "Fast, quiet and always hungry for fruit.", region: 3, size: 0.86, speed: 6, range: 1.2, pace: 0.75, hit: 0.46, health: 1, passive: ["speed", 3], ability: "pounce", abilityName: "Pounce", abilityInfo: "Jumps on the strongest raider nearby and stuns it", cooldown: 11 }),
  U({ id: "lion", name: "Lion", ar: "أَسَد", tr: "asad", art: "u_lion", role: "Fighter", about: "Nobody stands still when he roars.", region: 4, size: 1.05, speed: 5, range: 1.3, pace: 1.1, hit: 0.72, health: 1.4, splash: 0.8, passive: ["power", 5], ability: "roar", abilityName: "Roar", abilityInfo: "Stuns and hurts all raiders around him", cooldown: 15 }),
  U({ id: "elephant", name: "Tower Elephant", ar: "فِيل", tr: "fīl", art: "elephant", role: "Guard", about: "Brings the clock, and keeps to it.", region: 4, size: 1.35, speed: 3.8, range: 1.5, pace: 1.9, hit: 0.95, health: 2.6, splash: 1.2, passive: ["skill", 6], ability: "stampede", abilityName: "Stampede", abilityInfo: "Runs straight through the raiders and throws them aside", cooldown: 17 }),
];
export const unitById = (id: string) => UNITS.find(u => u.id === id);
export const STARS = 5;
/** Star 1: fights. 2: ability. 3: passive twice as strong. 4: ability much stronger. 5: passive three times as strong, and shorter waits. */
export const starStrength = (star: number) => 1 + 0.38 * (star - 1);
export const passiveTimes = (star: number) => (star >= 5 ? 3 : star >= 3 ? 2 : 1);
export const abilityTimes = (star: number) => (star >= 4 ? 1.8 : 1);
export const waitTimes = (star: number) => (star >= 5 ? 0.75 : 1);
export const STAR_TEXT = ["Fights at your side", "Opens the ability", "Passive ×2", "Ability 80% stronger", "Passive ×3, ability ready 25% sooner"];
const PASSIVE: Partial<Record<TeamStat, string>> = { fortune: "gold and loot", vigor: "stamina recovery", haste: "attack speed", healthPart: T("health"), crit: "critical hits", armorPart: T("armor"), critPower: "critical damage", speed: "walking speed", power: T("damage"), skill: "skill damage" };
export const passiveText = (u: UnitKind, star: number) => `+${u.passive[1] * passiveTimes(star)}% ${PASSIVE[u.passive[0]]} for you`;
