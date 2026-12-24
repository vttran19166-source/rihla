# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, uses gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Special arrows (0.18.0).** 32 whole stories of an Archer were played without the arrows and 32 with them, by players from slow to quick. The bot makes them after every map and loads them for groups of three or more and for raiders with a name.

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

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 | 0.15.0 |
|---|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 9 | 19 |
| Archer | 10 | 6 | 11 | 10 | 9 | 10 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 4 | 6 |
| Support | 9 | 6 | 10 | 23 | 11 | 8 |
| Assassin | 11 | 10 | 9 | 7 | 11 | 15 |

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
days: 2 1 1
 1 The Broken Bridge     2/1 6p 116s L 2   |   4/3 6p 104s L 3   |   2/1 1p 100s L 2 
 2 Date Palm Groves      2/0 4p 130s L 5   |   1/0 8p 147s L 5   |   2/0 3p 160s L 4 
 3 Reed Marsh            1/0 3p  95s L 5   |   1/0 7p 104s L 5   |   1/0 2p 115s L 5 
 4 The Old Mill          2/0 6p  71s L 6   |   2/0 2p  75s L 7   |   2/0 3p  86s L 7 
 5 Orchard Maze          3/1 3p 107s L 7   |   1/0 4p 161s L 7   |   1/0 3p 133s L 7 
 6 Melon Camp            4/0 10p 134s L 9 +4  |   4/0 9p 156s L10 +3  |   4/0 8p 178s L10 +3
 7 Shifting Sands        2/0 4p  87s L10   |   1/0 4p  90s L10   |   2/1 5p 100s L10 
 8 Lost Caravan          3/0 5p 109s L11   |   3/0 6p 140s L11   |   7/3 4p 101s L12 
 9 Bandit Hideout        2/0 3p  93s L12   |   2/0 3p 130s L12   |   2/1 1p 128s L13 
10 Sandstorm Pit         9/5 3p  72s L15   |   3/1 2p  65s L13   |   1/0 5p  90s L13 
11 Buried Road           4/2 4p 136s L16   |   2/0 1p 175s L14   |   2/0 9p 155s L14 
12 Citrus Fort           1/0 13p 157s L16 +6  |   3/0 7p 179s L15 +1  |   4/1 10p 208s L15 +4
13 Canyon Mouth          2/1 8p  80s L17   |   2/0 3p 105s L16   |   4/0 5p  81s L16 
14 Quarry Prisoners      2/1 7p 154s L18   |   3/0 1p 183s L17   |   2/0 7p 108s L17 
15 Echo Cliffs           2/1 7p 161s L19   |   2/0 2p 127s L18   |   3/0 8p 132s L18 
16 The Rockfall          2/1 8p 102s L19   |   3/1 2p  76s L19   |   8/4 4p  80s L20 
17 Deep Gorge            5/2 4p 215s L21   |   3/0 2p 148s L20   |   2/1 3p 121s L21 
18 Carrot Stronghold     1/0 13p 214s L21 +6  |   2/0 7p 157s L21   |   2/1 10p 203s L22 +3
19 Wet Fields            1/0 9p 141s L22   |   1/0 3p 121s L22   |   7/4 11p 118s L25 
20 Flooded Village       1/0 0p 101s L23   |   1/0 2p 122s L23   |   1/0 4p  94s L26 
21 Spear Hills           5/3 6p 129s L26   |   1/0 5p 150s L24   |   1/0 11p 159s L27 
22 Eye of the Storm      1/0 5p  65s L27   |   1/0 2p  91s L25   |   1/0 1p  77s L28 
23 Broken Watchtowers    2/1 2p 131s L28   |   1/0 8p 159s L26   |   5/3 6p 157s L30 
24 Pepper Barracks       2/1 6p  91s L29 +4  |   4/1 5p 109s L29   |   1/0 12p 187s L30 +3
25 Moonlit Approach      1/0 7p 103s L30   |   1/0 5p 108s L30   |   1/0 4p 106s L31 
26 The Dungeons          1/0 2p  95s L31   |   1/0 1p 105s L31   |   4/2 9p 152s L33 
27 Captains' Court       1/0 0p 121s L32   |   4/2 6p 153s L34   |   4/2 4p 143s L35 
28 Outer Wall            1/0 2p  66s L33   |   1/0 5p  83s L34   |   1/0 2p  73s L35 
29 Inner Keep            1/0 1p 165s L34   |   2/1 8p 175s L35   |   1/0 3p 163s L36 
30 Overlord's Hall       1/0 9p 204s L35 +4  |   5/3 13p 165s L38 +3  |   1/0 8p 172s L37 +1

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 1 1
 1 The Broken Bridge     2/1 5p 195s L 2   |   2/1 4p 236s L 2   |   3/2 0p 153s L 3 
 2 Date Palm Groves      3/1 2p 174s L 5   |   2/0 0p 183s L 4   |   1/0 5p 242s L 4 
 3 Reed Marsh            1/0 0p 137s L 5   |   1/0 0p 207s L 5   |   1/0 0p 216s L 6 
 4 The Old Mill          2/0 2p  68s L 7   |   2/0 3p  90s L 6   |   1/0 0p  84s L 6 
 5 Orchard Maze          1/0 2p 161s L 7   |   2/0 2p 249s L 8   |   2/0 0p 234s L 8 
 6 Melon Camp            4/0 8p 178s L 9 +8  |   3/0 8p 203s L 9 +3  |   4/0 7p 267s L10 +4
 7 Shifting Sands        3/0 0p 112s L10   |   2/0 5p 145s L10   |   1/0 3p 135s L10 
 8 Lost Caravan          2/0 1p 142s L11   |   2/0 1p 160s L11   |   3/0 2p 151s L11 
 9 Bandit Hideout        2/0 0p 133s L12   |   2/0 0p 115s L12   |   2/0 0p 177s L12 
