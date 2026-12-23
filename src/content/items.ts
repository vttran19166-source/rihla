import type { HeroId } from "./heroes";

export type Slot = "weapon" | "helmet" | "armor" | "gloves" | "belt" | "boots";
export type Rarity = 0 | 1 | 2 | 3 | 4;
export type StatId = "damage" | "health" | "armor" | "power" | "crit" | "critPower" | "haste" | "speed" | "vigor" | "regen" | "skill" | "fortune";
export const SLOTS: Slot[] = ["weapon", "helmet", "armor", "gloves", "belt", "boots"];

/** Ordinary names; the Arabic word is shown with every item, so it is learned along the way. */
export const BASES: { slot: Slot; hero?: HeroId; ar: string; tr: string; names: [string, string, string, string, string] }[] = [
  { slot: "weapon", hero: "wanderer", ar: "سَيْف", tr: "sayf", names: ["Traveler's Scimitar", "Bronze Saber", "Red Steel Blade", "Storm Saber", "Citadel Blade"] },
  { slot: "weapon", hero: "archer", ar: "قَوْس", tr: "qaws", names: ["Reed Bow", "Dune Bow", "Canyon Bow", "Storm Bow", "Citadel Bow"] },
  { slot: "weapon", hero: "breaker", ar: "مِطْرَقَة", tr: "miṭraqa", names: ["Mill Hammer", "Dune Maul", "Quarry Hammer", "Thunder Maul", "Wallbreaker"] },
  { slot: "helmet", ar: "خُوذَة", tr: "khūdha", names: ["Leather Cap", "Bronze Helmet", "Quarry Helmet", "Steel Helmet", "Citadel Helmet"] },
  { slot: "armor", ar: "دِرْع", tr: "dirʿ", names: ["Travel Coat", "Bronze Mail", "Scale Armor", "Steel Plate", "Citadel Plate"] },
  { slot: "gloves", ar: "قُفَّاز", tr: "quffāz", names: ["Work Gloves", "Rider Gloves", "Miner Gloves", "Steel Gauntlets", "Citadel Gauntlets"] },
  { slot: "belt", ar: "حِزَام", tr: "ḥizām", names: ["Rope Belt", "Caravan Belt", "Tool Belt", "Guard Belt", "Citadel Belt"] },
  { slot: "boots", ar: "حِذَاء", tr: "ḥidhāʾ", names: ["Sandals", "Dune Boots", "Climbing Boots", "Storm Boots", "Citadel Boots"] },
];
export const RARITIES: { name: string; color: string; weight: number; affixes: number; strength: number; scrap: number }[] = [
  { name: "Common", color: "#d9cdb8", weight: 60, affixes: 0, strength: 1, scrap: 1 },
  { name: "Fine", color: "#57b663", weight: 28, affixes: 1, strength: 1.06, scrap: 2 },
  { name: "Rare", color: "#3f97e8", weight: 10, affixes: 2, strength: 1.13, scrap: 5 },
  { name: "Epic", color: "#a660e0", weight: 2.6, affixes: 3, strength: 1.21, scrap: 12 },
  { name: "Legendary", color: "#ff9d2e", weight: 0.6, affixes: 3, strength: 1.3, scrap: 30 },
];
/** Extra values. grows: follows the item's level (health, armor); the others are plain percentages. */
export const AFFIXES: { id: StatId; min: number; max: number; grows?: boolean; slots?: Slot[]; text: (n: number) => string }[] = [
  { id: "power", min: 4, max: 11, text: n => `+${n}% damage` },
  { id: "health", min: 9, max: 18, grows: true, text: n => `+${n} health` },
  { id: "armor", min: 6, max: 12, grows: true, slots: ["helmet", "armor", "gloves", "belt", "boots"], text: n => `+${n} armor` },
  { id: "crit", min: 2, max: 6, text: n => `+${n}% critical hits` },
  { id: "critPower", min: 10, max: 28, text: n => `+${n}% critical damage` },
  { id: "haste", min: 3, max: 9, slots: ["weapon", "gloves", "belt"], text: n => `+${n}% attack speed` },
  { id: "speed", min: 3, max: 8, slots: ["boots"], text: n => `+${n}% walking speed` },
  { id: "vigor", min: 8, max: 20, text: n => `+${n}% vigor recovery` },
  { id: "regen", min: 0.6, max: 1.4, grows: true, text: n => `Heals ${n} per second` },
  { id: "skill", min: 5, max: 14, text: n => `+${n}% skill damage` },
  { id: "fortune", min: 6, max: 16, text: n => `+${n}% gold and loot` },
];
export type PowerId = "wave" | "sandstep" | "chain" | "thorns" | "aftershock" | "momentum" | "giant" | "spring" | "coins" | "rush";
/** Every legendary item has one of these. They change how you play; the effect is in core/game.ts. */
export const POWERS: Record<PowerId, { name: string; info: string; slots: Slot[] }> = {
  wave: { name: "of the Fourth Wave", info: "Every 4th basic attack also sends out a cutting wave", slots: ["weapon"] },
  chain: { name: "of Jumping Sparks", info: "Critical hits jump to 2 more raiders", slots: ["weapon", "gloves"] },
  giant: { name: "of the Giant Slayer", info: "+35% damage against captains and leaders", slots: ["weapon", "belt"] },
  aftershock: { name: "of Aftershocks", info: "Skills shake the ground a second time for half damage", slots: ["helmet", "gloves"] },
  thorns: { name: "of the Hedgehog", info: "When you are hit, thorns fly in all directions", slots: ["armor", "helmet"] },
  spring: { name: "of the Hidden Spring", info: "A potion also fills your vigor and shields you for 3 seconds", slots: ["belt", "armor"] },
  sandstep: { name: "of Sand Steps", info: "Dodging leaves a patch of sand that hurts and slows", slots: ["boots"] },
  momentum: { name: "of Momentum", info: "After a dodge, +40% attack speed for 3 seconds", slots: ["boots", "gloves"] },
  coins: { name: "of the Caravan", info: "Picking up gold heals you", slots: ["belt", "boots"] },
  rush: { name: "of the Open Road", info: "Every defeat makes you 4% faster for 4 seconds, up to 40%", slots: ["armor", "boots", "helmet"] },
};
