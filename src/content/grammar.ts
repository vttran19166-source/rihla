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
export interface Rule { id: string; name: string; ar: string; /** The rule in plain English. **word** is Arabic. */ text: string[]; shows: { ar: string; en: string; pic: string }[]; /** n: a noun to ask about; other: another one of the same gender. dice: 0 to 1. */ make: (n: Noun, other: Noun, dice: number) => Omit<GateQuestion, "rule">; /** Only these nouns. */ only?: (n: Noun) => boolean; /** For whoever speaks Arabic; the others get it after all easier ones. */ upper?: true; /** The answers sound too much alike to be said aloud. */ mute?: true }

const kind = (n: Noun) => (n.fem ? `**${n.ar}** ends in **ة**, so it is feminine` : `**${n.ar}** does not end in **ة**, so it is masculine`);
const ADJECTIVES = [["كَبِير", "big"], ["صَغِير", "small"], ["جَمِيل", "beautiful"], ["جَدِيد", "new"]] as const;
/** What grows is never “new”, and nobody says “my mountain” or “the bridge that I want”: a sentence has to make sense, also in an exercise. */
const GROWN = new Set(["جَبَل", "شَجَرَة", "وَرْدَة", "تُفَّاحَة"]), PLACES = new Set(["جَبَل", "جِسْر", "قِطَار"]);
/** A word that can be said about this thing. dice: 0 to 1. */
const describe = (n: Noun, dice: number) => { const all = GROWN.has(n.ar) ? ADJECTIVES.slice(0, 3) : ADJECTIVES; return all[Math.min(all.length - 1, Math.floor(dice * all.length))]!; };
/** The plural of some nouns. */
const MANY: Record<string, string> = { "بَيْت": "بُيُوت", "بَاب": "أَبْوَاب", "كِتَاب": "كُتُب", "مِفْتَاح": "مَفَاتِيح", "قَلَم": "أَقْلَام", "جَبَل": "جِبَال", "مِصْبَاح": "مَصَابِيح", "خَاتَم": "خَوَاتِم", "قَارِب": "قَوَارِب", "شَجَرَة": "شَجَرَات", "سَيَّارَة": "سَيَّارَات", "دَرَّاجَة": "دَرَّاجَات", "تُفَّاحَة": "تُفَّاحَات", "سَاعَة": "سَاعَات", "سَفِينَة": "سُفُن", "خَرِيطَة": "خَرَائِط", "حَقِيبَة": "حَقَائِب", "كُرَة": "كُرَات" };
/** Before a masculine and before a feminine word. */
const COUNTS = [["ثَلَاثَةُ", "ثَلَاثُ", 3], ["أَرْبَعَةُ", "أَرْبَعُ", 4], ["خَمْسَةُ", "خَمْسُ", 5]] as const;
const ALL_ARE: Record<string, string> = { "كَبِير": "They are all big", "صَغِير": "They are all small", "جَدِيد": "They are all new", "جَمِيل": "They are all beautiful" };
const twoOf = (n: Noun) => (n.fem ? `${n.ar.slice(0, -1)}تَان` : `${n.ar}َان`);
const OWN = [["ِي", "my"], ["ُهُ", "his"], ["ُهَا", "her"]] as const;
const FAMILY_PAIRS: Record<string, { root: string; kin: string; en: string; wrong: [string, string] }> = {
  "كِتَاب": { root: "ك - ت - ب", kin: "مَكْتَبَة", en: "library", wrong: ["مَدْرَسَة", "مِطْرَقَة"] },
  "مِفْتَاح": { root: "ف - ت - ح", kin: "مَفْتُوح", en: "open", wrong: ["مُغْلَق", "مَكْسُور"] },
  "مِصْبَاح": { root: "ص - ب - ح", kin: "صَبَاح", en: "morning", wrong: ["مَسَاء", "مِفْتَاح"] },
  "قَارِب": { root: "ق - ر - ب", kin: "قَرِيب", en: "near", wrong: ["بَعِيد", "سَرِيع"] },
  "مِظَلَّة": { root: "ظ - ل - ل", kin: "ظِلّ", en: "shade", wrong: ["مَطَر", "شَمْس"] },
  "دَرَّاجَة": { root: "د - ر - ج", kin: "دَرَج", en: "stairs", wrong: ["طَرِيق", "عَرَبَة"] },
  "شَجَرَة": { root: "ش - ج - ر", kin: "أَشْجَار", en: "trees", wrong: ["أَحْجَار", "أَنْهَار"] },
  "سَيَّارَة": { root: "س - ي - ر", kin: "مَسِير", en: "walk, march", wrong: ["مَطَار", "مَكَان"] },
};
const SOUND_PAIRS: Record<string, { right: string; twin: string; deep?: true }> = {
  "كِتَاب": { right: "ك", twin: "ق" },
  "قِطَار": { right: "ق", twin: "ك", deep: true },
  "هَاتِف": { right: "ه", twin: "ح" },
  "تَاج": { right: "ت", twin: "ط" },
  "تُفَّاحَة": { right: "ت", twin: "ط" },
  "سَفِينَة": { right: "س", twin: "ص" },
  "حَقِيبَة": { right: "ح", twin: "ه", deep: true },
  "سَاعَة": { right: "س", twin: "ص" },
};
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
  { id: "big", name: "The house is big", ar: "كَبِيرٌ وَكَبِيرَة", text: ["A word that describes something follows it, and gets **ة** when the thing is feminine.", "**كَبِير** is “big” for a masculine word, **كَبِيرَة** is “big” for a feminine word."],
    shows: [{ ar: "الْبَيْتُ كَبِير", en: "The house is big", pic: "🏠" }, { ar: "السَّفِينَةُ كَبِيرَة", en: "The ship is big", pic: "🚢" }],
    make: (n, _, dice) => { const [a, en] = describe(n, dice), right = n.fem ? `${a}َة` : a; return { ask: { ar: `كَيْفَ ${the(n.ar)}؟`, en: `How is ${theThing(n.ar, n.en)}?` }, pic: n.pic, mean: isLike(n.ar, n.en, en), options: [`${the(n.ar)}ُ ${a}`, `${the(n.ar)}ُ ${a}َة`], right: `${the(n.ar)}ُ ${right}`, whole: { ar: `${the(n.ar)}ُ ${right}`, en: isLike(n.ar, n.en, en) }, why: `${kind(n)}: **${right}**.` }; } },
  { id: "two", name: "Two doors", ar: "بَابَان", text: ["For two of something you need no number. You put **ان** at the end of the word.", "A word with **ة** gets **تان**: the **ة** opens and becomes **ت**."],
    shows: [{ ar: "بَابَان", en: "two doors", pic: "🚪🚪" }, { ar: "شَجَرَتَان", en: "two trees", pic: "🌳🌳" }],
    make: (n, _, dice) => { const both = dice < 0.7, right = both ? twoOf(n) : n.ar; return { ask: { ar: "مَاذَا هُنَا؟", en: "What is here?" }, pic: both ? n.pic + n.pic : n.pic, options: [n.ar, twoOf(n)], right, whole: { ar: right, en: both ? twoThings(n.ar, n.en) : aThing(n.ar, n.en) }, why: both ? `There are two, so the word ends in **ان**: **${right}**.` : `There is only one, so the word stays as it is: **${right}**.` }; } },
  { id: "mine", name: "My book, his book, her book", ar: "كِتَابِي", text: ["Whose something is stands at the end of the word.", "**ـِي** is “my”, **ـُهُ** is “his” and **ـُهَا** is “her”."],
    shows: [{ ar: "كِتَابِي", en: "my book", pic: "📖" }, { ar: "كِتَابُهُ", en: "his book", pic: "📖" }, { ar: "كِتَابُهَا", en: "her book", pic: "📖" }], only: n => !n.fem && !PLACES.has(n.ar),
    make: (n, _, dice) => { const [end, en] = OWN[Math.min(2, Math.floor(dice * 3))]!, right = n.ar + end; return { ask: { ar: `لِمَنْ هَذَا؟`, en: "Whose is this?" }, pic: n.pic, mean: ofOne(n.ar, n.en, en), options: OWN.map(o => n.ar + o[0]), right, whole: { ar: right, en: ofOne(n.ar, n.en, en) }, why: `“${owner(en)}” stands at the end: **${right}**.` }; } },
  { id: "roots", name: "One root, one family", ar: "جِذْرُ الْكَلِمَة", text: ["Most Arabic words grow from a root of three letters, always in the same order.", "**كِتَاب** (book) and **مَكْتَبَة** (library) share **ك - ت - ب**. Spot the three root letters, and a new word already tells you half its meaning."],
    shows: [{ ar: "كِتَابٌ وَمَكْتَبَة", en: "book and library", pic: "📖" }, { ar: "مِظَلَّةٌ وَظِلّ", en: "umbrella and shade", pic: "☂️" }], only: n => n.ar in FAMILY_PAIRS,
    make: n => { const f = FAMILY_PAIRS[n.ar]!; return { ask: { ar: `أَيُّ كَلِمَةٍ مِنْ عَائِلَةِ ${n.ar}؟`, en: "Which word belongs to the same root family?" }, pic: n.pic, mean: `${n.en} (${f.root})`, options: [f.kin, ...f.wrong], right: f.kin, whole: { ar: `${n.ar}ٌ وَ${f.kin}`, en: `${n.en} and ${f.en}` }, why: `**${n.ar}** and **${f.kin}** share the root **${f.root}**.` }; } },
  { id: "sounds", mute: true, name: "Light and heavy sounds", ar: "حُرُوفٌ مُتَشَابِهَة", text: ["Arabic has pairs of light and heavy sounds that change the word: **ت / ط**, **س / ص**, **ك / ق**, and **ه / ح**.", "Listen for the deeper, fuller vowel around **ط، ص، ق** and the clear throat breath of **ح**."],
    shows: [{ ar: "كِتَابٌ — قِطَار", en: "book (k) — train (q)", pic: "📖" }, { ar: "هَاتِفٌ — حَقِيبَة", en: "phone (h) — backpack (ḥ)", pic: "🎒" }], only: n => n.ar in SOUND_PAIRS,
    make: n => { const s = SOUND_PAIRS[n.ar]!; return { ask: { ar: "بِأَيِّ حَرْفٍ تَبْدَأُ هَذِهِ الْكَلِمَة؟", en: "Which letter does this word begin with?" }, pic: n.pic, mean: n.en, options: [s.right, s.twin], right: s.right, whole: { ar: n.ar, en: n.en }, why: s.deep ? `**${n.ar}** (${n.en}) begins with the deep sound **${s.right}**, not **${s.twin}**.` : `**${n.ar}** (${n.en}) begins with the light sound **${s.right}**, not **${s.twin}**.` }; } },
  /* ---------- for whoever speaks Arabic: rules that many get wrong in writing ---------- */
  { id: "count", upper: true, mute: true, name: "Three to ten", ar: "ثَلَاثَةُ أَبْوَاب", text: ["From three to ten, the number has the opposite gender of the thing: with **ة** before a masculine word, without it before a feminine word.", "The thing itself stands in the plural. What counts is the gender of one of them."],
    shows: [{ ar: "ثَلَاثَةُ أَبْوَاب", en: "three doors", pic: "🚪" }, { ar: "ثَلَاثُ سَيَّارَات", en: "three cars", pic: "🚗" }], only: n => n.ar in MANY,
    make: (n, _, dice) => { const [he, she, k] = COUNTS[Math.min(2, Math.floor(dice * 3))]!, all = MANY[n.ar]!, right = `${n.fem ? she : he} ${all}`; return { ask: { ar: "كَمْ هُنَا؟", en: "How many are here?" }, pic: n.pic, mean: `${k} × ${n.en}`, options: [`${he} ${all}`, `${she} ${all}`, `${n.fem ? she : he} ${n.ar}`], right, whole: { ar: right, en: `${k} × ${n.en}` }, why: `One of them is **${n.ar}**, and the number has the opposite gender: **${right}**.` }; } },
  { id: "things", upper: true, name: "They are new", ar: "الْكُتُبُ جَدِيدَة", text: ["Many things, that are not people, are treated like one feminine word.", "So what describes them gets **ة**, also when one of them is masculine: **الْكِتَابُ جَدِيد**, but **الْكُتُبُ جَدِيدَة**."],
    shows: [{ ar: "الْكِتَابُ جَدِيد", en: "The book is new", pic: "📖" }, { ar: "الْكُتُبُ جَدِيدَة", en: "The books are new", pic: "📖" }], only: n => n.ar in MANY,
    make: (n, _, dice) => { const [a] = describe(n, dice), it = `${the(MANY[n.ar]!)}ُ`, en = ALL_ARE[a]!; return { ask: { ar: "كَيْفَ هِيَ كُلُّهَا؟", en: "How are they all?" }, pic: n.pic + n.pic, mean: en, options: [`${it} ${a}َة`, `${it} ${a}`, `${it} ${a}ُون`], right: `${it} ${a}َة`, whole: { ar: `${it} ${a}َة`, en }, why: `**${MANY[n.ar]!}** are many things, and no people: **${a}َة**.` }; } },
  { id: "which", upper: true, name: "The one that I want", ar: "الَّذِي وَالَّتِي", text: ["“That” or “which” is **الَّذِي** after a masculine word and **الَّتِي** after a feminine one.", "The verb that follows points back to the thing: **أُرِيدُهُ** for a masculine one, **أُرِيدُهَا** for a feminine one."],
    shows: [{ ar: "الْبَابُ الَّذِي أُرِيدُهُ", en: "the door that I want", pic: "🚪" }, { ar: "السَّيَّارَةُ الَّتِي أُرِيدُهَا", en: "the car that I want", pic: "🚗" }], only: n => !PLACES.has(n.ar),
    make: n => { const it = `${the(n.ar)}ُ`, he = "الَّذِي أُرِيدُهُ", she = "الَّتِي أُرِيدُهَا", right = `${it} ${n.fem ? she : he}`; return { ask: { ar: "أَيَّ شَيْءٍ تُرِيد؟", en: "Which thing do you want?" }, pic: n.pic, mean: `The one that I want: ${theThing(n.ar, n.en)}`, options: [`${it} ${he}`, `${it} ${she}`, `${it} ${n.fem ? "الَّتِي أُرِيدُهُ" : "الَّذِي أُرِيدُهَا"}`], right, whole: { ar: right, en: `The one that I want: ${theThing(n.ar, n.en)}` }, why: `${kind(n)}: **${n.fem ? she : he}**.` }; } },
  { id: "not", upper: true, name: "Did not, do not, will not", ar: "لَمْ وَلَا وَلَنْ", text: ["**لَمْ** denies the past, **لَا** the present and **لَنْ** the future. The verb after all three has the form of the present.", "Its end changes: **لَا أَجِدُ**, **لَنْ أَجِدَ** and **لَمْ أَجِدْ**."],
    shows: [{ ar: "لَمْ أَجِدْ بَابًا", en: "I did not find a door", pic: "🚪" }, { ar: "لَنْ أَجِدَ بَابًا", en: "I will not find a door", pic: "🚪" }], only: n => !PLACES.has(n.ar),
    make: (n, _, dice) => { const k = Math.min(2, Math.floor(dice * 3)), it = the(n.ar), all = [`لَمْ أَجِدِ ${it}`, `لَا أَجِدُ ${it}`, `لَنْ أَجِدَ ${it}`], thing = theThing(n.ar, n.en), mean = k === 0 ? `Yesterday I did not find ${thing}` : k === 1 ? `Now I do not find ${thing}` : `Tomorrow I will not find ${thing}`, right = all[k]!; return { ask: { ar: `أَيْنَ ${it}؟`, en: `Where is ${thing}?` }, pic: n.pic, mean, options: all, right, whole: { ar: right, en: mean }, why: k === 0 ? `It is about the past: **لَمْ**, and the verb loses its last vowel.` : k === 1 ? `It is about now: **لَا**, and the verb stays as it is.` : `It is about the future: **لَنْ**, and the verb ends in “a”.` }; } },
  { id: "was", upper: true, mute: true, name: "The house was big", ar: "كَانَ", text: ["After **كَانَ** (“was”) the word that describes ends in “an”: **كَبِيرًا**, or **كَبِيرَةً** for a feminine word.", "For a feminine word it is **كَانَتْ**. Before **ال** it is said **كَانَتِ**."],
    shows: [{ ar: "كَانَ الْبَيْتُ كَبِيرًا", en: "The house was big", pic: "🏠" }, { ar: "كَانَتِ السَّفِينَةُ كَبِيرَةً", en: "The ship was big", pic: "🚢" }],
    make: (n, _, dice) => { const [a, en] = describe(n, dice), he = "كَانَ", she = "كَانَتِ", it = `${the(n.ar)}ُ`, right = n.fem ? `${she} ${it} ${a}َةً` : `${he} ${it} ${a}ًا`, mean = `In the past: ${isLike(n.ar, n.en, en)}`; return { ask: { ar: `كَيْفَ كَانَ الْأَمْرُ قَبْلَ سَنَة؟`, en: "How was it a year ago?" }, pic: n.pic, mean, options: [right, n.fem ? `${she} ${it} ${a}َةٌ` : `${he} ${it} ${a}ٌ`, n.fem ? `${he} ${it} ${a}َةٍ` : `${she} ${it} ${a}ًا`], right, whole: { ar: right, en: mean }, why: `${kind(n)}, and after **كَانَ** the ending is “an”: **${right}**.` }; } },
];
export const ruleById = (id: string) => RULES.find(r => r.id === id);
