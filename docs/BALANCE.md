# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, carries and uses its best gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.19.0), with sixteen gadgets:** the 30 maps take 55 to 103 visits (on average 70; 0.15.0: 63), of which about 14 are lost (0.15.0: 12). All 450 maps were beaten. The most for one map was 28 visits: a normal Archer at The Dungeons. Two of the fifteen stories (a slow Assassin and a slow Archer) lost 45 and 32 maps and pull the average up. Such stories happen with the old nine gadgets too: of the 50 below, the worst three lost 57, 50 and 49 maps, with sixteen 50, 48 and 46.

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

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 | 0.15.0 | 0.19.0 |
|---|---|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 9 | 19 | 9 |
| Archer | 10 | 6 | 11 | 10 | 9 | 10 | 22 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 4 | 6 | 7 |
| Support | 9 | 6 | 10 | 23 | 11 | 8 | 15 |
| Assassin | 11 | 10 | 9 | 7 | 11 | 15 | 20 |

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
days: 1 1 1
 1 The Broken Bridge     2/1 7p 129s L 2   |   3/2 0p 103s L 3   |   2/1 2p 105s L 2 
 2 Date Palm Groves      5/2 5p 106s L 6   |   2/1 1p 118s L 5   |   2/0 1p 153s L 4 
 3 Reed Marsh            2/1 5p 119s L 7   |   1/0 2p 100s L 6   |   1/0 3p 121s L 5 
 4 The Old Mill          1/0 6p  69s L 8   |   1/0 1p  88s L 7   |   2/0 1p  74s L 7 
 5 Orchard Maze          1/0 6p 142s L 8   |   1/0 1p 136s L 8   |   1/0 1p 155s L 7 
 6 Melon Camp            2/0 15p 266s L 9 +12  |   3/0 7p 181s L 9 +3  |   4/0 7p 218s L 9 +1
 7 Shifting Sands        4/1 7p 112s L10   |   2/0 3p 102s L10   |   2/0 3p  95s L10 
 8 Lost Caravan          2/0 2p 110s L11   |   3/0 0p 119s L11   |   2/0 4p 111s L11 
 9 Bandit Hideout        2/0 0p  97s L12   |   2/0 0p  89s L12   |   3/0 1p  98s L12 
