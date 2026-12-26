/**
 * What every raider looks like and does. Numbers are multiples of the values in balance.ts.
 * ai: melee = walks up and hits; shoot = keeps its distance; charge = runs in a line; slam = hits a circle;
 * burst = runs in and bursts; guard = blocks half of every hit until its guard is broken.
 */
export type Trick = "shield" | "crash" | "ring" | "roll" | "lob" | "dig" | "thief" | "twice" | "call" | "layers" | "puddle" | "fling" | "rocks" | "hot" | "cover" | "pop" | "combo" | "storm" | "shell" | "arrows" | "wild" | "crumble" | "hop" | "fan" | "hunt" | "mend" | "keep" | "grab" | "pair" | "poison" | "tears" | "syrup";
export interface Foe { id: string; art: string; name: string; /** What it is, in Arabic: the names are learned by meeting them. */ ar: string; hp: number; dmg: number; speed: number; r: number; size: number; ai: "melee" | "shoot" | "charge" | "slam" | "burst" | "guard"; range: number; wind: number; rest: number; weight: number; split?: string; /** How it moves in a fight. flank: comes around the side; dart: hits and jumps back out of reach. */ gait?: "flank" | "dart"; /** What only this raider does: see core/tricks.ts. */ trick?: Trick; /** The same in one line, for the player. */ about?: string }
const ARABIC: Record<string, string> = { tomato: "طَمَاطِم", blueberry: "تُوت", berrylet: "تُوتَة", carrot: "جَزَر", melon: "بِطِّيخ", eggplant: "بَاذِنْجَان", pumpkin: "يَقْطِين", potato: "بَطَاطِس", pineapple: "أَنَانَاس", sandgolem: "رَمْل", lemon: "لَيْمُون", orange: "بُرْتُقَال", radish: "فِجْل", onion: "بَصَل", beet: "شَمَنْدَر", sweetpotato: "بَطَاطَا", redgolem: "صَخْر", chili: "فُلْفُلٌ حَارّ", pepper: "فُلْفُل", corn: "ذُرَة", broccoli: "بْرُوكُلِي", bluegolem: "حَجَر", coconut: "جَوْزُ هِنْد", artichoke: "خُرْشُوف", durian: "دُورِيَان", pumpkinknight: "يَقْطِين", darkgolem: "صَخْرٌ أَسْوَد", pebble: "حَصَاة", lime: "لَيْمُونٌ أَخْضَر", cherry: "كَرَز", greentomato: "طَمَاطِمُ خَضْرَاء", garlic: "ثُوم", zucchini: "كُوسَة", turnip: "لِفْت", redonion: "بَصَلٌ أَحْمَر", date: "تَمْر" };
const F = (id: string, art: string, name: string, ai: Foe["ai"], hp: number, dmg: number, speed: number, size: number, range: number, wind: number, rest: number, weight: number, more: Partial<Foe> = {}): Foe =>
  ({ id, art, name, ar: ARABIC[id] ?? "", ai, hp, dmg, speed, r: 0.3 + size * 0.12, size, range, wind, rest, weight, ...more });

