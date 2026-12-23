# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, uses gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.10.0), with a trick for every raider and new leaders:** the 30 maps take 44 to 89 visits (on average 53; 0.9.0: 50), of which about 11 are lost (0.9.0: 9). All 450 maps were beaten. The most for one map was 26 visits: a slow Swordsman at Wet Fields. That map is hard for slow players who fight up close, but not because of the tricks: in 20 tries each, a slow Swordsman now wins it 10 times (0.9.0: 3) and a slow Assassin 9 times (0.9.0: 8). Raiders have 2% more health and 1% more damage than in 0.9.0. In 0.9.0 the 30 maps took 44 to 62 visits (on average 50; 0.8.2: 52) of about two minutes each for the bot, of which about 9 are lost (0.8.2: 9). The most for one map was 14 visits. All 450 maps were beaten. The bot also builds the camp, harvests, sends companions out and takes the lessons (it always knows the words). Raiders have 2.5% more health and damage and from level 12 on a level asks up to 5% more experience, to make up for that.

**Classes.** Lost maps per story, average of three players. Before, the Heavy Swordsman was the toughest and also hit as fast as the others. Now his blows take 60% longer and most of them stun.

| Class | 0.8.2 | 0.9.0 | 0.10.0 |
|---|---|---|---|
| Swordsman | 14 | 13 | 17 |
| Archer | 10 | 6 | 11 |
| Heavy Swordsman | 3 | 8 | 6 |
| Support | 9 | 6 | 10 |
| Assassin | 11 | 10 | 9 |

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
days: 5 1 1
 1 The Broken Bridge     2/1 8p 118s L 2   |   2/1 9p 119s L 2   |   2/1 7p 124s L 2 
 2 Date Palm Groves      3/1 3p 144s L 5   |   2/0 5p 141s L 4   |   2/0 2p 170s L 4 
 3 Reed Marsh            1/0 3p  91s L 6   |   1/0 3p 102s L 5   |   1/0 0p 128s L 5 
 4 The Old Mill          1/0 5p  85s L 6   |   2/0 0p  68s L 6   |   2/0 2p  79s L 6 
 5 Orchard Maze          3/1 6p 121s L 8   |   2/0 6p 177s L 8   |   3/1 7p 171s L 8 
 6 Melon Camp            2/0 4p  86s L 9   |   4/0 3p  97s L 9   |   3/0 4p 134s L 9 
 7 Shifting Sands        1/0 5p  76s L10   |   1/0 0p  87s L10   |   1/0 2p 118s L10 
 8 Lost Caravan          1/0 3p  83s L11   |   1/0 1p  84s L11   |   1/0 2p 107s L11 
 9 Bandit Hideout        1/0 10p 112s L11   |   1/0 1p 120s L12   |   2/1 2p 118s L12 