10 Sandstorm Pit         3/0 0p  55s L13   |   2/0 0p  59s L13   |   2/0 1p  62s L13 
11 Buried Road           3/0 2p 142s L14   |   3/0 2p 133s L14   |   3/0 0p 134s L14 
12 Citrus Fort           4/1 10p 188s L15 +3  |   3/0 7p 156s L15 +3  |   2/0 6p 146s L15 +1
13 Canyon Mouth          2/0 7p  86s L16   |   4/0 1p  61s L16   |   4/0 2p  96s L16 
14 Quarry Prisoners      3/0 4p 133s L17   |   4/0 1p  86s L17   |   4/1 4p 121s L17 
15 Echo Cliffs           2/0 5p 135s L18   |   2/0 1p 107s L18   |   2/0 2p 120s L18 
16 The Rockfall          3/0 2p  78s L19   |   2/0 2p  59s L19   |   3/1 3p  66s L19 
17 Deep Gorge            4/1 4p 143s L21   |   2/0 0p 113s L20   |   4/1 3p 138s L20 
18 Carrot Stronghold     1/0 9p 158s L21 +3  |   3/0 6p 142s L21   |   2/0 4p 157s L21 +1
19 Wet Fields            1/0 5p 132s L22   |   1/0 0p 109s L22   |   1/0 3p 140s L22 
20 Flooded Village       1/0 5p 113s L23   |   1/0 1p  97s L23   |   7/4 2p  88s L25 
21 Spear Hills           1/0 4p 130s L24   |   1/0 4p 114s L24   |   5/3 5p 139s L28 
22 Eye of the Storm      1/0 1p  76s L24   |   1/0 1p  63s L25   |   2/1 3p  77s L29 
23 Broken Watchtowers    2/0 7p 146s L26   |   1/0 3p 131s L26   |   1/0 4p 174s L29 
24 Pepper Barracks       2/0 14p 207s L28 +7  |   4/1 8p 107s L28 +1  |   1/0 14p 234s L30 +6
25 Moonlit Approach      1/0 4p  97s L29   |   1/0 4p  95s L29   |   1/0 3p 111s L31 
26 The Dungeons          2/1 2p 123s L30   |   1/0 2p 112s L30   |   1/0 4p 140s L32 
27 Captains' Court       1/0 1p 134s L31   |   1/0 2p 128s L31   |   1/0 7p 175s L33 
28 Outer Wall            1/0 2p  51s L32   |   1/0 4p  66s L32   |   1/0 3p  92s L33 
29 Inner Keep            1/0 5p 119s L33   |   1/0 7p 134s L33   |   1/0 1p 221s L35 
30 Overlord's Hall       1/0 7p 123s L34 +2  |   1/0 13p 303s L34 +6  |   4/2 10p 217s L36 +7

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 4 5 1
 1 The Broken Bridge     2/1 1p 196s L 3   |   2/1 4p 236s L 2   |   2/1 6p 250s L 2 
 2 Date Palm Groves      1/0 4p 222s L 4   |   2/0 1p 192s L 4   |   2/0 1p 160s L 4 
 3 Reed Marsh            1/0 0p 218s L 5   |   1/0 0p 210s L 5   |   1/0 4p 173s L 5 
 4 The Old Mill          3/1 3p  90s L 7   |   3/1 4p 119s L 7   |   2/0 3p  80s L 6 
 5 Orchard Maze          1/0 3p 162s L 8   |   1/0 2p 186s L 8   |   2/0 1p 192s L 8 
 6 Melon Camp            3/0 10p 203s L 9 +7  |   3/0 10p 262s L 9 +7  |   3/0 2p 159s L 9 +1
 7 Shifting Sands        2/0 1p 107s L10   |   2/0 1p 106s L10   |   2/0 2p 110s L10 
 8 Lost Caravan          2/0 0p 153s L11   |   2/0 0p 148s L11   |   3/0 0p 166s L11 
 9 Bandit Hideout        2/0 0p 145s L12   |   2/0 0p 144s L12   |   2/0 1p 200s L12 
10 Sandstorm Pit         4/1 2p  77s L13   |   2/0 1p  50s L13   |   3/0 2p  84s L13 
11 Buried Road           3/0 1p 176s L14   |   4/0 0p 175s L14   |   2/0 3p 221s L14 
12 Citrus Fort           2/0 7p 178s L15 +1  |   2/0 7p 175s L15 +1  |   2/0 8p 248s L15 +2
13 Canyon Mouth          3/0 2p 138s L16   |   3/0 1p 133s L16   |   3/0 2p 119s L16 
14 Quarry Prisoners      3/0 0p 168s L17   |   3/0 1p 149s L17   |   5/0 5p 119s L17 
15 Echo Cliffs           2/0 1p 198s L18   |   3/0 0p 190s L18   |   2/0 2p 158s L18 
16 The Rockfall          3/0 2p 105s L19   |   3/0 0p 104s L19   |   2/0 2p  93s L19 
17 Deep Gorge            2/0 5p 198s L20   |   2/0 1p 203s L20   |   5/2 0p 166s L21 
18 Carrot Stronghold     2/0 18p 298s L21 +9  |   3/0 9p 253s L21 +3  |   1/0 6p 194s L22 
19 Wet Fields            4/2 6p 143s L23   |   1/0 1p 182s L22   |   1/0 2p 136s L23 
20 Flooded Village       2/1 10p 144s L25   |   1/0 0p 183s L23   |   1/0 4p 141s L24 
21 Spear Hills           5/3 9p 150s L27   |   1/0 0p 230s L24   |   1/0 3p 151s L25 
22 Eye of the Storm     14/9 1p  64s L31   |   1/0 1p  94s L24   |   1/0 4p  89s L25 
23 Broken Watchtowers    5/3 3p 136s L32   |   2/0 4p 195s L26   |   2/1 2p 175s L27 
24 Pepper Barracks       2/1 6p 138s L33 +5  |   3/1 11p 244s L28 +6  |   1/0 8p 103s L28 +4
25 Moonlit Approach     16/10 6p 121s L36   |   8/5 4p 153s L31   |   1/0 8p 128s L28 
26 The Dungeons          1/0 1p 127s L36   |  28/18 8p 186s L36   |   1/0 4p 169s L30 
27 Captains' Court       1/0 5p 143s L37   |   1/0 3p 176s L37   |   1/0 6p 169s L31 
28 Outer Wall            1/0 5p  74s L37   |   1/0 0p  78s L37   |   1/0 3p  86s L31 
29 Inner Keep            1/0 3p 213s L37   |   1/0 0p 207s L38   |   1/0 0p 188s L33 
30 Overlord's Hall       1/0 17p 235s L38 +10  |   1/0 11p 268s L38 +3  |   7/4 11p 180s L37 +7

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     1/0 3p 219s L 2   |   1/0 3p 200s L 2   |   1/0 4p 191s L 2 
 2 Date Palm Groves      2/0 8p 175s L 4   |   2/0 6p 246s L 4   |   2/0 1p 210s L 4 
 3 Reed Marsh            1/0 1p 162s L 6   |   1/0 2p 172s L 5   |   1/0 2p 191s L 6 
 4 The Old Mill          1/0 1p 100s L 6   |   2/0 3p 115s L 7   |   1/0 1p 148s L 6 
 5 Orchard Maze          3/0 7p 236s L 8   |   1/0 0p 214s L 7   |   3/0 0p 283s L 8 
 6 Melon Camp            3/0 17p 409s L10 +10  |   4/0 18p 377s L10 +13  |   3/0 10p 270s L10 +5
 7 Shifting Sands        1/0 4p 148s L10   |   4/2 2p 140s L11   |   2/1 2p 144s L10 
 8 Lost Caravan          2/0 7p 149s L11   |   4/2 3p 124s L12   |   2/0 3p 190s L11 
 9 Bandit Hideout        3/0 3p 109s L12   |   1/0 1p 135s L13   |   2/0 2p 178s L12 
