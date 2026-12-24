# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, carries and uses its best gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.24.0), with raiders of its own for every map and groups that work together:** the 30 maps take 54 to 102 visits (on average 66; 0.23.0: 69), of which about 13 are lost (0.23.0: 16). All 450 maps were beaten. The most for one map was 17 visits: a slow Heavy Swordsman at Inner Keep. New maps of Sea of Dunes and Red Canyon still nearly always need an older visit first; 11% were beaten at once. The aim was that nothing gets easier or harder, only different.

**Comparing map by map** says more with less playing: the same hero, as it stood before each map in one story of 0.23.0, plays the map several times in both versions. Won, 0.23.0 and 0.24.0, 200 games for each of the first three regions and 600 for each of the last two:

| | 0.23.0 | 0.24.0 |
|---|---|---|
| Green Oasis | 56% | 53% |
| Sea of Dunes | 74% | 70% |
| Red Canyon | 52% | 54% |
| Storm Plains | 66% | 61%, with 5% stronger raiders; that was taken out again |
| Night Citadel | 72% | 71% |

To get there, raiders of Sea of Dunes and Red Canyon got a little less health and damage (their new mixes are harder), and the first map hurts a little less because tomatoes jump now. Before the new weapons came, 30 stories of a slow player were played with the old raiders and 30 with the new ones: 69.7 and 73.2 visits, all 1,800 maps beaten.

**A hero with old armor can get stuck** in both versions: one Assassin came to Moonlit Approach at level 28 with armor of level 3 to 21 and won 4 of 16 games there with the old raiders, none of 16 with the new ones. The bot does not look for better armor; a person would.

**In 0.23.0, with 20 more types of weapon:** the 30 maps took 57 to 111 visits (on average 69; 0.19.0: 70), of which about 16 are lost (0.19.0: 14). All 450 maps were beaten. The most for one map was 19 visits: a slow Swordsman at Captains' Court. New maps of Sea of Dunes and Red Canyon still nearly always need an older visit first; 15% were beaten at once.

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

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 | 0.15.0 | 0.19.0 | 0.23.0 | 0.24.0 |
|---|---|---|---|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 9 | 19 | 9 | 31 | 11 |
| Archer | 10 | 6 | 11 | 10 | 9 | 10 | 22 | 11 | 13 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 4 | 6 | 7 | 13 | 17 |
| Support | 9 | 6 | 10 | 23 | 11 | 8 | 15 | 15 | 11 |
| Assassin | 11 | 10 | 9 | 7 | 11 | 15 | 20 | 11 | 12 |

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
days: 2 1 1
 1 The Broken Bridge     2/1 6p 110s L 2   |   1/0 4p 121s L 2   |   2/1 0p  87s L 3 
 2 Date Palm Groves      5/2 8p 119s L 6   |   3/1 5p 124s L 5   |   1/0 9p 195s L 4 
 3 Reed Marsh            1/0 4p 101s L 7   |   1/0 2p 108s L 6   |   1/0 0p  85s L 5 
 4 The Old Mill          2/1 4p  76s L 8   |   1/0 6p  84s L 7   |   2/0 1p  52s L 7 
 5 Orchard Maze          1/0 7p 132s L 8   |   1/0 10p 179s L 7   |   1/0 7p 125s L 7 
 6 Melon Camp            3/0 11p 167s L10 +4  |   3/0 10p 192s L 9 +7  |   4/0 6p 128s L10 +6
 7 Shifting Sands        4/2 4p 103s L11   |   3/0 7p  97s L10   |   1/0 1p 117s L10 
 8 Lost Caravan          1/0 8p 135s L12   |   2/0 4p 172s L11   |   3/0 0p 105s L11 
 9 Bandit Hideout        1/0 11p 112s L12   |   3/1 4p 134s L12   |   2/0 2p 119s L12 
