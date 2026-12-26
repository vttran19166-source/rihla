import { EARLY } from "./balance";
import type { HeroId } from "./heroes";
import type { Slot } from "./items";

/** Armor crafted for one class alone, from the materials of a region. Five pieces for each class — helmet, shoulders, chest, gloves and cloak — one in every region.
 *  Stronger pieces are hard to get: they never drop by chance, only when that class beats one of their maps, and they grow with the wearer. */
export type GarbId =
  | "reedwind" | "mirage" | "cliffdancer" | "galescale" | "crescentcourt"
  | "palmdraw" | "dunewind" | "cliffsight" | "stormdraw" | "watchwall"
  | "milltimber" | "sandcrusher" | "quarrybastion" | "basaltwall" | "ironcrown"
  | "healercoat" | "signalsash" | "gorgemender" | "beaconhelm" | "sovereigncloak"
  | "orchardcowl" | "dunestalker" | "echoridge" | "rainneedle" | "nightveil";

export interface ClassArmor {
  id: GarbId;
  hero: HeroId;
  slot: Slot;
  name: string;
  ar: string;
  tr: string;
  /** The style whose metal and cloth match the region where it is made. */
  style: number;
  passive: string;
  /** The number in the passive text, for a common one; grows 15% per step of rarity. */
  value: number;
  text: (n: number) => string;
  /** Story map levels (1 to 30) where it is crafted and found. */
  maps: number[];
  /** Map where it drops for certain the first time that class reaches the goal (when not hard to get). */
  home: number;
  /** Hard to get: never an ordinary find; hunted at the goal of its maps and grows with the hero. */
  hard?: boolean;
}

const G = (g: ClassArmor) => g;

