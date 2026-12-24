# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, uses gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.20.0), with 20 more types of weapon:** the 30 maps take 56 to 107 visits (on average 70; 0.15.0: 63), of which about 14 are lost (0.15.0: 12). All 450 maps were beaten. The most for one map was 14 visits: a slow Support at Broken Watchtowers. New maps of Sea of Dunes and Red Canyon still nearly always need an older visit first; 7% were beaten at once.

Because one story differs so much from the next, 15 more stories of the Swordsman and 10 of the Support were played with 0.15.0 and with 0.20.0, each pair with the same start. The Swordsman loses 18 maps a story (before: 17), the Support 21 (before: 20). So the new types change what heroes fight with, not how far they get. The bot wears whatever has the highest power and does not wait for the first cut of the Sheathed sword or stand still for the Great bow, so a player can do more with these.

**Finding a type.** On a map with two rare types, 7% of all weapons and armor found by a hero are the rare type of the own class; on the map of a leader 5%. The bot found 29 items on a visit to Lost Caravan, so that is one or two each time, and one for certain on the first visit to its home. Before, only one map in each of the last three regions had a rare type for a class.

**The new types** were compared with the others of their class, 36 games each on six maps, with the same armor. Won of 36:

| Class | Older types | New types |
|---|---|---|
| Archer | Bow 31, Crossbow 34, Short bow 32, Javelins 28 | Repeating crossbow 33, Great bow 32, Cord bow 33, Fan crossbow 35 |
| Heavy Swordsman | Greatsword 29, Hammer 23, Battle axe 28, Chain ball 22 | Quarry pick 28, Stone fists 29, Battering ram 30, Millstones 22 |
| Swordsman | Curved sword 12, Long sword 18, Twin swords 16, Double blade 19 | Ribbon sword 12, Thrusting sword 15, Sword and buckler 18, Sheathed sword 13 |
| Support | Spear 20, Mace and shield 24, Sling staff 24, Shepherd's crook 23 | Caravan standard 24, Water pole 23, Spear and net 19, Tower shield 24 |
| Assassin | Bow and daggers 23, Throwing knives 22, Ring blade 23, Twin sickles 25 | Rope dart 30, Hand blades 21, Pepper jars 28, Long knife 27 |

After these games the Great bow and the Long knife were made a little weaker, and the Ribbon, Thrusting and Sheathed swords 10% to 15% stronger. The games of the first three classes were played by a quicker bot (it reacts to 70% of the hits, for the last two 45%), so compare only inside a class.

**In 0.15.0, with a harder Sea of Dunes and Red Canyon:** the 30 maps took 55 to 81 visits (on average 63; 0.13.0: 51), of which about 12 are lost (0.13.0: 9). All 450 maps were beaten. The most for one map was 13 visits: a quick Assassin at Canyon Mouth. Heroes reach Storm Plains at level 21, as before, so the last two regions did not change.

30 more stories were played with the numbers of 0.13.0 and with those of 0.15.0, each pair with the same seeds. For one region, on average:

| Region | Visits to older maps, 0.13.0 | 0.15.0 | Lost, 0.13.0 | 0.15.0 | New maps beaten without an older visit or a loss, 0.13.0 | 0.15.0 |
|---|---|---|---|---|---|---|
| Green Oasis | 3.3 | 3.3 | 2.9 | 2.9 | 42% | 42% |
| Sea of Dunes | 2.6 | 7.8 | 0.6 | 2.0 | 63% | 11% |
| Red Canyon | 1.7 | 9.2 | 0.5 | 2.8 | 72% | 8% |
| Storm Plains | 1.2 | 1.4 | 3.0 | 2.3 | 69% | 69% |
| Night Citadel | 1.1 | 1.9 | 3.2 | 5.1 | 76% | 63% |

The numbers of the other three regions were not changed. The losses in the last two differ by chance: over 90 stories each, half of the heroes lose 4 maps or fewer there, before and now.

**Known:** in Storm Plains and Night Citadel heroes nearly always have the level a map asks for already, so mostly only losing sends them back to older maps. In 7 of 360 new maps of the two harder regions the bot used all five tries of a day, mostly a slow Assassin in Red Canyon. Other maps stay open then, so it can grow in the meantime.