10 Sandstorm Pit         3/1 4p  63s L13   |   1/0 1p  73s L12   |   1/0 0p  60s L13 
11 Buried Road           2/1 10p 131s L14   |   2/0 2p 133s L13   |   1/0 4p 170s L14 
12 Citrus Fort           5/2 3p 100s L16   |   3/0 2p  78s L15   |   3/0 1p 114s L15 
13 Canyon Mouth          1/0 1p  65s L17   |   1/0 1p  55s L16   |   1/0 0p  77s L16 
14 Quarry Prisoners      1/0 5p 111s L18   |   1/0 1p  88s L17   |   1/0 0p 110s L16 
15 Echo Cliffs           1/0 1p 126s L19   |   1/0 5p  96s L18   |   1/0 0p 136s L17 
16 The Rockfall          1/0 0p  64s L19   |   2/1 1p  61s L19   |   2/0 1p  75s L18 
17 Deep Gorge            1/0 2p 109s L20   |   1/0 2p  90s L20   |   2/0 0p 152s L20 
18 Carrot Stronghold     3/0 8p 102s L22   |   3/0 3p 101s L22   |   2/0 0p 119s L21 
19 Wet Fields           26/17 1p  99s L28   |   1/0 7p 129s L23   |   1/0 0p 154s L22 
20 Flooded Village       4/2 4p  88s L29   |   1/0 8p 124s L23   |   1/0 0p 122s L23 
21 Spear Hills           1/0 2p 115s L29   |   2/1 8p 145s L25   |   1/0 3p 157s L24 
22 Eye of the Storm      1/0 4p  56s L30   |   2/1 8p  84s L26   |   4/2 0p  64s L27 
23 Broken Watchtowers    2/1 7p 128s L31   |   1/0 8p 142s L27   |   1/0 1p 121s L28 
24 Pepper Barracks       1/0 2p  28s L31   |   1/0 1p  35s L27   |   1/0 1p  98s L28 
25 Moonlit Approach      1/0 4p 105s L32   |   1/0 9p 125s L27   |   1/0 1p  89s L29 
26 The Dungeons          2/1 3p 107s L33   |   2/1 6p 140s L29   |   1/0 0p 111s L30 
27 Captains' Court       8/5 0p  95s L36   |   1/0 10p 148s L30   |   1/0 1p 101s L31 
28 Outer Wall            2/1 2p  65s L36   |   1/0 2p  69s L31   |   2/1 1p  72s L32 
29 Inner Keep            7/4 3p 133s L38   |   2/1 7p 165s L33   |   1/0 3p 135s L33 
30 Overlord's Hall       1/0 2p 111s L39   |   1/0 5p 121s L34   |   1/0 0p 100s L34 

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 3 1
 1 The Broken Bridge     2/1 2p 222s L 2   |   3/2 0p 150s L 3   |   2/1 3p 254s L 2 
 2 Date Palm Groves      2/0 1p 191s L 4   |   1/0 0p 168s L 4   |   2/0 1p 185s L 4 
 3 Reed Marsh            1/0 1p 195s L 6   |   1/0 0p 212s L 5   |   1/0 0p 175s L 5 
 4 The Old Mill          1/0 3p  93s L 6   |   3/1 2p 101s L 7   |   2/0 2p  87s L 6 
 5 Orchard Maze          2/0 4p 197s L 8   |   1/0 2p 209s L 8   |   2/0 0p 217s L 8 
 6 Melon Camp            3/0 2p 131s L 9   |   3/0 0p 123s L 9   |   4/1 0p 109s L10 
 7 Shifting Sands        1/0 4p 157s L10   |   1/0 3p 153s L10   |   2/1 1p 110s L11 
 8 Lost Caravan          1/0 1p 174s L11   |   1/0 0p 156s L11   |   1/0 0p 115s L11 
 9 Bandit Hideout        1/0 4p 240s L11   |   1/0 0p 159s L12   |   1/0 1p 182s L12 