10 Sandstorm Pit         3/0 3p  58s L13   |   3/0 1p  61s L13   |   2/0 0p  62s L13 
11 Buried Road           3/0 3p 149s L14   |   2/0 3p 144s L14   |   4/1 0p 186s L15 
12 Citrus Fort           3/0 8p 148s L15 +4  |   2/0 6p 146s L15 +1  |   1/0 9p 233s L15 +2
13 Canyon Mouth          3/0 7p 120s L16   |   4/0 2p  98s L16   |   3/0 3p 168s L16 
14 Quarry Prisoners      2/0 1p 148s L17   |   2/0 3p 131s L17   |   2/0 4p 184s L17 
15 Echo Cliffs           3/0 7p 193s L18   |   3/0 6p 158s L18   |   2/0 2p 226s L18 
16 The Rockfall         12/7 5p  86s L21   |   3/1 1p  92s L19   |   3/0 2p 139s L19 
17 Deep Gorge            1/0 9p 209s L22   |   3/0 5p 181s L20   |   4/0 3p 189s L20 
18 Carrot Stronghold     7/4 14p 210s L23 +6  |   2/0 5p 186s L21 +4  |   2/0 6p 193s L21 +2
19 Wet Fields            1/0 4p 112s L24   |   1/0 8p 151s L22   |   1/0 0p 144s L22 
20 Flooded Village       1/0 7p 128s L25   |   1/0 5p 139s L23   |   1/0 0p 154s L23 
21 Spear Hills           1/0 8p 154s L26   |   2/1 4p 179s L25   |   1/0 1p 198s L24 
22 Eye of the Storm      5/3 2p  76s L28   |   1/0 4p  72s L25   |   1/0 0p  98s L25 
23 Broken Watchtowers    1/0 6p 216s L29   |   1/0 7p 181s L26   |   1/0 3p 211s L26 
24 Pepper Barracks       4/2 10p 114s L31 +1  |   2/0 12p 203s L28 +2  |   3/0 12p 300s L28 +8
25 Moonlit Approach      1/0 5p 146s L31   |   1/0 9p 125s L29   |   1/0 2p 141s L29 
26 The Dungeons          1/0 6p 141s L32   |   2/1 5p 183s L30   |   1/0 5p 180s L30 
27 Captains' Court       4/2 3p 157s L34   |   1/0 3p 168s L31   |   1/0 0p 183s L31 
28 Outer Wall            2/1 2p  74s L35   |   1/0 1p  82s L32   |   1/0 0p  90s L31 
29 Inner Keep            1/0 5p 194s L36   |   1/0 8p 226s L33   |   2/1 1p 219s L34 
30 Overlord's Hall       2/1 9p 195s L37 +5  |   1/0 17p 277s L34 +11  |   1/0 11p 301s L35 +6

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     1/0 3p 192s L 2   |   1/0 1p 214s L 2   |   1/0 3p 194s L 2 
 2 Date Palm Groves      3/1 4p 138s L 5   |   2/0 4p 205s L 4   |   2/0 7p 266s L 4 
 3 Reed Marsh            1/0 5p 102s L 6   |   1/0 0p 175s L 5   |   1/0 0p 224s L 5 
 4 The Old Mill          1/0 1p  85s L 6   |   3/1 2p 101s L 7   |   2/0 0p 122s L 6 
 5 Orchard Maze          2/0 0p 198s L 7   |   1/0 2p 237s L 8   |   2/0 1p 250s L 8 
 6 Melon Camp            4/0 8p 151s L 9 +3  |   3/0 22p 533s L 9 +18  |   3/0 13p 421s L 9 +5
 7 Shifting Sands        2/0 5p 130s L10   |   2/0 2p 113s L10   |   2/0 4p 168s L10 
 8 Lost Caravan          3/1 2p 128s L12   |   2/0 7p 177s L11   |   3/1 6p 210s L12 
 9 Bandit Hideout        1/0 4p 106s L12   |   2/0 4p 170s L12   |   2/1 1p 182s L12 
