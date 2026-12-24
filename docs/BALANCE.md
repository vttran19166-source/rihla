# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, carries and uses its best gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.23.0), with 20 more types of weapon:** the 30 maps take 57 to 111 visits (on average 69; 0.19.0: 70), of which about 16 are lost (0.19.0: 14). All 450 maps were beaten. The most for one map was 19 visits: a slow Swordsman at Captains' Court. New maps of Sea of Dunes and Red Canyon still nearly always need an older visit first; 15% were beaten at once.

Because one story differs so much from the next, 15 more stories of the Swordsman and 10 of the Support were played with the weapons of 0.15.0 and with the new ones, each pair with the same start and before the seven new gadgets came. The Swordsman loses 18 maps a story (before: 17), the Support 21 (before: 20). So the new types change what heroes fight with, not how far they get. The bot wears whatever has the highest power and does not wait for the first cut of the Sheathed sword or stand still for the Great bow, so a player can do more with these.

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

**In 0.19.0, with sixteen gadgets:** the 30 maps took 55 to 103 visits (on average 70; 0.15.0: 63), of which about 14 are lost (0.15.0: 12). All 450 maps were beaten. The most for one map was 28 visits: a normal Archer at The Dungeons. Two of the fifteen stories (a slow Assassin and a slow Archer) lost 45 and 32 maps and pull the average up. Such stories happen with the old nine gadgets too: of the 50 below, the worst three lost 57, 50 and 49 maps, with sixteen 50, 48 and 46.

50 stories were played with the old nine gadgets and 50 with all sixteen, each pair with the same seeds: 30 with a slow player, 10 with a normal and 10 with a quick one. For one story, on average:

| | Nine gadgets | Sixteen |
|---|---|---|
| Visits | 71.3 | 72.6 |
| Lost | 16.9 | 17.9 |
| Lost, half of the stories have fewer than | 13 | 15 |
| Gadgets found | 8.0 | 11.3 |
| Different ones | 5.3 | 9.1 |

The difference in lost maps (1.0) is smaller than what chance alone makes (2.5 either way), so the story is neither easier nor clearly harder. All 3,000 maps were beaten.

This needs a player who carries the gadgets with the highest level. The bot used to keep the first three it found for the whole story, and then lost 19 maps with sixteen gadgets against 14 with nine: with more kinds, each one grows more slowly. It now swaps like a person would. That is also why the numbers of this section should not be compared closely with those of older versions.

**One gadget at a time:** a slow player at gadget level 2 on three maps around level 21 to 25, 96 games for each gadget with the Swordsman, Archer, Heavy Swordsman and Support. Without a gadget 56 or 57 were won, with one of the old nine 60 (Whetstone) to 71 (Net). The new ones: Iron plates 68, Soup kettle 65, Pepper oil 64, Fireworks 63, Red flag 61, Coffee pot 60, Small catapult 58 (64 in an earlier round). A difference of about ten games can be chance. The bot does not stay near the kettle and does not make use of the flag's place, so a person gets more out of these two.

**Special arrows (0.22.0).** 32 whole stories of an Archer were played without the arrows and 32 with them, by players from slow to quick. The bot makes them after every map and loads them for groups of three or more and for raiders with a name.

| Archer, on average for a story | Without | With |
|---|---|---|
| Visits for the 30 maps | 69 | 67 |
| Lost maps (middle value) | 16.0 (12.5) | 14.3 (12.5) |
| New maps beaten without an older visit or a loss, Sea of Dunes | 9% | 15% |
| The same, Red Canyon | 11% | 12% |
| Seconds for a map, first three regions | 174 | 168 |

So they help in a fight with a group, but the road asks for as much work on older maps as before. The differences in visits and losses are within what chance does. Raiders and other classes did not change.

