/**
 * The small grammar lessons of the gatekeeper, the easiest first. Each has one rule in a few plain words, two examples, and questions with two or three answers.
 * The nouns are words of the game with a picture; every word here that ends in ة is feminine and every other one is masculine, so the rule always works.
 * Never change an id: saves count the right answers of each lesson. The pronunciation is made by core/script.ts.
 */
import { meaning } from "../lang";
import { aThing, isLike, ofOne, owner, theThing, twoThings } from "../lang/nouns";
export interface Noun { ar: string; en: string; pic: string; fem: boolean }
const noun = (ar: string, en: string, pic: string): Noun => ({ ar, en: meaning(ar, en), pic, fem: ar.endsWith("ة") });
export const NOUNS: Noun[] = [
  noun("بَيْت", "house", "🏠"), noun("بَاب", "door", "🚪"), noun("كِتَاب", "book", "📖"), noun("مِفْتَاح", "key", "🔑"), noun("قَلَم", "pen", "🖊️"), noun("جَبَل", "mountain", "⛰️"), noun("قَمِيص", "shirt", "👕"), noun("هَاتِف", "phone", "📱"), noun("مِصْبَاح", "lamp", "💡"), noun("قِطَار", "train", "🚆"), noun("جِسْر", "bridge", "🌉"), noun("خَاتَم", "ring", "💍"), noun("قَارِب", "boat", "⛵"), noun("تَاج", "crown", "👑"),
  noun("شَجَرَة", "tree", "🌳"), noun("سَيَّارَة", "car", "🚗"), noun("مِظَلَّة", "umbrella", "☂️"), noun("دَرَّاجَة", "bicycle", "🚲"), noun("تُفَّاحَة", "apple", "🍎"), noun("وَرْدَة", "rose", "🌹"), noun("سَاعَة", "clock", "🕰️"), noun("سَفِينَة", "ship", "🚢"), noun("خَيْمَة", "tent", "⛺"), noun("خَرِيطَة", "map", "🗺️"), noun("شَمْعَة", "candle", "🕯️"), noun("حَقِيبَة", "backpack", "🎒"), noun("كُرَة", "ball", "⚽"), noun("مِلْعَقَة", "spoon", "🥄"),
];
/** Letters that swallow the l of the article: ash-shajara. */
const SUN = "تثدذرزسشصضطظلن";
/** "the" before a noun. */
export const the = (ar: string) => (SUN.includes(ar[0]!) ? `ال${ar[0]}\u0651${ar.slice(1)}` : `الْ${ar}`);

/** Someone asks, the player answers. ask: what the gatekeeper says. mean: what the answer has to say, when the picture alone does not tell. whole: the answer as a sentence. why: the rule for just this answer, shown after a mistake. */
export interface GateQuestion { rule: string; ask: { ar: string; en: string }; pic: string; mean?: string; options: string[]; right: string; whole: { ar: string; en: string }; why: string }
export interface Rule { id: string; name: string; ar: string; /** The rule in plain English. **word** is Arabic. */ text: string[]; shows: { ar: string; en: string; pic: string }[]; /** n: a noun to ask about; other: another one of the same gender. dice: 0 to 1. */ make: (n: Noun, other: Noun, dice: number) => Omit<GateQuestion, "rule">; /** Only these nouns. */ only?: (n: Noun) => boolean }