10 Sandstorm Pit         7/2 0p  72s L14   |   2/0 4p 115s L13   |   2/0 0p 100s L13 
11 Buried Road           1/0 1p 211s L14   |   3/0 4p 214s L14   |   3/0 2p 213s L14 
12 Citrus Fort           2/0 8p 138s L15 +1  |   2/0 8p 225s L15 +2  |   3/0 10p 227s L15 +2
13 Canyon Mouth          2/0 2p  98s L16   |   3/0 4p 125s L16   |   3/0 0p 115s L16 
14 Quarry Prisoners      3/0 4p 136s L17   |   2/0 0p 181s L17   |   3/0 0p 170s L17 
15 Echo Cliffs           2/0 2p 162s L18   |   3/0 9p 182s L18   |   3/0 2p 183s L18 
16 The Rockfall          3/0 3p  97s L19   |   3/1 3p 101s L19   |   3/1 1p 106s L19 
17 Deep Gorge            2/0 4p 176s L20   |   4/1 4p 205s L21   |   3/0 3p 221s L20 
18 Carrot Stronghold     2/0 13p 235s L21 +6  |   4/2 13p 277s L22 +6  |   2/0 15p 320s L21 +2
19 Wet Fields            1/0 5p 140s L22   |   1/0 9p 178s L23   |   1/0 1p 199s L22 
20 Flooded Village       1/0 5p 139s L23   |   1/0 6p 161s L24   |   1/0 3p 175s L23 
21 Spear Hills           1/0 9p 161s L24   |   2/1 8p 176s L25   |   1/0 1p 230s L24 
22 Eye of the Storm      1/0 5p  91s L25   |   1/0 4p  92s L26   |   1/0 0p 100s L25 
23 Broken Watchtowers    2/1 6p 205s L27   |   2/1 8p 212s L27   |   2/1 1p 222s L27 
24 Pepper Barracks       1/0 26p 328s L28 +21  |   1/0 10p 111s L27 +6  |   1/0 9p 126s L27 +5
25 Moonlit Approach      1/0 5p 155s L28   |   1/0 8p 149s L28   |   1/0 6p 171s L28 
26 The Dungeons          1/0 4p 192s L29   |   2/1 5p 163s L30   |   1/0 2p 190s L29 
27 Captains' Court       1/0 3p 181s L31   |   1/0 3p 173s L31   |   1/0 2p 167s L30 
28 Outer Wall            2/1 6p 117s L32   |   1/0 2p 101s L32   |   1/0 0p  81s L31 
29 Inner Keep            1/0 6p 231s L34   |   1/0 9p 218s L33   |   2/1 6p 199s L34 
30 Overlord's Hall       1/0 23p 519s L35 +11  |   1/0 11p 301s L34 +4  |   1/0 8p 288s L35 +2

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     2/1 4p 127s L 3   |   5/4 3p 108s L 3   |   2/1 8p 195s L 2 
 2 Date Palm Groves      2/1 0p 152s L 5   |   2/1 4p 144s L 5   |   3/1 1p 191s L 5 
 3 Reed Marsh            1/0 0p 145s L 6   |   1/0 1p 137s L 5   |   1/0 4p 156s L 6 
 4 The Old Mill          1/0 1p 123s L 6   |   2/0 1p 114s L 7   |   1/0 3p 122s L 6 
 5 Orchard Maze          2/0 7p 205s L 8   |   1/0 3p 209s L 8   |   2/0 3p 224s L 8 
 6 Melon Camp            3/0 13p 351s L 9 +7  |   3/0 11p 432s L10 +1  |   3/0 13p 337s L 9 +5
 7 Shifting Sands        2/0 0p 146s L10   |   1/0 3p 138s L10   |   3/1 2p 132s L11 
 8 Lost Caravan          3/0 5p 201s L11   |   3/0 2p 135s L11   |   1/0 5p 114s L11 
 9 Bandit Hideout        2/0 1p 243s L12   |   2/0 3p 128s L12   |   3/0 7p 152s L12 
