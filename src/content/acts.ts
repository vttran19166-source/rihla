export type Goal = "road" | "rescue" | "hunt" | "waves" | "boss";
export type Layout = "road" | "ring" | "cross" | "arena" | "maze";
export interface Theme { floor: string; floor2: string; path: string; edge: string; cliff: string; cliffShade: string; deep: string; deep2: string; water: string; waterLight: string; grass: string; leaf: string; leafShade: string; rock: string; rockShade: string; tree: "palm" | "cactus" | "pine" | "dead"; night?: string }
export interface Act { id: string; name: string; ar: string; about: string; sky: number; foes: string[]; boss: string; theme: Theme; maps: { name: string; goal: Goal; layout: Layout; rooms: number }[] }

const OUT = { edge: "#3b2115" };
/** Five regions with six maps each. Everything on the world map comes from this list. */
export const ACTS: Act[] = [
  { id: "oasis", name: "Green Oasis", ar: "الْوَاحَة", sky: 0, boss: "boss0", about: "The Raiders of the Great Garden have cut the caravan road. It starts here.",
    foes: ["tomato", "blueberry", "carrot", "eggplant", "pumpkin", "pineapple"],
    theme: { ...OUT, floor: "#9fc65a", floor2: "#8db84c", path: "#e9c987", cliff: "#b07a45", cliffShade: "#85562f", deep: "#d9a95f", deep2: "#cd9a50", water: "#3aa9c4", waterLight: "#8fe0e6", grass: "#6d9c3a", leaf: "#4f9a3f", leafShade: "#357031", rock: "#c2a37c", rockShade: "#967655", tree: "palm" },
    maps: [{ name: "The Broken Bridge", goal: "road", layout: "road", rooms: 6 }, { name: "Date Palm Groves", goal: "rescue", layout: "cross", rooms: 8 }, { name: "Reed Marsh", goal: "hunt", layout: "ring", rooms: 8 }, { name: "The Old Mill", goal: "waves", layout: "arena", rooms: 3 }, { name: "Orchard Maze", goal: "road", layout: "maze", rooms: 10 }, { name: "Melon Camp", goal: "boss", layout: "road", rooms: 5 }] },
  { id: "dunes", name: "Sea of Dunes", ar: "الْكُثْبَان", sky: 1, boss: "boss1", about: "Bandits with fast blades wait between the dunes.",
    foes: ["lemon", "orange", "blueberry", "pumpkin", "potato", "sandgolem"],
    theme: { ...OUT, floor: "#edc67c", floor2: "#e3b768", path: "#f7dfa6", cliff: "#c98a4b", cliffShade: "#9c6232", deep: "#c78f4c", deep2: "#ba8040", water: "#46b0bf", waterLight: "#a2e8e4", grass: "#c99a4d", leaf: "#5f9b52", leafShade: "#40743b", rock: "#d39a5e", rockShade: "#a36f3c", tree: "cactus" },
    maps: [{ name: "Shifting Sands", goal: "road", layout: "cross", rooms: 8 }, { name: "Lost Caravan", goal: "rescue", layout: "maze", rooms: 9 }, { name: "Bandit Hideout", goal: "hunt", layout: "ring", rooms: 9 }, { name: "Sandstorm Pit", goal: "waves", layout: "arena", rooms: 3 }, { name: "Buried Road", goal: "road", layout: "maze", rooms: 11 }, { name: "Citrus Fort", goal: "boss", layout: "cross", rooms: 6 }] },
  { id: "canyon", name: "Red Canyon", ar: "الْوَادِي", sky: 2, boss: "boss2", about: "Narrow paths, heavy armor, and falling rocks.",
    foes: ["radish", "onion", "beet", "sweetpotato", "carrot", "redgolem"],
    theme: { ...OUT, floor: "#dd8f5c", floor2: "#d18150", path: "#f0b27e", cliff: "#a84f35", cliffShade: "#7c3325", deep: "#7e3b3a", deep2: "#70322f", water: "#4aa3ad", waterLight: "#9fe0da", grass: "#b86a3f", leaf: "#7c8f45", leafShade: "#59692f", rock: "#b85e40", rockShade: "#873f2b", tree: "dead" },
    maps: [{ name: "Canyon Mouth", goal: "road", layout: "road", rooms: 8 }, { name: "Quarry Prisoners", goal: "rescue", layout: "ring", rooms: 9 }, { name: "Echo Cliffs", goal: "hunt", layout: "maze", rooms: 10 }, { name: "The Rockfall", goal: "waves", layout: "arena", rooms: 4 }, { name: "Deep Gorge", goal: "road", layout: "cross", rooms: 11 }, { name: "Carrot Stronghold", goal: "boss", layout: "maze", rooms: 7 }] },
  { id: "storm", name: "Storm Plains", ar: "السُّهُول", sky: 3, boss: "boss3", about: "Spears fly far over the wet grass.",
    foes: ["chili", "pepper", "corn", "broccoli", "eggplant", "bluegolem"],
    theme: { ...OUT, floor: "#6f9c78", floor2: "#62906d", path: "#b9b78e", cliff: "#6d6a63", cliffShade: "#4b4946", deep: "#3d5a66", deep2: "#35505c", water: "#3f86ad", waterLight: "#9bd0e6", grass: "#4b7c59", leaf: "#3f7c58", leafShade: "#295840", rock: "#8f9aa0", rockShade: "#667178", tree: "pine", night: "#a3bccf" },
    maps: [{ name: "Wet Fields", goal: "road", layout: "cross", rooms: 9 }, { name: "Flooded Village", goal: "rescue", layout: "ring", rooms: 10 }, { name: "Spear Hills", goal: "hunt", layout: "maze", rooms: 11 }, { name: "Eye of the Storm", goal: "waves", layout: "arena", rooms: 4 }, { name: "Broken Watchtowers", goal: "road", layout: "maze", rooms: 12 }, { name: "Pepper Barracks", goal: "boss", layout: "ring", rooms: 8 }] },
  { id: "citadel", name: "Night Citadel", ar: "الْقَلْعَة", sky: 4, boss: "boss4", about: "The overlord sits behind the last walls.",
    foes: ["coconut", "artichoke", "durian", "pumpkinknight", "pepper", "darkgolem"],
    theme: { ...OUT, edge: "#17142b", floor: "#6b6a93", floor2: "#5f5e87", path: "#9a94b8", cliff: "#4a4470", cliffShade: "#332e55", deep: "#211d3f", deep2: "#1b1835", water: "#3d6fae", waterLight: "#93c3ee", grass: "#55547c", leaf: "#44688a", leafShade: "#2f4a68", rock: "#8583a8", rockShade: "#5d5b82", tree: "pine", night: "#a6a9e0" },
    maps: [{ name: "Moonlit Approach", goal: "road", layout: "road", rooms: 10 }, { name: "The Dungeons", goal: "rescue", layout: "maze", rooms: 11 }, { name: "Captains' Court", goal: "hunt", layout: "cross", rooms: 11 }, { name: "Outer Wall", goal: "waves", layout: "arena", rooms: 4 }, { name: "Inner Keep", goal: "road", layout: "maze", rooms: 13 }, { name: "Overlord's Hall", goal: "boss", layout: "cross", rooms: 8 }] },
];
export interface Stage { id: string; index: number; act: number; map: number; level: number; name: string; goal: Goal; layout: Layout; rooms: number }
export const STAGES: Stage[] = ACTS.flatMap((a, act) => a.maps.map((m, map) => ({ ...m, id: `${a.id}-${map + 1}`, index: act * 6 + map, act, map, level: act * 6 + map + 1 })));
export const GOAL_TEXT: Record<Goal, string> = { road: "Reach the gate at the end of the road", rescue: "Free the 3 captured travelers", hunt: "Defeat the 3 captains", waves: "Survive 5 waves", boss: "Defeat the leader of the raiders" };