10 Sandstorm Pit         2/0 3p  92s L13   |   1/0 1p  72s L13   |   3/0 2p 100s L13 
11 Buried Road           2/0 5p 198s L14   |   3/0 3p 204s L14   |   3/0 2p 211s L14 
12 Citrus Fort           3/0 8p 202s L15 +1  |   3/0 9p 250s L15 +4  |   2/0 8p 245s L15 +2
13 Canyon Mouth          3/0 4p 118s L16   |   3/0 0p 111s L16   |   4/0 2p 130s L16 
14 Quarry Prisoners      2/0 3p 153s L17   |   3/0 1p 168s L17   |   2/0 1p 156s L17 
15 Echo Cliffs           6/2 0p 128s L19   |   2/0 2p 167s L18   |   2/0 2p 217s L18 
16 The Rockfall          1/0 3p  98s L20   |   3/0 2p 119s L19   |   3/0 2p  92s L19 
17 Deep Gorge            1/0 0p 182s L20   |   4/0 4p 186s L20   |   3/0 3p 172s L20 
18 Carrot Stronghold     3/0 9p 202s L21 +2  |   2/0 10p 301s L21 +1  |   2/0 9p 233s L21 +3
19 Wet Fields            1/0 5p 188s L22   |   1/0 4p 177s L22   |   4/2 2p 167s L23 
20 Flooded Village       1/0 3p 149s L23   |   1/0 0p 128s L23   |   1/0 3p 193s L24 
21 Spear Hills           1/0 8p 184s L24   |   1/0 0p 132s L24   |   1/0 7p 196s L25 
22 Eye of the Storm      1/0 7p 103s L25   |   1/0 1p  93s L25   |   1/0 2p 108s L26 
23 Broken Watchtowers    2/1 6p 199s L26   |   1/0 2p 236s L26   |   2/1 2p 234s L27 
24 Pepper Barracks       2/0 14p 243s L28 +5  |   3/0 14p 266s L28 +5  |   1/0 7p 113s L27 +3
25 Moonlit Approach      2/1 7p 156s L29   |   1/0 1p 162s L29   |   2/1 4p 166s L29 
26 The Dungeons          4/2 6p 200s L32   |   1/0 6p 202s L30   |   1/0 4p 180s L30 
27 Captains' Court       1/0 6p 210s L33   |   5/3 8p 167s L33   |   1/0 1p 181s L31 
28 Outer Wall            1/0 4p 133s L33   |   1/0 5p  96s L34   |   1/0 2p  88s L32 
29 Inner Keep            1/0 6p 296s L35   |   4/2 6p 220s L36   |   2/1 5p 235s L33 
30 Overlord's Hall       1/0 13p 301s L36 +4  |   1/0 13p 309s L37 +6  |   2/1 9p 263s L35 +3

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 2 1
 1 The Broken Bridge     3/2 0p 115s L 3   |   5/4 1p 120s L 3   |   2/1 3p 198s L 2 
 2 Date Palm Groves      2/1 2p 155s L 5   |   4/2 2p 150s L 6   |   2/0 2p 171s L 4 
 3 Reed Marsh            2/1 4p 186s L 7   |   1/0 2p 163s L 7   |   1/0 1p 163s L 5 
 4 The Old Mill          1/0 3p 109s L 7   |   1/0 2p 111s L 7   |   2/0 0p 116s L 7 
 5 Orchard Maze          4/2 3p 146s L 9   |   1/0 2p 264s L 8   |   1/0 0p 213s L 7 
 6 Melon Camp            1/0 14p 215s L10 +9  |   3/0 8p 536s L 9   |   4/0 10p 249s L 9 +5
 7 Shifting Sands        1/0 5p 123s L11   |   3/0 1p 139s L10   |   3/1 1p 136s L11 
 8 Lost Caravan          4/2 3p 154s L12   |   2/0 1p 174s L11   |   1/0 1p 138s L11 
 9 Bandit Hideout        1/0 2p 164s L12   |   2/0 0p 230s L12   |   2/0 1p 202s L12 
