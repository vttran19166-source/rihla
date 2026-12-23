# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, spends points and visits the smith.

**Now (0.5):** the game is meant to be hard. 448 of 450 maps beaten within eight tries, 375 at the first try (0.4: 423), about 41 tries for the 30 maps. Leaders and the last two regions cost the most. The bot runs straight at everything; a person can choose better places to fight. After each loss on the same map the next try starts with one more potion, up to three. The bot also merges items and companions, opens every sealed find, and hits with whichever weapon type is strongest.

**Finds in one story** (ten runs, normal player): about 310 common, 215 fine, 63 rare, 11 epic and 2 legendary; at least one legendary in every run. An ordinary find is epic once in 200 times and legendary once in 1,250; captains, waves, chests and difficulty raise that a little.

**Aim:** a first map to learn on, potions needed from the second map, a leader takes 45 to 90 seconds, now and then a lost try in every region and more in the last two, but no map that stays closed. The hero ends the story near level 35.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet. Parties are only covered by rule tests, not by this table.

Each cell: tries, potions in the last try, seconds, level after the map.

```
Swordsman: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     2 0p  35s L 3   |   2 0p  36s L 3   |   2 0p  39s L 2 
 2 Date Palm Groves      1 0p  48s L 4   |   1 0p  49s L 4   |   1 1p  50s L 4 
 3 Reed Marsh            2 1p  47s L 6   |   1 0p  41s L 5   |   1 0p  55s L 5 
 4 The Old Mill          1 3p  51s L 7   |   1 2p  48s L 6   |   1 2p  46s L 6 
 5 Orchard Maze          2 2p  69s L 8   |   2 0p  65s L 8   |   1 3p  89s L 7 
 6 Melon Camp            1 6p  88s L 9   |   1 2p  68s L 9   |   1 2p  89s L 8 
 7 Shifting Sands        1 0p  38s L10   |   1 0p  45s L10   |   1 0p  43s L 9 
 8 Lost Caravan          1 4p  53s L11   |   1 1p  61s L10   |   1 0p  61s L10 
 9 Bandit Hideout        4 0p  58s L13   |   1 1p  55s L12   |   1 3p  73s L11 
10 Sandstorm Pit         1 1p  40s L14   |   1 0p  55s L13   |   1 0p  44s L12 
11 Buried Road           1 1p  78s L15   |   1 1p  70s L14   |   1 0p  78s L13 
12 Citrus Fort           1 3p  82s L16   |   1 4p  91s L14   |   1 3p  76s L14 
13 Canyon Mouth          1 0p  40s L17   |   1 2p  49s L15   |   1 0p  42s L15 
14 Quarry Prisoners      1 4p  52s L18   |   1 3p  55s L16   |   1 2p  54s L16 
15 Echo Cliffs           1 0p  46s L19   |   1 2p  57s L18   |   1 2p  68s L17 
16 The Rockfall          1 0p  43s L20   |   1 1p  45s L19   |   1 3p  63s L18 
17 Deep Gorge            1 2p  62s L21   |   3 1p  79s L22   |   1 2p  77s L20 
18 Carrot Stronghold     1 1p  46s L22   |   1 2p  67s L23   |   1 3p  74s L20 
19 Wet Fields            1 2p  45s L23   |   1 4p  68s L24   |   1 5p  63s L22 
20 Flooded Village       1 4p  47s L24   |   1 1p  78s L25   |   1 3p  61s L23 
21 Spear Hills           1 2p  46s L26   |   1 3p  75s L26   |   2 2p  57s L26 
22 Eye of the Storm      1 2p  45s L26   |   1 3p  51s L27   |   1 3p  44s L27 
23 Broken Watchtowers    1 7p  85s L28   |   3 1p  67s L30   |   8 5p  68s L31 
24 Pepper Barracks       2 6p  66s L30   |   1 4p  87s L31   |   3 4p  75s L32 
25 Moonlit Approach      1 2p  32s L31   |   1 2p  44s L31   |   1 1p  49s L32 
26 The Dungeons          2 6p  58s L33   |   5 2p  67s L33   |   2 2p  58s L34 
27 Captains' Court       1 3p  50s L34   |   1 2p  66s L34   |   3 2p  67s L35 
28 Outer Wall            1 2p  47s L34   |   5 1p  45s L36   |   1 3p  47s L36 
29 Inner Keep            2 4p  60s L36   |   2 5p  65s L37   |   5 3p  63s L38 
30 Overlord's Hall       2 4p  60s L37   |   2 4p  61s L37   |   2 4p  74s L38

Archer: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     2 0p  74s L 3   |   2 0p  69s L 3   |   1 2p 101s L 2 
 2 Date Palm Groves      1 1p  75s L 4   |   1 1p 110s L 4   |   1 0p 119s L 4 
 3 Reed Marsh            1 0p  81s L 5   |   1 0p  87s L 5   |   1 0p  98s L 5 
 4 The Old Mill          1 2p  58s L 6   |   1 1p  51s L 6   |   1 3p  49s L 6 
 5 Orchard Maze          1 4p  92s L 7   |   1 2p  87s L 7   |   1 1p 107s L 7 
 6 Melon Camp            1 5p 104s L 8   |   1 4p 102s L 8   |   1 0p  92s L 8 
 7 Shifting Sands        1 0p  70s L 9   |   1 0p  57s L 9   |   1 0p  78s L 9 
 8 Lost Caravan          1 0p  75s L10   |   1 0p  58s L10   |   1 1p  78s L10 
 9 Bandit Hideout        1 1p  94s L11   |   1 0p  70s L11   |   1 0p  93s L11 
10 Sandstorm Pit         1 2p  53s L12   |   1 1p  47s L12   |   1 1p  57s L12 
11 Buried Road           1 0p 109s L13   |   1 0p 106s L13   |   1 0p 109s L13 
12 Citrus Fort           2 5p  74s L14   |   2 5p 109s L14   |   1 3p  88s L14 
13 Canyon Mouth          1 0p  62s L15   |   1 7p  91s L15   |   1 0p  70s L15 
14 Quarry Prisoners      1 5p  75s L16   |   1 1p  76s L16   |   1 0p  75s L16 
15 Echo Cliffs           1 4p  92s L18   |   1 1p  72s L18   |   1 0p  73s L17 
16 The Rockfall          1 3p  52s L19   |   1 4p  50s L19   |   1 1p  55s L18 
17 Deep Gorge            4 3p 102s L21   |   1 1p  95s L20   |   1 0p  97s L19 
18 Carrot Stronghold     2 6p 111s L23   |   1 2p  94s L21   |   1 3p 110s L20 
19 Wet Fields            2 5p  84s L24   |   1 4p  81s L22   |   1 1p  83s L22 
20 Flooded Village       4 2p 117s L27   |   1 0p  78s L23   |   1 1p  89s L23 
21 Spear Hills           1 2p  89s L27   |   1 0p  85s L25   |   1 1p 103s L25 
22 Eye of the Storm      1 3p  50s L28   |   1 3p  52s L26   |   3 2p  49s L27 
23 Broken Watchtowers    1 2p 108s L29   |   1 2p 117s L28   |   1 1p 132s L28 
24 Pepper Barracks       1 4p  92s L30   |   2 5p  98s L30   |   2 5p 108s L30 
25 Moonlit Approach      1 2p  54s L31   |   1 3p  51s L31   |   8 5p  74s L32!
26 The Dungeons          3 2p  66s L33   |   1 2p  65s L32   |   5 1p  89s L34 
27 Captains' Court       1 2p  83s L34   |   1 5p  79s L33   |   1 2p  98s L34 
28 Outer Wall            6 5p  43s L36   |   1 3p  49s L34   |   2 0p  55s L35 
29 Inner Keep            1 2p 103s L36   |   1 3p 116s L35   |   2 3p  95s L37 
30 Overlord's Hall       8 2p  17s L38!  |   1 1p  71s L36   |   1 0p  90s L37

Heavy Swordsman: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  53s L 2   |   1 0p  58s L 2   |   1 0p  60s L 2 
 2 Date Palm Groves      1 3p  67s L 4   |   1 3p  75s L 4   |   1 2p  64s L 4 
 3 Reed Marsh            1 2p  68s L 5   |   1 0p  79s L 5   |   1 0p  58s L 5 
 4 The Old Mill          1 3p  67s L 6   |   1 1p  65s L 6   |   1 0p  55s L 6 
 5 Orchard Maze          1 4p  73s L 7   |   1 1p  84s L 7   |   1 1p  82s L 7 
 6 Melon Camp            1 4p  92s L 8   |   1 4p 130s L 8   |   1 0p  71s L 8 
 7 Shifting Sands        1 0p  44s L 9   |   1 0p  55s L 9   |   1 0p  41s L 9 
 8 Lost Caravan          1 0p  57s L10   |   1 0p  63s L10   |   1 0p  55s L10 
 9 Bandit Hideout        1 0p  58s L11   |   1 0p  59s L11   |   1 0p  62s L11 
10 Sandstorm Pit         1 0p  52s L12   |   1 0p  62s L12   |   1 0p  56s L12 
11 Buried Road           1 0p  66s L13   |   1 0p  83s L13   |   1 0p  76s L13 
12 Citrus Fort           1 2p 107s L14   |   1 1p  93s L14   |   1 2p  85s L14 
13 Canyon Mouth          1 1p  37s L15   |   1 2p  56s L15   |   1 0p  51s L15 
14 Quarry Prisoners      1 2p  55s L16   |   1 4p  74s L16   |   1 2p  68s L16 
15 Echo Cliffs           2 0p  67s L17   |   1 3p  86s L17   |   1 3p  56s L17 
16 The Rockfall          1 2p  50s L18   |   1 2p  66s L18   |   1 1p  45s L18 
17 Deep Gorge            1 0p  80s L20   |   1 2p  83s L20   |   1 1p  63s L19 
18 Carrot Stronghold     1 0p  80s L21   |   1 4p  73s L21   |   1 0p  55s L20 
19 Wet Fields            1 3p  68s L22   |   1 2p  68s L22   |   1 1p  56s L21 
20 Flooded Village       1 1p  62s L23   |   1 4p  63s L23   |   1 1p  73s L23 
21 Spear Hills           1 1p  77s L25   |   1 2p  83s L25   |   1 4p  67s L24 
22 Eye of the Storm      1 0p  44s L26   |   1 3p  52s L26   |   1 1p  54s L25 
23 Broken Watchtowers    1 5p  96s L28   |   3 7p  69s L28   |   2 4p  70s L28 
24 Pepper Barracks       1 3p  81s L29   |   1 4p  74s L29   |   3 6p  96s L31 
25 Moonlit Approach      1 2p  62s L30   |   1 1p  58s L30   |   1 4p  58s L31 
26 The Dungeons          1 2p  93s L32   |   3 2p  64s L33   |   3 3p  67s L33 
27 Captains' Court       1 2p  67s L33   |   3 1p  68s L35   |   2 2p  78s L35 
28 Outer Wall            1 2p  57s L34   |   1 2p  52s L35   |   1 3p  56s L35 
29 Inner Keep            1 3p 109s L35   |   1 5p  97s L36   |   2 6p  87s L36 
30 Overlord's Hall       1 4p  77s L36   |   3 1p  74s L38   |   1 1p  66s L37

Support: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 4p  65s L 2   |   1 2p  64s L 2   |   2 0p  59s L 2 
 2 Date Palm Groves      3 7p 111s L 4   |   1 2p  76s L 4   |   1 1p  68s L 4 
 3 Reed Marsh            1 1p 101s L 5   |   1 3p 102s L 5   |   1 0p  79s L 5 
 4 The Old Mill          1 2p  93s L 6   |   1 2p  78s L 6   |   1 1p  64s L 6 
 5 Orchard Maze          1 1p 122s L 7   |   1 2p 121s L 7   |   1 3p  94s L 7 
 6 Melon Camp            1 0p 174s L 9   |   1 0p 149s L 8   |   1 2p 142s L 8 
 7 Shifting Sands        1 0p  89s L 9   |   1 0p  50s L 9   |   1 1p  58s L 9 
 8 Lost Caravan          1 1p  95s L10   |   1 1p  73s L10   |   1 0p  90s L10 
 9 Bandit Hideout        1 1p  75s L11   |   1 0p  63s L11   |   1 0p  96s L11 
10 Sandstorm Pit         1 0p  55s L12   |   1 0p  70s L12   |   1 0p  83s L12 
11 Buried Road           1 1p  84s L14   |   1 2p  85s L14   |   1 0p 112s L13 
12 Citrus Fort           1 0p 113s L14   |   1 3p  96s L14   |   1 2p 140s L14 
13 Canyon Mouth          1 2p  46s L15   |   1 1p  50s L15   |   1 1p  59s L15 
14 Quarry Prisoners      1 3p  78s L16   |   1 3p  63s L16   |   1 1p  99s L16 
15 Echo Cliffs           1 4p  67s L18   |   1 0p  60s L17   |   1 0p  96s L17 
16 The Rockfall          1 2p  60s L19   |   1 1p  57s L18   |   1 1p  76s L18 
17 Deep Gorge            1 2p  59s L20   |   1 2p  75s L20   |   1 1p  82s L19 
18 Carrot Stronghold     1 2p  78s L21   |   1 1p 109s L21   |   1 0p  84s L20 
19 Wet Fields            1 3p  65s L22   |   1 0p  86s L22   |   1 0p  66s L22 
20 Flooded Village       1 1p  89s L23   |   1 1p  94s L23   |   1 0p  76s L23 
21 Spear Hills           1 2p  88s L25   |   1 3p  97s L25   |   1 2p  86s L25 
22 Eye of the Storm      1 0p  59s L26   |   1 0p  57s L26   |   1 0p  63s L26 
23 Broken Watchtowers    1 1p 165s L28   |   1 2p 144s L28   |   3 2p 113s L29 
24 Pepper Barracks       1 3p 128s L29   |   1 4p 132s L29   |   1 4p 111s L30 
25 Moonlit Approach      1 1p 101s L30   |   1 4p  78s L30   |   3 2p  70s L32 
26 The Dungeons          1 3p 102s L32   |   1 1p  90s L31   |   2 1p  94s L33 
27 Captains' Court       1 5p  84s L33   |   1 2p 131s L33   |   3 1p  87s L35 
28 Outer Wall            1 3p  61s L34   |   1 2p  75s L34   |   1 2p  76s L35 
29 Inner Keep            4 2p  83s L37   |   1 6p 145s L35   |   2 5p 137s L36 
30 Overlord's Hall       1 3p  72s L37   |   1 5p 136s L36   |   1 2p 131s L37

Assassin: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 3p  50s L 2   |   1 3p  53s L 2   |   1 3p  64s L 2 
 2 Date Palm Groves      3 3p  56s L 5   |   1 2p  70s L 4   |   1 1p  55s L 4 
 3 Reed Marsh            1 1p  69s L 6   |   1 5p  72s L 5   |   1 1p  71s L 5 
 4 The Old Mill          1 4p  50s L 7   |   1 2p  71s L 6   |   1 2p  66s L 6 
 5 Orchard Maze          1 3p  63s L 8   |   1 4p  70s L 7   |   1 4p  82s L 7 
 6 Melon Camp            1 4p  92s L 8   |   1 2p  70s L 8   |   1 4p 103s L 8 
 7 Shifting Sands        1 0p  42s L 9   |   1 1p  40s L 9   |   1 0p  41s L 9 
 8 Lost Caravan          1 0p  66s L10   |   1 0p  59s L10   |   1 1p  52s L10 
 9 Bandit Hideout        1 1p  60s L11   |   2 1p  84s L11   |   1 0p  53s L11 
10 Sandstorm Pit         1 1p  50s L12   |   1 0p  54s L12   |   2 0p  54s L13 
11 Buried Road           1 0p  68s L14   |   1 1p  84s L14   |   1 0p  72s L14 
12 Citrus Fort           1 3p  90s L14   |   2 5p 104s L15   |   2 4p  86s L15 
13 Canyon Mouth          1 2p  51s L15   |   1 0p  47s L16   |   1 0p  38s L16 
14 Quarry Prisoners      2 2p  78s L17   |   2 0p  54s L17   |   1 1p  55s L17 
15 Echo Cliffs           1 0p  60s L18   |   1 0p  58s L18   |   1 1p  63s L18 
16 The Rockfall          1 5p  53s L19   |   1 4p  49s L19   |   1 0p  59s L19 
17 Deep Gorge            1 2p  67s L20   |   1 2p  73s L21   |   3 2p  85s L22 
18 Carrot Stronghold     1 4p  72s L21   |   1 3p  87s L22   |   1 6p 105s L23 
19 Wet Fields            1 5p  73s L22   |   1 2p  70s L23   |   1 2p  56s L24 
20 Flooded Village       1 5p  71s L24   |   1 0p  64s L24   |   1 1p  59s L25 
21 Spear Hills           1 3p  64s L25   |   1 3p  64s L26   |   1 5p  67s L26 
22 Eye of the Storm      1 5p  64s L26   |   1 2p  45s L27   |   1 2p  44s L27 
23 Broken Watchtowers    6 4p  64s L31   |   1 3p  89s L28   |   2 3p  76s L29 
24 Pepper Barracks       1 6p  70s L31   |   1 5p  88s L29   |   2 3p  84s L30 
25 Moonlit Approach      1 4p  46s L32   |   2 2p  51s L31   |   1 3p  46s L31 
26 The Dungeons          4 3p  54s L34   |   1 4p  51s L32   |   1 2p  64s L32 
27 Captains' Court       1 1p  57s L35   |   1 3p  75s L33   |   1 2p  69s L33 
28 Outer Wall            1 2p  39s L35   |   1 2p  41s L34   |   1 1p  42s L34 
29 Inner Keep            1 4p  72s L36   |   1 3p  94s L35   |   1 4p 101s L35 
30 Overlord's Hall       3 1p  53s L37   |   2 4p  86s L37   |   1 2p  70s L36
```
