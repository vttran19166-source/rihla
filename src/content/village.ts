/** The camp grows: rescued travelers come to live there. Never change an id: saves use them. */
export type PlotId = "farm" | "wood" | "school" | "stable";
export interface Plot { id: PlotId; /** The place, and who lives there. */ name: string; ar: string; tr: string; who: string; whoAr: string; about: string; /** Comes after so many different maps with captured travelers were beaten. */ from: number; /** What a level gives. */ gives: (level: number) => string }
export const PLOT_LEVELS = 5;
/** For each level. A place can be raised as far as the number of rescue maps that were beaten. */
export const VILLAGE = {
  gold: [150, 1500, 5000, 14000, 30000], scrap: [3, 10, 25, 50, 90],
  /** Herbs that grow for every beaten map, and how many maps the field can wait for its harvest. */
  herbs: [4, 7, 10, 14, 18], fieldWaits: 4,
  /** From this level on the farmer also has dates or lentils, and the soup or dates are made at once. */
  foodFrom: 3,
  store: [12, 20, 30, 40, 50],
  /** Words in a lesson; the part of a level that it pays; lessons that can wait. */
  words: 5, xp: [0.03, 0.035, 0.04, 0.05, 0.06], lessonsWait: 2,
  trips: [1, 1, 2, 2, 3], carry: [1, 1.15, 1.3, 1.5, 1.75],
} as const;
export const STORE_MAX = VILLAGE.store[PLOT_LEVELS - 1]!;
export const PLOTS: Plot[] = [
  { id: "farm", name: "Field", ar: "حَقْل", tr: "ḥaql", who: "Farmer", whoAr: "فَلَّاح", about: "Grows herbs for the cook while you are on the road.", from: 1, gives: n => `${VILLAGE.herbs[n - 1]} herbs for every map you beat${n >= VILLAGE.foodFrom ? ", and dates of strength or lentil soup" : ""}` },
  { id: "school", name: "School", ar: "مَدْرَسَة", tr: "madrasah", who: "Teacher", whoAr: "مُعَلِّم", about: `Gives a lesson of ${VILLAGE.words} words after every map you beat. All right answers make your hero wiser in the ways of the road.`, from: 1, gives: n => `${Math.round(VILLAGE.xp[n - 1]! * 100 * 10) / 10}% of a level for every lesson` },
  { id: "wood", name: "Workshop", ar: "وَرْشَة", tr: "warshah", who: "Carpenter", whoAr: "نَجَّار", about: "Builds shelves for the things you want to keep.", from: 2, gives: n => `${VILLAGE.store[n - 1]} places in the store` },
  { id: "stable", name: "Stable", ar: "إِسْطَبْل", tr: "isṭabl", who: "Stable keeper", whoAr: "سَائِس", about: "Sends companions that stay at home on missions.", from: 2, gives: n => `${VILLAGE.trips[n - 1]} ${VILLAGE.trips[n - 1] === 1 ? "mission" : "missions"} at a time${n > 1 ? `, and they bring back ${Math.round((VILLAGE.carry[n - 1]! - 1) * 100)}% more` : ""}` },
];
export const plotById = (id: PlotId) => PLOTS.find(p => p.id === id)!;
/** Missions: maps that have to be beaten until the companion is back, and what one with 1 star brings. */
export type TripKind = "herbs" | "scrap" | "find";
export const TRIPS: Record<TripKind, { name: string; ar: string; maps: number; amount: number }> = {
  herbs: { name: "Gather herbs", ar: "جَمْعُ الْأَعْشَاب", maps: 2, amount: 12 },
  scrap: { name: "Collect scrap", ar: "جَمْعُ الْحَدِيد", maps: 2, amount: 14 },
  find: { name: "Search for equipment", ar: "الْبَحْثُ عَنِ الْعَتَاد", maps: 4, amount: 1 },
};