10 Sandstorm Pit         2/0 1p  71s L13   |   1/0 0p  63s L12   |   1/0 1p  81s L13 
11 Buried Road           1/0 1p 190s L14   |   2/0 0p 184s L14   |   1/0 2p 239s L14 
12 Citrus Fort           3/0 0p 126s L15   |   3/0 1p 121s L15   |   3/0 1p 151s L15 
13 Canyon Mouth          1/0 0p 111s L16   |   1/0 3p 112s L16   |   1/0 0p 135s L16 
14 Quarry Prisoners      1/0 1p 167s L16   |   1/0 3p 169s L17   |   1/0 1p 196s L17 
15 Echo Cliffs           1/0 3p 211s L17   |   2/1 2p 183s L18   |   1/0 2p 173s L18 
16 The Rockfall          2/0 2p 105s L18   |   5/3 1p  86s L21   |   1/0 0p  90s L18 
17 Deep Gorge            2/0 3p 174s L20   |   1/0 4p 218s L22   |   2/0 0p 164s L20 
18 Carrot Stronghold     3/0 3p 153s L22   |   4/2 4p 117s L23   |   3/0 3p 169s L22 
19 Wet Fields            1/0 7p 175s L22   |   2/1 2p 171s L25   |   1/0 2p 173s L23 
20 Flooded Village       1/0 1p 174s L23   |   1/0 3p 123s L25   |   1/0 0p 198s L24 
21 Spear Hills           1/0 6p 198s L24   |  11/7 3p 142s L29   |   1/0 2p 228s L25 
22 Eye of the Storm      1/0 6p 100s L25   |   1/0 3p  68s L30   |   1/0 2p 112s L25 
23 Broken Watchtowers    1/0 6p 190s L26   |   4/2 9p 166s L31   |   1/0 1p 201s L26 
24 Pepper Barracks       2/0 5p 154s L28   |   1/0 2p  34s L31   |   2/0 0p 168s L28 
25 Moonlit Approach      1/0 5p 158s L28   |   2/1 12p 132s L32   |   1/0 3p 157s L28 
26 The Dungeons          4/2 7p 172s L31   |   8/5 3p 130s L35   |   1/0 2p 203s L30 
27 Captains' Court       1/0 1p 201s L32   |   2/1 3p 120s L36   |   1/0 2p 180s L31 
28 Outer Wall            1/0 4p  83s L33   |   1/0 1p  73s L36   |   1/0 3p 100s L32 
29 Inner Keep            1/0 2p 232s L34   |   4/2 6p 172s L37   |   1/0 5p 281s L33 
30 Overlord's Hall       1/0 6p 168s L35   |   1/0 3p 113s L38   |   1/0 6p 184s L34 

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     1/0 3p 190s L 2   |   1/0 7p 208s L 2   |   1/0 2p 212s L 2 
 2 Date Palm Groves      3/1 5p 150s L 5   |   2/0 2p 177s L 4   |   2/0 7p 252s L 4 
 3 Reed Marsh            1/0 3p 111s L 5   |   1/0 0p 158s L 5   |   1/0 0p 170s L 5 
 4 The Old Mill          2/0 0p  77s L 7   |   2/0 2p 102s L 6   |   2/0 0p  96s L 6 
 5 Orchard Maze          1/0 1p 168s L 7   |   2/0 2p 254s L 8   |   2/0 1p 228s L 8 
 6 Melon Camp            5/1 4p 160s L10   |   4/0 3p 160s L10   |   3/0 0p 115s L 9 
 7 Shifting Sands        1/0 2p 116s L11   |   1/0 2p 139s L10   |   1/0 0p 146s L10 
 8 Lost Caravan          1/0 1p 128s L11   |   1/0 1p 146s L11   |   1/0 0p 151s L11 
 9 Bandit Hideout        1/0 0p 162s L12   |   2/1 3p 160s L12   |   1/0 6p 198s L11 
10 Sandstorm Pit         1/0 1p 101s L13   |   1/0 2p  94s L13   |   2/0 3p 101s L13 
11 Buried Road           2/1 4p 213s L14   |   1/0 4p 231s L14   |   1/0 6p 244s L13 
12 Citrus Fort           3/0 3p 170s L16   |   4/0 2p 172s L15   |   4/1 1p 171s L16 
13 Canyon Mouth          1/0 0p  95s L16   |   1/0 1p 110s L16   |   1/0 4p 138s L16 
14 Quarry Prisoners      1/0 0p  96s L17   |   1/0 0p 123s L17   |   1/0 2p 167s L17 
15 Echo Cliffs           1/0 0p 102s L18   |   1/0 0p 152s L18   |   1/0 4p 213s L18 
16 The Rockfall          1/0 0p  64s L19   |   1/0 1p 102s L18   |   1/0 2p  93s L19 
17 Deep Gorge            1/0 1p 105s L19   |   2/0 0p 150s L20   |   1/0 0p 146s L20 
18 Carrot Stronghold     3/0 2p 105s L22   |   2/0 3p 148s L21   |   2/0 3p 174s L21 
19 Wet Fields            1/0 4p 120s L23   |   1/0 7p 176s L22   |   4/2 5p 193s L24 
20 Flooded Village       1/0 5p 109s L23   |   4/2 2p 167s L24   |   1/0 4p 197s L25 
21 Spear Hills           1/0 2p 132s L24   |   1/0 7p 183s L25   |   1/0 6p 219s L26 
22 Eye of the Storm      2/1 1p  73s L25   |   1/0 5p 100s L26   |   1/0 1p 123s L26 
23 Broken Watchtowers    1/0 4p 167s L26   |   7/4 2p 169s L30   |   1/0 5p 213s L27 
24 Pepper Barracks       2/0 2p 107s L28   |   1/0 2p 135s L30   |   1/0 0p  38s L27 
25 Moonlit Approach      1/0 0p 122s L29   |   1/0 4p 145s L31   |   1/0 7p 174s L28 
26 The Dungeons          1/0 1p 154s L30   |   2/1 2p 161s L32   |   1/0 9p 220s L29 
27 Captains' Court       1/0 2p 160s L31   |   4/2 2p 165s L35   |   1/0 1p 171s L30 
28 Outer Wall            1/0 1p 118s L32   |   1/0 1p 102s L35   |   1/0 0p  87s L31 
29 Inner Keep            1/0 7p 193s L33   |   1/0 1p 232s L36   |   1/0 7p 225s L33 
30 Overlord's Hall       2/1 3p 132s L35   |   1/0 2p 202s L37   |   2/1 1p 127s L34 

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 3 1
 1 The Broken Bridge     3/2 6p 164s L 3   |   4/3 8p 178s L 2   |   2/1 5p 185s L 2 
 2 Date Palm Groves      2/1 3p 228s L 5   |   2/0 2p 169s L 4   |   2/0 1p 217s L 4 
 3 Reed Marsh            1/0 1p 192s L 6   |   1/0 0p 150s L 5   |   1/0 0p 237s L 5 
 4 The Old Mill          1/0 3p 161s L 6   |   2/0 0p  90s L 7   |   2/0 0p 133s L 7 
 5 Orchard Maze          2/0 7p 219s L 7   |   1/0 0p 187s L 7   |   1/0 2p 288s L 7 
 6 Melon Camp            4/0 3p 119s L 9   |   3/0 0p 168s L 9   |   4/0 2p 256s L10 
 7 Shifting Sands        1/0 3p 125s L10   |   1/0 0p 171s L10   |   1/0 1p 109s L10 
 8 Lost Caravan          1/0 0p 158s L11   |   1/0 0p 162s L10   |   1/0 3p 131s L11 
 9 Bandit Hideout        1/0 4p 223s L11   |   1/0 0p 185s L11   |   1/0 2p 165s L12 