10 Sandstorm Pit         2/0 0p 104s L13   |   3/0 4p 143s L13   |   4/1 3p 119s L13 
11 Buried Road           3/0 4p 270s L14   |   3/0 2p 312s L14   |   2/0 3p 203s L14 
12 Citrus Fort           2/0 9p 289s L15 +4  |   2/0 5p 256s L15   |   3/0 7p 281s L15 +1
13 Canyon Mouth          7/2 1p  96s L17   |   4/0 2p 152s L16   |   4/0 2p 113s L16 
14 Quarry Prisoners      2/1 3p 143s L18   |   3/0 0p 204s L17   |   3/0 3p 180s L17 
15 Echo Cliffs           2/1 2p 153s L18   |   2/0 4p 268s L18   |   3/0 4p 189s L18 
16 The Rockfall          2/0 4p  94s L19   |   3/0 2p 159s L19   |   3/1 3p 141s L19 
17 Deep Gorge            4/0 6p 178s L20   |   3/0 11p 306s L20   |   3/0 5p 224s L20 
18 Carrot Stronghold     6/3 15p 278s L22 +4  |  11/6 3p 162s L22   |   2/0 6p 406s L21 
19 Wet Fields            7/4 5p 132s L24   |   1/0 3p 141s L23   |   1/0 2p 233s L22 
20 Flooded Village       1/0 5p 143s L25   |   1/0 4p 148s L24   |   1/0 1p 195s L23 
21 Spear Hills           4/2 3p 176s L27   |   1/0 2p 135s L25   |   1/0 2p 179s L24 
22 Eye of the Storm      1/0 0p 130s L27   |   1/0 2p  95s L26   |   2/1 2p  98s L25 
23 Broken Watchtowers    5/3 5p 189s L29   |   1/0 4p 177s L27   |   1/0 12p 205s L26 
24 Pepper Barracks       1/0 5p 153s L30   |   1/0 9p 168s L27 +4  |   2/0 6p 264s L28 
25 Moonlit Approach      1/0 2p 100s L30   |   1/0 6p 144s L28   |   1/0 4p 152s L29 
26 The Dungeons          1/0 1p  99s L31   |   1/0 4p 182s L29   |   1/0 3p 204s L30 
27 Captains' Court       1/0 2p 123s L32   |   1/0 5p 195s L30   |   1/0 3p 163s L30 
28 Outer Wall            1/0 1p  68s L33   |   1/0 2p  91s L31   |   1/0 2p 103s L31 
29 Inner Keep            2/1 4p 157s L35   |   2/1 11p 200s L33   |   1/0 5p 246s L33 
30 Overlord's Hall       2/1 13p 230s L36 +6  |   1/0 12p 306s L35 +5  |   1/0 8p 258s L34 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 3 1 1
 1 The Broken Bridge     3/2 9p 119s L 3   |   2/1 4p 120s L 2   |   3/2 2p 114s L 3 
 2 Date Palm Groves      4/2 7p 113s L 5   |   2/0 4p 163s L 4   |   4/2 5p 135s L 5 
 3 Reed Marsh            2/1 8p 108s L 6   |   1/0 1p 115s L 5   |   1/0 2p 133s L 6 
 4 The Old Mill          4/2 3p  77s L 8   |   2/0 2p  77s L 6   |   1/0 1p  84s L 7 
 5 Orchard Maze          1/0 6p 129s L 9   |   2/0 7p 193s L 8   |   1/0 3p 153s L 7 
 6 Melon Camp            1/0 13p 263s L 9 +3  |   3/0 8p 219s L 9 +3  |   4/0 8p 186s L10 +3
 7 Shifting Sands        2/0 6p 107s L10   |   2/0 2p 107s L10   |   5/3 1p 102s L11 
 8 Lost Caravan          2/0 8p 137s L11   |   2/0 2p 123s L11   |   1/0 0p  91s L11 
 9 Bandit Hideout        2/0 3p 111s L12   |   2/0 1p 136s L12   |   2/0 0p 116s L12 
