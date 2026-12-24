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
  { slot: "weapon", hero: "wanderer", type: "double", ar: "سَيْف بِنَصْلَيْنِ", tr: "sayf bi-naṣlayn", names: ["Double Blade", "Guard Double Blade", "Rider Double Blade", "Knight Double Blade", "Broad Double Blade", "Storm Double Blade", "Thunder Double Blade", "Captain Double Blade"] },
  { slot: "weapon", hero: "archer", type: "javelin", ar: "مِزْرَاق", tr: "mizrāq", names: ["Javelins", "Guard Javelins", "Rider Javelins", "Knight Javelins", "Heavy Javelins", "Storm Javelins", "Thunder Javelins", "Tower Javelins"] },
  { slot: "weapon", hero: "breaker", type: "flail", ar: "كُرَة وَسِلْسِلَة", tr: "kura wa-silsila", names: ["Chain Ball", "Guard Chain Ball", "Rider Chain Ball", "Knight Chain Ball", "Quarry Chain Ball", "Storm Chain Ball", "Thunder Chain Ball", "Siege Chain Ball"] },
  { slot: "weapon", hero: "guide", type: "crook", ar: "عَصَا الرَّاعِي", tr: "ʿaṣā r-rāʿī", names: ["Shepherd's Crook", "Guard Crook", "Rider Crook", "Knight Crook", "Stone Crook", "Storm Crook", "Thunder Crook", "Captain Crook"] },
  { slot: "weapon", hero: "assassin", type: "sickles", ar: "مِنْجَلَانِ", tr: "minjalān", names: ["Twin Sickles", "Guard Sickles", "Rider Sickles", "Knight Sickles", "Heavy Sickles", "Quiet Sickles", "Thunder Sickles", "Night Sickles"] },
  { slot: "weapon", hero: "wanderer", type: "ribbon", ar: "سَيْف مَرِن", tr: "sayf marin", names: ["Ribbon Sword", "Guard Ribbon Sword", "Rider Ribbon Sword", "Knight Ribbon Sword", "Heavy Ribbon Sword", "Storm Ribbon Sword", "Thunder Ribbon Sword", "Captain Ribbon Sword"] },
  { slot: "weapon", hero: "archer", type: "repeater", ar: "نُشَّاب مُتَتَابِع", tr: "nushshāb mutatābiʿ", names: ["Repeating Crossbow", "Guard Repeating Crossbow", "Rider Repeating Crossbow", "Knight Repeating Crossbow", "Heavy Repeating Crossbow", "Storm Repeating Crossbow", "Thunder Repeating Crossbow", "Captain Repeating Crossbow"] },
  { slot: "weapon", hero: "breaker", type: "pick", ar: "مِعْوَل", tr: "miʿwal", names: ["Quarry Pick", "Guard Quarry Pick", "Rider Quarry Pick", "Knight Quarry Pick", "Heavy Quarry Pick", "Storm Quarry Pick", "Thunder Quarry Pick", "Captain Quarry Pick"] },
  { slot: "weapon", hero: "guide", type: "standard", ar: "رَايَة الْقَافِلَة", tr: "rāyat al-qāfila", names: ["Caravan Standard", "Guard Caravan Standard", "Rider Caravan Standard", "Knight Caravan Standard", "Heavy Caravan Standard", "Storm Caravan Standard", "Thunder Caravan Standard", "Captain Caravan Standard"] },
  { slot: "weapon", hero: "assassin", type: "dart", ar: "حَبْل وَخَنْجَر", tr: "ḥabl wa-khanjar", names: ["Rope Dart", "Guard Rope Dart", "Rider Rope Dart", "Knight Rope Dart", "Heavy Rope Dart", "Storm Rope Dart", "Thunder Rope Dart", "Captain Rope Dart"] },
  { slot: "weapon", hero: "wanderer", type: "needle", ar: "سَيْف الطَّعْن", tr: "sayf aṭ-ṭaʿn", names: ["Thrusting Sword", "Guard Thrusting Sword", "Rider Thrusting Sword", "Knight Thrusting Sword", "Heavy Thrusting Sword", "Storm Thrusting Sword", "Thunder Thrusting Sword", "Captain Thrusting Sword"] },
  { slot: "weapon", hero: "archer", type: "greatbow", ar: "قَوْس كَبِير", tr: "qaws kabīr", names: ["Great Bow", "Guard Great Bow", "Rider Great Bow", "Knight Great Bow", "Heavy Great Bow", "Storm Great Bow", "Thunder Great Bow", "Captain Great Bow"] },
  { slot: "weapon", hero: "breaker", type: "fists", ar: "قَبْضَتَانِ", tr: "qabḍatān", names: ["Stone Fists", "Guard Stone Fists", "Rider Stone Fists", "Knight Stone Fists", "Heavy Stone Fists", "Storm Stone Fists", "Thunder Stone Fists", "Captain Stone Fists"] },
  { slot: "weapon", hero: "guide", type: "waterpole", ar: "عَصَا الْمَاء", tr: "ʿaṣā l-māʾ", names: ["Water Pole", "Guard Water Pole", "Rider Water Pole", "Knight Water Pole", "Heavy Water Pole", "Storm Water Pole", "Thunder Water Pole", "Captain Water Pole"] },
  { slot: "weapon", hero: "assassin", type: "claws", ar: "نَصْلَانِ", tr: "naṣlān", names: ["Hand Blades", "Guard Hand Blades", "Rider Hand Blades", "Knight Hand Blades", "Heavy Hand Blades", "Storm Hand Blades", "Thunder Hand Blades", "Captain Hand Blades"] },
  { slot: "weapon", hero: "breaker", type: "ram", ar: "مِدَكّ", tr: "midakk", names: ["Battering Ram", "Guard Battering Ram", "Rider Battering Ram", "Knight Battering Ram", "Heavy Battering Ram", "Storm Battering Ram", "Thunder Battering Ram", "Captain Battering Ram"] },
  { slot: "weapon", hero: "assassin", type: "jars", ar: "جِرَار الْفُلْفُل", tr: "jirār al-fulful", names: ["Pepper Jars", "Guard Pepper Jars", "Rider Pepper Jars", "Knight Pepper Jars", "Heavy Pepper Jars", "Storm Pepper Jars", "Thunder Pepper Jars", "Captain Pepper Jars"] },
  { slot: "weapon", hero: "guide", type: "net", ar: "رُمْح وَشَبَكَة", tr: "rumḥ wa-shabaka", names: ["Spear and Net", "Guard Spear and Net", "Rider Spear and Net", "Knight Spear and Net", "Heavy Spear and Net", "Storm Spear and Net", "Thunder Spear and Net", "Captain Spear and Net"] },
  { slot: "weapon", hero: "archer", type: "cord", ar: "قَوْس الْحِبَال", tr: "qaws al-ḥibāl", names: ["Cord Bow", "Guard Cord Bow", "Rider Cord Bow", "Knight Cord Bow", "Heavy Cord Bow", "Storm Cord Bow", "Thunder Cord Bow", "Captain Cord Bow"] },
  { slot: "weapon", hero: "wanderer", type: "buckler", ar: "سَيْف وَتُرْس", tr: "sayf wa-turs", names: ["Sword and Buckler", "Guard Sword and Buckler", "Rider Sword and Buckler", "Knight Sword and Buckler", "Heavy Sword and Buckler", "Storm Sword and Buckler", "Thunder Sword and Buckler", "Captain Sword and Buckler"] },
  { slot: "weapon", hero: "archer", type: "fan", ar: "قَوْس الْمِرْوَحَة", tr: "qaws al-mirwaḥa", names: ["Fan Crossbow", "Guard Fan Crossbow", "Rider Fan Crossbow", "Knight Fan Crossbow", "Heavy Fan Crossbow", "Storm Fan Crossbow", "Thunder Fan Crossbow", "Captain Fan Crossbow"] },
  { slot: "weapon", hero: "assassin", type: "longknife", ar: "سِكِّين طَوِيلَة", tr: "sikkīn ṭawīla", names: ["Long Knife", "Guard Long Knife", "Rider Long Knife", "Knight Long Knife", "Heavy Long Knife", "Storm Long Knife", "Thunder Long Knife", "Captain Long Knife"] },
  { slot: "weapon", hero: "breaker", type: "millstone", ar: "حَجَر الرَّحَى", tr: "ḥajar ar-raḥā", names: ["Millstones", "Guard Millstones", "Rider Millstones", "Knight Millstones", "Heavy Millstones", "Storm Millstones", "Thunder Millstones", "Captain Millstones"] },
  { slot: "weapon", hero: "wanderer", type: "sheath", ar: "سَيْف وَغِمْد", tr: "sayf wa-ghimd", names: ["Sheathed Sword", "Guard Sheathed Sword", "Rider Sheathed Sword", "Knight Sheathed Sword", "Heavy Sheathed Sword", "Storm Sheathed Sword", "Thunder Sheathed Sword", "Captain Sheathed Sword"] },
  { slot: "weapon", hero: "guide", type: "tower", ar: "تُرْس كَبِير", tr: "turs kabīr", names: ["Tower Shield", "Guard Tower Shield", "Rider Tower Shield", "Knight Tower Shield", "Heavy Tower Shield", "Storm Tower Shield", "Thunder Tower Shield", "Captain Tower Shield"] },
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
  { id: "vigor", min: 6, max: 14, text: n => `+${n}% stamina recovery` },
  { id: "regen", min: 0.4, max: 0.95, grows: true, text: n => `Heals ${n} per second` },
  { id: "skill", min: 4, max: 10, text: n => `+${n}% skill damage` },
  { id: "fortune", min: 4, max: 11, text: n => `+${n}% gold and loot` },
];
export type PowerId = "wave" | "sandstep" | "chain" | "thorns" | "aftershock" | "momentum" | "giant" | "spring" | "coins" | "rush"
  | "cold" | "embers" | "whirl" | "hunter" | "bulwark" | "shade" | "deflect" | "echo" | "feast" | "landing" | "falling" | "second" | "gust" | "saddle" | "duel" | "crowd" | "leech" | "rising" | "absorb" | "twice" | "net" | "fist" | "ripe" | "soft" | "seeds" | "calm" | "hand" | "nut" | "company" | "lungs" | UniqueId;
