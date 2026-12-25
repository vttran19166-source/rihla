/** The dry oasis next to the camp, which the player brings back to life. Never change an id: saves use them. */
export type GoodId = "wood" | "seeds" | "water";
export type Goods = Record<GoodId, number>;
export interface Good { id: GoodId; name: string; ar: string; tr: string; from: string; color: string }
export const GOODS: Good[] = [
  { id: "wood", name: "Wood", ar: "خَشَب", tr: "khashab", from: "Walk into piles of wood", color: "#e0a868" },
  { id: "seeds", name: "Seeds", ar: "بُذُور", tr: "budhūr", from: "Raiders drop them", color: "#ffe08a" },
  { id: "water", name: "Water", ar: "مَاء", tr: "māʾ", from: "Drink from wells, break jars", color: "#8fe0ff" },
];
export const GOOD = Object.fromEntries(GOODS.map(g => [g.id, g])) as Record<GoodId, Good>;
export const isGood = (x: string): x is GoodId => x in GOOD;
/** Most of one kind that a save can hold. */
export const GOODS_MAX = 9999;

export type BuildId = "spring" | "orchard" | "bakery" | "guests" | "shop" | "library";
export const BUILD_LEVELS = 3;
export const OASIS = {
  /** What maps give, by region: wood in a pile, water in a well. The chance of seeds from a raider and of water in a jar. */
  pile: [2, 2, 3, 3, 4], well: [3, 3, 4, 4, 5], seeds: 0.075, jar: 0.3,
  /** Piles on a map: one for so many rooms, but never fewer than the least. */
  pileRooms: 4, pilesLeast: 3,
  /** After so many different maps the first level can be built; and how many more each further level needs. */
  step: 8,
  /** What each level gives after a beaten map. dates: one after so many maps. bread: part of a level, once a day. gold: times the level of the hero, and a little more. */
  water: [1, 2, 3], dates: [3, 2, 1], bread: [0.05, 0.08, 0.12], gold: [5, 10, 16], swap: [3, 2, 1], scrap: [1, 2, 3],
} as const;
export interface Building {
  id: BuildId; name: string; ar: string; tr: string; about: string;
  /** Different maps that have to be beaten before the first level. */ from: number;
  /** Price of each level. */ cost: readonly [Goods, Goods, Goods];
  /** The words of each level: its own, taught here and nowhere else, or one from the long list that belongs to it. */ words: readonly [string[], string[], string[]];
  gives: (level: number) => string;
}
const c = (wood: number, seeds: number, water: number): Goods => ({ wood, seeds, water });
export const BUILDINGS: Building[] = [
  { id: "spring", name: "Well", ar: "بِئْر", tr: "biʾr", about: "Its water fills the pool again.", from: 1, cost: [c(4, 2, 2), c(16, 6, 12), c(34, 14, 30)],
    words: [["بِئْر", "دَلْو", "حَبْل"], ["عَمِيق", "نَظِيف", "جَرَّة"], ["قَنَاة", "قَطْرَة", "كُوب"]], gives: n => `${OASIS.water[n - 1]} water after every map you beat` },
  { id: "orchard", name: "Orchard", ar: "بُسْتَان", tr: "bustān", about: "Palms that carry dates.", from: 2, cost: [c(4, 10, 6), c(8, 24, 18), c(16, 50, 34)],
    words: [["بُسْتَان", "بُذُور", "نَخْلَة"], ["غُصْن", "عُشْب", "زَهْرَة"], ["مِجْرَفَة", "سَلَّة", "ظِلّ"]], gives: n => `Dates of strength ${OASIS.dates[n - 1] === 1 ? "after every map" : `after every ${OASIS.dates[n - 1]} maps`} you beat` },
  { id: "bakery", name: "Bakery", ar: "مَخْبَز", tr: "makhbaz", about: "Fresh bread, once a day.", from: 4, cost: [c(10, 8, 5), c(24, 18, 14), c(46, 38, 28)],
    words: [["مَخْبَز", "فُرْن", "طَحِين"], ["عَجِين", "قَمْح", "مِلْح"], ["رَغِيف", "لَذِيذ", "كَعْك"]], gives: n => `The first map you beat each day gives ${Math.round(OASIS.bread[n - 1]! * 100)}% of a level more` },
  { id: "guests", name: "Guest house", ar: "دَارُ الضُّيُوف", tr: "dāru ḍ-ḍuyūf", about: "Travelers sleep here and pay for it.", from: 6, cost: [c(16, 5, 6), c(36, 12, 14), c(70, 24, 28)],
    words: [["غُرْفَة", "سَقْف", "ضَيْف"], ["سَجَّادَة", "وِسَادَة", "طَاوِلَة"], ["مَطْبَخ", "بَطَّانِيَّة", "أَهْلًا"]], gives: n => `${OASIS.gold[n - 1]} gold for each level of your hero, after every map you beat` },
  { id: "shop", name: "Shop", ar: "مَتْجَر", tr: "matjar", about: "Swaps wood, seeds and water.", from: 8, cost: [c(12, 6, 6), c(26, 16, 16), c(50, 32, 32)],
    words: [["مَتْجَر", "ثَمَن", "مِيزَان"], ["رَخِيص", "غَالٍ", "بَضَائِع"], ["عَرَبَة", "فَاتُورَة", "كِيس"]], gives: n => `Swap ${OASIS.swap[n - 1]} of one kind for 1 of another` },
  { id: "library", name: "Library", ar: "مَكْتَبَة", tr: "maktabah", about: "Whoever reads remembers more.", from: 10, cost: [c(14, 4, 4), c(32, 10, 10), c(62, 22, 22)],
    words: [["مَكْتَبَة", "رَفّ", "صَفْحَة"], ["حِبْر", "قِصَّة", "جُمْلَة"], ["دَرْس", "مُعْجَم", "عِلْم"]], gives: n => `${OASIS.scrap[n - 1]} more scrap for each right word at the cook` },
];
export const buildingById = (id: BuildId) => BUILDINGS.find(b => b.id === id)!;
export const isBuilding = (x: string): x is BuildId => BUILDINGS.some(b => b.id === x);
export const OASIS_FULL = BUILDINGS.length * BUILD_LEVELS;
/** Words that only the oasis teaches; then they come back everywhere like the others. [Arabic, English, picture]. Never change the Arabic of a word: saves count by it. */
export const OASIS_LIST: readonly (readonly [ar: string, en: string, pic: string])[] = [
  ["بِئْر", "well", "#well"], ["عَمِيق", "deep", "#deep"], ["نَظِيف", "clean", "=✨"], ["قَنَاة", "canal", "#canal"], ["قَطْرَة", "drop", "#drop"],
  ["بُسْتَان", "orchard", "#orchard"], ["بُذُور", "seeds", "#seeds"], ["غُصْن", "branch", "#branch"], ["عُشْب", "grass", "=🌿"], ["مِجْرَفَة", "shovel", "#shovel"],
  ["مَخْبَز", "bakery", "=🥐"], ["فُرْن", "oven", "#oven"], ["طَحِين", "flour", "#flour"], ["عَجِين", "dough", "#dough"], ["رَغِيف", "loaf", "=🍞"], ["لَذِيذ", "delicious", "=👌"],
  ["غُرْفَة", "room", "#room"], ["سَقْف", "roof", "#roof"], ["ضَيْف", "guest", "=🧳"], ["سَجَّادَة", "carpet", "#carpet"], ["وِسَادَة", "pillow", "#pillow"], ["طَاوِلَة", "table", "#table"], ["مَطْبَخ", "kitchen", "=🍳"], ["بَطَّانِيَّة", "blanket", "#blanket"], ["أَهْلًا", "welcome!", "=👋🏠"],
  ["مَتْجَر", "shop", "=🏬"], ["ثَمَن", "price", "=🏷️"], ["رَخِيص", "cheap", "=📉"], ["غَالٍ", "expensive", "=📈"], ["بَضَائِع", "goods", "#goods"], ["عَرَبَة", "cart", "#cart"], ["فَاتُورَة", "bill", "=🧾"],
  ["مَكْتَبَة", "library", "=📚"], ["رَفّ", "shelf", "#shelf"], ["صَفْحَة", "page", "=📄"], ["حِبْر", "ink", "#ink"], ["قِصَّة", "story", "=📜"], ["جُمْلَة", "sentence", "=📝"], ["دَرْس", "lesson", "=🎓"], ["مُعْجَم", "dictionary", "=📕"], ["عِلْم", "knowledge, science", "=🧪"],
];