**In 0.15.0, with a harder Sea of Dunes and Red Canyon:** the 30 maps take 55 to 81 visits (on average 63; 0.13.0: 51), of which about 12 are lost (0.13.0: 9). All 450 maps were beaten. The most for one map was 13 visits: a quick Assassin at Canyon Mouth. Heroes reach Storm Plains at level 21, as before, so the last two regions did not change.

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

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 | 0.15.0 | 0.19.0 | 0.23.0 |
|---|---|---|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 9 | 19 | 9 | 31 |
| Archer | 10 | 6 | 11 | 10 | 9 | 10 | 22 | 11 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 4 | 6 | 7 | 13 |
| Support | 9 | 6 | 10 | 23 | 11 | 8 | 15 | 15 |
| Assassin | 11 | 10 | 9 | 7 | 11 | 15 | 20 | 11 |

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
days: 5 6 1
 1 The Broken Bridge     2/1 7p 129s L 2   |   3/2 0p 103s L 3   |   2/1 2p 105s L 2 
 2 Date Palm Groves      5/2 5p 106s L 6   |   2/1 1p 118s L 5   |   2/0 1p 153s L 4 
 3 Reed Marsh            2/1 5p 119s L 7   |   1/0 2p 100s L 6   |   1/0 3p 121s L 5 
 4 The Old Mill          1/0 6p  69s L 8   |   1/0 1p  88s L 7   |   2/0 1p  74s L 7 
 5 Orchard Maze          1/0 6p 142s L 8   |   1/0 1p 136s L 8   |   1/0 1p 155s L 7 
 6 Melon Camp            2/0 15p 266s L 9 +12  |   3/0 7p 181s L 9 +3  |   4/0 7p 218s L 9 +1
 7 Shifting Sands        4/1 7p  99s L10   |   2/0 2p 101s L10   |   2/0 1p  91s L10 
 8 Lost Caravan          2/0 8p 123s L11   |   2/0 4p 110s L11   |   3/0 5p 113s L11 
 9 Bandit Hideout        2/0 2p 121s L12   |   2/0 1p 105s L12   |   2/0 1p 113s L12 
10 Sandstorm Pit         3/0 5p  62s L13   |   2/0 4p  54s L13   |   2/0 0p  59s L13 
11 Buried Road           3/0 9p 155s L14   |   3/0 4p 141s L14   |   3/0 4p 170s L14 
12 Citrus Fort           2/0 13p 189s L15 +5  |   2/0 6p 128s L15 +1  |   2/0 9p 220s L15 +3
13 Canyon Mouth          8/3 6p  79s L17   |   4/0 2p  81s L16   |   3/0 0p 101s L16 
14 Quarry Prisoners      1/0 6p 126s L18   |   3/0 2p 113s L17   |   3/0 0p 130s L17 
15 Echo Cliffs          10/6 8p 143s L20   |   2/0 3p 128s L18   |   2/0 0p 144s L18 
16 The Rockfall          1/0 6p 118s L21   |   3/0 5p  75s L19   |   3/1 2p  91s L19 
17 Deep Gorge            5/3 2p 111s L22   |   2/0 8p 135s L20   |   3/1 6p 165s L21 
18 Carrot Stronghold     4/2 6p 117s L23 +2  |   9/5 7p 112s L22 +4  |   1/0 11p 237s L21 +5
19 Wet Fields            2/1 11p 113s L25   |  10/6 2p 106s L25   |   5/3 5p 137s L23 
20 Flooded Village       7/4 2p  89s L28   |   4/2 4p  86s L27   |   1/0 4p 149s L24 
21 Spear Hills           1/0 2p 119s L28   |  11/7 4p 113s L30   |   1/0 4p 149s L25 
22 Eye of the Storm      2/1 2p  55s L29   |   1/0 3p  59s L31   |   1/0 3p  89s L26 
23 Broken Watchtowers    8/5 1p  91s L32   |   8/5 3p 129s L32   |   1/0 5p 165s L27 
24 Pepper Barracks       1/0 8p  94s L32 +2  |   1/0 9p 104s L33 +3  |   1/0 9p 128s L27 +4
25 Moonlit Approach      7/4 6p  74s L34   |   1/0 4p  75s L33   |   1/0 6p 111s L28 
26 The Dungeons          1/0 2p 100s L34   |   1/0 2p 100s L34   |   2/1 6p 136s L29 
27 Captains' Court      19/12 2p  99s L38   |   8/5 2p 107s L36   |   1/0 3p 149s L30 
28 Outer Wall            1/0 1p  58s L38   |   4/2 1p  48s L37   |   1/0 1p  84s L31 
29 Inner Keep            2/1 4p 122s L39   |   1/0 6p 110s L38   |   4/2 2p 127s L34 
30 Overlord's Hall       2/1 8p 122s L39 +4  |   2/1 13p 177s L38 +10  |   1/0 8p 213s L35 +3

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     2/1 1p 196s L 3   |   2/1 4p 236s L 2   |   2/1 6p 250s L 2 
 2 Date Palm Groves      1/0 4p 222s L 4   |   2/0 1p 192s L 4   |   2/0 1p 160s L 4 
 3 Reed Marsh            1/0 0p 218s L 5   |   1/0 0p 210s L 5   |   1/0 4p 173s L 5 
 4 The Old Mill          3/1 3p  90s L 7   |   3/1 4p 119s L 7   |   2/0 3p  80s L 6 
 5 Orchard Maze          1/0 3p 162s L 8   |   1/0 2p 186s L 8   |   2/0 1p 192s L 8 
 6 Melon Camp            3/0 10p 203s L 9 +7  |   3/0 10p 262s L 9 +7  |   3/0 2p 159s L 9 +1
 7 Shifting Sands        2/0 2p  91s L10   |   2/0 0p 105s L10   |   3/1 0p 130s L10 
 8 Lost Caravan          2/0 0p 146s L11   |   2/0 0p 148s L11   |   3/0 2p 165s L11 
 9 Bandit Hideout        3/1 1p 132s L12   |   2/0 0p 138s L12   |   2/0 0p 163s L12 
