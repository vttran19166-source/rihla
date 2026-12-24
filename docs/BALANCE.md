# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, carries and uses its best gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.23.0), with raiders of its own for every map and groups that work together:** the 30 maps of the table below take 56 to 110 visits (on average 75), of which about 20 are lost. The most for one map was 16 visits: a slow Heavy Swordsman on map 29. The aim was that nothing gets easier or harder, only different.

30 stories of a slow player (all five classes) were played with 0.19.0 and 30 with 0.23.0. All 1,800 maps were beaten:

| | 0.19.0 | 0.23.0 |
|---|---|---|
| Visits | 69.7 | 73.2 |
| Lost in Green Oasis | 3.2 | 3.4 |
| Lost in Sea of Dunes | 3.0 | 3.1 |
| Lost in Red Canyon | 2.4 | 3.2 |
| Lost in Storm Plains | 3.1 | 3.9 |
| Lost in Night Citadel | 5.1 | 5.3 |

The long end grew a little: four of the 30 took 99 to 114 visits, before one took 117. To get there, raiders of Sea of Dunes and Red Canyon got a little less health and damage (their new mixes are harder), those of Storm Plains 5% more (theirs were easier), and the first map hurts a little less because tomatoes jump now.

**Comparing map by map** says more with less playing: the same hero, as it stood before each map in one story, plays the map six times in both versions. Wins out of 150 for each region, 0.19.0 and 0.23.0 (then with 10% more for Storm Plains): 53% and 51%, 82% and 79%, 83% and 79%, 89% and 87%, 69% and 68%.

**In 0.19.0, with sixteen gadgets:** the 30 maps take 55 to 103 visits (on average 70; 0.15.0: 63), of which about 14 are lost (0.15.0: 12). All 450 maps were beaten. The most for one map was 28 visits: a normal Archer at The Dungeons. Two of the fifteen stories (a slow Assassin and a slow Archer) lost 45 and 32 maps and pull the average up. Such stories happen with the old nine gadgets too: of the 50 below, the worst three lost 57, 50 and 49 maps, with sixteen 50, 48 and 46.

50 stories were played with the old nine gadgets and 50 with all sixteen, each pair with the same seeds: 30 with a slow player, 10 with a normal and 10 with a quick one. For one story, on average:

| | Nine gadgets | Sixteen |
|---|---|---|
| Visits | 71.3 | 72.6 |
| Lost | 16.9 | 17.9 |
| Lost, half of the stories have fewer than | 13 | 15 |
| Gadgets found | 8.0 | 11.3 |
| Different ones | 5.3 | 9.1 |

The difference in lost maps (1.0) is smaller than what chance alone makes (2.5 either way), so the story is neither easier nor clearly harder. All 3,000 maps were beaten.

This needs a player who carries the gadgets with the highest level. The bot used to keep the first three it found for the whole story, and then lost 19 maps with sixteen gadgets against 14 with nine: with more kinds, each one grows more slowly. It now swaps like a person would. That is also why the numbers of this section should not be compared closely with those of older versions.

**One gadget at a time:** a slow player at gadget level 2 on three maps around level 21 to 25, 96 games for each gadget with the Swordsman, Archer, Heavy Swordsman and Support. Without a gadget 56 or 57 were won, with one of the old nine 60 (Whetstone) to 71 (Net). The new ones: Iron plates 68, Soup kettle 65, Pepper oil 64, Fireworks 63, Red flag 61, Coffee pot 60, Small catapult 58 (64 in an earlier round). A difference of about ten games can be chance. The bot does not stay near the kettle and does not make use of the flag's place, so a person gets more out of these two.

**Special arrows (0.22.0).** 32 whole stories of an Archer were played without the arrows and 32 with them, by players from slow to quick. The bot makes them after every map and loads them for groups of three or more and for raiders with a name.

| Archer, on average for a story | Without | With |
|---|---|---|
| Visits for the 30 maps | 69 | 67 |
| Lost maps (middle value) | 16.0 (12.5) | 14.3 (12.5) |
| New maps beaten without an older visit or a loss, Sea of Dunes | 9% | 15% |
| The same, Red Canyon | 11% | 12% |
| Seconds for a map, first three regions | 174 | 168 |

