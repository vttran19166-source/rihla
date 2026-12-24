/** What the treasure keeper says. Three chests stand around him: each has its own colour and its own neighbour, two are of the same size. */
export interface Hue { id: string; ar: string; /** After "the chest". */ the: string; en: string; wood: string; shade: string }
export const HUES: Hue[] = [
  { id: "red", ar: "أَحْمَر", the: "الْأَحْمَر", en: "red", wood: "#d8402f", shade: "#98261b" }, { id: "blue", ar: "أَزْرَق", the: "الْأَزْرَق", en: "blue", wood: "#3b7fd4", shade: "#25558f" }, { id: "green", ar: "أَخْضَر", the: "الْأَخْضَر", en: "green", wood: "#4fa83a", shade: "#347526" },
  { id: "yellow", ar: "أَصْفَر", the: "الْأَصْفَر", en: "yellow", wood: "#f4cb2e", shade: "#b98d14" }, { id: "white", ar: "أَبْيَض", the: "الْأَبْيَض", en: "white", wood: "#f3efe4", shade: "#c0b8a6" }, { id: "black", ar: "أَسْوَد", the: "الْأَسْوَد", en: "black", wood: "#4a4550", shade: "#2f2b35" },
];
export type MarkId = "tree" | "rock" | "lamp" | "banner" | "fire";
export interface Mark { id: MarkId; the: string; en: string }
export const MARKS: Mark[] = [{ id: "tree", the: "الشَّجَرَة", en: "the tree" }, { id: "rock", the: "الصَّخْرَة", en: "the rock" }, { id: "lamp", the: "الْمِصْبَاح", en: "the lamp" }, { id: "banner", the: "الرَّايَة", en: "the flag" }, { id: "fire", the: "النَّار", en: "the fire" }];
export const hueById = (id: string) => HUES.find(h => h.id === id)!, markById = (id: string) => MARKS.find(m => m.id === id)!;
/** One of the three chests. */
export interface Pick { hue: string; mark: MarkId; big: boolean; right: boolean }
export interface Clue { ar: string; en: string }
/** The ways to say it, the easiest first. Each one fits exactly one of the three chests. */
export const CLUES: ((right: Pick, others: Pick[]) => Clue)[] = [
  r => ({ ar: `الْكَنْزُ فِي الصُّنْدُوقِ ${hueById(r.hue).the}.`, en: `The treasure is in the ${hueById(r.hue).en} chest.` }),
  r => ({ ar: `الْكَنْزُ بِجَانِبِ ${markById(r.mark).the}.`, en: `The treasure is next to ${markById(r.mark).en}.` }),
  (_, [a, b]) => ({ ar: `الْكَنْزُ لَيْسَ فِي الصُّنْدُوقِ ${hueById(a!.hue).the}، وَلَيْسَ بِجَانِبِ ${markById(b!.mark).the}.`, en: `The treasure is not in the ${hueById(a!.hue).en} chest, and it is not next to ${markById(b!.mark).en}.` }),
  (r, others) => { const twin = others.find(o => o.big === r.big)!; return { ar: `الْكَنْزُ فِي صُنْدُوقٍ ${r.big ? "كَبِير" : "صَغِير"}، وَلَيْسَ فِي ${hueById(twin.hue).the}.`, en: `The treasure is in a ${r.big ? "big" : "small"} chest, and not in the ${hueById(twin.hue).en} one.` }; },
];