10 Sandstorm Pit         9/4 2p  75s L15   |   2/0 0p  56s L13   |   3/0 2p  57s L13 
11 Buried Road           5/3 0p 213s L17   |   3/0 0p 166s L14   |   3/0 0p 149s L14 
12 Citrus Fort           1/0 7p 167s L17 +3  |   2/0 7p 202s L15 +3  |   3/1 6p 163s L15 +2
13 Canyon Mouth          1/0 5p 118s L18   |   3/0 0p 131s L16   |   3/0 0p 121s L16 
14 Quarry Prisoners      1/0 3p 154s L18   |   3/0 0p 176s L17   |   3/0 2p 173s L17 
15 Echo Cliffs           1/0 0p 224s L19   |   2/0 0p 193s L18   |   2/0 2p 181s L18 
16 The Rockfall          1/0 3p  83s L19   |   3/0 0p  95s L19   |   3/0 1p 118s L19 
17 Deep Gorge            6/2 3p 175s L21   |   4/1 0p 219s L20   |   3/1 3p 227s L20 
18 Carrot Stronghold     2/1 11p 214s L22 +4  |   3/1 9p 178s L22 +4  |   3/0 14p 338s L21 +5
19 Wet Fields            1/0 4p 148s L23   |   1/0 0p 144s L23   |   1/0 1p 189s L22 
20 Flooded Village       2/1 3p 158s L25   |   1/0 2p 137s L24   |   1/0 2p 160s L23 
21 Spear Hills           4/2 0p 147s L27   |   1/0 2p 170s L25   |   2/1 3p 209s L25 
22 Eye of the Storm      1/0 0p  65s L28   |   1/0 0p  77s L25   |   1/0 0p  82s L26 
23 Broken Watchtowers    1/0 1p 158s L29   |   1/0 2p 195s L26   |   1/0 2p 181s L27 
24 Pepper Barracks       1/0 8p 177s L29 +4  |   2/0 9p 253s L28 +5  |   1/0 8p 129s L27 +3
25 Moonlit Approach      1/0 5p 145s L30   |   1/0 8p 134s L28   |   1/0 5p 133s L28 
26 The Dungeons          1/0 3p 121s L31   |   1/0 4p 166s L30   |   1/0 2p 189s L29 
27 Captains' Court       1/0 1p 159s L32   |   1/0 3p 140s L31   |   1/0 5p 176s L30 
28 Outer Wall            1/0 2p  79s L33   |   1/0 2p  74s L32   |   1/0 1p 106s L31 
29 Inner Keep            5/3 1p 176s L35   |   2/1 4p 213s L34   |   1/0 1p 220s L33 
30 Overlord's Hall       2/1 17p 203s L36 +12  |   1/0 15p 257s L35 +10  |   5/3 7p 207s L36 +8

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 3 1 1
 1 The Broken Bridge     1/0 3p 219s L 2   |   1/0 3p 200s L 2   |   1/0 4p 191s L 2 
 2 Date Palm Groves      2/0 8p 175s L 4   |   2/0 6p 246s L 4   |   2/0 1p 210s L 4 
 3 Reed Marsh            1/0 1p 162s L 6   |   1/0 2p 172s L 5   |   1/0 2p 191s L 6 
 4 The Old Mill          1/0 1p 100s L 6   |   2/0 3p 115s L 7   |   1/0 1p 148s L 6 
 5 Orchard Maze          3/0 7p 236s L 8   |   1/0 0p 214s L 7   |   3/0 0p 283s L 8 
 6 Melon Camp            3/0 17p 409s L10 +10  |   4/0 18p 377s L10 +13  |   3/0 10p 270s L10 +5
 7 Shifting Sands        1/0 5p 148s L10   |   2/1 1p 130s L10   |   1/0 5p 183s L10 
 8 Lost Caravan          3/0 3p 161s L11   |   3/1 3p 201s L11   |   3/0 4p 212s L11 
 9 Bandit Hideout        2/0 0p 184s L12   |   2/0 0p 173s L12   |   2/0 0p 207s L12 