/** Abilities that only one item in the game has. */
export type UniqueId = "u-crescent" | "u-road" | "u-streams" | "u-mountain" | "u-forge" | "u-mill" | "u-anchor" | "u-gate" | "u-quarry" | "u-falcon" | "u-siege" | "u-locust" | "u-dusk" | "u-palm" | "u-moons" | "u-watch" | "u-caravan" | "u-fort" | "u-smith" | "u-pouch" | "u-goat" | "u-dune" | "u-night" | "u-winds" | "u-reeds" | "u-landslide" | "u-herder" | "u-harvest" | "u-champion" | "u-evening" | "u-valley" | "u-eddy" | "u-strings" | "u-wings"
  | "u-bend" | "u-hail" | "u-miner" | "u-camp" | "u-kite" | "u-bee" | "u-horizon" | "u-quake" | "u-well" | "u-cat" | "u-opener" | "u-spice" | "u-fisher" | "u-rope" | "u-answer" | "u-flock" | "u-word" | "u-oldmill" | "u-dawn" | "u-wall" | "u-breeze" | "u-wood" | "u-anvil" | "u-cloud" | "u-goodbye" | "u-pendulum";
export interface Power { name: string; info: string; slots: Slot[]; /** Only found after the Green Oasis. */ late?: boolean; /** Only on this one named item: which kind of weapon, its Arabic name and its style. */ unique?: { type?: WeaponId; ar: string; tr: string; style: number } }
/** What sets an item apart. Rare items sometimes have one, epic items always; a legendary item is one of the named ones at the end.
 *  They change how you play; the effect is in core/game.ts. Append only: saved items name them. */
