/**
 * Conversations with the people in the camp, in the same easy Arabic as the story: at most eight words in a line, all vowel marks. The hard ones have up to fourteen.
 * The pronunciation is made by core/script.ts. Never change an id: saves count how often each one was held.
 *
 * A turn has two or three things the player can say. fit: it answers the question and the conversation goes on.
 * miss: it means something else; the person says so, and the player tries again. Nothing is lost by it.
 * Weapons are never given: they are found on the road, and the people say so.
 */
import type { Slot } from "./items";
import type { SupplyId } from "./supplies";

export type PersonId = "smith" | "trader" | "cook" | "farm" | "school" | "wood" | "stable";
/** Who can be talked to: the name, the picture and what a conversation brings. farm, school, wood and stable are places of the village. */
export interface Person { id: PersonId; name: string; ar: string; art: string; brings: string }
export const PEOPLE: Person[] = [
  { id: "smith", name: "Smith", ar: "حَدَّاد", art: "hub-armory", brings: "Repairs what you ask for" },
  { id: "trader", name: "Trader", ar: "تَاجِر", art: "trader", brings: "Gives you what you ask for" },
  { id: "cook", name: "Cook", ar: "طَبَّاخ", art: "cook", brings: "Makes what you ask for" },
  { id: "farm", name: "Farmer", ar: "فَلَّاح", art: "trader", brings: "Gives you herbs" },
  { id: "school", name: "Teacher", ar: "مُعَلِّم", art: "trader", brings: "Gives you experience" },
  { id: "wood", name: "Carpenter", ar: "نَجَّار", art: "trader", brings: "Gives you scrap" },
  { id: "stable", name: "Stable keeper", ar: "سَائِس", art: "trader", brings: "Gives you gold" },
];
export const personById = (id: PersonId) => PEOPLE.find(p => p.id === id)!;

/** What a conversation brings, once after every beaten map. fix: a worn piece is repaired. item: something fine to wear. */
export type Gift = { fix: Slot } | { item: Exclude<Slot, "weapon"> } | { stock: SupplyId } | { kind: "herbs" | "xp" | "scrap" | "gold" };
export const TALK = { /** The farmer names this number in a conversation. */ herbs: 6, scrap: 3, /** Part of a level. */ xp: 0.02, gold: 10, goldPerLevel: 5, /** Beaten maps from which the second and the third conversation of a person come up. */ from: [0, 3, 8] } as const;

export type Said = readonly [ar: string, en: string];
/** word: the word in words.json that this answer is about; it counts as answered when the others did not fit. */
export interface Reply { ar: string; en: string; fits: boolean; back: Said; word?: string; gift?: Gift }
/** see: a picture that is asked about. */
export interface Turn { ar: string; en: string; see?: string; replies: Reply[] }
export interface Talk { id: string; who: PersonId; /** Beaten maps from which on it comes up. */ from: number; /** For the later steps of TALK_STEPS: longer sentences, and wrong answers that nearly fit. */ hard?: boolean; turns: Turn[] }

/** How hard the conversations are: 0 is for beginners, 3 for whoever speaks Arabic. */
export interface TalkStep { /** English and pictures the first time. */ help: boolean; /** How to say it: below what the person says, and below the answers. */ sound: boolean; soundReplies: boolean; /** Vowel marks. */ marks: boolean; /** The person is heard first, and can only be read after a tap (where the device speaks Arabic). */ listen: boolean; /** So many of the answers have to be put together again from memory. */ build: number; /** Which conversations come up. */ easy: boolean; hard: boolean }
export const TALK_STEPS: readonly TalkStep[] = [
  { help: true, sound: true, soundReplies: true, marks: true, listen: false, build: 0, easy: true, hard: false },
  { help: false, sound: true, soundReplies: false, marks: true, listen: false, build: 0, easy: true, hard: true },
  { help: false, sound: false, soundReplies: false, marks: true, listen: false, build: 1, easy: false, hard: true },
  { help: false, sound: false, soundReplies: false, marks: false, listen: true, build: 2, easy: false, hard: true },
];
/** Beaten maps from which on each step begins, for each level of content/arabic.ts. */
export const TALK_FROM: readonly (readonly number[])[] = [[0, 6, 14, 28], [0, 3, 10, 22], [0, 0, 4, 14], [0, 0, 0, 0]];

const fit = (ar: string, en: string, back: Said, word?: string, gift?: Gift): Reply => ({ ar, en, fits: true, back, ...(word ? { word } : {}), ...(gift ? { gift } : {}) });
const miss = (ar: string, en: string, back: Said, word?: string): Reply => ({ ar, en, fits: false, back, ...(word ? { word } : {}) });
const turn = (ar: string, en: string, replies: Reply[], see?: string): Turn => ({ ar, en, replies, ...(see ? { see } : {}) });
const talk = (who: PersonId, n: 1 | 2 | 3, turns: Turn[]): Talk => ({ id: `${who}-${n}`, who, from: TALK.from[n - 1]!, turns });
const hard = (who: PersonId, n: 1 | 2, turns: Turn[]): Talk => ({ id: `${who}-hard-${n}`, who, from: 0, hard: true, turns });
const HERBS: Gift = { kind: "herbs" }, XP: Gift = { kind: "xp" }, SCRAP: Gift = { kind: "scrap" }, GOLD: Gift = { kind: "gold" };

