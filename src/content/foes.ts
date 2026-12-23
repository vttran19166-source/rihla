/**
 * What every raider looks like and does. Numbers are multiples of the values in balance.ts.
 * ai: melee = walks up and hits; shoot = keeps its distance; charge = runs in a line; slam = hits a circle;
 * burst = runs in and bursts; guard = blocks half of every hit until its guard is broken.
 */
export interface Foe { id: string; art: string; name: string; /** What it is, in Arabic: the names are learned by meeting them. */ ar: string; hp: number; dmg: number; speed: number; r: number; size: number; ai: "melee" | "shoot" | "charge" | "slam" | "burst" | "guard"; range: number; wind: number; rest: number; weight: number; split?: string }
const ARABIC: Record<string, string> = { tomato: "طَمَاطِم", blueberry: "تُوت", berrylet: "تُوتَة", carrot: "جَزَر", eggplant: "بَاذِنْجَان", pumpkin: "يَقْطِين", potato: "بَطَاطِس", pineapple: "أَنَانَاس", sandgolem: "رَمْل", lemon: "لَيْمُون", orange: "بُرْتُقَال", radish: "فِجْل", onion: "بَصَل", beet: "شَمَنْدَر", sweetpotato: "بَطَاطَا", redgolem: "صَخْر", chili: "فُلْفُل حَارّ", pepper: "فُلْفُل", corn: "ذُرَة", broccoli: "بْرُوكُلِي", bluegolem: "حَجَر", coconut: "جَوْز هِنْد", artichoke: "خُرْشُوف", durian: "دُورِيَان", pumpkinknight: "يَقْطِين", darkgolem: "صَخْر أَسْوَد" };
const F = (id: string, art: string, name: string, ai: Foe["ai"], hp: number, dmg: number, speed: number, size: number, range: number, wind: number, rest: number, weight: number, more: Partial<Foe> = {}): Foe =>
  ({ id, art, name, ar: ARABIC[id] ?? "", ai, hp, dmg, speed, r: 0.3 + size * 0.12, size, range, wind, rest, weight, ...more });

export const FOES: Record<string, Foe> = Object.fromEntries([
  F("tomato", "foe_t0_0a", "Tomato Raider", "melee", 1, 1, 2.6, 0.72, 0.95, 0.42, 0.9, 10),
  F("blueberry", "foe_t0_0b", "Blueberry", "melee", 0.9, 0.8, 3, 0.7, 0.9, 0.36, 0.8, 6, { split: "berrylet" }),
  F("berrylet", "foe_t0_0b", "Little Berry", "melee", 0.3, 0.45, 3.7, 0.42, 0.7, 0.3, 0.8, 0),
  F("carrot", "foe_t0_1a", "Carrot Guard", "guard", 1.5, 1.1, 2.1, 0.88, 1, 0.5, 1, 5),
  F("eggplant", "foe_t0_1b", "Eggplant Runner", "charge", 1.2, 1.5, 2.3, 0.88, 5, 0.75, 1.7, 4),
  F("pumpkin", "foe_t0_2a", "Pumpkin Stomper", "slam", 2.4, 1.7, 1.8, 1.05, 1.6, 0.95, 1.5, 3),
  F("potato", "foe_t0_2b", "Plated Potato", "guard", 2.3, 1.3, 1.8, 1, 1.05, 0.55, 1.1, 4),
  F("pineapple", "foe_t0_3a", "Pineapple Thrower", "shoot", 0.9, 1, 2.2, 0.98, 6, 0.6, 1.7, 5),
  F("sandgolem", "foe_t0_stone", "Sandstone Golem", "slam", 3.6, 2, 1.5, 1.2, 1.8, 1.1, 1.7, 2),
  F("lemon", "foe_t1_0a", "Lemon Bandit", "melee", 0.85, 1, 3.4, 0.78, 1, 0.34, 0.7, 10),
  F("orange", "foe_t1_1a", "Orange Bandit", "charge", 1.1, 1.3, 2.9, 0.84, 5.5, 0.65, 1.5, 6),
  F("radish", "foe_t2_0a", "Radish Scout", "melee", 0.9, 0.95, 3.4, 0.76, 0.95, 0.36, 0.8, 10),
  F("onion", "foe_t2_1a", "Onion Fighter", "guard", 1.6, 1.2, 2.3, 0.86, 1, 0.48, 0.9, 6),
  F("beet", "foe_t2_2a", "Beet Thrower", "shoot", 1.1, 1.15, 2.1, 0.9, 6.5, 0.65, 1.8, 5),
  F("sweetpotato", "foe_t2_3a", "Iron Sweet Potato", "slam", 2.7, 1.8, 1.8, 1.05, 1.7, 0.95, 1.5, 3),
  F("redgolem", "foe_t2_stone", "Canyon Golem", "charge", 3.4, 2, 1.6, 1.25, 5, 1, 2, 2),
  F("chili", "foe_t3_0a", "Chili Spearman", "shoot", 0.95, 1.15, 2.6, 0.86, 7, 0.6, 1.7, 7),
  F("pepper", "foe_t3_1a", "Pepper Knight", "guard", 1.8, 1.25, 2.3, 0.92, 1.05, 0.48, 0.9, 6),
  F("corn", "foe_t3_2a", "Corn Lancer", "charge", 1.4, 1.5, 2.6, 1.05, 6, 0.7, 1.6, 5),
  F("broccoli", "foe_t3_3a", "Broccoli Boxer", "melee", 1.7, 1.2, 2.9, 0.98, 1.05, 0.36, 0.55, 7),
  F("bluegolem", "foe_t3_stone", "Storm Golem", "slam", 3.7, 2.1, 1.6, 1.28, 2, 1.05, 1.6, 2),
  F("coconut", "foe_t4_0a", "Coconut Brute", "melee", 1.6, 1.3, 2.7, 0.95, 1.05, 0.42, 0.8, 8),
  F("artichoke", "foe_t4_1a", "Artichoke Archer", "shoot", 1.2, 1.2, 2.5, 0.92, 7, 0.6, 1.5, 6),
  F("durian", "foe_t4_2a", "Bursting Durian", "burst", 1.1, 2.2, 3.1, 0.92, 1.3, 0.8, 1, 5),
  F("pumpkinknight", "foe_t4_3a", "Pumpkin Knight", "charge", 2.1, 1.6, 2.4, 1.05, 5.5, 0.7, 1.6, 5),
  F("darkgolem", "foe_t4_stone", "Night Golem", "slam", 4.2, 2.2, 1.7, 1.32, 2.1, 1, 1.5, 2),
].map(f => [f.id, f]));