10 Sandstorm Pit         2/0 3p 120s L13   |   3/0 1p 127s L13   |   6/2 0p 127s L14 
11 Buried Road           2/0 5p 273s L14   |   2/0 1p 247s L14   |   1/0 6p 315s L14 
12 Citrus Fort           3/0 10p 297s L15 +4  |   2/0 12p 321s L15 +6  |   3/0 9p 300s L15 +4
13 Canyon Mouth          3/1 4p 135s L16   |   7/2 3p 154s L17   |   2/0 3p 151s L16 
14 Quarry Prisoners      3/0 6p 201s L17   |   1/0 6p 208s L17   |   3/0 3p 218s L17 
15 Echo Cliffs           4/1 5p 202s L19   |   9/4 4p 193s L20   |   3/1 4p 165s L19 
16 The Rockfall          1/0 3p 110s L19   |   1/0 2p 150s L20   |   1/0 2p 100s L19 
17 Deep Gorge            4/1 0p 173s L21   |   1/0 8p 249s L21   |   4/0 3p 198s L20 
18 Carrot Stronghold     1/0 11p 252s L21 +3  |   2/1 16p 460s L22 +8  |   2/0 8p 292s L21 +3
19 Wet Fields            1/0 4p 173s L22   |   1/0 4p 147s L22   |   1/0 3p 176s L22 
20 Flooded Village       1/0 1p 131s L22   |   1/0 4p 143s L23   |   7/4 1p 113s L25 
21 Spear Hills           1/0 5p 160s L23   |   1/0 4p 173s L24   |   2/1 1p 183s L27 
22 Eye of the Storm      5/2 6p 110s L26   |   1/0 4p 104s L25   |   1/0 4p 126s L27 
23 Broken Watchtowers    1/0 11p 212s L27   |   4/2 6p 218s L27   |   1/0 6p 207s L28 
24 Pepper Barracks       1/0 9p 106s L28 +3  |   1/0 18p 178s L27 +10  |   1/0 10p 244s L29 +4
25 Moonlit Approach      2/1 7p 169s L29   |   1/0 6p 164s L28   |   1/0 5p 193s L30 
26 The Dungeons          8/5 0p 201s L33   |   1/0 4p 211s L29   |   1/0 0p 171s L31 
27 Captains' Court      10/6 4p 185s L36   |   1/0 6p 226s L30   |   1/0 0p 230s L32 
28 Outer Wall            2/1 6p 118s L37   |   1/0 3p 109s L31   |   1/0 2p 147s L32 
29 Inner Keep            1/0 1p 255s L37   |   2/1 5p 291s L33   |   1/0 11p 329s L34 
30 Overlord's Hall       1/0 10p 256s L38 +2  |   2/1 14p 436s L35 +2  |   1/0 9p 536s L35 +2

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 2
 1 The Broken Bridge     3/2 0p 115s L 3   |   5/4 1p 120s L 3   |   2/1 3p 198s L 2 
 2 Date Palm Groves      2/1 2p 155s L 5   |   4/2 2p 150s L 6   |   2/0 2p 171s L 4 
 3 Reed Marsh            2/1 4p 186s L 7   |   1/0 2p 163s L 7   |   1/0 1p 163s L 5 
 4 The Old Mill          1/0 3p 109s L 7   |   1/0 2p 111s L 7   |   2/0 0p 116s L 7 
 5 Orchard Maze          4/2 3p 146s L 9   |   1/0 2p 264s L 8   |   1/0 0p 213s L 7 
 6 Melon Camp            1/0 14p 215s L10 +9  |   3/0 8p 536s L 9   |   4/0 10p 249s L 9 +5
 7 Shifting Sands        1/0 5p 115s L11   |   3/0 1p 145s L10   |   3/1 1p 133s L11 
 8 Lost Caravan          2/1 6p 209s L11   |   2/0 3p 209s L11   |   1/0 1p 138s L11 
 9 Bandit Hideout        2/0 1p 231s L12   |   2/0 1p 239s L12   |   4/0 2p 167s L12 
