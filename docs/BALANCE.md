# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, uses gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.8):** gadgets and craftwork make heroes stronger, so raiders have about 14% more health and leaders 22%, and both hit harder. The 30 maps take 50 to 65 visits (on average 56; 0.7: 61), of which about 6 are lost (0.7: 10). The most for one map was 7 visits (0.7: 16). The story is a little kinder than 0.7 and has fewer walls; who wants it harder finds that in the challenges. All 450 maps were beaten. The five tries a day never held the bot up: the whole story fits into the tries of one or two days.

**Challenges,** measured at level 19 to 21 on five maps of the middle regions, ten games each (`play(..., twists)` in `tools/bot.ts`):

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
 1 The Broken Bridge     2/1 5p  59s L 3   |   2/1 1p  51s L 3   |   3/2 0p  40s L 3 
 2 Date Palm Groves      2/1 3p  70s L 4   |   2/1 1p  71s L 4   |   1/0 3p  70s L 4 
 3 Reed Marsh            1/0 2p  50s L 5   |   1/0 1p  59s L 5   |   1/0 1p  64s L 5 
 4 The Old Mill          6/2 1p  39s L 8   |   3/1 4p  47s L 7   |   2/0 3p  50s L 6 
 5 Orchard Maze          1/0 0p  63s L 8   |   1/0 3p  60s L 7   |   3/0 0p  66s L 7 
 6 Melon Camp            2/0 0p  48s L 9   |   6/0 1p  66s L 9   |   4/0 0p  63s L 9 
 7 Shifting Sands        1/0 0p  40s L10   |   1/0 2p  42s L 9   |   1/0 1p  52s L10 
 8 Lost Caravan          1/0 0p  45s L10   |   1/0 0p  54s L10   |   1/0 0p  57s L11 
 9 Bandit Hideout        1/0 0p  48s L11   |   1/0 0p  52s L11   |   1/0 0p  72s L11 
10 Sandstorm Pit         4/0 0p  43s L12   |   4/0 2p  49s L13   |   2/0 2p  47s L12 
11 Buried Road           2/0 1p  66s L13   |   1/0 0p  72s L13   |   2/0 3p  79s L13 
12 Citrus Fort           4/0 2p  58s L15   |   5/0 4p  79s L15   |   4/0 1p  73s L15 
13 Canyon Mouth          1/0 0p  38s L15   |   1/0 1p  42s L16   |   1/0 2p  39s L16 
14 Quarry Prisoners      1/0 1p  49s L16   |   1/0 1p  39s L16   |   1/0 1p  52s L17 
15 Echo Cliffs           1/0 0p  53s L17   |   1/0 0p  61s L17   |   1/0 0p  45s L17 
16 The Rockfall          4/0 0p  39s L19   |   2/0 2p  51s L18   |   2/0 0p  49s L18 
17 Deep Gorge            1/0 0p  62s L19   |   6/2 3p  88s L21   |   2/0 0p  43s L19 
18 Carrot Stronghold     3/0 0p  56s L21   |   2/1 3p  81s L22   |   3/0 0p  38s L21 
19 Wet Fields            1/0 1p  60s L22   |   2/1 4p  54s L22   |   1/0 0p  43s L22 
20 Flooded Village       1/0 0p  62s L23   |   1/0 3p  65s L23   |   1/0 0p  56s L23 
21 Spear Hills           1/0 4p  71s L24   |   1/0 3p  63s L24   |   1/0 0p  49s L24 
22 Eye of the Storm      1/0 2p  51s L24   |   1/0 2p  47s L25   |   1/0 0p  37s L25 
23 Broken Watchtowers    2/0 0p  65s L26   |   2/1 4p 102s L26   |   1/0 0p  58s L26 
24 Pepper Barracks       2/0 1p  69s L27   |   6/3 4p  66s L29   |   3/0 2p  48s L28 
25 Moonlit Approach      1/0 0p  45s L28   |   1/0 1p  42s L30   |   1/0 0p  36s L29 
26 The Dungeons          1/0 2p  65s L29   |   4/2 1p  61s L32   |   2/1 2p  58s L30 
27 Captains' Court       1/0 5p  67s L30   |   2/1 0p  75s L34   |   1/0 1p  58s L31 
28 Outer Wall            4/2 0p  48s L32   |   1/0 1p  43s L34   |   1/0 1p  37s L32 
29 Inner Keep            4/2 0p  82s L34   |   2/1 1p  94s L35   |   1/0 4p  77s L33 
30 Overlord's Hall       1/0 1p  65s L35   |   1/0 2p  53s L36   |   1/0 2p  53s L33

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     2/1 5p  93s L 3   |   1/0 3p 136s L 2   |   3/2 0p  73s L 3 
 2 Date Palm Groves      4/2 0p  84s L 5   |   2/0 1p  98s L 4   |   4/2 0p 103s L 5 
 3 Reed Marsh            1/0 1p  96s L 6   |   1/0 0p  67s L 5   |   1/0 1p 112s L 6 
 4 The Old Mill          4/2 3p  46s L 8   |   3/0 2p  46s L 7   |   2/1 2p  60s L 7 
 5 Orchard Maze          1/0 0p 106s L 9   |   1/0 0p  67s L 7   |   1/0 0p 104s L 8 
 6 Melon Camp            1/0 2p  59s L 9   |   5/0 0p  49s L 9   |   3/0 0p  57s L 9 
 7 Shifting Sands        1/0 1p  58s L 9   |   1/0 1p  53s L10   |   1/0 3p  47s L10 
 8 Lost Caravan          1/0 0p  66s L10   |   1/0 0p  63s L10   |   1/0 1p  60s L11 
 9 Bandit Hideout        1/0 1p  70s L11   |   1/0 0p  56s L11   |   1/0 0p  75s L11 
