import { T } from "../lang";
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
/** With friends each of them hears another part. Every part rules out one of the two wrong chests, and two parts that follow each other rule out both. There are easy ones and harder ones. */
export const PARTS: ((right: Pick, odd: Pick, twin: Pick) => Clue)[][] = [
  [
    r => ({ ar: `الْكَنْزُ فِي صُنْدُوقٍ ${r.big ? "كَبِير" : "صَغِير"}.`, en: `The treasure is in a ${T(r.big ? "big" : "small")} chest.` }),
    (r, odd) => either(r, odd, p => hueById(p.hue).the, p => hueById(p.hue).en, "فِي الصُّنْدُوقِ", (x, y) => `The treasure is in the ${x} or ${y} chest.`),
    (r, _, twin) => either(r, twin, p => markById(p.mark).the, p => markById(p.mark).en, "بِجَانِبِ", (x, y) => `The treasure is next to ${x} or ${y}.`),
  ],
  [
    (_, odd) => ({ ar: `الْكَنْزُ لَيْسَ بِجَانِبِ ${markById(odd.mark).the}.`, en: `The treasure is not next to ${markById(odd.mark).en}.` }),
    (_, __, twin) => ({ ar: `الْكَنْزُ لَيْسَ فِي الصُّنْدُوقِ ${hueById(twin.hue).the}.`, en: `The treasure is not in the ${hueById(twin.hue).en} chest.` }),
    r => ({ ar: `الْكَنْزُ فِي صُنْدُوقٍ ${r.big ? "كَبِير" : "صَغِير"}.`, en: `The treasure is in a ${T(r.big ? "big" : "small")} chest.` }),
  ],
];
/** This one or that one, always in the same order, so that the order does not tell. */
function either(a: Pick, b: Pick, ar: (p: Pick) => string, en: (p: Pick) => string, where: string, says: (x: string, y: string) => string): Clue { const [x, y] = [a, b].sort((p, q) => (p.hue < q.hue ? -1 : 1)) as [Pick, Pick]; return { ar: `الْكَنْزُ ${where} ${ar(x)}ِ أَوِ ${ar(y)}.`, en: says(en(x), en(y)) }; }
/** The ways to say it, the easiest first. Each one fits exactly one of the three chests. */
export const CLUES: ((right: Pick, others: Pick[]) => Clue)[] = [
  r => ({ ar: `الْكَنْزُ فِي الصُّنْدُوقِ ${hueById(r.hue).the}.`, en: `The treasure is in the ${hueById(r.hue).en} chest.` }),
  r => ({ ar: `الْكَنْزُ بِجَانِبِ ${markById(r.mark).the}.`, en: `The treasure is next to ${markById(r.mark).en}.` }),
  (_, [a, b]) => ({ ar: `الْكَنْزُ لَيْسَ فِي الصُّنْدُوقِ ${hueById(a!.hue).the}، وَلَيْسَ بِجَانِبِ ${markById(b!.mark).the}.`, en: `The treasure is not in the ${hueById(a!.hue).en} chest, and it is not next to ${markById(b!.mark).en}.` }),
  (r, others) => { const twin = others.find(o => o.big === r.big)!; return { ar: `الْكَنْزُ فِي صُنْدُوقٍ ${r.big ? "كَبِير" : "صَغِير"}، وَلَيْسَ فِي ${hueById(twin.hue).the}.`, en: `The treasure is in a ${T(r.big ? "big" : "small")} chest, and not in the ${hueById(twin.hue).en} one.` }; },
];