export const TALKS: Talk[] = [
  /* ---------- the smith ---------- */
  talk("smith", 1, [
    turn("السَّلَامُ عَلَيْكُمْ!", "Peace be upon you!", [
      fit("وَعَلَيْكُمُ السَّلَام!", "And upon you be peace!", ["أَهْلًا وَسَهْلًا!", "Welcome!"]),
      miss("مَعَ السَّلَامَة!", "Goodbye!", ["إِلَى أَيْنَ؟ اِبْقَ قَلِيلًا!", "Where to? Stay a little!"]),
      miss("شُكْرًا جَزِيلًا!", "Thank you very much!", ["نَقُول: وَعَلَيْكُمُ السَّلَام.", "We say: and upon you be peace."]),
    ]),
    turn("مَاذَا تُرِيد؟", "What do you want?", [
      fit("أُرِيدُ سَيْفًا.", "I want a sword.", ["سِلَاحُكَ الْقَدِيمُ جَيِّد. سَأُصْلِحُه.", "Your old weapon is good. I will repair it."], "سَيْف", { fix: "weapon" }),
      fit("أُرِيدُ خُوذَةً قَوِيَّة.", "I want a strong helmet.", ["هَاتِ خُوذَتَك! سَأَجْعَلُهَا أَقْوَى.", "Give me your helmet! I will make it stronger."], "خُوذَة", { fix: "helmet" }),
      fit("أَصْلِحْ حِذَائِي مِنْ فَضْلِك.", "Repair my shoes, please.", ["حَسَنًا. هَذَا سَهْل.", "All right. That is easy."], "حِذَاء", { fix: "boots" }),
    ]),
  ]),
  talk("smith", 2, [
    turn("النَّارُ حَارَّةٌ جِدًّا! مَاذَا أَشْرَب؟", "The fire is very hot! What shall I drink?", [
      fit("اِشْرَبْ مَاءً بَارِدًا.", "Drink cold water.", ["فِكْرَةٌ جَيِّدَة!", "Good idea!"], "مَاء"),
      miss("كُلْ خُبْزًا.", "Eat some bread.", ["أَنَا عَطْشَان، لَسْتُ جَائِعًا!", "I am thirsty, not hungry!"], "خُبْز"),
      miss("اِشْرَبْ قَهْوَةً حَارَّة.", "Drink hot coffee.", ["لَا! أُرِيدُ شَيْئًا بَارِدًا!", "No! I want something cold!"], "قَهْوَة"),
    ]),
    turn("هَلْ هَذِهِ مِطْرَقَة؟", "Is this a hammer?", [
      fit("لَا، هَذِهِ فَأْس.", "No, this is an axe.", ["نَعَم، هَذِهِ فَأْس.", "Yes, this is an axe."], "فَأْس"),
      miss("نَعَم، هَذِهِ مِطْرَقَة.", "Yes, this is a hammer.", ["اُنْظُرْ جَيِّدًا!", "Look closely!"], "مِطْرَقَة"),
      miss("لَا، هَذَا مِنْشَار.", "No, this is a saw.", ["لِلْمِنْشَارِ أَسْنَان.", "A saw has teeth."], "مِنْشَار"),
    ], "🪓"),
    turn("شُكْرًا! مَاذَا أُصْلِح؟", "Thank you! What shall I repair?", [
      fit("أَصْلِحْ قُفَّازِي.", "Repair my gloves.", ["قُفَّازٌ جَيِّد!", "Good gloves!"], "قُفَّاز", { fix: "gloves" }),
      fit("أَصْلِحْ حِزَامِي.", "Repair my belt.", ["الْآنَ هُوَ جَدِيد.", "Now it is new."], undefined, { fix: "belt" }),
      fit("أَصْلِحْ سِلَاحِي.", "Repair my weapon.", ["اِنْتَبِه، هُوَ حَادّ!", "Careful, it is sharp!"], undefined, { fix: "weapon" }),
    ]),
  ]),
  talk("smith", 3, [
    turn("كَمْ سَيْفًا تَرَى؟", "How many swords do you see?", [
      fit("أَرَى ثَلَاثَةَ سُيُوف.", "I see three swords.", ["صَحِيح! كُلُّهَا قَدِيمَة.", "Right! They are all old."], "ثَلَاثَة"),
      miss("أَرَى سَبْعَةَ سُيُوف.", "I see seven swords.", ["سَبْعَة؟ هَذَا كَثِير!", "Seven? That is a lot!"], "سَبْعَة"),
      miss("أَرَى خَمْسَةَ سُيُوف.", "I see five swords.", ["لَا، لَيْسَتْ خَمْسَة.", "No, not five."], "خَمْسَة"),
    ], "🗡️🗡️🗡️"),
    turn("أَيْنَ الْمُشْكِلَة؟", "Where is the problem?", [
      fit("الْمُشْكِلَةُ فِي خُوذَتِي.", "The problem is in my helmet.", ["أَرَاهَا. اِنْتَظِرْ قَلِيلًا.", "I see it. Wait a little."], "خُوذَة", { fix: "helmet" }),
      fit("الْمُشْكِلَةُ فِي سِرْوَالِي.", "The problem is in my trousers.", ["آه! هَذَا ثَقْبٌ كَبِير!", "Ah! That is a big hole!"], "سِرْوَال", { fix: "legs" }),
      fit("الْمُشْكِلَةُ فِي دِرْعِي.", "The problem is in my armor.", ["هَاتِ الدِّرْع!", "Give me the armor!"], undefined, { fix: "armor" }),
    ]),
  ]),

  /* ---------- the trader ---------- */
  talk("trader", 1, [
    turn("صَبَاحُ الْخَيْر!", "Good morning!", [
      fit("صَبَاحُ النُّور!", "Good morning to you!", ["كَيْفَ حَالُك؟ تَفَضَّل!", "How are you? Come in!"]),
      miss("مَسَاءُ الْخَيْر!", "Good evening!", ["مَسَاء؟ اُنْظُرْ إِلَى الشَّمْس!", "Evening? Look at the sun!"]),
      miss("تُصْبِحُ عَلَى خَيْر!", "Good night!", ["أَنَا لَسْتُ نَائِمًا!", "I am not asleep!"]),
    ]),
    turn("مَاذَا تُرِيدُ الْيَوْم؟", "What do you want today?", [
      fit("أُرِيدُ خُوذَة.", "I want a helmet.", ["خُوذَة! هَذِهِ لَك.", "A helmet! This one is for you."], "خُوذَة", { item: "helmet" }),
      fit("أُرِيدُ حِذَاءً.", "I want shoes.", ["حِذَاء! هَذَا لَك.", "Shoes! These are for you."], "حِذَاء", { item: "boots" }),
      miss("أُرِيدُ سَيْفًا.", "I want a sword.", ["لَا أَبِيعُ السُّيُوف. اِبْحَثْ عَلَى الطَّرِيق.", "I do not sell swords. Look for them on the road."], "سَيْف"),
    ]),
  ]),
  talk("trader", 2, [
    turn("مَا هَذَا؟", "What is this?", [
      fit("هَذَا بِطِّيخ.", "This is a watermelon.", ["نَعَم، وَهُوَ لَذِيذ!", "Yes, and it is delicious!"], "بِطِّيخ"),
      miss("هَذِهِ بُرْتُقَالَة.", "This is an orange.", ["الْبُرْتُقَالَةُ صَغِيرَة!", "An orange is small!"]),
      miss("هَذِهِ تُفَّاحَة.", "This is an apple.", ["لَا، التُّفَّاحَةُ أَصْغَرُ مِنْ هَذَا.", "No, an apple is smaller than this."], "تُفَّاحَة"),
    ], "🍉"),
    turn("عِنْدِي هَدِيَّةٌ لَك. مَاذَا تَخْتَار؟", "I have a gift for you. What do you choose?", [
      fit("أَخْتَارُ الْقُفَّاز.", "I choose the gloves.", ["سَيَحْمِي يَدَيْك.", "They will protect your hands."], "قُفَّاز", { item: "gloves" }),
      fit("أَخْتَارُ السِّرْوَال.", "I choose the trousers.", ["هُوَ جَدِيدٌ وَقَوِيّ.", "They are new and strong."], "سِرْوَال", { item: "legs" }),
      fit("أَخْتَارُ الْعَبَاءَة.", "I choose the cloak.", ["لَوْنُهَا جَمِيل!", "Its colour is beautiful!"], undefined, { item: "cloak" }),
    ]),
  ]),
  talk("trader", 3, [
    turn("مَا هَذَا اللَّوْن؟", "What colour is this?", [
      fit("هَذَا أَزْرَق.", "This is blue.", ["نَعَم، مِثْلُ الْبَحْر.", "Yes, like the sea."], "أَزْرَق"),
      miss("هَذَا أَحْمَر.", "This is red.", ["الْأَحْمَرُ لَوْنُ الطَّمَاطِم.", "Red is the colour of tomatoes."], "أَحْمَر"),
      miss("هَذَا أَصْفَر.", "This is yellow.", ["الْأَصْفَرُ لَوْنُ اللَّيْمُون.", "Yellow is the colour of lemons."], "أَصْفَر"),
    ], "🟦"),
    turn("الطَّرِيقُ طَوِيل. مَاذَا تَحْتَاج؟", "The road is long. What do you need?", [
      fit("أَحْتَاجُ إِلَى دِرْع.", "I need armor.", ["هَذَا الدِّرْعُ خَفِيف.", "This armor is light."], undefined, { item: "armor" }),
      fit("أَحْتَاجُ إِلَى حِزَام.", "I need a belt.", ["حِزَامٌ جَيِّدٌ لِلسَّفَر.", "A good belt for traveling."], undefined, { item: "belt" }),
      fit("أَحْتَاجُ إِلَى حِذَاء.", "I need shoes.", ["بِهَذَا الْحِذَاءِ تَمْشِي بَعِيدًا.", "With these shoes you walk far."], "حِذَاء", { item: "boots" }),
    ]),
  ]),

  /* ---------- the cook ---------- */
  talk("cook", 1, [
    turn("هَلْ أَنْتَ جَائِع؟", "Are you hungry?", [
      fit("نَعَم، أَنَا جَائِع.", "Yes, I am hungry.", ["جَيِّد! الطَّعَامُ جَاهِز.", "Good! The food is ready."]),
      fit("لَا، أَنَا عَطْشَان.", "No, I am thirsty.", ["حَسَنًا! عِنْدِي شَرَاب.", "All right! I have something to drink."]),
      miss("نَعَم، أَنَا مُتْعَب.", "Yes, I am tired.", ["أَنَا أَسْأَلُ عَنِ الطَّعَام!", "I am asking about food!"]),
    ]),
    turn("مَاذَا تُرِيد؟", "What do you want?", [
      fit("أُرِيدُ حَسَاءً.", "I want soup.", ["الْحَسَاءُ حَارّ. اِنْتَبِه!", "The soup is hot. Be careful!"], "حَسَاء", { stock: "guard" }),
      fit("أُرِيدُ تَمْرًا.", "I want dates.", ["التَّمْرُ حُلْوٌ وَقَوِيّ.", "Dates are sweet and strong."], "تَمْر", { stock: "power" }),
      fit("أُرِيدُ شَرَابَ الشِّفَاء.", "I want a health potion.", ["اِشْرَبْهُ بِالشِّفَاء!", "Drink it, and may it heal you!"], undefined, { stock: "health" }),
    ]),
  ]),
  talk("cook", 2, [
    turn("مَاذَا أَضَعُ فِي الْحَسَاء؟", "What shall I put in the soup?", [
      fit("ضَعْ مِلْحًا.", "Put salt in it.", ["نَعَم، قَلِيلًا مِنَ الْمِلْح.", "Yes, a little salt."], "مِلْح"),
      miss("ضَعْ سُكَّرًا.", "Put sugar in it.", ["لَا! الْحَسَاءُ لَيْسَ حُلْوًا!", "No! Soup is not sweet!"], "سُكَّر"),
      miss("ضَعْ قَهْوَة.", "Put coffee in it.", ["نَشْرَبُ الْقَهْوَةَ بَعْدَ الطَّعَام.", "We drink coffee after the meal."], "قَهْوَة"),
    ]),
    turn("بِمَاذَا أَقْطَعُ الْبَصَل؟", "What do I cut the onion with?", [
      fit("بِالسِّكِّين.", "With the knife.", ["طَبْعًا! أَيْنَ هِيَ؟", "Of course! Where is it?"], "سِكِّين"),
      miss("بِالْمِلْعَقَة.", "With the spoon.", ["هَذَا صَعْبٌ جِدًّا!", "That is very hard!"], "مِلْعَقَة"),
      miss("بِالشَّوْكَة.", "With the fork.", ["الشَّوْكَةُ لَا تَقْطَع.", "A fork does not cut."], "شَوْكَة"),
    ]),
    turn("شُكْرًا! مَاذَا تَأْخُذُ مَعَك؟", "Thank you! What do you take with you?", [
      fit("آخُذُ التَّمْر.", "I take the dates.", ["كُلْهُ قَبْلَ الْمَعْرَكَة.", "Eat them before the fight."], "تَمْر", { stock: "power" }),
      fit("آخُذُ الْحَسَاء.", "I take the soup.", ["لَا تَنْسَ الْمِلْعَقَة!", "Do not forget the spoon!"], "حَسَاء", { stock: "guard" }),
      fit("آخُذُ شَرَابَ النَّشَاط.", "I take the stamina potion.", ["الْآنَ تَجْرِي سَرِيعًا.", "Now you run fast."], undefined, { stock: "stamina" }),
    ]),
  ]),
  talk("cook", 3, [
    turn("مَاذَا فِي الْكُوب؟", "What is in the cup?", [
      fit("فِي الْكُوبِ شَاي.", "There is tea in the cup.", ["نَعَم، شَايٌ مَعَ السُّكَّر!", "Yes, tea with sugar!"], "شَاي"),
      miss("فِي الْكُوبِ حَلِيب.", "There is milk in the cup.", ["الْحَلِيبُ أَبْيَض!", "Milk is white!"]),
      miss("فِي الْكُوبِ مَاء.", "There is water in the cup.", ["لَا، الْمَاءُ لَا لَوْنَ لَه.", "No, water has no colour."], "مَاء"),
    ], "🍵"),
    turn("كَمْ بَيْضَةً عِنْدِي؟", "How many eggs do I have?", [
      fit("عِنْدَكَ خَمْسُ بَيْضَات.", "You have five eggs.", ["نَعَم، خَمْس. شُكْرًا!", "Yes, five. Thank you!"], "خَمْسَة"),
      miss("عِنْدَكَ عَشْرُ بَيْضَات.", "You have ten eggs.", ["عَشْر؟ لَيْتَ هَذَا صَحِيح!", "Ten? I wish that were right!"], "عَشَرَة"),
      miss("عِنْدَكَ ثَلَاثُ بَيْضَات.", "You have three eggs.", ["مَنْ أَخَذَ بَيْضِي؟", "Who took my eggs?"], "ثَلَاثَة"),
    ], "🥚🥚🥚🥚🥚"),
    turn("مَاذَا أَطْبُخُ لَك؟", "What shall I cook for you?", [
      fit("أُرِيدُ حَسَاءَ الْعَدَس.", "I want lentil soup.", ["أَنَا أَيْضًا أُحِبُّه!", "I love it, too!"], "عَدَس", { stock: "guard" }),
      fit("أُرِيدُ تَمْرًا فَقَط.", "I only want dates.", ["هَذَا سَهْل!", "That is easy!"], "تَمْر", { stock: "power" }),
      fit("أُرِيدُ شَرَابَ الشِّفَاء.", "I want a health potion.", ["خُذْهُ مَعَكَ فِي الطَّرِيق.", "Take it with you on the road."], undefined, { stock: "health" }),
    ]),
  ]),

  /* ---------- the farmer ---------- */
  talk("farm", 1, [
    turn("كَيْفَ الْجَوُّ الْيَوْم؟", "How is the weather today?", [
      fit("الشَّمْسُ حَارَّة.", "The sun is hot.", ["نَعَم، وَالْأَرْضُ عَطْشَى.", "Yes, and the earth is thirsty."], "الشَّمْس"),
      miss("يَنْزِلُ الثَّلْج.", "It is snowing.", ["ثَلْج؟ فِي الصَّحْرَاء؟", "Snow? In the desert?"], "ثَلْج"),
      miss("يَنْزِلُ الْمَطَر.", "It is raining.", ["أَيْنَ الْمَطَر؟ أَنَا أَنْتَظِرُه!", "Where is the rain? I am waiting for it!"], "مَطَر"),
    ], "☀️"),
    turn("مَتَى نَسْقِي النَّبَات؟", "When do we water the plants?", [
      fit("فِي الْمَسَاء.", "In the evening.", ["أَحْسَنْت! خُذْ هَذِهِ الْأَعْشَاب.", "Well done! Take these herbs."], undefined, HERBS),
      miss("بَعْدَ الْمَطَر.", "After the rain.", ["بَعْدَ الْمَطَرِ لَا يَحْتَاجُ إِلَى مَاء.", "After the rain they need no water."], "مَطَر"),
      miss("عِنْدَ الظُّهْر.", "At noon.", ["لَا! الشَّمْسُ حَارَّةٌ جِدًّا!", "No! The sun is very hot!"]),
    ]),
  ]),
  talk("farm", 2, [
    turn("مَاذَا فِي الْحَقْل؟", "What is in the field?", [
      fit("فِي الْحَقْلِ جَزَر.", "There are carrots in the field.", ["نَعَم، وَهِيَ حُلْوَة!", "Yes, and they are sweet!"], "جَزَر"),
      miss("فِي الْحَقْلِ بَصَل.", "There are onions in the field.", ["الْبَصَلُ لَيْسَ طَوِيلًا!", "Onions are not long!"], "بَصَل"),
      miss("فِي الْحَقْلِ ثُوم.", "There is garlic in the field.", ["الثُّومُ أَبْيَض. اُنْظُرْ جَيِّدًا!", "Garlic is white. Look closely!"], "ثُوم"),
    ], "🥕"),
    turn("خُذْ أَعْشَابًا! كَمْ تُرِيد؟", "Take some herbs! How many do you want?", [
      fit("أُرِيدُ ثَلَاثَة.", "I want three.", ["فَقَط؟ خُذْ سِتَّة!", "Is that all? Take six!"], "ثَلَاثَة", HERBS),
      fit("أُرِيدُ سِتَّة.", "I want six.", ["تَفَضَّل، سِتَّة.", "Here you are, six."], "سِتَّة", HERBS),
      fit("أُرِيدُ مِئَة.", "I want a hundred.", ["مِئَة؟ هَذَا كَثِير! خُذْ سِتَّة.", "A hundred? That is a lot! Take six."], "مِئَة", HERBS),
    ]),
  ]),

  /* ---------- the teacher ---------- */
  talk("school", 1, [
    turn("مَنْ أَنْت؟", "Who are you?", [
      fit("أَنَا مُسَافِر.", "I am a traveler.", ["أَهْلًا بِكَ يَا مُسَافِر!", "Welcome, traveler!"]),
      miss("أَنَا الْمُعَلِّم.", "I am the teacher.", ["لَا، أَنَا الْمُعَلِّم!", "No, I am the teacher!"]),
      miss("أَنَا بِخَيْر.", "I am well.", ["جَيِّد! وَلَكِنْ مَنْ أَنْت؟", "Good! But who are you?"]),
    ]),
    turn("مِنْ أَيْنَ أَنْت؟", "Where are you from?", [
      fit("أَنَا مِنَ الْمَدِينَة.", "I am from the city.", ["كَانَ طَرِيقُكَ طَوِيلًا!", "Your road was long!"], "مَدِينَة", XP),
      miss("أَنَا فِي الْمَدْرَسَة.", "I am at school.", ["نَعَم، وَلَكِنْ مِنْ أَيْنَ جِئْت؟", "Yes, but where did you come from?"], "مَدْرَسَة"),
      miss("أَذْهَبُ إِلَى الْجَبَل.", "I am going to the mountain.", ["لَا أَسْأَلُ إِلَى أَيْنَ تَذْهَب.", "I am not asking where you are going."], "جَبَل"),
    ]),
  ]),
  talk("school", 2, [
    turn("مَا هَذَا؟", "What is this?", [
      fit("هَذَا كِتَاب.", "This is a book.", ["نَعَم، وَهُوَ كِتَابٌ جَيِّد.", "Yes, and it is a good book."], "كِتَاب"),
      miss("هَذِهِ صُورَة.", "This is a picture.", ["لَا، فِيهِ كَلَامٌ كَثِير.", "No, there are many words in it."], "صُورَة"),
      miss("هَذَا قَلَم.", "This is a pen.", ["لَا، الْقَلَمُ فِي يَدِي.", "No, the pen is in my hand."], "قَلَم"),
    ], "📖"),
    turn("بِمَاذَا نَكْتُب؟", "What do we write with?", [
      fit("نَكْتُبُ بِالْقَلَم.", "We write with the pen.", ["أَحْسَنْت! أَنْتَ طَالِبٌ جَيِّد.", "Well done! You are a good student."], "قَلَم", XP),
      miss("نَكْتُبُ عَلَى الْوَرَق.", "We write on paper.", ["نَعَم، وَلَكِنْ بِمَاذَا؟", "Yes, but with what?"]),
      miss("نَكْتُبُ بِالْمِقَصّ.", "We write with scissors.", ["الْمِقَصُّ يَقْطَعُ الْوَرَق.", "Scissors cut the paper."], "مِقَصّ"),
    ]),
  ]),
  talk("school", 3, [
    turn("مَاذَا بَعْدَ سَبْعَة؟", "What comes after seven?", [
      fit("ثَمَانِيَة.", "Eight.", ["صَحِيح! سُؤَالٌ آخَر.", "Right! Another question."], "ثَمَانِيَة"),
      miss("سِتَّة.", "Six.", ["سِتَّةٌ قَبْلَ سَبْعَة.", "Six is before seven."], "سِتَّة"),
      miss("تِسْعَة.", "Nine.", ["تِسْعَةٌ بَعْدَ ثَمَانِيَة.", "Nine is after eight."], "تِسْعَة"),
    ]),
    turn("مَتَى نَرَى الْقَمَر؟", "When do we see the moon?", [
      fit("فِي اللَّيْل.", "At night.", ["أَحْسَنْت! وَنَرَى النُّجُومَ أَيْضًا.", "Well done! And we see the stars, too."], "لَيْل", XP),
      miss("فِي السَّمَاء.", "In the sky.", ["نَعَم، وَلَكِنْ مَتَى؟", "Yes, but when?"]),
      miss("عِنْدَ الظُّهْر.", "At noon.", ["عِنْدَ الظُّهْرِ نَرَى الشَّمْس.", "At noon we see the sun."]),
    ]),
  ]),

  /* ---------- the carpenter ---------- */
  talk("wood", 1, [
    turn("أَصْنَعُ كُرْسِيًّا. مَاذَا أَحْتَاج؟", "I am making a chair. What do I need?", [
      fit("تَحْتَاجُ إِلَى خَشَب.", "You need wood.", ["نَعَم، خَشَبٌ مِنَ الشَّجَرَة.", "Yes, wood from the tree."], "خَشَب"),
      miss("تَحْتَاجُ إِلَى كُرْسِيّ.", "You need a chair.", ["أَنَا أَصْنَعُ الْكُرْسِيّ!", "I am making the chair!"], "كُرْسِيّ"),
      miss("تَحْتَاجُ إِلَى زُجَاج.", "You need glass.", ["لَا، الزُّجَاجُ لِلنَّافِذَة.", "No, glass is for the window."]),
    ]),
    turn("مَا هَذَا؟", "What is this?", [
      fit("هَذَا مِنْشَار.", "This is a saw.", ["صَحِيح! خُذْ هَذَا الْحَدِيد.", "Right! Take this iron."], "مِنْشَار", SCRAP),
      miss("هَذِهِ فَأْس.", "This is an axe.", ["لَيْسَ لِلْفَأْسِ أَسْنَان.", "An axe has no teeth."], "فَأْس"),
      miss("هَذِهِ مِطْرَقَة.", "This is a hammer.", ["الْمِطْرَقَةُ لَا تَقْطَعُ الْخَشَب.", "A hammer does not cut wood."], "مِطْرَقَة"),
    ], "🪚"),
  ]),
  talk("wood", 2, [
    turn("الْبَابُ مُغْلَق. مَاذَا نَحْتَاج؟", "The door is closed. What do we need?", [
      fit("نَحْتَاجُ إِلَى الْمِفْتَاح.", "We need the key.", ["هُوَ مَعِي! شُكْرًا.", "I have it! Thank you."], "مِفْتَاح"),
      miss("نَحْتَاجُ إِلَى الْحَبْل.", "We need the rope.", ["الْحَبْلُ لَا يَفْتَحُ الْبَاب!", "A rope does not open the door!"], "حَبْل"),
      miss("نَحْتَاجُ إِلَى بَابٍ جَدِيد.", "We need a new door.", ["هَذَا الْبَابُ جَدِيد!", "This door is new!"], "بَاب"),
    ]),
    turn("خُذِ الْحَدِيد! الْكَبِيرُ أَمِ الصَّغِير؟", "Take the iron! The big one or the small one?", [
      fit("أُرِيدُ الْكَبِير.", "I want the big one.", ["اِنْتَبِه، هُوَ ثَقِيل!", "Careful, it is heavy!"], undefined, SCRAP),
      fit("أُرِيدُ الصَّغِير.", "I want the small one.", ["حَسَنًا، خُذْ ثَلَاثَة!", "All right, take three!"], undefined, SCRAP),
    ]),
  ]),

  /* ---------- the stable keeper ---------- */
  talk("stable", 1, [
    turn("مَاذَا يَأْكُلُ الْجَمَل؟", "What does the camel eat?", [
      fit("يَأْكُلُ التَّمْر.", "It eats dates.", ["نَعَم، كُلَّ يَوْم!", "Yes, every day!"], "تَمْر"),
      miss("يَشْرَبُ الْمَاء.", "It drinks water.", ["نَعَم، وَلَكِنْ مَاذَا يَأْكُل؟", "Yes, but what does it eat?"], "مَاء"),
      miss("يَأْكُلُ اللَّحْم.", "It eats meat.", ["لَا، الْجَمَلُ لَيْسَ أَسَدًا!", "No, a camel is not a lion!"]),
    ]),
    turn("أَيْنَ يَنَامُ الْجَمَل؟", "Where does the camel sleep?", [
      fit("يَنَامُ عَلَى الْأَرْض.", "It sleeps on the ground.", ["نَعَم! خُذْ هَذَا الذَّهَب.", "Yes! Take this gold."], "أَرْض", GOLD),
      miss("يَنَامُ فِي اللَّيْل.", "It sleeps at night.", ["نَعَم، وَلَكِنْ أَيْن؟", "Yes, but where?"], "لَيْل"),
      miss("يَنَامُ فِي السَّرِير.", "It sleeps in the bed.", ["لَا، السَّرِيرُ لِي أَنَا!", "No, the bed is mine!"], "سَرِير"),
    ]),
  ]),
  talk("stable", 2, [
    turn("إِلَى أَيْنَ نَذْهَب؟", "Where do we go?", [
      fit("نَذْهَبُ إِلَى الْيَمِين.", "We go to the right.", ["نَعَم، هَذَا هُوَ الطَّرِيق.", "Yes, this is the road."], "يَمِين"),
      miss("نَذْهَبُ إِلَى الْيَسَار.", "We go to the left.", ["لَا، هُنَاكَ جَبَل!", "No, there is a mountain!"], "يَسَار"),
      miss("نَرْجِعُ إِلَى الْبَيْت.", "We go back home.", ["لَا، الطَّرِيقُ مَا زَالَ طَوِيلًا.", "No, the road is still long."], "بَيْت"),
    ], "➡️"),
    turn("هَذَا الذَّهَبُ لَك!", "This gold is for you!", [
      fit("شُكْرًا جَزِيلًا!", "Thank you very much!", ["عَفْوًا يَا صَدِيقِي!", "You are welcome, my friend!"], undefined, GOLD),
      miss("تُصْبِحُ عَلَى خَيْر!", "Good night!", ["الْآن؟ الشَّمْسُ فَوْقَنَا!", "Now? The sun is above us!"]),
      miss("بِكَمْ هَذَا؟", "How much is this?", ["لَا، لَا! هَذِهِ هَدِيَّة.", "No, no! It is a gift."]),
    ]),
  ]),

  /* ---------- hard: the answer has to be understood, not guessed ---------- */
  hard("smith", 1, [
    turn("اِنْكَسَرَ هَذَا السَّيْفُ أَمْسِ فِي الْمَعْرَكَة. مَا السَّبَبُ فِي رَأْيِك؟", "This sword broke in the fight yesterday. What was the reason, do you think?", [
      fit("لِأَنَّ الْحَدِيدَ كَانَ رَقِيقًا جِدًّا.", "Because the iron was very thin.", ["هَذَا رَأْيِي أَيْضًا. سَأَسْتَعْمِلُ حَدِيدًا أَقْوَى.", "I think so, too. I will use stronger iron."]),
      miss("لِأَنَّ الْحَدِيدَ كَانَ سَمِيكًا جِدًّا.", "Because the iron was very thick.", ["السَّمِيكُ لَا يَنْكَسِرُ بِسُهُولَة.", "What is thick does not break easily."]),
      miss("لِأَنَّهُ بَقِيَ فِي الْبَيْتِ دُونَ اسْتِعْمَال.", "Because it stayed at home, unused.", ["قُلْتُ إِنَّهُ انْكَسَرَ فِي الْمَعْرَكَة!", "I said that it broke in the fight!"]),
    ]),
    turn("إِذَا وَضَعْتُ الْحَدِيدَ السَّاخِنَ فِي الْمَاء، فَمَاذَا يَحْدُثُ لَه؟", "If I put the hot iron into water, what happens to it?", [
      fit("يَبْرُدُ بِسُرْعَةٍ وَيُصْبِحُ أَصْلَب.", "It cools quickly and becomes harder.", ["صَحِيح! تَعَلَّمْتَ مِهْنَتِي بِسُرْعَة.", "Right! You learned my trade quickly."]),
      miss("يَذُوبُ وَيُصْبِحُ مِثْلَ الْعَسَل.", "It melts and becomes like honey.", ["يَذُوبُ فِي النَّار، لَا فِي الْمَاء.", "It melts in fire, not in water."]),
      miss("يَسْخُنُ أَكْثَرَ وَيَحْمَرّ.", "It gets hotter and turns red.", ["هَلِ الْمَاءُ يُسَخِّنُ الْحَدِيد؟ بَلِ الْعَكْس!", "Does water heat iron? The opposite!"]),
    ]),
    turn("لَا أَسْتَطِيعُ إِصْلَاحَ كُلِّ شَيْءٍ الْيَوْم. بِمَاذَا أَبْدَأ؟", "I cannot repair everything today. What do I begin with?", [
      fit("اِبْدَأْ بِسِلَاحِي، فَلَنْ أُسَافِرَ بِدُونِه.", "Begin with my weapon, I will not travel without it.", ["أَنْتَ عَلَى حَقّ. اِنْتَظِرْ قَلِيلًا.", "You are right. Wait a little."], undefined, { fix: "weapon" }),
      fit("اِبْدَأْ بِدِرْعِي، فَقَدْ أَصَابَتْهُ ضَرَبَاتٌ كَثِيرَة.", "Begin with my armor, it took many blows.", ["أَرَى ذَلِك! لَنْ يَأْخُذَ وَقْتًا طَوِيلًا.", "I can see that! It will not take long."], undefined, { fix: "armor" }),
      fit("اِبْدَأْ بِخُوذَتِي، لِأَنَّهَا أَهَمُّ شَيْءٍ عِنْدِي.", "Begin with my helmet, because it matters most to me.", ["فِكْرَةٌ حَكِيمَة، فَالرَّأْسُ أَوَّلًا.", "A wise idea: the head comes first."], "خُوذَة", { fix: "helmet" }),
    ]),
  ]),
  hard("smith", 2, [
    turn("جَاءَنِي رَجُلٌ يُرِيدُ سَيْفًا لَا يَنْكَسِرُ أَبَدًا. بِمَاذَا أُجِيبُه؟", "A man came to me who wants a sword that never breaks. What do I answer him?", [
      fit("قُلْ لَهُ إِنَّ كُلَّ سَيْفٍ يَنْكَسِرُ يَوْمًا مَا.", "Tell him that every sword breaks one day.", ["هَذِهِ هِيَ الْحَقِيقَة، وَلَوْ لَمْ تُعْجِبْه.", "That is the truth, even if he does not like it."]),
      miss("قُلْ لَهُ إِنَّ السَّيْفَ الرَّخِيصَ يَدُومُ طَوِيلًا.", "Tell him that a cheap sword lasts long.", ["الرَّخِيصُ يَنْكَسِرُ أَوَّلًا، وَأَنْتَ تَعْرِفُ ذَلِك.", "The cheap one breaks first, and you know that."]),
      miss("قُلْ لَهُ إِنَّ هَذَا السَّيْفَ عِنْدَك.", "Tell him that you have such a sword.", ["لَيْسَ عِنْدِي، وَلَا عِنْدَ غَيْرِي!", "I have none, and nobody else does!"]),
    ]),
    turn("كَانَ عِنْدِي سِتَّةُ سُيُوف. بِعْتُ نِصْفَهَا ثُمَّ صَنَعْتُ اثْنَيْن. كَمْ سَيْفًا عِنْدِي الْآن؟", "I had six swords. I sold half of them, then I made two. How many do I have now?", [
      fit("عِنْدَكَ خَمْسَةُ سُيُوف.", "You have five swords.", ["حِسَابُكَ صَحِيح!", "You counted right!"], "خَمْسَة"),
      miss("عِنْدَكَ ثَمَانِيَةُ سُيُوف.", "You have eight swords.", ["نَسِيتَ السُّيُوفَ الَّتِي بِعْتُهَا.", "You forgot the swords that I sold."], "ثَمَانِيَة"),
      miss("عِنْدَكَ ثَلَاثَةُ سُيُوف.", "You have three swords.", ["نَسِيتَ السَّيْفَيْنِ الْجَدِيدَيْن.", "You forgot the two new swords."], "ثَلَاثَة"),
    ]),
    turn("أَيُّ قِطْعَةٍ تَضَرَّرَتْ أَكْثَرَ مِنْ غَيْرِهَا؟", "Which piece was damaged more than the others?", [
      fit("حِذَائِي، فَقَدْ مَشَيْتُ فِيهِ مَسَافَاتٍ طَوِيلَة.", "My shoes, I walked long distances in them.", ["سَأَضَعُ لَهُ جِلْدًا جَدِيدًا.", "I will put new leather on them."], "حِذَاء", { fix: "boots" }),
      fit("قُفَّازِي، فَقَدْ أَمْسَكْتُ بِهِ الشَّوْك.", "My gloves, I held thorns with them.", ["لِهَذَا أَرَى فِيهِ ثُقُوبًا كَثِيرَة!", "That is why I see many holes in them!"], "قُفَّاز", { fix: "gloves" }),
      fit("حِزَامِي، فَهُوَ يَكَادُ يَنْقَطِع.", "My belt, it is about to snap.", ["جِئْتَ فِي الْوَقْتِ الْمُنَاسِب.", "You came just in time."], undefined, { fix: "belt" }),
    ]),
  ]),
  hard("trader", 1, [
    turn("اِشْتَرَيْتُ هَذَا الْقُمَاشَ بِعَشَرَةٍ وَبِعْتُهُ بِسَبْعَة. هَلْ رَبِحْت؟", "I bought this cloth for ten and sold it for seven. Did I make a profit?", [
      fit("لَا، بَلْ خَسِرْتَ ثَلَاثَة.", "No, you lost three.", ["مَعَ الْأَسَف، هَذَا مَا حَدَثَ فِعْلًا.", "Sadly, that is just what happened."]),
      miss("نَعَم، رَبِحْتَ ثَلَاثَة.", "Yes, you gained three.", ["لَوْ رَبِحْتُ لَكُنْتُ سَعِيدًا الْآن!", "If I had gained, I would be happy now!"]),
      miss("لَا، بَلْ خَسِرْتَ سَبْعَة.", "No, you lost seven.", ["لَا، فَقَدْ أَخَذْتُ سَبْعَةً مِنَ الْمُشْتَرِي.", "No, I did take seven from the buyer."]),
    ]),
    turn("صَدِيقِي وَعَدَنِي بِالْمَالِ وَلَمْ يَأْتِ بَعْد. بِمَاذَا تَنْصَحُنِي؟", "My friend promised me the money and has not come yet. What do you advise me?", [
      fit("اِصْبِرْ عَلَيْهِ، فَرُبَّمَا تَأَخَّرَ فِي الطَّرِيق.", "Be patient with him, perhaps he was held up on the road.", ["أَنْتَ عَلَى حَقّ. سَأَنْتَظِرُهُ إِلَى الْمَسَاء.", "You are right. I will wait for him until the evening."]),
      miss("اُشْكُرْهُ عَلَى الْمَالِ الَّذِي أَعْطَاك.", "Thank him for the money he gave you.", ["لَمْ يُعْطِنِي شَيْئًا حَتَّى الْآن!", "He has not given me anything so far!"]),
      miss("أَعِدْ إِلَيْهِ الْمَالَ قَبْلَ أَنْ يَغْضَب.", "Give him back the money before he gets angry.", ["كَيْفَ أُعِيدُ مَا لَمْ آخُذْه؟", "How do I give back what I did not take?"]),
    ]),
    turn("اِخْتَرْ هَدِيَّةً وَاحِدَة، وَقُلْ لِي لِمَاذَا تُرِيدُهَا.", "Choose one gift, and tell me why you want it.", [
      fit("أُرِيدُ عَبَاءَة، لِأَنَّ اللَّيْلَ فِي الصَّحْرَاءِ بَارِد.", "I want a cloak, because the night in the desert is cold.", ["هَذِهِ تُدْفِئُكَ حَتَّى الصَّبَاح.", "This one keeps you warm until the morning."], undefined, { item: "cloak" }),
      fit("أُرِيدُ حِذَاءً، لِأَنَّ حِذَائِي الْقَدِيمَ تَمَزَّق.", "I want shoes, because my old ones are torn.", ["لَا أَحَدَ يُسَافِرُ حَافِيًا! خُذْ هَذَا.", "Nobody travels barefoot! Take these."], "حِذَاء", { item: "boots" }),
      fit("أُرِيدُ دِرْعًا يَحْمِينِي مِنَ السِّهَام.", "I want armor that protects me from arrows.", ["جَرَّبْتُ هَذَا الدِّرْعَ بِنَفْسِي.", "I tested this armor myself."], undefined, { item: "armor" }),
    ]),
  ]),
  hard("trader", 2, [
    turn("وَصَلَتِ الْقَافِلَةُ مُتَأَخِّرَة. مَاذَا حَدَثَ لَهَا فِي رَأْيِك؟", "The caravan arrived late. What happened to it, do you think?", [
      fit("رُبَّمَا أَخَّرَتْهَا عَاصِفَةٌ رَمْلِيَّة.", "Perhaps a sandstorm held it up.", ["نَعَم، اِخْتَفَى الطَّرِيقُ تَحْتَ الرَّمْل.", "Yes, the road disappeared under the sand."], "عَاصِفَة"),
      miss("رُبَّمَا وَصَلَتْ قَبْلَ مَوْعِدِهَا.", "Perhaps it arrived ahead of time.", ["قُلْتُ مُتَأَخِّرَة، لَا مُبَكِّرَة!", "I said late, not early!"]),
      miss("رُبَّمَا كَانَ الطَّرِيقُ أَقْصَرَ مِنَ الْعَادَة.", "Perhaps the road was shorter than usual.", ["الطَّرِيقُ الْقَصِيرُ لَا يُؤَخِّرُ أَحَدًا.", "A short road does not hold anyone up."]),
    ]),
    turn("أَبِيعُ الثَّلَاثَةَ بِعِشْرِين، وَالْوَاحِدَ بِثَمَانِيَة. تُرِيدُ ثَلَاثَة، فَكَيْفَ تَشْتَرِي؟", "I sell three for twenty, and one for eight. You want three, so how do you buy them?", [
      fit("أَشْتَرِيهَا مَعًا، فَهَذَا أَرْخَص.", "I buy them together, that is cheaper.", ["أَنْتَ تَعْرِفُ السُّوقَ جَيِّدًا!", "You know the market well!"]),
      miss("أَشْتَرِي وَاحِدًا بَعْدَ الْآخَر، فَهَذَا أَرْخَص.", "I buy one after the other, that is cheaper.", ["اُحْسُبْ جَيِّدًا: تَدْفَعُ أَرْبَعَةً وَعِشْرِين!", "Count well: you pay twenty-four!"]),
      miss("أَشْتَرِي قِطْعَةً وَاحِدَةً بِعِشْرِين.", "I buy one piece for twenty.", ["سَأَفْرَحُ أَنَا، وَلَكِنَّكَ سَتَنْدَم!", "I will be glad, but you will be sorry!"]),
    ]),
    turn("بَقِيَتْ ثَلَاثُ قِطَعٍ مِنَ الْقَافِلَة. أَيُّهَا أَنْفَعُ لَك؟", "Three pieces are left from the caravan. Which one is most useful to you?", [
      fit("الْخُوذَة، فَهِيَ تَحْمِي رَأْسِي.", "The helmet, it protects my head.", ["اِخْتِيَارُ مُحَارِبٍ حَكِيم.", "The choice of a wise fighter."], "خُوذَة", { item: "helmet" }),
      fit("الْقُفَّاز، فَبِهِ أُمْسِكُ السِّلَاحَ جَيِّدًا.", "The gloves, with them I hold my weapon well.", ["وَلَنْ يَسْقُطَ مِنْ يَدِكَ أَبَدًا.", "And it will never fall from your hand."], "قُفَّاز", { item: "gloves" }),
      fit("السِّرْوَال، فَالَّذِي أَلْبَسُهُ صَارَ قَدِيمًا.", "The trousers, the ones I wear have become old.", ["لَاحَظْتُ ذَلِكَ وَلَمْ أَقُلْ شَيْئًا!", "I noticed, and I said nothing!"], "سِرْوَال", { item: "legs" }),
    ]),
  ]),
  hard("cook", 1, [
    turn("ذُقْتُ الْحَسَاءَ فَوَجَدْتُهُ مَالِحًا جِدًّا. كَيْفَ أُصْلِحُه؟", "I tasted the soup and found it very salty. How do I put it right?", [
      fit("أَضِفْ إِلَيْهِ قَلِيلًا مِنَ الْمَاء.", "Add a little water to it.", ["سَأُجَرِّبُ ذَلِكَ. نَعَم، صَارَ طَعْمُهُ أَطْيَب!", "I will try that. Yes, now it tastes better!"]),
      miss("أَضِفْ إِلَيْهِ مِلْعَقَةَ مِلْحٍ أُخْرَى.", "Add another spoon of salt to it.", ["سَيُصْبِحُ مِثْلَ مَاءِ الْبَحْر!", "It will become like sea water!"]),
      miss("اُتْرُكْهُ عَلَى النَّارِ حَتَّى يَقِلَّ مَاؤُه.", "Leave it on the fire until its water gets less.", ["إِذَا قَلَّ الْمَاءُ زَادَتِ الْمُلُوحَة.", "When there is less water, it gets saltier."]),
    ]),
    turn("الضُّيُوفُ ثَمَانِيَة، وَعِنْدِي خَمْسَةُ أَطْبَاق. مَاذَا يَنْقُصُنِي؟", "There are eight guests, and I have five plates. What am I missing?", [
      fit("تَنْقُصُكَ ثَلَاثَةُ أَطْبَاق.", "You are three plates short.", ["سَأَسْتَعِيرُهَا مِنْ جَارِي.", "I will borrow them from my neighbor."]),
      miss("يَنْقُصُكَ ثَلَاثَةُ ضُيُوف.", "You are three guests short.", ["الضُّيُوفُ كَثِيرُون. أَنَا أَبْحَثُ عَنِ الْأَطْبَاق.", "There are plenty of guests. I am looking for plates."]),
      miss("عِنْدَكَ أَطْبَاقٌ أَكْثَرُ مِنَ الضُّيُوف.", "You have more plates than guests.", ["لَيْتَ هَذَا كَانَ صَحِيحًا!", "I wish that were true!"]),
    ]),
    turn("سَتَخْرُجُ قَبْلَ الْفَجْر. مَاذَا أُعِدُّ لَك؟", "You will leave before dawn. What shall I prepare for you?", [
      fit("أَعِدَّ لِي حَسَاءً يَحْمِينِي مِنَ الْبَرْد.", "Prepare a soup that protects me from the cold.", ["سَتَجِدُهُ سَاخِنًا بِجَانِبِ خَيْمَتِك.", "You will find it hot beside your tent."], "حَسَاء", { stock: "guard" }),
      fit("أَعِدَّ لِي تَمْرًا يُقَوِّينِي.", "Prepare dates that make me strong.", ["اِخْتَرْتُ لَكَ أَحْلَى مَا عِنْدِي.", "I chose the sweetest I have for you."], "تَمْر", { stock: "power" }),
      fit("أَعِدَّ لِي شَرَابًا يَشْفِينِي إِذَا جُرِحْت.", "Prepare a drink that heals me if I am wounded.", ["أَرْجُو أَلَّا تَحْتَاجَ إِلَيْه.", "I hope you will not need it."], undefined, { stock: "health" }),
    ]),
  ]),
  hard("cook", 2, [
    turn("أُرِيدُ أَنْ أَطْبُخَ الْحَسَاء. بِمَاذَا أَبْدَأ؟", "I want to cook the soup. What do I begin with?", [
      fit("سَخِّنِ الزَّيْتَ، ثُمَّ ضَعْ فِيهِ الْبَصَل.", "Heat the oil, then put the onion in it.", ["هَكَذَا كَانَتْ أُمِّي تَطْبُخ!", "That is how my mother cooked!"]),
      miss("كُلِ الْحَسَاء، ثُمَّ اغْسِلِ الْخَضْرَاوَات.", "Eat the soup, then wash the vegetables.", ["كَيْفَ نَأْكُلُ مَا لَمْ نَطْبُخْه؟", "How do we eat what we have not cooked?"]),
      miss("أَطْفِئِ النَّارَ قَبْلَ أَنْ يَسْخُنَ الْمَاء.", "Put out the fire before the water gets hot.", ["إِذَنْ يَبْقَى كُلُّ شَيْءٍ نِيئًا.", "Then everything stays raw."]),
    ]),
    turn("سَأَلْتُ ابْنِي عَنِ الْخُبْزِ فَقَال: لَمْ يَبْقَ مِنْهُ شَيْء. مَاذَا يَعْنِي؟", "I asked my son about the bread, and he said: nothing is left of it. What does he mean?", [
      fit("يَعْنِي أَنَّ الْخُبْزَ انْتَهَى كُلُّه.", "He means that all the bread is finished.", ["وَأَنَا أَعْرِفُ مَنْ أَكَلَه!", "And I know who ate it!"]),
      miss("يَعْنِي أَنَّ الْخُبْزَ مَا زَالَ سَاخِنًا.", "He means that the bread is still hot.", ["لَوْ كَانَ سَاخِنًا لَأَكَلْتُهُ أَنَا!", "If it were hot, I would have eaten it myself!"]),
      miss("يَعْنِي أَنَّهُ لَمْ يَأْكُلْ مِنَ الْخُبْز.", "He means that he did not eat any of the bread.", ["بَلْ أَكَلَهُ كُلَّه، وَهَذِهِ هِيَ الْمُشْكِلَة.", "He ate all of it, and that is the problem."]),
    ]),
    turn("قَبْلَ أَنْ تَذْهَب، خُذْ مَا تَحْتَاجُ إِلَيْه. مَاذَا تَخْتَار؟", "Before you go, take what you need. What do you choose?", [
      fit("أَخْتَارُ شَرَابَ النَّشَاط، فَسَأَجْرِي كَثِيرًا.", "I choose the stamina potion, I will run a lot.", ["لَا تَشْرَبْهُ كُلَّهُ مَرَّةً وَاحِدَة.", "Do not drink it all at once."], undefined, { stock: "stamina" }),
      fit("أَخْتَارُ الْحَسَاء، فَالْجَوُّ سَيَبْرُد.", "I choose the soup, the weather will turn cold.", ["أَحْسَنْت، فَالرِّيحُ قَوِيَّةٌ هُنَاك.", "Well done, the wind is strong there."], "حَسَاء", { stock: "guard" }),
      fit("أَخْتَارُ التَّمْر، فَالْمَعْرَكَةُ صَعْبَة.", "I choose the dates, the fight is hard.", ["كُلْهُ قَبْلَ أَنْ تَبْدَأ، لَا بَعْدَهَا.", "Eat them before you begin, not after it."], "تَمْر", { stock: "power" }),
    ]),
  ]),
  hard("farm", 1, [
    turn("زَرَعْتُ الْبُذُورَ وَلَمْ تَنْبُتْ حَتَّى الْآن. مَا السَّبَب؟", "I planted the seeds, and they have not sprouted yet. What is the reason?", [
      fit("رُبَّمَا لَمْ تَسْقِهَا مَاءً كَافِيًا.", "Perhaps you did not give them enough water.", ["هَذَا صَحِيح، فَالْبِئْرُ فَارِغَةٌ تَقْرِيبًا.", "That is right, the well is nearly empty."]),
      miss("رُبَّمَا حَصَدْتَهَا قَبْلَ الْمَوْعِد.", "Perhaps you harvested them too early.", ["كَيْفَ أَحْصُدُ مَا لَمْ يَنْبُت؟", "How do I harvest what has not sprouted?"]),
      miss("رُبَّمَا كَانَتِ الْأَرْضُ طَيِّبَةً جِدًّا.", "Perhaps the soil was very good.", ["الْأَرْضُ الطَّيِّبَةُ تُسَاعِدُ الْبُذُور.", "Good soil helps the seeds."]),
    ]),
    turn("مَتَى نَقْطِفُ التَّمْر؟", "When do we pick the dates?", [
      fit("عِنْدَمَا يَنْضَجُ فِي آخِرِ الصَّيْف.", "When they are ripe at the end of the summer.", ["نَعَم، وَعِنْدَئِذٍ يَكُونُ حُلْوًا.", "Yes, and then they are sweet."]),
      miss("قَبْلَ أَنْ تُزْهِرَ النَّخْلَة.", "Before the palm tree blossoms.", ["قَبْلَ الزَّهْرِ لَا يُوجَدُ تَمْر.", "Before the blossom there are no dates."]),
      miss("بَعْدَ أَنْ يَسْقُطَ وَيَفْسُد.", "After they have fallen and gone bad.", ["لَا أَحَدَ يَشْتَرِي تَمْرًا فَاسِدًا.", "Nobody buys bad dates."]),
    ]),
    turn("سَاعَدْتَنِي كَثِيرًا. كَيْفَ أَشْكُرُك؟", "You helped me a lot. How can I thank you?", [
      fit("يَكْفِينِي بَعْضُ الْأَعْشَابِ لِلطَّرِيق.", "Some herbs for the road are enough for me.", ["طَلَبٌ بَسِيط! تَفَضَّل.", "A small wish! Here you are."], undefined, HERBS),
      fit("لَا شُكْرَ عَلَى وَاجِب.", "There is no need to thank me.", ["بَلْ خُذْ هَذِهِ الْأَعْشَاب، أَرْجُوك!", "Do take these herbs, I beg you!"], undefined, HERBS),
      miss("شُكْرًا عَلَى مُسَاعَدَتِك.", "Thank you for your help.", ["بَلْ أَنْتَ الَّذِي سَاعَدَنِي!", "You are the one who helped me!"]),
    ]),
  ]),
  hard("farm", 2, [
    turn("لَوْ نَزَلَ الْمَطَرُ أَمْسِ لَمَا تَعِبْتُ الْيَوْم. هَلْ نَزَلَ الْمَطَر؟", "If it had rained yesterday, I would not be tired today. Did it rain?", [
      fit("لَا، لَمْ يَنْزِل، وَلِذَلِكَ تَعِبْت.", "No, it did not, and that is why you are tired.", ["أَنْتَ تَفْهَمُنِي! سَقَيْتُ الْحَقْلَ كُلَّهُ بِيَدِي.", "You understand me! I watered the whole field by hand."]),
      miss("نَعَم، نَزَلَ الْمَطَرُ طَوَالَ اللَّيْل.", "Yes, it rained all night.", ["قُلْت: لَوْ نَزَل. اُنْظُرْ، الْأَرْضُ جَافَّة!", "I said: if it had rained. Look, the ground is dry!"]),
      miss("لَا، وَلِذَلِكَ لَمْ تَتْعَب.", "No, and that is why you are not tired.", ["بَلْ أَنَا مُتْعَبٌ جِدًّا الْيَوْم!", "But I am very tired today!"]),
    ]),
    turn("جَارِي يَسْقِي حَقْلَهُ ظُهْرًا، وَأَنَا أَسْقِي لَيْلًا. أَيُّنَا أَذْكَى؟", "My neighbor waters his field at noon, and I do it at night. Which of us is cleverer?", [
      fit("أَنْت، لِأَنَّ الْمَاءَ يَتَبَخَّرُ فِي الْحَرّ.", "You, because water dries up in the heat.", ["صَدَقْت! سَأَقُولُ لَهُ ذَلِك.", "You are right! I will tell him that."]),
      miss("جَارُك، لِأَنَّ الْمَاءَ يَبْقَى أَطْوَلَ ظُهْرًا.", "Your neighbor, because the water stays longer at noon.", ["بَلْ تُجَفِّفُهُ الشَّمْسُ بِسُرْعَة.", "No, the sun dries it up quickly."]),
      miss("أَنْت، لِأَنَّ اللَّيْلَ أَحَرُّ مِنَ النَّهَار.", "You, because the night is hotter than the day.", ["بَلِ اللَّيْلُ أَبْرَد، وَلِذَلِكَ أَسْقِي فِيه.", "The night is cooler, and that is why I water then."]),
    ]),
    turn("قَسَمْتُ الْأَعْشَابَ بَيْنِي وَبَيْنَك. أَيَّ كِيسٍ تُرِيد؟", "I divided the herbs between you and me. Which bag do you want?", [
      fit("الْكِيسَ الْأَخَفّ، فَطَرِيقِي طَوِيل.", "The lighter one, my road is long.", ["كَمَا تُحِبّ. لَنْ يُتْعِبَكَ حَمْلُه.", "As you like. Carrying it will not tire you."], undefined, HERBS),
      fit("الْكِيسَ الْأَثْقَل، إِذَا سَمَحْت.", "The heavier one, if you allow it.", ["تَفَضَّل! هُوَ ثَقِيلٌ وَلَيْسَ فِيهِ أَكْثَر.", "Here you are! It is heavy, but there is not more in it."], undefined, HERBS),
      miss("الْكِيسَ الَّذِي لَمْ تَمْلَأْهُ بَعْد.", "The one that you have not filled yet.", ["وَمَاذَا تَفْعَلُ بِكِيسٍ فَارِغ؟", "And what do you do with an empty bag?"]),
    ]),
  ]),
  hard("school", 1, [
    turn("مَا عَكْسُ الْكَرَم؟", "What is the opposite of generosity?", [
      fit("عَكْسُهُ الْبُخْل.", "Its opposite is stinginess.", ["أَحْسَنْت! وَالْبَخِيلُ لَا يُعْطِي أَحَدًا.", "Well done! And the stingy give nobody anything."], "بُخْل"),
      miss("عَكْسُهُ الْجُود.", "Its opposite is giving freely.", ["الْجُودُ هُوَ الْكَرَمُ نَفْسُه.", "Giving freely is the same as generosity."]),
      miss("عَكْسُهُ الْخَوْف.", "Its opposite is fear.", ["الْخَوْفُ عَكْسُ الشَّجَاعَة.", "Fear is the opposite of courage."]),
    ]),
    turn("مَا جَمْعُ كَلِمَةِ طَرِيق؟", "What is the plural of the word “road”?", [
      fit("جَمْعُهَا طُرُق.", "Its plural is “roads”.", ["نَعَم، وَكُلُّ الطُّرُقِ تَبْدَأُ بِخُطْوَة.", "Yes, and all roads begin with one step."]),
      miss("جَمْعُهَا طَرِيقَان.", "Its plural is “two roads”.", ["هَذَا لِاثْنَيْنِ فَقَطْ، لَا لِلْجَمْع.", "That is for two only, not for the plural."]),
      miss("جَمْعُهَا مَطَارِق.", "Its plural is “hammers”.", ["هَذَا جَمْعُ مِطْرَقَة!", "That is the plural of “hammer”!"]),
    ]),
    turn("اِقْرَأ: عَادَ الْمُسَافِرُ دُونَ أَنْ يَجِدَ الْكَنْز. مَاذَا حَدَث؟", "Read: the traveler came back without finding the treasure. What happened?", [
      fit("رَجَعَ وَلَمْ يَجِدْ شَيْئًا.", "He returned and found nothing.", ["مُمْتَاز! فَهِمْتَ مَا قَرَأْت.", "Excellent! You understood what you read."], undefined, XP),
      miss("وَجَدَ مَا يُرِيدُ ثُمَّ رَجَع.", "He found what he wanted, then he returned.", ["اِنْتَبِهْ إِلَى هَذَا: دُونَ أَنْ يَجِد.", "Look at this: without finding."]),
      miss("مَا زَالَ يَبْحَثُ عَنْهُ حَتَّى الْآن.", "He is still looking for it now.", ["لَا، فَقَدْ عَادَ إِلَى بَيْتِه.", "No, he came back to his house."]),
    ]),
  ]),
  hard("school", 2, [
    turn("أَكْمِلِ الْجُمْلَة: لَمْ أَجِدِ الْمِفْتَاحَ مَعَ أَنَّنِي", "Finish the sentence: I did not find the key, although I", [
      fit("بَحَثْتُ عَنْهُ فِي كُلِّ مَكَان.", "looked for it everywhere.", ["صَحِيح! بَحَثْتَ كَثِيرًا وَلَمْ تَجِدْه.", "Right! You looked a lot and did not find it."]),
      miss("لَمْ أَبْحَثْ عَنْهُ قَطّ.", "never looked for it.", ["إِذَنْ نَقُول: لِأَنَّنِي لَمْ أَبْحَث.", "Then we say: because I did not look."]),
      miss("وَجَدْتُهُ تَحْتَ الْبَاب.", "found it under the door.", ["وَجَدْتَهُ أَمْ لَمْ تَجِدْه؟ اِخْتَرْ وَاحِدًا!", "Did you find it or not? Choose one!"]),
    ]),
    turn("مَنْ جَدَّ وَجَد. مَا مَعْنَى هَذَا الْمَثَل؟", "“Who strives will find.” What does this saying mean?", [
      fit("مَنْ يَجْتَهِدْ يَصِلْ إِلَى هَدَفِه.", "Whoever works hard reaches their goal.", ["نَعَم، وَأَنْتَ خَيْرُ مِثَال.", "Yes, and you are the best example."], "هَدَف"),
      miss("مَنْ وَجَدَ مَالًا تَرَكَ الْعَمَل.", "Whoever finds money stops working.", ["هَذَا كَلَامُ الْكَسُول!", "Those are the words of a lazy one!"]),
      miss("مَنْ يَنْتَظِرْ طَوِيلًا يَجِدْ مَا يُرِيد.", "Whoever waits long finds what they want.", ["الِانْتِظَارُ وَحْدَهُ لَا يَكْفِي.", "Waiting alone is not enough."]),
    ]),
    turn("أَيُّ جُمْلَةٍ صَحِيحَة؟", "Which sentence is correct?", [
      fit("قَرَأْتُ ثَلَاثَةَ كُتُبٍ مُفِيدَة.", "I read three useful books.", ["أَحْسَنْت! هَكَذَا يَكُونُ الْعَدَد.", "Well done! That is how numbers work."], undefined, XP),
      miss("قَرَأْتُ ثَلَاثَ كُتُبٍ مُفِيدَة.", "I read three useful books. (wrong form of “three”)", ["كِتَابٌ مُذَكَّر، فَنَقُول: ثَلَاثَة.", "“Book” is masculine, so “three” gets its ending."]),
      miss("قَرَأْتُ ثَلَاثَةَ كِتَابٍ مُفِيد.", "I read three useful book.", ["بَعْدَ ثَلَاثَةٍ يَأْتِي الْجَمْع.", "After “three” comes the plural."]),
    ]),
  ]),
  hard("wood", 1, [
    turn("هَذِهِ الطَّاوِلَةُ تَهْتَزّ. أَيْنَ الْعَيْب؟", "This table wobbles. What is wrong with it?", [
      fit("إِحْدَى أَرْجُلِهَا أَقْصَرُ مِنَ الْأُخْرَيَات.", "One of its legs is shorter than the others.", ["مُلَاحَظَةٌ دَقِيقَة! سَأُصْلِحُهَا.", "Well noticed! I will repair it."]),
      miss("أَرْجُلُهَا كُلُّهَا مُتَسَاوِيَة.", "All its legs are of the same length.", ["لَوْ كَانَتْ مُتَسَاوِيَةً لَمَا اهْتَزَّت.", "If they were the same, it would not wobble."]),
      miss("سَطْحُهَا أَوْسَعُ مِمَّا نَحْتَاجُ إِلَيْه.", "Its top is wider than we need.", ["هَذَا صَحِيح، وَلَكِنَّهُ لَيْسَ السَّبَب.", "That is true, but it is not the reason."]),
    ]),
    turn("نَحْنُ نَقُول: قِسْ مَرَّتَيْنِ وَاقْطَعْ مَرَّة. لِمَاذَا؟", "We say: measure twice and cut once. Why?", [
      fit("لِأَنَّ الْخَشَبَ الْمَقْطُوعَ لَا يَعُودُ كَمَا كَان.", "Because wood that is cut never becomes what it was.", ["تَعَلَّمْتُ هَذَا بَعْدَ أَخْطَاءٍ كَثِيرَة.", "I learned that after many mistakes."]),
      miss("لِأَنَّ الْقَطْعَ أَسْهَلُ مِنَ الْقِيَاس.", "Because cutting is easier than measuring.", ["إِذَا أَخْطَأْتَ فِي الْقَطْعِ ضَاعَ الْخَشَب.", "If you make a mistake in cutting, the wood is lost."]),
      miss("لِأَنَّ الْخَشَبَ رَخِيصٌ وَكَثِير.", "Because wood is cheap and there is plenty of it.", ["بَلْ هُوَ غَالٍ، وَالْخَطَأُ يُكَلِّفُنَا كَثِيرًا.", "No, it is expensive, and a mistake costs us a lot."]),
    ]),
    turn("وَجَدْتُ مَسَامِيرَ بَعْضُهَا مُسْتَقِيمٌ وَبَعْضُهَا مُعْوَجّ. أَيَّهَا تَأْخُذ؟", "I found nails, some straight and some bent. Which ones do you take?", [
      fit("الْمُسْتَقِيمَة، فَهِيَ جَاهِزَة.", "The straight ones, they are ready.", ["خُذْهَا، وَلَا تَتْرُكْهَا فِي الْمَطَر.", "Take them, and do not leave them in the rain."], undefined, SCRAP),
      fit("الْمُعْوَجَّة، فَالْحَدَّادُ يَسْتَطِيعُ إِصْلَاحَهَا.", "The bent ones, the smith can put them right.", ["فِكْرَةٌ ذَكِيَّة! لَا نَرْمِي شَيْئًا.", "A clever idea! We throw nothing away."], undefined, SCRAP),
      miss("لَا آخُذُهَا، لِأَنَّهَا كُلَّهَا مُعْوَجَّة.", "I do not take them, because they are all bent.", ["بَلْ بَعْضُهَا مُسْتَقِيم. اِسْمَعْ جَيِّدًا!", "No, some are straight. Listen well!"]),
    ]),
  ]),
  hard("wood", 2, [
    turn("وَعَدْتُ جَارِي بِبَابٍ الْيَوْم، وَلَمْ أَبْدَأْ بَعْد. بِمَاذَا تَنْصَحُنِي؟", "I promised my neighbor a door today, and I have not begun yet. What do you advise me?", [
      fit("اِعْتَذِرْ لَهُ وَاطْلُبْ يَوْمًا آخَر.", "Say sorry to him and ask for one more day.", ["الصِّدْقُ أَفْضَل. سَأَذْهَبُ إِلَيْهِ الْآن.", "Honesty is better. I will go to him now."]),
      miss("قُلْ لَهُ إِنَّ الْبَابَ جَاهِز.", "Tell him that the door is ready.", ["هَذَا كَذِب، وَأَنَا لَا أَكْذِب.", "That is a lie, and I do not lie."]),
      miss("لَا تَفْتَحْ لَهُ إِذَا جَاء.", "Do not open to him when he comes.", ["هُوَ جَارِي، وَلَا أَهْرُبُ مِنْه!", "He is my neighbor, and I do not run from him!"]),
    ]),
    turn("أَصْنَعُ شَيْئًا يَحْمِلُ النَّاسَ فَوْقَ الْمَاءِ وَلَا يَغْرَق. مَا هُو؟", "I am making something that carries people over the water and does not sink. What is it?", [
      fit("تَصْنَعُ قَارِبًا.", "You are making a boat.", ["نَعَم، وَسَأُجَرِّبُهُ غَدًا فِي النَّهْر.", "Yes, and tomorrow I will try it on the river."], "قَارِب"),
      miss("تَصْنَعُ عَرَبَة.", "You are making a cart.", ["الْعَرَبَةُ تَسِيرُ عَلَى الْأَرْضِ لَا عَلَى الْمَاء.", "A cart goes on land, not on water."]),
      miss("تَصْنَعُ دَلْوًا.", "You are making a bucket.", ["الدَّلْوُ يَحْمِلُ الْمَاء، لَا النَّاس.", "A bucket carries water, not people."], "دَلْو"),
    ]),
    turn("بَقِيَ عِنْدِي حَدِيدٌ لَا أَسْتَعْمِلُه. هَلْ يَنْفَعُك؟", "I still have some iron that I do not use. Is it of use to you?", [
      fit("نَعَم، سَأُصْلِحُ بِهِ دِرْعِي.", "Yes, I will repair my armor with it.", ["إِذَنْ هُوَ لَك.", "Then it is yours."], undefined, SCRAP),
      fit("آخُذُهُ إِذَا كُنْتَ لَا تَحْتَاجُ إِلَيْه.", "I take it if you do not need it.", ["لَا أَحْتَاجُ إِلَيْه. خُذْهُ كُلَّه.", "I do not need it. Take all of it."], undefined, SCRAP),
      miss("لَا، فَقَدِ اسْتَعْمَلْتَهُ كُلَّه.", "No, you have used all of it.", ["قُلْتُ إِنَّهُ بَقِيَ عِنْدِي!", "I said that I still have it!"]),
    ]),
  ]),
  hard("stable", 1, [
    turn("لَمْ يَأْكُلِ الْجَمَلُ مُنْذُ يَوْمَيْن، وَالْحَرُّ شَدِيد. مَاذَا نَفْعَل؟", "The camel has not eaten for two days, and the heat is strong. What do we do?", [
      fit("نَنْقُلُهُ إِلَى الظِّلِّ وَنَسْقِيه.", "We move it into the shade and give it water.", ["نَعَم، أَظُنُّ أَنَّ الْحَرَّ أَتْعَبَه.", "Yes, I think the heat made it tired."]),
      miss("نَضَعُ عَلَى ظَهْرِهِ أَكْيَاسًا أُخْرَى.", "We put more sacks on its back.", ["إِنَّهُ مُتْعَب! اِرْحَمْه.", "It is tired! Have mercy on it."]),
      miss("نَنْتَظِرُ يَوْمَيْنِ حَتَّى يَجُوع.", "We wait two days until it is hungry.", ["بَلْ هُوَ جَائِعٌ الْآن!", "It is hungry now!"]),
    ]),
    turn("الْحِصَانُ أَسْرَعُ مِنَ الْجَمَل، فَلِمَاذَا نَعْبُرُ الصَّحْرَاءَ بِالْجَمَل؟", "A horse is faster than a camel, so why do we cross the desert by camel?", [
      fit("لِأَنَّهُ يَصْبِرُ عَلَى الْعَطَش.", "Because it can go without water for long.", ["وَلِذَلِكَ نُسَمِّيهِ سَفِينَةَ الصَّحْرَاء.", "And that is why we call it the ship of the desert."]),
      miss("لِأَنَّهُ يَسْبِقُ الْحِصَان.", "Because it outruns the horse.", ["قُلْتُ إِنَّ الْحِصَانَ أَسْرَع!", "I said that the horse is faster!"]),
      miss("لِأَنَّهُ أَصْغَرُ مِنَ الْحِصَان.", "Because it is smaller than the horse.", ["اُنْظُرْ إِلَيْه! بَلْ هُوَ أَكْبَر.", "Look at it! It is bigger."]),
    ]),
    turn("نَسِيَ مُسَافِرٌ هَذَا الذَّهَب، ثُمَّ كَتَبَ أَنَّهُ يُهْدِيهِ إِلَيْك. مَاذَا تَقُول؟", "A traveler forgot this gold, then he wrote that he gives it to you. What do you say?", [
      fit("أَشْكُرُهُ عَلَى كَرَمِه.", "I thank him for his generosity.", ["سَأَكْتُبُ إِلَيْهِ ذَلِكَ الْيَوْم.", "I will write him that today."], undefined, GOLD),
      miss("أَعْتَذِرُ لَهُ لِأَنَّنِي نَسِيتُه.", "I say sorry to him because I forgot it.", ["هُوَ الَّذِي نَسِيَ الذَّهَب، لَا أَنْت!", "He is the one who forgot the gold, not you!"]),
      miss("مَتَى سَيَدْفَعُ لِي ثَمَنَ هَدِيَّتِي؟", "When will he pay me for my gift?", ["لَمْ تُهْدِهِ شَيْئًا، بَلْ هُوَ أَهْدَاك!", "You gave him nothing, he gave to you!"]),
    ]),
  ]),
  hard("stable", 2, [
    turn("غَادَرَتِ الْقَافِلَةُ يَوْمَ الْأَحَد، وَسَافَرَتْ ثَلَاثَةَ أَيَّام. مَتَى وَصَلَت؟", "The caravan left on Sunday and traveled for three days. When did it arrive?", [
      fit("وَصَلَتْ يَوْمَ الْأَرْبِعَاء.", "It arrived on Wednesday.", ["نَعَم، وَاسْتَقْبَلْنَاهَا عِنْدَ الْبَوَّابَة.", "Yes, and we welcomed it at the gate."]),
      miss("وَصَلَتْ يَوْمَ السَّبْت.", "It arrived on Saturday.", ["بَلْ قَبْلَ ذَلِكَ بِثَلَاثَةِ أَيَّام.", "No, three days before that."]),
      miss("وَصَلَتْ يَوْمَ الْجُمُعَة.", "It arrived on Friday.", ["هَذَا بَعْدَ خَمْسَةِ أَيَّام، لَا ثَلَاثَة.", "That is after five days, not three."]),
    ]),
    turn("الْجَمَلُ الْأَكْبَرُ أَبْطَأُ مِنَ الْأَصْغَر، وَلَكِنَّهُ أَقْوَى. أَيُّهُمَا يَحْمِلُ الْحِجَارَة؟", "The bigger camel is slower than the smaller one, but it is stronger. Which one carries the stones?", [
      fit("الْأَكْبَر، فَالْقُوَّةُ هُنَا أَهَمُّ مِنَ السُّرْعَة.", "The bigger one, strength matters more than speed here.", ["إِذَنْ نَمْشِي بِبُطْء، وَنَصِلُ بِسَلَام.", "Then we walk slowly, and arrive safely."]),
      miss("الْأَصْغَر، لِأَنَّهُ أَقْوَى.", "The smaller one, because it is stronger.", ["قُلْتُ إِنَّ الْأَكْبَرَ أَقْوَى.", "I said that the bigger one is stronger."]),
      miss("الْأَكْبَر، لِأَنَّهُ أَسْرَع.", "The bigger one, because it is faster.", ["هُوَ الْأَبْطَأ! اِسْمَعْ جَيِّدًا.", "It is the slower one! Listen well."]),
    ]),
    turn("هَذَا أَجْرُك، فَقَدْ عَمِلْتَ الْيَوْمَ بِجِدّ.", "This is your pay, you worked hard today.", [
      fit("شُكْرًا لَك، سَأَعُودُ غَدًا.", "Thank you, I will come back tomorrow.", ["أَنْتَظِرُك، وَالْجِمَالُ أَيْضًا!", "I will be waiting, and so will the camels!"], undefined, GOLD),
      miss("آسِف، لَمْ أَفْعَلْ ذَلِكَ عَمْدًا.", "Sorry, I did not do it on purpose.", ["لِمَاذَا تَعْتَذِر؟ عَمَلُكَ مُمْتَاز!", "Why do you say sorry? Your work is excellent!"]),
      miss("كَمْ تُرِيدُ ثَمَنًا لَه؟", "How much do you want for it?", ["لَا أَبِيعُهُ لَك. إِنَّهُ أَجْرُك!", "I am not selling it to you. It is your pay!"]),
    ]),
  ]),
];
