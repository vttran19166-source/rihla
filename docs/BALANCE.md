# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.7):** the road asks for work. The 30 maps take 51 to 73 visits (on average 61; 0.6: about 41), of which about 10 are lost. Nearly every second map asks for a level the hero does not have yet; that costs one to four visits to older maps. All 450 maps were beaten. The most for one map was 16 visits. In 0.6 the hero was always ahead of the maps, now the maps are ahead of the hero.

**Aim:** a first map to learn on; one or two visits to older maps now and then, more before a leader; potions needed from the second map; a lost try in every region and more in the last two, but no map that stays closed. The hero ends the story near level 35.

**Known:** gold is short in the first two regions and plenty in the last two (about 30,000 left at the end); herbs too. More to spend it on belongs to M4.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet. Parties are only covered by rule tests, not by this table.

Each cell: visits until the map was beaten (with those to older maps) / how many times this map was lost, potions in the last try, seconds, level after the map.

```
Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     1/0 5p  63s L 2   |   1/0 5p  70s L 2   |   3/2 0p  48s L 3 
 2 Date Palm Groves      2/0 1p  62s L 4   |   2/0 2p  72s L 4   |   2/1 0p  67s L 5 
 3 Reed Marsh            1/0 2p  55s L 5   |   2/1 3p  52s L 6   |   1/0 1p  65s L 5 
 4 The Old Mill          3/0 2p  41s L 7   |   2/1 1p  59s L 7   |   2/0 0p  52s L 6 
 5 Orchard Maze          1/0 2p  59s L 7   |   2/1 2p  71s L 8   |   2/0 0p  63s L 7 
 6 Melon Camp            5/0 3p  54s L 9   |   4/0 2p  74s L 9   |   4/0 0p  55s L 9 
 7 Shifting Sands        1/0 1p  42s L10   |   1/0 4p  54s L10   |   1/0 2p  59s L10 
 8 Lost Caravan          1/0 1p  57s L10   |   1/0 0p  49s L10   |   1/0 1p  67s L10 
 9 Bandit Hideout        1/0 1p  46s L11   |   1/0 1p  46s L11   |   1/0 0p  54s L11 
10 Sandstorm Pit         3/0 0p  40s L12   |   4/0 3p  50s L12   |   3/0 1p  50s L13 
11 Buried Road           3/0 1p  63s L13   |   3/0 3p  72s L14   |   1/0 1p  74s L13 
12 Citrus Fort           3/0 4p  63s L15   |   4/0 0p  67s L15   |   3/0 1p  74s L15 
13 Canyon Mouth          1/0 1p  35s L15   |   1/0 2p  33s L16   |   1/0 1p  39s L16 
14 Quarry Prisoners      1/0 2p  50s L16   |   1/0 0p  46s L16   |   1/0 1p  52s L16 
15 Echo Cliffs           1/0 5p  59s L17   |   1/0 2p  63s L17   |   1/0 1p  60s L17 
16 The Rockfall          3/0 3p  52s L18   |   3/0 0p  44s L18   |   3/0 1p  45s L18 
17 Deep Gorge            2/0 2p  54s L20   |   4/1 0p  49s L21   |   5/2 1p  55s L21 
18 Carrot Stronghold     3/0 2p  52s L21   |   1/0 0p  50s L21   |   1/0 0p  52s L22 
19 Wet Fields            1/0 3p  51s L22   |   1/0 1p  47s L22   |   1/0 3p  58s L22 
20 Flooded Village       1/0 3p  60s L22   |   1/0 2p  67s L23   |   1/0 2p  67s L23 
21 Spear Hills           1/0 6p  62s L23   |   1/0 2p  55s L24   |   7/4 3p  60s L27 
22 Eye of the Storm      2/0 4p  50s L24   |   2/1 1p  44s L25   |   1/0 2p  41s L27 
23 Broken Watchtowers    2/0 7p  75s L26   |  16/10 6p  60s L30   |   4/2 7p  76s L29 
24 Pepper Barracks       3/0 3p  55s L27   |   1/0 4p  60s L31   |   1/0 2p  46s L30 
25 Moonlit Approach      1/0 4p  39s L28   |   2/1 2p  38s L32   |   1/0 3p  45s L30 
26 The Dungeons          1/0 0p  62s L29   |   2/1 2p  61s L33   |   1/0 7p  80s L31 
27 Captains' Court       1/0 3p  69s L30   |   1/0 5p  70s L33   |   1/0 6p  90s L32 
28 Outer Wall            1/0 3p  44s L31   |   1/0 1p  41s L34   |   1/0 1p  43s L33 
29 Inner Keep            7/4 6p  71s L35   |   4/2 4p  83s L36   |   4/2 3p 105s L35 
30 Overlord's Hall       5/3 3p  70s L37   |   2/1 1p  55s L37   |   1/0 5p  69s L35 

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     2/1 2p  97s L 3   |   2/1 0p  54s L 3   |   3/2 0p  64s L 4 
 2 Date Palm Groves      2/1 5p  95s L 4   |   2/1 2p  85s L 4   |   1/0 0p  56s L 4 
 3 Reed Marsh            1/0 0p  71s L 5   |   1/0 0p  94s L 5   |   1/0 0p  57s L 5 
 4 The Old Mill          6/2 4p  40s L 7   |   3/0 1p  55s L 7   |   2/0 1p  38s L 6 
 5 Orchard Maze          1/0 1p  71s L 8   |   1/0 0p  98s L 7   |   3/0 0p  71s L 8 
 6 Melon Camp            3/0 0p  63s L 9   |   4/0 2p  86s L 9   |   3/0 0p  46s L 9 
 7 Shifting Sands        1/0 0p  60s L10   |   1/0 0p  62s L10   |   1/0 0p  46s L 9 
 8 Lost Caravan          1/0 0p  61s L10   |   1/0 0p  81s L10   |   1/0 0p  57s L10 
 9 Bandit Hideout        1/0 0p  58s L11   |   1/0 0p  68s L11   |   1/0 0p  62s L11 
10 Sandstorm Pit         4/0 2p  37s L12   |   4/0 0p  45s L12   |   3/0 0p  47s L12 
11 Buried Road           2/0 1p  99s L14   |   2/0 0p 107s L14   |   3/0 0p  75s L13 
12 Citrus Fort           4/0 5p  84s L15   |   3/0 0p  74s L15   |   4/0 0p  68s L15 
13 Canyon Mouth          1/0 3p  69s L15   |   1/0 2p  67s L15   |   1/0 1p  54s L16 
14 Quarry Prisoners      4/2 3p  70s L17   |   1/0 0p  87s L16   |   1/0 0p  57s L16 
15 Echo Cliffs           1/0 2p  78s L18   |   1/0 1p 112s L17   |   1/0 0p  67s L17 
16 The Rockfall          2/1 2p  51s L18   |   3/0 3p  63s L18   |   3/0 0p  45s L18 
17 Deep Gorge            2/0 2p 108s L20   |   2/0 1p 116s L19   |   2/0 0p  81s L19 
18 Carrot Stronghold     3/0 4p  84s L21   |   3/0 0p  78s L21   |   3/0 0p  68s L21 
19 Wet Fields            4/2 4p  84s L23   |   1/0 5p  80s L22   |   1/0 5p  73s L22 
20 Flooded Village       2/1 0p  75s L24   |   1/0 4p 119s L23   |   1/0 3p 101s L23 
21 Spear Hills           1/0 5p 100s L25   |   1/0 2p 111s L24   |  11/7 0p  72s L28 
22 Eye of the Storm      1/0 3p  48s L26   |   1/0 3p  56s L24   |   2/1 1p  37s L29 
23 Broken Watchtowers    1/0 7p 137s L27   |   2/0 2p 125s L26   |   1/0 0p  77s L29 
24 Pepper Barracks       1/0 2p  73s L27   |   3/0 5p 113s L27   |   1/0 2p  72s L30 
25 Moonlit Approach      1/0 2p  69s L28   |   1/0 4p  74s L28   |   1/0 0p  61s L30 
26 The Dungeons          1/0 0p  84s L29   |   1/0 3p  97s L29   |   1/0 1p 113s L31 
27 Captains' Court       1/0 2p  84s L30   |   5/3 1p 107s L32   |   5/3 0p  82s L33 
28 Outer Wall            2/1 4p  40s L31   |   2/1 0p  41s L33   |   1/0 4p  41s L34 
29 Inner Keep            1/0 3p 106s L32   |   2/1 6p 146s L34   |   7/4 4p  87s L36 
30 Overlord's Hall       2/0 5p  73s L33   |   1/0 2p  97s L35   |   2/1 3p  70s L37 

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     1/0 0p  72s L 2   |   1/0 1p  76s L 2   |   1/0 0p  77s L 2 
 2 Date Palm Groves      3/1 2p  68s L 5   |   2/0 1p  71s L 4   |   2/0 2p  76s L 4 
 3 Reed Marsh            1/0 3p  76s L 6   |   1/0 0p  66s L 5   |   1/0 1p  68s L 5 
 4 The Old Mill          2/1 2p  71s L 6   |   3/0 1p  55s L 7   |   3/0 0p  49s L 7 
 5 Orchard Maze          2/0 6p  84s L 7   |   1/0 2p  73s L 7   |   1/0 0p  73s L 7 
 6 Melon Camp            4/0 4p 100s L 9   |   5/0 0p  84s L 9   |   6/0 2p  74s L 9 
 7 Shifting Sands        1/0 0p  58s L10   |   1/0 0p  45s L 9   |   1/0 0p  51s L10 
 8 Lost Caravan          1/0 1p  63s L10   |   1/0 0p  60s L10   |   1/0 1p  64s L10 
 9 Bandit Hideout        1/0 1p  69s L11   |   1/0 0p  56s L11   |   1/0 2p  49s L11 
10 Sandstorm Pit         3/0 2p  43s L12   |   4/0 0p  43s L12   |   4/0 0p  42s L12 
11 Buried Road           3/0 3p  72s L14   |   3/0 1p  65s L13   |   3/0 0p  60s L14 
12 Citrus Fort           4/0 1p  77s L15   |   4/0 1p  58s L15   |   3/0 1p  84s L15 
13 Canyon Mouth          1/0 0p  54s L16   |   1/0 1p  41s L16   |   1/0 0p  47s L15 
14 Quarry Prisoners      1/0 0p  46s L16   |   1/0 1p  45s L16   |   1/0 1p  75s L16 
15 Echo Cliffs           1/0 2p  71s L17   |   1/0 1p  63s L17   |   1/0 0p  73s L17 
16 The Rockfall          3/0 1p  59s L18   |   4/0 3p  57s L18   |   3/0 0p  58s L18 
17 Deep Gorge            2/0 1p  61s L20   |   2/0 1p  75s L20   |   2/0 0p  74s L20 
18 Carrot Stronghold     3/0 4p  58s L21   |   3/0 3p  56s L21   |   3/0 0p  75s L21 
19 Wet Fields            1/0 6p  63s L22   |   2/1 5p  81s L22   |   1/0 1p  54s L22 
20 Flooded Village       4/2 5p  66s L24   |   1/0 0p  68s L23   |   1/0 0p  68s L23 
21 Spear Hills           8/5 6p  69s L27   |   1/0 6p  86s L23   |   1/0 0p  71s L24 
22 Eye of the Storm      1/0 2p  46s L28   |   2/0 3p  52s L24   |   1/0 0p  40s L24 
23 Broken Watchtowers    5/3 4p  79s L30   |   2/0 6p 104s L26   |   2/0 2p  75s L26 
24 Pepper Barracks       1/0 5p  68s L30   |   2/0 2p  79s L27   |   3/0 0p  43s L28 
25 Moonlit Approach      1/0 3p  56s L31   |   1/0 3p  65s L28   |   1/0 0p  57s L28 
26 The Dungeons          1/0 5p  79s L31   |   1/0 2p  92s L29   |   1/0 1p  94s L29 
27 Captains' Court       1/0 7p  95s L32   |   2/1 5p 102s L31   |   1/0 4p  56s L30 
28 Outer Wall            1/0 5p  52s L33   |   1/0 2p  50s L31   |   1/0 0p  48s L31 
29 Inner Keep            4/2 5p  94s L35   |   1/0 3p  90s L32   |   1/0 2p  76s L32 
30 Overlord's Hall       1/0 4p  59s L36   |   3/1 1p  91s L34   |   3/0 0p  70s L34 

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     2/1 2p  70s L 3   |   2/1 0p  83s L 3   |   2/1 4p 100s L 3 
 2 Date Palm Groves      2/1 1p  85s L 4   |   2/1 0p  86s L 5   |   2/1 0p  87s L 4 
 3 Reed Marsh            1/0 0p 109s L 5   |   1/0 1p 111s L 6   |   1/0 0p  88s L 5 
 4 The Old Mill          2/0 2p  63s L 6   |   1/0 0p  65s L 6   |   3/0 0p  64s L 7 
 5 Orchard Maze          2/0 4p  85s L 7   |   2/0 0p 144s L 7   |   1/0 0p  68s L 7 
 6 Melon Camp            4/0 2p 116s L 9   |   5/0 0p  54s L 9   |   4/0 1p  98s L 9 
 7 Shifting Sands        1/0 1p  66s L10   |   1/0 2p  58s L10   |   1/0 0p  72s L10 
 8 Lost Caravan          1/0 0p  66s L10   |   1/0 0p  62s L10   |   1/0 0p  83s L10 
 9 Bandit Hideout        1/0 1p  66s L11   |   1/0 0p  60s L11   |   1/0 0p  75s L11 
10 Sandstorm Pit         4/0 2p  49s L12   |   3/0 1p  68s L12   |   3/0 0p  61s L12 
11 Buried Road           2/0 1p  92s L14   |   2/0 3p  87s L14   |   3/0 0p 137s L14 
12 Citrus Fort           4/0 1p  74s L15   |   4/0 0p  73s L15   |   4/0 0p 154s L15 
13 Canyon Mouth          1/0 1p  60s L16   |   1/0 0p  54s L16   |   1/0 0p  85s L15 
14 Quarry Prisoners      1/0 0p  75s L16   |   1/0 1p  62s L16   |   1/0 0p  74s L16 
15 Echo Cliffs           1/0 0p  86s L17   |   1/0 0p 118s L17   |   1/0 0p  74s L17 
16 The Rockfall          3/0 0p  69s L18   |   3/0 1p  65s L18   |   4/0 0p  62s L19 
17 Deep Gorge            2/0 0p 131s L20   |   2/0 0p 132s L19   |   1/0 1p  81s L20 
18 Carrot Stronghold     3/0 2p 121s L21   |   3/0 1p 134s L21   |   3/0 0p  64s L21 
19 Wet Fields            1/0 2p  95s L22   |   1/0 4p 100s L22   |   1/0 3p  67s L21 
20 Flooded Village       1/0 5p 125s L23   |   1/0 4p 110s L23   |   1/0 2p  90s L22 
21 Spear Hills           1/0 3p 122s L24   |   1/0 2p 106s L24   |   1/0 7p 101s L23 
22 Eye of the Storm      1/0 4p  69s L24   |   1/0 1p  62s L24   |   2/0 1p  64s L24 
23 Broken Watchtowers    2/0 6p  91s L26   |   6/3 3p 120s L28   |   2/0 4p 123s L26 
24 Pepper Barracks       3/0 4p  77s L27   |   2/1 2p  82s L29   |   4/1 4p  94s L28 
25 Moonlit Approach      1/0 5p  58s L28   |   8/5 5p  57s L31   |   1/0 4p  62s L29 
26 The Dungeons          5/3 5p  99s L32   |   1/0 3p  75s L32   |   1/0 7p  93s L30 
27 Captains' Court       1/0 2p  91s L33   |   8/5 5p  80s L34   |   2/1 7p  87s L31 
28 Outer Wall            1/0 3p  55s L33   |   1/0 4p  59s L34   |   1/0 1p  40s L31 
29 Inner Keep            4/2 3p  89s L35   |   5/3 3p  92s L36   |   1/0 5p  79s L33 
30 Overlord's Hall       2/1 4p  79s L36   |   2/1 1p  81s L37   |   1/0 2p  75s L33 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
 1 The Broken Bridge     2/1 1p  36s L 3   |   2/1 3p  52s L 3   |   2/1 1p  64s L 3 
 2 Date Palm Groves      5/3 0p  48s L 6   |   2/1 0p  82s L 4   |   2/1 6p  97s L 4 
 3 Reed Marsh            1/0 1p  47s L 6   |   1/0 1p  64s L 5   |   1/0 1p  80s L 5 
 4 The Old Mill          1/0 1p  62s L 7   |   2/0 2p  77s L 7   |   3/0 4p  79s L 7 
 5 Orchard Maze          1/0 2p  59s L 7   |   1/0 2p  84s L 7   |   1/0 0p  74s L 7 
 6 Melon Camp            4/0 2p  63s L 9   |   5/0 2p  49s L 9   |   4/0 0p 110s L 9 
 7 Shifting Sands        1/0 1p  46s L10   |   1/0 0p  51s L10   |   1/0 2p  67s L10 
 8 Lost Caravan          1/0 0p  51s L10   |   1/0 0p  37s L11   |   1/0 0p  59s L10 
 9 Bandit Hideout        1/0 0p  55s L11   |   1/0 0p  48s L11   |   1/0 2p  59s L11 
10 Sandstorm Pit         3/0 0p  52s L12   |   3/0 0p  28s L12   |   3/0 0p  70s L12 
11 Buried Road           3/0 0p  72s L13   |   2/0 0p  51s L14   |   3/0 1p  88s L14 
12 Citrus Fort           4/0 1p  61s L15   |   3/0 0p  59s L15   |   4/0 3p 105s L15 
13 Canyon Mouth          1/0 3p  37s L15   |   1/0 1p  29s L15   |   2/1 2p  53s L16 
14 Quarry Prisoners      1/0 0p  54s L16   |   1/0 2p  43s L16   |   1/0 0p  53s L17 
15 Echo Cliffs           1/0 0p  57s L17   |   1/0 0p  55s L17   |   1/0 0p  55s L18 
16 The Rockfall          3/0 3p  45s L18   |   3/0 2p  46s L18   |   1/0 0p  41s L18 
17 Deep Gorge            2/0 2p  58s L19   |   2/0 1p  75s L20   |   2/0 0p  67s L20 
18 Carrot Stronghold     4/0 2p  54s L21   |   3/0 1p  65s L21   |   3/0 0p  53s L21 
19 Wet Fields            1/0 4p  49s L22   |   1/0 3p  59s L22   |   1/0 1p  58s L22 
20 Flooded Village       1/0 7p  71s L23   |   1/0 2p  86s L23   |   1/0 0p  80s L22 
21 Spear Hills           1/0 3p  66s L24   |   1/0 3p  81s L24   |   1/0 2p  88s L23 
22 Eye of the Storm      1/0 1p  44s L25   |   1/0 2p  46s L24   |   2/0 0p  59s L24 
23 Broken Watchtowers    1/0 3p  63s L26   |   2/0 3p  91s L26   |   2/0 1p  90s L26 
24 Pepper Barracks       4/0 4p  65s L28   |   3/0 1p  54s L27   |   3/0 2p  87s L28 
25 Moonlit Approach      1/0 3p  35s L28   |   1/0 4p  55s L28   |   4/2 2p  50s L30 
26 The Dungeons          2/1 4p  65s L30   |   1/0 3p  73s L29   |   4/2 3p  66s L32 
27 Captains' Court       1/0 2p  53s L31   |   1/0 5p  88s L30   |   1/0 3p  92s L33 
28 Outer Wall            1/0 1p  40s L31   |   1/0 2p  63s L31   |   1/0 1p  43s L33 
29 Inner Keep            1/0 2p  63s L32   |   2/1 7p 109s L33   |  10/6 2p  92s L37 
30 Overlord's Hall       2/0 3p  61s L34   |   1/0 1p 106s L34   |   1/0 1p  81s L37 
```