So they help in a fight with a group, but the road asks for as much work on older maps as before. The differences in visits and losses are within what chance does. Raiders and other classes did not change.

**In 0.15.0, with a harder Sea of Dunes and Red Canyon:** the 30 maps take 55 to 81 visits (on average 63; 0.13.0: 51), of which about 12 are lost (0.13.0: 9). All 450 maps were beaten. The most for one map was 13 visits: a quick Assassin at Canyon Mouth. Heroes reach Storm Plains at level 21, as before, so the last two regions did not change.

30 more stories were played with the numbers of 0.13.0 and with those of 0.15.0, each pair with the same seeds. For one region, on average:

| Region | Visits to older maps, 0.13.0 | 0.15.0 | Lost, 0.13.0 | 0.15.0 | New maps beaten without an older visit or a loss, 0.13.0 | 0.15.0 |
|---|---|---|---|---|---|---|
| Green Oasis | 3.3 | 3.3 | 2.9 | 2.9 | 42% | 42% |
| Sea of Dunes | 2.6 | 7.8 | 0.6 | 2.0 | 63% | 11% |
| Red Canyon | 1.7 | 9.2 | 0.5 | 2.8 | 72% | 8% |
| Storm Plains | 1.2 | 1.4 | 3.0 | 2.3 | 69% | 69% |
| Night Citadel | 1.1 | 1.9 | 3.2 | 5.1 | 76% | 63% |

The numbers of the other three regions were not changed. The losses in the last two differ by chance: over 90 stories each, half of the heroes lose 4 maps or fewer there, before and now.

**Known:** in Storm Plains and Night Citadel heroes nearly always have the level a map asks for already, so mostly only losing sends them back to older maps. In 7 of 360 new maps of the two harder regions the bot used all five tries of a day, mostly a slow Assassin in Red Canyon. Other maps stay open then, so it can grow in the meantime.

**In 0.13.0, with hard leaders that cannot be stunned, and ten words to stand up again:** the 30 maps took 41 to 67 visits (on average 51), of which about 9 are lost. All 450 maps were beaten. The bot always answers its ten words, so it never loses a fight with an awake leader; the number after a plus counts how often it had to stand up again. Alone and with the equipment it finds, that is mostly 1 to 8 times for each leader, and at most 18.

**The leaders alone on their map,** with heroes of the level the map asks for. "Never" does not dodge at all, "often" reacts to 60% of the hits. Each cell: seconds, and how often everyone was down. The melon was fought 24 times with 1,000 power, the others 8 times with what the bot had found. Before 0.13.0 nearly every one of these fights took 11 to 46 seconds without anyone being down (the melon 31 to 100), and a party kept the melon stunned for a third of the time.

| Heroes | Dodges | Melon | Citrus | Carrot | Pepper | Eggplant |
|---|---|---|---|---|---|---|
| Swordsman | never | 143, 3.5 | 119, 7.1 | 101, 5.8 | 90, 7.2 | 89, 5.8 |
| Swordsman | often | 118, 1.7 | 135, 4.6 | 111, 3.1 | 107, 5.1 | 96, 3.4 |
| Heavy Swordsman | never | 239, 8.2 | 130, 6.8 | 129, 6.2 | 123, 5.9 | 112, 6.0 |
| Heavy Swordsman | often | 287, 3.9 | 146, 3.5 | 146, 3.4 | 136, 3.8 | 117, 3.1 |
| Heavy Swordsman and Swordsman | never | 178, 2.8 | 133, 4.5 | 118, 5.0 | 112, 4.4 | 97, 4.0 |
| Heavy Swordsman and Swordsman | often | 175, 0.7 | 140, 2.4 | 127, 1.8 | 139, 3.8 | 101, 1.6 |
| Four different classes | never | 156, 0.1 | 151, 2.5 | 156, 5.9 | 118, 2.8 | 154, 4.1 |
| Four different classes | often | 124, 0 | 144, 0.8 | 163, 1.8 | 147, 1.4 | 148, 1.1 |

A plain hit of the melon takes 28% to 54% of the health of the bot's heroes, a stomp 39% to 75%. The others were set to the same average, about 40% for a plain hit.

