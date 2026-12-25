/**
 * The order in which words are taught, four for a map: all words of words.json and of storywords.ts, by their Arabic.
 * What is useful soon and often comes first (small words, then things by how often Arabic texts use them; the Arabic list of the wordfreq project helped).
 * No two of the same kind (two colours, two numbers, two opposites) and no two that look much alike are taught together, because they are mixed up.
 * Players who have already met a word simply skip it, so the order may change. The Arabic of a word may not: saves count by it.
 */
export const ORDER: readonly string[] = [
  "مَاء", "نَعَم", "بَيْت", "أَنَا", // water, yes, house, I
  "بَاب", "لَا", "كَبِير", "خُبْز", // door, no, big, bread
  "أَنْتَ", "شُكْرًا", "أَيْنَ", "كِتَاب", // you, thank you, where?, book
  "جَيِّد", "طَرِيق", "هُنَا", "أُرِيدُ", // good, road, here, I want
  "وَاحِد", "صَدِيق", "صَغِير", "الشَّمْس", // one, friend, small, sun
  "مَنْ", "مَدِينَة", "مِفْتَاح", "الْآن", // who?, city, key, now
  "اِثْنَان", "يَد", "جَدِيد", "هُنَاكَ", // two, hand, new, there
  "شَجَرَة", "أُحِبُّ", "بَارِد", "سَيَّارَة", // tree, I like, I love, cold, car
  "ثَلَاثَة", "الْيَوْم", "جَبَل", "قَرِيب", "حَجَر", // three, today, mountain, near, stone
  "حَارّ", "لِمَاذَا", "بَحْر", "لَيْل", "خَيْمَة", // hot, why?, sea, night, tent
  "أَحْمَر", "مَدْرَسَة", "كَثِير", "نَار", // red, school, much, many, fire
  "نَحْنُ", "يَمِين", "قَمَر", "قَوِيّ", // we, right, moon, strong
  "سُوق", "أَرْبَعَة", "أَعْرِف", "مَفْتُوح", // market, four, I know, open
  "حَدِيقَة", "أَبْيَض", "آسِف", "يَسَار", "حُفْرَة", // garden, white, sorry, left, pit
  "شَارِع", "شَاي", "كَمْ", "قَلْب", // street, tea, how many?, heart
  "الصُّنْدُوق", "قِفْ", "قَهْوَة", "مُغْلَق", // box, stop! stand!, coffee, closed
  "نَهْر", "تَعَالَ", "أَوَّل", "مَال", // river, come!, first, money
  "فَوْق", "اِسْمَعْ", "أَسْوَد", "سَرِير", // above, listen!, black, bed
  "خَمْسَة", "صَوْت", "تَحْت", "سُؤَال", "جَمَل", // five, voice, sound, below, question, camel
  "كُلّ", "اللَّبَن", "مَطَر", "سَرِيع", "صُبَّ", // all, every, milk, rain, fast, pour!
  "أَصْفَر", "سَاعَة", "شَيْء", "هَاتِف", // yellow, clock, thing, phone
  "اللَّحْم", "سِتَّة", "أَرْض", "جِدًّا", // meat, six, earth, very
  "صُورَة", "كُرْسِيّ", "أَخْضَر", "أَيْضًا", // picture, chair, green, too, also
  "سَبْعَة", "ذَهَب", "تُفَّاحَة", // seven, gold, apple
  "زَعِيم", "أَزْرَق", "عَطْشَان", "نَافِذَة", // boss, blue, thirsty, window
  "أَسْمَع", "فَاكِهَة", "ثَمَانِيَة", "كِيس", // I hear, fruit, eight, bag, sack
  "مَفَاتِيح", "النَّجْم", "هَادِئ", "تِسْعَة", // keys, star, quiet, nine
  "مِلْح", "سَفِينَة", "قَلَم", "عَشَرَة", // salt, ship, pen, ten
  "قَدَم", "هَدِيَّة", "لُصُوص", "صَحْرَاء", // foot, gift, raiders, desert
  "أَرُزّ", "وَرَقَة", "خَرِيطَة", "فَقَطْ", // rice, leaf, map, only
  "فَم", "جِسْر", "مَسْجِد", "قِطَّة", // mouth, bridge, mosque, cat
  "رِسَالَة", "كُرَة", "الطَّائِرَة", "جَزِيرَة", // message, ball, airplane, island
  "مَطَار", "خَطَأ", "تَمْر", "جَرِيدَة", // airport, mistake, dates, newspaper
  "مُسْتَشْفَى", "سَيْف", "ثَالِث", "زَيْت", // hospital, sword, third, oil
  "فُنْدُق", "حَارِس", "رَائِحَة", "مِئَة", // hotel, keeper, guard, smell, hundred
  "بُرْج", "طَبَق", "لِسَان", "زَهْرَة", // tower, plate, tongue, flower
  "مَطْعَم", "كُوب", "دَوَاء", "تَاج", // restaurant, cup, medicine, crown
  "مَصْنَع", "كَامِيرَا", "صَارُوخ", "سُكَّر", // factory, camera, rocket, sugar
  "مِينَاء", "حُرَّاس", "قِطَار", "حَقِيبَة", // harbor, guards, train, backpack
  "قَلْعَة", "عَصِير", "رِجْل", "حَافِلَة", // castle, juice, leg, bus
  "رَقْم", "سَلَّة", "سُور", "قَارِب", // number, basket, wall, boat
  "بَيْض", "سَهْم", "حَاسُوب", "دَرَّاجَة", // eggs, arrow, computer, bicycle
  "عَظْم", "قَوْس", "قَمِيص", "شَاحِنَة", // bone, bow, shirt, truck
  "أَسْنَان", "حَبْل", "فُسْتَان", "رَابِع", // teeth, rope, dress, fourth
  "وِعَاء", "عَسَل", "خَاتَم", "وَرْدَة", // bowl, honey, ring, rose
  "كَأْس", "ذِرَاع", "مِرْآة", "خَشَب", // trophy, arm, mirror, wood
  "حِذَاء", "سِلْسِلَة", "اللَّيْمُون", "قُفْل", // shoe, chain, lemons, lock
  "بَيْضَة", "بُنِّيّ", "مِظَلَّة", "دَفْتَر", // egg, brown, umbrella, notebook
  "مِصْبَاح", "صَخْرَة", "ظِلّ", // lamp, rock, shade
  "ثَلْج", "قُبَّعَة", "شَمْعَة", "بُرْكَان", // ice / snow, hat, candle, volcano
  "مُثَلَّث", "تِلْفَاز", "لُغْز", "دَرَج", // triangle, television, puzzle, stairs
  "أَنْف", "مِلْعَقَة", "رِيح", "طَائِرَةٌ وَرَقِيَّة", // nose, spoon, wind, kite
  "قَفَص", "نَخْلَة", "خَيْط", "مِحْفَظَة", // cage, palm tree, thread, wallet
  "جَرَس", "فُطْر", "زُبْدَة", "نَبْتَة", // bell, mushroom, butter, plant
  "عِنَب", "شَوْكَة", "جُبْن", "مِطْرَقَة", // grapes, fork, cheese, hammer
  "زَيْتُون", "جَوْهَرَة", "نَظَّارَة", "سِكِّين", // olives, jewel, glasses, knife
  "جَوْزُ هِنْد", "قَوْسُ قُزَح", "صُخُور", "جَرَّار", // coconut, rainbow, rocks, tractor
  "مَوْز", "كُوخ", "دَائِرَة", "ثَلَّاجَة", // bananas, hut, circle, fridge
  "مُنَبِّه", "قَادَة", "بَرْق", "صَابُون", // alarm clock, captains, lightning, soap
  "سَلَطَة", "بُوصَلَة", "وِشَاح", "فَطِيرَة", // salad, compass, scarf, pie
  "طَمَاطِم", "إِنَاء", "مِعْطَف", "رِيشَة", // tomatoes, pot / container, coat, feather
  "بَطَاطِس", "سُلَّم", "كَعْك", "إِصْبَع", // fries / potatoes, ladder, cake, finger
  "خِيَار", "بَطَّة", "حَسَاء", "جَرَّة", // cucumber, duck, soup, jar
  "فُلْفُل", "طُوب", "ضَبَاب", "دَجَاجَة", // pepper, bricks, fog, chicken
  "بَصَل", "سِرْوَال", "بُرْتُقَالِيّ", "شُوكُولَاتَة", // onion, trousers, orange colour, chocolate
  "جَزَر", "النَّرْجِس", "أَرِيكَة", "فَجْر", // carrots, daffodils, sofa, dawn
  "ثُوم", "بَسْكَوِيت", "دَلْو", "الصُّنْبُور", // garlic, biscuit, bucket, tap / faucet
  "مِغْنَاطِيس", "قَمْح", "خُوذَة", "بُرْتُقَال", // magnet, wheat, helmet, orange
  "مِشْبَك", "بَطَاطَا", "غَيْمَة", "ضِرْس", // paper clip, sweet potato, cloud, molar tooth
  "دَبُّوس", "صَبَّار", "فُشَار", "بَنَفْسَجِيّ", // pin, cactus, popcorn, purple
  "مِقَصّ", "عَدَس", "كَرَز", "أُذُن", // scissors, lentils, cherries, ear
  "مِنْشَار", "ذُرَة", "بِطِّيخ", "مَكَرُونَة", // saw, corn, watermelon, pasta
  "مِكْنَسَة", "خَسّ", "رُمَّان", "تَقْوِيم", // broom, lettuce, pomegranate, calendar
  "تُرْس", "مِجْهَر", "فَرَاوِلَة", "إِبْرِيق", // shield, microscope, strawberry, teapot
  "شَطِيرَة", "رَايَة", "خَوْخ", "مِعْوَل", // sandwich, flag, peaches, pickaxe
  "الْكَعْبَة", "مِسْطَرَة", "مَانْجُو", "فَأْس", // the Kaaba, ruler, mango, axe
  "بَطَّارِيَّة", "الظَّرْف", "قُفَّاز", "مِيزَان", // battery, envelope, gloves, scales
  "مِيدَالِيَّة", "بَاذِنْجَان", "جَوْرَب", "تُوت", // medal, eggplant, sock, berries
  "غَوَّاصَة", "الظُّفْر", "بَازِلَّاء", "كُمَّثْرَى", // submarine, fingernail, peas, pear
  "سُبْحَة", "الذِّرَاع", "أَنَانَاس", "كَسْتَنَاء", // prayer beads, arm, pineapple, chestnut
  "إِجَّاص", "التَّمْر", "اللِّسَان", "التُّفَّاح", // pear, dates, tongue, apples
];