export const CLASS_ARMOR: ClassArmor[] = [
  // Swordsman (wanderer) — Rhythm, swift footwork, close blade chains
  G({ id: "reedwind", hero: "wanderer", slot: "cloak", name: "Reed-Wind Mantle", ar: "رِدَاءُ الْقَصَب", tr: "ridāʾu l-qaṣab", style: 0,
    passive: "Light step", value: 2, text: n => `Each step of Rhythm also adds ${n}% walking speed and widens your sword cuts`, home: 3, maps: [3, 5] }),
  G({ id: "mirage", hero: "wanderer", slot: "helmet", name: "Mirage Blade-Wrap", ar: "عِمَامَةُ السَّرَاب", tr: "ʿimāmatu s-sarāb", style: 2,
    passive: "Kept beat", value: 25, text: n => `Dodging keeps your Rhythm, adds two steps to it, and makes your next cut ${n}% harder`, home: 7, maps: [7, 9, 12] }),
  G({ id: "cliffdancer", hero: "wanderer", slot: "gloves", name: "Cliff-Dancer Vambraces", ar: "سَاعِدُ الْجُرُوف", tr: "sāʿidu l-jurūf", style: 4,
    passive: "Echo cut", value: 45, text: n => `At 5 or more Rhythm, every 3rd basic hit strikes a second time for ${n}% damage`, home: 15, maps: [13, 15, 18] }),
  G({ id: "galescale", hero: "wanderer", slot: "armor", name: "Gale-Scale Hauberk", ar: "دِرْعُ الْعَاصِفَة", tr: "dirʿu l-ʿāṣifa", style: 5,
    passive: "Storm turn", value: 55, text: n => `Dash Strike and Sand Whirl throw sparks at up to 3 nearby raiders for ${n}% damage and restore 8 stamina`, home: 22, maps: [19, 22, 24], hard: true }),
  G({ id: "crescentcourt", hero: "wanderer", slot: "shoulders", name: "Crescent-Court Pauldrons", ar: "كَتِفُ الْهِلَال", tr: "katifu l-hilāl", style: 7,
    passive: "High guard", value: 30, text: n => `The last attack of a chain and Hundred Cuts hit ${n}% harder and heal 1.5% health`, home: 27, maps: [25, 27, 30], hard: true }),

  // Archer (archer) — Long shot (> 5 steps), kiting, ranged precision
  G({ id: "palmdraw", hero: "archer", slot: "gloves", name: "Palm-Draw Bracers", ar: "سَاعِدُ النَّخْل", tr: "sāʿidu n-nakhl", style: 0,
    passive: "Easy draw", value: 4, text: n => `Basic hits from more than 5 steps away restore ${n} extra stamina`, home: 2, maps: [2, 5] }),
  G({ id: "dunewind", hero: "archer", slot: "cloak", name: "Dune-Wind Longcloak", ar: "عَبَاءَةُ الرِّمَال", tr: "ʿabāʾatu r-rimāl", style: 2,
    passive: "Keep clear", value: 20, text: n => `While a raider is within 3 steps, you walk ${n}% faster and your dodge recharges faster`, home: 8, maps: [8, 10, 12] }),
  G({ id: "cliffsight", hero: "archer", slot: "helmet", name: "Cliff-Sight Browhelm", ar: "خُوذَةُ الْجُرْف", tr: "khūdhatu l-jurf", style: 4,
    passive: "High watch", value: 5, text: n => `Beyond 5 steps, every extra step adds ${n}% damage, up to five steps`, home: 15, maps: [14, 15, 18] }),
  G({ id: "stormdraw", hero: "archer", slot: "armor", name: "Storm-Draw Brigandine", ar: "صَدْرِيَّةُ الرَّعْد", tr: "ṣadriyyatu r-raʿd", style: 6,
    passive: "Split bolt", value: 50, text: n => `Critical hits beyond 5 steps jump to 2 nearby raiders for ${n}% damage and slow them`, home: 21, maps: [20, 21, 24], hard: true }),
  G({ id: "watchwall", hero: "archer", slot: "shoulders", name: "Watch-Wall Bowguard", ar: "كَتِفُ السُّور", tr: "katifu s-sūr", style: 7,
    passive: "Wall mark", value: 25, text: n => `Piercing Shot and Storm Arrow hit ${n}% harder and leave a soft spot for 4 seconds`, home: 28, maps: [27, 28, 30], hard: true }),

  // Heavy Swordsman (breaker) — Sturdy mitigation, guard breaking, heavy stuns
  G({ id: "milltimber", hero: "breaker", slot: "shoulders", name: "Mill-Timber Pauldrons", ar: "كَتِفُ الطَّاحُونَة", tr: "katifu ṭ-ṭāḥūna", style: 0,
    passive: "Oak rind", value: 3, text: n => `Stunning a raider gives you a rind that absorbs ${n}% of your health, up to 18%`, home: 4, maps: [4, 6] }),
  G({ id: "sandcrusher", hero: "breaker", slot: "gloves", name: "Sandstone Crusher Grips", ar: "قَبْضَةُ الصَّخْر", tr: "qabḍatu ṣ-ṣakhr", style: 2,
    passive: "Broken stone", value: 25, text: n => `Hits on stunned or guarded raiders hit ${n}% harder and shake nearby raiders`, home: 10, maps: [8, 10, 12] }),
  G({ id: "quarrybastion", hero: "breaker", slot: "armor", name: "Quarry Bastion Cuirass", ar: "دِرْعُ الْمَحْجَر", tr: "dirʿu l-maḥjar", style: 4,
    passive: "Bedrock", value: 22, text: n => `While you swing or stand below half health, you take ${n}% less damage and cannot be pushed back`, home: 16, maps: [14, 16, 18], hard: true }),
  G({ id: "basaltwall", hero: "breaker", slot: "cloak", name: "Basalt-Wall Mantle", ar: "عَبَاءَةُ الصَّخْر", tr: "ʿabāʾatu ṣ-ṣakhr", style: 5,
    passive: "Heavy fall", value: 25, text: n => `Boulder Leap and Ground Slam reach ${n}% wider and pull nearby raiders in`, home: 23, maps: [19, 23, 24] }),
  G({ id: "ironcrown", hero: "breaker", slot: "helmet", name: "Citadel Iron-Crown", ar: "خُوذَةُ الْقَلْعَة", tr: "khūdhatu l-qalʿa", style: 7,
    passive: "Unmoved", value: 35, text: n => `Your stuns last ${n}% longer, and Stone Skin also heals 3% health every second`, home: 26, maps: [26, 28, 30], hard: true }),

  // Support (guide) — Caravan leadership, companions, Bandages, Rally Banner
  G({ id: "healercoat", hero: "guide", slot: "armor", name: "Oasis Healer's Coat", ar: "ثَوْبُ الْوَاحَة", tr: "thawbu l-wāḥa", style: 0,
    passive: "Fresh linen", value: 25, text: n => `Bandages heal ${n}% more and restore 18 stamina to you and nearby friends`, home: 2, maps: [2, 6] }),
  G({ id: "signalsash", hero: "guide", slot: "shoulders", name: "Caravan Signal Mantle", ar: "وِشَاحُ الْقَافِلَة", tr: "wishāḥu l-qāfila", style: 2,
    passive: "Forward call", value: 25, text: n => `Basic hits rally your companions for 2.5 seconds and ready their abilities ${n}% faster`, home: 11, maps: [7, 11, 12] }),
  G({ id: "gorgemender", hero: "guide", slot: "gloves", name: "Gorge-Mender Bracers", ar: "سَاعِدُ الْوَادِي", tr: "sāʿidu l-wādī", style: 4,
    passive: "Helping hand", value: 6, text: n => `Every 4th basic hit heals the most hurt companion or nearby friend for ${n}% health`, home: 17, maps: [13, 17, 18] }),
  G({ id: "beaconhelm", hero: "guide", slot: "helmet", name: "Storm-Beacon Helm", ar: "خُوذَةُ الْمَنَارَة", tr: "khūdhatu l-manāra", style: 6,
    passive: "High light", value: 3, text: n => `Rally Banner lasts 3 seconds longer and gives everyone in it a ${n}% rind twice a second`, home: 20, maps: [20, 22, 24], hard: true }),
  G({ id: "sovereigncloak", hero: "guide", slot: "cloak", name: "Sovereign Caravan Mantle", ar: "عَبَاءَةُ الْقَافِلَة", tr: "ʿabāʾatu l-qāfila", style: 7,
    passive: "Under one roof", value: 25, text: n => `Companions take ${n}% less damage, recover twice as fast, and Caravan Charge sends two more camels`, home: 25, maps: [25, 27, 30], hard: true }),

  // Assassin (assassin) — First strike, range switching, Smoke Pot, Shadow Step
  G({ id: "orchardcowl", hero: "assassin", slot: "helmet", name: "Orchard Shadow Cowl", ar: "غِطَاءُ الْبُسْتَان", tr: "ghiṭāʾu l-bustān", style: 0,
    passive: "Quick opening", value: 18, text: n => `First Strike also makes you walk ${n}% faster for 2.5 seconds`, home: 3, maps: [3, 6] }),
  G({ id: "dunestalker", hero: "assassin", slot: "armor", name: "Dune-Stalker Brigandine", ar: "دِرْعُ الرِّمَال", tr: "dirʿu r-rimāl", style: 2,
    passive: "Blinding dust", value: 25, text: n => `Shadow Step and Smoke Pot hit ${n}% harder and leave raiders open to First Strike for 3 seconds`, home: 10, maps: [7, 10, 12], hard: true }),
  G({ id: "echoridge", hero: "assassin", slot: "shoulders", name: "Echo-Ridge Pauldrons", ar: "كَتِفُ الصَّدَى", tr: "katifu ṣ-ṣadā", style: 4,
    passive: "Quick knives", value: 0.8, text: n => `Every defeat makes Shadow Step and Ring of Knives ready ${n} seconds sooner`, home: 14, maps: [14, 17, 18] }),
  G({ id: "rainneedle", hero: "assassin", slot: "gloves", name: "Rain-Needle Vambraces", ar: "قُفَّازُ الْمَطَر", tr: "quffāzu l-maṭar", style: 5,
    passive: "Sharp change", value: 25, text: n => `After dodging or switching between afar and close, your first hit is critical and ${n}% harder`, home: 21, maps: [21, 23, 24] }),
  G({ id: "nightveil", hero: "assassin", slot: "cloak", name: "Night-Veil Split Cloak", ar: "عَبَاءَةُ الظِّلّ", tr: "ʿabāʾatu ẓ-ẓill", style: 7,
    passive: "Vanish", value: 0.9, text: n => `Ten Marks strikes two more times, and a defeat readies Shadow Step and keeps you safe for ${n} seconds`, home: 29, maps: [25, 29, 30], hard: true }),
];