10 Sandstorm Pit         2/0 6p 125s L13   |   5/2 3p  75s L14   |   2/0 2p 106s L13 
11 Buried Road           3/0 4p 305s L14   |   1/0 5p 200s L14   |   3/0 4p 259s L14 
12 Citrus Fort           2/0 12p 395s L15 +4  |   3/1 10p 248s L15 +1  |   3/1 10p 318s L15 +3
13 Canyon Mouth          4/1 3p 216s L17   |   4/0 3p  87s L16   |   3/0 1p 107s L16 
14 Quarry Prisoners      1/0 6p 312s L17   |   3/0 4p 156s L17   |   3/0 2p 158s L17 
15 Echo Cliffs           2/0 5p 314s L18   |   2/0 4p 148s L18   |   3/0 1p 161s L18 
16 The Rockfall          2/0 4p 113s L19   |   3/0 2p  90s L19   |   3/1 0p  95s L19 
17 Deep Gorge            3/0 3p 215s L20   |   3/0 3p 169s L20   |   3/0 4p 170s L20 
18 Carrot Stronghold     2/0 12p 325s L21 +3  |   3/0 5p 156s L21   |   3/0 9p 402s L21 
19 Wet Fields            1/0 3p 159s L22   |   1/0 2p 118s L22   |   1/0 2p 107s L22 
20 Flooded Village       1/0 2p 157s L23   |   1/0 2p 109s L23   |   1/0 0p 108s L23 
21 Spear Hills           1/0 2p 178s L24   |   1/0 4p 134s L24   |   1/0 0p 155s L24 
22 Eye of the Storm      2/1 2p 118s L26   |   1/0 4p  79s L25   |   1/0 0p  82s L24 
23 Broken Watchtowers    1/0 2p 248s L27   |   2/1 9p 131s L26   |   2/0 0p 174s L26 
24 Pepper Barracks       1/0 7p 371s L27 +1  |   3/1 18p 243s L28 +5  |   2/0 5p 371s L28 +1
25 Moonlit Approach      1/0 4p 245s L28   |   2/1 5p 117s L29   |   1/0 0p 130s L29 
26 The Dungeons          4/2 1p 224s L31   |   2/1 5p 130s L31   |   1/0 1p 142s L30 
27 Captains' Court       1/0 2p 243s L32   |   1/0 1p 139s L32   |   1/0 2p 157s L31 
28 Outer Wall            1/0 1p 149s L33   |   1/0 1p  82s L33   |   1/0 1p  77s L32 
29 Inner Keep            1/0 0p 174s L34   |   1/0 1p 180s L34   |   1/0 5p 222s L33 
30 Overlord's Hall       1/0 8p 249s L35 +1  |   1/0 8p 231s L35   |   1/0 5p 375s L34 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 2
 1 The Broken Bridge     2/1 2p  82s L 2   |   2/1 7p 143s L 2   |   2/1 11p 145s L 2 
 2 Date Palm Groves      3/1 4p 115s L 5   |   3/1 10p 140s L 5   |   2/0 5p 170s L 4 
 3 Reed Marsh            1/0 5p  98s L 5   |   1/0 6p  99s L 6   |   1/0 0p 118s L 6 
 4 The Old Mill          2/0 1p  76s L 7   |   4/2 2p  79s L 8   |   1/0 1p  82s L 6 
 5 Orchard Maze          1/0 4p 159s L 7   |   1/0 4p 121s L 8   |   2/0 0p 165s L 8 
 6 Melon Camp            4/0 12p 235s L 9 +7  |   2/0 7p 180s L 9 +8  |   4/0 7p 139s L 9 +3
 7 Shifting Sands        3/1 5p 114s L10   |   2/0 3p  90s L10   |   2/0 3p  99s L10 
 8 Lost Caravan          3/1 5p 162s L11   |   3/0 1p 141s L11   |   5/2 0p 128s L12 
 9 Bandit Hideout        2/0 4p 135s L12   |   2/0 1p 106s L12   |   2/1 3p 135s L13 