10 Sandstorm Pit         3/0 2p  53s L13   |   4/1 2p  88s L13   |   3/0 0p  47s L13 
11 Buried Road           2/0 2p 128s L14   |   3/0 3p 194s L14   |   2/0 0p 115s L14 
12 Citrus Fort           3/0 7p 136s L15 +1  |   3/0 8p 234s L15 +1  |   3/0 5p 108s L15 
13 Canyon Mouth          3/0 3p  87s L16   |   4/0 2p  88s L16   |   3/0 0p  76s L16 
14 Quarry Prisoners      3/1 4p  97s L17   |   3/0 4p 135s L17   |   3/0 1p  95s L17 
15 Echo Cliffs           2/0 7p 128s L18   |   2/0 9p 149s L18   |   2/0 6p 129s L18 
16 The Rockfall          3/0 2p  80s L19   |   4/1 4p  76s L19   |   2/0 0p  76s L19 
17 Deep Gorge            2/0 4p 159s L20   |   2/0 4p 139s L20   |   3/1 8p 165s L20 
18 Carrot Stronghold     2/0 6p 129s L21   |   2/0 3p 128s L21   |   2/0 10p 199s L21 +2
19 Wet Fields            1/0 5p 108s L22   |   1/0 1p 114s L22   |   1/0 5p 125s L22 
20 Flooded Village       1/0 2p 105s L23   |   1/0 0p 104s L23   |   1/0 5p 125s L23 
21 Spear Hills           1/0 8p 132s L24   |   1/0 1p 144s L24   |   4/2 2p 132s L26 
22 Eye of the Storm      2/1 5p  74s L25   |   1/0 3p  75s L24   |   1/0 0p  66s L27 
23 Broken Watchtowers    2/1 9p 140s L27   |   2/0 5p 182s L26   |   1/0 1p 123s L28 
24 Pepper Barracks       1/0 9p  95s L28 +5  |   2/0 8p 161s L28 +3  |   1/0 12p 213s L29 +4
25 Moonlit Approach      1/0 10p 132s L29   |   2/1 2p 120s L29   |   1/0 0p 103s L30 
26 The Dungeons         10/6 6p 143s L33   |   5/3 4p 152s L32   |   1/0 1p 150s L31 
27 Captains' Court       2/1 11p 154s L34   |   1/0 5p 141s L33   |   1/0 4p 157s L32 
28 Outer Wall            5/3 2p  62s L36   |   1/0 2p  63s L34   |   2/1 1p  66s L33 
29 Inner Keep            1/0 8p 168s L37   |   1/0 7p 162s L35   |   1/0 1p 160s L34 
30 Overlord's Hall       1/0 10p 191s L37 +7  |   1/0 10p 202s L36 +1  |   1/0 10p 213s L35 +4

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 2
 1 The Broken Bridge     1/0 6p 247s L 2   |   2/1 6p 250s L 2   |   2/1 0p 134s L 3 
 2 Date Palm Groves      3/1 0p 169s L 5   |   2/0 2p 197s L 4   |   2/1 5p 223s L 5 
 3 Reed Marsh            1/0 3p 160s L 6   |   1/0 3p 155s L 5   |   1/0 1p 171s L 6 
 4 The Old Mill          1/0 4p  77s L 7   |   3/1 4p  78s L 7   |   2/1 1p  83s L 7 
 5 Orchard Maze          1/0 1p 177s L 8   |   1/0 0p 189s L 8   |   1/0 0p 217s L 8 
 6 Melon Camp            4/0 6p 119s L 9 +2  |   3/0 7p 185s L 9 +5  |   3/0 6p 235s L 9 +2
 7 Shifting Sands        2/0 1p 117s L10   |   5/2 0p 117s L11   |   3/1 2p 148s L10 
 8 Lost Caravan          2/0 0p 203s L11   |   1/0 3p 185s L12   |   6/2 2p 234s L12 
 9 Bandit Hideout        3/0 0p 152s L12   |   5/3 1p 127s L13   |  11/7 3p 191s L15 
