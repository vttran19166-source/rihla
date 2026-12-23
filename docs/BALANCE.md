# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, uses gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.9.0):** the 30 maps take 44 to 62 visits (on average 50; 0.8.2: 52) of about two minutes each for the bot, of which about 9 are lost (0.8.2: 9). The most for one map was 14 visits. All 450 maps were beaten. The bot also builds the camp, harvests, sends companions out and takes the lessons (it always knows the words). Raiders have 2.5% more health and damage and from level 12 on a level asks up to 5% more experience, to make up for that.

**Classes.** Lost maps per story, average of three players. Before, the Heavy Swordsman was the toughest and also hit as fast as the others. Now his blows take 60% longer and most of them stun.

| Class | 0.8.2 | 0.9.0 |
|---|---|---|
| Swordsman | 14 | 13 |
| Archer | 10 | 6 |
| Heavy Swordsman | 3 | 8 |
| Support | 9 | 6 |
| Assassin | 11 | 10 |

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
 1 The Broken Bridge     2/1 7p 130s L 2   |   2/1 1p  77s L 3   |   2/1 6p 124s L 2 
 2 Date Palm Groves      2/0 9p 138s L 4   |   1/0 2p 112s L 4   |   2/0 0p 139s L 4 
 3 Reed Marsh            1/0 1p 100s L 5   |   1/0 3p 107s L 5   |   1/0 0p 114s L 6 
 4 The Old Mill          2/0 3p  72s L 6   |   2/0 1p  62s L 6   |   1/0 1p  69s L 6 
 5 Orchard Maze          3/1 6p 160s L 8   |   3/1 5p 116s L 8   |   2/0 1p 158s L 8 
 6 Melon Camp            2/0 5p 115s L 9   |   3/0 1p  88s L 9   |   3/0 0p  95s L 9 
 7 Shifting Sands        1/0 3p 112s L10   |   1/0 2p 100s L10   |   1/0 1p 104s L10 
 8 Lost Caravan          1/0 0p 112s L10   |   1/0 1p 100s L11   |   1/0 1p 117s L11 
 9 Bandit Hideout        1/0 4p 125s L11   |   1/0 3p 113s L11   |   1/0 1p 124s L11 