10 Sandstorm Pit         4/0 3p  47s L12   |   3/0 0p  49s L12   |   3/0 0p  63s L12 
11 Buried Road           3/0 0p  92s L14   |   2/0 0p 105s L14   |   2/0 1p 107s L14 
12 Citrus Fort           4/0 1p  64s L15   |   3/0 1p  80s L15   |   4/0 1p 106s L15 
13 Canyon Mouth          1/0 5p  58s L16   |   1/0 2p  73s L16   |   1/0 1p  51s L15 
14 Quarry Prisoners      1/0 1p  50s L16   |   1/0 0p  73s L16   |   1/0 1p  65s L16 
15 Echo Cliffs           1/0 1p  88s L17   |   1/0 1p 112s L17   |   1/0 0p  87s L17 
16 The Rockfall          4/0 0p  48s L19   |   3/0 0p  63s L18   |   4/1 0p  44s L19 
17 Deep Gorge            1/0 0p  89s L20   |   2/0 0p  96s L20   |   1/0 3p  93s L20 
18 Carrot Stronghold     3/0 2p  72s L21   |   4/0 0p  84s L21   |   3/0 1p  83s L21 
19 Wet Fields            1/0 0p  74s L21   |   1/0 0p  78s L22   |   2/1 0p  67s L22 
20 Flooded Village       1/0 2p  74s L22   |   1/0 0p 101s L23   |   1/0 0p  85s L23 
21 Spear Hills           1/0 2p  88s L23   |   1/0 1p 110s L24   |   1/0 3p  82s L24 
22 Eye of the Storm      2/0 0p  39s L24   |   1/0 1p  46s L24   |   1/0 1p  46s L25 
23 Broken Watchtowers    2/0 2p 101s L26   |   2/0 2p  99s L26   |   1/0 2p  91s L26 
24 Pepper Barracks       3/0 0p  70s L27   |   3/0 5p  92s L27   |   3/0 2p  91s L28 
25 Moonlit Approach      1/0 2p  51s L28   |   2/1 4p  87s L29   |   1/0 3p  84s L28 
26 The Dungeons          1/0 0p  75s L29   |   2/1 3p 107s L30   |   7/4 0p  72s L32 
27 Captains' Court       1/0 2p  85s L30   |   1/0 2p 113s L31   |   1/0 4p  94s L33 
28 Outer Wall            1/0 1p  30s L31   |   1/0 0p  52s L32   |   1/0 4p  41s L33 
29 Inner Keep            1/0 5p 102s L32   |   4/2 1p 134s L35   |   1/0 2p 107s L34 
30 Overlord's Hall       2/0 5p  84s L34   |   1/0 1p  76s L35   |   2/1 1p  69s L35

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     1/0 3p  82s L 2   |   1/0 0p  79s L 2   |   1/0 0p  85s L 2 
 2 Date Palm Groves      3/1 3p  51s L 5   |   2/0 1p  88s L 4   |   2/0 1p  66s L 4 
 3 Reed Marsh            2/1 0p  56s L 6   |   1/0 0p  80s L 5   |   1/0 0p  64s L 5 
 4 The Old Mill          1/0 3p  63s L 6   |   3/0 1p  61s L 7   |   3/0 0p  54s L 7 
 5 Orchard Maze          2/0 3p  90s L 7   |   1/0 1p  95s L 7   |   1/0 0p  52s L 7 
 6 Melon Camp            4/0 4p  87s L 9   |   4/0 2p 117s L 9   |   4/0 0p  58s L 9 
 7 Shifting Sands        1/0 0p  58s L10   |   1/0 0p  59s L10   |   1/0 1p  53s L10 
 8 Lost Caravan          1/0 0p  60s L10   |   1/0 2p  68s L10   |   1/0 2p  64s L10 
 9 Bandit Hideout        1/0 0p  51s L11   |   1/0 2p  68s L11   |   1/0 0p  56s L11 