10 Sandstorm Pit         2/0 0p 123s L12   |   3/0 0p 118s L13   |   1/0 0p  92s L12 
11 Buried Road           2/0 3p 276s L13   |   1/0 1p 285s L14   |   2/0 1p 164s L14 
12 Citrus Fort           4/0 0p 221s L15   |   3/0 1p 195s L15   |   3/0 0p 155s L15 
13 Canyon Mouth          1/0 2p 129s L16   |   1/0 0p 143s L16   |   1/0 0p  99s L16 
14 Quarry Prisoners      1/0 1p 193s L17   |   1/0 0p 199s L17   |   1/0 0p 126s L17 
15 Echo Cliffs           1/0 7p 229s L18   |   1/0 0p 152s L18   |   1/0 0p 173s L18 
16 The Rockfall          1/0 0p 120s L18   |   1/0 0p 101s L19   |   2/1 1p  95s L19 
17 Deep Gorge            2/0 2p 236s L20   |   1/0 1p 146s L19   |   1/0 0p 172s L20 
18 Carrot Stronghold     3/0 5p 222s L22   |   3/0 2p 166s L22   |   3/0 0p 139s L21 
19 Wet Fields            1/0 5p 138s L22   |   1/0 6p 199s L22   |   1/0 8p 191s L22 
20 Flooded Village       1/0 4p 125s L23   |   1/0 5p 146s L23   |   1/0 5p 150s L23 
21 Spear Hills           1/0 7p 156s L24   |   4/2 3p 162s L26   |   2/1 3p 188s L24 
22 Eye of the Storm      1/0 6p  86s L25   |   1/0 4p 105s L26   |   2/1 2p  91s L26 
23 Broken Watchtowers    2/1 7p 176s L27   |   2/1 11p 231s L28   |   1/0 8p 197s L27 
24 Pepper Barracks       1/0 0p  35s L27   |  17/11 3p 153s L31   |   1/0 0p  42s L27 
25 Moonlit Approach      1/0 7p 157s L28   |   1/0 1p 137s L32   |   1/0 3p 109s L28 
26 The Dungeons          1/0 2p 193s L29   |   4/2 1p 178s L34   |   2/1 6p 122s L30 
27 Captains' Court       1/0 5p 169s L30   |   1/0 2p 173s L34   |   1/0 1p 139s L31 
28 Outer Wall            1/0 0p 102s L31   |   2/1 3p  78s L35   |   1/0 1p  67s L32 
29 Inner Keep            1/0 6p 206s L32   |   1/0 3p 158s L36   |   1/0 4p 152s L33 
30 Overlord's Hall       2/0 4p 145s L34   |   1/0 3p 124s L37   |   1/0 2p 111s L34 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     3/2 0p  85s L 3   |   3/2 6p 113s L 3   |   3/2 1p 107s L 3 
 2 Date Palm Groves      2/1 5p 111s L 5   |   4/2 6p 147s L 5   |   2/1 7p 141s L 5 
 3 Reed Marsh            1/0 6p 100s L 6   |   1/0 2p 111s L 6   |   4/2 2p 125s L 7 
 4 The Old Mill          1/0 3p  86s L 6   |   1/0 0p  91s L 7   |   1/0 1p  81s L 7 
 5 Orchard Maze          3/0 3p 134s L 8   |   1/0 0p 123s L 8   |   1/0 1p 153s L 8 
 6 Melon Camp            3/0 3p  97s L 9   |   3/0 1p  83s L 9   |   2/0 1p 161s L 9 
 7 Shifting Sands        1/0 2p 100s L10   |   1/0 0p  94s L10   |   1/0 1p  98s L10 
 8 Lost Caravan          1/0 1p 100s L11   |   1/0 0p  98s L11   |   1/0 0p  98s L11 
 9 Bandit Hideout        1/0 1p 110s L12   |   1/0 0p 106s L12   |   1/0 4p 136s L11 