**In 0.13.0, with hard leaders that cannot be stunned, and ten words to stand up again:** the 30 maps took 41 to 67 visits (on average 51), of which about 9 are lost. All 450 maps were beaten. The bot always answers its ten words, so it never loses a fight with an awake leader; the number after a plus counts how often it had to stand up again. Alone and with the equipment it finds, that is mostly 1 to 8 times for each leader, and at most 18.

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

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 | 0.15.0 | 0.20.0 |
|---|---|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 9 | 19 | 25 |
| Archer | 10 | 6 | 11 | 10 | 9 | 10 | 12 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 4 | 6 | 6 |
| Support | 9 | 6 | 10 | 23 | 11 | 8 | 12 |
| Assassin | 11 | 10 | 9 | 7 | 11 | 15 | 16 |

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

**Aim:** a first map to learn on; one or two visits to older maps before almost every new map of Sea of Dunes and Red Canyon, elsewhere now and then and more before a leader; potions needed from the second map; a lost try in every region and more in the last two, but no map that stays closed. The hero ends the story near level 35.

**Known:** gold is short in the first two regions. Later the camp gives it a purpose: all four places together cost about 200,000 gold, more than one journey brings, so there is a choice to make.

The bot does not explore or enjoy anything: it takes the short way, so a person needs two to four times as long per map. It says whether the numbers are fair, not whether the game is fun. Hard and Master are not measured yet. Parties are only covered by rule tests, not by this table.

Each cell: visits until the map was beaten (with those to older maps) / how many times this map was lost, potions in the last try, seconds, level after the map, and after a plus how often the hero stood up again with ten words.

