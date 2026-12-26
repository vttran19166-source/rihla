import { HUES, MARKS } from "./riddles";
import type { Clue } from "./riddles";

/** The road guide and the lost traveler. from: the first map that can have them. chance: part of the maps after that. */
export const WAYFARERS = { guide: { from: 2, chance: 0.55 }, lost: { from: 3, chance: 0.5, /** Seconds that he fights beside whoever helped him, and which companion he is meanwhile. */ stays: 90, unit: "blade" } } as const;

/** Who they are. The pictures are borrowed until they have their own, see docs/ART_GUIDE.md. */
export const GUIDE = { art: "trader", name: "Road guide", ar: "دَلِيلُ الطَّرِيق" }, LOST = { art: "u_blade", name: "Lost traveler", ar: "الْمُسَافِرُ التَّائِه" };
/** Right and left as one sees them on the screen. */
export type Side = "right" | "left";
export const SIDES: Record<Side, { ar: string; to: string; en: string }> = { right: { ar: "يَمِين", to: "إِلَى الْيَمِينِ", en: "right" }, left: { ar: "يَسَار", to: "إِلَى الْيَسَارِ", en: "left" } };
export const otherSide = (s: Side): Side => (s === "right" ? "left" : "right");
/** What the road guide says when the way on is on this side, the easiest first. */
export const WAYS: ((good: Side) => Clue)[] = [
  s => ({ ar: `${SIDES[s].ar}! الطَّرِيقُ ${SIDES[s].to}.`, en: `${s === "right" ? "Right" : "Left"}! The way is to the ${SIDES[s].en}.` }),
  s => ({ ar: `اِذْهَبْ ${SIDES[s].to}.`, en: `Go to the ${SIDES[s].en}.` }),
  s => ({ ar: `لَا تَذْهَبْ ${SIDES[otherSide(s)].to}!`, en: `Do not go to the ${SIDES[otherSide(s)].en}!` }),
  s => ({ ar: `مَنْ ذَهَبَ ${SIDES[otherSide(s)].to} رَجَعَ إِلَيَّ.`, en: `Whoever went to the ${SIDES[otherSide(s)].en} came back to me.` }),
  s => ({ ar: `اُسْلُكِ الطَّرِيقَ الَّذِي ${SIDES[s].to}.`, en: `Take the road that goes to the ${SIDES[s].en}.` }),
  s => ({ ar: `اِنْعَطِفْ ${SIDES[s].to}، وَلَا تَدْخُلْ ${SIDES[otherSide(s)].to}.`, en: `Turn to the ${SIDES[s].en}, and do not enter on the ${SIDES[otherSide(s)].en}.` }),
];

/** What a lost traveler can ask for. All three lie side by side, and only pictures tell them apart. wants: how he asks, the easiest first. */
export type WareId = "water" | "key" | "bread";
export interface Ware { id: WareId; ar: string; en: string; wants: Clue[] }
export const WARES: Ware[] = [
  { id: "water", ar: "مَاء", en: "water", wants: [{ ar: "أُرِيدُ مَاءً، مِنْ فَضْلِك.", en: "I would like water, please." }, { ar: "أَيْنَ الْمَاء؟ أُرِيدُ أَنْ أَشْرَب.", en: "Where is the water? I want to drink." }, { ar: "أَنَا عَطْشَانُ جِدًّا.", en: "I am very thirsty." }, { ar: "أَحْضِرْ لِي مَاءً بَارِدًا، فَقَدْ جَفَّ حَلْقِي.", en: "Bring me cold water, my throat is dry." }] },
  { id: "key", ar: "مِفْتَاح", en: "a key", wants: [{ ar: "أُرِيدُ مِفْتَاحِي، مِنْ فَضْلِك.", en: "I would like my key, please." }, { ar: "أَيْنَ مِفْتَاحِي؟ بَيْتِي مُغْلَق.", en: "Where is my key? My house is locked." }, { ar: "لَا أَسْتَطِيعُ أَنْ أَفْتَحَ بَابَ بَيْتِي.", en: "I cannot open the door of my house." }, { ar: "ضَاعَ مِفْتَاحِي هُنَاك، أَحْضِرْهُ لِي مِنْ فَضْلِك.", en: "My key was lost over there, bring it to me please." }] },
  { id: "bread", ar: "خُبْز", en: "bread", wants: [{ ar: "أُرِيدُ خُبْزًا، مِنْ فَضْلِك.", en: "I would like bread, please." }, { ar: "أَيْنَ الْخُبْز؟ أُرِيدُ أَنْ آكُل.", en: "Where is the bread? I want to eat." }, { ar: "أَنَا جَائِعٌ جِدًّا.", en: "I am very hungry." }, { ar: "أَحْضِرْ لِي خُبْزًا، لَمْ آكُلْ مُنْذُ الصَّبَاح.", en: "Bring me bread, I have not eaten since morning." }] },
];
export const wareById = (id: WareId) => WARES.find(w => w.id === id)!;
/** He was given the wrong thing: he says what it is, and asks once more in the easiest way. */
export const notThis = (got: Ware, want: Ware): Clue => ({ ar: `لَا، هَذَا ${got.ar}. ${want.wants[0]!.ar}`, en: `No, this is ${got.en}. ${want.wants[0]!.en}` });
export const THANKS: Clue = { ar: "شُكْرًا! أَنَا مَعَك.", en: "Thank you! I am with you." };

/** Words that friends can call to each other about the three chests. The list is fixed, so nothing else can be sent. */
export const CALLS: { id: string; ar: string }[] = [...HUES.map(h => ({ id: h.id, ar: h.ar })), ...MARKS.map(m => ({ id: m.id as string, ar: m.the })), { id: "big", ar: "كَبِير" }, { id: "small", ar: "صَغِير" }];
/** The same word with "not" before it has a number this much higher. */
export const NOT = 32;
export const callText = (n: number) => { const c = CALLS[n % NOT]; return c && n >= 0 && n < NOT * 2 ? `${n >= NOT ? "لَيْسَ " : ""}${c.ar}` : null; };