10 Sandstorm Pit         3/0 0p  38s L12   |   3/0 1p  57s L12   |   3/0 0p  49s L12 
11 Buried Road           2/0 1p  59s L14   |   3/0 1p  96s L13   |   2/0 0p  89s L13 
12 Citrus Fort           4/0 0p  51s L16   |   3/0 0p  64s L15   |   4/0 0p  63s L15 
13 Canyon Mouth          1/0 0p  43s L16   |   1/0 0p  43s L15   |   1/0 1p  44s L15 
14 Quarry Prisoners      1/0 1p  62s L17   |   1/0 1p  66s L16   |   1/0 0p  65s L16 
15 Echo Cliffs           1/0 0p  69s L18   |   1/0 0p  70s L17   |   1/0 0p  73s L17 
16 The Rockfall          1/0 0p  41s L18   |   3/0 1p  78s L18   |   3/0 1p  67s L18 
17 Deep Gorge            3/0 2p  65s L20   |   3/0 0p 102s L20   |   3/0 1p  93s L20 
18 Carrot Stronghold     3/0 1p  64s L21   |   3/0 0p  65s L21   |   3/0 0p  66s L21 
19 Wet Fields            1/0 3p  56s L22   |   1/0 0p  64s L22   |   1/0 3p  58s L22 
20 Flooded Village       1/0 0p  76s L23   |   1/0 0p 104s L23   |   1/0 1p  80s L23 
21 Spear Hills           1/0 1p  66s L23   |   1/0 0p  79s L24   |   1/0 2p  82s L24 
22 Eye of the Storm      2/0 0p  40s L24   |   1/0 0p  59s L24   |   1/0 1p  50s L24 
23 Broken Watchtowers    2/0 1p  87s L26   |   2/0 2p  83s L26   |   3/1 0p  91s L27 
24 Pepper Barracks       3/0 0p  48s L28   |   3/0 2p 103s L28   |   2/1 2p  75s L28 
25 Moonlit Approach      1/0 2p  53s L28   |   1/0 4p  78s L28   |   1/0 3p  60s L29 
26 The Dungeons          1/0 1p  73s L29   |   1/0 2p  90s L29   |   1/0 3p  85s L30 
27 Captains' Court       2/1 1p  71s L31   |   1/0 3p  88s L31   |   1/0 1p  96s L31 
28 Outer Wall            1/0 0p  41s L32   |   1/0 1p  43s L31   |   1/0 3p  64s L31 
29 Inner Keep            1/0 2p  89s L33   |   1/0 4p  95s L32   |   2/1 3p 153s L33 
30 Overlord's Hall       1/0 0p  60s L34   |   2/0 0p  74s L33   |   1/0 0p  74s L34

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     2/1 3p 107s L 2   |   2/1 4p  72s L 2   |   3/2 0p  66s L 3 
 2 Date Palm Groves      2/0 0p 104s L 4   |   2/0 2p  76s L 4   |   2/1 0p  78s L 5 
 3 Reed Marsh            1/0 1p  93s L 5   |   1/0 0p  86s L 5   |   2/1 0p  70s L 6 
 4 The Old Mill          3/0 1p  56s L 7   |   3/0 3p  65s L 6   |   1/0 1p  58s L 7 
 5 Orchard Maze          1/0 0p  87s L 7   |   3/1 3p  80s L 8   |   1/0 3p  84s L 7 
 6 Melon Camp            4/0 0p 106s L 9   |   3/0 2p 108s L 9   |   5/0 1p  64s L 9 
 7 Shifting Sands        1/0 2p  57s L10   |   1/0 2p  56s L10   |   1/0 1p  59s L10 
 8 Lost Caravan          1/0 1p  49s L10   |   1/0 2p  63s L11   |   1/0 1p  66s L10 
 9 Bandit Hideout        1/0 0p  45s L11   |   1/0 1p  72s L11   |   1/0 0p  58s L11 