10 Sandstorm Pit         2/0 3p  81s L13   |   2/0 5p  63s L13   |   4/2 4p 104s L13 
11 Buried Road           2/0 4p 149s L14   |   2/0 5p 151s L14   |   3/1 3p 179s L15 
12 Citrus Fort           2/0 9p 210s L15 +3  |   3/0 8p 174s L15 +4  |   1/0 11p 211s L15 +4
13 Canyon Mouth          3/0 7p 136s L16   |   6/2 7p 105s L17   |  13/6 6p 104s L18 
14 Quarry Prisoners      3/0 6p 170s L17   |   1/0 6p 130s L17   |   4/2 5p 143s L19 
15 Echo Cliffs           3/0 3p 141s L18   |   3/1 8p 143s L18   |   2/1 0p 130s L20 
16 The Rockfall          3/1 1p  87s L19   |   6/3 3p  58s L20   |   2/1 1p  81s L20 
17 Deep Gorge            3/0 4p 153s L20   |   2/1 6p 120s L21   |   1/0 1p 144s L21 
18 Carrot Stronghold     3/0 12p 199s L21 +5  |   1/0 10p 189s L21 +4  |   1/0 7p 198s L22 +4
19 Wet Fields            1/0 3p 108s L22   |   1/0 6p 124s L22   |   1/0 2p 163s L22 
20 Flooded Village       1/0 2p  93s L23   |   1/0 2p  67s L23   |   4/2 1p 152s L25 
21 Spear Hills           1/0 3p 134s L24   |   1/0 4p  88s L24   |   1/0 4p 160s L26 
22 Eye of the Storm      1/0 1p  67s L25   |   1/0 3p  52s L25   |   1/0 2p  85s L27 
23 Broken Watchtowers    1/0 7p 141s L26   |   5/3 2p  97s L27   |   1/0 8p 162s L28 
24 Pepper Barracks       3/1 11p 143s L27 +1  |   1/0 8p  64s L27 +3  |   2/1 12p 256s L29 +6
25 Moonlit Approach      1/0 6p 106s L28   |   1/0 8p  89s L28   |   5/3 4p 130s L30 
26 The Dungeons          1/0 4p 128s L29   |   1/0 2p 122s L29   |   1/0 5p 104s L31 
27 Captains' Court       1/0 5p 129s L31   |   1/0 2p 118s L30   |   1/0 0p 135s L32 
28 Outer Wall            1/0 4p  74s L32   |   1/0 0p  57s L31   |   1/0 0p  72s L33 
29 Inner Keep            1/0 7p 141s L33   |   2/1 4p 142s L33   |   1/0 2p 146s L34 
30 Overlord's Hall       1/0 11p 210s L34 +6  |   2/1 11p 265s L34 +7  |   1/0 8p 233s L35 +4
```