10 Sandstorm Pit         3/1 5p  70s L12   |   2/0 3p  59s L12   |   2/0 1p  63s L12 
11 Buried Road           2/0 1p 161s L14   |   2/0 4p 139s L14   |   2/0 0p 158s L14 
12 Citrus Fort           3/0 5p 129s L16   |   3/0 0p  76s L16   |   3/0 0p 112s L15 
13 Canyon Mouth          1/0 1p  84s L16   |   1/0 2p  67s L16   |   1/0 0p  88s L16 
14 Quarry Prisoners      1/0 0p 114s L17   |   1/0 2p  93s L17   |   1/0 0p 111s L17 
15 Echo Cliffs           2/1 4p 120s L18   |   1/0 2p 102s L18   |   1/0 0p 144s L18 
16 The Rockfall          4/2 1p  70s L20   |   1/0 3p  80s L19   |   2/1 0p  85s L19 
17 Deep Gorge            1/0 7p 131s L21   |   1/0 1p 116s L19   |   1/0 0p 121s L20 
18 Carrot Stronghold     1/0 3p 102s L22   |   3/0 4p 111s L22   |   3/0 0p  96s L22 
19 Wet Fields            2/1 10p 116s L23   |  14/9 3p  97s L27   |   1/0 0p 128s L22 
20 Flooded Village       1/0 8p 116s L24   |   1/0 7p 122s L28   |   1/0 0p 102s L23 
21 Spear Hills           2/1 5p 121s L26   |   4/2 2p 115s L29   |   1/0 1p 146s L24 
22 Eye of the Storm      1/0 3p  77s L27   |   1/0 2p  50s L30   |   1/0 1p  77s L25 
23 Broken Watchtowers    7/4 3p 149s L30   |   1/0 6p 120s L30   |   1/0 4p 173s L26 
24 Pepper Barracks       1/0 5p 122s L31   |   1/0 3p  78s L31   |   3/1 3p 122s L28 
25 Moonlit Approach      1/0 7p 119s L32   |   1/0 2p  85s L31   |   1/0 3p 105s L29 
26 The Dungeons          2/1 3p 136s L33   |   1/0 8p  99s L32   |   4/2 2p 131s L32 
27 Captains' Court       1/0 4p 120s L34   |   2/1 5p 115s L33   |   1/0 2p 149s L33 
28 Outer Wall            1/0 0p  74s L34   |   2/1 4p  56s L34   |   1/0 4p  74s L34 
29 Inner Keep            2/1 7p 144s L36   |   2/1 9p 147s L35   |   2/1 8p 189s L35 
30 Overlord's Hall       1/0 8p 116s L37   |   2/1 5p  93s L36   |   2/1 0p  95s L36 

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     2/1 2p 182s L 3   |   4/3 2p 241s L 3   |   2/1 5p 227s L 2 
 2 Date Palm Groves      2/1 6p 221s L 4   |   2/1 1p 155s L 5   |   2/0 3p 186s L 4 
 3 Reed Marsh            1/0 1p 236s L 5   |   1/0 0p 124s L 6   |   1/0 0p 170s L 5 
 4 The Old Mill          3/1 2p  85s L 7   |   2/1 0p  73s L 7   |   2/0 0p  76s L 7 
 5 Orchard Maze          1/0 3p 172s L 7   |   1/0 4p 166s L 8   |   1/0 2p 151s L 7 
 6 Melon Camp            4/0 4p 118s L 9   |   3/0 2p 105s L 9   |   4/0 2p  82s L 9 
 7 Shifting Sands        1/0 0p 127s L10   |   1/0 1p 131s L10   |   1/0 0p 128s L10 
 8 Lost Caravan          1/0 1p 141s L11   |   1/0 0p 137s L11   |   1/0 0p 120s L11 
 9 Bandit Hideout        1/0 1p 163s L12   |   1/0 0p 157s L11   |   1/0 0p 135s L11 
10 Sandstorm Pit         1/0 4p  77s L12   |   2/0 0p  64s L13   |   2/0 0p  50s L12 
11 Buried Road           2/0 1p 165s L14   |   1/0 0p 205s L13   |   2/0 1p 159s L14 
12 Citrus Fort           3/0 0p 111s L16   |   3/0 0p 118s L15   |   3/0 1p  98s L15 
13 Canyon Mouth          1/0 0p 105s L16   |   1/0 3p 102s L16   |   1/0 0p  89s L16 
14 Quarry Prisoners      1/0 1p 141s L17   |   1/0 3p 137s L16   |   1/0 1p 120s L16 
15 Echo Cliffs           1/0 2p 166s L18   |   1/0 3p 180s L17   |   1/0 2p 161s L17 
16 The Rockfall          1/0 0p  78s L19   |   2/0 0p  84s L18   |   2/0 2p  72s L18 
17 Deep Gorge            1/0 0p 133s L19   |   2/0 0p 169s L20   |   2/0 0p 141s L20 
18 Carrot Stronghold     3/0 1p 120s L21   |   2/0 0p 146s L21   |   3/0 0p 127s L22 
19 Wet Fields            1/0 1p 145s L22   |   1/0 1p 151s L22   |   1/0 1p 148s L22 
20 Flooded Village       1/0 0p 148s L23   |   1/0 0p 154s L23   |   1/0 0p 144s L23 
21 Spear Hills           1/0 1p 182s L24   |   1/0 0p 187s L24   |   1/0 0p 183s L24 
22 Eye of the Storm      1/0 3p  89s L25   |   1/0 0p  85s L25   |   1/0 1p  90s L25 
23 Broken Watchtowers    4/2 4p 199s L28   |   1/0 2p 217s L26   |   1/0 0p 197s L26 
24 Pepper Barracks       1/0 1p 117s L28   |   3/1 3p 161s L28   |   2/0 0p 166s L27 
25 Moonlit Approach      2/1 4p 142s L29   |   1/0 3p 139s L28   |   1/0 5p 166s L28 
26 The Dungeons          1/0 6p 172s L30   |   1/0 2p 193s L30   |   1/0 3p 210s L29 
27 Captains' Court       2/1 5p 181s L32   |   1/0 1p 178s L31   |   1/0 2p 173s L30 
28 Outer Wall            1/0 4p  68s L33   |   1/0 5p  89s L31   |   1/0 4p  88s L31 
29 Inner Keep            7/4 5p 194s L36   |   1/0 8p 228s L33   |   1/0 2p 243s L32 
30 Overlord's Hall       1/0 5p 137s L37   |   1/0 1p 131s L34   |   2/0 2p 174s L34 

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     1/0 3p 190s L 2   |   1/0 0p 226s L 2   |   1/0 4p 202s L 2 
 2 Date Palm Groves      3/1 3p 170s L 5   |   2/0 3p 217s L 4   |   3/1 1p 161s L 5 
 3 Reed Marsh            1/0 0p 156s L 6   |   1/0 0p 154s L 5   |   1/0 0p 117s L 6 
 4 The Old Mill          1/0 1p 122s L 6   |   2/0 2p  92s L 7   |   1/0 5p 101s L 6 
 5 Orchard Maze          2/0 7p 180s L 8   |   1/0 4p 205s L 7   |   3/0 4p 197s L 8 
 6 Melon Camp            3/0 0p 152s L 9   |   4/0 2p 154s L10   |   3/0 1p 131s L 9 
 7 Shifting Sands        1/0 0p 120s L10   |   1/0 0p 113s L10   |   1/0 1p 126s L10 
 8 Lost Caravan          1/0 1p 141s L11   |   1/0 1p 140s L11   |   1/0 0p 144s L11 
 9 Bandit Hideout        1/0 1p 152s L12   |   1/0 0p 167s L12   |   1/0 0p 170s L12 
