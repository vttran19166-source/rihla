# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, uses gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.13.0), with a hard melon, no stuns on leaders and ten words to stand up again:** the 30 maps take 43 to 88 visits (on average 54), of which about 10 are lost. All 450 maps were beaten. The bot always answers its ten words, so it never loses a fight with an awake leader; the number after a plus counts how often it had to stand up again. At Melon Camp, alone and with ordinary equipment, that is 1 to 8 times, and 18 times for one Heavy Swordsman; at the other leaders almost never.

**The melon and better equipment,** 24 fights each at hero level 9 with 1,000 power, only the leader on the map. "Never" does not dodge at all, "often" reacts to 60% of the hits. Each cell: seconds, part of the time the leader was stunned or dizzy, how often everyone was down.

| Heroes | Dodges | 0.11.1 | 0.13.0 |
|---|---|---|---|
| Swordsman | never | 35, 14%, 0 | 143, 2%, 3.5 |
| Swordsman | often | 35, 14%, 0 | 118, 2%, 1.7 |
| Heavy Swordsman | never | 91, 25%, 0 | 239, 1%, 8.2 |
| Heavy Swordsman | often | 100, 21%, 0 | 287, 1%, 3.9 |
| Heavy Swordsman and Swordsman | never | 41, 34%, 0 | 178, 2%, 2.8 |
| Heavy Swordsman and Swordsman | often | 43, 31%, 0 | 175, 1%, 0.7 |
| Four different classes | never | 31, 41%, 0 | 156, 2%, 0.1 |
| Four different classes | often | 32, 39%, 0 | 124, 2%, 0 |

A plain hit of the melon takes 28% to 54% of the health of the bot's heroes of level 9, a stomp 39% to 75%.

**In 0.11.0, with rare weapons, weapons tied to maps and abilities on every Rare weapon:** the 30 maps take 43 to 81 visits (on average 54; 0.10.0: 53), of which about 11 are lost (0.10.0: 11). All 450 maps were beaten. The most for one map was 16 visits: a normal Support at Wet Fields. Support lost more than before in this table; six more stories with a normal player lost 12 each (0.10.0: 9), so part of it is chance. The strength of raiders did not change.

