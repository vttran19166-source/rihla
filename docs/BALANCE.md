# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, spends points and visits the smith.

**Now (0.3):** 450 of 450 maps beaten, 449 at the first try; never more than 2 tries. The bot also merges items and companions, and hits with whichever weapon type is strongest.

**Aim:** calm in the first region, potions needed from region three, a leader takes 25 to 60 seconds, some lost tries in the last two regions. The hero ends the story near level 35.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet. It is a little too calm now: the aim still asks for some lost tries at the end, but a person plays less exactly than the bot, so the owner should judge first.

Each cell: tries, potions in the last try, seconds, level after the map.

```
Swordsman: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  45s L 2   |   1 0p  45s L 2   |   1 0p  46s L 2
 2 Date Palm Groves      1 0p  46s L 3   |   1 0p  40s L 3   |   1 0p  42s L 3
 3 Reed Marsh            1 0p  51s L 5   |   1 0p  45s L 5   |   1 0p  59s L 5
 4 The Old Mill          1 0p  40s L 6   |   1 0p  41s L 6   |   1 0p  48s L 6
 5 Orchard Maze          1 0p  58s L 7   |   1 0p  57s L 7   |   1 0p  49s L 7
 6 Melon Camp            1 1p  68s L 8   |   1 0p  64s L 8   |   1 0p  51s L 8
 7 Shifting Sands        1 0p  48s L 8   |   1 0p  34s L 8   |   1 0p  35s L 8
 8 Lost Caravan          1 0p  44s L 9   |   1 0p  46s L 9   |   1 0p  45s L 9
 9 Bandit Hideout        1 0p  48s L10   |   1 0p  51s L10   |   1 0p  51s L10
10 Sandstorm Pit         1 0p  59s L11   |   1 0p  46s L11   |   1 0p  45s L11
11 Buried Road           1 0p  66s L13   |   1 0p  55s L13   |   1 0p  52s L13
12 Citrus Fort           1 1p 113s L13   |   1 1p  71s L13   |   1 0p  76s L13
13 Canyon Mouth          1 0p  56s L14   |   1 1p  33s L14   |   1 0p  52s L14
14 Quarry Prisoners      1 0p  49s L15   |   1 0p  38s L15   |   1 1p  42s L15
15 Echo Cliffs           1 0p  49s L16   |   1 0p  48s L16   |   1 0p  48s L16
16 The Rockfall          1 0p  46s L17   |   1 2p  55s L17   |   1 0p  44s L18
17 Deep Gorge            1 0p  53s L19   |   1 0p  61s L19   |   1 0p  53s L19
18 Carrot Stronghold     1 3p  69s L20   |   1 3p  85s L20   |   1 0p  55s L20
19 Wet Fields            1 1p  51s L20   |   1 2p  55s L21   |   1 0p  44s L21
20 Flooded Village       1 0p  36s L22   |   1 1p  51s L22   |   1 0p  50s L22
21 Spear Hills           1 1p  56s L23   |   1 2p  60s L23   |   1 0p  52s L23
22 Eye of the Storm      1 2p  53s L24   |   1 0p  40s L25   |   1 0p  50s L24
23 Broken Watchtowers    1 0p  78s L26   |   1 3p  67s L26   |   1 1p  66s L26
24 Pepper Barracks       1 2p  77s L27   |   1 4p  51s L27   |   1 2p  70s L27
25 Moonlit Approach      1 2p  60s L29   |   1 1p  39s L29   |   1 1p  46s L29
26 The Dungeons          1 2p  64s L30   |   1 2p  48s L30   |   1 0p  56s L30
27 Captains' Court       1 3p  71s L32   |   1 2p  53s L32   |   1 0p  55s L32
28 Outer Wall            1 1p  57s L33   |   1 1p  45s L33   |   1 0p  41s L33
29 Inner Keep            1 3p  73s L34   |   1 1p  69s L34   |   1 0p  59s L34
30 Overlord's Hall       1 4p  87s L35   |   2 4p  85s L36   |   1 4p  87s L35

Archer: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  74s L 2   |   1 0p  74s L 2   |   1 0p  77s L 2
 2 Date Palm Groves      1 0p  53s L 3   |   1 0p  53s L 3   |   1 0p  52s L 3
 3 Reed Marsh            1 0p  77s L 5   |   1 0p  72s L 5   |   1 0p  59s L 5
 4 The Old Mill          1 1p  49s L 6   |   1 0p  53s L 6   |   1 0p  45s L 6
 5 Orchard Maze          1 0p  84s L 7   |   1 0p  74s L 7   |   1 0p  72s L 7
 6 Melon Camp            1 0p  78s L 8   |   1 0p  71s L 8   |   1 0p  69s L 8
 7 Shifting Sands        1 0p  43s L 8   |   1 0p  49s L 8   |   1 0p  57s L 8
 8 Lost Caravan          1 0p  48s L 9   |   1 0p  74s L 9   |   1 0p  57s L 9
 9 Bandit Hideout        1 0p  60s L10   |   1 0p  61s L10   |   1 0p  59s L10
10 Sandstorm Pit         1 0p  40s L11   |   1 0p  38s L11   |   1 0p  46s L11
11 Buried Road           1 0p  88s L13   |   1 0p  85s L13   |   1 0p  93s L13
12 Citrus Fort           1 2p 116s L13   |   1 0p  91s L13   |   1 1p  83s L13
13 Canyon Mouth          1 0p  65s L14   |   1 0p  48s L14   |   1 0p  59s L14
14 Quarry Prisoners      1 0p  76s L15   |   1 0p  58s L15   |   1 0p  64s L15
15 Echo Cliffs           1 1p  91s L16   |   1 1p  83s L16   |   1 0p  69s L16
16 The Rockfall          1 0p  63s L17   |   1 1p  54s L18   |   1 1p  53s L18
17 Deep Gorge            1 0p  84s L19   |   1 0p  94s L19   |   1 0p  72s L19
18 Carrot Stronghold     1 1p  80s L20   |   1 1p  97s L20   |   1 0p  68s L20
19 Wet Fields            1 0p  66s L21   |   1 0p  74s L21   |   1 1p  68s L21
20 Flooded Village       1 0p  68s L22   |   1 0p  58s L22   |   1 0p  72s L22
21 Spear Hills           1 0p  82s L23   |   1 0p  68s L23   |   1 1p  96s L23
22 Eye of the Storm      1 0p  46s L25   |   1 0p  43s L25   |   1 0p  46s L24
23 Broken Watchtowers    1 2p  94s L26   |   1 0p  90s L26   |   1 2p 102s L26
24 Pepper Barracks       1 4p 107s L28   |   1 2p  89s L28   |   1 4p 113s L28
25 Moonlit Approach      1 1p  84s L29   |   1 0p  75s L29   |   1 2p  78s L29
26 The Dungeons          1 2p  90s L30   |   1 1p  89s L30   |   1 2p  89s L30
27 Captains' Court       1 3p  95s L32   |   1 1p  85s L32   |   1 1p  70s L32
28 Outer Wall            1 3p  47s L33   |   1 1p  42s L33   |   1 0p  35s L33
29 Inner Keep            1 0p  95s L34   |   1 0p 100s L34   |   1 0p  78s L34
30 Overlord's Hall       1 5p  86s L35   |   1 3p  77s L35   |   1 0p  70s L35

Heavy Swordsman: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  49s L 2   |   1 0p  53s L 2   |   1 0p  53s L 2
 2 Date Palm Groves      1 0p  51s L 3   |   1 0p  57s L 3   |   1 0p  48s L 3
 3 Reed Marsh            1 0p  62s L 5   |   1 0p  64s L 5   |   1 0p  55s L 5
 4 The Old Mill          1 0p  48s L 6   |   1 0p  68s L 6   |   1 0p  73s L 6
 5 Orchard Maze          1 0p  62s L 7   |   1 0p  73s L 7   |   1 0p  65s L 7
 6 Melon Camp            1 0p  83s L 8   |   1 0p  69s L 8   |   1 0p  74s L 8
 7 Shifting Sands        1 0p  55s L 8   |   1 0p  52s L 8   |   1 0p  41s L 8
 8 Lost Caravan          1 0p  56s L 9   |   1 0p  61s L 9   |   1 0p  51s L 9
 9 Bandit Hideout        1 0p  46s L10   |   1 0p  52s L10   |   1 0p  40s L10
10 Sandstorm Pit         1 0p  47s L12   |   1 0p  56s L11   |   1 0p  40s L11
11 Buried Road           1 0p  50s L13   |   1 0p  70s L13   |   1 0p  66s L13
12 Citrus Fort           1 0p  70s L13   |   1 1p  80s L13   |   1 0p  81s L13
13 Canyon Mouth          1 0p  37s L14   |   1 0p  51s L14   |   1 0p  38s L14
14 Quarry Prisoners      1 0p  47s L15   |   1 0p  51s L15   |   1 0p  50s L15
15 Echo Cliffs           1 0p  47s L17   |   1 0p  52s L16   |   1 0p  56s L16
16 The Rockfall          1 1p  44s L18   |   1 1p  61s L17   |   1 0p  51s L17
17 Deep Gorge            1 0p  63s L19   |   1 0p  56s L19   |   1 0p  70s L19
18 Carrot Stronghold     1 0p  60s L20   |   1 1p  72s L20   |   1 0p  63s L19
19 Wet Fields            1 0p  62s L20   |   1 1p  58s L21   |   1 0p  50s L20
20 Flooded Village       1 0p  51s L22   |   1 0p  51s L22   |   1 0p  46s L22
21 Spear Hills           1 2p  78s L23   |   1 1p  92s L23   |   1 1p  65s L23
22 Eye of the Storm      1 0p  55s L25   |   1 0p  51s L25   |   1 0p  56s L24
23 Broken Watchtowers    1 2p  84s L26   |   1 1p  75s L26   |   1 0p  86s L26
24 Pepper Barracks       1 2p  55s L27   |   1 1p  60s L27   |   1 1p  77s L27
25 Moonlit Approach      1 2p  60s L29   |   1 1p  47s L29   |   1 0p  40s L29
26 The Dungeons          1 2p  52s L30   |   1 1p  62s L30   |   1 1p  58s L30
27 Captains' Court       1 1p  59s L32   |   1 1p  59s L32   |   1 1p  58s L32
28 Outer Wall            1 1p  47s L33   |   1 0p  45s L33   |   1 0p  46s L33
29 Inner Keep            1 3p  69s L34   |   1 2p  65s L34   |   1 0p  60s L34
30 Overlord's Hall       1 6p  92s L35   |   1 2p  90s L35   |   1 3p  83s L35

Support: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  55s L 2   |   1 0p  58s L 2   |   1 0p  65s L 2
 2 Date Palm Groves      1 0p  48s L 3   |   1 0p  83s L 3   |   1 0p  79s L 3
 3 Reed Marsh            1 0p  70s L 5   |   1 0p  75s L 5   |   1 0p  61s L 5
 4 The Old Mill          1 0p  67s L 6   |   1 0p  73s L 6   |   1 0p  59s L 6
 5 Orchard Maze          1 0p  64s L 7   |   1 0p  82s L 7   |   1 0p  70s L 7
 6 Melon Camp            1 0p 109s L 8   |   1 0p  92s L 8   |   1 0p 100s L 8
 7 Shifting Sands        1 0p  51s L 9   |   1 0p  51s L 8   |   1 0p  58s L 8
 8 Lost Caravan          1 0p  55s L10   |   1 0p  83s L 9   |   1 0p  65s L 9
 9 Bandit Hideout        1 0p  51s L11   |   1 0p  47s L10   |   1 0p  54s L10
10 Sandstorm Pit         1 0p  35s L12   |   1 0p  47s L11   |   1 0p  47s L12
11 Buried Road           1 0p  60s L13   |   1 0p  63s L13   |   1 0p  72s L13
12 Citrus Fort           1 0p  80s L14   |   1 0p  90s L13   |   1 0p  79s L13
13 Canyon Mouth          1 0p  39s L14   |   1 0p  49s L14   |   1 0p  42s L14
14 Quarry Prisoners      1 0p  48s L15   |   1 0p  57s L15   |   1 0p  73s L15
15 Echo Cliffs           1 0p  72s L17   |   1 0p  80s L16   |   1 0p  57s L16
16 The Rockfall          1 0p  43s L18   |   1 0p  59s L18   |   1 0p  50s L17
17 Deep Gorge            1 0p  51s L19   |   1 0p  63s L19   |   1 0p  69s L19
18 Carrot Stronghold     1 0p  83s L20   |   1 0p  84s L20   |   1 0p  72s L20
19 Wet Fields            1 0p  57s L21   |   1 1p  56s L21   |   1 0p  56s L21
20 Flooded Village       1 0p  41s L22   |   1 0p  56s L22   |   1 0p  52s L22
21 Spear Hills           1 0p  66s L24   |   1 4p  80s L24   |   1 0p  58s L23
22 Eye of the Storm      1 0p  42s L25   |   1 0p  57s L25   |   1 0p  40s L25
23 Broken Watchtowers    1 3p  60s L26   |   1 2p 141s L26   |   1 1p  94s L26
24 Pepper Barracks       1 2p  75s L28   |   1 6p 118s L28   |   1 2p 110s L28
25 Moonlit Approach      1 2p  50s L29   |   1 1p  49s L29   |   1 1p  75s L29
26 The Dungeons          1 1p  93s L30   |   1 2p  57s L30   |   1 1p  96s L30
27 Captains' Court       1 2p  84s L32   |   1 0p  58s L32   |   1 1p  56s L32
28 Outer Wall            1 0p  48s L33   |   1 3p  51s L33   |   1 0p  44s L33
29 Inner Keep            1 1p 102s L34   |   1 0p  75s L34   |   1 1p  66s L34
30 Overlord's Hall       1 3p 144s L36   |   1 4p 105s L35   |   1 0p  63s L35

Assassin: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  45s L 2   |   1 0p  51s L 2   |   1 0p  50s L 2
 2 Date Palm Groves      1 0p  50s L 3   |   1 0p  47s L 3   |   1 0p  64s L 3
 3 Reed Marsh            1 0p  65s L 5   |   1 0p  58s L 5   |   1 0p  69s L 5
 4 The Old Mill          1 0p  52s L 6   |   1 0p  52s L 6   |   1 0p  51s L 6
 5 Orchard Maze          1 0p  54s L 7   |   1 0p  49s L 7   |   1 0p  73s L 7
 6 Melon Camp            1 1p  76s L 8   |   1 0p  70s L 8   |   1 0p  89s L 8
 7 Shifting Sands        1 1p  42s L 8   |   1 0p  40s L 8   |   1 0p  47s L 8
 8 Lost Caravan          1 0p  48s L 9   |   1 0p  52s L 9   |   1 0p  63s L 9
 9 Bandit Hideout        1 0p  49s L10   |   1 0p  55s L10   |   1 0p  54s L10
10 Sandstorm Pit         1 0p  42s L11   |   1 0p  49s L11   |   1 0p  45s L11
11 Buried Road           1 0p  51s L13   |   1 0p  52s L13   |   1 0p  54s L13
12 Citrus Fort           1 2p  80s L13   |   1 1p  83s L13   |   1 1p  81s L13
13 Canyon Mouth          1 0p  40s L14   |   1 0p  41s L14   |   1 0p  35s L14
14 Quarry Prisoners      1 0p  48s L15   |   1 0p  52s L15   |   1 0p  49s L15
15 Echo Cliffs           1 1p  41s L16   |   1 0p  48s L16   |   1 1p  61s L16
16 The Rockfall          1 0p  43s L18   |   1 0p  42s L17   |   1 0p  50s L17
17 Deep Gorge            1 1p  53s L19   |   1 0p  52s L19   |   1 0p  77s L19
18 Carrot Stronghold     1 3p  81s L20   |   1 0p  52s L19   |   1 2p  70s L19
19 Wet Fields            1 1p  49s L21   |   1 0p  48s L20   |   1 0p  45s L20
20 Flooded Village       1 1p  58s L22   |   1 0p  51s L22   |   1 0p  47s L22
21 Spear Hills           1 1p  70s L23   |   1 0p  68s L23   |   1 1p  70s L23
22 Eye of the Storm      1 0p  41s L24   |   1 0p  48s L24   |   1 0p  42s L24
23 Broken Watchtowers    1 1p  55s L26   |   1 0p  73s L26   |   1 0p  67s L26
24 Pepper Barracks       1 2p  93s L27   |   1 3p  81s L27   |   1 1p  76s L27
25 Moonlit Approach      1 4p  50s L29   |   1 1p  60s L29   |   1 2p  59s L29
26 The Dungeons          1 4p  54s L30   |   1 0p  52s L30   |   1 0p  58s L30
27 Captains' Court       1 3p  61s L32   |   1 2p  67s L32   |   1 0p  58s L31
28 Outer Wall            1 2p  41s L33   |   1 0p  36s L33   |   1 0p  42s L33
29 Inner Keep            1 2p  62s L34   |   1 0p  62s L34   |   1 0p  64s L34
30 Overlord's Hall       1 5p  78s L35   |   1 1p  67s L35   |   1 2p  57s L35
```