export const POWERS: Record<PowerId, Power> = {
  wave: { name: "of the Fourth Wave", info: "Every 4th basic attack also sends out a cutting wave", slots: ["weapon"] },
  chain: { name: "of Jumping Sparks", info: "Critical hits jump to 2 more raiders", slots: ["weapon", "gloves"] },
  giant: { name: "of the Giant Slayer", info: "+35% damage against captains and leaders", slots: ["weapon", "belt"] },
  aftershock: { name: "of Aftershocks", info: "Skills shake the ground a second time for half damage", slots: ["helmet", "gloves", "shoulders"] },
  thorns: { name: "of the Hedgehog", info: "When you are hit, thorns fly in all directions", slots: ["armor", "helmet", "shoulders"] },
  spring: { name: "of the Hidden Spring", info: "A potion also fills your stamina and shields you for 3 seconds", slots: ["belt", "armor", "cloak"] },
  sandstep: { name: "of Sand Steps", info: "Dodging leaves a patch of sand that hurts and slows", slots: ["boots"] },
  momentum: { name: "of Momentum", info: "After a dodge, +40% attack speed for 3 seconds", slots: ["boots", "gloves", "legs"] },
  coins: { name: "of the Caravan", info: "Picking up gold heals you", slots: ["belt", "boots", "legs"] },
  rush: { name: "of the Open Road", info: "Every defeat makes you 4% faster for 4 seconds, up to 40%", slots: ["armor", "boots", "helmet", "cloak"] },
  cold: { name: "of the Deep Well", info: "Basic attacks slow raiders by 25%", slots: ["weapon", "gloves"] },
  embers: { name: "of Embers", info: "Critical hits set raiders on fire", slots: ["weapon", "gloves"] },
  whirl: { name: "of the Whirlwind", info: "Every 6th basic attack also cuts everything around you", slots: ["weapon", "shoulders"] },
  hunter: { name: "of the Hunter", info: "+30% damage to raiders below a third of their health", slots: ["weapon", "helmet", "cloak"] },
  bulwark: { name: "of the Bulwark", info: "You take 25% less damage while you stand still", slots: ["armor", "legs", "shoulders"] },
  shade: { name: "of the Palm Shade", info: "Below a third of your health you recover 2.5% per second", slots: ["cloak", "helmet", "armor"] },
  deflect: { name: "of the Turned Blade", info: "One hit in six does nothing to you", slots: ["gloves", "shoulders", "armor"] },
  echo: { name: "of the Echo", info: "One skill in four is ready again at once", slots: ["helmet", "belt", "gloves"] },
  feast: { name: "of the Feast", info: "Every 8th defeat heals 12% of your health", slots: ["belt", "legs", "armor"] },
  landing: { name: "of the Hard Landing", info: "A dodge ends with a blow that shakes the ground", slots: ["boots", "legs"] },
  falling: { name: "of Falling Stones", info: "In a fight, a stone falls on the nearest raider every 4 seconds", slots: ["shoulders", "helmet"] },
  second: { name: "of the Second Breath", info: "Once per map, a deadly hit leaves you with 40% health instead", slots: ["armor", "cloak"] },
  gust: { name: "of the East Wind", info: "A perfect dodge makes all skills ready", slots: ["boots", "cloak"] },
  saddle: { name: "of the Saddlebag", info: "You carry 2 more potions", slots: ["belt", "legs"] },
  duel: { name: "of the Duel", info: "+30% damage while only one raider is near", slots: ["weapon", "gloves", "cloak"] },
  crowd: { name: "of the Crowd", info: "+6% damage for every raider near you, up to 36%", slots: ["weapon", "legs", "belt"] },
  // only on weapons, and on any of them
  leech: { name: "of Sweet Juice", info: "Hits heal you for 4% of the damage they do, at most 2% of your health at once", slots: ["weapon"] },
  rising: { name: "of Rising Speed", info: "Every hit makes you attack 4% faster for 3 seconds, up to 40%", slots: ["weapon"] },
  absorb: { name: "of the Thick Rind", info: "Every 5th hit gives you a rind that absorbs damage: 5% of your health, up to 20%", slots: ["weapon"] },
  twice: { name: "of the Second Strike", info: "One hit in six strikes twice", slots: ["weapon"] },
  net: { name: "of the Pulled Net", info: "Every 5th attack pulls the raiders around you close", slots: ["weapon"] },
  fist: { name: "of the Heavy Hand", info: "One hit in ten stuns for 0.8 seconds", slots: ["weapon"] },
  ripe: { name: "of Ripe Fruit", info: "Raiders you defeat burst and hurt everyone close by", slots: ["weapon"] },
  // also only on weapons, and only found after the Green Oasis
  soft: { name: "of the Soft Spot", info: "Every 4th hit leaves a soft spot: that raider takes 15% more damage for 4 seconds", slots: ["weapon"], late: true },
  seeds: { name: "of Flying Seeds", info: "Every 5th attack also throws a seed at each of the three nearest raiders", slots: ["weapon"], late: true },
  calm: { name: "of the Calm Start", info: "After 1.5 seconds without attacking, the first attack hits twice as hard", slots: ["weapon"], late: true },
  hand: { name: "of the Ready Hand", info: "After a skill, your next three attacks hit 40% harder", slots: ["weapon"], late: true },
  nut: { name: "of the Nutcracker", info: "Breaks guards and shells three times as fast", slots: ["weapon"], late: true },
  company: { name: "of Good Company", info: "Hits heal your companions and friends within 6 steps by 1% health", slots: ["weapon"], late: true },
  lungs: { name: "of Deep Lungs", info: "One hit in four gives you 8 more stamina", slots: ["weapon"], late: true },
  // named items: at least one for every kind of weapon, and one for every piece of armor
  "u-crescent": { name: "New Crescent", info: "The last cut of a chain throws three crescents that cut through everyone", slots: ["weapon"], unique: { type: "curved", ar: "الْهِلَال", tr: "al-hilāl", style: 3 } },
  "u-road": { name: "The Long Road", info: "Thrusts reach twice as far and stun", slots: ["weapon"], unique: { type: "long", ar: "الطَّرِيق الطَّوِيل", tr: "aṭ-ṭarīq aṭ-ṭawīl", style: 7 } },
  "u-streams": { name: "Two Rivers", info: "Every cut strikes a second time for half damage", slots: ["weapon"], unique: { type: "twin", ar: "النَّهْرَانِ", tr: "an-nahrān", style: 1 } },
  "u-mountain": { name: "Mountain Edge", info: "The crash at the end of a chain runs on through the ground, three times", slots: ["weapon"], unique: { type: "great", ar: "حَافَّة الْجَبَل", tr: "ḥāffat al-jabal", style: 4 } },
  "u-forge": { name: "The Forge", info: "Every crash leaves burning ground", slots: ["weapon"], unique: { type: "maul", ar: "الْكُور", tr: "al-kūr", style: 6 } },
  "u-mill": { name: "Mill Wheel", info: "The last blow of a chain throws a spinning blade that comes back", slots: ["weapon"], unique: { type: "axe", ar: "الرَّحَى", tr: "ar-raḥā", style: 4 } },
  "u-anchor": { name: "Harbor Anchor", info: "Thrusts pull raiders towards you", slots: ["weapon"], unique: { type: "spear", ar: "الْمِرْسَاة", tr: "al-mirsāh", style: 5 } },
  "u-gate": { name: "City Gate", info: "The shield stops every 4th hit completely and strikes back all around", slots: ["weapon"], unique: { type: "mace", ar: "بَاب الْمَدِينَة", tr: "bāb al-madīna", style: 7 } },
  "u-quarry": { name: "Quarry Rain", info: "The last throw of a chain makes stones rain for 2 seconds", slots: ["weapon"], unique: { type: "sling", ar: "مَطَر الْحِجَارَة", tr: "maṭar al-ḥijāra", style: 2 } },
  "u-falcon": { name: "Three Falcons", info: "Two lighter arrows fly along with every arrow", slots: ["weapon"], unique: { type: "bow", ar: "الصُّقُور الثَّلَاثَة", tr: "aṣ-ṣuqūr ath-thalātha", style: 5 } },
  "u-siege": { name: "Tower Breaker", info: "Every bolt bursts", slots: ["weapon"], unique: { type: "crossbow", ar: "كَاسِر الْبُرْج", tr: "kāsir al-burj", style: 4 } },
  "u-locust": { name: "Swarm of Locusts", info: "Arrows jump on to one more raider", slots: ["weapon"], unique: { type: "shortbow", ar: "الْجَرَاد", tr: "al-jarād", style: 2 } },
  "u-dusk": { name: "Dawn and Dusk", info: "After changing between bow and daggers, every hit is critical for 2 seconds", slots: ["weapon"], unique: { type: "daggers", ar: "الْفَجْر وَالْغُرُوب", tr: "al-fajr wa-l-ghurūb", style: 6 } },
  "u-palm": { name: "Palm Leaves", info: "The last throw of a chain sends knives in all directions", slots: ["weapon"], unique: { type: "knives", ar: "سَعَف النَّخْل", tr: "saʿaf an-nakhl", style: 1 } },
  "u-moons": { name: "Full Moon", info: "Rings are twice as large and hit 40% harder", slots: ["weapon"], unique: { type: "ring", ar: "الْبَدْر", tr: "al-badr", style: 7 } },
  "u-watch": { name: "The Night Watch", info: "Raiders within 5 steps move and strike 20% slower", slots: ["helmet"], unique: { ar: "الْحَارِس", tr: "al-ḥāris", style: 7 } },
  "u-caravan": { name: "Caravan Master", info: "+15% damage for every companion that stands", slots: ["shoulders"], unique: { ar: "قَائِد الْقَافِلَة", tr: "qāʾid al-qāfila", style: 2 } },
  "u-fort": { name: "The Fortress", info: "Below half your health you take 35% less damage", slots: ["armor"], unique: { ar: "الْحِصْن", tr: "al-ḥiṣn", style: 4 } },
  "u-smith": { name: "Hands of the Smith", info: "Critical hits make all skills ready half a second sooner", slots: ["gloves"], unique: { ar: "يَد الْحَدَّاد", tr: "yad al-ḥaddād", style: 6 } },
  "u-pouch": { name: "The Water Seller", info: "Potions burst: raiders around you are pushed back and stunned, companions healed", slots: ["belt"], unique: { ar: "السَّقَّاء", tr: "as-saqqāʾ", style: 1 } },
  "u-goat": { name: "Mountain Goat", info: "One more dodge", slots: ["legs"], unique: { ar: "الْوَعْل", tr: "al-waʿl", style: 3 } },
  "u-dune": { name: "Dune Walker", info: "Walking leaves burning sand behind you", slots: ["boots"], unique: { ar: "مَاشِي الْكُثْبَان", tr: "māshī l-kuthbān", style: 2 } },
  "u-night": { name: "Cloak of the Night", info: "After a dodge nothing hurts you for one more second", slots: ["cloak"], unique: { ar: "عَبَاءَة اللَّيْل", tr: "ʿabāʾat al-layl", style: 7 } },
  "u-champion": { name: "Champion's Blade", info: "Hits 25% harder and throws raiders far back", slots: ["weapon"], unique: { type: "great", ar: "سَيْف الْبَطَل", tr: "sayf al-baṭal", style: 5 } },
  "u-evening": { name: "Evening Storm", info: "You shoot 35% faster", slots: ["weapon"], unique: { type: "shortbow", ar: "عَاصِفَة الْمَسَاء", tr: "ʿāṣifat al-masāʾ", style: 7 } },
  "u-valley": { name: "Echo of the Valley", info: "Reaches 30% further, and one hit in three strikes twice", slots: ["weapon"], unique: { type: "spear", ar: "صَدَى الْوَادِي", tr: "ṣadā l-wādī", style: 1 } },
  "u-eddy": { name: "The Whirlpool", info: "Crashes are a third wider and pull in everyone within 4 steps", slots: ["weapon"], unique: { type: "maul", ar: "الدَّوَّامَة", tr: "ad-dawwāma", style: 7 } },
  "u-strings": { name: "Three Strings", info: "Shoots three bolts at once, and one in three jumps on to another raider", slots: ["weapon"], unique: { type: "crossbow", ar: "الْأَوْتَار الثَّلَاثَة", tr: "al-awtār ath-thalātha", style: 5 } },
  "u-wings": { name: "Two Wings", info: "Shoots 50% faster with lighter bolts, at two raiders at once", slots: ["weapon"], unique: { type: "crossbow", ar: "الْجَنَاحَانِ", tr: "al-janāḥān", style: 1 } },
  // named items of the rare types of weapon
  "u-winds": { name: "East and West", info: "After the last turn of a chain the blades go on turning around you, three more times", slots: ["weapon"], unique: { type: "double", ar: "الشَّرْق وَالْغَرْب", tr: "ash-sharq wa-l-gharb", style: 3 } },
  "u-reeds": { name: "Reed Thicket", info: "Javelins that tear loose fly on into every raider nearby and stay stuck there", slots: ["weapon"], unique: { type: "javelin", ar: "أَجَمَة الْقَصَب", tr: "ajamat al-qaṣab", style: 1 } },
  "u-landslide": { name: "Landslide", info: "At full swing, two more crashes land beside every crash", slots: ["weapon"], unique: { type: "flail", ar: "الِانْهِيَار", tr: "al-inhiyār", style: 4 } },
  "u-herder": { name: "The Herder", info: "The last attack of a chain pulls in all raiders within 4.5 steps, and your companions hit 35% harder for 3 seconds", slots: ["weapon"], unique: { type: "crook", ar: "الرَّاعِي", tr: "ar-rāʿī", style: 2 } },
  "u-harvest": { name: "The Harvester", info: "Every leap ends with a cut all around", slots: ["weapon"], unique: { type: "sickles", ar: "الْحَصَّاد", tr: "al-ḥaṣṣād", style: 0 } },
  // named items of the types that belong to one region, and six more for older types that are found from Sea of Dunes on
  "u-bend": { name: "River Bend", info: "The last lash of a chain pulls in all raiders within 4.5 steps", slots: ["weapon"], unique: { type: "ribbon", ar: "مُنْعَطَف النَّهْر", tr: "munʿaṭaf an-nahr", style: 1 } },
  "u-hail": { name: "Hailstorm", info: "The last bolt of every six brings a fan of six more", slots: ["weapon"], unique: { type: "repeater", ar: "الْبَرَد", tr: "al-barad", style: 6 } },
  "u-miner": { name: "The Miner", info: "When a cracked raider falls, everyone within 3 steps gets all its cracks", slots: ["weapon"], unique: { type: "pick", ar: "عَامِل الْمَنْجَم", tr: "ʿāmil al-manjam", style: 4 } },
  "u-camp": { name: "Heart of the Camp", info: "The last stroke plants a flag for 4 seconds: whoever stands near it hits 35% harder and heals", slots: ["weapon"], unique: { type: "standard", ar: "قَلْب الْمُخَيَّم", tr: "qalb al-mukhayyam", style: 2 } },
  "u-kite": { name: "The Kite", info: "Every hit flies on to two more raiders for 60% damage", slots: ["weapon"], unique: { type: "dart", ar: "الطَّائِرَة الْوَرَقِيَّة", tr: "aṭ-ṭāʾira al-waraqiyya", style: 3 } },
  "u-bee": { name: "The Bee", info: "Every 5th hit on the same raider bursts and hurts everyone within 2 steps", slots: ["weapon"], unique: { type: "needle", ar: "النَّحْلَة", tr: "an-naḥla", style: 2 } },
  "u-horizon": { name: "The Horizon", info: "Every arrow goes through everyone, and gets 20% harder with each raider", slots: ["weapon"], unique: { type: "greatbow", ar: "الْأُفُق", tr: "al-ufuq", style: 5 } },
  "u-quake": { name: "Two Boulders", info: "The blow with both fists shakes the ground all around you and stuns", slots: ["weapon"], unique: { type: "fists", ar: "الصَّخْرَتَانِ", tr: "aṣ-ṣakhratān", style: 4 } },
  "u-well": { name: "The Deep Well", info: "The water also gives you and friends close by a rind that absorbs 6% of your health, up to 18%", slots: ["weapon"], unique: { type: "waterpole", ar: "الْبِئْر الْعَمِيقَة", tr: "al-biʾr al-ʿamīqa", style: 1 } },
  "u-cat": { name: "The Desert Cat", info: "The fifth cut in a raider makes all of them burst, for it and everyone within 2 steps", slots: ["weapon"], unique: { type: "claws", ar: "قِطّ الصَّحْرَاء", tr: "qiṭṭ aṣ-ṣaḥrāʾ", style: 2 } },
  "u-opener": { name: "The Gate Opener", info: "Charges go 50% further, and nothing can hurt you while you charge", slots: ["weapon"], unique: { type: "ram", ar: "فَاتِح الْبَوَّابَة", tr: "fātiḥ al-bawwāba", style: 4 } },
  "u-spice": { name: "The Spice Seller", info: "Every jar that hits breaks into three small ones that burst around it", slots: ["weapon"], unique: { type: "jars", ar: "بَائِع التَّوَابِل", tr: "bāʾiʿ at-tawābil", style: 0 } },
  "u-fisher": { name: "The Full Net", info: "The net is 60% wider and pulls everyone in it together", slots: ["weapon"], unique: { type: "net", ar: "الشَّبَكَة الْمَلِيئَة", tr: "ash-shabaka al-malīʾa", style: 1 } },
  "u-rope": { name: "The Long Rope", info: "The last shot of a chain pulls all tied raiders to each other", slots: ["weapon"], unique: { type: "cord", ar: "الْحَبْل الطَّوِيل", tr: "al-ḥabl aṭ-ṭawīl", style: 3 } },
  "u-answer": { name: "The Last Answer", info: "After you catch a hit, all your hits are critical for 2 seconds", slots: ["weapon"], unique: { type: "buckler", ar: "الْجَوَاب الْأَخِير", tr: "al-jawāb al-akhīr", style: 3 } },
  "u-flock": { name: "Flock of Starlings", info: "The bolts turn around at the end and fly back through everyone for 60% damage", slots: ["weapon"], unique: { type: "fan", ar: "سِرْب الزَّرَازِير", tr: "sirb az-zarāzīr", style: 7 } },
  "u-word": { name: "The Last Word", info: "Raiders that your hits leave below a fifth of their health fall at once, but not leaders", slots: ["weapon"], unique: { type: "longknife", ar: "الْكَلِمَة الْأَخِيرَة", tr: "al-kalima al-akhīra", style: 7 } },
  "u-oldmill": { name: "The Old Mill", info: "The stones roll back to you and strike everyone again for 60% damage", slots: ["weapon"], unique: { type: "millstone", ar: "الطَّاحُونَة", tr: "aṭ-ṭāḥūna", style: 4 } },
  "u-dawn": { name: "First Light", info: "A first cut after a second of waiting flies on through everyone, 7 steps far", slots: ["weapon"], unique: { type: "sheath", ar: "أَوَّل الضَّوْء", tr: "awwal aḍ-ḍawʾ", style: 3 } },
  "u-wall": { name: "The City Wall", info: "Running with the shield sends a wide shock ahead that throws raiders back", slots: ["weapon"], unique: { type: "tower", ar: "سُور الْمَدِينَة", tr: "sūr al-madīna", style: 7 } },
  "u-breeze": { name: "The Two Winds", info: "Every 12th hit gives back a dodge", slots: ["weapon"], late: true, unique: { type: "twin", ar: "الرِّيحَانِ", tr: "ar-rīḥān", style: 2 } },
  "u-wood": { name: "The Woodcutter", info: "Raiders you defeat throw eight splinters in all directions", slots: ["weapon"], late: true, unique: { type: "axe", ar: "الْحَطَّاب", tr: "al-ḥaṭṭāb", style: 0 } },
  "u-anvil": { name: "The Anvil", info: "The shield bash shakes the ground all around you and stuns", slots: ["weapon"], late: true, unique: { type: "mace", ar: "السَّنْدَان", tr: "as-sandān", style: 6 } },
  "u-cloud": { name: "The Heavy Cloud", info: "The last shot of a chain makes arrows rain on that place", slots: ["weapon"], late: true, unique: { type: "bow", ar: "السَّحَابَة الثَّقِيلَة", tr: "as-saḥāba ath-thaqīla", style: 6 } },
  "u-goodbye": { name: "The Quick Goodbye", info: "The last stab throws you back out of a cloud of smoke that stuns", slots: ["weapon"], late: true, unique: { type: "daggers", ar: "الْوَدَاع السَّرِيع", tr: "al-wadāʿ as-sarīʿ", style: 5 } },
  "u-pendulum": { name: "The Pendulum", info: "Every far crash strikes the same place once more, for 60% damage", slots: ["weapon"], late: true, unique: { type: "flail", ar: "الْبَنْدُول", tr: "al-bandūl", style: 3 } },
};
/** The first map after Green Oasis: what is `late` is found from here on. */
const FIRST_LATE = 7;
/** Abilities an epic item of this kind can have, and the named items of a place. level: of the map in the story, or of the item when it does not come from a map. */
export const powersFor = (slot: Slot, level = FIRST_LATE) => (Object.keys(POWERS) as PowerId[]).filter(p => !POWERS[p].unique && POWERS[p].slots.includes(slot) && (!POWERS[p].late || level >= FIRST_LATE));
export const uniquesFor = (slot: Slot, type?: WeaponId, level = FIRST_LATE) => (Object.keys(POWERS) as PowerId[]).filter(p => POWERS[p].unique && POWERS[p].slots.includes(slot) && POWERS[p].unique!.type === type && (!POWERS[p].late || level >= FIRST_LATE));
/** Part of the fine and rare items that have an ability, for weapons and for the other places. Epic items always have one. */
export const POWER_ODDS = { weapon: [0, 0.3, 1], other: [0, 0, 0.35] } as const;