**The rare types** were compared with the others of their class in 45 to 63 games each on Wet Fields, Broken Watchtowers and The Dungeons, with the same armor. They win about as often as the ordinary ones (Double blade 25 of 45, the others of the class 21 to 24; Javelins 20 of 45, others 19 to 32; Chain ball 20 of 63, others 22 to 25; Shepherd's crook 21 of 63, others 24 to 35). Twin sickles were the best of the Assassin (38 of 63, others 26 to 34); their cuts were made 8% weaker after that.

**In 0.10.0, with a trick for every raider and new leaders:** the 30 maps took 44 to 89 visits (on average 53; 0.9.0: 50), of which about 11 were lost (0.9.0: 9). All 450 maps were beaten. The most for one map was 26 visits: a slow Swordsman at Wet Fields. That map is hard for slow players who fight up close, but not because of the tricks: in 20 tries each, a slow Swordsman now wins it 10 times (0.9.0: 3) and a slow Assassin 9 times (0.9.0: 8). Raiders have 2% more health and 1% more damage than in 0.9.0. In 0.9.0 the 30 maps took 44 to 62 visits (on average 50; 0.8.2: 52) of about two minutes each for the bot, of which about 9 are lost (0.8.2: 9). The most for one map was 14 visits. All 450 maps were beaten. The bot also builds the camp, harvests, sends companions out and takes the lessons (it always knows the words). Raiders have 2.5% more health and damage and from level 12 on a level asks up to 5% more experience, to make up for that.

**Classes.** Lost maps per story, average of three players. Before, the Heavy Swordsman was the toughest and also hit as fast as the others. Now his blows take 60% longer and most of them stun.

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 |
|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 15 |
| Archer | 10 | 6 | 11 | 10 | 13 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 6 |
| Support | 9 | 6 | 10 | 23 | 13 |
| Assassin | 11 | 10 | 9 | 7 | 4 |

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

**Aim:** a first map to learn on; one or two visits to older maps now and then, more before a leader; potions needed from the second map; a lost try in every region and more in the last two, but no map that stays closed. The hero ends the story near level 35.

**Known:** gold is short in the first two regions. Later the camp gives it a purpose: all four places together cost about 200,000 gold, more than one journey brings, so there is a choice to make.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet. Parties are only covered by rule tests, not by this table.

Each cell: visits until the map was beaten (with those to older maps) / how many times this map was lost, potions in the last try, seconds, level after the map, and after a plus how often the hero stood up again with ten words.

```
Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     2/1 6p 116s L 2   |   4/3 6p 104s L 3   |   2/1 1p 100s L 2 
 2 Date Palm Groves      2/0 4p 130s L 5   |   1/0 8p 147s L 5   |   2/0 3p 160s L 4 
 3 Reed Marsh            1/0 3p  95s L 5   |   1/0 7p 104s L 5   |   1/0 2p 115s L 5 
 4 The Old Mill          2/0 6p  71s L 6   |   2/0 2p  75s L 7   |   2/0 3p  86s L 7 
 5 Orchard Maze          3/1 3p 107s L 7   |   1/0 4p 161s L 7   |   1/0 3p 133s L 7 
 6 Melon Camp            4/0 10p 134s L 9 +4  |   4/0 9p 156s L10 +3  |   4/0 8p 178s L10 +3
 7 Shifting Sands        1/0 1p  89s L10   |   1/0 3p 103s L10   |   1/0 5p  95s L10 
 8 Lost Caravan          1/0 1p  94s L11   |   1/0 0p 105s L11   |   1/0 3p  84s L11 
 9 Bandit Hideout        1/0 4p 108s L12   |   1/0 5p 156s L12   |   1/0 7p 132s L12 
10 Sandstorm Pit         1/0 2p  51s L12   |   1/0 2p  68s L12   |   2/1 1p  72s L12 
11 Buried Road           2/0 1p 121s L14   |   2/0 5p 148s L14   |   2/0 0p 146s L14 
12 Citrus Fort           3/0 2p  92s L15   |   3/0 1p 113s L15   |   3/0 1p  88s L16 
13 Canyon Mouth          1/0 0p  62s L16   |   1/0 0p  75s L16   |   1/0 1p  81s L16 
14 Quarry Prisoners      1/0 3p  85s L17   |   1/0 1p 127s L17   |   1/0 1p  94s L17 
15 Echo Cliffs           1/0 6p 108s L18   |   1/0 3p 131s L18   |   1/0 1p 128s L18 
16 The Rockfall          1/0 4p  73s L19   |   2/1 1p  65s L19   |   1/0 0p  81s L19 
17 Deep Gorge            2/1 7p 108s L20   |   1/0 4p 106s L20   |   1/0 1p 103s L19 
18 Carrot Stronghold     3/0 8p  80s L22   |   3/0 7p 128s L21   |   3/0 1p 124s L22 
19 Wet Fields            4/2 6p  91s L24   |   5/3 9p 142s L24   |   1/0 3p 129s L23 
20 Flooded Village       1/0 4p 112s L25   |   2/1 7p 132s L25   |   1/0 6p 140s L23 
21 Spear Hills           1/0 8p 119s L26   |   7/4 4p 144s L29   |   2/1 5p 168s L25 
22 Eye of the Storm      4/2 3p  60s L28   |   2/1 1p  57s L29   |   1/0 4p  71s L26 
23 Broken Watchtowers    1/0 7p 113s L29   |   1/0 2p 137s L30   |   1/0 6p 180s L27 
24 Pepper Barracks       1/0 7p 106s L30   |   1/0 3p 112s L30 +1  |   1/0 0p  27s L27 
25 Moonlit Approach      1/0 9p  99s L30   |   1/0 4p 100s L31   |   1/0 7p 112s L28 
26 The Dungeons          1/0 8p  88s L31   |   2/1 4p 149s L32   |   2/1 6p 128s L30 
27 Captains' Court       7/4 9p 111s L34   |   2/1 2p 154s L33   |   1/0 4p 166s L31 
28 Outer Wall            4/2 3p  70s L36   |   1/0 1p  81s L34   |   1/0 3p  82s L32 
29 Inner Keep            7/4 5p 113s L38   |   4/2 6p 158s L37   |   5/3 6p 166s L36 
30 Overlord's Hall       2/1 4p  84s L38   |   2/1 3p 118s L37   |   2/1 1p 111s L36 

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 3 1 1
 1 The Broken Bridge     2/1 5p 195s L 2   |   2/1 4p 236s L 2   |   3/2 0p 153s L 3 
 2 Date Palm Groves      3/1 2p 174s L 5   |   2/0 0p 183s L 4   |   1/0 5p 242s L 4 
 3 Reed Marsh            1/0 0p 137s L 5   |   1/0 0p 207s L 5   |   1/0 0p 216s L 6 
 4 The Old Mill          2/0 2p  68s L 7   |   2/0 3p  90s L 6   |   1/0 0p  84s L 6 
 5 Orchard Maze          1/0 2p 161s L 7   |   2/0 2p 249s L 8   |   2/0 0p 234s L 8 
 6 Melon Camp            4/0 8p 178s L 9 +8  |   3/0 8p 203s L 9 +3  |   4/0 7p 267s L10 +4
 7 Shifting Sands        1/0 1p 121s L10   |   1/0 1p 134s L10   |   1/0 0p 124s L10 
 8 Lost Caravan          1/0 1p 118s L10   |   1/0 0p 111s L11   |   1/0 0p 122s L11 
 9 Bandit Hideout        1/0 1p 110s L11   |   1/0 0p 135s L12   |   1/0 0p 146s L12 
10 Sandstorm Pit         3/0 1p  67s L12   |   1/0 0p  58s L12   |   1/0 0p  58s L12 
11 Buried Road           2/0 0p 154s L14   |   2/0 0p 179s L14   |   3/0 0p 149s L14 
12 Citrus Fort           3/0 1p  97s L16   |   3/0 2p 116s L15   |   3/0 0p 110s L15 
13 Canyon Mouth          1/0 2p  94s L16   |   1/0 1p 114s L16   |   1/0 0p 107s L16 
14 Quarry Prisoners      1/0 2p 123s L17   |   1/0 1p 156s L17   |   1/0 0p 125s L17 
15 Echo Cliffs           1/0 1p 154s L18   |   1/0 1p 172s L18   |   1/0 0p 167s L18 
16 The Rockfall          1/0 1p  83s L18   |   2/1 0p  85s L19   |   1/0 0p  93s L19 
17 Deep Gorge            2/0 0p 183s L20   |   1/0 5p 178s L19   |   1/0 0p 162s L20 
18 Carrot Stronghold     3/0 1p 153s L22   |   3/0 3p 156s L22   |   3/0 0p 175s L22 
19 Wet Fields            1/0 5p 158s L23   |   1/0 3p 144s L23   |   1/0 0p 176s L23 
20 Flooded Village       8/5 3p 189s L27   |   1/0 4p 151s L24   |   1/0 1p 200s L24 
21 Spear Hills           1/0 4p 185s L28   |   1/0 1p 172s L24   |   1/0 0p 203s L25 
22 Eye of the Storm      7/4 3p  93s L30   |   1/0 3p  85s L25   |   1/0 1p 105s L25 
23 Broken Watchtowers   11/7 5p 228s L32   |   1/0 5p 205s L26   |   2/1 2p 250s L27 
24 Pepper Barracks       2/1 6p 147s L33   |   2/0 3p 168s L27   |   1/0 0p  38s L27 
25 Moonlit Approach      7/4 4p 136s L34   |   1/0 6p 160s L28   |   4/2 3p 135s L30 
26 The Dungeons          1/0 1p 148s L35   |   1/0 7p 203s L29   |   1/0 0p 115s L30 
27 Captains' Court       1/0 7p 169s L35   |   1/0 0p 174s L30   |   1/0 0p 156s L31 
28 Outer Wall            7/4 3p  83s L37   |   1/0 2p  87s L31   |   1/0 0p  82s L32 
29 Inner Keep            4/2 5p 230s L38   |   1/0 3p 221s L33   |   1/0 0p 198s L34 
30 Overlord's Hall       5/3 5p 134s L39 +1  |   2/1 4p 151s L34   |   1/0 1p 179s L35 

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 1 1
 1 The Broken Bridge     1/0 3p 192s L 2   |   1/0 1p 214s L 2   |   1/0 3p 194s L 2 
 2 Date Palm Groves      3/1 4p 138s L 5   |   2/0 4p 205s L 4   |   2/0 7p 266s L 4 
 3 Reed Marsh            1/0 5p 102s L 6   |   1/0 0p 175s L 5   |   1/0 0p 224s L 5 
 4 The Old Mill          1/0 1p  85s L 6   |   3/1 2p 101s L 7   |   2/0 0p 122s L 6 
 5 Orchard Maze          2/0 0p 198s L 7   |   1/0 2p 237s L 8   |   2/0 1p 250s L 8 
 6 Melon Camp            4/0 8p 151s L 9 +3  |   3/0 22p 533s L 9 +18  |   3/0 13p 421s L 9 +5
 7 Shifting Sands        1/0 3p 125s L10   |   1/0 1p 142s L10   |   1/0 0p 154s L10 
 8 Lost Caravan          1/0 0p 119s L11   |   1/0 1p 132s L11   |   1/0 0p 160s L11 
 9 Bandit Hideout        2/1 3p 152s L12   |   1/0 5p 160s L12   |   1/0 4p 251s L11 
10 Sandstorm Pit         1/0 3p  78s L12   |   1/0 2p 100s L12   |   2/0 0p 107s L12 
11 Buried Road           2/0 1p 183s L14   |   2/0 0p 231s L14   |   2/0 2p 224s L14 
12 Citrus Fort           3/0 4p 153s L15   |   3/0 1p 124s L15   |   3/0 3p 193s L15 
13 Canyon Mouth          1/0 1p  98s L16   |   1/0 0p 102s L16   |   1/0 0p 108s L16 
14 Quarry Prisoners      1/0 3p 118s L17   |   1/0 1p 126s L17   |   1/0 1p 158s L17 
15 Echo Cliffs           1/0 7p 164s L18   |   1/0 0p 149s L18   |   1/0 1p 178s L18 
16 The Rockfall          1/0 4p 121s L18   |   2/1 0p  94s L19   |   1/0 2p 100s L18 
17 Deep Gorge            2/0 1p 149s L20   |   1/0 2p 141s L19   |   2/0 1p 185s L20 
18 Carrot Stronghold     3/0 0p 185s L22   |   3/0 3p 197s L21   |   3/0 2p 152s L22 
19 Wet Fields            1/0 2p 171s L23   |   1/0 6p 141s L22   |   1/0 2p 186s L22 
20 Flooded Village       1/0 5p 181s L24   |   1/0 2p 126s L23   |   1/0 4p 176s L23 
21 Spear Hills           1/0 0p 166s L24   |   1/0 5p 157s L24   |   1/0 1p 213s L24 
22 Eye of the Storm      1/0 5p 109s L25   |   2/1 3p  80s L26   |   1/0 2p 136s L25 
23 Broken Watchtowers    2/1 7p 253s L27   |   1/0 9p 202s L27   |   1/0 4p 255s L26 
24 Pepper Barracks       1/0 5p  76s L27   |   1/0 3p  33s L27   |   2/0 4p 188s L28 
25 Moonlit Approach      4/2 3p 135s L29   |   2/1 8p 129s L28   |   1/0 3p 176s L29 
26 The Dungeons          4/2 7p 143s L32   |   1/0 8p 164s L29   |   1/0 5p 219s L30 
27 Captains' Court       2/1 2p 170s L33   |   1/0 7p 164s L31   |   1/0 6p 207s L30 
28 Outer Wall            1/0 5p 106s L33   |   1/0 5p  89s L31   |   1/0 2p 123s L31 
29 Inner Keep            8/5 4p 212s L37   |   1/0 8p 227s L33   |   1/0 4p 302s L33 
30 Overlord's Hall       1/0 1p 139s L37   |   1/0 6p 154s L34   |   1/0 8p 245s L34 +1

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 2 1
 1 The Broken Bridge     2/1 4p 127s L 3   |   5/4 3p 108s L 3   |   2/1 8p 195s L 2 
 2 Date Palm Groves      2/1 0p 152s L 5   |   2/1 4p 144s L 5   |   3/1 1p 191s L 5 
 3 Reed Marsh            1/0 0p 145s L 6   |   1/0 1p 137s L 5   |   1/0 4p 156s L 6 
 4 The Old Mill          1/0 1p 123s L 6   |   2/0 1p 114s L 7   |   1/0 3p 122s L 6 
 5 Orchard Maze          2/0 7p 205s L 8   |   1/0 3p 209s L 8   |   2/0 3p 224s L 8 
 6 Melon Camp            3/0 13p 351s L 9 +7  |   3/0 11p 432s L10 +1  |   3/0 13p 337s L 9 +5
 7 Shifting Sands        1/0 1p 156s L10   |   1/0 1p 147s L10   |   1/0 2p 150s L10 
 8 Lost Caravan          1/0 2p 141s L11   |   1/0 0p 111s L11   |   1/0 0p 122s L11 
 9 Bandit Hideout        1/0 0p 239s L11   |   1/0 1p 150s L11   |   1/0 0p 153s L12 
10 Sandstorm Pit         2/0 0p 119s L13   |   2/0 1p  73s L12   |   1/0 1p 113s L12 
11 Buried Road           1/0 2p 287s L13   |   2/0 0p 183s L14   |   2/0 2p 242s L14 
12 Citrus Fort           4/0 2p 250s L16   |   3/0 1p 149s L15   |   4/0 0p 154s L15 
13 Canyon Mouth          1/0 2p 156s L16   |   1/0 0p  96s L16   |   1/0 0p 138s L16 
14 Quarry Prisoners      1/0 0p 228s L17   |   1/0 2p 138s L17   |   1/0 2p 186s L17 
15 Echo Cliffs           1/0 1p 252s L18   |   1/0 1p 147s L18   |   1/0 2p 207s L18 
16 The Rockfall          1/0 1p 173s L19   |   1/0 1p  95s L18   |   1/0 0p 101s L19 
17 Deep Gorge            1/0 2p 268s L20   |   2/0 1p 180s L20   |   1/0 0p 187s L19 
18 Carrot Stronghold     3/0 2p 132s L22   |   3/0 2p 124s L21   |   3/0 0p 122s L22 
19 Wet Fields            1/0 7p 150s L23   |   2/1 7p 177s L23   |   1/0 2p 159s L23 
20 Flooded Village       2/1 6p 138s L24   |   2/1 3p 112s L25   |   1/0 3p 157s L23 
21 Spear Hills           1/0 4p 153s L25   |   5/3 0p 143s L27   |   1/0 3p 192s L24 
22 Eye of the Storm      1/0 2p  70s L26   |   2/1 2p  76s L28   |   1/0 1p 102s L25 
23 Broken Watchtowers    1/0 6p 154s L27   |  10/6 4p 123s L31   |   1/0 9p 237s L26 
24 Pepper Barracks       1/0 1p  33s L27   |   1/0 0p  36s L32   |   2/0 4p 188s L28 
25 Moonlit Approach      2/1 4p 121s L29   |   4/2 9p 123s L33   |   4/2 7p 136s L30 
26 The Dungeons          1/0 8p 153s L30   |   1/0 4p 151s L33   |   1/0 2p 139s L31 
27 Captains' Court       1/0 9p 136s L30   |   5/3 6p 181s L35   |   1/0 1p 184s L32 
28 Outer Wall            1/0 5p  88s L31   |   5/3 5p  66s L36   |   1/0 2p  98s L33 
29 Inner Keep            7/4 8p 296s L35   |   2/1 8p 190s L37   |   1/0 4p 250s L34 
30 Overlord's Hall       1/0 5p 207s L36 +1  |   2/1 2p 124s L38   |   1/0 5p 237s L35 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     2/1 2p  82s L 2   |   2/1 7p 143s L 2   |   2/1 11p 145s L 2 
 2 Date Palm Groves      3/1 4p 115s L 5   |   3/1 10p 140s L 5   |   2/0 5p 170s L 4 
 3 Reed Marsh            1/0 5p  98s L 5   |   1/0 6p  99s L 6   |   1/0 0p 118s L 6 
 4 The Old Mill          2/0 1p  76s L 7   |   4/2 2p  79s L 8   |   1/0 1p  82s L 6 
 5 Orchard Maze          1/0 4p 159s L 7   |   1/0 4p 121s L 8   |   2/0 0p 165s L 8 
 6 Melon Camp            4/0 12p 235s L 9 +7  |   2/0 7p 180s L 9 +8  |   4/0 7p 139s L 9 +3
 7 Shifting Sands        1/0 0p 103s L10   |   1/0 2p 108s L10   |   1/0 1p  93s L10 
 8 Lost Caravan          1/0 2p 100s L11   |   1/0 0p 106s L11   |   1/0 1p 100s L11 
 9 Bandit Hideout        1/0 5p 157s L11   |   1/0 0p  92s L12   |   1/0 1p 147s L12 
10 Sandstorm Pit         2/0 1p  73s L12   |   1/0 0p  52s L12   |   1/0 0p  90s L12 
11 Buried Road           2/0 0p 142s L13   |   2/0 0p 149s L14   |   2/0 0p 178s L14 
12 Citrus Fort           3/0 1p 115s L15   |   3/0 0p  94s L15   |   3/0 1p  93s L15 
13 Canyon Mouth          1/0 0p  94s L16   |   1/0 1p  72s L16   |   1/0 1p  73s L16 
14 Quarry Prisoners      1/0 1p  77s L17   |   1/0 1p  93s L17   |   1/0 0p  96s L16 
15 Echo Cliffs           1/0 3p 100s L17   |   1/0 2p 141s L18   |   2/1 1p 118s L18 
16 The Rockfall          2/0 0p  61s L19   |   1/0 0p  75s L19   |   1/0 2p  73s L19 
17 Deep Gorge            1/0 0p  84s L19   |   1/0 1p 100s L20   |   1/0 0p 108s L20 
18 Carrot Stronghold     3/0 1p  88s L22   |   3/0 5p 128s L21   |   3/0 0p 114s L22 
19 Wet Fields            1/0 2p 128s L23   |   1/0 4p 138s L22   |   1/0 4p 129s L23 
20 Flooded Village       1/0 1p  88s L24   |   1/0 1p 110s L23   |   1/0 1p 117s L23 
21 Spear Hills           1/0 1p  94s L24   |   1/0 3p 133s L24   |   1/0 1p 159s L24 
22 Eye of the Storm      1/0 0p  59s L25   |   1/0 1p  65s L25   |   1/0 3p  91s L25 
23 Broken Watchtowers    1/0 0p 116s L26   |   4/2 1p 128s L28   |   1/0 2p 189s L26 
24 Pepper Barracks       2/0 1p  93s L28   |   1/0 5p 108s L28   |   2/0 6p 174s L28 
25 Moonlit Approach      1/0 0p  73s L29   |   2/1 8p  97s L30   |   1/0 4p 116s L28 
26 The Dungeons          1/0 0p 108s L30   |   2/1 2p 118s L31   |   1/0 5p 163s L30 
27 Captains' Court       1/0 0p 105s L30   |   1/0 1p 126s L32   |   1/0 2p 117s L30 
28 Outer Wall            1/0 0p  63s L31   |   2/1 4p  71s L33   |   1/0 0p  66s L31 
29 Inner Keep            1/0 2p 162s L33   |   1/0 1p 149s L34   |   1/0 2p 155s L33 
30 Overlord's Hall       1/0 6p 113s L34   |   1/0 4p 155s L35   |   1/0 4p 119s L34 
```
