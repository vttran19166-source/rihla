/**
 * Words that come back in many scenes of the story and are not in words.json. The story teaches them; after that the gate, the school and the finds ask them, too.
 * [Arabic with vowel marks, English, picture, other forms in which the story says it]. Never change the Arabic of a word: saves count by it.
 */
export const STORY_LIST: readonly (readonly [ar: string, en: string, pic: string, ...forms: string[]])[] = [
  ["حَدِيقَة", "garden", "🏡", "حَدِيقَتِنَا"], ["مَفَاتِيح", "keys", "🗝️"], ["لُصُوص", "raiders", "👣"], ["زَعِيم", "boss", "📣", "زَعِيمُنَا"],
  ["كَبِير", "big", "🐘", "كَبِيرَة"], ["صَغِير", "small", "🐜", "صَغِيرَة"], ["كَثِير", "much, many", "🎈🎈🎈", "كَثِيرُون"], ["قَوِيّ", "strong", "🏋️", "قَوِيَّة"], ["جَيِّد", "good", "👍"],
  ["أَنَا", "I", "👤"], ["أَنْتَ", "you", "🫵"], ["نَحْنُ", "we", "👥"], ["مَنْ", "who?", "👤❓"], ["أَيْنَ", "where?", "📍❓"], ["لِمَاذَا", "why?", "❔"], ["كَمْ", "how many?", "🔢❓"],
  ["هُنَا", "here", "📍"], ["هُنَاكَ", "there", "👉"], ["الْآن", "now", "⏱️"], ["الْيَوْم", "today", "📆"], ["قَرِيب", "near", "🤏", "قَرِيبَة", "قَرِيبُون"],
  ["قِفْ", "stop! stand!", "🛑", "قِفُوا"], ["اِسْمَعْ", "listen!", "📻", "اِسْمَعُوا"], ["تَعَالَ", "come!", "🫴"], ["صُبَّ", "pour!", "🫗"], ["جَمَل", "camel", "🐪", "الْجَمَل"], ["شُكْرًا", "thank you", "💐"], ["آسِف", "sorry", "🩹"],
  ["أُرِيدُ", "I want", "🛒"], ["أُحِبُّ", "I like, I love", "💛", "أُحِبُّهُ"], ["أَعْرِف", "I know", "🧠"], ["أَسْمَع", "I hear", "🎧"],
  ["صَدِيق", "friend", "🤝", "صَدِيقِي", "صَدِيقُنَا", "أَصْدِقَائِي"], ["قَفَص", "cage", "🪤", "أَقْفَاص"], ["كِيس", "bag, sack", "🛍️", "كِيسَك", "كِيسِي"], ["صَوْت", "voice, sound", "🔊", "صَوْتَهُ", "صَوْتِك"], ["شَيْء", "thing", "🧸"],
  ["حُفْرَة", "pit", "🕳️", "حُفْرَةٌ"], ["سُور", "wall", "🧱🧱"], ["صُخُور", "rocks", "🪨🪨"], ["ظِلّ", "shade", "⛱️"], ["رَائِحَة", "smell", "🌸💨", "رَائِحَتُكَ"], ["حَارِس", "keeper, guard", "🔦"], ["حُرَّاس", "guards", "🔦🔦"], ["قَادَة", "captains", "🎖️🎖️"],
  ["مُغْلَق", "closed", "⛔"], ["مَفْتُوح", "open", "🔓"], ["هَادِئ", "quiet", "🔇"], ["عَطْشَان", "thirsty", "🚰❗"],
  ["أَوَّل", "first", "🥇"], ["ثَالِث", "third", "🥉"], ["رَابِع", "fourth", "🏁"], ["كُلّ", "all, every", "🌐"], ["فَقَطْ", "only", "1️⃣❗"], ["أَيْضًا", "too, also", "➕"], ["جِدًّا", "very", "‼️"],
];
/** Other forms of words from words.json that the story says. */
export const OTHER_FORMS: Record<string, readonly string[]> = { "مِفْتَاح": ["مِفْتَاحِي"], "ذَهَب": ["ذَهَبِي", "ذَهَبُك", "ذَهَبُنَا"], "سُوق": ["سُوقُنَا"], "أَرْض": ["أَرْضِي"], "بُرْج": ["بُرْجِي"], "رَأْس": ["رَأْسِي"], "بَرْق": ["بَرْقَه"] };