10 Sandstorm Pit         3/0 2p  61s L13   |   2/1 1p  62s L13   |   2/1 2p 100s L16 
11 Buried Road           3/0 2p 219s L14   |   2/0 3p 160s L14   |   1/0 0p 274s L16 
12 Citrus Fort           2/0 7p 168s L15 +3  |   2/0 4p 122s L15 +2  |   1/0 11p 315s L17 +5
13 Canyon Mouth          3/0 0p 138s L16   |   4/1 2p 117s L17   |   1/0 1p 133s L17 
14 Quarry Prisoners      2/0 4p 168s L17   |   1/0 5p 124s L17   |   2/1 0p 157s L17 
15 Echo Cliffs           2/0 8p 220s L18   |   5/2 4p 145s L19   |   3/1 1p 177s L18 
16 The Rockfall          3/0 3p 106s L19   |   1/0 2p  83s L19   |   2/0 0p  75s L19 
17 Deep Gorge            4/1 6p 184s L21   |   3/0 4p 198s L20   |   3/0 1p 196s L20 
18 Carrot Stronghold     2/1 11p 191s L21 +6  |   3/1 13p 220s L21 +6  |   2/0 11p 251s L21 +4
19 Wet Fields            1/0 2p 132s L22   |   4/2 3p 137s L23   |   1/0 0p 166s L22 
20 Flooded Village       1/0 0p 151s L23   |   1/0 0p 135s L24   |   1/0 0p 160s L23 
21 Spear Hills           1/0 7p 190s L24   |   1/0 2p 162s L25   |   1/0 3p 192s L24 
22 Eye of the Storm      2/1 0p  66s L25   |   1/0 3p  80s L26   |   1/0 1p  96s L25 
23 Broken Watchtowers    1/0 3p 202s L26   |   1/0 3p 227s L27   |   1/0 1p 197s L26 
24 Pepper Barracks       3/1 6p 179s L29 +5  |   1/0 9p 140s L27 +4  |   2/0 12p 252s L27 +5
25 Moonlit Approach      2/1 2p 161s L30   |   1/0 4p 181s L28   |   1/0 6p 202s L28 
26 The Dungeons          1/0 0p 188s L31   |   1/0 0p 188s L29   |   1/0 0p 193s L30 
27 Captains' Court       1/0 2p 209s L32   |   1/0 8p 204s L30   |   1/0 6p 241s L31 
28 Outer Wall            1/0 0p  80s L33   |   1/0 3p  91s L31   |   2/1 2p 101s L32 
29 Inner Keep            4/2 5p 263s L36   |   1/0 7p 269s L33   |   1/0 6p 306s L34 
30 Overlord's Hall       1/0 17p 354s L36 +10  |   1/0 11p 248s L34 +6  |   1/0 18p 409s L35 +12

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 4 1 1
 1 The Broken Bridge     1/0 5p 186s L 2   |   1/0 2p 178s L 2   |   1/0 4p 186s L 2 
 2 Date Palm Groves      2/0 7p 161s L 4   |   2/0 7p 214s L 4   |   2/0 5p 185s L 5 
 3 Reed Marsh            2/1 7p 163s L 6   |   1/0 2p 166s L 6   |   1/0 1p 118s L 6 
 4 The Old Mill          1/0 4p 106s L 7   |   1/0 4p 132s L 6   |   1/0 2p 118s L 7 
 5 Orchard Maze          2/1 11p 262s L 8   |   3/0 3p 247s L 8   |   1/0 5p 228s L 7 
 6 Melon Camp            3/0 13p 405s L 9 +7  |   3/0 13p 344s L 9 +8  |   4/0 11p 296s L 9 +7
 7 Shifting Sands        2/0 7p 146s L10   |   2/0 5p 155s L10   |   3/1 1p 105s L10 
 8 Lost Caravan          3/0 4p 210s L11   |   3/1 0p 225s L12   |   3/0 1p 161s L11 
 9 Bandit Hideout        2/0 11p 216s L12   |   1/0 6p 268s L12   |   3/1 5p 137s L12 