10 Sandstorm Pit         3/0 4p 120s L13   |   2/0 2p 142s L13   |   2/0 3p  92s L13 
11 Buried Road           3/0 3p 266s L14   |   3/0 0p 260s L14   |   6/2 1p 209s L15 
12 Citrus Fort           3/1 9p 323s L15 +2  |   3/0 7p 252s L15 +1  |   1/0 8p 297s L15 +4
13 Canyon Mouth          3/0 2p 256s L16   |   3/1 1p 195s L16   |   3/0 1p 106s L16 
14 Quarry Prisoners      3/0 2p 234s L17   |   3/0 2p 209s L17   |   3/0 4p 152s L17 
15 Echo Cliffs           2/0 1p 320s L18   |   5/2 0p 226s L19   |   3/0 5p 157s L18 
16 The Rockfall          3/0 0p 186s L19   |   1/0 0p 115s L19   |   2/0 1p  97s L19 
17 Deep Gorge            2/0 2p 141s L20   |   2/0 4p 275s L20   |   3/0 7p 199s L20 
18 Carrot Stronghold     3/0 4p 178s L21   |   2/0 16p 430s L21 +6  |   2/0 9p 300s L21 
19 Wet Fields            1/0 1p 152s L22   |   2/1 4p 234s L22   |   1/0 1p 150s L22 
20 Flooded Village       1/0 1p 136s L23   |   1/0 4p 220s L23   |   1/0 4p 168s L23 
21 Spear Hills           1/0 3p 177s L24   |   4/2 2p 178s L26   |   1/0 5p 209s L24 
22 Eye of the Storm      1/0 2p 102s L25   |   2/1 3p 103s L26   |   1/0 0p  93s L24 
23 Broken Watchtowers    1/0 2p 151s L26   |   1/0 6p 183s L27   |   2/0 6p 203s L26 
24 Pepper Barracks       3/1 12p 196s L28 +6  |   1/0 10p 144s L28 +5  |   2/0 10p 246s L28 +4
25 Moonlit Approach      5/3 5p 118s L31   |   1/0 9p 171s L29   |   1/0 4p 120s L29 
26 The Dungeons          1/0 4p 130s L32   |   1/0 5p 166s L30   |   4/2 4p 141s L32 
27 Captains' Court       1/0 4p 157s L33   |   1/0 3p 157s L31   |   2/1 6p 139s L33 
28 Outer Wall            2/1 3p  94s L34   |   1/0 2p  99s L32   |   1/0 2p  83s L34 
29 Inner Keep            5/3 10p 206s L36   |   1/0 9p 226s L33   |   8/5 3p 179s L37 
30 Overlord's Hall       5/3 7p 209s L38 +2  |   1/0 11p 301s L34 +1  |   1/0 6p 227s L38 +1

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 1 1
 1 The Broken Bridge     3/2 9p 119s L 3   |   2/1 4p 120s L 2   |   3/2 2p 114s L 3 
 2 Date Palm Groves      4/2 7p 113s L 5   |   2/0 4p 163s L 4   |   4/2 5p 135s L 5 
 3 Reed Marsh            2/1 8p 108s L 6   |   1/0 1p 115s L 5   |   1/0 2p 133s L 6 
 4 The Old Mill          4/2 3p  77s L 8   |   2/0 2p  77s L 6   |   1/0 1p  84s L 7 
 5 Orchard Maze          1/0 6p 129s L 9   |   2/0 7p 193s L 8   |   1/0 3p 153s L 7 
 6 Melon Camp            1/0 13p 263s L 9 +3  |   3/0 8p 219s L 9 +3  |   4/0 8p 186s L10 +3
 7 Shifting Sands        2/0 6p 106s L10   |   2/0 1p 108s L10   |   1/0 5p 115s L10 
 8 Lost Caravan          2/0 9p 126s L11   |   3/1 0p 137s L11   |   3/0 2p 122s L11 
 9 Bandit Hideout        2/0 6p 128s L12   |   2/0 2p 121s L12   |   2/0 1p 126s L12 
