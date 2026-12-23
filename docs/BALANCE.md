# Balance

`npm run balance` lets a bot play the whole story with each hero, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, spends points and visits the smith.

**Now (0.2):** 270 of 270 maps beaten, 267 at the first try; never more than 3 tries.

**Aim:** calm in the first region, potions needed from region three, a leader takes 25 to 60 seconds, some lost tries in the last two regions. The hero ends the story near level 35.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet.

Each cell: tries, potions in the last try, seconds, level after the map.

```
Sand Wanderer: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 1p  52s L 2   |   1 0p  54s L 2   |   1 0p  58s L 2 
 2 Date Palm Groves      1 0p  41s L 3   |   1 0p  46s L 3   |   1 0p  58s L 3 
 3 Reed Marsh            1 0p  42s L 5   |   1 0p  47s L 5   |   1 0p  49s L 5 
 4 The Old Mill          1 0p  42s L 6   |   1 0p  45s L 6   |   1 0p  44s L 6 
 5 Orchard Maze          1 0p  49s L 7   |   1 0p  54s L 7   |   1 0p  61s L 7 
 6 Melon Camp            1 1p  62s L 8   |   1 0p  57s L 8   |   1 1p  72s L 8 
 7 Shifting Sands        1 0p  39s L 8   |   1 0p  35s L 8   |   1 0p  63s L 8 
 8 Lost Caravan          1 0p  42s L 9   |   1 0p  41s L 9   |   1 0p  51s L 9 
 9 Bandit Hideout        1 0p  37s L10   |   1 0p  39s L10   |   1 0p  47s L10 
10 Sandstorm Pit         1 0p  40s L11   |   1 0p  49s L11   |   1 0p  45s L11 
11 Buried Road           1 0p  52s L13   |   1 0p  57s L13   |   1 0p  62s L13 
12 Citrus Fort           1 1p  74s L13   |   1 1p  78s L13   |   1 0p  76s L13 
13 Canyon Mouth          1 0p  39s L14   |   1 0p  48s L14   |   1 0p  39s L14 
14 Quarry Prisoners      1 0p  40s L15   |   1 0p  41s L15   |   1 0p  47s L15 
15 Echo Cliffs           1 0p  49s L16   |   1 0p  53s L16   |   1 0p  62s L16 
16 The Rockfall          1 2p  52s L17   |   1 0p  57s L17   |   1 0p  53s L18 
17 Deep Gorge            1 0p  62s L19   |   1 0p  66s L19   |   1 0p  53s L19 
18 Carrot Stronghold     1 1p  49s L19   |   1 1p  79s L20   |   1 0p  80s L20 
19 Wet Fields            1 3p  58s L20   |   1 2p  58s L20   |   1 1p  61s L21 
20 Flooded Village       1 2p  51s L22   |   1 0p  42s L22   |   1 0p  50s L22 
21 Spear Hills           1 4p  76s L23   |   1 2p  58s L23   |   1 2p  61s L23 
22 Eye of the Storm      1 2p  49s L24   |   1 1p  50s L24   |   1 0p  53s L24 
23 Broken Watchtowers    1 4p  73s L26   |   1 2p  64s L26   |   1 0p  89s L26 
24 Pepper Barracks       1 5p  76s L27   |   1 3p  80s L27   |   1 2p  67s L27 
25 Moonlit Approach      1 1p  51s L29   |   1 0p  42s L29   |   1 0p  45s L29 
26 The Dungeons          1 1p  68s L30   |   1 1p  51s L30   |   1 2p  56s L30 
27 Captains' Court       1 0p  50s L32   |   1 0p  49s L32   |   1 0p  63s L32 
28 Outer Wall            1 2p  50s L33   |   1 0p  45s L33   |   1 1p  51s L33 
29 Inner Keep            1 0p  60s L34   |   1 1p  61s L34   |   1 1p  72s L34 
30 Overlord's Hall       1 2p  66s L35   |   1 2p  74s L35   |   1 4p  91s L35

Storm Archer: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 3p  82s L 2   |   1 2p  88s L 2   |   1 0p  98s L 2 
 2 Date Palm Groves      1 0p  73s L 3   |   1 0p  76s L 3   |   1 0p  70s L 3 
 3 Reed Marsh            1 0p  95s L 5   |   1 0p  94s L 5   |   1 0p  96s L 5 
 4 The Old Mill          1 0p  46s L 6   |   1 0p  52s L 6   |   1 0p  52s L 6 
 5 Orchard Maze          1 0p  80s L 7   |   1 0p  86s L 7   |   1 0p  88s L 7 
 6 Melon Camp            1 0p  58s L 8   |   1 0p  56s L 8   |   1 0p  65s L 8 
 7 Shifting Sands        1 0p  55s L 8   |   1 0p  56s L 8   |   1 0p  60s L 8 
 8 Lost Caravan          1 0p  72s L 9   |   1 0p  73s L 9   |   1 0p  74s L 9 
 9 Bandit Hideout        1 0p  65s L10   |   1 0p  77s L10   |   1 0p  73s L10 
10 Sandstorm Pit         1 1p  44s L11   |   1 0p  44s L11   |   1 0p  45s L11 
11 Buried Road           1 0p  87s L13   |   1 0p 106s L13   |   1 0p  91s L13 
12 Citrus Fort           1 1p  67s L13   |   1 1p  82s L13   |   1 0p  81s L13 
13 Canyon Mouth          1 0p  44s L14   |   1 0p  42s L14   |   1 1p  67s L14 
14 Quarry Prisoners      1 0p  60s L15   |   1 0p  54s L15   |   1 0p  69s L15 
15 Echo Cliffs           1 0p  72s L16   |   1 0p  77s L16   |   1 0p  92s L16 
16 The Rockfall          1 1p  37s L17   |   1 1p  44s L17   |   1 1p  51s L18 
17 Deep Gorge            1 0p  86s L19   |   1 0p  76s L19   |   1 0p  92s L19 
18 Carrot Stronghold     1 1p  70s L19   |   1 1p  68s L20   |   1 1p  89s L20 
19 Wet Fields            1 3p  94s L20   |   1 3p  56s L20   |   1 5p  80s L21 
20 Flooded Village       1 0p  92s L22   |   1 0p  61s L22   |   1 0p  84s L22 
21 Spear Hills           1 1p 117s L23   |   1 3p  96s L23   |   1 3p  97s L23 
22 Eye of the Storm      1 0p  63s L24   |   1 2p  48s L24   |   1 4p  50s L24 
23 Broken Watchtowers    1 2p 129s L26   |   2 2p 105s L28   |   1 4p 111s L26 
24 Pepper Barracks       1 4p 113s L27   |   1 2p  78s L29   |   1 4p  87s L27 
25 Moonlit Approach      3 0p  82s L30   |   1 3p  76s L30   |   1 4p  80s L29 
26 The Dungeons          1 0p  75s L31   |   1 3p 105s L31   |   1 2p 101s L30 
27 Captains' Court       1 4p  85s L33   |   1 4p 100s L32   |   1 5p 102s L32 
28 Outer Wall            1 5p  42s L33   |   1 0p  35s L33   |   1 0p  35s L33 
29 Inner Keep            1 1p  91s L35   |   1 1p 102s L35   |   1 1p  89s L34 
30 Overlord's Hall       1 3p  86s L36   |   1 0p  77s L36   |   1 0p  97s L35

Mountain Breaker: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  55s L 2   |   1 0p  55s L 2   |   1 0p  55s L 2 
 2 Date Palm Groves      1 0p  68s L 3   |   1 0p  47s L 3   |   1 0p  52s L 3 
 3 Reed Marsh            1 0p  53s L 5   |   1 0p  52s L 5   |   1 0p  57s L 5 
 4 The Old Mill          1 0p  53s L 6   |   1 0p  48s L 6   |   1 0p  59s L 6 
 5 Orchard Maze          1 0p  66s L 7   |   1 0p  64s L 7   |   1 0p  62s L 7 
 6 Melon Camp            1 0p  67s L 8   |   1 0p  61s L 8   |   1 0p  57s L 8 
 7 Shifting Sands        1 0p  43s L 8   |   1 0p  47s L 8   |   1 0p  42s L 8 
 8 Lost Caravan          1 0p  55s L 9   |   1 0p  54s L 9   |   1 0p  62s L 9 
 9 Bandit Hideout        1 0p  48s L10   |   1 0p  42s L10   |   1 0p  50s L10 
10 Sandstorm Pit         1 0p  45s L11   |   1 0p  43s L11   |   1 0p  50s L11 
11 Buried Road           1 0p  63s L13   |   1 0p  66s L13   |   1 0p  63s L13 
12 Citrus Fort           1 1p  84s L13   |   1 0p  71s L13   |   1 0p  75s L13 
13 Canyon Mouth          1 0p  57s L14   |   1 0p  53s L14   |   1 0p  45s L14 
14 Quarry Prisoners      1 0p  55s L15   |   1 0p  52s L15   |   1 0p  46s L15 
15 Echo Cliffs           1 0p  65s L16   |   1 0p  61s L16   |   1 0p  53s L16 
16 The Rockfall          1 0p  51s L18   |   1 1p  61s L17   |   1 0p  52s L17 
17 Deep Gorge            1 0p  71s L19   |   1 1p  73s L19   |   1 0p  60s L19 
18 Carrot Stronghold     1 0p  67s L20   |   1 1p  76s L20   |   1 0p  76s L20 
19 Wet Fields            1 0p  56s L21   |   1 2p  66s L21   |   1 1p  58s L20 
20 Flooded Village       1 0p  56s L22   |   1 0p  57s L22   |   1 0p  54s L22 
21 Spear Hills           1 1p  82s L23   |   1 3p  78s L23   |   1 1p  66s L23 
22 Eye of the Storm      1 2p  59s L25   |   1 1p  55s L24   |   1 0p  51s L24 
23 Broken Watchtowers    1 3p  79s L26   |   1 3p  72s L26   |   1 2p  81s L26 
24 Pepper Barracks       1 4p  82s L27   |   1 2p  70s L27   |   1 1p  84s L27 
25 Moonlit Approach      1 3p  63s L29   |   1 3p  57s L29   |   1 3p  63s L29 
26 The Dungeons          2 2p  80s L30   |   1 3p  70s L30   |   1 1p  75s L30 
27 Captains' Court       1 3p  79s L32   |   1 3p  74s L32   |   1 1p  84s L32 
28 Outer Wall            1 1p  48s L33   |   1 2p  61s L33   |   1 0p  59s L33 
29 Inner Keep            1 1p  75s L34   |   1 2p  88s L34   |   1 0p  86s L34 
30 Overlord's Hall       1 2p  76s L35   |   1 4p  85s L35   |   1 1p  87s L35
```
