/** The Arabic that beats a leader. The rules are in core/lure.ts, the numbers in LURE. */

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
/** What the leader says. */
export const SAYS = { wrong: "لَا! أَنَا قَوِيّ!", follow: "أَيْنَ؟ أَيْنَ؟", fall: "آه! حُفْرَة!", notHe: "لَيْسَ هُنَا!", notShe: "لَيْسَتْ هُنَا!", again: "أَنَا غَاضِب!" } as const;