10 Sandstorm Pit         1/0 0p  66s L12   |   1/0 0p  79s L12   |   1/0 0p 100s L12 
11 Buried Road           3/0 0p 170s L14   |   2/0 0p 182s L14   |   2/0 1p 210s L14 
12 Citrus Fort           3/0 1p 173s L16   |   3/0 0p 139s L16   |   3/0 2p 189s L15 
13 Canyon Mouth          1/0 1p 111s L16   |   1/0 2p 102s L16   |   1/0 1p 134s L16 
14 Quarry Prisoners      1/0 1p 135s L17   |   1/0 0p 137s L17   |   1/0 2p 158s L17 
15 Echo Cliffs           1/0 2p 153s L18   |   1/0 2p 168s L18   |   1/0 5p 212s L18 
16 The Rockfall          1/0 2p 106s L19   |   1/0 0p 104s L19   |   1/0 1p 123s L18 
17 Deep Gorge            1/0 1p 132s L20   |   1/0 1p 147s L19   |   2/0 1p 194s L20 
18 Carrot Stronghold     3/0 2p 150s L22   |   3/0 2p 146s L21   |   3/0 0p 170s L21 
19 Wet Fields            1/0 5p 153s L22   |   1/0 8p 166s L22   |   1/0 9p 172s L22 
20 Flooded Village       1/0 2p 142s L23   |   5/3 5p 158s L25   |   1/0 1p 165s L23 
21 Spear Hills           4/2 2p 144s L26   |   2/1 6p 175s L26   |   1/0 6p 217s L24 
22 Eye of the Storm      1/0 2p 101s L27   |   1/0 2p  87s L27   |   1/0 1p 139s L25 
23 Broken Watchtowers    1/0 7p 177s L28   |   1/0 7p 181s L28   |   4/2 0p 200s L28 
24 Pepper Barracks       1/0 7p 167s L28   |   2/1 3p  97s L28   |   1/0 1p 178s L28 
25 Moonlit Approach      2/1 11p 157s L29   |   4/2 2p 131s L31   |   1/0 1p 136s L29 
26 The Dungeons          4/2 3p 155s L32   |  10/6 2p 168s L34   |   1/0 1p 179s L30 
27 Captains' Court       1/0 2p 182s L33   |   4/2 2p 189s L35   |   1/0 1p 185s L32 
28 Outer Wall            1/0 0p  87s L34   |   1/0 6p 101s L36   |   1/0 0p 115s L32 
29 Inner Keep            1/0 8p 204s L35   |   1/0 4p 247s L36   |   1/0 4p 232s L33 
30 Overlord's Hall       1/0 2p 173s L35   |   1/0 2p 184s L37   |   1/0 6p 239s L34 

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     3/2 2p 138s L 3   |   4/3 0p 144s L 3   |   2/1 4p 167s L 2 
 2 Date Palm Groves      2/1 2p 148s L 5   |   4/2 2p 164s L 5   |   2/0 1p 152s L 4 
 3 Reed Marsh            1/0 0p  88s L 6   |   1/0 0p 137s L 6   |   1/0 0p 152s L 5 
 4 The Old Mill          1/0 3p  91s L 6   |   1/0 0p 138s L 7   |   2/0 1p 108s L 7 
 5 Orchard Maze          3/1 4p 193s L 8   |   1/0 2p 185s L 8   |   1/0 1p 183s L 7 
 6 Melon Camp            3/0 0p 116s L 9   |   4/0 4p 187s L10   |   4/0 0p 139s L 9 
 7 Shifting Sands        1/0 0p 118s L10   |   1/0 3p 115s L10   |   1/0 2p 120s L10 
 8 Lost Caravan          1/0 0p 102s L11   |   1/0 1p 127s L11   |   1/0 0p 117s L11 
 9 Bandit Hideout        1/0 0p 123s L11   |   1/0 1p 148s L12   |   1/0 1p 135s L12 