10 Sandstorm Pit         4/0 0p  55s L12   |   2/0 0p  67s L12   |   3/0 0p  64s L12 
11 Buried Road           2/0 1p  93s L13   |   2/0 0p  93s L14   |   3/0 1p  88s L13 
12 Citrus Fort           4/0 1p  95s L15   |   3/0 0p  99s L15   |   4/0 0p  89s L15 
13 Canyon Mouth          1/0 2p  78s L15   |   1/0 1p  62s L16   |   1/0 0p  53s L15 
14 Quarry Prisoners      1/0 0p  91s L16   |   1/0 2p  71s L16   |   1/0 0p  61s L16 
15 Echo Cliffs           1/0 3p  92s L17   |   1/0 2p 100s L17   |   1/0 0p  77s L17 
16 The Rockfall          3/0 0p  61s L18   |   4/0 0p  66s L19   |   3/0 0p  65s L18 
17 Deep Gorge            2/0 0p  64s L20   |   1/0 1p 122s L19   |   2/0 0p  77s L19 
18 Carrot Stronghold     3/0 3p  64s L21   |   4/0 1p 119s L21   |   4/0 1p  91s L21 
19 Wet Fields            1/0 2p  62s L22   |   1/0 2p 105s L22   |   1/0 0p  69s L22 
20 Flooded Village       1/0 3p  72s L23   |   1/0 1p 146s L23   |   1/0 3p  90s L23 
21 Spear Hills           1/0 3p  54s L24   |   1/0 1p 140s L24   |   1/0 3p 102s L24 
22 Eye of the Storm      1/0 2p  57s L24   |   1/0 0p  95s L24   |   1/0 0p  54s L24 
23 Broken Watchtowers    2/0 4p  83s L26   |   2/0 2p  99s L26   |   2/0 0p 114s L26 
24 Pepper Barracks       3/0 4p  65s L27   |   3/0 0p 100s L28   |   3/0 0p  78s L28 
25 Moonlit Approach      1/0 4p  47s L28   |   1/0 3p  69s L28   |   2/1 2p  87s L29 
26 The Dungeons          1/0 2p  81s L29   |   1/0 1p 105s L29   |   1/0 3p 110s L30 
27 Captains' Court       1/0 6p  81s L30   |   1/0 6p 117s L30   |   2/1 3p 116s L32 
28 Outer Wall            1/0 2p  50s L31   |   1/0 1p  67s L31   |   1/0 0p  41s L32 
29 Inner Keep            2/1 2p 115s L33   |   1/0 6p 112s L32   |   2/1 8p 128s L34 
30 Overlord's Hall       2/1 1p  76s L35   |   2/0 3p  71s L34   |   1/0 2p 104s L35

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     3/2 0p  50s L 3   |   2/1 4p  43s L 2   |   3/2 0p  51s L 3 
 2 Date Palm Groves      2/1 1p  76s L 5   |   2/0 4p  69s L 4   |   2/1 1p  76s L 5 
 3 Reed Marsh            2/1 4p  58s L 5   |   1/0 6p  74s L 5   |   1/0 2p  57s L 6 
 4 The Old Mill          3/1 6p  60s L 7   |   3/1 5p  60s L 6   |   1/0 0p  55s L 6 
 5 Orchard Maze          5/3 5p  87s L 9   |   3/1 1p  97s L 8   |   3/0 2p  77s L 8 
 6 Melon Camp            1/0 4p  83s L 9   |   2/0 4p 136s L 9   |   3/0 1p  61s L 9 
 7 Shifting Sands        1/0 1p  44s L10   |   1/0 0p  50s L10   |   1/0 3p  47s L 9 
 8 Lost Caravan          1/0 1p  53s L10   |   1/0 3p  54s L10   |   1/0 1p  51s L10 
 9 Bandit Hideout        1/0 3p  67s L11   |   1/0 0p  53s L11   |   1/0 0p  49s L11 
