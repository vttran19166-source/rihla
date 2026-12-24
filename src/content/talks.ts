/**
 * Conversations with the people in the camp, in the same easy Arabic as the story: at most eight words in a line, all vowel marks.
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
export interface Talk { id: string; who: PersonId; /** Beaten maps from which on it comes up. */ from: number; turns: Turn[] }

const fit = (ar: string, en: string, back: Said, word?: string, gift?: Gift): Reply => ({ ar, en, fits: true, back, ...(word ? { word } : {}), ...(gift ? { gift } : {}) });
const miss = (ar: string, en: string, back: Said, word?: string): Reply => ({ ar, en, fits: false, back, ...(word ? { word } : {}) });
const turn = (ar: string, en: string, replies: Reply[], see?: string): Turn => ({ ar, en, replies, ...(see ? { see } : {}) });
const talk = (who: PersonId, n: 1 | 2 | 3, turns: Turn[]): Talk => ({ id: `${who}-${n}`, who, from: TALK.from[n - 1]!, turns });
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
      fit("أُرِيدُ سَيْفًا.", "I want a sword.", ["السُّيُوفُ الْجَدِيدَةُ عَلَى الطَّرِيق. أُصْلِحُ سِلَاحَك.", "New swords are out on the road. I will repair your weapon."], "سَيْف", { fix: "weapon" }),
      fit("أُرِيدُ خُوذَةً قَوِيَّة.", "I want a strong helmet.", ["هَاتِ خُوذَتَك!", "Give me your helmet!"], "خُوذَة", { fix: "helmet" }),
      fit("أَصْلِحْ حِذَائِي مِنْ فَضْلِك.", "Repair my shoes, please.", ["حَسَنًا. هَذَا سَهْل.", "All right. That is easy."], "حِذَاء", { fix: "boots" }),
    ]),
  ]),
  talk("smith", 2, [
    turn("النَّارُ حَارَّةٌ جِدًّا! مَاذَا أَشْرَب؟", "The fire is very hot! What shall I drink?", [
      fit("اِشْرَبْ مَاءً بَارِدًا.", "Drink cold water.", ["فِكْرَةٌ جَيِّدَة!", "Good idea!"], "مَاء"),
      miss("اِشْرَبْ زَيْتًا.", "Drink oil.", ["الزَّيْتُ لِلْمِصْبَاح!", "Oil is for the lamp!"], "زَيْت"),
      miss("اِشْرَبْ قَهْوَةً حَارَّة.", "Drink hot coffee.", ["لَا! أُرِيدُ شَيْئًا بَارِدًا!", "No! I want something cold!"], "قَهْوَة"),
    ]),
    turn("هَلْ هَذِهِ مِطْرَقَة؟", "Is this a hammer?", [
      fit("لَا، هَذِهِ فَأْس.", "No, this is an axe.", ["نَعَم، هَذِهِ فَأْس.", "Yes, this is an axe."], "فَأْس"),
      miss("نَعَم، هَذِهِ مِطْرَقَة.", "Yes, this is a hammer.", ["اُنْظُرْ جَيِّدًا!", "Look closely!"], "مِطْرَقَة"),
      miss("لَا، هَذِهِ مِلْعَقَة.", "No, this is a spoon.", ["مِلْعَقَة؟ هَلْ آكُلُ بِهَا؟", "A spoon? Do I eat with it?"], "مِلْعَقَة"),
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
      miss("أَرَى خَمْسَةَ سُيُوف.", "I see five swords.", ["لَا، لَيْسَ خَمْسَة.", "No, not five."], "خَمْسَة"),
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
      fit("أُرِيدُ حِذَاء.", "I want shoes.", ["حِذَاء! هَذَا لَك.", "Shoes! These are for you."], "حِذَاء", { item: "boots" }),
      miss("أُرِيدُ سَيْفًا.", "I want a sword.", ["لَا أَبِيعُ السُّيُوف. اِبْحَثْ عَلَى الطَّرِيق.", "I do not sell swords. Look for them on the road."], "سَيْف"),
    ]),
  ]),
  talk("trader", 2, [
    turn("مَا هَذَا؟", "What is this?", [
      fit("هَذَا بِطِّيخ.", "This is a watermelon.", ["نَعَم، وَهُوَ لَذِيذ!", "Yes, and it is delicious!"], "بِطِّيخ"),
      miss("هَذِهِ كُرَة.", "This is a ball.", ["لَا تَلْعَبْ بِهَا!", "Do not play with it!"], "كُرَة"),
      miss("هَذَا حَجَر.", "This is a stone.", ["حَجَر؟ أَنَا آكُلُهُ كُلَّ يَوْم!", "A stone? I eat it every day!"], "حَجَر"),
    ], "🍉"),
    turn("عِنْدِي هَدِيَّةٌ لَك. مَاذَا تَخْتَار؟", "I have a gift for you. What do you choose?", [
      fit("أَخْتَارُ الْقُفَّاز.", "I choose the gloves.", ["يَدُكَ سَتَشْكُرُك.", "Your hand will thank you."], "قُفَّاز", { item: "gloves" }),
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
      miss("نَعَم، أَنَا كُرْسِيّ.", "Yes, I am a chair.", ["كُرْسِيّ؟ الْكُرْسِيُّ لَا يَأْكُل!", "A chair? A chair does not eat!"], "كُرْسِيّ"),
    ]),
    turn("مَاذَا تُرِيد؟", "What do you want?", [
      fit("أُرِيدُ حَسَاء.", "I want soup.", ["الْحَسَاءُ حَارّ. اِنْتَبِه!", "The soup is hot. Be careful!"], "حَسَاء", { stock: "guard" }),
      fit("أُرِيدُ تَمْرًا.", "I want dates.", ["التَّمْرُ حُلْوٌ وَقَوِيّ.", "Dates are sweet and strong."], "تَمْر", { stock: "power" }),
      fit("أُرِيدُ شَرَابَ الشِّفَاء.", "I want a health potion.", ["اِشْرَبْ وَكُنْ بِخَيْر!", "Drink, and be well!"], undefined, { stock: "health" }),
    ]),
  ]),
  talk("cook", 2, [
    turn("مَاذَا أَضَعُ فِي الْحَسَاء؟", "What shall I put in the soup?", [
      fit("ضَعْ مِلْحًا.", "Put salt in it.", ["نَعَم، قَلِيلًا مِنَ الْمِلْح.", "Yes, a little salt."], "مِلْح"),
      miss("ضَعْ صَابُونًا.", "Put soap in it.", ["لَا! الصَّابُونُ لِلْيَد!", "No! Soap is for the hands!"], "صَابُون"),
      miss("ضَعْ حِذَاء.", "Put a shoe in it.", ["الْحِذَاءُ لَيْسَ طَعَامًا!", "A shoe is not food!"], "حِذَاء"),
    ]),
    turn("بِمَاذَا أَقْطَعُ الْبَصَل؟", "What do I cut the onion with?", [
      fit("بِالسِّكِّين.", "With the knife.", ["طَبْعًا! أَيْنَ هِيَ؟", "Of course! Where is it?"], "سِكِّين"),
      miss("بِالْمِلْعَقَة.", "With the spoon.", ["هَذَا صَعْبٌ جِدًّا!", "That is very hard!"], "مِلْعَقَة"),
      miss("بِالْمِظَلَّة.", "With the umbrella.", ["الْمِظَلَّةُ لِلْمَطَر!", "The umbrella is for the rain!"], "مِظَلَّة"),
    ]),
    turn("شُكْرًا! مَاذَا تَأْخُذُ مَعَك؟", "Thank you! What do you take with you?", [
      fit("آخُذُ التَّمْر.", "I take the dates.", ["كُلْهُ قَبْلَ الْمَعْرَكَة.", "Eat them before the fight."], "تَمْر", { stock: "power" }),
      fit("آخُذُ الْحَسَاء.", "I take the soup.", ["لَا تَنْسَ الْمِلْعَقَة!", "Do not forget the spoon!"], "حَسَاء", { stock: "guard" }),
      fit("آخُذُ شَرَابَ النَّشَاط.", "I take the stamina potion.", ["الْآنَ تَجْرِي سَرِيعًا.", "Now you run fast."], undefined, { stock: "stamina" }),
    ]),
  ]),
  talk("cook", 3, [
    turn("مَاذَا نَشْرَبُ فِي الصَّبَاح؟", "What do we drink in the morning?", [
      fit("نَشْرَبُ الشَّاي.", "We drink tea.", ["مَعَ السُّكَّر!", "With sugar!"], "شَاي"),
      miss("نَشْرَبُ الْبَحْر.", "We drink the sea.", ["الْبَحْرُ كَبِيرٌ وَمَالِح!", "The sea is big and salty!"], "بَحْر"),
      miss("نَشْرَبُ الْخُبْز.", "We drink bread.", ["الْخُبْزُ لِلْأَكْل!", "Bread is for eating!"], "خُبْز"),
    ]),
    turn("كَمْ بَيْضَةً عِنْدِي؟", "How many eggs do I have?", [
      fit("عِنْدَكَ خَمْسُ بَيْضَات.", "You have five eggs.", ["نَعَم، خَمْس. شُكْرًا!", "Yes, five. Thank you!"], "خَمْسَة"),
      miss("عِنْدَكَ عَشْرُ بَيْضَات.", "You have ten eggs.", ["عَشْر؟ لَيْتَ هَذَا صَحِيح!", "Ten? I wish that were right!"], "عَشَرَة"),
      miss("عِنْدَكَ ثَلَاثُ بَيْضَات.", "You have three eggs.", ["مَنْ أَخَذَ بَيْضِي؟", "Who took my eggs?"], "ثَلَاثَة"),
    ], "🥚🥚🥚🥚🥚"),
    turn("مَاذَا أَطْبُخُ لَك؟", "What shall I cook for you?", [
      fit("أُرِيدُ حَسَاءَ الْعَدَس.", "I want lentil soup.", ["أَنَا أَيْضًا أُحِبُّه!", "I love it, too!"], "عَدَس", { stock: "guard" }),
      fit("أُرِيدُ تَمْرًا فَقَط.", "I only want dates.", ["هَذَا سَهْل!", "That is easy!"], "تَمْر", { stock: "power" }),
      fit("أُرِيدُ شَرَابَ الشِّفَاء.", "I want a health potion.", ["خُذْهُ مَعَكَ إِلَى الطَّرِيق.", "Take it with you on the road."], undefined, { stock: "health" }),
    ]),
  ]),

  /* ---------- the farmer ---------- */
  talk("farm", 1, [
    turn("كَيْفَ الْجَوُّ الْيَوْم؟", "How is the weather today?", [
      fit("الشَّمْسُ حَارَّة.", "The sun is hot.", ["نَعَم، وَالْأَرْضُ عَطْشَى.", "Yes, and the earth is thirsty."], "الشَّمْس"),
      miss("يَنْزِلُ الثَّلْج.", "It is snowing.", ["ثَلْج؟ فِي الصَّحْرَاء؟", "Snow? In the desert?"], "ثَلْج"),
      miss("يَنْزِلُ الْمَطَر.", "It is raining.", ["أَيْنَ الْمَطَر؟ أَنَا أَنْتَظِرُه!", "Where is the rain? I am waiting for it!"], "مَطَر"),
    ], "☀️"),
    turn("مَاذَا يَشْرَبُ النَّبَات؟", "What do plants drink?", [
      fit("يَشْرَبُ الْمَاء.", "They drink water.", ["أَحْسَنْت! خُذْ هَذِهِ الْأَعْشَاب.", "Well done! Take these herbs."], "مَاء", HERBS),
      miss("يَشْرَبُ الْقَهْوَة.", "They drink coffee.", ["إِذَنْ لَا يَنَامُ فِي اللَّيْل!", "Then they do not sleep at night!"], "قَهْوَة"),
      miss("يَشْرَبُ الزَّيْت.", "They drink oil.", ["لَا! الزَّيْتُ لِلطَّعَام!", "No! Oil is for food!"], "زَيْت"),
    ]),
  ]),
  talk("farm", 2, [
    turn("مَاذَا فِي الْحَقْل؟", "What is in the field?", [
      fit("فِي الْحَقْلِ جَزَر.", "There are carrots in the field.", ["نَعَم، وَهِيَ لَا تَهْرُب!", "Yes, and these do not run away!"], "جَزَر"),
      miss("فِي الْحَقْلِ سَفِينَة.", "There is a ship in the field.", ["السَّفِينَةُ فِي الْبَحْر!", "Ships are in the sea!"], "سَفِينَة"),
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
      miss("أَنَا شَجَرَة.", "I am a tree.", ["شَجَرَة؟ أَيْنَ أَوْرَاقُك؟", "A tree? Where are your leaves?"], "شَجَرَة"),
      miss("أَنَا حَقِيبَة.", "I am a bag.", ["حَقِيبَة؟ وَمَاذَا فِيهَا؟", "A bag? And what is in it?"], "حَقِيبَة"),
    ]),
    turn("مِنْ أَيْنَ أَنْت؟", "Where are you from?", [
      fit("أَنَا مِنَ الْمَدِينَة.", "I am from the city.", ["طَرِيقُكَ كَانَ طَوِيلًا!", "Your road was long!"], "مَدِينَة", XP),
      miss("أَنَا مِنَ الثَّلَّاجَة.", "I am from the fridge.", ["إِذَنْ أَنْتَ بَارِد!", "Then you are cold!"], "ثَلَّاجَة"),
      miss("أَنَا مِنَ الْقَمَر.", "I am from the moon.", ["الْقَمَرُ بَعِيدٌ جِدًّا!", "The moon is very far!"], "قَمَر"),
    ]),
  ]),
  talk("school", 2, [
    turn("مَا هَذَا؟", "What is this?", [
      fit("هَذَا كِتَاب.", "This is a book.", ["نَعَم، وَهُوَ كِتَابٌ جَيِّد.", "Yes, and it is a good book."], "كِتَاب"),
      miss("هَذَا بَاب.", "This is a door.", ["بَاب؟ أَيْنَ الْمِفْتَاح؟", "A door? Where is the key?"], "بَاب"),
      miss("هَذَا خُبْز.", "This is bread.", ["لَا تَأْكُلْ كِتَابِي!", "Do not eat my book!"], "خُبْز"),
    ], "📖"),
    turn("بِمَاذَا نَكْتُب؟", "What do we write with?", [
      fit("نَكْتُبُ بِالْقَلَم.", "We write with the pen.", ["أَحْسَنْت! أَنْتَ طَالِبٌ جَيِّد.", "Well done! You are a good student."], "قَلَم", XP),
      miss("نَكْتُبُ بِالْجُبْن.", "We write with cheese.", ["الْجُبْنُ لِلْأَكْل!", "Cheese is for eating!"], "جُبْن"),
      miss("نَكْتُبُ بِالنَّار.", "We write with fire.", ["لَا! هَذَا خَطَر!", "No! That is dangerous!"], "نَار"),
    ]),
  ]),
  talk("school", 3, [
    turn("مَاذَا بَعْدَ سَبْعَة؟", "What comes after seven?", [
      fit("ثَمَانِيَة.", "Eight.", ["صَحِيح! سُؤَالٌ آخَر.", "Right! Another question."], "ثَمَانِيَة"),
      miss("سِتَّة.", "Six.", ["سِتَّةٌ قَبْلَ سَبْعَة.", "Six is before seven."], "سِتَّة"),
      miss("تُفَّاحَة.", "An apple.", ["التُّفَّاحَةُ لَيْسَتْ رَقْمًا!", "An apple is not a number!"], "تُفَّاحَة"),
    ]),
    turn("مَتَى نَرَى الْقَمَر؟", "When do we see the moon?", [
      fit("فِي اللَّيْل.", "At night.", ["أَحْسَنْت! وَنَرَى النُّجُومَ أَيْضًا.", "Well done! And we see the stars, too."], "لَيْل", XP),
      miss("فِي الْحَقِيبَة.", "In the bag.", ["الْقَمَرُ كَبِيرٌ جِدًّا!", "The moon is very big!"], "حَقِيبَة"),
      miss("فِي الْحَسَاء.", "In the soup.", ["مَنْ أَكَلَ الْقَمَر؟", "Who ate the moon?"], "حَسَاء"),
    ]),
  ]),

  /* ---------- the carpenter ---------- */
  talk("wood", 1, [
    turn("أَصْنَعُ كُرْسِيًّا. مَاذَا أَحْتَاج؟", "I am making a chair. What do I need?", [
      fit("تَحْتَاجُ إِلَى خَشَب.", "You need wood.", ["نَعَم، خَشَبٌ مِنَ الشَّجَرَة.", "Yes, wood from the tree."], "خَشَب"),
      miss("تَحْتَاجُ إِلَى جُبْن.", "You need cheese.", ["مَنْ يَجْلِسُ عَلَى الْجُبْن؟", "Who sits on cheese?"], "جُبْن"),
      miss("تَحْتَاجُ إِلَى مَطَر.", "You need rain.", ["الْمَطَرُ لَيْسَ كُرْسِيًّا!", "Rain is not a chair!"], "مَطَر"),
    ]),
    turn("مَا هَذَا؟", "What is this?", [
      fit("هَذَا مِنْشَار.", "This is a saw.", ["صَحِيح! خُذْ هَذَا الْحَدِيد.", "Right! Take this iron."], "مِنْشَار", SCRAP),
      miss("هَذَا سُلَّم.", "This is a ladder.", ["السُّلَّمُ أَكْبَر!", "A ladder is bigger!"], "سُلَّم"),
      miss("هَذَا قَلَم.", "This is a pen.", ["لَا تَكْتُبْ بِه!", "Do not write with it!"], "قَلَم"),
    ], "🪚"),
  ]),
  talk("wood", 2, [
    turn("الْبَابُ مُغْلَق. مَاذَا نَحْتَاج؟", "The door is closed. What do we need?", [
      fit("نَحْتَاجُ إِلَى الْمِفْتَاح.", "We need the key.", ["هُوَ مَعِي! شُكْرًا.", "I have it! Thank you."], "مِفْتَاح"),
      miss("نَحْتَاجُ إِلَى الْمِلْعَقَة.", "We need the spoon.", ["الْمِلْعَقَةُ لَا تَفْتَحُ الْبَاب!", "A spoon does not open the door!"], "مِلْعَقَة"),
      miss("نَحْتَاجُ إِلَى الْوَرْدَة.", "We need the rose.", ["الْوَرْدَةُ جَمِيلَة، وَالْبَابُ مُغْلَق!", "The rose is beautiful, and the door is closed!"], "وَرْدَة"),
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
      miss("يَأْكُلُ السَّيَّارَة.", "It eats the car.", ["السَّيَّارَةُ كَبِيرَةٌ جِدًّا!", "The car is very big!"], "سَيَّارَة"),
      miss("يَأْكُلُ الْمِفْتَاح.", "It eats the key.", ["كَيْفَ نَفْتَحُ الْبَابَ إِذَنْ؟", "How do we open the door then?"], "مِفْتَاح"),
    ]),
    turn("أَيْنَ يَنَامُ الْجَمَل؟", "Where does the camel sleep?", [
      fit("يَنَامُ عَلَى الْأَرْض.", "It sleeps on the ground.", ["نَعَم! خُذْ هَذَا الذَّهَب.", "Yes! Take this gold."], "أَرْض", GOLD),
      miss("يَنَامُ فِي الثَّلَّاجَة.", "It sleeps in the fridge.", ["الثَّلَّاجَةُ صَغِيرَة!", "The fridge is small!"], "ثَلَّاجَة"),
      miss("يَنَامُ فَوْقَ الشَّجَرَة.", "It sleeps up in the tree.", ["الْجَمَلُ لَا يَطِير!", "Camels do not fly!"], "شَجَرَة"),
    ]),
  ]),
  talk("stable", 2, [
    turn("إِلَى أَيْنَ نَذْهَب؟", "Where do we go?", [
      fit("نَذْهَبُ إِلَى الْيَمِين.", "We go to the right.", ["نَعَم، هَذَا هُوَ الطَّرِيق.", "Yes, this is the road."], "يَمِين"),
      miss("نَذْهَبُ إِلَى الْيَسَار.", "We go to the left.", ["لَا، هُنَاكَ جَبَل!", "No, there is a mountain!"], "يَسَار"),
      miss("نَذْهَبُ تَحْتَ الْأَرْض.", "We go under the ground.", ["نَحْنُ لَسْنَا جَزَرًا!", "We are not carrots!"], "أَرْض"),
    ], "➡️"),
    turn("هَذَا الذَّهَبُ لَك!", "This gold is for you!", [
      fit("شُكْرًا جَزِيلًا!", "Thank you very much!", ["عَفْوًا يَا صَدِيقِي!", "You are welcome, my friend!"], undefined, GOLD),
      miss("تُصْبِحُ عَلَى خَيْر!", "Good night!", ["الْآن؟ الشَّمْسُ فَوْقَنَا!", "Now? The sun is above us!"]),
      miss("أَيْنَ الْمِفْتَاح؟", "Where is the key?", ["أَيُّ مِفْتَاح؟ خُذِ الذَّهَب!", "What key? Take the gold!"], "مِفْتَاح"),
    ]),
  ]),
];