export type BossMove = "slam" | "cone" | "charge" | "volley" | "quake" | "summon" | "leap" | "rings" | "lanes";
export interface Boss { id: string; name: string; ar: string; size: number; speed: number; moves: BossMove[] }
export const BOSSES: Record<string, Boss> = {
  boss0: { id: "boss0", name: "Melon Warlord", ar: "بِطِّيخ", size: 1.75, speed: 2.1, moves: ["cone", "leap", "cone", "summon", "slam", "charge"] },
  boss1: { id: "boss1", name: "Citrus Bandit King", ar: "بُرْتُقَال", size: 1.65, speed: 3, moves: ["charge", "charge", "cone", "volley", "lanes", "cone"] },
  boss2: { id: "boss2", name: "Carrot Chieftain", ar: "جَزَر", size: 1.8, speed: 2.1, moves: ["slam", "quake", "leap", "cone", "summon", "rings"] },
  boss3: { id: "boss3", name: "Pepper General", ar: "فِلْفِل", size: 1.75, speed: 2.5, moves: ["volley", "charge", "lanes", "cone", "rings", "summon"] },
  boss4: { id: "boss4", name: "Eggplant Overlord", ar: "بَاذِنْجَان", size: 1.9, speed: 2.4, moves: ["cone", "quake", "leap", "rings", "charge", "lanes", "summon", "volley"] },
};
export type Trait = "swift" | "stone" | "thorny" | "fiery" | "leader" | "guarded" | "caller" | "bursting";
/** What makes a captain or champion special. */
export const TRAITS: Record<Trait, { name: string; about: string }> = {
  swift: { name: "Swift", about: "moves and strikes faster" }, stone: { name: "Stonehide", about: "takes less damage" }, thorny: { name: "Thorny", about: "shoots thorns when hit" },
  fiery: { name: "Fiery", about: "leaves burning oil behind" }, leader: { name: "Leader", about: "makes raiders nearby stronger" },
  guarded: { name: "Guarded", about: "blocks half until the guard breaks" }, caller: { name: "Calling", about: "calls more raiders when hurt" }, bursting: { name: "Bursting", about: "bursts a moment after the defeat" },
};