```
Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 6 2 1
 1 The Broken Bridge     2/1 7p 129s L 2   |   3/2 0p 103s L 3   |   2/1 2p 105s L 2 
 2 Date Palm Groves      2/0 6p 156s L 4   |   2/1 0p 112s L 5   |   2/0 5p 142s L 4 
 3 Reed Marsh            1/0 6p 111s L 5   |   1/0 0p  80s L 6   |   1/0 0p 109s L 5 
 4 The Old Mill          3/1 3p  66s L 7   |   1/0 2p  78s L 7   |   2/0 6p  80s L 6 
 5 Orchard Maze          1/0 2p 124s L 8   |   1/0 1p 126s L 7   |   2/0 9p 163s L 7 
 6 Melon Camp            3/0 15p 229s L 9 +9  |   4/0 10p 167s L 9 +8  |   4/0 7p 170s L 9 +4
 7 Shifting Sands        3/1 0p 110s L10   |   2/0 5p  89s L10   |   3/1 2p  90s L10 
 8 Lost Caravan          3/1 0p 139s L12   |   3/0 0p 115s L11   |   3/0 3p 103s L11 
 9 Bandit Hideout        1/0 4p 149s L12   |   2/0 0p 108s L12   |   2/0 4p 110s L12 
10 Sandstorm Pit        10/5 0p  57s L15   |   3/0 1p  61s L13   |   2/0 2p  69s L13 
11 Buried Road           1/0 2p 134s L15   |   3/0 1p 166s L14   |   3/0 3p 137s L14 
12 Citrus Fort           1/0 7p 124s L16 +1  |   2/0 7p 183s L15 +1  |   2/0 6p 146s L15 +1
13 Canyon Mouth          1/0 1p  88s L16   |   4/0 0p  89s L16   |   3/0 2p  82s L16 
14 Quarry Prisoners      5/1 3p  86s L17   |   3/0 0p 126s L17   |   3/0 3p 147s L17 
15 Echo Cliffs           2/0 5p 125s L18   |   4/0 0p 125s L18   |   2/0 1p 123s L18 
16 The Rockfall          6/3 4p  81s L20   |   3/1 3p  83s L19   |   3/0 1p  88s L19 
17 Deep Gorge           10/6 6p 148s L23   |   3/0 4p 169s L20   |   3/0 7p 155s L20 
18 Carrot Stronghold     5/3 13p 156s L24 +7  |   3/1 7p 168s L21 +1  |   3/0 8p 221s L21 +2
19 Wet Fields            8/5 9p 126s L26   |   1/0 7p 119s L22   |   1/0 8p 167s L22 
20 Flooded Village       5/3 9p 122s L28   |   1/0 3p 105s L23   |   1/0 4p 125s L23 
21 Spear Hills           4/2 2p 124s L30   |   1/0 5p 137s L24   |   1/0 7p 152s L24 
22 Eye of the Storm      1/0 2p  74s L30   |   1/0 4p  72s L25   |   2/1 3p  95s L25 
23 Broken Watchtowers    2/1 3p 155s L31   |  10/6 7p 137s L30   |   2/1 3p 151s L27 
24 Pepper Barracks       1/0 6p  65s L31 +2  |   1/0 11p 168s L30 +6  |   1/0 7p  93s L27 +3
25 Moonlit Approach      1/0 3p 117s L32   |   1/0 5p 102s L31   |   1/0 4p  98s L28 
26 The Dungeons         13/8 3p 139s L35   |   5/3 5p 122s L33   |   1/0 7p 153s L29 
27 Captains' Court       1/0 7p 135s L36   |   1/0 7p 122s L34   |   1/0 6p 126s L30 
28 Outer Wall            1/0 3p  76s L36   |   7/4 5p  70s L36   |   1/0 3p  88s L31 
29 Inner Keep            8/5 1p 136s L38   |   5/3 5p 146s L38   |   2/1 10p 182s L33 
30 Overlord's Hall       2/1 11p 178s L39 +5  |   2/1 14p 232s L38 +7  |   4/2 8p 274s L36 

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 3 1 1
 1 The Broken Bridge     2/1 1p 196s L 3   |   2/1 4p 236s L 2   |   2/1 6p 250s L 2 
 2 Date Palm Groves      1/0 6p 245s L 4   |   2/0 4p 206s L 4   |   2/0 1p 160s L 4 
 3 Reed Marsh            1/0 1p 236s L 5   |   1/0 0p 205s L 5   |   1/0 4p 173s L 5 
 4 The Old Mill          2/0 2p  79s L 7   |   2/0 3p  73s L 6   |   2/0 3p  80s L 6 
 5 Orchard Maze          1/0 1p 164s L 7   |   2/0 0p 200s L 8   |   2/0 1p 192s L 8 
 6 Melon Camp            4/0 7p 237s L 9 +8  |   3/0 7p 171s L 9 +8  |   3/0 3p 185s L 9 
 7 Shifting Sands        2/0 3p 106s L10   |   3/0 0p 124s L10   |   2/0 0p 109s L10 
 8 Lost Caravan          3/0 2p 186s L11   |   2/0 0p 159s L11   |   3/0 1p 150s L11 
 9 Bandit Hideout        3/1 1p 136s L13   |   2/0 0p 175s L12   |   2/0 0p 146s L12 
10 Sandstorm Pit        14/9 4p  88s L16   |   2/0 4p  78s L13   |   3/0 0p  76s L13 
11 Buried Road           1/0 3p 205s L16   |   3/0 5p 204s L14   |   2/0 0p 174s L14 
12 Citrus Fort           1/0 7p 215s L17 +4  |   3/0 11p 213s L15 +4  |   2/0 6p 214s L15 +1
13 Canyon Mouth          2/1 4p 128s L17   |   2/0 3p 163s L16   |   4/0 0p 129s L16 
14 Quarry Prisoners      2/1 3p 199s L18   |   3/0 7p 221s L17   |   3/0 1p 191s L17 
15 Echo Cliffs           1/0 1p 227s L18   |   4/1 2p 191s L19   |   3/0 0p 209s L18 
16 The Rockfall          5/2 1p 125s L20   |   1/0 3p  83s L19   |   2/0 2p 129s L19 
17 Deep Gorge            1/0 7p 234s L20   |   2/0 7p 202s L20   |   3/0 1p 230s L20 
18 Carrot Stronghold     3/0 15p 322s L21 +8  |   2/0 12p 240s L21 +8  |   2/0 8p 256s L21 +1
19 Wet Fields            4/2 6p 145s L23   |   1/0 2p 177s L22   |   1/0 1p 164s L22 
20 Flooded Village       4/2 6p 138s L26   |   1/0 0p 175s L23   |   1/0 0p 156s L23 
21 Spear Hills           4/2 3p 177s L28   |   1/0 8p 200s L24   |   1/0 4p 219s L24 
22 Eye of the Storm     10/6 1p  79s L30   |   1/0 2p  74s L25   |   1/0 0p  72s L25 
23 Broken Watchtowers    1/0 3p 194s L31   |   2/1 5p 180s L27   |   1/0 0p 151s L26 
24 Pepper Barracks       1/0 6p  99s L31 +7  |   1/0 8p  87s L27 +4  |   3/0 8p 176s L28 +5
25 Moonlit Approach      1/0 0p 132s L32   |   1/0 6p 133s L28   |   4/2 1p 119s L31 
26 The Dungeons          1/0 0p 140s L32   |   1/0 3p 196s L29   |   1/0 1p 142s L32 
27 Captains' Court       1/0 0p 155s L33   |   1/0 6p 186s L30   |   1/0 2p 148s L33 
28 Outer Wall            1/0 4p  79s L34   |   1/0 1p  95s L31   |   2/1 0p  82s L34 
29 Inner Keep            1/0 3p 202s L35   |   1/0 8p 238s L32   |   2/1 4p 209s L35 
30 Overlord's Hall       1/0 13p 233s L36 +10  |   3/1 12p 230s L34 +7  |   1/0 15p 329s L36 +10

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     1/0 3p 219s L 2   |   1/0 3p 200s L 2   |   1/0 4p 191s L 2 
 2 Date Palm Groves      5/2 2p 132s L 6   |   2/0 5p 217s L 4   |   3/1 2p 158s L 5 
 3 Reed Marsh            1/0 1p 144s L 7   |   1/0 1p 115s L 5   |   1/0 1p 138s L 6 
 4 The Old Mill          2/1 0p  76s L 8   |   2/0 2p  73s L 6   |   1/0 2p 120s L 7 
 5 Orchard Maze          1/0 0p 160s L 8   |   2/0 2p 162s L 8   |   1/0 1p 208s L 8 
 6 Melon Camp            2/0 14p 228s L 9 +7  |   3/0 11p 222s L 9 +6  |   4/0 17p 426s L 9 +6
 7 Shifting Sands        3/1 0p 110s L11   |   3/0 0p 121s L10   |   2/0 2p 120s L10 
 8 Lost Caravan          1/0 0p 102s L11   |   2/0 3p 167s L11   |   2/0 3p 163s L11 
 9 Bandit Hideout        2/0 1p 158s L12   |   2/0 2p 157s L12   |   3/0 3p 125s L12 
10 Sandstorm Pit         3/0 2p  85s L13   |   2/0 2p  96s L13   |   4/0 0p  79s L13 
11 Buried Road           3/1 2p 192s L14   |   3/0 1p 208s L14   |   3/0 3p 162s L14 
12 Citrus Fort           2/0 7p 183s L15 +3  |   3/0 9p 257s L15 +3  |   2/0 7p 205s L15 +3
13 Canyon Mouth          3/0 1p 138s L16   |   4/0 4p 137s L16   |   3/0 4p 104s L16 
14 Quarry Prisoners      4/1 3p 145s L17   |   3/0 1p 185s L17   |   4/0 2p 150s L17 
15 Echo Cliffs           2/0 3p 173s L18   |   2/0 3p 219s L18   |   2/0 1p 166s L18 
16 The Rockfall          2/0 7p  99s L19   |   2/0 7p 140s L19   |   4/1 0p  79s L19 
17 Deep Gorge            6/2 1p 177s L21   |   3/0 4p 288s L20   |   2/0 3p 178s L20 
18 Carrot Stronghold     1/0 9p 266s L22 +5  |   6/2 7p 248s L22 +1  |   2/0 9p 236s L21 +3
19 Wet Fields            1/0 3p 144s L23   |   1/0 3p 157s L23   |   1/0 6p 181s L22 
20 Flooded Village       1/0 2p 153s L23   |   1/0 0p 172s L24   |   1/0 4p 153s L23 
21 Spear Hills           1/0 5p 198s L24   |   1/0 0p 177s L25   |   4/2 9p 168s L26 
22 Eye of the Storm      1/0 1p  75s L25   |   1/0 0p 102s L25   |   1/0 2p 101s L26 
23 Broken Watchtowers    1/0 4p 154s L26   |   1/0 1p 200s L26   |   1/0 6p 199s L28 
24 Pepper Barracks       3/1 15p 239s L28 +7  |   2/0 10p 431s L28 +3  |   1/0 10p 195s L28 +1
25 Moonlit Approach      2/1 6p 146s L29   |   1/0 1p 171s L29   |   1/0 3p 121s L29 
26 The Dungeons          1/0 7p 159s L30   |   1/0 4p 236s L30   |   1/0 5p 149s L30 
27 Captains' Court       2/1 4p 175s L32   |   1/0 1p 189s L31   |   1/0 5p 142s L31 
28 Outer Wall            1/0 5p  77s L33   |   1/0 4p 145s L32   |   1/0 1p  92s L32 
29 Inner Keep            1/0 5p 191s L34   |   2/1 3p 276s L34   |   2/1 1p 196s L34 
30 Overlord's Hall       1/0 12p 256s L35 +5  |   1/0 10p 417s L35 +3  |   1/0 9p 367s L35 +3

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 1 1
 1 The Broken Bridge     3/2 0p 115s L 3   |   5/4 1p 120s L 3   |   2/1 3p 198s L 2 
 2 Date Palm Groves      2/1 5p 177s L 5   |   2/1 7p 204s L 5   |   2/0 0p 164s L 4 
 3 Reed Marsh            1/0 1p 141s L 6   |   1/0 1p 129s L 5   |   1/0 0p 147s L 5 
 4 The Old Mill          1/0 6p 126s L 6   |   2/0 1p 119s L 7   |   2/0 0p  98s L 6 
 5 Orchard Maze          2/0 6p 169s L 7   |   1/0 1p 201s L 8   |   2/0 3p 251s L 8 
 6 Melon Camp            4/0 13p 303s L 9 +6  |   3/0 14p 311s L 9 +6  |   3/0 1p 226s L 9 
 7 Shifting Sands        2/0 1p 116s L10   |   2/0 1p 131s L10   |   2/0 0p 122s L10 
 8 Lost Caravan          2/0 7p 154s L11   |   2/0 5p 186s L11   |   2/0 1p 164s L11 
 9 Bandit Hideout        3/0 1p 112s L12   |   2/0 3p 236s L12   |   2/0 1p 154s L12 
10 Sandstorm Pit         3/0 1p  66s L13   |   4/0 0p 103s L13   |   3/0 1p 102s L13 
11 Buried Road           3/0 2p 148s L14   |   2/0 5p 254s L14   |   3/0 2p 208s L14 
12 Citrus Fort           2/0 6p 219s L15 +1  |   2/0 10p 311s L15 +3  |   2/0 8p 281s L15 +1
13 Canyon Mouth          3/0 6p 101s L16   |   4/0 2p  88s L16   |   3/0 2p 158s L16 
14 Quarry Prisoners      3/0 7p 142s L17   |   4/0 4p 105s L17   |   2/0 2p 172s L17 
15 Echo Cliffs           2/0 6p 143s L18   |   3/0 5p 131s L18   |   2/0 0p 241s L18 
16 The Rockfall          3/1 3p  95s L19   |   2/0 4p  79s L19   |   3/0 2p 121s L19 
17 Deep Gorge            5/1 1p 157s L20   |   4/1 5p 149s L21   |   4/0 2p 246s L20 
18 Carrot Stronghold     2/0 10p 197s L21 +2  |   1/0 10p 216s L21 +2  |   2/0 6p 367s L21 +1
19 Wet Fields            1/0 6p 116s L22   |   1/0 8p 136s L22   |   1/0 1p 225s L22 
20 Flooded Village       1/0 1p 110s L23   |   1/0 2p 135s L23   |   1/0 0p 212s L23 
21 Spear Hills           4/2 8p 145s L25   |   1/0 4p 157s L24   |   1/0 5p 262s L24 
22 Eye of the Storm      1/0 1p  66s L26   |   1/0 3p  78s L24   |   1/0 2p  80s L25 
23 Broken Watchtowers   14/9 5p 196s L30   |   2/0 8p 164s L26   |   1/0 9p 199s L26 
24 Pepper Barracks       2/1 11p 261s L31 +5  |   2/0 7p 300s L28 +2  |   6/2 12p 264s L30 +4
25 Moonlit Approach      1/0 0p 130s L32   |   1/0 3p 138s L28   |   1/0 3p 125s L31 
26 The Dungeons          1/0 2p 133s L33   |   1/0 4p 157s L29   |   1/0 4p 150s L32 
27 Captains' Court       4/2 5p 156s L35   |   1/0 4p 135s L31   |   1/0 6p 191s L33 
28 Outer Wall            1/0 2p  97s L35   |   1/0 4p  79s L32   |   1/0 3p 118s L33 
29 Inner Keep            1/0 5p 211s L36   |   4/2 3p 164s L35   |   7/4 4p 173s L36 
30 Overlord's Hall       2/1 10p 254s L37 +2  |   1/0 1p 171s L36   |   1/0 10p 252s L37 +2

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 3 1
 1 The Broken Bridge     3/2 9p 119s L 3   |   2/1 4p 120s L 2   |   3/2 2p 114s L 3 
 2 Date Palm Groves      7/4 2p 124s L 6   |   2/0 3p 145s L 4   |   4/2 1p 138s L 5 
 3 Reed Marsh            1/0 5p 125s L 7   |   1/0 4p 132s L 6   |   1/0 3p 108s L 6 
 4 The Old Mill          1/0 4p  73s L 7   |   1/0 2p  88s L 6   |   1/0 0p  86s L 6 
 5 Orchard Maze          1/0 3p 145s L 8   |   3/0 4p 136s L 8   |   2/0 2p 207s L 8 
 6 Melon Camp            2/0 13p 221s L 9 +10  |   3/0 8p 208s L 9 +3  |   3/0 8p 358s L 9 +2
 7 Shifting Sands        3/0 6p  95s L10   |   2/0 2p  76s L10   |   2/0 1p  89s L10 
 8 Lost Caravan          3/1 2p 115s L11   |   3/0 1p 115s L11   |   2/0 0p 105s L11 
 9 Bandit Hideout        2/0 3p 123s L12   |   2/0 1p 104s L12   |   2/0 0p 109s L12 
10 Sandstorm Pit         2/0 0p  76s L13   |   3/1 4p  75s L13   |   3/1 2p  68s L13 
11 Buried Road           3/0 3p 180s L14   |   3/0 2p 159s L14   |   3/0 2p 135s L14 
12 Citrus Fort           3/0 9p 229s L15 +4  |   2/0 10p 265s L15 +7  |   2/0 9p 165s L15 
13 Canyon Mouth          3/0 2p 108s L16   |   5/1 3p  78s L16   |   2/0 2p 104s L16 
14 Quarry Prisoners      3/0 3p 144s L17   |   3/0 3p 119s L17   |   3/0 1p 111s L17 
15 Echo Cliffs           3/0 3p 159s L18   |   2/0 0p 127s L18   |   3/0 4p 135s L18 
16 The Rockfall          2/0 1p  91s L19   |   3/0 3p  68s L19   |   3/1 4p  92s L20 
17 Deep Gorge            3/1 9p 202s L20   |   6/2 1p 100s L21   |   1/0 1p 147s L20 
18 Carrot Stronghold     2/0 9p 176s L21 +2  |   2/1 6p 131s L22   |   2/0 4p 164s L21 
19 Wet Fields            1/0 3p 107s L22   |   1/0 5p  95s L23   |   1/0 1p 131s L22 
20 Flooded Village       1/0 1p 106s L23   |   2/1 5p  91s L24   |   1/0 0p 114s L23 
21 Spear Hills           1/0 8p 147s L24   |   1/0 7p  99s L25   |   1/0 1p 153s L24 
22 Eye of the Storm      1/0 1p  68s L25   |   8/5 4p  56s L28   |   2/1 0p  76s L25 
23 Broken Watchtowers    1/0 8p 132s L26   |  11/7 2p 108s L30   |   1/0 0p 178s L26 
24 Pepper Barracks       2/0 16p 206s L28 +5  |   1/0 5p 117s L31 +2  |   2/0 6p 270s L28 
25 Moonlit Approach      2/1 6p 121s L29   |   5/3 2p  97s L32   |   2/1 4p 132s L29 
26 The Dungeons          7/4 7p 155s L32   |   2/1 5p 106s L33   |   1/0 2p 167s L30 
27 Captains' Court       1/0 4p 113s L33   |   4/2 1p 121s L35   |   1/0 2p 183s L31 
28 Outer Wall            1/0 2p  75s L34   |   1/0 0p  69s L35   |   2/1 3p 106s L32 
29 Inner Keep            1/0 2p 135s L35   |   1/0 1p 127s L36   |   2/1 0p 161s L34 
30 Overlord's Hall       1/0 9p 157s L36 +3  |   1/0 7p 204s L37   |   1/0 1p 213s L35 +1
```