10 Sandstorm Pit         2/0 2p 100s L13   |   4/1 2p  96s L13   |   2/0 2p  89s L13 
11 Buried Road           4/0 1p 241s L14   |   3/0 2p 203s L14   |   3/0 3p 172s L14 
12 Citrus Fort           2/0 7p 135s L15   |   2/0 6p 211s L15 +2  |   3/0 9p 280s L15 +3
13 Canyon Mouth          3/0 0p 119s L16   |   3/0 4p 147s L16   |   3/0 1p 117s L16 
14 Quarry Prisoners      3/0 1p 134s L17   |   2/0 6p 135s L17   |   5/0 1p 140s L17 
15 Echo Cliffs           3/1 5p 187s L19   |   4/1 9p 178s L18   |   2/0 1p 164s L18 
16 The Rockfall          1/0 2p  83s L19   |   2/0 1p  85s L19   |   3/0 1p  90s L19 
17 Deep Gorge            3/0 9p 193s L20   |   3/0 8p 212s L20   |   3/0 4p 195s L20 
18 Carrot Stronghold     3/1 8p 203s L21 +3  |   2/0 14p 261s L21 +3  |   2/0 10p 293s L21 +4
19 Wet Fields            1/0 9p 183s L22   |   1/0 10p 192s L22   |   1/0 2p 158s L22 
20 Flooded Village       5/3 2p 110s L23   |   1/0 7p 188s L23   |   1/0 2p 161s L23 
21 Spear Hills           2/1 10p 177s L25   |   2/1 11p 186s L24   |   1/0 5p 196s L24 
22 Eye of the Storm      4/2 4p  70s L27   |   2/1 5p  84s L25   |   1/0 3p  81s L25 
23 Broken Watchtowers    1/0 3p 164s L28   |   1/0 5p 199s L26   |   1/0 3p 185s L26 
24 Pepper Barracks       4/2 12p 181s L30 +6  |   3/1 12p 235s L28 +5  |   2/0 8p 300s L28 +1
25 Moonlit Approach     10/6 5p 139s L32   |   1/0 8p 152s L29   |   1/0 1p 160s L29 
26 The Dungeons          2/1 4p 108s L33   |   2/1 4p 172s L31   |   1/0 1p 170s L30 
27 Captains' Court       2/1 9p 190s L34   |   2/1 7p 202s L32   |   1/0 4p 206s L31 
28 Outer Wall            5/3 4p  61s L36   |   1/0 0p  85s L33   |   1/0 1p  87s L32 
29 Inner Keep           17/11 7p 188s L40   |   4/2 5p 287s L36   |   1/0 5p 244s L33 
30 Overlord's Hall       7/4 10p 218s L42 +4  |   1/0 9p 237s L37 +2  |   1/0 13p 412s L35 +4

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     3/2 1p 105s L 3   |   2/1 4p 197s L 2   |   3/2 1p 125s L 3 
 2 Date Palm Groves      4/2 4p 113s L 5   |   3/1 7p 162s L 5   |   2/1 3p 188s L 5 
 3 Reed Marsh            1/0 1p 102s L 6   |   1/0 4p 143s L 6   |   1/0 0p 151s L 6 
 4 The Old Mill          1/0 3p  71s L 7   |   1/0 2p 104s L 7   |   1/0 0p 127s L 7 
 5 Orchard Maze          1/0 5p 158s L 8   |   1/0 1p 188s L 7   |   1/0 2p 227s L 7 
 6 Melon Camp            4/0 12p 192s L 9 +9  |   4/0 10p 283s L10 +5  |   5/0 7p 202s L10 +1
 7 Shifting Sands        5/2 0p 107s L11   |   2/1 0p 191s L10   |   1/0 1p 121s L10 
 8 Lost Caravan          1/0 3p 179s L11   |   2/0 5p 312s L11   |   3/0 4p 196s L11 
 9 Bandit Hideout        8/4 2p 133s L13   |   2/0 6p 298s L12   |   3/1 4p 147s L12 
10 Sandstorm Pit         1/0 2p  61s L14   |   3/0 3p 100s L13   |   2/0 0p 102s L13 
11 Buried Road           2/1 2p 128s L14   |   2/0 4p 223s L14   |   4/0 2p 209s L14 
12 Citrus Fort           3/1 9p 204s L15 +3  |   3/0 4p 235s L15   |   4/1 6p 179s L15 +1
13 Canyon Mouth          2/0 0p  85s L16   |   2/0 4p 121s L16   |   2/0 0p  90s L16 
14 Quarry Prisoners      3/0 2p 122s L17   |   2/0 6p 183s L17   |   3/0 1p 134s L17 
15 Echo Cliffs           4/0 5p 129s L18   |   3/0 7p 217s L18   |   2/0 5p 173s L18 
16 The Rockfall          2/0 1p  71s L19   |   2/0 3p  98s L19   |   3/0 0p  89s L19 
17 Deep Gorge            4/1 8p 154s L21   |   2/0 7p 185s L20   |   6/2 5p 170s L21 
18 Carrot Stronghold     1/0 8p 188s L21 +2  |   2/0 9p 238s L21 +1  |   1/0 9p 196s L21 +3
19 Wet Fields            1/0 2p 112s L22   |   1/0 1p 139s L22   |   1/0 2p 157s L22 
20 Flooded Village       1/0 2p 119s L23   |   1/0 4p 160s L23   |   1/0 5p 149s L23 
21 Spear Hills           1/0 1p 150s L24   |   2/1 3p 169s L24   |   1/0 6p 169s L24 
22 Eye of the Storm      1/0 0p  78s L24   |   1/0 1p  77s L25   |   4/2 4p  65s L27 
23 Broken Watchtowers    2/0 5p 173s L26   |   2/1 3p 163s L27   |   1/0 4p 153s L28 
24 Pepper Barracks       2/0 11p 327s L28 +1  |   1/0 8p  73s L27 +1  |   4/2 6p 195s L30 +1
25 Moonlit Approach      1/0 2p 145s L29   |   1/0 8p 145s L28   |   1/0 4p 137s L31 
26 The Dungeons          1/0 1p 157s L30   |   1/0 4p 175s L29   |   1/0 4p 160s L32 
27 Captains' Court       1/0 1p 176s L31   |   2/1 4p 169s L31   |   1/0 10p 164s L33 
28 Outer Wall            1/0 0p  95s L32   |   1/0 3p  84s L32   |   4/2 2p  89s L34 
29 Inner Keep            1/0 3p 217s L33   |   1/0 6p 235s L33   |   1/0 5p 200s L35 
30 Overlord's Hall       1/0 8p 312s L34   |   1/0 15p 285s L34 +1  |   1/0 8p 224s L36 +1

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     3/2 9p 111s L 2   |   2/1 4p 116s L 2   |   2/1 6p 151s L 2 
 2 Date Palm Groves      6/3 5p 124s L 6   |   5/2 10p 191s L 6   |   3/1 6p 176s L 5 
 3 Reed Marsh            1/0 4p 123s L 7   |   1/0 2p 150s L 7   |   1/0 7p 162s L 6 
 4 The Old Mill          1/0 5p  71s L 7   |   1/0 3p  82s L 7   |   1/0 1p 120s L 6 
 5 Orchard Maze          1/0 4p 166s L 8   |   1/0 4p 208s L 8   |   2/0 3p 212s L 7 
 6 Melon Camp            3/0 11p 203s L 9 +4  |   3/0 12p 272s L10 +7  |   4/0 7p 230s L10 +1
 7 Shifting Sands        3/1 4p  98s L10   |   4/2 6p 103s L11   |   1/0 1p 126s L10 
 8 Lost Caravan          3/1 9p 189s L11   |   1/0 1p 166s L11   |   3/0 0p 141s L11 
 9 Bandit Hideout        2/0 6p 164s L12   |   2/0 5p 163s L12   |   2/0 0p 158s L12 
