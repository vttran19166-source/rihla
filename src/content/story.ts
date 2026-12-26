/**
 * The story: short scenes, played like a small theatre in render/stage.ts. Every map has one before it starts, every leader one after the fight.
 *
 * cast:  "name x" puts a figure at x steps from the middle (it looks at the middle); "name#2" is a second one of the same kind.
 * props: "type x depth look". Depth 0 is far away, 1 is close. A name after the type ("cage#a") is only needed for two of a kind.
 * lines: who speaks ("" is the storyteller), what is said in Arabic, what it means, and what happens meanwhile, divided by ";":
 *   walk A x · run A x · turn A · hop A · strike A · hit A · burst A · take A sack · drop A · open PROP · show PROP · fall PROP · shake · flash · sound NAME · wait SECONDS
 */
import { BOSSES, FOES } from "./foes";
import { UNITS } from "./units";

/** Every line is easy Arabic: few words, all vowel marks, the end of a sentence as it is spoken. The pronunciation is made by core/script.ts. */
export type Line = readonly [who: string, ar: string, en: string, acts?: string];
export interface StoryScene { id: string; /** Which map it belongs to, as "region-number". */ map: string; when: "before" | "after"; title: string; cast: string[]; props: string[]; lines: Line[]; /** Another land than the one of the map. */ land?: "river" | "flood" | "garden" | "camp" }

/** Who plays along: the picture, how tall, and the names above the words. Nobody is drawn for the story alone. */
export interface Actor { art: string; name: string; ar: string; size: number }
const unit = (id: string): Actor => { const u = UNITS.find(u => u.id === id)!; return { art: u.art, name: u.name, ar: u.ar, size: u.size }; };
const ACTOR_AR: Record<string, string> = {
  boss0: "زَعِيمُ الْبِطِّيخ", boss1: "مَلِكُ اللُّصُوص", boss2: "زَعِيمُ الْجَزَر", boss3: "قَائِدُ الْفُلْفُل", boss4: "سَيِّدُ الْبَاذِنْجَان",
  sandgolem: "حَارِسُ الرَّمْل", redgolem: "حَارِسُ الْوَادِي", bluegolem: "حَارِسُ الْعَاصِفَة", darkgolem: "حَارِسُ السُّور",
  tomato: "لِصُّ الطَّمَاطِم", carrot: "حَارِسُ الْجَزَر", lemon: "لِصُّ اللَّيْمُون", orange: "لِصُّ الْبُرْتُقَال",
  radish: "كَشَّافُ الْفِجْل", onion: "مُقَاتِلُ الْبَصَل", beet: "رَامِي الشَّمَنْدَر", sweetpotato: "بَطَاطَا الْحَدِيد",
  chili: "رَمَّاحُ الْفُلْفُل", pepper: "فَارِسُ الْفُلْفُل", corn: "فَارِسُ الذُّرَة", broccoli: "مُلَاكِمُ الْبْرُوكُلِي",
  coconut: "حَارِسُ السِّجْن", artichoke: "رَامِي الْخُرْشُوف", pumpkinknight: "فَارِسُ الْيَقْطِين",
};
export const ACTORS: Record<string, Actor> = {
  hero: { art: "", name: "You", ar: "أَنْتَ", size: 1.12 }, trader: { art: "trader", name: "Trader", ar: "تَاجِر", size: 1 }, farmer: { art: "trader", name: "Farmer", ar: "فَلَّاح", size: 1 }, cook: { art: "cook", name: "Cook", ar: "طَبَّاخ", size: 1.05 },
  fencer: unit("blade"), ...Object.fromEntries(["slinger", "camel", "tortoise", "falconer", "golem", "crossbow", "tiger", "lion", "elephant"].map(id => [id, unit(id)])),
  ...Object.fromEntries(Object.values(FOES).map(f => [f.id, { art: f.art, name: f.name, ar: ACTOR_AR[f.id] ?? f.ar, size: f.size }])),
  ...Object.fromEntries(Object.values(BOSSES).map(b => [b.id, { art: b.id, name: b.name, ar: ACTOR_AR[b.id] ?? b.ar, size: b.size }])),
  sprout: { art: FOES.eggplant!.art, name: "Little eggplant", ar: "بَاذِنْجَانَة", size: 0.42 },
};
export const actorOf = (id: string) => ACTORS[id.split("#")[0]!]!;

const before = (map: string, title: string, cast: string, props: string, lines: Line[], land?: StoryScene["land"]): StoryScene => ({ id: map, map, when: "before", title, cast: cast.split(", "), props: props ? props.split(", ") : [], lines, ...(land ? { land } : {}) });
const after = (map: string, title: string, cast: string, props: string, lines: Line[], land?: StoryScene["land"]): StoryScene => ({ ...before(map, title, cast, props, lines, land), id: `${map}-end`, when: "after" });