export const FOES: Record<string, Foe> = Object.fromEntries([
  F("tomato", "foe_t0_0a", "Tomato Raider", "melee", 1, 1, 2.6, 0.72, 0.95, 0.42, 0.9, 10, { trick: "hop", about: "Jumps at you from a few steps away. Step out of the circle." }),
  F("blueberry", "foe_t0_0b", "Blueberry", "melee", 0.9, 0.8, 3, 0.7, 0.9, 0.36, 0.8, 6, { split: "berrylet", about: "Splits into two little berries." }),
  F("berrylet", "foe_t0_0b", "Little Berry", "melee", 0.3, 0.45, 3.7, 0.42, 0.7, 0.3, 0.8, 0),
  F("carrot", "foe_t0_1a", "Carrot Guard", "guard", 1.5, 1.1, 2.1, 0.88, 1, 0.5, 1, 5, { trick: "shield", about: "Its shield stops hits from the front. Go around it." }),
  F("eggplant", "foe_t0_1b", "Eggplant Runner", "charge", 1.2, 1.5, 2.3, 0.88, 5, 0.75, 1.7, 4, { trick: "crash", about: "Runs until something stops it. A wall makes it dizzy." }),
  F("pumpkin", "foe_t0_2a", "Pumpkin Stomper", "slam", 2.4, 1.7, 1.8, 1.05, 1.6, 0.95, 1.5, 3, { trick: "ring", about: "After the stomp comes a second, wider ring. Step in close." }),
  F("potato", "foe_t0_2b", "Plated Potato", "guard", 2.3, 1.3, 1.8, 1, 1.05, 0.55, 1.1, 4, { trick: "roll", about: "Rolls up into a ball and bounces off the walls." }),
  F("pineapple", "foe_t0_3a", "Pineapple Thrower", "shoot", 0.9, 1, 2.2, 0.98, 6, 0.6, 1.7, 5, { trick: "lob", about: "Throws a pineapple that bursts where it lands." }),
  F("melon", "foe_t0_3b", "Melon Spitter", "shoot", 1.4, 1, 2, 1, 4.6, 0.75, 2, 5, { trick: "fan", about: "Spits five seeds at once. Stand between them." }),
  F("sandgolem", "foe_t0_stone", "Sandstone Golem", "slam", 3.6, 2, 1.5, 1.2, 1.8, 1.1, 1.7, 2, { trick: "dig", about: "Digs into the sand and comes up under you." }),
  F("lemon", "foe_t1_0a", "Lemon Bandit", "melee", 0.85, 1, 3.4, 0.78, 1, 0.34, 0.7, 10, { trick: "thief", gait: "flank", about: "Comes from the side, takes some of your gold and runs. Catch it to get the gold back." }),
  F("orange", "foe_t1_1a", "Orange Bandit", "charge", 1.1, 1.3, 2.9, 0.84, 5.5, 0.65, 1.5, 6, { trick: "twice", about: "Charges twice, and turns after you the second time." }),
  F("radish", "foe_t2_0a", "Radish Scout", "melee", 0.9, 0.95, 3.4, 0.76, 0.95, 0.36, 0.8, 10, { trick: "call", gait: "dart", about: "Calls the next group when it sees you. Hits and jumps back." }),
  F("onion", "foe_t2_1a", "Onion Fighter", "melee", 2, 1.2, 2.3, 0.86, 1, 0.48, 0.9, 6, { trick: "layers", about: "Loses its layers one by one and gets faster." }),
  F("beet", "foe_t2_2a", "Beet Thrower", "shoot", 1.1, 1.15, 2.1, 0.9, 6.5, 0.65, 1.8, 5, { trick: "puddle", about: "Its juice leaves puddles that slow you." }),
  F("sweetpotato", "foe_t2_3a", "Iron Sweet Potato", "slam", 2.7, 1.8, 1.8, 1.05, 1.7, 0.95, 1.5, 3, { trick: "fling", about: "Its stomp throws you far back." }),
  F("redgolem", "foe_t2_stone", "Canyon Golem", "charge", 3.4, 2, 1.6, 1.25, 5, 1, 2, 2, { trick: "rocks", about: "Rocks fall where its charge ends." }),
  F("chili", "foe_t3_0a", "Chili Spearman", "shoot", 0.95, 1.15, 2.6, 0.86, 7, 0.6, 1.7, 7, { trick: "hot", about: "Its spears leave a hot spot on the ground." }),
  F("pepper", "foe_t3_1a", "Pepper Knight", "guard", 1.8, 1.25, 2.3, 0.92, 1.05, 0.48, 0.9, 6, { trick: "cover", about: "Its shield stops your arrows for everyone behind it." }),
  F("corn", "foe_t3_2a", "Corn Lancer", "charge", 1.4, 1.5, 2.6, 1.05, 6, 0.7, 1.6, 5, { trick: "pop", about: "Pops when it is hurt: popcorn flies all around." }),
  F("broccoli", "foe_t3_3a", "Broccoli Boxer", "melee", 1.7, 0.95, 2.9, 0.98, 1.05, 0.36, 1.5, 7, { trick: "combo", gait: "flank", about: "Comes from the side: three quick punches in a row, then a pause." }),
  F("bluegolem", "foe_t3_stone", "Storm Golem", "slam", 3.7, 2.1, 1.6, 1.28, 2, 1.05, 1.6, 2, { trick: "storm", about: "Lightning strikes after its stomp." }),
  F("coconut", "foe_t4_0a", "Coconut Brute", "melee", 1.6, 1.3, 2.7, 0.95, 1.05, 0.42, 0.8, 8, { trick: "shell", about: "A hard shell. Crack it, then it is weak." }),
  F("artichoke", "foe_t4_1a", "Artichoke Archer", "shoot", 1.2, 1.2, 2.5, 0.92, 7, 0.6, 1.5, 6, { trick: "arrows", about: "Jumps back and shoots three arrows in a row." }),
  F("durian", "foe_t4_2a", "Bursting Durian", "burst", 1.1, 2.2, 3.1, 0.92, 1.3, 0.8, 1, 5, { about: "Runs up to you and bursts." }),
  F("pumpkinknight", "foe_t4_3a", "Pumpkin Knight", "charge", 2.1, 1.6, 2.4, 1.05, 5.5, 0.7, 1.6, 5, { trick: "wild", about: "Loses its armor at half health and gets wild." }),
  F("darkgolem", "foe_t4_stone", "Night Golem", "slam", 4.2, 2.2, 1.7, 1.32, 2.1, 1, 1.5, 2, { split: "pebble", trick: "crumble", about: "Breaks into three small stones." }),
  F("pebble", "foe_t4_stone", "Small Stone", "melee", 0.28, 0.42, 3, 0.55, 0.75, 0.34, 0.9, 0),
  // raiders that a party beats together: see GUESTS and core/team.ts
  F("lime", "foe_x_lime", "Lime Sneak", "melee", 0.8, 1.15, 4.7, 0.7, 0.95, 0.4, 1.1, 6, { trick: "hunt", gait: "dart", about: "Leaps over everyone to the weakest: an Archer or a Support. One hit from a friend stops it." }),
  F("cherry", "foe_x_cherry", "Cherry Twin", "melee", 1.25, 1.35, 3, 0.62, 0.9, 0.38, 0.9, 6, { trick: "pair", about: "Two on one rope. The one left standing soon helps the other up, so beat both quickly." }),
  F("greentomato", "foe_x_greentomato", "Green Tomato", "melee", 1.5, 0.7, 2.7, 0.76, 0.95, 0.45, 1.2, 6, { trick: "poison", about: "Its hit poisons you: your health runs out slowly. Bandages or a potion stop it." }),
  F("garlic", "foe_x_garlic", "Garlic Helper", "shoot", 0.9, 0.55, 2.4, 0.8, 5.5, 0.6, 1.9, 6, { trick: "mend", about: "Stands at the back and bandages the others. Reach it first, or stun it while it does." }),
  F("zucchini", "foe_x_zucchini", "Zucchini Catcher", "melee", 1.8, 0.9, 2.2, 0.92, 1, 0.5, 1.2, 5, { trick: "grab", about: "Throws a rope and holds you. A hit from a friend frees you at once, or three of your own." }),
  F("turnip", "foe_x_turnip", "Turnip Bodyguard", "guard", 1.7, 1, 2, 1, 1.05, 0.55, 1.1, 5, { trick: "keep", about: "While its guard holds, it takes most of every hit on those around it. Break it first." }),
  F("redonion", "foe_x_redonion", "Red Onion", "shoot", 1.3, 0.75, 2.3, 0.82, 6.5, 0.4, 1.7, 6, { trick: "tears", about: "Brings tears to your eyes: you only see what is close. Stay with a friend and it passes sooner." }),
  F("date", "foe_x_date", "Sticky Date", "melee", 2, 0.9, 2.2, 0.94, 1, 0.5, 1.1, 5, { trick: "syrup", about: "Its syrup glues your skills and gadget. Every basic hit shakes some of it off." }),
].map(f => [f.id, f]));

