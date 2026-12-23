import type { HeroId } from "./heroes";
import type { WeaponId } from "./weapons";

export type Slot = "weapon" | "helmet" | "shoulders" | "armor" | "gloves" | "belt" | "legs" | "boots" | "cloak";
export type Rarity = 0 | 1 | 2 | 3 | 4;
export type StatId = "damage" | "health" | "armor" | "power" | "crit" | "critPower" | "haste" | "speed" | "vigor" | "regen" | "skill" | "fortune";
export const SLOTS: Slot[] = ["helmet", "shoulders", "armor", "gloves", "belt", "legs", "boots", "cloak", "weapon"];
export const SLOT_NAMES: Record<Slot, string> = { helmet: "Helmet", shoulders: "Shoulders", armor: "Chest", gloves: "Gloves", belt: "Belt", legs: "Legs", boots: "Boots", cloak: "Cloak", weapon: "Weapon" };

/** Ordinary names, one for each style in styles.ts; the Arabic word is shown with every item, so it is learned along the way.
 *  Never reorder: saved items point to a base by number. */
export const BASES: { slot: Slot; hero?: HeroId; type?: WeaponId; ar: string; tr: string; names: string[] }[] = [
  { slot: "weapon", hero: "wanderer", type: "curved", ar: "سَيْف", tr: "sayf", names: ["Scimitar", "Saber", "Curved Blade", "Sword", "Cleaver", "Light Saber", "Thunder Blade", "Great Saber"] },
  { slot: "weapon", hero: "archer", type: "bow", ar: "قَوْس", tr: "qaws", names: ["Reed Bow", "Horn Bow", "Rider Bow", "Winged Bow", "Heavy Bow", "Bolt Bow", "Bolt Bow", "War Bow"] },
  { slot: "weapon", hero: "breaker", type: "maul", ar: "مِطْرَقَة", tr: "miṭraqa", names: ["Mill Hammer", "Maul", "Pick Hammer", "War Hammer", "Quarry Maul", "Pick Hammer", "Thunder Maul", "Wallbreaker"] },
  { slot: "helmet", ar: "خُوذَة", tr: "khūdha", names: ["Leather Cap", "Pointed Helmet", "Wrapped Helmet", "Plumed Helmet", "Great Helm", "Hood", "Crested Helmet", "Visor Helmet"] },
  { slot: "armor", ar: "دِرْع", tr: "dirʿ", names: ["Coat", "Lamellar Armor", "Mail Shirt", "Mirror Plate", "Heavy Plate", "Scale Armor", "Breastplate", "Lamellar Plate"] },
  { slot: "gloves", ar: "قُفَّاز", tr: "quffāz", names: ["Work Gloves", "Gauntlets", "Riding Gloves", "Gauntlets", "Stone Gauntlets", "Archer Gloves", "Gauntlets", "Gauntlets"] },
  { slot: "belt", ar: "حِزَام", tr: "ḥizām", names: ["Rope Belt", "Guard Belt", "Sash Belt", "Knight Belt", "Tool Belt", "Pouch Belt", "Plate Belt", "Captain Belt"] },
  { slot: "boots", ar: "حِذَاء", tr: "ḥidhāʾ", names: ["Walking Boots", "Guard Boots", "Riding Boots", "Steel Boots", "Heavy Boots", "Quiet Boots", "Steel Boots", "Plate Boots"] },
  { slot: "shoulders", ar: "وَاقِي الْكَتِف", tr: "wāqī l-katif", names: ["Leather Shoulders", "Layered Shoulders", "Shoulder Cape", "Round Shoulders", "Spiked Shoulders", "Layered Shoulders", "Round Shoulders", "Spiked Shoulders"] },
  { slot: "legs", ar: "سِرْوَال", tr: "sirwāl", names: ["Trousers", "Leg Plates", "Mail Leggings", "Leg Plates", "Heavy Leg Plates", "Light Trousers", "Heavy Leg Plates", "Heavy Leg Plates"] },
  { slot: "cloak", ar: "عَبَاءَة", tr: "ʿabāʾa", names: ["Cloak", "Striped Cloak", "Sand Cloak", "Knight Cloak", "Work Cloak", "Wing Cloak", "Banner Cloak", "Royal Cloak"] },
  { slot: "weapon", hero: "guide", type: "spear", ar: "رُمْح", tr: "rumḥ", names: ["Walking Spear", "Guard Spear", "Rider Lance", "Winged Spear", "Broad Spear", "Storm Spear", "Thunder Pike", "Captain Spear"] },
  { slot: "weapon", hero: "assassin", type: "daggers", ar: "خَنْجَر", tr: "khanjar", names: ["Bow and Daggers", "Guard Bow and Daggers", "Rider Bow and Daggers", "Winged Bow and Daggers", "Heavy Bow and Daggers", "Quiet Bow and Daggers", "Thunder Bow and Daggers", "Night Bow and Daggers"] },
  { slot: "weapon", hero: "wanderer", type: "long", ar: "سَيْف طَوِيل", tr: "sayf ṭawīl", names: ["Long Sword", "Guard Sword", "Rider Sword", "Knight Sword", "Broad Sword", "Storm Sword", "Thunder Sword", "Captain Sword"] },
  { slot: "weapon", hero: "wanderer", type: "twin", ar: "سَيْفَانِ", tr: "sayfān", names: ["Twin Scimitars", "Twin Guard Blades", "Twin Rider Blades", "Twin Knight Swords", "Twin Cleavers", "Twin Storm Blades", "Twin Thunder Blades", "Twin Sabers"] },
  { slot: "weapon", hero: "breaker", type: "great", ar: "حُسَام", tr: "ḥusām", names: ["Greatsword", "Guard Greatsword", "Long Greatsword", "Knight Greatsword", "Quarry Greatsword", "Storm Greatsword", "Thunder Greatsword", "Wall Cleaver"] },
  { slot: "weapon", hero: "breaker", type: "axe", ar: "فَأْس", tr: "faʾs", names: ["Wood Axe", "Guard Axe", "Bearded Axe", "Knight Axe", "Quarry Axe", "Storm Axe", "Thunder Axe", "Gate Splitter"] },
  { slot: "weapon", hero: "guide", type: "mace", ar: "دَبُّوس", tr: "dabbūs", names: ["Club and Shield", "Guard Mace and Shield", "Rider Mace and Shield", "Knight Mace and Shield", "Stone Mace and Shield", "Storm Mace and Shield", "Thunder Mace and Shield", "Captain Mace and Shield"] },
  { slot: "weapon", hero: "guide", type: "sling", ar: "مِقْلَاع", tr: "miqlāʿ", names: ["Sling Staff", "Guard Sling Staff", "Rider Sling Staff", "Knight Sling Staff", "Quarry Sling Staff", "Storm Sling Staff", "Thunder Sling Staff", "Siege Sling Staff"] },
  { slot: "weapon", hero: "archer", type: "crossbow", ar: "قَوْس وَنُشَّاب", tr: "qaws wa-nushshāb", names: ["Crossbow", "Guard Crossbow", "Rider Crossbow", "Knight Crossbow", "Heavy Crossbow", "Storm Crossbow", "Thunder Crossbow", "Siege Crossbow"] },
  { slot: "weapon", hero: "archer", type: "shortbow", ar: "قُوَيْس", tr: "quways", names: ["Short Bow", "Guard Short Bow", "Saddle Bow", "Knight Short Bow", "Stout Short Bow", "Storm Short Bow", "Thunder Short Bow", "Tower Short Bow"] },
  { slot: "weapon", hero: "assassin", type: "knives", ar: "سَكَاكِين", tr: "sakākīn", names: ["Throwing Knives", "Guard Knives", "Rider Knives", "Knight Knives", "Heavy Knives", "Quiet Knives", "Thunder Knives", "Night Knives"] },
  { slot: "weapon", hero: "assassin", type: "ring", ar: "حَلْقَة", tr: "ḥalqa", names: ["Ring Blade", "Guard Ring", "Rider Ring", "Knight Ring", "Toothed Ring", "Quiet Ring", "Thunder Ring", "Night Ring"] },
];
export const RARITIES: { name: string; color: string; weight: number; affixes: number; strength: number; scrap: number }[] = [
  { name: "Common", color: "#d9cdb8", weight: 70, affixes: 0, strength: 1, scrap: 1 },
  { name: "Fine", color: "#57b663", weight: 25, affixes: 1, strength: 1.07, scrap: 2 },
  { name: "Rare", color: "#3f97e8", weight: 4.4, affixes: 2, strength: 1.17, scrap: 5 },
  { name: "Epic", color: "#a660e0", weight: 0.5, affixes: 3, strength: 1.33, scrap: 12 },
  { name: "Legendary", color: "#ff9d2e", weight: 0.08, affixes: 4, strength: 1.55, scrap: 30 },
];
/** Extra values. grows: follows the item's level (health, armor); the others are plain percentages. */
export const AFFIXES: { id: StatId; min: number; max: number; grows?: boolean; slots?: Slot[]; text: (n: number) => string }[] = [
  { id: "power", min: 3, max: 8, text: n => `+${n}% damage` },
  { id: "health", min: 6, max: 12, grows: true, text: n => `+${n} health` },
  { id: "armor", min: 4, max: 8, grows: true, slots: ["helmet", "shoulders", "armor", "gloves", "belt", "legs", "boots", "cloak"], text: n => `+${n} armor` },
  { id: "crit", min: 1.5, max: 4, text: n => `+${n}% critical hits` },
  { id: "critPower", min: 7, max: 19, text: n => `+${n}% critical damage` },
  { id: "haste", min: 2, max: 7, slots: ["weapon", "gloves", "belt", "shoulders"], text: n => `+${n}% attack speed` },
  { id: "speed", min: 2, max: 5, slots: ["boots", "legs", "cloak"], text: n => `+${n}% walking speed` },
  { id: "vigor", min: 6, max: 14, text: n => `+${n}% vigor recovery` },
  { id: "regen", min: 0.4, max: 0.95, grows: true, text: n => `Heals ${n} per second` },
  { id: "skill", min: 4, max: 10, text: n => `+${n}% skill damage` },
  { id: "fortune", min: 4, max: 11, text: n => `+${n}% gold and loot` },
];
export type PowerId = "wave" | "sandstep" | "chain" | "thorns" | "aftershock" | "momentum" | "giant" | "spring" | "coins" | "rush";
/** Every legendary item has one of these. They change how you play; the effect is in core/game.ts. */
export const POWERS: Record<PowerId, { name: string; info: string; slots: Slot[] }> = {
  wave: { name: "of the Fourth Wave", info: "Every 4th basic attack also sends out a cutting wave", slots: ["weapon"] },
  chain: { name: "of Jumping Sparks", info: "Critical hits jump to 2 more raiders", slots: ["weapon", "gloves"] },
  giant: { name: "of the Giant Slayer", info: "+35% damage against captains and leaders", slots: ["weapon", "belt"] },
  aftershock: { name: "of Aftershocks", info: "Skills shake the ground a second time for half damage", slots: ["helmet", "gloves", "shoulders"] },
  thorns: { name: "of the Hedgehog", info: "When you are hit, thorns fly in all directions", slots: ["armor", "helmet", "shoulders"] },
  spring: { name: "of the Hidden Spring", info: "A potion also fills your vigor and shields you for 3 seconds", slots: ["belt", "armor", "cloak"] },
  sandstep: { name: "of Sand Steps", info: "Dodging leaves a patch of sand that hurts and slows", slots: ["boots"] },
  momentum: { name: "of Momentum", info: "After a dodge, +40% attack speed for 3 seconds", slots: ["boots", "gloves", "legs"] },
  coins: { name: "of the Caravan", info: "Picking up gold heals you", slots: ["belt", "boots", "legs"] },
  rush: { name: "of the Open Road", info: "Every defeat makes you 4% faster for 4 seconds, up to 40%", slots: ["armor", "boots", "helmet", "cloak"] },
};