10 Sandstorm Pit        10/5 5p  72s L15   |   3/1 0p  76s L14   |   3/0 0p  83s L13 
11 Buried Road           1/0 8p 162s L16   |   4/2 3p 150s L15   |   3/0 4p 151s L14 
12 Citrus Fort           2/1 10p 190s L16 +3  |   1/0 7p 164s L16 +1  |   2/0 7p 200s L15 +1
13 Canyon Mouth          1/0 2p 114s L17   |   1/0 4p  90s L16   |   3/0 1p 100s L16 
14 Quarry Prisoners      2/1 3p 139s L18   |   3/0 0p 143s L17   |   4/0 3p 119s L17 
15 Echo Cliffs           1/0 3p 141s L18   |   3/0 1p 137s L18   |   3/0 0p 133s L18 
16 The Rockfall          3/0 4p 111s L19   |   3/1 0p 106s L19   |   2/0 1p  82s L19 
17 Deep Gorge            5/2 4p 160s L21   |   3/0 0p 120s L20   |   2/0 1p 156s L20 
18 Carrot Stronghold     2/1 10p 154s L22 +1  |   3/0 7p 155s L21 +1  |   2/0 3p 115s L21 
19 Wet Fields            1/0 6p 107s L23   |   1/0 5p 125s L22   |   1/0 1p  95s L22 
20 Flooded Village       1/0 4p  98s L24   |   1/0 0p  94s L23   |   1/0 0p  83s L23 
21 Spear Hills           1/0 9p 120s L25   |   1/0 1p 125s L24   |   1/0 2p 106s L24 
22 Eye of the Storm      1/0 4p  64s L25   |   2/1 1p  68s L25   |   2/1 0p  53s L25 
23 Broken Watchtowers    5/3 4p 137s L28   |   1/0 0p 124s L26   |   1/0 2p 116s L26 
24 Pepper Barracks       1/0 9p 146s L29 +2  |   2/0 6p 157s L28 +2  |   2/0 9p 143s L27 +2
25 Moonlit Approach      1/0 0p  88s L30   |   1/0 1p  97s L29   |   1/0 4p  97s L28 
26 The Dungeons          1/0 0p  95s L31   |   1/0 0p 123s L30   |   1/0 4p 144s L30 
27 Captains' Court       1/0 0p 115s L32   |   1/0 0p 118s L31   |   1/0 1p  95s L31 
28 Outer Wall            1/0 1p  70s L33   |   1/0 1p  87s L32   |   1/0 2p  61s L32 
29 Inner Keep            1/0 0p 142s L34   |   1/0 6p 198s L33   |   1/0 3p 138s L33 
30 Overlord's Hall       1/0 13p 287s L35 +6  |   1/0 2p 138s L34   |   1/0 7p 170s L34 +1
```
