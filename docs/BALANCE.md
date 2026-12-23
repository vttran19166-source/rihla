# Balance

`npm run balance` lets a bot play the whole story with each hero, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, spends points and visits the smith.

**Now:** 270 of 270 maps beaten, 264 at the first try; never more than 3 tries.

**Aim:** calm in the first region, potions needed from region three, a leader takes 25 to 60 seconds, some lost tries in the last two regions. The hero ends the story near level 35.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet.

Each cell: tries, potions in the last try, seconds, level after the map.

```
Sand Wanderer: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  52s L 2   |   1 0p  55s L 2   |   1 0p  60s L 2 
 2 Date Palm Groves      1 0p  46s L 3   |   1 0p  39s L 3   |   1 0p  39s L 3 
 3 Reed Marsh            1 0p  47s L 5   |   1 0p  49s L 5   |   1 0p  54s L 5 
 4 The Old Mill          1 0p  40s L 6   |   1 0p  53s L 6   |   1 0p  47s L 6 
 5 Orchard Maze          1 0p  55s L 7   |   1 0p  65s L 7   |   1 0p  66s L 7 
 6 Melon Camp            1 1p  55s L 8   |   1 1p  64s L 8   |   1 0p  69s L 8 
 7 Shifting Sands        1 0p  39s L 8   |   1 0p  37s L 8   |   1 0p  52s L 8 
 8 Lost Caravan          1 0p  49s L 9   |   1 0p  45s L 9   |   1 0p  49s L 9 
 9 Bandit Hideout        1 0p  49s L10   |   1 0p  49s L10   |   1 0p  43s L10 
10 Sandstorm Pit         1 2p  64s L11   |   1 0p  42s L11   |   1 0p  39s L11 
11 Buried Road           1 0p  58s L13   |   1 0p  59s L13   |   1 0p  56s L13 
12 Citrus Fort           1 1p  74s L13   |   1 2p  86s L13   |   1 1p  86s L13 
13 Canyon Mouth          1 0p  40s L14   |   1 0p  46s L14   |   1 0p  45s L14 
14 Quarry Prisoners      1 0p  42s L15   |   1 0p  41s L15   |   1 0p  41s L15 
15 Echo Cliffs           1 0p  53s L16   |   1 0p  55s L16   |   1 0p  53s L16 
16 The Rockfall          1 2p  56s L17   |   1 2p  53s L18   |   1 0p  45s L18 
17 Deep Gorge            1 0p  68s L18   |   1 0p  75s L19   |   1 0p  74s L19 
18 Carrot Stronghold     1 5p  76s L19   |   1 0p  86s L20   |   1 0p  85s L20 
19 Wet Fields            1 4p  62s L20   |   1 1p  57s L21   |   1 0p  65s L21 
20 Flooded Village       1 1p  49s L22   |   1 0p  48s L22   |   1 0p  52s L22 
21 Spear Hills           1 4p  64s L23   |   1 2p  56s L24   |   1 1p  65s L23 
22 Eye of the Storm      1 3p  52s L24   |   1 1p  51s L25   |   1 1p  48s L25 
23 Broken Watchtowers    1 4p  81s L26   |   1 1p  64s L26   |   1 3p  75s L26 
24 Pepper Barracks       1 4p  84s L27   |   1 1p  58s L27   |   1 2p  66s L28 
25 Moonlit Approach      1 1p  59s L29   |   1 1p  39s L29   |   1 0p  50s L29 
26 The Dungeons          1 0p  67s L30   |   1 0p  53s L30   |   1 0p  65s L30 
27 Captains' Court       1 1p  74s L32   |   1 1p  54s L32   |   1 1p  68s L32 
28 Outer Wall            1 1p  55s L33   |   1 2p  49s L33   |   1 0p  38s L33 
29 Inner Keep            1 0p  67s L34   |   1 0p  74s L34   |   1 0p  69s L34 
30 Overlord's Hall       1 4p  80s L35   |   1 4p  82s L35   |   1 3p  88s L35 

Storm Archer: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 5p  85s L 2   |   1 3p  97s L 2   |   1 0p  97s L 2 
 2 Date Palm Groves      1 0p  74s L 3   |   1 0p  79s L 3   |   1 0p  75s L 3 
 3 Reed Marsh            1 0p  92s L 5   |   1 0p 101s L 5   |   1 0p  99s L 5 
 4 The Old Mill          1 0p  45s L 6   |   1 0p  42s L 6   |   1 0p  57s L 6 
 5 Orchard Maze          1 0p  88s L 7   |   1 0p  84s L 7   |   1 0p  86s L 7 
 6 Melon Camp            1 0p  73s L 8   |   1 0p  51s L 8   |   1 0p  79s L 8 
 7 Shifting Sands        1 0p  54s L 8   |   1 0p  54s L 8   |   1 0p  61s L 8 
 8 Lost Caravan          1 0p  72s L 9   |   1 0p  62s L 9   |   1 0p  76s L 9 
 9 Bandit Hideout        1 0p  65s L10   |   1 0p  56s L10   |   1 0p  61s L10 
10 Sandstorm Pit         1 0p  45s L11   |   1 0p  37s L11   |   1 2p  52s L11 
11 Buried Road           1 0p  90s L13   |   1 0p  80s L13   |   1 0p 106s L13 
12 Citrus Fort           1 2p  81s L13   |   1 0p  69s L13   |   1 0p  73s L13 
13 Canyon Mouth          1 0p  56s L14   |   1 0p  56s L14   |   1 1p  60s L14 
14 Quarry Prisoners      1 0p  69s L15   |   1 0p  67s L15   |   1 0p  70s L15 
15 Echo Cliffs           1 0p  86s L16   |   1 1p  88s L16   |   1 0p 102s L16 
16 The Rockfall          1 1p  45s L17   |   1 1p  50s L18   |   1 1p  58s L18 
17 Deep Gorge            1 0p 106s L18   |   1 0p  91s L19   |   1 0p  96s L19 
18 Carrot Stronghold     1 1p  88s L19   |   1 0p  75s L20   |   1 1p  79s L20 
19 Wet Fields            1 2p  82s L20   |   1 2p  78s L21   |   1 3p  94s L21 
20 Flooded Village       1 0p  84s L22   |   1 0p  70s L22   |   1 0p  89s L22 
21 Spear Hills           1 1p 107s L23   |   1 1p 112s L23   |   1 1p 108s L23 
22 Eye of the Storm      1 2p  58s L24   |   1 1p  51s L25   |   1 2p  65s L24 
23 Broken Watchtowers    1 4p 115s L26   |   1 2p 136s L26   |   1 2p 141s L26 
24 Pepper Barracks       1 5p 121s L27   |   1 3p  95s L28   |   1 0p  90s L27 
25 Moonlit Approach      1 2p  79s L29   |   1 5p 102s L29   |   1 2p  83s L29 
26 The Dungeons          1 0p  93s L30   |   1 1p  90s L30   |   1 1p 102s L30 
27 Captains' Court       1 3p 100s L32   |   2 0p  89s L33   |   1 3p 106s L32 
28 Outer Wall            2 3p  39s L33   |   1 0p  39s L34   |   1 0p  49s L33 
29 Inner Keep            1 1p  96s L35   |   1 1p 110s L35   |   1 1p 112s L34 
30 Overlord's Hall       1 3p  99s L36   |   1 1p  86s L36   |   1 0p  86s L35 

Mountain Breaker: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  58s L 2   |   1 0p  61s L 2   |   1 0p  59s L 2 
 2 Date Palm Groves      1 0p  51s L 3   |   1 0p  49s L 3   |   1 0p  51s L 3 
 3 Reed Marsh            1 0p  55s L 5   |   1 0p  53s L 5   |   1 0p  57s L 5 
 4 The Old Mill          1 0p  41s L 6   |   1 0p  43s L 6   |   1 0p  45s L 6 
 5 Orchard Maze          1 0p  67s L 7   |   1 0p  74s L 7   |   1 0p  65s L 7 
 6 Melon Camp            1 1p  71s L 8   |   1 0p  97s L 8   |   1 0p  79s L 8 
 7 Shifting Sands        1 0p  43s L 8   |   1 0p  45s L 8   |   1 0p  48s L 8 
 8 Lost Caravan          1 0p  56s L 9   |   1 0p  60s L 9   |   1 0p  58s L 9 
 9 Bandit Hideout        1 0p  53s L10   |   1 0p  50s L10   |   1 0p  64s L10 
10 Sandstorm Pit         1 0p  46s L12   |   1 0p  42s L12   |   1 0p  44s L12 
11 Buried Road           1 0p  54s L13   |   1 0p  65s L13   |   1 0p  61s L13 
12 Citrus Fort           1 1p  89s L13   |   1 2p  90s L13   |   1 1p  77s L13 
13 Canyon Mouth          1 0p  40s L14   |   1 0p  52s L14   |   1 0p  56s L14 
14 Quarry Prisoners      1 0p  44s L15   |   1 1p  57s L15   |   1 1p  61s L15 
15 Echo Cliffs           1 0p  53s L17   |   1 0p  56s L17   |   1 0p  62s L17 
16 The Rockfall          1 0p  53s L18   |   1 1p  48s L18   |   1 0p  73s L18 
17 Deep Gorge            1 0p  70s L19   |   1 0p  65s L19   |   1 0p  69s L19 
18 Carrot Stronghold     1 0p  70s L20   |   1 1p  92s L20   |   1 1p  91s L20 
19 Wet Fields            1 4p  66s L21   |   1 4p  87s L21   |   1 3p  74s L21 
20 Flooded Village       1 1p  54s L22   |   1 0p  67s L22   |   1 3p  63s L22 
21 Spear Hills           1 4p  83s L23   |   2 3p  85s L24   |   1 6p  95s L24 
22 Eye of the Storm      1 2p  56s L24   |   1 3p  62s L25   |   1 1p  66s L25 
23 Broken Watchtowers    1 8p 105s L26   |   1 6p 118s L27   |   1 4p 123s L26 
24 Pepper Barracks       1 3p  90s L27   |   1 3p  86s L28   |   1 4p 129s L28 
25 Moonlit Approach      1 3p  51s L29   |   1 4p  68s L30   |   1 4p  72s L29 
26 The Dungeons          1 5p  76s L30   |   2 6p  85s L31   |   2 3p  72s L31 
27 Captains' Court       3 1p  67s L33   |   1 3p  79s L32   |   1 2p  78s L32 
28 Outer Wall            1 4p  57s L34   |   1 1p  50s L33   |   1 0p  50s L33 
29 Inner Keep            1 0p  82s L35   |   1 1p  82s L35   |   1 0p  80s L34 
30 Overlord's Hall       1 4p  88s L36   |   1 2p  71s L36   |   1 2p  91s L35
```