10 Sandstorm Pit         1/0 1p  76s L12   |   1/0 0p  56s L12   |   2/0 1p  67s L12 
11 Buried Road           2/0 0p 143s L14   |   3/0 1p 131s L14   |   2/0 0p 113s L14 
12 Citrus Fort           3/0 1p  91s L15   |   3/0 2p 103s L15   |   4/0 0p  85s L16 
13 Canyon Mouth          1/0 4p  84s L16   |   1/0 0p  72s L16   |   1/0 1p  68s L16 
14 Quarry Prisoners      1/0 3p 110s L17   |   1/0 1p 112s L17   |   1/0 1p 105s L17 
15 Echo Cliffs           1/0 6p 144s L18   |   1/0 2p 137s L18   |   1/0 2p 112s L18 
16 The Rockfall          1/0 5p  86s L18   |   1/0 0p  71s L18   |   2/1 1p  71s L19 
17 Deep Gorge            2/0 7p 154s L20   |   2/0 0p 127s L20   |   1/0 1p 116s L20 
18 Carrot Stronghold     3/0 3p  95s L22   |   3/0 0p 135s L22   |   2/0 0p 107s L21 
19 Wet Fields            1/0 3p 124s L23   |   1/0 2p 129s L22   |   1/0 3p 126s L22 
20 Flooded Village       1/0 0p 115s L24   |   1/0 2p 118s L23   |   1/0 4p 128s L23 
21 Spear Hills           1/0 3p 122s L25   |   1/0 6p 161s L24   |   1/0 6p 152s L24 
22 Eye of the Storm      1/0 1p  84s L26   |   1/0 2p  71s L25   |   1/0 1p  74s L24 
23 Broken Watchtowers    2/1 0p 141s L27   |   1/0 6p 156s L26   |   5/2 2p 155s L29 
24 Pepper Barracks       1/0 1p  36s L27   |   2/0 3p 109s L27   |   1/0 3p 153s L29 
25 Moonlit Approach      5/3 8p 117s L31   |   1/0 8p 117s L28   |   2/1 8p 122s L30 
26 The Dungeons          1/0 6p 130s L32   |   1/0 5p 143s L30   |   2/1 4p 136s L32 
27 Captains' Court       2/1 2p 133s L33   |   2/1 7p 137s L31   |   2/1 7p 165s L33 
28 Outer Wall            1/0 0p  74s L33   |   2/1 4p  75s L33   |   2/1 1p  78s L34 
29 Inner Keep            1/0 1p 159s L35   |   1/0 3p 172s L34   |   2/1 1p 150s L36 
30 Overlord's Hall       1/0 5p 106s L36   |   1/0 3p 135s L35   |   1/0 3p 104s L36 
```