10 Sandstorm Pit         2/0 2p  76s L12   |   1/0 0p 123s L12   |   1/0 0p  76s L12 
11 Buried Road           2/0 0p 167s L14   |   2/0 0p 297s L14   |   2/0 0p 194s L14 
12 Citrus Fort           3/0 0p 131s L15   |   3/0 1p 198s L15   |   3/0 2p 139s L16 
13 Canyon Mouth          1/0 0p 104s L16   |   1/0 4p 134s L16   |   1/0 3p 115s L16 
14 Quarry Prisoners      1/0 5p 148s L17   |   1/0 2p 196s L17   |   1/0 1p 157s L17 
15 Echo Cliffs           1/0 3p 212s L17   |   1/0 4p 238s L18   |   1/0 0p 219s L18 
16 The Rockfall          2/0 3p 113s L19   |   2/1 0p  97s L18   |   1/0 1p 125s L18 
17 Deep Gorge            1/0 3p 197s L19   |   2/0 0p 172s L20   |   2/0 2p 220s L20 
18 Carrot Stronghold     3/0 2p 198s L22   |   3/0 0p 170s L22   |   3/0 2p 162s L22 
19 Wet Fields            1/0 4p 189s L22   |   1/0 0p 167s L22   |   1/0 3p 133s L22 
20 Flooded Village       1/0 3p 225s L23   |   1/0 1p 181s L23   |   1/0 1p 116s L23 
21 Spear Hills           1/0 0p 246s L24   |   1/0 6p 211s L24   |   1/0 3p 153s L24 
22 Eye of the Storm      2/1 2p  90s L26   |   1/0 1p 110s L25   |   1/0 0p  91s L25 
23 Broken Watchtowers    1/0 7p 192s L27   |   1/0 1p 211s L26   |   2/1 4p 181s L27 
24 Pepper Barracks       1/0 3p  70s L27   |   2/0 1p 188s L28   |   1/0 0p  28s L27 
25 Moonlit Approach      1/0 9p 175s L28   |   1/0 3p 185s L29   |   1/0 5p 113s L28 
26 The Dungeons          5/3 2p 231s L31   |   1/0 2p 224s L30   |   1/0 3p 180s L29 
27 Captains' Court       1/0 1p 215s L32   |   1/0 2p 183s L31   |   1/0 7p 179s L30 
28 Outer Wall            1/0 3p  94s L33   |   1/0 1p  95s L31   |   1/0 3p  89s L31 
29 Inner Keep            1/0 3p 218s L34   |   1/0 0p 265s L33   |   2/1 7p 233s L33 
30 Overlord's Hall       2/1 3p 154s L36   |   2/1 0p 183s L35   |   1/0 1p 150s L34 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     2/1 7p 100s L 2   |   2/1 4p 121s L 2   |   2/1 3p 111s L 3 
 2 Date Palm Groves      3/1 9p 129s L 5   |   5/2 5p 117s L 5   |   4/2 3p 157s L 5 
 3 Reed Marsh            1/0 4p 130s L 6   |   1/0 2p  93s L 6   |   1/0 2p 116s L 6 
 4 The Old Mill          4/2 2p  89s L 8   |   1/0 0p  73s L 7   |   1/0 4p 105s L 7 
 5 Orchard Maze          1/0 6p 149s L 9   |   2/1 7p 156s L 8   |   1/0 1p 156s L 8 
 6 Melon Camp            1/0 5p 134s L 9   |   3/0 5p 107s L10   |   3/0 1p 133s L 9 
 7 Shifting Sands        1/0 3p 110s L10   |   1/0 0p  93s L10   |   1/0 0p 123s L10 
 8 Lost Caravan          1/0 2p 109s L10   |   1/0 3p  99s L11   |   1/0 0p 116s L10 
 9 Bandit Hideout        2/1 5p 131s L12   |   4/2 2p 114s L13   |   1/0 0p 140s L11 