10 Sandstorm Pit         6/2 6p  68s L14   |   2/0 1p  82s L13   |   2/0 0p  51s L13 
11 Buried Road           2/1 2p 150s L15   |   3/0 3p 164s L14   |   3/0 0p 129s L14 
12 Citrus Fort           1/0 12p 211s L15 +3  |   2/0 7p 192s L15 +2  |   2/0 6p 206s L15 +1
13 Canyon Mouth          7/2 3p  94s L17   |   3/0 2p 127s L16   |   3/0 1p  99s L16 
14 Quarry Prisoners      1/0 6p 115s L17   |   3/0 1p 112s L17   |   3/0 1p 146s L17 
15 Echo Cliffs           2/0 3p 133s L18   |   2/0 1p 122s L18   |   2/0 1p 126s L18 
16 The Rockfall          3/1 3p  90s L19   |   2/0 0p  61s L19   |   3/0 1p  77s L19 
17 Deep Gorge            3/1 7p 150s L21   |   3/0 1p 147s L20   |   3/0 2p 152s L20 
18 Carrot Stronghold     2/1 9p 198s L21 +3  |   2/0 7p 171s L21 +2  |   3/0 7p 209s L21 +2
19 Wet Fields            5/3 6p 111s L24   |   2/1 5p 110s L23   |   1/0 1p  82s L22 
20 Flooded Village       4/2 9p 112s L26   |   1/0 0p 102s L24   |   1/0 1p  83s L23 
21 Spear Hills          14/9 5p 134s L30   |   1/0 1p 102s L25   |   1/0 1p 107s L24 
22 Eye of the Storm      1/0 4p  75s L30   |   2/1 0p  45s L26   |   2/1 2p  56s L25 
23 Broken Watchtowers    7/4 6p 150s L32   |   1/0 1p 109s L27   |   2/1 1p 125s L27 
24 Pepper Barracks       4/2 14p 234s L32 +8  |   2/1 11p 251s L28 +4  |   1/0 7p  85s L27 +3
25 Moonlit Approach     11/7 4p  77s L34   |   1/0 3p 111s L29   |   1/0 2p  84s L28 
26 The Dungeons          2/1 6p 104s L35   |   1/0 3p 149s L30   |   1/0 1p 145s L29 
27 Captains' Court       4/2 3p 119s L36   |   1/0 0p 141s L31   |   1/0 0p 104s L30 
28 Outer Wall            1/0 1p  69s L36   |   1/0 1p  84s L32   |   2/1 0p  48s L31 
29 Inner Keep            1/0 4p 130s L37   |   1/0 4p 170s L33   |   1/0 1p 126s L32 
30 Overlord's Hall       1/0 8p 154s L37 +3  |   1/0 11p 291s L34 +4  |   2/0 8p 206s L34 +1
```
