import { BALANCE, DEEP_LAND, EARLY, landOf, ROOMIER, type Land } from "./balance";
import { levelsUp } from "./weapons";
export type Goal = "road" | "rescue" | "hunt" | "waves" | "boss";
export type Layout = "road" | "ring" | "cross" | "arena" | "maze";
/** What lies around the land: a drop, water, high walls or a dense wood. */
export type Around = "cliff" | "water" | "walls" | "trees";
export type RoomKind = "blob" | "court" | "hall" | "octagon" | "cross" | "quad";
/** What stands in a room: see setPiece() in core/map.ts. vault and store belong to treasure rooms and store rooms. */
export type SetPiece = "ruin" | "grove" | "garden" | "camp" | "village" | "fields" | "market" | "quarry" | "towers" | "fountain" | "reeds" | "vault" | "store";
export type Weather = "leaves" | "sand" | "rain" | "mist" | "dust" | "embers";
/** The character of one map: the same region never looks the same twice. */
export interface Mood { around: Around; rooms: RoomKind[]; sets: SetPiece[]; /** Part of the ways that are bridges. */ bridges?: number; weather?: Weather; /** Light of the hour, laid over everything. */ light?: string; colors?: Partial<Theme> }
export interface MapPlan extends Mood { name: string; ar: string; goal: Goal; layout: Layout; size: number; /** Who waits here. The first two are the main raiders of the map, the others are rarer the further back they stand; some come from other regions. */ foes: string[] }
export interface Theme { floor: string; floor2: string; path: string; edge: string; cliff: string; cliffShade: string; deep: string; deep2: string; water: string; waterLight: string; grass: string; leaf: string; leafShade: string; rock: string; rockShade: string; tree: "palm" | "cactus" | "pine" | "dead"; night?: string }
export interface Act { id: string; name: string; ar: string; about: string; sky: number; /** The raiders that are at home here. */ foes: string[]; boss: string; theme: Theme; maps: MapPlan[] }