10 Sandstorm Pit         4/2 5p  63s L14   |   1/0 1p  52s L14   |   2/0 0p  73s L12 
11 Buried Road           5/3 4p 138s L16   |   1/0 1p 147s L15   |   3/0 1p 144s L14 
12 Citrus Fort           1/0 3p 103s L17   |   2/1 3p 102s L16   |   3/0 1p 114s L15 
13 Canyon Mouth          2/1 4p  91s L18   |   1/0 2p  83s L16   |   1/0 0p  84s L16 
14 Quarry Prisoners      1/0 2p  90s L19   |   1/0 3p 106s L17   |   1/0 0p 104s L17 
15 Echo Cliffs           1/0 4p 123s L19   |   1/0 3p 126s L18   |   1/0 2p 141s L18 
16 The Rockfall          1/0 2p  71s L20   |   1/0 5p  81s L19   |   1/0 1p  90s L18 
17 Deep Gorge            1/0 2p 116s L21   |   1/0 4p 110s L20   |   2/0 5p 148s L20 
18 Carrot Stronghold     1/0 3p 103s L22   |   3/0 5p 135s L21   |   3/0 3p 142s L21 
19 Wet Fields            1/0 7p 115s L22   |   2/1 8p 130s L23   |   1/0 5p 124s L22 
20 Flooded Village       1/0 2p 119s L23   |   1/0 5p 141s L24   |   1/0 0p  94s L23 
21 Spear Hills           1/0 0p 130s L24   |   1/0 3p 108s L25   |   1/0 4p 132s L24 
22 Eye of the Storm      1/0 0p  76s L25   |   1/0 1p  70s L25   |   2/1 3p  56s L25 
23 Broken Watchtowers    1/0 4p 157s L26   |   1/0 4p 161s L27   |   2/1 0p 139s L27 
24 Pepper Barracks       2/0 3p 111s L28   |   1/0 1p  34s L27   |   1/0 0p  14s L27 
25 Moonlit Approach      1/0 6p 128s L28   |   2/1 8p 111s L28   |   1/0 3p  84s L28 
26 The Dungeons          2/1 4p 125s L30   |   4/2 8p 157s L30   |   1/0 3p 138s L29 
27 Captains' Court       1/0 3p 115s L31   |   2/1 4p 127s L31   |   2/1 10p 134s L31 
28 Outer Wall            1/0 2p  81s L32   |   1/0 1p  63s L32   |   1/0 3p  61s L32 
29 Inner Keep            1/0 6p 163s L34   |   1/0 8p 149s L34   |   1/0 7p 170s L34 
30 Overlord's Hall       1/0 4p  98s L34   |   2/1 2p 112s L35   |   1/0 2p 116s L34 
```
