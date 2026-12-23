# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, uses gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.11.0), with rare weapons, weapons tied to maps and abilities on every Rare weapon:** the 30 maps take 43 to 81 visits (on average 54; 0.10.0: 53), of which about 11 are lost (0.10.0: 11). All 450 maps were beaten. The most for one map was 16 visits: a normal Support at Wet Fields. Support lost more than before in this table; six more stories with a normal player lost 12 each (0.10.0: 9), so part of it is chance. The strength of raiders did not change.

**The rare types** were compared with the others of their class in 45 to 63 games each on Wet Fields, Broken Watchtowers and The Dungeons, with the same armor. They win about as often as the ordinary ones (Double blade 25 of 45, the others of the class 21 to 24; Javelins 20 of 45, others 19 to 32; Chain ball 20 of 63, others 22 to 25; Shepherd's crook 21 of 63, others 24 to 35). Twin sickles were the best of the Assassin (38 of 63, others 26 to 34); their cuts were made 8% weaker after that.

**In 0.10.0, with a trick for every raider and new leaders:** the 30 maps took 44 to 89 visits (on average 53; 0.9.0: 50), of which about 11 were lost (0.9.0: 9). All 450 maps were beaten. The most for one map was 26 visits: a slow Swordsman at Wet Fields. That map is hard for slow players who fight up close, but not because of the tricks: in 20 tries each, a slow Swordsman now wins it 10 times (0.9.0: 3) and a slow Assassin 9 times (0.9.0: 8). Raiders have 2% more health and 1% more damage than in 0.9.0. In 0.9.0 the 30 maps took 44 to 62 visits (on average 50; 0.8.2: 52) of about two minutes each for the bot, of which about 9 are lost (0.8.2: 9). The most for one map was 14 visits. All 450 maps were beaten. The bot also builds the camp, harvests, sends companions out and takes the lessons (it always knows the words). Raiders have 2.5% more health and damage and from level 12 on a level asks up to 5% more experience, to make up for that.

**Classes.** Lost maps per story, average of three players. Before, the Heavy Swordsman was the toughest and also hit as fast as the others. Now his blows take 60% longer and most of them stun.

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 |
|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 |
| Archer | 10 | 6 | 11 | 10 |
| Heavy Swordsman | 3 | 8 | 6 | 5 |
| Support | 9 | 6 | 10 | 23 |
| Assassin | 11 | 10 | 9 | 7 |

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

Each cell: visits until the map was beaten (with those to older maps) / how many times this map was lost, potions in the last try, seconds, level after the map.

```
Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     2/1 6p 116s L 2   |   4/3 6p 104s L 3   |   2/1 1p 100s L 2 
 2 Date Palm Groves      2/0 4p 130s L 5   |   1/0 8p 147s L 5   |   2/0 3p 160s L 4 
 3 Reed Marsh            1/0 3p  95s L 5   |   1/0 7p 104s L 5   |   1/0 2p 115s L 5 
 4 The Old Mill          2/0 6p  71s L 6   |   2/0 2p  75s L 7   |   2/0 3p  86s L 7 
 5 Orchard Maze          3/1 3p 107s L 7   |   1/0 4p 161s L 7   |   1/0 3p 133s L 7 
 6 Melon Camp            4/0 4p  79s L 9   |   4/0 2p  96s L 9   |   4/0 3p  82s L 9 
 7 Shifting Sands        1/0 3p  96s L10   |   1/0 1p  93s L10   |   1/0 2p  83s L10 
 8 Lost Caravan          2/1 2p  88s L11   |   1/0 0p  97s L11   |   1/0 3p  91s L11 
 9 Bandit Hideout        1/0 1p  96s L12   |   1/0 3p 136s L12   |   1/0 4p  99s L12 
10 Sandstorm Pit         1/0 2p  48s L13   |   1/0 1p  51s L13   |   1/0 4p  73s L12 
11 Buried Road           2/1 5p 138s L14   |   1/0 4p 143s L13   |   2/0 6p 138s L14 
12 Citrus Fort           2/0 3p  75s L15   |   3/0 2p 108s L15   |   3/0 2p 101s L16 
13 Canyon Mouth          1/0 2p  60s L16   |   1/0 1p  82s L16   |   1/0 0p  67s L16 
14 Quarry Prisoners      1/0 3p  84s L17   |   1/0 2p 107s L17   |   1/0 3p  87s L17 
15 Echo Cliffs           1/0 5p  90s L17   |   1/0 5p 128s L18   |   1/0 5p 135s L18 
16 The Rockfall          2/0 3p  58s L19   |   1/0 6p  89s L19   |   2/1 1p  67s L19 
17 Deep Gorge            2/1 4p 147s L20   |   1/0 5p 114s L19   |   1/0 0p  98s L20 
18 Carrot Stronghold     3/0 6p 109s L22   |   3/0 3p  88s L22   |   4/1 0p  87s L22 
19 Wet Fields            4/2 10p 138s L23   |   2/1 6p 131s L23   |   1/0 7p 110s L23 
20 Flooded Village       1/0 8p 119s L24   |   1/0 1p 118s L24   |   1/0 6p 110s L24 
21 Spear Hills           5/3 7p 108s L27   |   1/0 3p 134s L25   |   1/0 4p 131s L25 
22 Eye of the Storm      1/0 2p  68s L28   |   1/0 1p  67s L26   |   1/0 1p  83s L25 
23 Broken Watchtowers    4/2 10p 140s L30   |   1/0 10p 148s L27   |   1/0 2p 154s L26 
24 Pepper Barracks       5/3 7p  93s L31   |   1/0 0p  25s L27   |   2/0 5p 118s L28 
25 Moonlit Approach      1/0 5p  95s L32   |   1/0 11p 103s L28   |   1/0 1p  82s L29 
26 The Dungeons          1/0 7p 110s L32   |   5/3 5p 128s L32   |   1/0 3p 109s L30 
27 Captains' Court       2/1 12p 117s L34   |   1/0 0p 151s L33   |   1/0 2p 110s L31 
28 Outer Wall            1/0 3p  56s L34   |   1/0 1p  69s L33   |   1/0 1p  57s L32 
29 Inner Keep            4/2 7p 129s L36   |   2/1 2p 160s L35   |   1/0 4p 131s L33 
30 Overlord's Hall       2/1 7p  95s L38   |   1/0 3p 119s L36   |   1/0 3p  95s L34 

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     2/1 5p 195s L 2   |   2/1 4p 236s L 2   |   3/2 0p 153s L 3 
 2 Date Palm Groves      3/1 2p 174s L 5   |   2/0 0p 183s L 4   |   1/0 5p 242s L 4 
 3 Reed Marsh            1/0 0p 137s L 5   |   1/0 0p 207s L 5   |   1/0 0p 216s L 6 
 4 The Old Mill          2/0 2p  68s L 7   |   2/0 3p  90s L 6   |   1/0 0p  84s L 6 
 5 Orchard Maze          1/0 2p 161s L 7   |   2/0 2p 249s L 8   |   2/0 0p 234s L 8 
 6 Melon Camp            4/0 2p 109s L 9   |   3/0 1p 128s L 9   |   4/0 0p 154s L 9 
 7 Shifting Sands        1/0 0p 112s L10   |   1/0 0p 124s L10   |   1/0 0p 150s L10 
 8 Lost Caravan          1/0 0p 114s L10   |   1/0 0p 135s L11   |   1/0 0p 168s L11 
 9 Bandit Hideout        1/0 2p 153s L11   |   1/0 0p 150s L12   |   1/0 1p 228s L12 
10 Sandstorm Pit         3/0 3p  61s L12   |   1/0 1p  57s L12   |   1/0 0p  69s L12 
11 Buried Road           2/0 3p 157s L14   |   3/0 0p 176s L14   |   2/0 0p 182s L14 
12 Citrus Fort           3/0 2p  97s L16   |   3/0 1p 122s L16   |   3/0 0p 115s L15 
13 Canyon Mouth          1/0 4p 106s L16   |   1/0 0p 110s L16   |   1/0 0p 117s L16 
14 Quarry Prisoners      1/0 2p 148s L17   |   1/0 0p 155s L17   |   1/0 0p 167s L17 
15 Echo Cliffs           1/0 4p 157s L18   |   1/0 3p 178s L18   |   1/0 4p 167s L18 
16 The Rockfall          2/1 5p  82s L19   |   1/0 2p 100s L19   |   1/0 4p 108s L19 
17 Deep Gorge            1/0 7p 133s L20   |   1/0 2p 175s L20   |   2/1 2p 216s L20 
18 Carrot Stronghold     2/0 6p 138s L21   |   3/0 6p 211s L22   |   2/0 6p 198s L21 
19 Wet Fields            7/4 12p 150s L25   |   1/0 6p 157s L22   |   1/0 7p 218s L22 
20 Flooded Village       4/2 3p 175s L27   |   2/1 4p 181s L24   |   4/2 6p 186s L25 
21 Spear Hills           1/0 1p 184s L28   |   1/0 3p 195s L25   |   1/0 8p 231s L26 
22 Eye of the Storm      1/0 5p  87s L28   |   7/4 2p 102s L28   |   1/0 2p 100s L27 
23 Broken Watchtowers    1/0 3p 229s L29   |   7/4 11p 243s L31   |   1/0 3p 223s L27 
24 Pepper Barracks       4/2 0p  36s L30   |   1/0 4p  68s L31   |   1/0 0p  33s L28 
25 Moonlit Approach      1/0 1p 127s L31   |   1/0 8p 169s L32   |   2/1 2p 159s L29 
26 The Dungeons          1/0 1p 136s L32   |   1/0 8p 210s L33   |   1/0 3p 190s L30 
27 Captains' Court       1/0 1p 148s L33   |   1/0 3p 182s L33   |   1/0 1p 191s L32 
28 Outer Wall            2/1 1p  81s L34   |   1/0 3p  92s L34   |   1/0 1p  80s L32 
29 Inner Keep            4/2 1p 189s L36   |   1/0 7p 224s L35   |   1/0 3p 170s L34 
30 Overlord's Hall       1/0 3p 128s L36   |   1/0 6p 170s L36   |   1/0 0p 126s L35 

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     1/0 3p 192s L 2   |   1/0 1p 214s L 2   |   1/0 3p 194s L 2 
 2 Date Palm Groves      3/1 4p 138s L 5   |   2/0 4p 205s L 4   |   2/0 7p 266s L 4 
 3 Reed Marsh            1/0 5p 102s L 6   |   1/0 0p 175s L 5   |   1/0 0p 224s L 5 
 4 The Old Mill          1/0 1p  85s L 6   |   3/1 2p 101s L 7   |   2/0 0p 122s L 6 
 5 Orchard Maze          2/0 0p 198s L 7   |   1/0 2p 237s L 8   |   2/0 1p 250s L 8 
 6 Melon Camp            4/0 2p 104s L 9   |   4/1 6p 192s L10   |   4/1 0p 165s L10 
 7 Shifting Sands        1/0 3p 122s L10   |   1/0 2p 134s L10   |   1/0 3p 149s L10 
 8 Lost Caravan          1/0 0p 122s L11   |   1/0 0p 127s L11   |   1/0 0p 163s L11 
 9 Bandit Hideout        1/0 2p 131s L12   |   1/0 1p 138s L12   |   1/0 5p 211s L12 
10 Sandstorm Pit         1/0 6p  83s L12   |   1/0 0p  73s L13   |   1/0 2p 129s L13 
11 Buried Road           2/0 3p 174s L13   |   1/0 1p 208s L13   |   1/0 2p 309s L13 
12 Citrus Fort           3/0 0p 141s L15   |   3/0 1p 170s L15   |   3/0 5p 173s L15 
13 Canyon Mouth          1/0 0p  94s L16   |   1/0 0p 109s L16   |   1/0 0p 116s L16 
14 Quarry Prisoners      1/0 1p 134s L17   |   1/0 1p 156s L17   |   1/0 0p 146s L17 
15 Echo Cliffs           1/0 3p 175s L18   |   1/0 0p 157s L18   |   1/0 1p 168s L18 
16 The Rockfall          1/0 2p  92s L18   |   1/0 1p  78s L18   |   1/0 0p  96s L18 
17 Deep Gorge            2/0 3p 143s L20   |   2/0 0p 152s L20   |   2/0 0p 171s L20 
18 Carrot Stronghold     3/0 6p 122s L22   |   2/0 1p 148s L21   |   3/0 0p 165s L21 
19 Wet Fields            5/3 5p 127s L24   |   1/0 4p 166s L22   |   1/0 1p 190s L22 
20 Flooded Village       1/0 7p 163s L25   |   1/0 0p 171s L23   |   1/0 2p 192s L23 
21 Spear Hills           2/1 6p 170s L26   |   1/0 7p 199s L24   |   1/0 2p 254s L24 
22 Eye of the Storm      1/0 3p  86s L27   |   1/0 3p 112s L25   |   1/0 1p 111s L25 
23 Broken Watchtowers    2/1 4p 159s L28   |   2/1 6p 218s L26   |   1/0 8p 212s L26 
24 Pepper Barracks       4/2 3p  57s L30   |   3/0 3p 123s L27   |   3/0 2p 146s L28 
25 Moonlit Approach      2/1 4p 123s L31   |   1/0 7p 137s L28   |   1/0 5p 155s L28 
26 The Dungeons          1/0 6p 134s L32   |   1/0 7p 197s L30   |   1/0 6p 195s L30 
27 Captains' Court       1/0 8p 181s L33   |   1/0 4p 186s L31   |   1/0 4p 187s L31 
28 Outer Wall            1/0 1p  90s L34   |   1/0 5p 113s L32   |   1/0 1p 103s L32 
29 Inner Keep            2/1 4p 170s L36   |   1/0 7p 243s L33   |   1/0 5p 255s L33 
30 Overlord's Hall       1/0 4p 131s L36   |   1/0 5p 193s L34   |   1/0 3p 154s L34 

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 4 3 1
 1 The Broken Bridge     2/1 4p 127s L 3   |   5/4 3p 108s L 3   |   2/1 8p 195s L 2 
 2 Date Palm Groves      2/1 0p 152s L 5   |   2/1 4p 144s L 5   |   3/1 1p 191s L 5 
 3 Reed Marsh            1/0 0p 145s L 6   |   1/0 1p 137s L 5   |   1/0 4p 156s L 6 
 4 The Old Mill          1/0 1p 123s L 6   |   2/0 1p 114s L 7   |   1/0 3p 122s L 6 
 5 Orchard Maze          2/0 7p 205s L 8   |   1/0 3p 209s L 8   |   2/0 3p 224s L 8 
 6 Melon Camp            3/0 1p 185s L 9   |   3/0 1p 210s L 9   |   3/0 1p 178s L 9 
 7 Shifting Sands        1/0 1p 141s L10   |   1/0 1p 149s L10   |   1/0 2p 158s L10 
 8 Lost Caravan          1/0 3p 147s L10   |   1/0 1p 132s L11   |   1/0 2p 157s L11 
 9 Bandit Hideout        1/0 5p 251s L11   |   1/0 3p 229s L12   |   1/0 3p 214s L12 
10 Sandstorm Pit         2/0 1p  80s L12   |   1/0 1p  90s L12   |   1/0 1p 124s L12 
11 Buried Road           2/0 2p 177s L14   |   2/0 2p 253s L14   |   2/0 1p 231s L14 
12 Citrus Fort           3/0 0p 174s L15   |   3/0 1p 193s L15   |   3/0 3p 166s L15 
13 Canyon Mouth          1/0 1p  99s L16   |   1/0 1p 157s L16   |   1/0 1p 138s L16 
14 Quarry Prisoners      1/0 2p 145s L17   |   1/0 2p 178s L17   |   1/0 2p 187s L17 
15 Echo Cliffs           1/0 3p 116s L18   |   4/2 3p 127s L20   |   1/0 5p 214s L18 
16 The Rockfall          1/0 1p  72s L18   |   1/0 0p  89s L20   |   1/0 1p 141s L18 
17 Deep Gorge            2/0 3p 151s L20   |   1/0 3p 139s L21   |   2/0 1p 219s L20 
18 Carrot Stronghold     3/0 4p 133s L22   |   2/1 3p 133s L22   |   3/0 4p 219s L22 
19 Wet Fields            5/3 9p 129s L25   |  16/10 4p 119s L27   |   1/0 5p 228s L23 
20 Flooded Village       1/0 3p  89s L25   |   2/1 0p  97s L27   |   2/1 2p 231s L25 
21 Spear Hills           1/0 7p 131s L26   |   1/0 4p 136s L28   |   5/3 8p 246s L28 
22 Eye of the Storm      2/1 3p  72s L27   |   2/1 3p  86s L28   |   1/0 3p 117s L28 
23 Broken Watchtowers    2/1 10p 163s L29   |   1/0 6p 170s L29   |   5/3 6p 266s L30 
24 Pepper Barracks      10/6 7p 102s L31   |   2/1 1p 140s L30   |   2/1 6p 189s L31 
25 Moonlit Approach      8/5 12p 107s L33   |   2/1 1p 127s L31   |   1/0 7p 199s L32 
26 The Dungeons         13/8 7p 189s L36   |   1/0 7p 161s L32   |   2/1 0p 210s L33 
27 Captains' Court       1/0 7p 212s L36   |   2/1 4p 166s L33   |   1/0 3p 214s L34 
28 Outer Wall            1/0 7p 120s L37   |   1/0 4p 105s L34   |   1/0 3p  83s L34 
29 Inner Keep            2/1 8p 303s L38   |   7/4 10p 239s L36   |   2/1 6p 236s L36 
30 Overlord's Hall       5/3 8p 170s L39   |   1/0 7p 172s L36   |   2/1 0p 123s L37 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     2/1 2p  82s L 2   |   2/1 7p 143s L 2   |   2/1 11p 145s L 2 
 2 Date Palm Groves      3/1 4p 115s L 5   |   3/1 10p 140s L 5   |   2/0 5p 170s L 4 
 3 Reed Marsh            1/0 5p  98s L 5   |   1/0 6p  99s L 6   |   1/0 0p 118s L 6 
 4 The Old Mill          2/0 1p  76s L 7   |   4/2 2p  79s L 8   |   1/0 1p  82s L 6 
 5 Orchard Maze          1/0 4p 159s L 7   |   1/0 4p 121s L 8   |   2/0 0p 165s L 8 
 6 Melon Camp            4/0 2p 125s L 9   |   2/0 1p 100s L 9   |   4/0 2p 102s L 9 
 7 Shifting Sands        1/0 2p 110s L10   |   1/0 3p  93s L10   |   1/0 1p 104s L10 
 8 Lost Caravan          1/0 4p 107s L11   |   1/0 4p 104s L11   |   1/0 0p 101s L11 
 9 Bandit Hideout        1/0 0p 122s L12   |   1/0 5p 129s L11   |   1/0 0p 131s L12 
10 Sandstorm Pit         1/0 1p  58s L12   |   2/0 2p  68s L12   |   1/0 2p  66s L12 
11 Buried Road           2/0 2p 137s L14   |   2/0 1p 139s L14   |   2/0 1p 156s L14 
12 Citrus Fort           3/0 0p 114s L15   |   3/0 1p 101s L15   |   3/0 3p 129s L15 
13 Canyon Mouth          1/0 1p  81s L16   |   1/0 1p  99s L16   |   1/0 1p  78s L16 
14 Quarry Prisoners      1/0 1p 101s L17   |   1/0 0p  94s L17   |   1/0 1p 119s L17 
15 Echo Cliffs           1/0 3p 131s L18   |   1/0 1p 124s L18   |   2/1 3p 137s L18 
16 The Rockfall          1/0 0p  72s L19   |   1/0 1p  75s L19   |   1/0 2p  84s L19 
17 Deep Gorge            1/0 1p 111s L19   |   1/0 2p  94s L20   |   1/0 2p 133s L20 
18 Carrot Stronghold     3/0 3p 140s L21   |   3/0 3p 108s L22   |   3/0 1p 109s L22 
19 Wet Fields            1/0 4p 117s L22   |   1/0 5p 112s L22   |   1/0 5p 123s L23 
20 Flooded Village       1/0 1p 107s L23   |   1/0 1p  84s L23   |   1/0 2p 106s L24 
21 Spear Hills           1/0 5p 133s L24   |   4/2 0p 102s L26   |   1/0 2p 157s L25 
22 Eye of the Storm      2/1 0p  72s L25   |   1/0 1p  56s L27   |   1/0 0p  66s L25 
23 Broken Watchtowers    1/0 5p 134s L26   |   1/0 3p 115s L28   |   1/0 7p 178s L27 
24 Pepper Barracks       3/0 3p 103s L28   |   1/0 2p  85s L29   |   1/0 0p  34s L27 
25 Moonlit Approach      1/0 2p  95s L29   |   1/0 3p  87s L30   |   1/0 7p 105s L27 
26 The Dungeons          1/0 3p 111s L30   |   1/0 2p  96s L30   |   4/2 4p 130s L30 
27 Captains' Court       1/0 2p 119s L31   |   1/0 4p 110s L31   |   4/2 5p 147s L33 
28 Outer Wall            1/0 2p  55s L32   |   2/1 3p  80s L33   |   1/0 4p  73s L34 
29 Inner Keep            1/0 4p 126s L33   |   2/1 4p 106s L34   |   1/0 7p 144s L35 
30 Overlord's Hall       1/0 7p 106s L34   |   4/2 0p  78s L37   |   2/1 3p 100s L36 
```