10 Sandstorm Pit         3/0 0p  40s L12   |   3/0 0p  38s L12   |   3/0 0p  48s L12 
11 Buried Road           3/0 1p  65s L14   |   3/0 5p  72s L13   |   3/0 0p  74s L14 
12 Citrus Fort           4/0 1p  63s L15   |   4/0 0p  59s L15   |   3/0 0p  78s L15 
13 Canyon Mouth          1/0 2p  47s L16   |   1/0 1p  44s L15   |   1/0 0p  31s L16 
14 Quarry Prisoners      1/0 3p  49s L16   |   1/0 1p  59s L16   |   1/0 0p  44s L16 
15 Echo Cliffs           1/0 1p  53s L17   |   1/0 0p  85s L17   |   1/0 0p  54s L17 
16 The Rockfall          3/0 0p  53s L18   |   3/0 0p  66s L18   |   4/0 0p  41s L18 
17 Deep Gorge            2/0 1p  67s L20   |   2/0 1p  77s L20   |   2/0 0p  54s L20 
18 Carrot Stronghold     3/0 0p  59s L21   |   3/0 0p  56s L21   |   3/0 0p  46s L21 
19 Wet Fields            1/0 3p  60s L22   |   1/0 2p  47s L22   |   1/0 3p  51s L22 
20 Flooded Village       1/0 2p  70s L22   |   1/0 0p  66s L23   |   1/0 1p  55s L23 
21 Spear Hills           2/1 3p  69s L25   |   1/0 4p  68s L24   |   1/0 2p  51s L24 
22 Eye of the Storm      1/0 0p  40s L25   |   1/0 1p  40s L24   |   1/0 2p  48s L24 
23 Broken Watchtowers    1/0 0p  54s L26   |   3/1 5p  67s L26   |   2/0 4p  60s L26 
24 Pepper Barracks       3/0 1p  58s L28   |   3/0 0p  73s L28   |   3/0 0p  62s L28 
25 Moonlit Approach      2/1 2p  54s L29   |   2/1 3p  59s L29   |   1/0 1p  36s L28 
26 The Dungeons          1/0 5p  78s L30   |   7/4 2p  70s L32   |   1/0 0p  60s L29 
27 Captains' Court       7/4 1p  45s L34   |   1/0 7p  76s L33   |   1/0 5p  67s L30 
28 Outer Wall            1/0 0p  27s L34   |   2/1 2p  46s L33   |   1/0 0p  33s L31 
29 Inner Keep            2/1 0p  53s L35   |   4/2 0p  90s L36   |   2/1 3p  89s L33 
30 Overlord's Hall       1/0 1p  48s L36   |   1/0 2p  73s L37   |   1/0 2p  82s L34
```