const kind = (n: Noun) => (n.fem ? `**${n.ar}** ends in **ة**, so it is feminine` : `**${n.ar}** does not end in **ة**, so it is masculine`);
const ADJECTIVES = [["كَبِير", "big"], ["صَغِير", "small"], ["جَدِيد", "new"], ["جَمِيل", "beautiful"]] as const;
const twoOf = (n: Noun) => (n.fem ? `${n.ar.slice(0, -1)}تَان` : `${n.ar}َان`);
const OWN = [["ِي", "my"], ["ُهُ", "his"], ["ُهَا", "her"]] as const;
export const RULES: Rule[] = [
  { id: "this", name: "This is…", ar: "هَذَا وَهَذِهِ", text: ["Every thing in Arabic is masculine or feminine. Words that end in **ة** are nearly always feminine.", "For “this is” you say **هَذَا** before a masculine word and **هَذِهِ** before a feminine word. There is no word for “is” or “a”."],
    shows: [{ ar: "هَذَا بَاب", en: "This is a door", pic: "🚪" }, { ar: "هَذِهِ شَجَرَة", en: "This is a tree", pic: "🌳" }],
    make: n => { const right = n.fem ? "هَذِهِ" : "هَذَا"; return { ask: { ar: "مَا هَذَا؟", en: "What is this?" }, pic: n.pic, options: ["هَذَا", "هَذِهِ"].map(x => `${x} ${n.ar}`), right: `${right} ${n.ar}`, whole: { ar: `${right} ${n.ar}`, en: `This is ${aThing(n.ar, n.en)}` }, why: `${kind(n)}: **${right}**.` }; } },
  { id: "isit", name: "Is this…?", ar: "هَلْ", text: ["Put **هَلْ** in front, and a sentence becomes a question. Nothing else changes.", "You answer with **نَعَم** (yes) or **لَا** (no)."],
    shows: [{ ar: "هَلْ هَذَا بَاب؟", en: "Is this a door?", pic: "🚪" }, { ar: "نَعَم، هَذَا بَاب", en: "Yes, this is a door", pic: "🚪" }],
    make: (n, other, dice) => { const it = n.fem ? "هَذِهِ" : "هَذَا", yes = dice < 0.5, asked = yes ? n : other; return { ask: { ar: `هَلْ ${it} ${asked.ar}؟`, en: `Is this ${aThing(asked.ar, asked.en)}?` }, pic: n.pic, options: ["نَعَم", "لَا"], right: yes ? "نَعَم" : "لَا", whole: { ar: `${yes ? "نَعَم" : "لَا"}، ${it} ${n.ar}`, en: `${yes ? "Yes" : "No"}, this is ${aThing(n.ar, n.en)}` }, why: `He asked about **${asked.ar}** (${asked.en}). The picture shows **${n.ar}** (${n.en}).` }; } },
  { id: "the", name: "A door, the door", ar: "ال", text: ["Arabic has no word for “a”. **بَاب** alone means “a door”.", "For “the” you put **ال** in front of the word: **الْبَاب** is “the door”."],
    shows: [{ ar: "بَاب", en: "a door", pic: "🚪" }, { ar: "الْبَاب", en: "the door", pic: "🚪" }], only: n => !SUN.includes(n.ar[0]!),
    make: (n, _, dice) => { const t = dice < 0.5, right = t ? the(n.ar) : n.ar, mean = t ? theThing(n.ar, n.en) : aThing(n.ar, n.en); return { ask: { ar: "مَاذَا تَقُول؟", en: "What do you say?" }, pic: n.pic, mean, options: [n.ar, the(n.ar)], right, whole: { ar: right, en: mean }, why: t ? `“The” is **ال** in front of the word: **${right}**.` : `“${aThing(n.ar, n.en)}” is the word alone, without **ال**: **${right}**.` }; } },
  { id: "heshe", name: "It is here", ar: "هُوَ وَهِيَ", text: ["**هُوَ** means “he” and **هِيَ** means “she”.", "Arabic has no word for “it”. A masculine thing is **هُوَ** and a feminine thing is **هِيَ**."],
    shows: [{ ar: "أَيْنَ الْبَاب؟ هُوَ هُنَا", en: "Where is the door? It is here", pic: "🚪" }, { ar: "أَيْنَ الْخَيْمَة؟ هِيَ هُنَا", en: "Where is the tent? It is here", pic: "⛺" }],
    make: n => { const it = n.fem ? "هِيَ" : "هُوَ"; return { ask: { ar: `أَيْنَ ${the(n.ar)}؟`, en: `Where is ${theThing(n.ar, n.en)}?` }, pic: n.pic, options: ["هُوَ هُنَا", "هِيَ هُنَا"], right: `${it} هُنَا`, whole: { ar: `${it} هُنَا`, en: "It is here" }, why: `${kind(n)}: **${it}**.` }; } },
  { id: "big", name: "The house is big", ar: "كَبِير وَكَبِيرَة", text: ["A word that describes something follows it, and gets **ة** when the thing is feminine.", "**كَبِير** is “big” for a masculine word, **كَبِيرَة** is “big” for a feminine word."],
    shows: [{ ar: "الْبَيْتُ كَبِير", en: "The house is big", pic: "🏠" }, { ar: "السَّفِينَةُ كَبِيرَة", en: "The ship is big", pic: "🚢" }],
    make: (n, _, dice) => { const [a, en] = ADJECTIVES[Math.min(3, Math.floor(dice * 4))]!, right = n.fem ? `${a}َة` : a; return { ask: { ar: `كَيْفَ ${the(n.ar)}؟`, en: `How is ${theThing(n.ar, n.en)}?` }, pic: n.pic, mean: isLike(n.ar, n.en, en), options: [`${the(n.ar)}ُ ${a}`, `${the(n.ar)}ُ ${a}َة`], right: `${the(n.ar)}ُ ${right}`, whole: { ar: `${the(n.ar)}ُ ${right}`, en: isLike(n.ar, n.en, en) }, why: `${kind(n)}: **${right}**.` }; } },
  { id: "two", name: "Two doors", ar: "بَابَان", text: ["For two of something you need no number. You put **ان** at the end of the word.", "A word with **ة** gets **تان**: the **ة** opens and becomes **ت**."],
    shows: [{ ar: "بَابَان", en: "two doors", pic: "🚪🚪" }, { ar: "شَجَرَتَان", en: "two trees", pic: "🌳🌳" }],
    make: (n, _, dice) => { const both = dice < 0.7, right = both ? twoOf(n) : n.ar; return { ask: { ar: "مَاذَا هُنَا؟", en: "What is here?" }, pic: both ? n.pic + n.pic : n.pic, options: [n.ar, twoOf(n)], right, whole: { ar: right, en: both ? twoThings(n.ar, n.en) : aThing(n.ar, n.en) }, why: both ? `There are two, so the word ends in **ان**: **${right}**.` : `There is only one, so the word stays as it is: **${right}**.` }; } },
  { id: "mine", name: "My book, his book, her book", ar: "كِتَابِي", text: ["Whose something is stands at the end of the word.", "**ـِي** is “my”, **ـُهُ** is “his” and **ـُهَا** is “her”."],
    shows: [{ ar: "كِتَابِي", en: "my book", pic: "📖" }, { ar: "كِتَابُهُ", en: "his book", pic: "📖" }, { ar: "كِتَابُهَا", en: "her book", pic: "📖" }], only: n => !n.fem,
    make: (n, _, dice) => { const [end, en] = OWN[Math.min(2, Math.floor(dice * 3))]!, right = n.ar + end; return { ask: { ar: `لِمَنْ هَذَا؟`, en: "Whose is this?" }, pic: n.pic, mean: ofOne(n.ar, n.en, en), options: OWN.map(o => n.ar + o[0]), right, whole: { ar: right, en: ofOne(n.ar, n.en, en) }, why: `“${owner(en)}” stands at the end: **${right}**.` }; } },
];
export const ruleById = (id: string) => RULES.find(r => r.id === id);