export const garbById = (id: GarbId) => CLASS_ARMOR.find(g => g.id === id)!;
/** Class armors crafted on this map (1 to 30), with home pieces first. */
export const garbsOn = (level: number) => CLASS_ARMOR.filter(g => g.maps.includes(level)).sort((a, b) => Number(b.home === level) - Number(a.home === level));
/** Non-hard class armors whose home is this map. */
export const garbHomesOn = (level: number) => garbsOn(level).filter(g => !g.hard && g.home === level);
/** Hard-to-get class armors hunted on this map. */
export const garbHuntsOn = (level: number) => garbsOn(level).filter(g => g.hard);
/** Class armors of a later region brought to an earlier map by one difficulty step (1 or 2). Hard-to-get pieces never come early. */
export const garbStepOn = (level: number, step: number) => garbsOn(level + step * EARLY.ahead).filter(g => !g.hard && !Array.from({ length: step }, (_, i) => level + i * EARLY.ahead).some(l => g.maps.includes(l)));
export const garbEarlyOn = (level: number, steps: number) => Array.from({ length: steps }, (_, i) => garbStepOn(level, i + 1)).flat();
export const garbEarlyMapsOf = (id: GarbId, step: number) => Array.from({ length: 30 }, (_, i) => i + 1).filter(l => garbStepOn(l, step).some(g => g.id === id));
/** The passive grows 15% per step of rarity, matching weapons. */
export const garbValue = (g: ClassArmor, rarity: number) => { const n = g.value * (1 + 0.15 * rarity); return n < 5 ? Math.round(n * 10) / 10 : Math.round(n); };
