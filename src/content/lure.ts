/** The Arabic that beats a leader. The rules are in core/lure.ts, the numbers in LURE. */
import { T } from "../lang";

/** Things that can lie in a pit, by the Arabic of their word: true for a word that is a "she" in Arabic. Only words for one thing, only where every book agrees, and only with a picture that cannot be mistaken for another one here. */
export const THINGS: Record<string, boolean> = {
  "مِفْتَاح": false, "كِتَاب": false, "خُبْز": false, "سَيْف": false, "قَلَم": false, "قَمِيص": false, "تُرْس": false, "حَجَر": false, "كُرْسِيّ": false, "هَاتِف": false, "مِصْبَاح": false, "دَلْو": false, "تَاج": false,
  "حَبْل": false, "خَاتَم": false, "طَبَق": false, "مِعْطَف": false, "كُوب": false, "قُفْل": false, "جَرَس": false, "حَاسُوب": false, "عَظْم": false, "حِذَاء": false,
  "تُفَّاحَة": true, "سَاعَة": true, "صُورَة": true, "هَدِيَّة": true, "خَرِيطَة": true, "كُرَة": true, "جَرِيدَة": true, "زَهْرَة": true, "حَقِيبَة": true, "سَلَّة": true, "دَرَّاجَة": true,
  "بَيْضَة": true, "مِظَلَّة": true, "قُبَّعَة": true, "شَمْعَة": true, "مِلْعَقَة": true, "مِطْرَقَة": true, "نَظَّارَة": true, "رِيشَة": true, "مِكْنَسَة": true, "خُوذَة": true, "بُوصَلَة": true, "جَوْهَرَة": true,
};
/** The right place, and others that are not true. The last ones differ by one small word only and come later in the fight. */
export const PIT = { ar: "فِي الْحُفْرَة", en: "in the pit" } as const;
export const ELSEWHERE = [
  [{ ar: "فِي الْبَيْت", en: "in the house" }, { ar: "تَحْتَ الشَّجَرَة", en: "under the tree" }, { ar: "فَوْقَ الْجَبَل", en: "on the mountain" }, { ar: "فِي الْبَحْر", en: "in the sea" }],
  [{ ar: "فَوْقَ الْحُفْرَة", en: "above the pit" }, { ar: "قُرْبَ الْحُفْرَة", en: "near the pit" }],
] as const;
export const HE = "هُوَ", SHE = "هِيَ";
/** What stands around the Citrus Bandit King: true for a "she". Two of each, so that both kinds are always there. */
export const CRASH: Record<string, { en: string; she: boolean }> = { "شَجَرَة": { en: "a tree", she: true }, "بَاب": { en: "a door", she: false }, "خَيْمَة": { en: "a tent", she: true }, "حَجَر": { en: "a stone", she: false } };
export const THIS = { he: "هَذَا", she: "هَذِهِ" } as const;
/** Orders for the camel of the Pepper General: to a he and to a she. The first of each list is the right one. */
export const CAMEL = { he: "جَمَل", she: "نَاقَة" } as const;
export const ORDERS: readonly (readonly { he: string; she: string; en: string }[])[] = [
  [{ he: "تَعَالَ!", she: "تَعَالَيْ!", en: "Come!" }, { he: "قِفْ!", she: "قِفِي!", en: "Stop!" }, { he: "اِذْهَبْ!", she: "اِذْهَبِي!", en: "Go away!" }, { he: "نَمْ!", she: "نَامِي!", en: "Sleep!" }],
  [{ he: "صُبَّ الْمَاء!", she: "صُبِّي الْمَاء!", en: "Pour the water!" }, { he: "اِشْرَبِ الْمَاء!", she: "اِشْرَبِي الْمَاء!", en: "Drink the water!" }, { he: "خُذِ الْمَاء!", she: "خُذِي الْمَاء!", en: "Take the water!" }],
];
/** The painted gates of the Eggplant Overlord, by the colour as it is taught, and the same for a "she". */
export const COLOURS: Record<string, { she: string; en: string; paint: string }> = { "أَحْمَر": { she: "حَمْرَاء", en: T("red//door"), paint: "#d8372c" }, "أَزْرَق": { she: "زَرْقَاء", en: T("blue//door"), paint: "#2f7fd6" }, "أَصْفَر": { she: "صَفْرَاء", en: T("yellow//door"), paint: "#f6c52c" }, "أَبْيَض": { she: "بَيْضَاء", en: T("white//door"), paint: "#fbf6ea" }, "أَخْضَر": { she: "خَضْرَاء", en: T("green//door"), paint: "#4f9e3f" }, "أَسْوَد": { she: "سَوْدَاء", en: T("black//door"), paint: "#2c2430" } };
export const DOOR = { he: "الْبَابَ", she: "الْبَوَّابَةَ" } as const;
/** Who fights in which way. */
export type LureKind = "crash" | "pit" | "camel" | "gate";
export const LURES: Record<string, LureKind> = { boss1: "crash", boss2: "pit", boss3: "camel", boss4: "gate" };
/** What the leader says, and what is shown while he can be hurt. */
export const SAYS = { wrong: "لَا! أَنَا قَوِيّ!", follow: "أَيْنَ؟ أَيْنَ؟", mine: "لِي!", hot: "أَنَا حَارّ!", notHe: "لَيْسَ هُنَا!", notShe: "لَيْسَتْ هُنَا!", again: "أَنَا غَاضِب!" } as const;
export const FALLS: Record<LureKind, { ar: string; now: string }> = { crash: { ar: "آه! رَأْسِي!", now: "He is dizzy! Hit him now!" }, pit: { ar: "آه! حُفْرَة!", now: "He is stuck! Hit him now!" }, camel: { ar: "آه! بَارِد!", now: "He is cold! Hit him now!" }, gate: { ar: "آه! مَاء!", now: "He slipped! Hit him now!" } };
