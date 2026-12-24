# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, uses gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.13.0), with hard leaders that cannot be stunned, and ten words to stand up again:** the 30 maps take 41 to 67 visits (on average 51), of which about 9 are lost. All 450 maps were beaten. The bot always answers its ten words, so it never loses a fight with an awake leader; the number after a plus counts how often it had to stand up again. Alone and with the equipment it finds, that is mostly 1 to 8 times for each leader, and at most 18.

**The leaders alone on their map,** with heroes of the level the map asks for. "Never" does not dodge at all, "often" reacts to 60% of the hits. Each cell: seconds, and how often everyone was down. The melon was fought 24 times with 1,000 power, the others 8 times with what the bot had found. Before 0.13.0 nearly every one of these fights took 11 to 46 seconds without anyone being down (the melon 31 to 100), and a party kept the melon stunned for a third of the time.

| Heroes | Dodges | Melon | Citrus | Carrot | Pepper | Eggplant |
|---|---|---|---|---|---|---|
| Swordsman | never | 143, 3.5 | 119, 7.1 | 101, 5.8 | 90, 7.2 | 89, 5.8 |
| Swordsman | often | 118, 1.7 | 135, 4.6 | 111, 3.1 | 107, 5.1 | 96, 3.4 |
| Heavy Swordsman | never | 239, 8.2 | 130, 6.8 | 129, 6.2 | 123, 5.9 | 112, 6.0 |
| Heavy Swordsman | often | 287, 3.9 | 146, 3.5 | 146, 3.4 | 136, 3.8 | 117, 3.1 |
| Heavy Swordsman and Swordsman | never | 178, 2.8 | 133, 4.5 | 118, 5.0 | 112, 4.4 | 97, 4.0 |
| Heavy Swordsman and Swordsman | often | 175, 0.7 | 140, 2.4 | 127, 1.8 | 139, 3.8 | 101, 1.6 |
| Four different classes | never | 156, 0.1 | 151, 2.5 | 156, 5.9 | 118, 2.8 | 154, 4.1 |
| Four different classes | often | 124, 0 | 144, 0.8 | 163, 1.8 | 147, 1.4 | 148, 1.1 |

A plain hit of the melon takes 28% to 54% of the health of the bot's heroes, a stomp 39% to 75%. The others were set to the same average, about 40% for a plain hit.

**In 0.11.0, with rare weapons, weapons tied to maps and abilities on every Rare weapon:** the 30 maps take 43 to 81 visits (on average 54; 0.10.0: 53), of which about 11 are lost (0.10.0: 11). All 450 maps were beaten. The most for one map was 16 visits: a normal Support at Wet Fields. Support lost more than before in this table; six more stories with a normal player lost 12 each (0.10.0: 9), so part of it is chance. The strength of raiders did not change.