/** They join groups on every map from this level on, more of them in a party. n: how many come together. The newest ones come most. */
export const GUESTS: { id: string; from: number; n: number }[] = [{ id: "lime", from: 4, n: 2 }, { id: "cherry", from: 5, n: 2 }, { id: "greentomato", from: 7, n: 1 }, { id: "garlic", from: 9, n: 1 }, { id: "zucchini", from: 11, n: 1 }, { id: "turnip", from: 13, n: 1 }, { id: "redonion", from: 16, n: 1 }, { id: "date", from: 19, n: 1 }];

export type BossMove = "slam" | "cone" | "charge" | "quake" | "summon" | "leap" | "rings" | "lanes" | "spit" | "roll" | "slices" | "squirt" | "peel" | "burrow" | "rows" | "breath" | "embers" | "vines" | "fruit" | "swell" | "gloss";
/** Moves that belong to one kind of fruit or vegetable: seconds of warning, and the name that is shown. The rules are in core/leaders.ts. */
export const MOVES: Partial<Record<BossMove, { wait: number; name: string }>> = {
  spit: { wait: 0.8, name: "Spits seeds!" }, roll: { wait: 0.9, name: "Rolls!" },
  slices: { wait: 1, name: "Orange slices!" }, squirt: { wait: 0.85, name: "Squirts juice!" }, peel: { wait: 0.7, name: "Throws peel!" },
  burrow: { wait: 0.95, name: "Into the earth!" }, rows: { wait: 0.8, name: "Carrots grow!" },
  breath: { wait: 0.95, name: "Hot breath!" }, embers: { wait: 0.9, name: "Hot rain!" },
  vines: { wait: 1, name: "Vines!" }, fruit: { wait: 0.9, name: "Falling fruit!" }, swell: { wait: 1, name: "Swells up!" }, gloss: { wait: 0.6, name: "Arrows bounce off!" },
};
export interface Boss { id: string; name: string; ar: string; size: number; speed: number; /** Health and damage, as a multiple of the values in balance.ts. Heroes outgrow health, so it rises from region to region; a plain hit takes about two fifths of the health of a hero of the right level. */ hp: number; dmg: number; /** Shown when the fight starts. */ hint: string; moves: BossMove[] }
export const BOSSES: Record<string, Boss> = {
  boss0: { id: "boss0", name: "Melon Warlord", ar: "بِطِّيخ", size: 1.75, speed: 2.1, hp: 2.5, dmg: 2.5, hint: "Crack the hard rind first", moves: ["spit", "cone", "leap", "roll", "summon", "cone", "slam"] },
  boss1: { id: "boss1", name: "Citrus Bandit King", ar: "بُرْتُقَال", size: 1.65, speed: 3, hp: 3, dmg: 3, hint: "Weapons do not hurt him. Tell him what he points at", moves: ["charge", "charge", "slices", "peel", "cone", "squirt"] },
  boss2: { id: "boss2", name: "Carrot Chieftain", ar: "جَزَر", size: 1.8, speed: 2.1, hp: 3.9, dmg: 2.7, hint: "Weapons do not hurt him. Answer him in Arabic", moves: ["burrow", "rows", "slam", "summon", "burrow", "cone", "quake"] },
  boss3: { id: "boss3", name: "Pepper General", ar: "فِلْفِل", size: 1.75, speed: 2.5, hp: 3.6, dmg: 2.1, hint: "Weapons do not hurt him. Call the camel with the water", moves: ["breath", "charge", "lanes", "embers", "cone", "rings", "summon"] },
  boss4: { id: "boss4", name: "Eggplant Overlord", ar: "بَاذِنْجَان", size: 1.9, speed: 2.4, hp: 6.2, dmg: 1.7, hint: "Weapons do not hurt him. Open the right gate", moves: ["cone", "vines", "leap", "fruit", "charge", "swell", "gloss", "summon"] },
};
export type Trait = "swift" | "stone" | "thorny" | "fiery" | "leader" | "guarded" | "caller" | "bursting";
/** What makes a captain or champion special. */
export const TRAITS: Record<Trait, { name: string; about: string }> = {
  swift: { name: "Swift", about: "moves and strikes faster" }, stone: { name: "Stonehide", about: "takes less damage" }, thorny: { name: "Thorny", about: "shoots thorns when hit" },
  fiery: { name: "Fiery", about: "leaves burning oil behind" }, leader: { name: "Leader", about: "makes raiders nearby stronger" },
  guarded: { name: "Guarded", about: "blocks half until the guard breaks" }, caller: { name: "Calling", about: "calls more raiders when hurt" }, bursting: { name: "Bursting", about: "bursts a moment after the defeat" },
};