export const SCENES: StoryScene[] = [
  { ...before("oasis-1", "Five keys", "trader -0.9, cook 1, hero -5, tomato 6, blueberry 7, tomato#2 8", "tent -1.9 0, gate 2 0, fire 0.1 0.62", [
    ["", "هُنَاكَ حَدِيقَةٌ كَبِيرَةٌ بَعِيدَة.", "There is a big garden, far away."],
    ["trader", "لِلْحَدِيقَةِ بَابٌ وَخَمْسَةُ مَفَاتِيح.", "The garden has a gate and five keys.", "hop trader"],
    ["", "جَاءَ اللُّصُوصُ وَأَخَذُوا الْمَفَاتِيح!", "The raiders came and took the keys!", "run tomato -6; run blueberry -7; run tomato#2 -8; take tomato sack; sound roar; shake"],
    ["trader", "الْآنَ بَابُ الْحَدِيقَةِ مُغْلَق.", "Now the garden gate is closed.", "turn trader"],
    ["cook", "لَيْسَ عِنْدَنَا خُبْزٌ وَلَا مَاء!", "We have no bread and no water!"],
    ["hero", "سَأُحْضِرُ الْمَفَاتِيح.", "I will bring the keys.", "walk hero -0.1; wait 1.6; strike hero"],
  ], "camp"), id: "start" },

  // Green Oasis
  before("oasis-1", "No bridge, no road", "hero -4, trader -1.3, tomato 1.5, tomato#2 2.1, blueberry 5, slinger -5", "bridge 0.3 0.5, tree 2.8 0.1, reeds -0.6 0.9", [
    ["trader", "قِفْ! الْجِسْرُ مَكْسُور.", "Stop! The bridge is broken.", "walk hero -0.5"],
    ["tomato", "نَحْنُ كَسَرْنَا الْجِسْر! اِذْهَبْ!", "We broke the bridge! Go away!", "hop tomato; hop tomato#2"],
    ["slinger", "سَأُسَاعِدُك. مَعِي حَجَر.", "I will help you. I have a stone.", "walk slinger -0.9; wait 1.4; strike slinger; wait 0.4; burst tomato#2"],
    ["tomato", "آه! هُوَ قَوِيّ! تَعَالَ يَا صَدِيقِي!", "Oh! He is strong! Come, my friend!", "walk blueberry 1.1; hop tomato"],
    ["hero", "لَا تَخَفْ! سَنَطْرُدُ اللُّصُوصَ عَنِ الْجِسْر.", "Do not be afraid! We will drive the raiders from the bridge.", "strike hero"],
  ], "river"),
  before("oasis-2", "Too many dates", "farmer 1.1, carrot -0.4, hero -4, slinger -5", "cage 1.1 0.5, tree -1.9 0.15 1, tree 2.4 0.1 1, crate -1.1 0.2 1", [
    ["carrot", "أُرِيدُ كُلَّ التَّمْرِ يَا فَلَّاح!", "I want all the dates, farmer!", "strike carrot"],
    ["farmer", "كَيْفَ أَعْمَلُ وَأَنَا فِي الْقَفَص؟", "How can I work when I am in the cage?"],
    ["carrot", "هَذَا سُؤَالٌ جَيِّد.", "That is a good question.", "turn carrot"],
    ["hero", "أَيْنَ مِفْتَاحُ الْقَفَص؟", "Where is the key of the cage?", "walk hero -1.5; wait 0.9; turn carrot; hop carrot"],
    ["farmer", "اللُّصُوصُ أَخَذُوهُ. سَاعِدْنَا!", "The raiders took it. Help us!", "hop farmer"],
  ]),
  before("oasis-3", "The giggling reeds", "hero -1.3, slinger -0.5, blueberry 1.6, eggplant 4", "reeds 1.2 0.85, reeds 1.5 0.9 1, reeds 1.9 0.85, reeds -2 0.2, reeds 0.8 0.15 1", [
    ["slinger", "أَيْنَ اللُّصُوص؟", "Where are the raiders?"],
    ["hero", "اِسْمَعْ! الْقَصَبُ يَضْحَك.", "Listen! The reeds are laughing.", "walk hero -0.9"],
    ["blueberry", "أَنَا لَسْتُ هُنَا!", "I am not here!", "hop blueberry"],
    ["eggplant", "اُسْكُتْ يَا صَغِير!", "Be quiet, little one!", "run eggplant 0.9; wait 0.9; shake"],
    ["slinger", "الْآنَ أَرَاكَ أَنْتَ أَيْضًا.", "Now I see you, too.", "strike slinger; wait 0.4; hit eggplant"],
  ], "flood"),
  before("oasis-4", "Flour for the camp", "trader -0.4, hero -1.4, carrot 5, tomato 6, pumpkin 7.4", "hut -1.9 0 1, hay 1.9 0.2, hay 2.4 0.3, crop 1 0.1 1, crop 1.4 0.12 1", [
    ["trader", "الطَّاحُونَةُ تَعْمَل! عِنْدَنَا خُبْز.", "The mill works! We have bread."],
    ["pumpkin", "خُبْز؟ هَذَا لَنَا!", "Bread? That is ours!", "walk carrot 1; walk tomato 1.7; walk pumpkin 2.5; wait 0.8; sound roar; shake"],
    ["trader", "كَمْ لِصًّا هُنَاك؟", "How many raiders are there?", "turn trader; hop trader"],
    ["carrot", "نَحْنُ كَثِيرُونَ جِدًّا!", "There are very many of us!", "hop carrot; hop tomato"],
    ["hero", "اُدْخُلْ وَأَغْلِقِ الْبَاب! سَأَحْمِي الْخُبْز.", "Go in and close the door! I will protect the bread.", "run trader -5; wait 0.5; strike hero"],
  ]),
  before("oasis-5", "Left, right, left", "pumpkin 0.1, pineapple 1.2, hero -5, slinger -6", "hedge -1.8 0.1, hedge -1 0.08 1, hedge 1 0.08, hedge 1.9 0.1 1, fountain 0 0.02, flowers -1.4 0.8", [
    ["pineapple", "يَمِين، يَسَار، يَمِين. أَيْنَ نَحْنُ؟", "Right, left, right. Where are we?"],
    ["pumpkin", "أَلَا تَعْرِفُ الطَّرِيق؟", "Do you not know the way?", "hop pumpkin; shake"],
    ["pineapple", "لَا، أَنَا لَا أَعْرِف.", "No, I do not know.", "turn pineapple"],
    ["slinger", "هَذِهِ مَتَاهَتُهُمْ، وَهُمْ ضَائِعُون!", "This is their maze, and they are lost!", "walk hero -1.6; walk slinger -0.8"],
    ["hero", "نَحْنُ نَقْرَأُ اللَّافِتَات، فَلَا نَضِيع.", "We read the signs, so we do not get lost.", "wait 0.4; turn pumpkin; hop pumpkin; hop pineapple"],
  ]),
  before("oasis-6", "The hard rind", "boss0 1.2, tomato -0.4, tomato#2 0.1, hero -5", "tent 2.3 0, banner -1.2 0.1, banner 0.4 0.05, fire -1.9 0.2", [
    ["tomato", "يَا زَعِيم! جَاءَ بَطَلٌ قَوِيّ!", "Boss! A strong hero has come!", "hop tomato"],
    ["boss0", "وَاحِدٌ فَقَطْ؟", "Only one?", "strike boss0; wait 0.35; shake; sound slam"],
    ["hero", "أَعِدْ إِلَيْنَا الْمِفْتَاحَ يَا زَعِيم!", "Give us back the key, boss!", "walk hero -1.5; wait 0.8; turn tomato; turn tomato#2; hop tomato#2"],
    ["boss0", "أَنَا الْبِطِّيخُ الْكَبِير! رَأْسِي قَوِيّ!", "I am the big melon! My head is strong!", "run tomato 5; run tomato#2 6; wait 0.4; hop boss0"],
    ["boss0", "الْمِفْتَاحُ مَعِي. تَعَالَ وَخُذْهُ!", "I have the key. Come and take it!", "strike boss0; wait 0.35; shake; sound roar"],
  ]),
  after("oasis-6", "The first key", "hero -0.6, slinger -1.5, tomato 1.7", "puddle 0.7 0.55, key 0.7 0.55, banner 2.2 0.1", [
    ["tomato", "أَصْبَحَ الزَّعِيمُ عَصِيرًا!", "The boss has turned into juice!", "hop tomato"],
    ["slinger", "وَجَدْتُ مِفْتَاحِي!", "I found my key!", "walk slinger 0.1; wait 1.1; hop slinger; sound rare"],
    ["hero", "الْمِفْتَاحُ الْأَوَّل. أَيْنَ الثَّانِي؟", "The first key. Where is the second?"],
    ["tomato", "فِي الصَّحْرَاء. مَعَ السَّلَامَة!", "In the desert. Goodbye!", "wait 1.6; run tomato 7"],
    ["", "وَبَعْدَ النَّخْلِ بَدَأَ الرَّمْل.", "And after the palm trees the sand began."],
  ]),

  // Sea of Dunes
  before("dunes-1", "The road was here", "trader -0.2, camel -1.5, hero -4, lemon 6", "sign 1.3 0.2, rock 2.3 0.2", [
    ["trader", "أَمْسِ كَانَ الطَّرِيقُ هُنَا. أَيْنَ هُوَ الْآن؟", "Yesterday the road was here. Where is it now?", "walk hero -0.9; wait 1; turn trader"],
    ["camel", "بُفّ!", "Pfff!", "strike camel"],
    ["trader", "الْجَمَلُ يَقُول: الطَّرِيقُ هُنَاك.", "The camel says: the road is over there.", "turn trader"],
    ["lemon", "أَنَا أَحْمِلُ كِيسَك!", "I will carry your bag!", "run lemon 0.3; wait 1.7; take lemon sack; sound coin; run lemon 7"],
    ["trader", "لِصّ! هَذَا ذَهَبِي!", "A thief! That is my gold!", "hop trader; run hero 0.4"],
  ]),
  before("dunes-2", "The lost caravan", "trader -5, hero -5.8, orange 0.4, fencer 1.6", "cage 1.6 0.5, cart -1.5 0.2, cart 0.6 0.05, stall 2.6 0.05, crate -0.8 0.15 1", [
    ["trader", "هَذِهِ قَافِلَتِي!", "This is my caravan!", "walk trader -0.7; walk hero -1.6"],
    ["orange", "لَا، هَذِهِ سُوقُنَا. اِدْفَعْ!", "No, this is our market. Pay!", "turn orange"],
    ["fencer", "لَا تَدْفَعْ لَهُ شَيْئًا.", "Do not pay him anything.", "hop fencer"],
    ["hero", "لِمَاذَا أَنْتَ فِي الْقَفَص؟", "Why are you in the cage?"],
    ["fencer", "أَمْسَكُونِي وَأَنَا نَائِم، وَأَخَذُوا مِفْتَاحِي.", "They caught me while I was asleep, and took my key."],
    ["orange", "كَفَى كَلَامًا!", "Enough talk!", "hop orange; sound roar; run orange 5"],
  ]),
  before("dunes-3", "Counting footsteps", "lemon 1.8, orange 0.9, hero -5, fencer -4.2", "fire 1.35 0.65, tent 2.5 0, barrel 0.2 0.15, crate 0.5 0.1", [
    ["lemon", "الْمَلِكُ أَخَذَ كُلَّ الذَّهَب.", "The king took all the gold."],
    ["orange", "وَأَيْنَ ذَهَبُنَا نَحْنُ؟", "And where is our gold?", "hop orange"],
    ["fencer", "أَسْمَعُ ثَلَاثَةَ قَادَة.", "I hear three captains.", "walk fencer -0.9; walk hero -1.7"],
    ["hero", "كَيْفَ تَعْرِفُ ذَلِكَ وَأَنْتَ لَا تَرَى؟", "How do you know that when you cannot see?"],
    ["fencer", "أَعْرِفُ خُطُوَاتِهِمْ، فَأَنَا أَسْمَعُ جَيِّدًا.", "I know their footsteps, because I hear well.", "strike fencer; wait 0.5; turn orange; hop orange; hop lemon"],
  ]),
  before("dunes-4", "Inside the storm", "tortoise -0.8, hero -5, lemon 5, potato 5.8, orange 6.6, lemon#2 7.4", "pillar -2 0.1, pillar 2 0.1 1, wall 1.4 0.05 2", [
    ["tortoise", "الْعَاصِفَةُ قَرِيبَة. قِفْ خَلْفِي.", "The storm is near. Stand behind me.", "walk hero -1.6; sound dodge"],
    ["lemon", "لَا أَحَدَ يَرَانَا فِي الْعَاصِفَة!", "Nobody can see us in the storm!", "walk lemon 0.9; walk potato 1.6"],
    ["potato", "هَاتْشُو!", "Achoo!", "hop potato; shake"],
    ["tortoise", "وَلَكِنِّي سَمِعْتُك!", "But I heard you!", "strike tortoise; wait 0.35; burst lemon; shake; sound slam"],
    ["hero", "هُمْ كَثِيرُون، وَلَكِنَّنَا لَا نَخَافُ مِنْهُمْ!", "They are many, but we are not afraid of them!", "run orange 0.9; run lemon#2 1.3; walk hero -0.2; wait 0.7; strike hero"],
  ]),
  before("dunes-5", "Under the sand", "trader -0.9, hero -1.8, sandgolem 1.2", "sign -0.1 0.15, wall 2.1 0.05, pillar 0.6 0.05 1", [
    ["trader", "لَا أَرَى الطَّرِيق. غَطَّاهُ الرَّمْل.", "I do not see the road. The sand has covered it.", "hop trader"],
    ["", "الْأَرْضُ تَتَحَرَّك!", "The ground is moving!", "shake; wait 0.7; show sandgolem; shake; sound slam"],
    ["sandgolem", "كُنْتُ نَائِمًا! مَنْ أَيْقَظَنِي؟", "I was asleep! Who woke me up?"],
    ["trader", "آسِف! لَمْ نَرَكَ تَحْتَ الرَّمْل.", "Sorry! We did not see you under the sand."],
    ["sandgolem", "هَذَا مَكَانِي! اِذْهَبُوا مِنْ هُنَا!", "This is my place! Go away from here!", "strike sandgolem; wait 0.3; shake; run trader -5; run hero -0.6"],
  ]),
  before("dunes-6", "Everything is mine", "boss1 1.1, lemon 2.4, hero -5, trader -6", "tower 2.4 0, stall -1.7 0.05, banner 0.2 0.05 1", [
    ["lemon", "أَحْضَرْتُ لَكَ ذَهَبَ التَّاجِرِ يَا مَلِكِي!", "I brought you the trader's gold, my King!", "take lemon sack; walk lemon 1.7; hop lemon"],
    ["trader", "هَذَا كِيسِي!", "That is my bag!", "walk trader -1.6; walk hero -0.7"],
    ["boss1", "لَا، هَذَا الْكِيسُ لِي الْآن!", "No, this bag is mine now!", "drop lemon; hop boss1"],
    ["hero", "وَهَذَا الْبُرْج؟ هَلْ هُوَ لَك؟", "And this tower? Is it yours?"],
    ["boss1", "كُلُّ شَيْءٍ هُنَا لِي.", "Everything here is mine.", "hop boss1"],
    ["hero", "وَالْمِفْتَاح؟", "And the key?"],
    ["boss1", "لِي أَيْضًا! وَعِنْدِي سَيْفَانِ لِأَحْمِيَهُ!", "Mine, too! And I have two swords to protect it!", "strike boss1; wait 0.4; flash; sound roar"],
  ]),
  after("dunes-6", "One coin too many", "hero -0.5, fencer -1.4, trader 0.6, lemon 5", "key -1 0.72, puddle 1.9 0.4, banner 2.3 0.1 1", [
    ["fencer", "مِفْتَاحِي! أَعْرِفُ صَوْتَهُ.", "My key! I know its sound.", "hop fencer; sound rare"],
    ["lemon", "آسِف. هَذَا ذَهَبُك.", "Sorry. This is your gold.", "take lemon sack; walk lemon 1.6; wait 2; drop lemon; sound coin"],
    ["trader", "شُكْرًا! وَلَكِنْ هَذَا كَثِير!", "Thank you! But this is too much!", "turn trader; hop trader"],
    ["lemon", "خُذْهُ كُلَّهُ. لَنْ أَسْرِقَ بَعْدَ الْيَوْم.", "Take it all. I will not steal any more.", "wait 1.8; walk lemon 6"],
    ["fencer", "الْمِفْتَاحُ الثَّالِثُ فِي الْوَادِي.", "The third key is in the canyon."],
  ]),

  // Red Canyon
  before("canyon-1", "The alarm", "radish 1.4, hero -5, fencer -6", "rock 2.4 0.2 1, rock -2.1 0.3, log 0.6 0.15, pillar 1.9 0.05", [
    ["radish", "لَا أَحَدَ هُنَا. كُلُّ شَيْءٍ هَادِئ.", "Nobody is here. Everything is quiet.", "turn radish"],
    ["hero", "عَفْوًا، أَيْنَ الزَّعِيم؟", "Excuse me, where is the boss?", "walk hero -0.5; walk fencer -1.4"],
    ["radish", "عَلَى الْيَمِين. مَنْ أَنْتَ؟", "On the right. Who are you?", "turn radish; wait 1.2; hop radish"],
    ["radish", "النَّجْدَة! النَّجْدَة!", "Help! Help!", "run radish 7; sound roar; hop hero"],
    ["fencer", "هَرَب! وَلَكِنَّنَا نَعْرِفُ الطَّرِيقَ الْآن.", "He ran away! But now we know the way."],
  ]),
  before("canyon-2", "Not a stonecutter", "falconer 1.2, beet -0.2, hero -5", "cage 1.2 0.5, rock 2.2 0.15, rock -1.9 0.2 1, crate -1.2 0.12 1, cart 0.2 0.02", [
    ["beet", "اِحْفِرْ! نُرِيدُ سُورًا كَبِيرًا.", "Dig! We want a big wall.", "strike beet"],
    ["falconer", "أَنَا لَا أَحْفِر. أَنَا صَقَّار.", "I do not dig. I am a falconer."],
    ["beet", "إِذَنْ سَيَحْفِرُ الصَّقْرُ مَعَك!", "Then the falcon will dig with you!", "hop beet"],
    ["hero", "اِفْتَحِ الْقَفَصَ الْآن!", "Open the cage now!", "walk hero -1.4; wait 0.8; turn beet; hop beet"],
    ["beet", "لَنْ أَفْتَحَهُ! الْمِفْتَاحُ مَعَنَا!", "I will not open it! The key is with us!", "run beet 5"],
    ["falconer", "أَخَذُوا الْمِفْتَاحَ الثَّالِث. أَخْرِجْنِي مِنَ الْقَفَص!", "They took the third key. Get me out of the cage!", "hop falconer"],
  ]),
  before("canyon-3", "The echo", "onion 1.4, hero -1.6, falconer -0.8", "rock 2.4 0.1 1, rock -2.4 0.1, pillar 0.4 0.05 2", [
    ["onion", "مَنْ هُنَاك؟", "Who is there?", "hop onion"],
    ["", "هُنَاك، هُنَاك، هُنَاك.", "There, there, there."],
    ["onion", "لَا تُكَرِّرْ كَلَامِي!", "Do not repeat what I say!", "hop onion; shake"],
    ["falconer", "هَذَا صَدَى صَوْتِك.", "That is the echo of your voice."],
    ["hero", "هَذَا أَحَدُ الْقَادَةِ الثَّلَاثَة. هَيَّا بِنَا!", "This is one of the three captains. Let's go!", "walk hero 0.1; wait 0.7; strike hero; wait 0.3; hit onion"],
  ]),
  before("canyon-4", "Mind your head", "sweetpotato 1.7, golem -4.5, hero -1, falconer -1.9", "rock#a -0.4 0.35, rock#b 0.5 0.6 1, rock 2.5 0.1", [
    ["sweetpotato", "اِدْفَعِ الصَّخْرَة! وَاحِد، اِثْنَان!", "Push the rock! One, two!", "strike sweetpotato; wait 0.5; fall rock#a; wait 0.3; fall rock#b"],
    ["falconer", "اِنْتَبِهْ! صُخُور!", "Watch out! Rocks!", "run hero -1.4; hop falconer"],
    ["golem", "لَا تَخَافُوا. أَنَا أَقْوَى مِنَ الصُّخُور.", "Do not be afraid. I am stronger than the rocks.", "walk golem -0.5"],
    ["sweetpotato", "مَنْ هَذَا الْكَبِير؟", "Who is this big one?", "hop sweetpotato; shake"],
    ["hero", "هَذَا صَدِيقُنَا.", "This is our friend.", "strike hero"],
  ]),
  before("canyon-5", "Do not look down", "trader -0.9, camel -1.8, hero 0.1, radish 5", "bridge 1.6 0.5 1, rock -2.4 0.1, reeds 0.9 0.9", [
    ["trader", "الْجِسْرُ عَالٍ. لَا تَنْظُرْ إِلَى الْأَسْفَل.", "The bridge is high. Do not look down.", "hop trader"],
    ["camel", "بُفّ!", "Pfff!", "strike camel"],
    ["", "شَيْءٌ يَحْفِرُ تَحْتَ الْأَرْض.", "Something is digging under the ground.", "shake; sound slam"],
    ["radish", "هَذَا زَعِيمُنَا!", "That is our boss!", "run radish 2.2; wait 1; hop radish"],
    ["hero", "إِذَنْ نَعْبُرُ الْجِسْرَ بِسُرْعَة.", "Then we cross the bridge quickly.", "walk hero 0.7; wait 0.5; run radish 7"],
  ], "river"),
  before("canyon-6", "Planted here first", "hero -1.3, falconer -2, boss2 1", "tower 2.4 0, tower -2.5 0 1, crop -0.4 0.1, crop 0.2 0.08", [
    ["falconer", "الْبَابُ مَفْتُوح. أَيْنَ الْجَزَرَة؟", "The gate is open. Where is the carrot?"],
    ["boss2", "أَنَا هُنَا، تَحْتَ الْأَرْض!", "I am here, under the ground!", "shake; wait 0.5; show boss2; shake; sound slam; hop hero; hop falconer"],
    ["boss2", "هَذِهِ أَرْضِي أَنَا!", "This is my land!", "hop boss2"],
    ["falconer", "كُنْتَ جَزَرَةً طَيِّبَة. مَاذَا حَدَث؟", "You were a good carrot. What happened?"],
    ["boss2", "كُنْتُ عَطْشَان، وَلَمْ يُعْطِنِي أَحَدٌ مَاء.", "I was thirsty, and nobody gave me water.", "turn boss2; wait 0.6; turn boss2"],
    ["falconer", "اِنْتَبِهْ يَا بَطَل! هُنَا حُفْرَةٌ كَبِيرَة.", "Watch out, hero! There is a big pit here.", "hop falconer"],
    ["boss2", "أَنَا غَاضِب! لَنْ تَأْخُذُوا الْمِفْتَاح!", "I am angry! You will not get the key!", "strike boss2; wait 0.35; shake; sound roar"],
  ]),
  after("canyon-6", "The smallest plant", "hero -0.6, falconer 0.4, golem -1.7", "key 1.1 0.55, puddle 1.5 0.4, crop 2.2 0.1", [
    ["falconer", "الْمِفْتَاحُ الثَّالِث!", "The third key!", "walk falconer 0.8; wait 0.9; hop falconer; sound rare"],
    ["hero", "لِمَاذَا كَانَ عَطْشَان؟", "Why was he thirsty?"],
    ["falconer", "لِأَنَّ الْبَاذِنْجَانَ أَغْلَقَ النَّهْر.", "Because the eggplant closed the river."],
    ["golem", "وَلَكِنَّ الْبَاذِنْجَانَ كَانَ صَغِيرًا!", "But the eggplant was small!", "hop golem"],
    ["falconer", "نَعَمْ. وَلَكِنَّهُ الْآنَ كَبِيرٌ وَغَاضِب.", "Yes. But now he is big and angry."],
  ]),

  // Storm Plains
  before("storm-1", "Rain at last", "corn 1.3, pepper 2.2, hero -5, trader -6", "crop -1.8 0.1, crop -1.3 0.12, crop 0.4 0.08 1, crop 0.8 0.1 1, hut 2.6 0", [
    ["corn", "مَطَر! أَنَا أُحِبُّ الْمَطَر!", "Rain! I love the rain!", "hop corn"],
    ["pepper", "أَنَا لَا أُحِبُّهُ. مَلَابِسِي مَبْلُولَة.", "I do not like it. My clothes are wet."],
    ["trader", "عِنْدَكُمْ مَاءٌ كَثِير، وَلَيْسَ عِنْدَنَا مَاء!", "You have a lot of water, and we have none!", "walk trader -1.5; walk hero -0.6"],
    ["hero", "مَنْ أَغْلَقَ النَّهْر؟", "Who closed the river?", "wait 0.4; turn corn; hop corn"],
    ["corn", "لَسْتُ أَنَا! هُجُوم!", "Not me! Attack!", "strike corn"],
  ]),
  before("storm-2", "The General's lake", "crossbow 1.2, chili -0.2, hero -5, falconer -5.8", "cage 1.2 0.6, hut -1.9 0 1, hut 2.5 0, reeds 0.3 0.9, barrel 0.6 0.2", [
    ["chili", "الْقَرْيَةُ صَارَتْ بُحَيْرَة!", "The village has become a lake!"],
    ["crossbow", "أَنَا أَنْتَظِرُ أَصْدِقَائِي هُنَا.", "I am waiting for my friends here.", "hop crossbow"],
    ["chili", "تَنْتَظِرُ وَأَنْتَ فِي الْقَفَص؟", "You wait while you are in the cage?", "turn chili; hop chili"],
    ["crossbow", "نَعَمْ، وَهَا هُمْ قَدْ وَصَلُوا.", "Yes, and here they have arrived.", "walk hero -1.2; walk falconer -2"],
    ["falconer", "هَذَا هُوَ الْحَارِسُ الرَّابِع. سَاعِدُوهُ!", "This is the fourth keeper. Help him!"],
  ], "flood"),
  before("storm-3", "Stripes", "chili 0.4, chili#2 1.2, hero -5, tiger 5", "tree -1.8 0.1, tree 2.3 0.08 1, tree 1.7 0.02, banner -0.8 0.1", [
    ["chili", "لَا أَحَدَ يَصْعَدُ هَذَا التَّلّ.", "Nobody climbs this hill."],
    ["chili#2", "أَرَى شَيْئًا أَبْيَضَ وَأَسْوَد. مَا هُوَ؟", "I see something white and black. What is it?", "turn chili#2"],
    ["chili", "هَلْ هَذَا لُغْز؟", "Is this a riddle?", "walk tiger 2.2"],
    ["chili#2", "لَا! هَذَا نَمِر!", "No! It is a tiger!", "strike tiger; wait 0.3; sound roar; hop chili; wait 0.4; run chili -6; run chili#2 -7"],
    ["hero", "شُكْرًا يَا نَمِر.", "Thank you, tiger.", "walk hero -0.6; wait 1; hop tiger"],
  ]),
  before("storm-4", "It is quiet here", "crossbow -0.6, hero -1.5, bluegolem 5", "pillar 2 0.1, pillar -2.2 0.1 1, wall 0.8 0.05 2", [
    ["crossbow", "الْمَكَانُ هَادِئٌ قَبْلَ الْعَاصِفَة.", "The place is quiet before the storm."],
    ["", "فَجْأَةً، ضَرَبَ الْبَرْق!", "Suddenly, lightning struck!", "flash; shake; sound slam; wait 0.6; flash"],
    ["bluegolem", "مَنْ يَعْبُرُ أَرْضَ الْعَاصِفَة؟", "Who crosses the land of the storm?", "walk bluegolem 1.5; wait 1.6; strike bluegolem; wait 0.3; shake"],
    ["crossbow", "صَوْتُهُ عَالٍ جِدًّا! اِحْذَرْ بَرْقَه!", "Its sound is very loud! Watch out for its lightning!", "strike crossbow; wait 0.35; hit bluegolem"],
    ["hero", "اِسْتَعِدّ! اللُّصُوصُ قَادِمُونَ أَيْضًا!", "Get ready! The raiders are coming, too!", "walk hero 0.2; wait 0.6; strike hero"],
  ]),
  before("storm-5", "In the shade of the wall", "falconer -0.3, hero -1.3, crossbow -2, broccoli 5", "tower 2.2 0 1, tower -2.4 0 1, wall 1 0.05 2, log 0.5 0.7", [
    ["falconer", "اُنْظُرْ! هَذِهِ هِيَ الْقَلْعَة.", "Look! This is the citadel."],
    ["hero", "هَلْ يَعِيشُ الْبَاذِنْجَانُ هُنَا؟", "Does the eggplant live here?"],
    ["falconer", "نَعَمْ. كَانَ نَبْتَةً صَغِيرَةً فِي الظِّلّ.", "Yes. He was once a small plant in the shade."],
    ["crossbow", "نَسِينَاهُ، وَلَمْ نُعْطِهِ الْمَاء.", "We forgot him and did not give him water."],
    ["broccoli", "هَذَا بُرْجِي! اُخْرُجْ!", "This is my tower! Get out!", "run broccoli 1.3; wait 1; strike broccoli; shake"],
  ]),
  before("storm-6", "Stand up straight", "boss3 1.3, corn -0.2, pepper 0.4, hero -5, camel -6.4", "tent 2.5 0, banner -1.6 0.08, banner 0.9 0.05, crate -1.1 0.15 1", [
    ["boss3", "قِفْ مُسْتَقِيمًا يَا ذُرَة!", "Stand up straight, corn!", "strike boss3; wait 0.3; hop corn"],
    ["corn", "أَنَا خَائِفٌ يَا زَعِيم.", "I am afraid, boss.", "hop corn; sound jar"],
    ["hero", "أَيْنَ الْمِفْتَاحُ الرَّابِع؟", "Where is the fourth key?", "walk hero -1.4; wait 0.8; turn corn; turn pepper"],
    ["boss3", "الْمِفْتَاحُ مَعِي! وَأَنَا حَارٌّ جِدًّا!", "I have the key! And I am very hot!", "run corn 6; run pepper 7; hop boss3"],
    ["hero", "يَا جَمَل! تَعَالَ! صُبَّ الْمَاء!", "Camel! Come! Pour the water!", "walk camel -0.4; wait 1.1; hop camel"],
    ["boss3", "لَا أُحِبُّ الْمَاء! خُذُوا نَارِي!", "I do not like water! Take my fire!", "strike boss3; wait 0.3; shake; sound roar"],
  ]),
  after("storm-6", "The river runs", "hero -0.8, crossbow 0.3, falconer -1.7, corn 2", "key 0.9 0.55, puddle 1.4 0.4, bridge 2.7 0.5 1", [
    ["corn", "أَصْبَحَ الزَّعِيمُ صَلْصَة!", "The boss has turned into sauce!", "hop corn"],
    ["crossbow", "هَذَا مِفْتَاحِي! عَادَ إِلَيَّ أَخِيرًا.", "This is my key! It came back to me at last.", "walk crossbow 0.6; wait 0.6; hop crossbow; sound rare"],
    ["hero", "وَالْآنَ نَفْتَحُ بَوَّابَةَ النَّهْر.", "And now we open the river gate.", "strike hero; wait 0.4; shake; sound slam"],
    ["falconer", "اِسْمَعُوا! الْمَاءُ يَجْرِي!", "Listen! The water is running!"],
    ["", "بَقِيَ مِفْتَاحٌ وَاحِد.", "One key is left."],
  ], "river"),

  // Night Citadel
  before("citadel-1", "Very, very quiet", "trader -0.7, camel -1.7, hero 0.2, artichoke 5", "tree 2.4 0.08, tree -2.5 0.1, lamp 1.5 0.12, pillar 0.9 0.05 1", [
    ["trader", "اُسْكُتُوا! الْحُرَّاسُ قَرِيبُون.", "Be quiet! The guards are near."],
    ["camel", "بُفّ!", "Pfff!", "strike camel; shake; sound roar"],
    ["artichoke", "مَنْ هُنَاك؟", "Who is there?", "run artichoke 1.7; wait 0.9; strike artichoke"],
    ["trader", "لَسْتُ أَنَا! هَذَا صَوْتُ الْجَمَل!", "Not me! That was the camel!", "hop trader"],
    ["hero", "قِفُوا خَلْفِي.", "Stand behind me.", "walk hero 0.7; wait 0.5; strike hero"],
  ]),
  before("citadel-2", "The lion's cell", "lion 1.2, coconut -0.1, hero -5, crossbow -6", "cage 1.2 0.5, lamp -1.7 0.12, lamp 2.2 0.12, wall -0.9 0.03 , wall 0.2 0.03", [
    ["coconut", "لَا أَحَدَ يَخْرُجُ مِنَ السِّجْن.", "Nobody leaves the prison."],
    ["coconut", "وَأَنْتَ قِطٌّ كَبِيرٌ فَقَطْ.", "And you are only a big cat.", "turn coconut; strike coconut"],
    ["lion", "لَا، أَنَا أَسَد!", "No, I am a lion!", "strike lion; wait 0.25; open cage; sound roar; shake; hop coconut"],
    ["coconut", "آسِف! مَعَ السَّلَامَة!", "Sorry! Goodbye!", "run coconut 7"],
    ["hero", "أُحِبُّ هَذَا الْأَسَد. لِنَفْتَحْ بَاقِيَ الْأَقْفَاص!", "I like this lion. Let us open the other cages!", "walk hero -0.4; walk crossbow -1.5"],
  ]),
  before("citadel-3", "Next to the throne", "pumpkinknight 0.2, artichoke 1.1, durian 2, hero -5", "fountain -0.9 0.02, hedge -2.1 0.08, hedge 2.6 0.08, banner 1.6 0.04 2", [
    ["pumpkinknight", "أَنَا أَجْلِسُ بِجَانِبِ الزَّعِيم!", "I sit next to the boss!"],
    ["artichoke", "لَا، أَنَا! أَنَا أَجْمَل.", "No, me! I am more beautiful.", "turn artichoke; hop artichoke"],
    ["durian", "وَأَنَا؟ أَيْنَ أَجْلِس؟", "And me? Where do I sit?", "hop durian"],
    ["artichoke", "اِجْلِسْ بَعِيدًا! رَائِحَتُكَ قَوِيَّة.", "Sit far away! Your smell is strong.", "turn artichoke"],
    ["hero", "الْقَادَةُ الثَّلَاثَةُ هُنَا. هَيَّا بِنَا!", "The three captains are here. Let's go!", "walk hero -1.2; wait 1; turn pumpkinknight; hop pumpkinknight; strike durian"],
  ]),
  before("citadel-4", "Right on time", "hero -0.6, trader -1.5, darkgolem 1.8, elephant -6", "tower 2.6 0, wall 1.6 0.04, wall 0.7 0.04, lamp -2.2 0.12", [
    ["darkgolem", "بَابُ السُّورِ مُغْلَق.", "The gate in the wall is closed.", "strike darkgolem; wait 0.3; shake; sound slam"],
    ["trader", "صَدِيقُنَا سَيُسَاعِدُنَا. اِسْمَعِ الْأَرْضَ الْآن!", "Our friend will help us. Listen to the ground now!"],
    ["", "دَبّ! دَبّ! الْأَرْضُ تَهْتَزّ!", "Thump! Thump! The ground is shaking!", "walk elephant -2.4; sound slam; shake; wait 0.7; sound slam; shake"],
    ["trader", "جَاءَ الْفِيل! هُوَ لَا يَتَأَخَّرُ أَبَدًا.", "The elephant is here! He is never late.", "turn trader; hop trader"],
    ["darkgolem", "كُلُّ الْحُرَّاسِ إِلَى السُّور!", "All guards to the wall!", "hop darkgolem; shake; sound roar"],
    ["hero", "كُلُّهُمْ عِنْدَ السُّور. الْآنَ نَدْخُل!", "They are all at the wall. Now we go in!", "strike hero"],
  ]),
  before("citadel-5", "The smell of jasmine", "falconer -0.4, cook -5.5, hero -1.3, coconut 5", "fountain 1.8 0.02, pillar 0.7 0.05, pillar -2.2 0.05 2, flowers 0.6 0.85 2, flowers -0.2 0.9 2", [
    ["falconer", "أَشُمُّ رَائِحَةَ الْيَاسَمِين.", "I smell jasmine."],
    ["cook", "هَذِهِ رَائِحَةُ حَدِيقَتِنَا.", "This is the smell of our garden.", "walk cook -2.1"],
    ["hero", "هَلْ أَنْتَ الْحَارِسُ الْخَامِس؟", "Are you the fifth keeper?", "turn hero; hop hero"],
    ["cook", "نَعَمْ. أَخَذَ الْبَاذِنْجَانُ مِفْتَاحِي وَأَنَا أَطْبُخ.", "Yes. The eggplant took my key while I was cooking."],
    ["coconut", "قِفْ! مَاذَا تَفْعَلُونَ هُنَا؟", "Stop! What are you doing here?", "run coconut 1.3; wait 0.9; hop coconut"],
  ]),
  before("citadel-6", "What grows here stays here", "boss4 1.1, hero -5, trader -6", "tower -2.5 0, tower 2.6 0, banner -0.6 0.04 2, banner 0.5 0.04 2, lamp -1.4 0.12, lamp 2 0.12", [
    ["boss4", "كُلَّ سَنَةٍ تَأْخُذُونَ الْفَاكِهَة.", "Every year you take the fruit.", "walk hero -0.8; walk trader -1.7"],
    ["boss4", "وَلَكِنْ مَنْ أَعْطَانِي الْمَاء؟", "But who gave me water?"],
    ["trader", "لَا أَحَد. هَذَا خَطَؤُنَا.", "Nobody. This is our mistake."],
    ["trader", "اِفْتَحِ الْحَدِيقَة، وَسَنُعْطِيكَ الْمَاء!", "Open the garden, and we will give you water!", "hop trader"],
    ["boss4", "لَا! الْحَدِيقَةُ لِي وَحْدِي!", "No! The garden is mine alone!", "strike boss4; wait 0.35; shake; sound slam"],
    ["hero", "الْحَدِيقَةُ لِلْجَمِيع.", "The garden is for everyone.", "walk hero -0.4; wait 0.5; strike hero"],
    ["boss4", "إِذَنْ تَعَالَ وَخُذِ الْمِفْتَاح!", "Then come and take the key!", "hop boss4; flash; sound roar"],
  ]),
  after("citadel-6", "The Great Garden", "hero -0.5, cook -1.4, trader 1, tomato 6, slinger -6, falconer -7, sprout 0.5", "garden 0 0, fountain 1.9 0.05, tree -2.2 0.1 1, tree 2.7 0.08 1, flowers -1 0.85, flowers 0.6 0.9 1, flowers 1.5 0.85 2", [
    ["cook", "خَمْسَةُ مَفَاتِيح!", "Five keys!", "walk slinger -2.1; walk falconer 1.9; wait 1; open garden; sound win"],
    ["", "اِنْفَتَحَ الْبَابُ الْكَبِير.", "The big gate opened."],
    ["tomato", "هَلْ سَتَأْكُلُونَنَا؟", "Will you eat us?", "walk tomato 2.4; wait 1.6; hop tomato"],
    ["hero", "لَا. مَعَنَا مَاءٌ لَكُمْ.", "No. We have water for you.", "hop hero; sound potion"],
    ["cook", "هَذِهِ دُمُوعُ الْفَرَح.", "These are tears of joy.", "hop cook"],
    ["", "وَفِي الظِّلِّ نَبْتَةٌ صَغِيرَة.", "And in the shade is a small plant.", "walk hero 0.1; walk cook -1; show sprout"],
    ["sprout", "هَلْ لِي مَاءٌ أَيْضًا؟", "Is there water for me, too?", "hop sprout"],
    ["trader", "نَعَمْ! الْيَوْمَ تَشْرَبُ أَنْتَ أَوَّلًا.", "Yes! Today you drink first.", "turn trader; hop trader; hop hero; hop cook; sound win"],
  ], "garden"),
];
// those who come up from below, or are seen only at the end, stand ready but hidden
export const HIDDEN: Record<string, string[]> = { "dunes-5": ["sandgolem"], "canyon-6": ["boss2"], "citadel-6-end": ["sprout"] };
export const sceneById = (id: string) => SCENES.find(s => s.id === id);