**The rare types** were compared with the others of their class in 45 to 63 games each on Wet Fields, Broken Watchtowers and The Dungeons, with the same armor. They win about as often as the ordinary ones (Double blade 25 of 45, the others of the class 21 to 24; Javelins 20 of 45, others 19 to 32; Chain ball 20 of 63, others 22 to 25; Shepherd's crook 21 of 63, others 24 to 35). Twin sickles were the best of the Assassin (38 of 63, others 26 to 34); their cuts were made 8% weaker after that.

**In 0.10.0, with a trick for every raider and new leaders:** the 30 maps took 44 to 89 visits (on average 53; 0.9.0: 50), of which about 11 were lost (0.9.0: 9). All 450 maps were beaten. The most for one map was 26 visits: a slow Swordsman at Wet Fields. That map is hard for slow players who fight up close, but not because of the tricks: in 20 tries each, a slow Swordsman now wins it 10 times (0.9.0: 3) and a slow Assassin 9 times (0.9.0: 8). Raiders have 2% more health and 1% more damage than in 0.9.0. In 0.9.0 the 30 maps took 44 to 62 visits (on average 50; 0.8.2: 52) of about two minutes each for the bot, of which about 9 are lost (0.8.2: 9). The most for one map was 14 visits. All 450 maps were beaten. The bot also builds the camp, harvests, sends companions out and takes the lessons (it always knows the words). Raiders have 2.5% more health and damage and from level 12 on a level asks up to 5% more experience, to make up for that.

**Classes.** Lost maps per story, average of three players. Before, the Heavy Swordsman was the toughest and also hit as fast as the others. Now his blows take 60% longer and most of them stun.

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 |
|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 9 |
| Archer | 10 | 6 | 11 | 10 | 9 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 4 |
| Support | 9 | 6 | 10 | 23 | 11 |
| Assassin | 11 | 10 | 9 | 7 | 11 |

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

Each cell: visits until the map was beaten (with those to older maps) / how many times this map was lost, potions in the last try, seconds, level after the map, and after a plus how often the hero stood up again with ten words.

```
Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 1 1
 1 The Broken Bridge     2/1 6p 116s L 2   |   4/3 6p 104s L 3   |   2/1 1p 100s L 2 
 2 Date Palm Groves      2/0 4p 130s L 5   |   1/0 8p 147s L 5   |   2/0 3p 160s L 4 
 3 Reed Marsh            1/0 3p  95s L 5   |   1/0 7p 104s L 5   |   1/0 2p 115s L 5 
 4 The Old Mill          2/0 6p  71s L 6   |   2/0 2p  75s L 7   |   2/0 3p  86s L 7 
 5 Orchard Maze          3/1 3p 107s L 7   |   1/0 4p 161s L 7   |   1/0 3p 133s L 7 
 6 Melon Camp            4/0 10p 134s L 9 +4  |   4/0 9p 156s L10 +3  |   4/0 8p 178s L10 +3
 7 Shifting Sands        1/0 1p  89s L10   |   1/0 3p 103s L10   |   1/0 5p  95s L10 
 8 Lost Caravan          1/0 1p  94s L11   |   1/0 0p 105s L11   |   1/0 3p  84s L11 
 9 Bandit Hideout        1/0 4p 108s L12   |   1/0 5p 156s L12   |   1/0 7p 132s L12 
10 Sandstorm Pit         1/0 2p  51s L12   |   1/0 2p  68s L12   |   2/1 1p  72s L12 
11 Buried Road           2/0 1p 121s L14   |   2/0 5p 148s L14   |   2/0 0p 146s L14 
12 Citrus Fort           3/0 9p 134s L15 +1  |   3/0 9p 179s L15 +3  |   3/0 9p 163s L16 +1
13 Canyon Mouth          1/0 3p  68s L16   |   1/0 1p  71s L16   |   1/0 0p  75s L16 
14 Quarry Prisoners      1/0 2p  93s L17   |   1/0 0p 107s L17   |   1/0 1p 109s L17 
15 Echo Cliffs           2/1 3p 103s L19   |   1/0 6p 126s L18   |   1/0 4p 141s L18 
16 The Rockfall          1/0 3p  55s L19   |   1/0 4p  78s L19   |   2/1 2p  81s L19 
17 Deep Gorge            1/0 6p 120s L20   |   1/0 5p 140s L20   |   1/0 1p 128s L20 
18 Carrot Stronghold     3/0 10p 118s L22 +5  |   3/0 9p 242s L22 +4  |   3/0 4p 186s L22 +2
19 Wet Fields            1/0 7p 111s L22   |   1/0 5p 133s L22   |   1/0 3p 144s L23 
20 Flooded Village       1/0 6p  92s L23   |   1/0 3p 111s L23   |   1/0 2p 122s L24 
21 Spear Hills           2/1 13p 113s L25   |   1/0 4p 156s L24   |   1/0 5p 136s L25 
22 Eye of the Storm      4/2 5p  67s L27   |   1/0 0p  66s L25   |   1/0 5p  75s L25 
23 Broken Watchtowers    5/3 9p 157s L29   |   1/0 4p 133s L26   |   1/0 9p 199s L26 
24 Pepper Barracks       1/0 13p 169s L30 +5  |   2/0 9p 212s L28 +3  |   2/0 16p 274s L28 +7
25 Moonlit Approach      2/1 7p 100s L31   |   1/0 2p  85s L28   |   1/0 4p 131s L28 
26 The Dungeons          1/0 8p 116s L32   |   1/0 3p 117s L30   |   2/1 2p 140s L30 
27 Captains' Court       2/1 5p 111s L34   |   1/0 3p 115s L31   |   1/0 8p 121s L31 
28 Outer Wall            4/2 6p  72s L35   |   2/1 3p  67s L32   |   1/0 3p  75s L32 
29 Inner Keep            8/5 3p 148s L38   |   1/0 7p 137s L33   |   2/1 8p 183s L33 
30 Overlord's Hall       2/1 11p 178s L39 +4  |   1/0 12p 209s L35 +7  |   1/0 10p 185s L34 +3

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 1 1
 1 The Broken Bridge     2/1 5p 195s L 2   |   2/1 4p 236s L 2   |   3/2 0p 153s L 3 
 2 Date Palm Groves      3/1 2p 174s L 5   |   2/0 0p 183s L 4   |   1/0 5p 242s L 4 
 3 Reed Marsh            1/0 0p 137s L 5   |   1/0 0p 207s L 5   |   1/0 0p 216s L 6 
 4 The Old Mill          2/0 2p  68s L 7   |   2/0 3p  90s L 6   |   1/0 0p  84s L 6 
 5 Orchard Maze          1/0 2p 161s L 7   |   2/0 2p 249s L 8   |   2/0 0p 234s L 8 
 6 Melon Camp            4/0 8p 178s L 9 +8  |   3/0 8p 203s L 9 +3  |   4/0 7p 267s L10 +4
 7 Shifting Sands        1/0 1p 121s L10   |   1/0 1p 134s L10   |   1/0 0p 124s L10 
 8 Lost Caravan          1/0 1p 118s L10   |   1/0 0p 111s L11   |   1/0 0p 122s L11 
 9 Bandit Hideout        1/0 1p 110s L11   |   1/0 0p 135s L12   |   1/0 0p 146s L12 
10 Sandstorm Pit         3/0 1p  67s L12   |   1/0 0p  58s L12   |   1/0 0p  58s L12 
11 Buried Road           2/0 0p 154s L14   |   2/0 0p 179s L14   |   3/0 0p 149s L14 
12 Citrus Fort           3/0 8p 155s L16 +4  |   3/0 7p 166s L15 +1  |   3/0 5p 177s L15 +2
13 Canyon Mouth          1/0 0p 102s L16   |   1/0 1p 119s L16   |   1/0 0p 117s L16 
14 Quarry Prisoners      1/0 0p 143s L17   |   1/0 4p 153s L17   |   1/0 0p 136s L17 
15 Echo Cliffs           1/0 1p 162s L18   |   1/0 3p 201s L18   |   1/0 2p 160s L18 
16 The Rockfall          1/0 0p 108s L19   |   1/0 5p  99s L19   |   1/0 0p  95s L19 
17 Deep Gorge            1/0 0p 152s L20   |   1/0 6p 191s L20   |   1/0 0p 137s L20 
18 Carrot Stronghold     3/0 15p 352s L22 +12  |   3/0 13p 332s L22 +5  |   3/0 7p 286s L22 +5
19 Wet Fields            5/3 3p 135s L24   |   1/0 3p 129s L22   |   1/0 1p 196s L23 
20 Flooded Village       4/2 3p 147s L26   |   1/0 2p 144s L23   |   1/0 2p 199s L24 
21 Spear Hills           7/4 2p 158s L29   |   1/0 3p 149s L24   |   1/0 2p 213s L25 
22 Eye of the Storm      1/0 5p  78s L29   |   1/0 1p  67s L25   |   1/0 0p  91s L25 
23 Broken Watchtowers    2/1 9p 166s L30   |   5/3 2p 146s L28   |   1/0 3p 230s L26 
24 Pepper Barracks       1/0 14p 246s L30 +12  |   1/0 10p 210s L29 +5  |   2/0 11p 306s L28 +4
25 Moonlit Approach     10/6 1p 145s L33   |   2/1 7p 144s L30   |   1/0 9p 161s L29 
26 The Dungeons          1/0 0p 139s L34   |   1/0 1p 141s L31   |   2/1 0p 160s L30 
27 Captains' Court       1/0 1p 166s L34   |   1/0 2p 199s L32   |   1/0 2p 166s L32 
28 Outer Wall            1/0 0p  78s L35   |   1/0 6p 102s L33   |   1/0 0p  72s L32 
29 Inner Keep            1/0 0p 222s L36   |   1/0 0p 226s L34   |   1/0 5p 190s L33 
30 Overlord's Hall       1/0 18p 332s L37 +10  |   1/0 14p 284s L35 +9  |   1/0 13p 292s L35 +6

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     1/0 3p 192s L 2   |   1/0 1p 214s L 2   |   1/0 3p 194s L 2 
 2 Date Palm Groves      3/1 4p 138s L 5   |   2/0 4p 205s L 4   |   2/0 7p 266s L 4 
 3 Reed Marsh            1/0 5p 102s L 6   |   1/0 0p 175s L 5   |   1/0 0p 224s L 5 
 4 The Old Mill          1/0 1p  85s L 6   |   3/1 2p 101s L 7   |   2/0 0p 122s L 6 
 5 Orchard Maze          2/0 0p 198s L 7   |   1/0 2p 237s L 8   |   2/0 1p 250s L 8 
 6 Melon Camp            4/0 8p 151s L 9 +3  |   3/0 22p 533s L 9 +18  |   3/0 13p 421s L 9 +5
 7 Shifting Sands        1/0 3p 125s L10   |   1/0 1p 142s L10   |   1/0 0p 154s L10 
 8 Lost Caravan          1/0 0p 119s L11   |   1/0 1p 132s L11   |   1/0 0p 160s L11 
 9 Bandit Hideout        2/1 3p 152s L12   |   1/0 5p 160s L12   |   1/0 4p 251s L11 
10 Sandstorm Pit         1/0 3p  78s L12   |   1/0 2p 100s L12   |   2/0 0p 107s L12 
11 Buried Road           2/0 1p 183s L14   |   2/0 0p 231s L14   |   2/0 2p 224s L14 
12 Citrus Fort           4/1 12p 242s L16 +6  |   3/0 7p 207s L15 +3  |   3/0 11p 327s L15 +3
13 Canyon Mouth          1/0 3p  97s L17   |   1/0 0p 117s L16   |   1/0 0p 108s L16 
14 Quarry Prisoners      1/0 0p 131s L17   |   1/0 0p 123s L17   |   1/0 1p 158s L17 
15 Echo Cliffs           1/0 0p 151s L18   |   1/0 2p 165s L18   |   1/0 3p 168s L17 
16 The Rockfall          1/0 1p  85s L19   |   1/0 0p  95s L19   |   2/0 0p  95s L18 
17 Deep Gorge            1/0 2p 148s L20   |   1/0 0p 156s L20   |   2/0 0p 181s L20 
18 Carrot Stronghold     4/1 11p 299s L22 +4  |   3/0 9p 234s L22 +2  |   3/0 8p 363s L22 +1
19 Wet Fields            1/0 4p 174s L23   |   1/0 3p 167s L23   |   1/0 2p 186s L23 
20 Flooded Village       1/0 3p 163s L24   |   1/0 4p 147s L24   |   1/0 3p 199s L24 
21 Spear Hills           1/0 6p 178s L25   |   1/0 8p 203s L24   |   1/0 5p 227s L25 
22 Eye of the Storm      1/0 1p  77s L25   |   1/0 3p  98s L25   |   1/0 2p 136s L25 
23 Broken Watchtowers    1/0 5p 188s L27   |   1/0 11p 215s L26   |   2/1 6p 320s L27 
24 Pepper Barracks       1/0 9p 156s L27 +5  |   2/0 9p 193s L28 +4  |   1/0 15p 260s L28 +9
25 Moonlit Approach      1/0 6p 159s L27   |   1/0 6p 120s L28   |   2/1 6p 157s L29 
26 The Dungeons          1/0 7p 181s L29   |   1/0 8p 138s L29   |   2/1 7p 174s L31 
27 Captains' Court       1/0 6p 187s L30   |   1/0 6p 135s L30   |   1/0 5p 209s L32 
28 Outer Wall            1/0 4p 107s L31   |   1/0 1p  80s L31   |   1/0 7p 110s L33 
29 Inner Keep            1/0 5p 239s L32   |   1/0 6p 201s L33   |   4/2 11p 245s L35 
30 Overlord's Hall       2/0 19p 503s L34 +9  |   1/0 14p 303s L34 +5  |   2/1 16p 446s L36 +8

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     2/1 4p 127s L 3   |   5/4 3p 108s L 3   |   2/1 8p 195s L 2 
 2 Date Palm Groves      2/1 0p 152s L 5   |   2/1 4p 144s L 5   |   3/1 1p 191s L 5 
 3 Reed Marsh            1/0 0p 145s L 6   |   1/0 1p 137s L 5   |   1/0 4p 156s L 6 
 4 The Old Mill          1/0 1p 123s L 6   |   2/0 1p 114s L 7   |   1/0 3p 122s L 6 
 5 Orchard Maze          2/0 7p 205s L 8   |   1/0 3p 209s L 8   |   2/0 3p 224s L 8 
 6 Melon Camp            3/0 13p 351s L 9 +7  |   3/0 11p 432s L10 +1  |   3/0 13p 337s L 9 +5
 7 Shifting Sands        1/0 1p 156s L10   |   1/0 1p 147s L10   |   1/0 2p 150s L10 
 8 Lost Caravan          1/0 2p 141s L11   |   1/0 0p 111s L11   |   1/0 0p 122s L11 
 9 Bandit Hideout        1/0 0p 239s L11   |   1/0 1p 150s L11   |   1/0 0p 153s L12 
10 Sandstorm Pit         2/0 0p 119s L13   |   2/0 1p  73s L12   |   1/0 1p 113s L12 
11 Buried Road           1/0 2p 287s L13   |   2/0 0p 183s L14   |   2/0 2p 242s L14 
12 Citrus Fort           4/0 7p 408s L16 +2  |   3/0 5p 266s L15   |   4/0 4p 227s L15 
13 Canyon Mouth          1/0 2p 170s L16   |   1/0 0p  90s L16   |   1/0 0p 138s L16 
14 Quarry Prisoners      1/0 1p 213s L17   |   1/0 2p 119s L16   |   1/0 0p 196s L17 
15 Echo Cliffs           1/0 8p 149s L18   |   2/1 1p 142s L18   |   1/0 1p 218s L18 
16 The Rockfall          1/0 1p  85s L19   |   1/0 0p 100s L19   |   1/0 0p 117s L19 
17 Deep Gorge            2/1 4p 149s L20   |   1/0 0p 156s L20   |   1/0 2p 185s L19 
18 Carrot Stronghold     2/0 10p 225s L21 +4  |   2/0 13p 353s L21 +4  |   3/0 11p 355s L22 +1
19 Wet Fields            2/1 12p 158s L23   |   4/2 4p 160s L24   |   1/0 5p 196s L23 
20 Flooded Village       7/4 5p  98s L25   |   1/0 2p 159s L25   |   1/0 5p 149s L24 
21 Spear Hills           5/3 6p 168s L28   |   1/0 4p 163s L26   |   1/0 5p 180s L25 
22 Eye of the Storm      1/0 4p  97s L28   |   1/0 1p  88s L26   |   1/0 1p  83s L25 
23 Broken Watchtowers    1/0 6p 192s L29   |   1/0 7p 197s L28   |   1/0 4p 195s L26 
24 Pepper Barracks       1/0 10p 246s L30 +4  |   2/1 14p 252s L28 +8  |   2/0 14p 311s L28 +6
25 Moonlit Approach      1/0 1p 118s L31   |   4/2 7p 131s L30   |   1/0 2p 148s L29 
26 The Dungeons          1/0 3p 148s L32   |   1/0 2p 138s L31   |   1/0 2p 165s L30 
27 Captains' Court       1/0 5p 155s L32   |   1/0 2p 155s L32   |   1/0 1p 182s L31 
28 Outer Wall            1/0 0p 106s L33   |   1/0 3p 105s L33   |   4/2 3p  88s L33 
29 Inner Keep            1/0 6p 223s L35   |   1/0 4p 221s L34   |   7/4 1p 201s L37 
30 Overlord's Hall       4/2 14p 346s L36 +6  |   4/2 14p 355s L37 +4  |   1/0 11p 284s L37 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 1 1
 1 The Broken Bridge     2/1 2p  82s L 2   |   2/1 7p 143s L 2   |   2/1 11p 145s L 2 
 2 Date Palm Groves      3/1 4p 115s L 5   |   3/1 10p 140s L 5   |   2/0 5p 170s L 4 
 3 Reed Marsh            1/0 5p  98s L 5   |   1/0 6p  99s L 6   |   1/0 0p 118s L 6 
 4 The Old Mill          2/0 1p  76s L 7   |   4/2 2p  79s L 8   |   1/0 1p  82s L 6 
 5 Orchard Maze          1/0 4p 159s L 7   |   1/0 4p 121s L 8   |   2/0 0p 165s L 8 
 6 Melon Camp            4/0 12p 235s L 9 +7  |   2/0 7p 180s L 9 +8  |   4/0 7p 139s L 9 +3
 7 Shifting Sands        1/0 0p 103s L10   |   1/0 2p 108s L10   |   1/0 1p  93s L10 
 8 Lost Caravan          1/0 2p 100s L11   |   1/0 0p 106s L11   |   1/0 1p 100s L11 
 9 Bandit Hideout        1/0 5p 157s L11   |   1/0 0p  92s L12   |   1/0 1p 147s L12 
10 Sandstorm Pit         2/0 1p  73s L12   |   1/0 0p  52s L12   |   1/0 0p  90s L12 
11 Buried Road           2/0 0p 142s L13   |   2/0 0p 149s L14   |   2/0 0p 178s L14 
12 Citrus Fort           3/0 6p 175s L15 +1  |   3/0 6p 155s L15 +1  |   3/0 5p 130s L15 +1
13 Canyon Mouth          1/0 1p  84s L16   |   1/0 1p  70s L16   |   1/0 2p  78s L16 
14 Quarry Prisoners      1/0 1p 119s L17   |   1/0 2p 104s L17   |   1/0 0p 107s L17 
15 Echo Cliffs           1/0 10p 159s L18   |   1/0 2p 135s L18   |   1/0 2p 124s L18 
16 The Rockfall          2/1 7p  89s L19   |   1/0 5p  72s L19   |   1/0 0p  70s L18 
17 Deep Gorge            2/1 4p 144s L21   |   1/0 1p 122s L19   |   2/0 1p 152s L20 
18 Carrot Stronghold     1/0 7p 129s L21 +2  |   3/0 9p 259s L22 +4  |   3/0 8p 274s L22 +2
19 Wet Fields            5/3 6p 109s L24   |   1/0 4p 126s L23   |   1/0 2p 142s L23 
20 Flooded Village      10/6 2p  95s L28   |   2/1 3p 119s L24   |   1/0 0p 129s L24 
21 Spear Hills           2/1 2p 149s L29   |   1/0 1p 120s L25   |   1/0 5p 157s L25 
22 Eye of the Storm      4/2 2p  77s L29   |   1/0 1p  71s L26   |   4/2 1p  85s L27 
23 Broken Watchtowers    4/2 3p 149s L31   |   4/2 3p 147s L28   |   2/1 2p 160s L28 
24 Pepper Barracks       1/0 6p  79s L31   |   2/1 13p 177s L29 +7  |   1/0 17p 358s L29 +8
25 Moonlit Approach      1/0 2p 121s L32   |   1/0 1p 100s L30   |   1/0 8p 136s L30 
26 The Dungeons          1/0 7p 145s L32   |   1/0 1p  92s L31   |   1/0 4p 117s L31 
27 Captains' Court       1/0 0p 110s L33   |   1/0 0p 131s L32   |   1/0 0p 139s L32 
28 Outer Wall            1/0 0p  60s L34   |   1/0 1p  80s L33   |   2/1 0p  70s L33 
29 Inner Keep            1/0 0p 121s L35   |   2/1 0p 169s L34   |   1/0 0p 145s L34 
30 Overlord's Hall       1/0 5p 123s L35 +3  |   1/0 11p 284s L35 +4  |   1/0 8p 209s L35 +2
```
