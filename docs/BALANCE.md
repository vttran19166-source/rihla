# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, spends points and visits the smith.

**Now (0.4):** 450 of 450 maps beaten, 423 at the first try, 6 tries at most. The last two regions cost some tries, which is the aim. The bot also merges items and companions, opens every sealed find, and hits with whichever weapon type is strongest.

**Finds in one story** (ten runs, normal player): about 290 common, 200 fine, 63 rare, 12 epic and 1.3 legendary; three of the ten found no legendary one. In 0.3 it was about 14 legendary. An ordinary find is epic once in 200 times and legendary once in 1,250; captains, waves, chests and difficulty raise that a little.

**Aim:** calm in the first region, potions needed from region three, a leader takes 25 to 60 seconds, some lost tries in the last two regions. The hero ends the story near level 35.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet. Parties are only covered by rule tests, not by this table.

Each cell: tries, potions in the last try, seconds, level after the map.

```
Swordsman: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  43s L 2   |   1 0p  46s L 2   |   1 0p  43s L 2
 2 Date Palm Groves      1 0p  48s L 3   |   1 0p  43s L 3   |   1 0p  48s L 3
 3 Reed Marsh            1 1p  48s L 5   |   1 0p  54s L 5   |   1 0p  54s L 5
 4 The Old Mill          1 0p  46s L 6   |   1 0p  49s L 6   |   1 0p  46s L 6
 5 Orchard Maze          1 0p  63s L 7   |   1 0p  59s L 7   |   1 0p  57s L 7
 6 Melon Camp            1 1p  76s L 8   |   1 1p  71s L 8   |   1 1p  67s L 8
 7 Shifting Sands        1 0p  43s L 8   |   1 0p  43s L 8   |   1 0p  43s L 8
 8 Lost Caravan          1 0p  47s L 9   |   1 0p  46s L 9   |   1 0p  47s L 9
 9 Bandit Hideout        1 0p  38s L10   |   1 0p  46s L10   |   1 0p  50s L10
10 Sandstorm Pit         1 0p  49s L11   |   1 0p  56s L11   |   1 0p  39s L11
11 Buried Road           1 0p  60s L13   |   1 0p  70s L13   |   1 0p  61s L13
12 Citrus Fort           1 3p 101s L13   |   1 4p  92s L13   |   1 2p 139s L13
13 Canyon Mouth          1 2p  44s L14   |   1 0p  52s L14   |   1 0p  45s L14
14 Quarry Prisoners      1 0p  45s L15   |   1 1p  44s L15   |   1 1p  51s L15
15 Echo Cliffs           1 1p  54s L16   |   1 0p  50s L16   |   1 0p  52s L16
16 The Rockfall          1 3p  52s L18   |   1 1p  50s L18   |   1 2p  52s L18
17 Deep Gorge            1 1p  63s L19   |   1 0p  57s L19   |   1 2p  64s L19
18 Carrot Stronghold     2 2p  55s L20   |   1 0p  71s L20   |   1 3p  68s L20
19 Wet Fields            1 3p  54s L21   |   1 3p  62s L21   |   1 0p  64s L20
20 Flooded Village       1 1p  41s L23   |   1 1p  49s L22   |   1 0p  54s L22
21 Spear Hills           1 5p  64s L24   |   1 2p  83s L23   |   1 2p  68s L23
22 Eye of the Storm      1 2p  44s L25   |   1 4p  54s L24   |   1 0p  50s L24
23 Broken Watchtowers    1 1p  62s L27   |   1 2p  80s L26   |   1 0p  90s L26
24 Pepper Barracks       2 6p  55s L29   |   2 4p  63s L28   |   1 2p  80s L27
25 Moonlit Approach      1 4p  38s L30   |   1 2p  52s L30   |   1 1p  48s L29
26 The Dungeons          1 3p  53s L31   |   3 2p  55s L32   |   1 3p  56s L30
27 Captains' Court       1 2p  49s L32   |   1 3p  64s L33   |   1 2p  71s L32
28 Outer Wall            1 1p  39s L33   |   1 2p  49s L34   |   1 1p  49s L33
29 Inner Keep            1 2p  62s L35   |   1 4p  64s L35   |   1 2p  82s L34
30 Overlord's Hall       1 2p  71s L36   |   1 3p  67s L36   |   1 5p  89s L35

Archer: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  71s L 2   |   1 0p  77s L 2   |   1 0p  66s L 2
 2 Date Palm Groves      1 0p  65s L 3   |   1 0p  66s L 3   |   1 0p  57s L 3
 3 Reed Marsh            1 0p  68s L 5   |   1 0p  92s L 5   |   1 0p  73s L 5
 4 The Old Mill          1 1p  53s L 6   |   1 0p  62s L 6   |   1 0p  52s L 6
 5 Orchard Maze          1 0p  91s L 7   |   1 0p  85s L 7   |   1 0p  89s L 7
 6 Melon Camp            1 0p  71s L 8   |   1 0p  63s L 8   |   1 1p  93s L 8
 7 Shifting Sands        1 0p  63s L 8   |   1 0p  56s L 8   |   1 0p  61s L 8
 8 Lost Caravan          1 0p  66s L 9   |   1 0p  75s L 9   |   1 0p  81s L 9
 9 Bandit Hideout        1 0p  70s L10   |   1 0p  69s L10   |   1 0p  70s L10
10 Sandstorm Pit         1 1p  41s L11   |   1 2p  47s L11   |   1 0p  49s L12
11 Buried Road           1 0p  86s L13   |   1 0p 107s L13   |   1 0p  92s L13
12 Citrus Fort           1 4p 102s L13   |   1 4p 102s L13   |   1 3p  91s L13
13 Canyon Mouth          1 0p  66s L14   |   1 0p  62s L14   |   1 0p  50s L14
14 Quarry Prisoners      1 0p  67s L15   |   1 0p  60s L15   |   1 0p  55s L15
15 Echo Cliffs           1 0p  82s L16   |   1 0p  81s L16   |   1 1p  72s L17
16 The Rockfall          1 1p  58s L18   |   1 0p  44s L17   |   1 1p  54s L18
17 Deep Gorge            1 0p  90s L19   |   1 1p  95s L19   |   1 0p  88s L19
18 Carrot Stronghold     1 0p  82s L20   |   1 1p  74s L19   |   1 1p  76s L20
19 Wet Fields            1 4p  75s L21   |   1 0p  67s L20   |   1 4p  78s L21
20 Flooded Village       1 0p  87s L22   |   1 0p  74s L22   |   1 0p  93s L22
21 Spear Hills           1 1p 100s L23   |   1 1p  90s L23   |   1 2p  93s L23
22 Eye of the Storm      1 3p  48s L24   |   1 1p  47s L24   |   1 2p  50s L24
23 Broken Watchtowers    1 4p 101s L26   |   1 0p 100s L26   |   2 4p 110s L26
24 Pepper Barracks       1 3p  85s L27   |   1 2p  87s L27   |   1 3p  93s L27
25 Moonlit Approach      1 0p  69s L29   |   1 1p  86s L29   |   1 2p  75s L29
26 The Dungeons          1 3p  92s L30   |   1 0p  73s L30   |   1 1p  93s L30
27 Captains' Court       1 4p  89s L32   |   1 3p  74s L31   |   1 3p  85s L32
28 Outer Wall            2 4p  51s L33   |   1 3p  46s L33   |   1 0p  45s L33
29 Inner Keep            1 1p 114s L35   |   1 0p  94s L34   |   2 1p 109s L35
30 Overlord's Hall       6 6p  75s L37   |   1 6p  91s L35   |   1 7p  95s L36

Heavy Swordsman: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  50s L 2   |   1 0p  53s L 2   |   1 0p  55s L 2
 2 Date Palm Groves      1 0p  51s L 3   |   1 0p  45s L 3   |   1 0p  57s L 3
 3 Reed Marsh            1 0p  64s L 5   |   1 0p  57s L 5   |   1 0p  56s L 5
 4 The Old Mill          1 0p  54s L 6   |   1 0p  56s L 6   |   1 0p  89s L 6
 5 Orchard Maze          1 0p  66s L 7   |   1 0p  67s L 7   |   1 0p  63s L 7
 6 Melon Camp            1 0p  85s L 8   |   1 1p  72s L 8   |   1 0p  72s L 8
 7 Shifting Sands        1 0p  54s L 8   |   1 0p  52s L 8   |   1 0p  52s L 8
 8 Lost Caravan          1 0p  58s L 9   |   1 0p  56s L 9   |   1 0p  68s L 9
 9 Bandit Hideout        1 0p  54s L10   |   1 0p  46s L10   |   1 0p  59s L10
10 Sandstorm Pit         1 0p  47s L12   |   1 0p  51s L11   |   1 0p  51s L11
11 Buried Road           1 1p  75s L13   |   1 0p  70s L13   |   1 0p  87s L13
12 Citrus Fort           1 2p  87s L13   |   1 0p  79s L13   |   1 1p  90s L13
13 Canyon Mouth          1 0p  50s L14   |   1 0p  48s L14   |   1 0p  57s L14
14 Quarry Prisoners      1 1p  59s L15   |   1 0p  57s L15   |   1 0p  53s L15
15 Echo Cliffs           1 0p  55s L17   |   1 0p  57s L16   |   1 0p  63s L16
16 The Rockfall          1 1p  55s L18   |   1 1p  60s L18   |   1 0p  69s L18
17 Deep Gorge            1 0p  73s L19   |   1 0p  72s L19   |   1 0p  65s L19
18 Carrot Stronghold     1 4p  85s L20   |   1 3p  77s L20   |   1 0p  64s L20
19 Wet Fields            1 3p  64s L21   |   1 4p  71s L21   |   1 3p  64s L21
20 Flooded Village       1 1p  55s L22   |   1 1p  61s L22   |   1 0p  48s L22
21 Spear Hills           2 5p  67s L24   |   1 2p  96s L23   |   1 1p  71s L23
22 Eye of the Storm      1 2p  61s L25   |   1 2p  53s L24   |   1 1p  59s L24
23 Broken Watchtowers    1 5p 100s L27   |   1 5p  81s L26   |   1 1p  84s L26
24 Pepper Barracks       1 5p  86s L28   |   1 4p  82s L27   |   1 1p  88s L27
25 Moonlit Approach      2 7p  60s L30   |   1 4p  66s L29   |   1 2p  61s L29
26 The Dungeons          1 5p  66s L31   |   1 5p  87s L30   |   1 2p  79s L30
27 Captains' Court       1 7p  76s L33   |   1 3p  80s L32   |   1 4p  77s L32
28 Outer Wall            1 5p  51s L34   |   1 0p  61s L33   |   1 1p  62s L33
29 Inner Keep            1 2p  76s L35   |   1 2p  89s L34   |   1 1p  91s L34
30 Overlord's Hall       1 5p  72s L36   |   1 2p  80s L35   |   1 4p  76s L35

Support: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 0p  55s L 2   |   1 0p  62s L 2   |   1 0p  42s L 2
 2 Date Palm Groves      1 0p  61s L 3   |   1 0p  60s L 3   |   1 0p  55s L 3
 3 Reed Marsh            1 0p 102s L 5   |   1 0p  61s L 5   |   1 0p  72s L 5
 4 The Old Mill          1 0p  61s L 6   |   1 0p  76s L 6   |   1 0p  82s L 6
 5 Orchard Maze          1 0p  90s L 7   |   1 0p  81s L 7   |   1 0p  82s L 7
 6 Melon Camp            1 0p  88s L 8   |   1 0p  78s L 8   |   1 0p  80s L 8
 7 Shifting Sands        1 0p  52s L 8   |   1 0p  50s L 8   |   1 0p  53s L 8
 8 Lost Caravan          1 0p  61s L 9   |   1 0p  63s L 9   |   1 0p  70s L 9
 9 Bandit Hideout        1 0p  73s L10   |   1 0p  58s L10   |   1 0p  76s L10
10 Sandstorm Pit         1 0p  59s L12   |   1 0p  59s L11   |   1 0p  58s L11
11 Buried Road           1 0p  98s L13   |   1 0p  74s L13   |   1 0p 117s L13
12 Citrus Fort           1 1p  92s L13   |   1 0p 115s L13   |   1 0p  99s L13
13 Canyon Mouth          1 1p  63s L14   |   1 0p  56s L14   |   1 0p  46s L14
14 Quarry Prisoners      1 0p  74s L15   |   1 0p  49s L15   |   1 0p  54s L15
15 Echo Cliffs           1 1p  90s L17   |   1 0p  70s L16   |   1 0p  67s L16
16 The Rockfall          1 0p  70s L18   |   1 1p  59s L18   |   1 0p  68s L17
17 Deep Gorge            1 0p 113s L19   |   1 0p  86s L19   |   1 0p 101s L19
18 Carrot Stronghold     1 3p 141s L20   |   1 2p 120s L20   |   1 0p 141s L20
19 Wet Fields            1 2p 105s L21   |   1 1p  67s L21   |   1 0p  93s L21
20 Flooded Village       1 2p  67s L22   |   1 1p  65s L22   |   1 0p 108s L22
21 Spear Hills           2 5p  70s L25   |   1 2p  80s L24   |   1 0p 122s L24
22 Eye of the Storm      1 2p  52s L26   |   1 2p  73s L25   |   1 0p  66s L25
23 Broken Watchtowers    2 5p  98s L28   |   4 4p  91s L29   |   1 1p 106s L26
24 Pepper Barracks       1 2p  91s L29   |   2 2p 102s L30   |   1 1p  84s L28
25 Moonlit Approach      1 2p  56s L30   |   3 5p  61s L31   |   1 1p  63s L29
26 The Dungeons          1 1p  73s L31   |   2 0p 101s L33   |   1 1p  69s L30
27 Captains' Court       1 5p  80s L33   |   1 4p 115s L34   |   1 4p  77s L32
28 Outer Wall            1 0p  58s L34   |   2 2p  54s L35   |   1 0p  72s L33
29 Inner Keep            1 1p  87s L35   |   1 0p 131s L36   |   1 1p 120s L34
30 Overlord's Hall       4 4p  67s L37   |   1 1p 107s L36   |   1 0p 102s L35

Assassin: tries until won / potions / seconds, for a slow, normal and quick player
 1 The Broken Bridge     1 1p  41s L 2   |   1 0p  48s L 2   |   1 0p  52s L 2
 2 Date Palm Groves      1 0p  55s L 3   |   1 0p  56s L 3   |   1 0p  57s L 3
 3 Reed Marsh            1 1p  56s L 5   |   1 0p  58s L 5   |   1 0p  68s L 5
 4 The Old Mill          1 0p  46s L 6   |   1 0p  46s L 6   |   1 0p  61s L 6
 5 Orchard Maze          1 0p  63s L 7   |   1 0p  64s L 7   |   1 0p  65s L 7
 6 Melon Camp            1 0p  74s L 8   |   1 0p  88s L 8   |   1 0p  79s L 8
 7 Shifting Sands        1 0p  43s L 8   |   1 1p  43s L 8   |   1 0p  45s L 8
 8 Lost Caravan          1 0p  54s L 9   |   1 0p  56s L 9   |   1 0p  56s L 9
 9 Bandit Hideout        1 0p  53s L10   |   1 0p  52s L10   |   1 0p  53s L10
10 Sandstorm Pit         1 0p  53s L11   |   1 0p  59s L12   |   1 0p  58s L12
11 Buried Road           1 0p  55s L13   |   1 0p  78s L13   |   1 0p  71s L13
12 Citrus Fort           1 2p  90s L13   |   1 4p  92s L13   |   1 2p  73s L13
13 Canyon Mouth          1 0p  41s L14   |   1 0p  44s L14   |   1 0p  46s L14
14 Quarry Prisoners      1 0p  39s L15   |   1 1p  45s L15   |   1 1p  50s L15
15 Echo Cliffs           1 0p  46s L16   |   1 0p  55s L16   |   1 0p  57s L17
16 The Rockfall          1 1p  46s L18   |   1 1p  58s L18   |   1 1p  46s L18
17 Deep Gorge            1 2p  69s L19   |   1 0p  81s L19   |   1 0p  75s L19
18 Carrot Stronghold     1 4p  68s L20   |   1 1p  95s L20   |   1 0p  69s L20
19 Wet Fields            3 4p  59s L22   |   1 0p  53s L21   |   1 2p  60s L21
20 Flooded Village       1 0p  39s L23   |   1 1p  46s L22   |   1 1p  56s L22
21 Spear Hills           1 3p  62s L24   |   2 1p  63s L24   |   3 1p  76s L25
22 Eye of the Storm      1 2p  40s L25   |   1 1p  46s L25   |   1 1p  48s L26
23 Broken Watchtowers    2 2p  61s L28   |   1 0p  76s L27   |   1 1p  91s L28
24 Pepper Barracks       1 4p  76s L29   |   1 4p  94s L28   |   1 6p 126s L29
25 Moonlit Approach      3 4p  48s L32   |   2 4p  43s L30   |   1 7p  65s L30
26 The Dungeons          1 3p  58s L32   |   1 2p  63s L31   |   1 1p  70s L31
27 Captains' Court       2 4p  67s L34   |   1 6p  67s L33   |   2 4p  72s L34
28 Outer Wall            2 5p  47s L35   |   1 2p  45s L33   |   1 2p  49s L34
29 Inner Keep            1 4p  79s L36   |   1 1p  73s L35   |   1 1p  72s L35
30 Overlord's Hall       1 2p  71s L37   |   1 4p  81s L36   |   1 2p  74s L36
```
