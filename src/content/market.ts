/** What is said when bargaining with a merchant on the way. Prices are counted in sacks of gold, because the numbers up to nine are words of the game. */
import { T } from "../lang";
export const MARKET = {
  /** From this map on (0 is the first): by then most numbers were on road signs. */ from: 3,
  /** On so many of the maps where he can be. */ chance: 0.45,
  /** What he asks for first, in sacks. */ ask: 9,
  /** He never goes below one of these; he does not say so. */ least: [5, 6],
  /** The first price, compared with what the trader in the camp takes for the same item. */ dear: 1.5,
  /** On so many visits his goods are epic; otherwise rare. */ epic: 0.3,
};
/** The numbers alone, as they are taught, and in front of "sacks". */
export const COUNT = ["", "وَاحِد", "اِثْنَان", "ثَلَاثَة", "أَرْبَعَة", "خَمْسَة", "سِتَّة", "سَبْعَة", "ثَمَانِيَة", "تِسْعَة", "عَشَرَة"];
export const COUNT_EN = ["", T("one"), T("two"), T("three"), T("four"), T("five"), T("six"), T("seven"), T("eight"), T("nine"), T("ten")];
export const sacks = (n: number) => `${COUNT[n]!}ُ أَكْيَاس`;

export type SayKind = "hello" | "price" | "dear" | "please" | "bye" | "yes" | "no" | "thanks";
/** What the player can say besides a number. */
export const PHRASES: { id: SayKind; ar: string; en: string }[] = [
  { id: "dear", ar: "غَالٍ!", en: "Too expensive!" }, { id: "please", ar: "مِنْ فَضْلِكَ", en: "Please" }, { id: "price", ar: "بِكَمْ هَذَا؟", en: "How much?" }, { id: "bye", ar: "لَا، شُكْرًا", en: "No, thanks" }, { id: "yes", ar: "نَعَم، مُوَافِق", en: "Yes, I agree" },
];
export type Line = [ar: string, en: string];
const N = (n: number) => COUNT[n]!, E = (n: number) => COUNT_EN[n]!, up = (s: string) => s[0]!.toUpperCase() + s.slice(1);
/** What he answers. n: his price now; o: what the player offered. */
export const LINES = {
  price: (n: number): Line => [`السِّعْرُ ${sacks(n)}.`, `The price is ${E(n)} sacks.`],
  hello: (n: number): Line => [`أَهْلًا وَسَهْلًا! السِّعْرُ ${sacks(n)}.`, `Welcome! The price is ${E(n)} sacks.`],
  dear: (n: number): Line => [`غَالٍ؟ حَسَنًا، ${N(n)}.`, `Expensive? All right, ${E(n)}.`],
  please: (n: number): Line => [`كَلَامٌ جَمِيل! ${N(n)}.`, `Nice words! ${up(E(n))}.`],
  wait: (n: number): Line => [`اِنْتَظِرْ! ${N(n)}.`, `Wait! ${up(E(n))}.`],
  counter: (n: number, o: number): Line => [`${N(o)}؟ لَا! ${N(n)}.`, `${up(E(o))}? No! ${up(E(n))}.`],
  low: (_: number, o: number): Line => [`${N(o)}؟ هَذَا قَلِيلٌ جِدًّا!`, `${up(E(o))}? That is very little!`],
  last: (n: number): Line => [`لَا. ${N(n)}. هَذَا آخِرُ سِعْرٍ عِنْدِي.`, `No. ${up(E(n))}. That is my last price.`],
  again: (): Line => ["نَعَم، نَعَم. قُلْ رَقْمًا!", "Yes, yes. Say a number!"],
  agreed: (n: number): Line => [`اِتَّفَقْنَا! ${sacks(n)}.`, `Agreed! ${up(E(n))} sacks.`],
  honest: (n: number): Line => [`لَا، لَا! ${N(n)} فَقَطْ.`, `No, no! Only ${E(n)}.`],
  bye: (): Line => ["مَعَ السَّلَامَة!", "Goodbye!"],
  what: (): Line => ["مَاذَا؟ لَا أَفْهَم.", "What? I do not understand."],
  paid: (): Line => ["شُكْرًا! مُبَارَكٌ عَلَيْك!", "Thank you! Enjoy it!"],
};