**In 0.11.0, with rare weapons, weapons tied to maps and abilities on every Rare weapon:** the 30 maps take 43 to 81 visits (on average 54; 0.10.0: 53), of which about 11 are lost (0.10.0: 11). All 450 maps were beaten. The most for one map was 16 visits: a normal Support at Wet Fields. Support lost more than before in this table; six more stories with a normal player lost 12 each (0.10.0: 9), so part of it is chance. The strength of raiders did not change.

**The rare types** were compared with the others of their class in 45 to 63 games each on Wet Fields, Broken Watchtowers and The Dungeons, with the same armor. They win about as often as the ordinary ones (Double blade 25 of 45, the others of the class 21 to 24; Javelins 20 of 45, others 19 to 32; Chain ball 20 of 63, others 22 to 25; Shepherd's crook 21 of 63, others 24 to 35). Twin sickles were the best of the Assassin (38 of 63, others 26 to 34); their cuts were made 8% weaker after that.

**In 0.10.0, with a trick for every raider and new leaders:** the 30 maps took 44 to 89 visits (on average 53; 0.9.0: 50), of which about 11 were lost (0.9.0: 9). All 450 maps were beaten. The most for one map was 26 visits: a slow Swordsman at Wet Fields. That map is hard for slow players who fight up close, but not because of the tricks: in 20 tries each, a slow Swordsman now wins it 10 times (0.9.0: 3) and a slow Assassin 9 times (0.9.0: 8). Raiders have 2% more health and 1% more damage than in 0.9.0. In 0.9.0 the 30 maps took 44 to 62 visits (on average 50; 0.8.2: 52) of about two minutes each for the bot, of which about 9 are lost (0.8.2: 9). The most for one map was 14 visits. All 450 maps were beaten. The bot also builds the camp, harvests, sends companions out and takes the lessons (it always knows the words). Raiders have 2.5% more health and damage and from level 12 on a level asks up to 5% more experience, to make up for that.

**Classes.** Lost maps per story, average of three players. Before, the Heavy Swordsman was the toughest and also hit as fast as the others. Now his blows take 60% longer and most of them stun.

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 | 0.15.0 | 0.19.0 | 0.23.0 |
|---|---|---|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 9 | 19 | 9 | 23 |
| Archer | 10 | 6 | 11 | 10 | 9 | 10 | 22 | 13 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 4 | 6 | 7 | 17 |
| Support | 9 | 6 | 10 | 23 | 11 | 8 | 15 | 21 |
| Assassin | 11 | 10 | 9 | 7 | 11 | 15 | 20 | 25 |

Three players are few and one hard map can cost ten tries, so a difference of three or four means nothing.

**Challenges,** measured in 0.8.0, before the maps became longer, at level 19 to 21 on five maps of the middle regions, ten games each (`play(..., twists)` in `tools/bot.ts`):

| Class | Twists | Stars | Won | Items | Gold |
|---|---|---|---|---|---|
| Swordsman | none | 0 | 9 of 10 | 24 | 3,155 |
| Swordsman | tired, named, traps | 3 | 9 of 10 | 35 | 5,782 |
| Swordsman | fast, tough, fierce | 6 | 7 of 10 | 21 | 4,613 |
| Swordsman | all | 13 | 2 of 10 | 18 | 6,809 |
| Archer | none | 0 | 10 of 10 | 26 | 3,030 |
| Archer | tired, named, traps | 3 | 10 of 10 | 36 | 5,609 |
| Archer | fast, tough, fierce | 6 | 10 of 10 | 27 | 5,279 |
| Archer | all | 13 | 9 of 10 | 41 | 12,120 |
| Support | none | 0 | 10 of 10 | 25 | 3,125 |
| Support | tired, named, traps | 3 | 10 of 10 | 37 | 5,613 |
| Support | fast, tough, fierce | 6 | 10 of 10 | 26 | 5,303 |
| Support | all | 13 | 8 of 10 | 41 | 13,035 |

Items grow mostly with bigger groups and named raiders, gold with every star. Ten games are few, so read the table as a direction.

**Aim:** a first map to learn on; one or two visits to older maps before almost every new map of Sea of Dunes and Red Canyon, elsewhere now and then and more before a leader; potions needed from the second map; a lost try in every region and more in the last two, but no map that stays closed. The hero ends the story near level 35.

**Known:** gold is short in the first two regions. Later the camp gives it a purpose: all four places together cost about 200,000 gold, more than one journey brings, so there is a choice to make.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet. Parties are only covered by rule tests, not by this table.

Each cell: visits until the map was beaten (with those to older maps) / how many times this map was lost, potions in the last try, seconds, level after the map, and after a plus how often the hero stood up again with ten words.

```
Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 4 1 1
 1 The Broken Bridge     2/1 6p 110s L 2   |   1/0 4p 121s L 2   |   2/1 0p  87s L 3 
 2 Date Palm Groves      5/2 8p 119s L 6   |   3/1 5p 124s L 5   |   1/0 9p 195s L 4 
 3 Reed Marsh            1/0 4p 101s L 7   |   1/0 2p 108s L 6   |   1/0 0p  85s L 5 
 4 The Old Mill          2/1 4p  76s L 8   |   1/0 6p  84s L 7   |   2/0 1p  52s L 7 
 5 Orchard Maze          1/0 7p 132s L 8   |   1/0 10p 179s L 7   |   2/1 6p 130s L 8 
 6 Melon Camp            3/0 10p 166s L10 +5  |   3/0 10p 192s L 9 +7  |   3/0 6p 133s L 9 +1
 7 Shifting Sands        2/1 7p 112s L10   |   3/0 5p 107s L10   |   2/0 5p 130s L10 
 8 Lost Caravan          3/1 7p 160s L12   |   2/0 6p 183s L11   |   2/0 6p 142s L11 
 9 Bandit Hideout        1/0 10p 141s L12   |   2/0 5p 157s L12   |   3/1 6p 103s L12 
10 Sandstorm Pit         3/1 0p  57s L13   |   3/0 0p  65s L13   |   3/0 0p  58s L13 
11 Buried Road           3/0 3p 161s L14   |   3/0 0p 143s L14   |   3/0 1p 159s L14 
12 Citrus Fort           3/0 9p 143s L15 +3  |   2/0 6p 178s L15 +1  |   2/0 6p 167s L15 +2
13 Canyon Mouth          2/0 6p  80s L16   |   3/0 2p  93s L16   |   2/0 1p  80s L16 
14 Quarry Prisoners      3/0 5p 130s L17   |   2/0 2p 102s L17   |   3/0 0p 109s L17 
15 Echo Cliffs           5/2 5p 119s L19   |   3/0 5p 149s L18   |   3/1 6p 145s L18 
16 The Rockfall          1/0 1p  71s L19   |   3/0 2p  73s L19   |   4/1 3p  80s L19 
17 Deep Gorge            5/2 15p 165s L21   |   8/4 7p 191s L22   |   2/0 10p 154s L20 
18 Carrot Stronghold     4/2 10p 138s L22 +2  |   1/0 9p 174s L22 +5  |   2/0 0p 130s L21 
19 Wet Fields            1/0 8p 127s L23   |   1/0 3p 123s L23   |   1/0 7p 115s L22 
20 Flooded Village       2/1 8p 111s L24   |   1/0 3p 127s L24   |   7/4 1p  69s L25 
21 Spear Hills           5/3 9p 116s L26   |   2/1 4p 119s L25   |   4/2 8p 168s L28 
22 Eye of the Storm     11/7 4p  66s L29   |   1/0 4p  66s L26   |   1/0 2p  56s L28 
23 Broken Watchtowers    4/2 3p 125s L30   |   2/1 0p 113s L28   |   2/1 2p 118s L29 
24 Pepper Barracks       7/4 9p  87s L32 +3  |   1/0 6p 197s L29 +4  |   1/0 8p 142s L30 +3
25 Moonlit Approach      8/5 10p  81s L33   |   1/0 2p 110s L30   |   1/0 8p 109s L31 
26 The Dungeons          2/1 2p  99s L34   |   1/0 0p 125s L31   |   1/0 2p 124s L32 
27 Captains' Court       2/1 9p 102s L35   |   1/0 0p 131s L32   |   1/0 1p 123s L33 
28 Outer Wall            7/4 4p  51s L37   |   1/0 1p  74s L33   |   1/0 0p  73s L34 
29 Inner Keep           11/7 3p  98s L39   |   1/0 0p 164s L34   |   1/0 5p 157s L35 
30 Overlord's Hall       1/0 5p 121s L39 +1  |   1/0 14p 285s L35 +8  |   4/2 13p 308s L37 +6

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     1/0 6p 247s L 2   |   2/1 6p 250s L 2   |   2/1 0p 134s L 3 
 2 Date Palm Groves      3/1 4p 163s L 5   |   2/0 2p 197s L 4   |   2/1 5p 223s L 5 
 3 Reed Marsh            1/0 4p 185s L 6   |   1/0 1p 172s L 5   |   1/0 3p 173s L 6 
 4 The Old Mill          4/2 0p  84s L 8   |   2/0 4p  87s L 7   |   1/0 3p  87s L 6 
 5 Orchard Maze          1/0 5p 202s L 9   |   1/0 2p 223s L 7   |   2/0 0p 209s L 7 
 6 Melon Camp            1/0 9p 209s L 9 +6  |   4/0 9p 194s L10 +5  |   4/0 4p 164s L10 +1
 7 Shifting Sands        2/0 4p 144s L10   |   4/2 2p 135s L11   |   2/1 3p 128s L10 
 8 Lost Caravan          3/0 0p 229s L11   |   1/0 2p 211s L11   |   3/0 4p 179s L11 
 9 Bandit Hideout        2/0 3p 223s L12   |   2/0 9p 200s L12   |   2/0 3p 175s L12 
10 Sandstorm Pit         4/1 4p 108s L13   |   5/2 4p  99s L14   |   2/0 1p  79s L13 
11 Buried Road           2/0 1p 291s L14   |   1/0 4p 289s L14   |   2/0 0p 238s L14 
12 Citrus Fort           3/0 9p 189s L15 +3  |   3/0 11p 284s L15 +4  |   6/2 10p 236s L16 
13 Canyon Mouth          2/0 2p 127s L16   |   3/0 1p 151s L16   |   1/0 3p 154s L17 
14 Quarry Prisoners      3/0 0p 149s L17   |   3/0 0p 161s L17   |   1/0 7p 251s L17 
15 Echo Cliffs           2/0 0p 198s L18   |   2/0 3p 200s L18   |   3/1 8p 199s L18 
16 The Rockfall          6/3 0p  83s L20   |   3/0 0p 105s L19   |   3/0 2p  90s L19 
17 Deep Gorge            1/0 2p 263s L20   |   2/0 4p 231s L20   |   3/0 5p 190s L20 
18 Carrot Stronghold     3/1 7p 214s L21 +4  |   3/1 12p 312s L21 +5  |   4/1 12p 296s L21 +6
19 Wet Fields            1/0 5p 184s L22   |   1/0 0p 193s L22   |   4/2 1p 174s L24 
20 Flooded Village       1/0 0p 179s L23   |   1/0 0p 166s L23   |   1/0 2p 173s L25 
21 Spear Hills           7/4 8p 157s L27   |   1/0 1p 205s L24   |   2/1 3p 202s L26 
22 Eye of the Storm      1/0 0p  66s L27   |   1/0 1p  94s L25   |   2/1 3p 119s L27 
23 Broken Watchtowers    1/0 2p 163s L28   |   1/0 2p 238s L26   |   1/0 2p 196s L28 
24 Pepper Barracks       1/0 13p 212s L29 +5  |   3/0 13p 298s L28 +5  |   2/1 8p 227s L29 +5
25 Moonlit Approach      1/0 4p 155s L30   |   1/0 4p 216s L29   |   1/0 3p 189s L30 
26 The Dungeons          1/0 1p 168s L31   |   1/0 2p 210s L30   |   1/0 2p 185s L31 
27 Captains' Court       2/1 4p 231s L32   |   1/0 5p 225s L31   |   2/1 1p 195s L32 
28 Outer Wall            2/1 1p  77s L33   |   1/0 2p  92s L32   |   2/1 1p  89s L33 
29 Inner Keep            4/2 3p 255s L36   |   2/1 5p 275s L33   |   1/0 4p 283s L35 
30 Overlord's Hall       1/0 8p 188s L36 +2  |   2/1 18p 408s L35 +10  |   1/0 15p 362s L36 +9

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 3 1 1
 1 The Broken Bridge     1/0 5p 186s L 2   |   1/0 2p 178s L 2   |   1/0 4p 186s L 2 
 2 Date Palm Groves      2/0 7p 161s L 4   |   2/0 7p 214s L 4   |   2/0 5p 185s L 5 
 3 Reed Marsh            2/1 7p 163s L 6   |   1/0 2p 166s L 6   |   1/0 2p 118s L 6 
 4 The Old Mill          1/0 4p 106s L 7   |   1/0 4p 132s L 6   |   1/0 0p  80s L 7 
 5 Orchard Maze          2/1 11p 262s L 8   |   3/0 3p 247s L 8   |   1/0 3p 168s L 7 
 6 Melon Camp            3/0 15p 378s L10 +7  |   3/0 13p 344s L 9 +8  |   4/0 10p 220s L 9 +1
 7 Shifting Sands        5/3 4p 130s L11   |   3/1 2p 148s L11   |   2/0 3p 110s L10 
 8 Lost Caravan          1/0 4p 191s L12   |   1/0 1p 213s L11   |   3/0 1p 193s L11 
 9 Bandit Hideout        1/0 5p 175s L12   |   2/0 9p 239s L12   |   3/1 6p 137s L12 
10 Sandstorm Pit         3/0 1p  69s L13   |   2/0 1p 118s L13   |   3/0 0p  75s L13 
11 Buried Road           4/0 1p 201s L14   |   4/0 7p 256s L14   |   3/0 2p 166s L14 
12 Citrus Fort           2/0 6p 228s L15 +1  |   2/0 9p 317s L15 +4  |   4/1 8p 232s L15 +2
13 Canyon Mouth          4/0 2p 116s L16   |   2/0 3p 111s L16   |   3/0 4p 111s L16 
14 Quarry Prisoners      3/0 1p 137s L17   |   3/0 2p 142s L17   |   5/1 3p 157s L17 
15 Echo Cliffs           2/0 7p 187s L18   |   2/0 7p 166s L18   |   2/0 7p 156s L18 
16 The Rockfall          4/1 1p  91s L19   |   2/0 0p  88s L19   |   2/0 1p  90s L19 
17 Deep Gorge            2/0 7p 239s L20   |   4/1 9p 239s L21   |   5/2 4p 186s L21 
18 Carrot Stronghold     3/0 10p 381s L21 +3  |   1/0 14p 293s L21 +8  |   2/1 10p 203s L22 +2
19 Wet Fields            4/2 3p 157s L23   |   5/3 3p 192s L23   |   7/4 7p 153s L24 
20 Flooded Village       1/0 6p 156s L24   |   1/0 4p 197s L24   |   2/1 1p 117s L25 
21 Spear Hills           1/0 3p 213s L25   |   2/1 4p 224s L26   |   1/0 5p 187s L26 
22 Eye of the Storm      1/0 5p 109s L25   |   1/0 1p 103s L26   |   1/0 5p  92s L27 
23 Broken Watchtowers    1/0 5p 224s L27   |   1/0 1p 202s L28   |   4/2 2p 179s L29 
24 Pepper Barracks       1/0 10p 159s L27 +6  |   1/0 12p 290s L28 +3  |   7/4 16p 329s L31 +15
25 Moonlit Approach      2/1 6p 190s L28   |   1/0 1p 177s L29   |   4/2 6p  99s L32 
26 The Dungeons          2/1 2p 142s L30   |   1/0 3p 187s L30   |   2/1 1p 124s L34 
27 Captains' Court       1/0 8p 192s L32   |   1/0 2p 231s L32   |   1/0 5p 134s L34 
28 Outer Wall            1/0 6p  86s L32   |   1/0 1p 113s L33   |   1/0 2p  80s L35 
29 Inner Keep           16/10 8p 235s L37   |   1/0 6p 320s L34   |   1/0 5p 188s L36 
30 Overlord's Hall       4/2 8p 232s L38   |   1/0 8p 335s L35 +2  |   4/2 12p 294s L37 +3

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 3 2
 1 The Broken Bridge     3/2 1p 105s L 3   |   2/1 4p 197s L 2   |   3/2 1p 125s L 3 
 2 Date Palm Groves      4/2 4p 113s L 5   |   3/1 7p 162s L 5   |   2/1 3p 188s L 5 
 3 Reed Marsh            1/0 1p 102s L 6   |   1/0 4p 143s L 6   |   1/0 0p 151s L 6 
 4 The Old Mill          1/0 3p  71s L 7   |   1/0 1p 111s L 7   |   1/0 0p 127s L 7 
 5 Orchard Maze          1/0 5p 158s L 8   |   1/0 5p 208s L 7   |   1/0 2p 227s L 7 
 6 Melon Camp            3/0 7p 169s L 9 +2  |   4/0 6p 221s L10 +1  |   5/0 7p 202s L10 +1
 7 Shifting Sands        2/0 7p 129s L10   |   4/2 1p 115s L11   |   1/0 1p 122s L10 
 8 Lost Caravan          3/0 7p 173s L11   |   2/1 2p 188s L11   |   3/0 3p 169s L11 
 9 Bandit Hideout        5/2 0p 150s L13   |   9/5 3p 143s L14   |   2/0 2p 176s L12 
10 Sandstorm Pit         2/1 3p  90s L13   |   1/0 3p  86s L14   |   4/1 0p  89s L13 
11 Buried Road           2/0 3p 194s L14   |   2/1 7p 199s L15   |   3/0 1p 190s L14 
12 Citrus Fort           3/0 2p 183s L15   |   1/0 3p 164s L15 +2  |   3/0 4p 171s L15 
13 Canyon Mouth          3/0 1p 119s L16   |   3/1 7p 126s L16   |   4/0 0p 116s L16 
14 Quarry Prisoners      3/0 0p 134s L17   |   3/0 3p 149s L17   |   3/0 0p 150s L17 
15 Echo Cliffs           3/0 1p 186s L18   |  10/5 4p 167s L20   |   4/0 4p 181s L18 
16 The Rockfall          3/0 1p  89s L19   |   1/0 1p 106s L20   |   3/1 1p 109s L19 
17 Deep Gorge            3/0 6p 175s L20   |   1/0 4p 209s L21   |   3/1 7p 182s L21 
18 Carrot Stronghold     2/0 8p 326s L21 +3  |   1/0 7p 248s L21   |   1/0 4p 128s L21 
19 Wet Fields            1/0 4p 165s L22   |   1/0 1p 158s L22   |   2/1 2p 154s L22 
20 Flooded Village       1/0 3p 134s L23   |   1/0 0p 148s L23   |   1/0 1p 136s L23 
21 Spear Hills           1/0 0p 156s L24   |   1/0 1p 198s L24   |   5/3 1p 162s L26 
22 Eye of the Storm      2/1 2p  64s L25   |   1/0 0p  85s L25   |   4/2 3p  72s L28 
23 Broken Watchtowers    1/0 5p 171s L26   |   1/0 1p 230s L26   |   1/0 0p 187s L29 
24 Pepper Barracks       2/0 9p 247s L28 +3  |   2/0 6p 253s L28   |   1/0 11p 250s L29 +6
25 Moonlit Approach      4/2 5p 166s L31   |   1/0 4p 159s L29   |   4/2 3p 136s L31 
26 The Dungeons          1/0 1p 189s L32   |   1/0 4p 200s L30   |   7/4 2p 150s L34 
27 Captains' Court       1/0 5p 215s L33   |   1/0 6p 215s L31   |   1/0 4p 168s L35 
28 Outer Wall            4/2 4p  91s L34   |   1/0 5p  98s L32   |   2/1 1p  77s L35 
29 Inner Keep            5/3 10p 311s L37   |   2/1 5p 267s L33   |  10/6 5p 215s L39 
30 Overlord's Hall       2/1 23p 450s L37 +20  |   4/2 13p 377s L35 +5  |   2/1 8p 228s L39 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 4 2 1
 1 The Broken Bridge     3/2 9p 111s L 2   |   2/1 4p 116s L 2   |   2/1 6p 151s L 2 
 2 Date Palm Groves      6/3 5p 124s L 6   |   5/2 10p 191s L 6   |   3/1 6p 176s L 5 
 3 Reed Marsh            1/0 3p 130s L 7   |   1/0 2p 150s L 7   |   1/0 7p 162s L 6 
 4 The Old Mill          2/1 5p  86s L 8   |   1/0 3p  82s L 7   |   1/0 1p 120s L 6 
 5 Orchard Maze          1/0 4p 132s L 8   |   1/0 4p 208s L 8   |   2/0 3p 212s L 7 
 6 Melon Camp            2/0 10p 252s L 9 +6  |   3/0 12p 272s L10 +7  |   4/0 7p 230s L10 +1
 7 Shifting Sands        3/0 6p 114s L10   |   2/1 8p 138s L10   |   1/0 3p 127s L10 
 8 Lost Caravan          3/0 6p 159s L11   |   6/2 4p 163s L12   |   3/0 0p 148s L11 
 9 Bandit Hideout        3/1 9p 120s L12   |   4/2 8p 186s L13   |   2/0 3p 173s L12 
10 Sandstorm Pit         3/0 4p  68s L13   |   2/1 5p 100s L13   |   3/0 0p  78s L13 
11 Buried Road           2/0 8p 154s L14   |   2/0 5p 194s L14   |   3/0 2p 194s L14 
12 Citrus Fort           3/0 12p 191s L15 +7  |   2/0 7p 177s L15 +3  |   3/0 5p 243s L15 
13 Canyon Mouth          2/0 4p  95s L16   |   3/0 2p 117s L16   |   3/0 1p 130s L16 
14 Quarry Prisoners      5/1 3p 107s L17   |   3/0 2p 120s L17   |   3/0 3p 139s L17 
15 Echo Cliffs           3/1 6p 142s L19   |   6/3 3p 127s L19   |   2/0 5p 183s L18 
16 The Rockfall          7/4 2p  69s L20   |   1/0 1p  93s L19   |   3/0 2p 116s L19 
17 Deep Gorge           10/6 4p 124s L23   |  12/6 6p 149s L22   |   3/0 11p 239s L20 
18 Carrot Stronghold     2/1 7p 116s L23 +2  |   2/1 8p 151s L22 +2  |   2/0 10p 234s L21 +1
19 Wet Fields            5/3 6p  85s L25   |   1/0 4p 115s L23   |   1/0 2p 114s L22 
20 Flooded Village       1/0 6p  86s L26   |   1/0 6p 115s L24   |   1/0 2p 139s L23 
21 Spear Hills           2/1 6p  93s L27   |   1/0 5p 136s L25   |   1/0 5p 192s L24 
22 Eye of the Storm      2/1 2p  51s L28   |   1/0 5p  75s L25   |   1/0 0p  63s L25 
23 Broken Watchtowers    1/0 6p 110s L29   |   1/0 6p 153s L27   |   1/0 0p 143s L26 
24 Pepper Barracks       1/0 6p  97s L30 +3  |   1/0 8p  94s L27 +5  |   2/0 7p 200s L28 +2
25 Moonlit Approach     14/9 4p  80s L33   |   2/1 7p  99s L28   |   4/2 8p 119s L31 
26 The Dungeons          7/4 2p  96s L36   |   1/0 1p 118s L30   |   1/0 1p 140s L32 
27 Captains' Court       1/0 5p 110s L36   |   2/1 8p 143s L31   |   1/0 8p 156s L33 
28 Outer Wall           10/6 2p  70s L37   |   1/0 5p  72s L32   |   2/1 2p  76s L34 
29 Inner Keep            1/0 4p 159s L38   |   2/1 5p 163s L34   |   1/0 1p 210s L35 
30 Overlord's Hall       1/0 11p 211s L38 +4  |   7/4 15p 206s L37 +5  |   1/0 3p 166s L36 
```