10 Sandstorm Pit         4/1 0p  75s L13   |   3/0 0p  94s L13   |   4/1 0p  81s L13 
11 Buried Road           3/0 2p 188s L14   |   2/0 3p 188s L14   |   2/0 0p 176s L14 
12 Citrus Fort           3/0 9p 218s L15 +3  |   3/0 7p 191s L15 +1  |   2/0 9p 329s L15 +4
13 Canyon Mouth          3/0 7p 110s L16   |   3/0 2p  95s L16   |   3/0 2p  94s L16 
14 Quarry Prisoners      4/0 4p  96s L17   |   3/0 0p 122s L17   |   3/0 1p 112s L17 
15 Echo Cliffs           3/0 6p 107s L18   |   3/1 4p 149s L18   |   2/0 7p 127s L18 
16 The Rockfall          4/1 2p  69s L19   |   3/0 0p  79s L19   |   3/0 1p  68s L19 
17 Deep Gorge            8/3 8p 136s L22   |   2/0 4p 171s L20   |   4/0 7p 154s L21 
18 Carrot Stronghold     1/0 10p 179s L22 +4  |   2/0 11p 326s L21 +1  |   1/0 7p 183s L21 +4
19 Wet Fields            1/0 7p 103s L23   |   1/0 4p 139s L22   |   1/0 3p 118s L22 
20 Flooded Village       1/0 4p  95s L24   |   1/0 0p 102s L23   |   1/0 5p 146s L23 
21 Spear Hills           1/0 6p 106s L25   |   2/1 3p  99s L24   |   1/0 7p 168s L24 
22 Eye of the Storm      1/0 2p  59s L25   |   1/0 2p  58s L25   |   2/1 6p  74s L25 
23 Broken Watchtowers    1/0 4p 126s L27   |   1/0 2p 131s L26   |   1/0 4p 148s L26 
24 Pepper Barracks       1/0 8p  82s L27 +2  |   2/0 14p 179s L28 +6  |   2/0 16p 266s L27 +9
25 Moonlit Approach      2/1 6p 121s L28   |   1/0 7p 119s L29   |   1/0 6p 131s L28 
26 The Dungeons          1/0 6p 109s L29   |   4/2 1p 101s L31   |   1/0 1p 149s L30 
27 Captains' Court       2/1 9p 109s L31   |   2/1 1p 106s L33   |   1/0 2p 129s L31 
28 Outer Wall            4/2 6p  50s L33   |   4/2 0p  70s L35   |   1/0 3p  57s L31 
29 Inner Keep            5/3 5p 126s L36   |   1/0 2p 165s L36   |   1/0 4p 167s L33 
30 Overlord's Hall       4/2 8p 148s L37 +2  |   1/0 9p 225s L37 +2  |   1/0 9p 252s L34 +3
```