const OUT = { edge: "#3b2115" };
/** Five regions with six maps each. Everything on the world map comes from this list. */
export const ACTS: Act[] = [
  { id: "oasis", name: "Green Oasis", ar: "الْوَاحَة", sky: 0, boss: "boss0", about: "The Raiders of the Great Garden have cut the caravan road. It starts here.",
    foes: ["tomato", "blueberry", "carrot", "eggplant", "pumpkin", "pineapple", "melon"],
    theme: { ...OUT, floor: "#9fc65a", floor2: "#8db84c", path: "#e9c987", cliff: "#b07a45", cliffShade: "#85562f", deep: "#d9a95f", deep2: "#cd9a50", water: "#3aa9c4", waterLight: "#8fe0e6", grass: "#6d9c3a", leaf: "#4f9a3f", leafShade: "#357031", rock: "#c2a37c", rockShade: "#967655", tree: "palm" },
    maps: [
      { name: "The Broken Bridge", ar: "الْجِسْر الْمَكْسُور", goal: "road", layout: "road", size: 6, foes: ["tomato", "blueberry", "carrot"], around: "water", rooms: ["blob", "octagon"], sets: ["ruin", "grove", "reeds"], bridges: 1, weather: "leaves" }, 
      { name: "Date Palm Groves", ar: "بَسَاتِين النَّخْل", goal: "rescue", layout: "cross", size: 8, foes: ["carrot", "tomato", "blueberry", "eggplant"], around: "cliff", rooms: ["blob", "quad"], sets: ["grove", "garden", "village"], bridges: 0.2, weather: "leaves", light: "#fff3d6" }, 
      { name: "Reed Marsh", ar: "مُسْتَنْقَع الْقَصَب", goal: "hunt", layout: "ring", size: 8, foes: ["blueberry", "pineapple", "tomato", "pumpkin"], around: "water", rooms: ["blob", "blob", "quad"], sets: ["reeds", "reeds", "ruin"], bridges: 0.6, weather: "mist", light: "#dcecd8", colors: { floor: "#86b05c", floor2: "#76a04f", water: "#3d8f8c", waterLight: "#8fd0b8", grass: "#4f8238" } }, 
      { name: "The Old Mill", ar: "الطَّاحُونَة الْقَدِيمَة", goal: "waves", layout: "arena", size: 3, foes: ["tomato", "pumpkin", "eggplant", "carrot", "pineapple"], around: "cliff", rooms: ["octagon", "cross"], sets: ["fields", "village", "fields"], weather: "leaves", light: "#ffeecb", colors: { floor: "#b9c95c", floor2: "#aabb4e" } }, 
      { name: "Orchard Maze", ar: "مَتَاهَة الْبُسْتَان", goal: "road", layout: "maze", size: 10, foes: ["melon", "carrot", "pineapple", "eggplant", "blueberry"], around: "trees", rooms: ["quad", "hall", "court"], sets: ["garden", "fountain", "grove"], weather: "leaves" }, 
      { name: "Melon Camp", ar: "مُعَسْكَر الْبِطِّيخ", goal: "boss", layout: "road", size: 5, foes: ["pumpkin", "melon", "tomato", "pineapple", "carrot", "eggplant"], around: "trees", rooms: ["blob", "cross", "octagon"], sets: ["camp", "fields", "camp"], weather: "dust", light: "#ffd9b0" }] },
  { id: "dunes", name: "Sea of Dunes", ar: "الْكُثْبَان", sky: 1, boss: "boss1", about: "Bandits with fast blades wait between the dunes.",
    foes: ["lemon", "orange", "blueberry", "pumpkin", "potato", "sandgolem"],
    theme: { ...OUT, floor: "#edc67c", floor2: "#e3b768", path: "#f7dfa6", cliff: "#c98a4b", cliffShade: "#9c6232", deep: "#c78f4c", deep2: "#ba8040", water: "#46b0bf", waterLight: "#a2e8e4", grass: "#c99a4d", leaf: "#5f9b52", leafShade: "#40743b", rock: "#d39a5e", rockShade: "#a36f3c", tree: "cactus" },
    maps: [
      { name: "Shifting Sands", ar: "الرِّمَال", goal: "road", layout: "cross", size: 8, foes: ["lemon", "orange", "blueberry"], around: "cliff", rooms: ["blob", "octagon"], sets: ["ruin", "camp", "quarry"], bridges: 0.15, weather: "sand" }, 
      { name: "Lost Caravan", ar: "الْقَافِلَة الْمَفْقُودَة", goal: "rescue", layout: "maze", size: 9, foes: ["potato", "lemon", "pineapple", "orange"], around: "cliff", rooms: ["blob", "hall"], sets: ["market", "camp", "grove"], bridges: 0.3, weather: "dust", light: "#ffcf9e" }, 
      { name: "Bandit Hideout", ar: "مَخْبَأ اللُّصُوص", goal: "hunt", layout: "ring", size: 9, foes: ["orange", "potato", "lemon", "pumpkin", "eggplant"], around: "walls", rooms: ["blob", "cross", "octagon"], sets: ["camp", "quarry", "market"], light: "#f0c79a", colors: { floor: "#d9ab66", floor2: "#cc9d58" } }, 
      { name: "Sandstorm Pit", ar: "حُفْرَة الْعَاصِفَة", goal: "waves", layout: "arena", size: 3, foes: ["lemon", "sandgolem", "orange", "potato", "pumpkin"], around: "cliff", rooms: ["octagon"], sets: ["ruin", "towers"], weather: "sand", light: "#f2cf98" }, 
      { name: "Buried Road", ar: "الطَّرِيق الْمَدْفُون", goal: "road", layout: "maze", size: 11, foes: ["sandgolem", "blueberry", "potato", "melon", "lemon"], around: "walls", rooms: ["hall", "court", "quad"], sets: ["ruin", "fountain", "quarry"], weather: "dust", light: "#e8c9a0", colors: { floor: "#e2bd80", path: "#c9a26a" } }, 
      { name: "Citrus Fort", ar: "حِصْن اللَّيْمُون", goal: "boss", layout: "cross", size: 6, foes: ["orange", "carrot", "lemon", "pineapple", "sandgolem"], around: "water", rooms: ["court", "octagon", "court"], sets: ["towers", "market", "garden"], bridges: 1, weather: "leaves" }] },
  { id: "canyon", name: "Red Canyon", ar: "الْوَادِي", sky: 2, boss: "boss2", about: "Narrow paths, heavy armor, and falling rocks.",
    foes: ["radish", "onion", "beet", "sweetpotato", "carrot", "redgolem"],
    theme: { ...OUT, floor: "#dd8f5c", floor2: "#d18150", path: "#f0b27e", cliff: "#a84f35", cliffShade: "#7c3325", deep: "#7e3b3a", deep2: "#70322f", water: "#4aa3ad", waterLight: "#9fe0da", grass: "#b86a3f", leaf: "#7c8f45", leafShade: "#59692f", rock: "#b85e40", rockShade: "#873f2b", tree: "dead" },
    maps: [
      { name: "Canyon Mouth", ar: "فَم الْوَادِي", goal: "road", layout: "road", size: 8, foes: ["radish", "onion", "beet"], around: "cliff", rooms: ["blob", "hall"], sets: ["quarry", "ruin"], bridges: 0.4, weather: "dust" }, 
      { name: "Quarry Prisoners", ar: "أَسْرَى الْمَحْجَر", goal: "rescue", layout: "ring", size: 9, foes: ["sweetpotato", "radish", "carrot", "beet"], around: "walls", rooms: ["quad", "court", "octagon"], sets: ["quarry", "quarry", "camp"], weather: "dust", light: "#ffd0a8" }, 
      { name: "Echo Cliffs", ar: "جُرُوف الصَّدَى", goal: "hunt", layout: "maze", size: 10, foes: ["beet", "radish", "onion", "carrot", "eggplant"], around: "cliff", rooms: ["blob", "cross"], sets: ["ruin", "towers", "quarry"], bridges: 0.7, light: "#ffc4a0" }, 
      { name: "The Rockfall", ar: "سُقُوط الصُّخُور", goal: "waves", layout: "arena", size: 4, foes: ["onion", "redgolem", "eggplant", "sweetpotato", "radish"], around: "cliff", rooms: ["octagon", "blob"], sets: ["quarry"], weather: "dust", light: "#f2b48c" }, 
      { name: "Deep Gorge", ar: "الْوَادِي الْعَمِيق", goal: "road", layout: "cross", size: 11, foes: ["redgolem", "beet", "radish", "potato", "orange"], around: "water", rooms: ["blob", "hall", "octagon"], sets: ["ruin", "grove", "reeds"], bridges: 0.8, weather: "mist", colors: { water: "#3f8f9a" } }, 
      { name: "Carrot Stronghold", ar: "حِصْن الْجَزَر", goal: "boss", layout: "maze", size: 7, foes: ["carrot", "beet", "onion", "radish", "sweetpotato", "redgolem"], around: "walls", rooms: ["court", "hall", "cross"], sets: ["towers", "camp", "fields"], weather: "embers", light: "#ffbf9a" }] },
  { id: "storm", name: "Storm Plains", ar: "السُّهُول", sky: 3, boss: "boss3", about: "Spears fly far over the wet grass.",
    foes: ["chili", "pepper", "corn", "broccoli", "eggplant", "bluegolem"],
    theme: { ...OUT, floor: "#6f9c78", floor2: "#62906d", path: "#b9b78e", cliff: "#6d6a63", cliffShade: "#4b4946", deep: "#3d5a66", deep2: "#35505c", water: "#3f86ad", waterLight: "#9bd0e6", grass: "#4b7c59", leaf: "#3f7c58", leafShade: "#295840", rock: "#8f9aa0", rockShade: "#667178", tree: "pine", night: "#a3bccf" },
    maps: [
      { name: "Wet Fields", ar: "الْحُقُول الْمُبْتَلَّة", goal: "road", layout: "cross", size: 9, foes: ["chili", "pepper", "corn"], around: "cliff", rooms: ["blob", "quad"], sets: ["fields", "fields", "village"], bridges: 0.3, weather: "rain" }, 
      { name: "Flooded Village", ar: "الْقَرْيَة الْغَارِقَة", goal: "rescue", layout: "ring", size: 10, foes: ["broccoli", "corn", "beet", "pepper"], around: "water", rooms: ["octagon", "quad", "court"], sets: ["village", "village", "reeds"], bridges: 1, weather: "rain" }, 
      { name: "Spear Hills", ar: "تِلَال الرِّمَاح", goal: "hunt", layout: "maze", size: 11, foes: ["chili", "eggplant", "pepper", "corn", "broccoli"], around: "trees", rooms: ["blob", "cross"], sets: ["camp", "grove", "towers"], weather: "rain" }, 
      { name: "Eye of the Storm", ar: "عَيْن الْعَاصِفَة", goal: "waves", layout: "arena", size: 4, foes: ["corn", "bluegolem", "broccoli", "chili", "eggplant"], around: "cliff", rooms: ["octagon", "cross"], sets: ["ruin", "towers"], weather: "rain" }, 
      { name: "Broken Watchtowers", ar: "الْأَبْرَاج الْمَكْسُورَة", goal: "road", layout: "maze", size: 12, foes: ["bluegolem", "pepper", "chili", "radish", "broccoli"], around: "cliff", rooms: ["court", "octagon", "hall"], sets: ["towers", "ruin", "towers"], bridges: 0.5, weather: "mist" }, 
      { name: "Pepper Barracks", ar: "ثُكْنَة الْفُلْفُل", goal: "boss", layout: "ring", size: 8, foes: ["pepper", "corn", "chili", "broccoli", "bluegolem", "eggplant"], around: "walls", rooms: ["court", "hall"], sets: ["camp", "market", "towers"], weather: "rain" }] },
  { id: "citadel", name: "Night Citadel", ar: "الْقَلْعَة", sky: 4, boss: "boss4", about: "The overlord sits behind the last walls.",
    foes: ["coconut", "artichoke", "durian", "pumpkinknight", "pepper", "darkgolem"],
    theme: { ...OUT, edge: "#17142b", floor: "#6b6a93", floor2: "#5f5e87", path: "#9a94b8", cliff: "#4a4470", cliffShade: "#332e55", deep: "#211d3f", deep2: "#1b1835", water: "#3d6fae", waterLight: "#93c3ee", grass: "#55547c", leaf: "#44688a", leafShade: "#2f4a68", rock: "#8583a8", rockShade: "#5d5b82", tree: "pine", night: "#a6a9e0" },
    maps: [
      { name: "Moonlit Approach", ar: "طَرِيق الْقَمَر", goal: "road", layout: "road", size: 10, foes: ["coconut", "artichoke", "durian"], around: "water", rooms: ["blob", "octagon", "court"], sets: ["ruin", "grove", "towers"], bridges: 0.8, weather: "mist" }, 
      { name: "The Dungeons", ar: "السُّجُون", goal: "rescue", layout: "maze", size: 11, foes: ["pumpkinknight", "durian", "onion", "coconut"], around: "walls", rooms: ["hall", "court", "quad"], sets: ["ruin", "quarry", "camp"], weather: "embers", colors: { floor: "#5a587d", floor2: "#504e72", path: "#7d779a" } }, 
      { name: "Captains' Court", ar: "سَاحَة الْقَادَة", goal: "hunt", layout: "cross", size: 11, foes: ["pepper", "artichoke", "pumpkinknight", "coconut", "broccoli"], around: "walls", rooms: ["court", "octagon", "court"], sets: ["fountain", "garden", "towers"], weather: "leaves" }, 
      { name: "Outer Wall", ar: "السُّور الْخَارِجِيّ", goal: "waves", layout: "arena", size: 4, foes: ["durian", "coconut", "artichoke", "darkgolem", "corn"], around: "cliff", rooms: ["court", "hall"], sets: ["towers", "camp"], weather: "embers" }, 
      { name: "Inner Keep", ar: "الْحِصْن الدَّاخِلِيّ", goal: "road", layout: "maze", size: 13, foes: ["darkgolem", "artichoke", "pumpkinknight", "broccoli", "coconut", "durian"], around: "walls", rooms: ["court", "quad", "hall", "cross"], sets: ["fountain", "market", "ruin", "garden"], weather: "mist" }, 
      { name: "Overlord's Hall", ar: "قَاعَة الزَّعِيم", goal: "boss", layout: "cross", size: 8, foes: ["pumpkinknight", "coconut", "pepper", "artichoke", "eggplant", "darkgolem"], around: "walls", rooms: ["court", "hall"], sets: ["towers", "fountain"], weather: "embers" }] },
];
/** The level a hero needs before a map opens. Maps that were beaten once stay open. */
export const needLevel = (s: Stage, tier: number) => (s.index < 1 && !tier ? 1 : s.level + (landOf(s.act, tier).need ?? NEED[s.map]!) + [0, 30, 60][tier]!);
/** The region of the story that has maps of this level. */
export const actOfLevel = (level: number) => Math.min(ACTS.length - 1, Math.floor((level - 1) / 6));
/** The region that decides how much a map gives. In the dungeon of the day it follows the level of the hero. */
export const actOfStage = (s: Stage | null) => (s?.daily ? actOfLevel(s.level) : s?.act ?? 0);
/** How hard the land of a map is. With enough stars it is at least as hard as the region the weapons come from, and gives no more experience than that one. */
export const landAt = (s: Stage | null, tier: number, stars: number): Land => { if (s?.daily) return { ...landOf(undefined, 0), xp: landOf(actOfLevel(s.level), 0).xp }; const here = landOf(s?.act, tier), up = levelsUp(tier, stars) / EARLY.ahead; if (s?.floor) return DEEP_LAND; if (!s || !up) return here; const there = landOf(s.act + up, tier), more = EARLY.hard ** up; return { ...here, health: Math.max(here.health, there.health) * more, damage: Math.max(here.damage, there.damage) * more, xp: Math.min(here.xp, there.xp) }; };
/** The level a hero should have for a challenge: that of the map its raiders come from. Nobody is kept out. */
export const levelForStars = (s: Stage, tier: number, stars: number) => { const up = levelsUp(tier, stars), from = STAGES[Math.min(STAGES.length - 1, s.index + up)]!; return Math.min(BALANCE.levelMax, needLevel(from, tier) + s.level + up - from.level); };
const NEED = [1, 1, 1, 2, 2, 3];
/** The plans above count the main places; so many times more rooms are built. */
const LENGTH = 2.7;
export interface Stage { id: string; index: number; act: number; map: number; level: number; name: string; goal: Goal; layout: Layout; /** How many rooms. */ size: number; ar: string; mood: Mood; foes: string[]; /** The dungeon of this day (core/daily.ts), not a map of the story. */ daily?: number; /** The endless dungeon (content/deep.ts): which floor this is, and the map of the story that its weapons come from. */ floor?: number; place?: number }
export const STAGES: Stage[] = ACTS.flatMap((a, act) => a.maps.map((m, map) => ({ name: m.name, ar: m.ar, goal: m.goal, layout: m.layout, size: Math.round(m.size * LENGTH), mood: m, foes: m.foes, id: `${a.id}-${map + 1}`, index: act * 6 + map, act, map, level: act * 6 + map + 1 })));
/** The map as a challenge with so many stars builds it: the same place with more rooms from 4 stars on, and more again from 8. */
export const roomier = (s: Stage, stars: number): Stage => { const more = ROOMIER[EARLY.stars.filter(n => stars >= n).length]!; return more === 1 ? s : { ...s, size: Math.round(s.size * more) }; };
export const GOAL_ARABIC: Record<Goal, string> = { road: "اُطْرُدِ اللُّصُوص", rescue: "أَنْقِذِ الْمُسَافِرِينَ", hunt: "اِهْزِمِ الْقَادَة", waves: "اُصْمُدْ", boss: "اِهْزِمِ الزَّعِيم" };
export const GOAL_TEXT: Record<Goal, string> = { road: "Drive the raiders off the road", rescue: "Free the 3 captured travelers", hunt: "Defeat the 3 captains", waves: "Survive 5 waves", boss: "Defeat the leader of the raiders" };
/** The colours of a map: those of its region, with a few of its own. */
export const themeOf = (stage: Stage | null): Theme => { const t = ACTS[stage?.act ?? 0]!.theme; return { ...t, ...stage?.mood.colors }; };
