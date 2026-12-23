# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, uses gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.8.2):** the maps are about 2.3 times as long and have twice the raiders. The 30 maps take 45 to 63 visits (on average 52; 0.8.0: 56) of about two minutes each for the bot (0.8.0: one), of which about 9 are lost (0.8.0: 6, 0.7: 10). The most for one map was 14 visits. All 450 maps were beaten. The five tries a day fit: the whole story takes the tries of one or two days.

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

**Known:** gold is short in the first two regions and plenty in the last two (about 30,000 left at the end); herbs too. More to spend it on belongs to M4.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet. Parties are only covered by rule tests, not by this table.

Each cell: visits until the map was beaten (with those to older maps) / how many times this map was lost, potions in the last try, seconds, level after the map.

```
Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     3/2 6p 110s L 3   |   2/1 5p 127s L 2   |   2/1 6p 137s L 2 
 2 Date Palm Groves      5/3 4p 106s L 6   |   3/1 0p 115s L 5   |   3/1 2p 128s L 5 
 3 Reed Marsh            2/1 3p 121s L 7   |   1/0 3p  85s L 6   |   1/0 5p 105s L 6 
 4 The Old Mill          1/0 5p  76s L 8   |   1/0 3p  66s L 6   |   1/0 3p  94s L 7 
 5 Orchard Maze          1/0 1p 121s L 9   |   3/0 4p 110s L 8   |   1/0 4p 154s L 7 
 6 Melon Camp            1/0 6p 103s L 9   |   3/0 1p  80s L 9   |   5/0 0p  92s L10 
 7 Shifting Sands        1/0 0p 100s L10   |   1/0 0p 102s L10   |   1/0 0p  94s L10 
 8 Lost Caravan          1/0 0p  98s L11   |   1/0 0p  86s L11   |   1/0 0p  79s L11 
 9 Bandit Hideout        2/1 2p 113s L12   |   1/0 2p 114s L11   |   1/0 0p 110s L12 
10 Sandstorm Pit         1/0 1p  62s L13   |   3/1 0p  56s L13   |   1/0 1p  50s L12 
11 Buried Road           1/0 3p 164s L14   |   2/1 2p 125s L14   |   2/0 1p 135s L14 
12 Citrus Fort           3/0 0p 117s L15   |   3/0 6p  94s L16   |   3/0 1p 122s L15 
13 Canyon Mouth          1/0 0p  89s L16   |   1/0 2p  73s L16   |   1/0 1p  71s L16 
14 Quarry Prisoners      1/0 0p 109s L17   |   1/0 2p  97s L17   |   1/0 0p 102s L17 
15 Echo Cliffs           2/1 3p 140s L18   |   1/0 2p 104s L18   |   1/0 6p 112s L18 
16 The Rockfall          1/0 2p  82s L19   |   4/2 1p  71s L20   |   2/1 0p  90s L19 
17 Deep Gorge            1/0 4p  93s L20   |   1/0 0p 138s L21   |   1/0 2p 120s L19 
18 Carrot Stronghold     3/0 4p 110s L22   |   1/0 0p  97s L22   |   3/0 1p  95s L22 
19 Wet Fields            1/0 3p  95s L23   |   1/0 7p 125s L22   |   1/0 3p 126s L22 
20 Flooded Village       1/0 3p  97s L23   |   1/0 3p 124s L23   |   1/0 0p 115s L23 
21 Spear Hills           1/0 1p 108s L24   |   2/1 8p 156s L25   |   1/0 8p 145s L24 
22 Eye of the Storm      2/1 2p  64s L25   |   1/0 4p  72s L25   |   2/1 1p  74s L25 
23 Broken Watchtowers    1/0 5p 139s L26   |   8/5 4p 152s L30   |   1/0 1p 148s L26 
24 Pepper Barracks       2/0 5p  93s L27   |   1/0 5p  97s L30   |   2/0 2p  99s L28 
25 Moonlit Approach      2/1 5p 109s L29   |   2/1 6p 114s L31   |   1/0 5p  99s L29 
26 The Dungeons          1/0 5p 136s L30   |   2/1 12p 148s L32   |   1/0 6p 133s L30 
27 Captains' Court      14/9 6p 138s L36   |   2/1 8p 149s L33   |   1/0 4p 119s L31 
28 Outer Wall            1/0 3p  64s L36   |   1/0 3p  54s L34   |   1/0 3p  76s L32 
29 Inner Keep            2/1 6p 162s L37   |   2/1 5p 147s L35   |   1/0 7p 174s L33 
30 Overlord's Hall       2/1 5p 113s L38   |   1/0 5p  91s L36   |   1/0 4p 118s L34

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     2/1 0p 245s L 2   |   1/0 4p 246s L 2   |   3/2 0p 207s L 3 
 2 Date Palm Groves      2/0 0p 167s L 4   |   2/0 2p 245s L 4   |   1/0 1p 169s L 4 
 3 Reed Marsh            1/0 1p 174s L 6   |   1/0 0p 185s L 5   |   1/0 0p 166s L 6 
 4 The Old Mill          4/2 3p  75s L 7   |   2/0 2p  90s L 6   |   1/0 1p  93s L 6 
 5 Orchard Maze          1/0 6p 182s L 8   |   2/0 2p 216s L 7   |   2/0 1p 222s L 8 
 6 Melon Camp            2/0 7p 141s L 9   |   4/0 2p 116s L 9   |   4/0 2p 116s L 9 
 7 Shifting Sands        1/0 0p 119s L10   |   1/0 0p 144s L10   |   1/0 0p 136s L10 
 8 Lost Caravan          1/0 0p 121s L10   |   1/0 0p 124s L11   |   1/0 0p 134s L11 
 9 Bandit Hideout        1/0 1p 148s L11   |   1/0 0p 165s L12   |   1/0 0p 165s L12 
10 Sandstorm Pit         3/0 2p  64s L12   |   1/0 2p  69s L12   |   1/0 1p  77s L12 
11 Buried Road           2/0 1p 156s L14   |   2/0 0p 195s L13   |   2/0 1p 164s L14 
12 Citrus Fort           3/0 1p 119s L15   |   3/0 2p 138s L15   |   3/0 0p  91s L15 
13 Canyon Mouth          1/0 3p 111s L16   |   4/2 2p 124s L17   |   1/0 0p  93s L16 
14 Quarry Prisoners      1/0 1p 155s L17   |   1/0 6p 167s L18   |   1/0 0p 134s L17 
15 Echo Cliffs           1/0 1p 129s L17   |   1/0 1p 174s L18   |   1/0 0p 152s L18 
16 The Rockfall          2/0 0p  77s L19   |   1/0 0p  93s L19   |   1/0 0p  90s L18 
17 Deep Gorge            1/0 1p 125s L20   |   1/0 2p 144s L20   |   2/0 0p 168s L20 
18 Carrot Stronghold     3/0 1p 119s L22   |   3/0 2p 106s L22   |   3/0 0p 119s L21 
19 Wet Fields            1/0 3p 133s L22   |   1/0 4p 128s L23   |   1/0 0p 143s L22 
20 Flooded Village       1/0 1p 119s L23   |   1/0 4p 152s L23   |   1/0 0p 157s L23 
21 Spear Hills           1/0 4p 153s L24   |   1/0 4p 183s L24   |   1/0 0p 182s L24 
22 Eye of the Storm      1/0 3p  70s L25   |   1/0 1p  87s L25   |   1/0 0p  79s L24 
23 Broken Watchtowers    1/0 8p 176s L26   |   1/0 2p 190s L26   |   2/0 1p 143s L26 
24 Pepper Barracks       2/0 4p 128s L27   |   2/0 4p 168s L28   |   2/0 1p 112s L27 
25 Moonlit Approach      1/0 4p 129s L28   |   7/4 9p 162s L31   |   2/1 5p 137s L29 
26 The Dungeons          1/0 5p 149s L29   |   1/0 8p 167s L32   |   7/4 3p 130s L32 
27 Captains' Court       1/0 7p 156s L30   |   2/1 1p 198s L34   |   1/0 1p 154s L33 
28 Outer Wall            8/5 3p  75s L35   |   1/0 2p  65s L34   |   1/0 2p  64s L33 
29 Inner Keep            2/1 3p 171s L36   |   4/2 3p 188s L37   |   1/0 0p 171s L35 
30 Overlord's Hall       5/3 7p  98s L38   |   5/3 5p 106s L39   |   1/0 1p 111s L35

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     1/0 4p 140s L 2   |   1/0 3p 159s L 2   |   1/0 1p 167s L 2 
 2 Date Palm Groves      2/0 1p 157s L 4   |   3/1 2p 171s L 5   |   3/1 0p 155s L 5 
 3 Reed Marsh            1/0 0p 106s L 5   |   1/0 1p 116s L 6   |   1/0 0p 105s L 5 
 4 The Old Mill          2/0 0p  67s L 7   |   1/0 1p  97s L 6   |   2/0 1p  74s L 7 
 5 Orchard Maze          1/0 2p 147s L 7   |   2/0 7p 220s L 8   |   1/0 1p 151s L 7 
 6 Melon Camp            4/0 0p  97s L 9   |   4/0 0p 109s L 9   |   4/0 0p  75s L 9 
 7 Shifting Sands        1/0 0p 111s L10   |   1/0 0p 139s L10   |   1/0 0p 107s L10 
 8 Lost Caravan          1/0 0p 109s L11   |   1/0 1p 143s L10   |   1/0 0p 103s L11 
 9 Bandit Hideout        1/0 0p 142s L11   |   1/0 3p 153s L11   |   1/0 2p 126s L11 
10 Sandstorm Pit         2/0 0p  69s L12   |   3/0 0p  72s L13   |   2/0 0p  80s L13 
11 Buried Road           2/0 0p 165s L14   |   1/0 0p 173s L14   |   1/0 0p 171s L13 
12 Citrus Fort           3/0 0p 103s L15   |   3/0 0p 106s L15   |   3/0 0p 109s L15 
13 Canyon Mouth          1/0 0p  85s L16   |   1/0 0p  83s L16   |   1/0 0p  85s L16 
14 Quarry Prisoners      1/0 0p 121s L17   |   1/0 0p 133s L16   |   1/0 1p 115s L17 
15 Echo Cliffs           1/0 1p 133s L18   |   1/0 1p 144s L17   |   1/0 0p 122s L18 
16 The Rockfall          2/1 2p  73s L19   |   2/0 0p  74s L18   |   2/1 0p  77s L19 
17 Deep Gorge            1/0 2p 121s L20   |   2/0 0p 137s L20   |   1/0 0p 118s L20 
18 Carrot Stronghold     3/0 3p 132s L22   |   3/0 0p  99s L21   |   3/0 0p 109s L21 
19 Wet Fields            1/0 4p 162s L23   |   1/0 1p 136s L22   |   1/0 1p 118s L22 
20 Flooded Village       1/0 3p 153s L23   |   1/0 0p 127s L23   |   1/0 0p 114s L23 
21 Spear Hills           1/0 5p 171s L24   |   1/0 0p 165s L24   |   1/0 0p 151s L24 
22 Eye of the Storm      1/0 1p  89s L25   |   1/0 0p  83s L25   |   2/1 0p  84s L25 
23 Broken Watchtowers    1/0 1p 191s L26   |   1/0 2p 186s L26   |   1/0 1p 190s L26 
24 Pepper Barracks       2/0 1p 145s L28   |   3/0 0p 105s L28   |   2/0 6p 141s L27 
25 Moonlit Approach      1/0 5p 141s L28   |   1/0 1p 147s L29   |   1/0 2p 123s L28 
26 The Dungeons          2/1 4p 160s L29   |   1/0 2p 162s L30   |   2/1 2p 130s L30 
27 Captains' Court       4/2 9p 156s L33   |   1/0 2p 147s L31   |   1/0 1p 174s L31 
28 Outer Wall            1/0 1p  66s L34   |   1/0 3p  88s L32   |   1/0 0p  70s L32 
29 Inner Keep            1/0 12p 158s L35   |   1/0 5p 223s L33   |   1/0 6p 186s L33 
30 Overlord's Hall       1/0 6p 113s L36   |   1/0 5p 155s L34   |   1/0 2p 124s L34

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     3/2 1p 116s L 3   |   6/5 0p 129s L 3   |   2/1 4p 165s L 2 
 2 Date Palm Groves      2/1 0p 189s L 5   |   2/1 1p 141s L 5   |   3/1 2p 169s L 5 
 3 Reed Marsh            1/0 1p 186s L 6   |   1/0 1p 104s L 6   |   1/0 1p 117s L 6 
 4 The Old Mill          1/0 1p  89s L 7   |   1/0 2p  89s L 6   |   1/0 1p 147s L 6 
 5 Orchard Maze          1/0 5p 170s L 7   |   2/0 4p 201s L 7   |   2/0 4p 243s L 8 
 6 Melon Camp            4/0 1p 122s L 9   |   4/0 0p 130s L 9   |   3/0 2p 173s L 9 
 7 Shifting Sands        1/0 0p 133s L10   |   1/0 0p 119s L10   |   1/0 0p 155s L10 
 8 Lost Caravan          1/0 1p 120s L10   |   1/0 0p 138s L11   |   1/0 0p 141s L10 
 9 Bandit Hideout        1/0 2p 175s L11   |   1/0 1p 188s L12   |   1/0 1p 159s L11 
10 Sandstorm Pit         4/1 2p  87s L13   |   1/0 0p  93s L12   |   2/0 2p  80s L12 
11 Buried Road           1/0 5p 193s L13   |   3/0 1p 192s L14   |   2/0 0p 185s L14 
12 Citrus Fort           3/0 0p 153s L15   |   3/0 3p 116s L15   |   3/0 1p 144s L15 
13 Canyon Mouth          1/0 0p 102s L16   |   1/0 4p  93s L16   |   1/0 0p  99s L16 
14 Quarry Prisoners      1/0 1p 110s L16   |   1/0 1p 141s L17   |   1/0 0p 117s L16 
15 Echo Cliffs           1/0 1p 134s L17   |   1/0 3p 131s L18   |   1/0 0p 136s L17 
16 The Rockfall          2/0 0p  83s L18   |   1/0 0p 100s L19   |   2/0 0p  84s L18 
17 Deep Gorge            2/0 0p 145s L20   |   1/0 1p 132s L19   |   2/0 0p 150s L20 
18 Carrot Stronghold     3/0 1p  98s L22   |   3/0 2p 119s L21   |   3/0 1p 109s L22 
19 Wet Fields            1/0 2p 125s L23   |   1/0 4p 122s L22   |   1/0 0p 128s L22 
20 Flooded Village       1/0 5p 115s L23   |   1/0 4p 161s L23   |   1/0 0p 118s L23 
21 Spear Hills           1/0 5p 126s L24   |   1/0 5p 162s L24   |   1/0 0p 145s L24 
22 Eye of the Storm      1/0 1p  82s L25   |   1/0 2p 103s L25   |   2/1 0p  98s L25 
23 Broken Watchtowers    2/1 3p 154s L26   |   1/0 6p 259s L26   |   1/0 1p 166s L26 
24 Pepper Barracks       2/0 1p 137s L28   |   3/0 2p 173s L28   |   2/0 1p 122s L27 
25 Moonlit Approach      2/1 3p 110s L29   |   2/1 6p 194s L30   |   1/0 1p 139s L28 
26 The Dungeons          2/1 4p 141s L31   |   1/0 1p 151s L30   |   1/0 4p 187s L30 
27 Captains' Court       2/1 5p 157s L32   |   1/0 3p 205s L32   |   1/0 2p 184s L31 
28 Outer Wall            8/5 1p  89s L35   |   1/0 0p 112s L32   |   2/1 3p  77s L32 
29 Inner Keep            1/0 10p 193s L36   |   1/0 2p 172s L33   |   1/0 5p 186s L33 
30 Overlord's Hall       1/0 5p 163s L36   |   1/0 1p 121s L34   |   4/2 2p 109s L36

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     3/2 1p 104s L 3   |   2/1 9p 149s L 2   |   4/3 0p 101s L 3 
 2 Date Palm Groves      2/1 4p 126s L 5   |   3/1 3p 137s L 5   |   2/1 0p  99s L 5 
 3 Reed Marsh            1/0 6p 116s L 5   |   1/0 0p 111s L 6   |   1/0 0p  86s L 6 
 4 The Old Mill          2/0 3p  61s L 6   |   1/0 3p  92s L 6   |   1/0 2p  74s L 7 
 5 Orchard Maze          2/0 6p 100s L 7   |   2/0 5p 178s L 8   |   1/0 6p 130s L 8 
 6 Melon Camp            4/0 1p  81s L 9   |   4/0 6p 163s L10   |   4/1 2p  87s L 9 
 7 Shifting Sands        1/0 2p  83s L10   |   1/0 4p 115s L10   |   1/0 0p 105s L10 
 8 Lost Caravan          1/0 1p  75s L11   |   1/0 3p 106s L11   |   1/0 1p  95s L10 
 9 Bandit Hideout        1/0 1p  97s L11   |   1/0 6p 151s L12   |   1/0 0p 115s L11 
10 Sandstorm Pit         2/0 0p  51s L12   |   1/0 0p  62s L12   |   2/0 0p  64s L12 
11 Buried Road           2/0 0p 112s L14   |   2/0 0p 137s L14   |   2/0 0p 149s L14 
12 Citrus Fort           3/0 1p 113s L15   |   3/0 0p 136s L15   |   3/0 0p 114s L16 
13 Canyon Mouth          1/0 0p  73s L16   |   1/0 1p  82s L16   |   1/0 0p  78s L16 
14 Quarry Prisoners      1/0 1p  96s L17   |   1/0 2p 112s L17   |   1/0 1p 107s L17 
15 Echo Cliffs           1/0 2p 125s L18   |   1/0 1p 100s L17   |   1/0 0p 119s L18 
16 The Rockfall          1/0 2p  78s L18   |   2/0 1p  67s L18   |   2/1 0p  72s L19 
17 Deep Gorge            2/0 2p 133s L20   |   2/0 1p 118s L20   |   1/0 0p  98s L20 
18 Carrot Stronghold     4/1 1p  88s L22   |   3/0 0p  98s L22   |   3/0 0p 132s L22 
19 Wet Fields            2/1 5p  89s L23   |   1/0 1p 129s L22   |   2/1 4p 132s L23 
20 Flooded Village       4/2 2p  73s L26   |   1/0 0p 107s L23   |   1/0 2p 109s L24 
21 Spear Hills           1/0 4p 110s L27   |   1/0 4p 143s L24   |   2/1 1p 133s L25 
22 Eye of the Storm      1/0 4p  57s L27   |   1/0 0p  74s L25   |   2/1 2p  83s L26 
23 Broken Watchtowers    1/0 1p  98s L28   |   1/0 2p 146s L26   |   2/1 5p 111s L28 
24 Pepper Barracks       2/1 0p  72s L29   |   2/0 2p 144s L28   |   2/1 2p  65s L28 
25 Moonlit Approach      4/2 0p  81s L31   |   1/0 3p  97s L29   |   2/1 5p  95s L29 
26 The Dungeons          1/0 2p  97s L32   |   2/1 2p 114s L30   |   1/0 2p 125s L31 
27 Captains' Court       4/2 1p 107s L34   |   1/0 5p 122s L31   |   1/0 1p 133s L32 
28 Outer Wall            4/2 1p  56s L36   |   1/0 1p  73s L32   |   1/0 4p  76s L33 
29 Inner Keep            4/2 3p 127s L37   |   2/1 1p 169s L34   |   1/0 4p 194s L34 
30 Overlord's Hall       1/0 2p  92s L37   |   1/0 5p 116s L35   |   2/1 3p 146s L35
```
