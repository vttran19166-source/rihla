# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, carries and uses its best gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**Now (0.25.0), with one gadget for each map:** the 30 maps take 59 to 103 visits (on average 75; 0.23.0: 69), of which about 20 are lost (0.23.0: 16). All 450 maps were beaten. The most for one map was 22 visits: a normal Heavy Swordsman at Captains' Court. Lost maps per story: Swordsman 23, Archer 16, Heavy Swordsman 25, Support 22, Assassin 15.

30 stories were played with three gadgets that cost nothing and 30 with one stronger gadget that takes stamina, each pair with the same start. For one story, on average:

| | Three gadgets (0.23.0) | One (0.25.0) |
|---|---|---|
| Visits | 66 | 73 |
| Lost, all players | 13 | 19 |
| Lost, slow player | 17 | 26 |
| Lost, normal player | 13 | 20 |
| Lost, quick player | 9 | 10 |

So the story is somewhat harder, mostly for players who dodge little, in every region but the first; the difference is about twice what chance makes. This was left as it is: the owner wants fewer things to attack with, and that growing stays necessary. The bot uses its gadget as soon as it can and cannot run through raiders with the boots, slip away in the bush or save the whistle for a leader, so a person gets more out of it.

**In 0.26.0, with big moments for fifteen types and five types that are hard to get:** the 30 maps took 58 to 98 visits (on average 72), of which about 17 are lost. The same stories with 0.25.0 took 59 to 103 visits (on average 75), about 20 of them lost. All 450 maps were beaten, the most for one map was 13 visits. So fights look and play differently, and how much has to be repeated stays about the same. The Heavy Swordsman gains the most (70 visits instead of 82). One set of stories differs much from the next, so small differences say little.

**What a weapon does** (`npx tsx tools/feel.ts`, damage in a second as a part of the hero's, one raider and a group of six standing still, a hit taken every 2.5 seconds, Rare): of the 40 types, 15 had a passive that hardly changed the damage or the way to fight. With passive and big moment together they do up to 75% more to one raider than without both, and up to 150% more to a group. The spear, the knives and the daggers show little here, because nobody moves in this test. The hard ones lead their class against groups or come close to it. Types of one class that are ordinary finds stay within 1.6 times of each other against one raider (tested).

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
days: 3 1 1
 1 The Broken Bridge     2/1 7p 129s L 2   |   3/2 0p 103s L 3   |   2/1 2p 105s L 2 
 2 Date Palm Groves      3/1 3p 121s L 5   |   1/0 6p 166s L 5   |   2/0 2p 127s L 4 
 3 Reed Marsh            1/0 0p  80s L 6   |   1/0 6p  99s L 5   |   1/0 4p  97s L 5 
 4 The Old Mill          1/0 2p  64s L 7   |   2/0 1p  77s L 6   |   2/0 0p  68s L 6 
 5 Orchard Maze          1/0 3p 130s L 7   |   2/0 13p 186s L 8   |   2/0 3p 151s L 7 
 6 Melon Camp            4/0 9p 148s L 9 +4  |   3/0 15p 186s L 9 +7  |   4/0 8p 165s L 9 +3
 7 Shifting Sands        3/0 1p  92s L10   |   2/0 3p  97s L10   |   2/0 3p 102s L10 
 8 Lost Caravan          6/2 2p 125s L12   |   2/0 6p 131s L11   |   2/0 0p 116s L11 
 9 Bandit Hideout        1/0 6p 113s L13   |   2/0 4p 124s L12   |   2/0 0p 114s L12 
10 Sandstorm Pit         7/4 3p  82s L14   |   4/1 5p  76s L14   |   3/0 1p  59s L13 
11 Buried Road           2/1 5p 146s L15   |   2/1 6p 164s L15   |   3/0 1p 152s L14 
12 Citrus Fort           4/2 10p 160s L16 +2  |   1/0 8p 202s L15 +1  |   2/0 6p 175s L15 +1
13 Canyon Mouth          2/1 1p  70s L17   |   3/0 3p 116s L16   |   3/0 4p  91s L16 
14 Quarry Prisoners      1/0 4p  98s L18   |   4/0 3p 129s L17   |   4/1 2p 120s L17 
15 Echo Cliffs           2/1 1p 102s L18   |   2/0 4p 155s L18   |   2/0 3p 126s L18 
16 The Rockfall          2/0 3p  68s L19   |   3/1 4p 112s L19   |   2/0 1p  96s L19 
17 Deep Gorge            6/2 6p  95s L21   |   5/2 2p 136s L21   |   3/0 8p 187s L20 
18 Carrot Stronghold     4/2 9p 127s L23 +1  |   1/0 8p 151s L21 +3  |   5/2 7p 169s L22 +1
19 Wet Fields            1/0 1p 101s L23   |   1/0 4p 139s L22   |   5/3 9p 138s L25 
20 Flooded Village       1/0 1p  97s L24   |   1/0 3p 117s L23   |   1/0 3p 110s L25 
21 Spear Hills           5/3 5p 119s L27   |   1/0 5p 156s L24   |   7/4 13p 154s L28 
22 Eye of the Storm      4/2 5p  63s L29   |   4/2 2p  74s L26   |   1/0 7p  81s L29 
23 Broken Watchtowers    7/4 7p 122s L31   |   1/0 7p 155s L27   |   4/2 9p 161s L30 
24 Pepper Barracks       1/0 4p  46s L31 +2  |   1/0 7p  89s L27 +3  |   1/0 14p 261s L30 +5
25 Moonlit Approach      1/0 4p  99s L32   |   1/0 5p 125s L28   |   2/1 2p 110s L31 
26 The Dungeons          1/0 7p 110s L33   |   1/0 3p 170s L29   |   1/0 0p 109s L32 
27 Captains' Court       2/1 11p 121s L33   |   1/0 5p 123s L30   |   1/0 3p 151s L33 
28 Outer Wall            5/3 5p  64s L35   |   1/0 1p  90s L31   |   1/0 3p  88s L34 
29 Inner Keep           19/12 11p 152s L39   |   2/1 4p 162s L33   |   1/0 6p 202s L35 
30 Overlord's Hall       4/2 14p 162s L40 +9  |   1/0 6p 194s L34 +2  |   1/0 15p 319s L36 +8

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 2 1
 1 The Broken Bridge     2/1 1p 196s L 3   |   2/1 4p 236s L 2   |   2/1 6p 250s L 2 
 2 Date Palm Groves      1/0 6p 243s L 4   |   2/0 3p 196s L 4   |   2/0 5p 206s L 4 
 3 Reed Marsh            1/0 0p 214s L 5   |   1/0 0p 199s L 5   |   1/0 0p 196s L 5 
 4 The Old Mill          2/0 6p  93s L 6   |   2/0 2p  73s L 7   |   3/1 2p  98s L 7 
 5 Orchard Maze          2/0 5p 209s L 7   |   1/0 0p 197s L 7   |   1/0 0p 200s L 8 
 6 Melon Camp            4/0 4p 119s L10 +2  |   4/0 8p 209s L 9 +1  |   3/0 8p 258s L 9 +7
 7 Shifting Sands        1/0 1p 123s L10   |   2/0 0p 112s L10   |   8/4 0p 122s L11 
 8 Lost Caravan          6/2 3p 132s L12   |   4/1 0p 134s L11   |   4/2 0p 142s L13 
 9 Bandit Hideout        4/2 2p 172s L14   |   2/0 1p 149s L12   |   1/0 2p 139s L13 
10 Sandstorm Pit         1/0 2p  79s L14   |   3/1 0p  79s L13   |   1/0 3p 104s L13 
11 Buried Road           2/1 2p 174s L15   |  13/6 0p 203s L16   |   6/2 2p 203s L16 
12 Citrus Fort           1/0 7p 154s L15 +1  |   1/0 11p 262s L17 +6  |   1/0 8p 215s L16 +4
13 Canyon Mouth          3/0 4p 131s L16   |   1/0 2p 132s L17   |   1/0 0p 124s L16 
14 Quarry Prisoners      4/0 3p 130s L17   |   2/1 6p 203s L18   |   2/0 2p 190s L17 
15 Echo Cliffs           3/0 8p 170s L18   |   4/2 5p 222s L19   |   3/0 5p 199s L18 
16 The Rockfall          2/0 3p  96s L19   |   2/1 4p 111s L19   |   3/0 0p  92s L19 
17 Deep Gorge            2/0 8p 196s L20   |   9/4 7p 249s L21   |   4/1 2p 208s L21 
18 Carrot Stronghold     2/0 10p 235s L21 +7  |   5/3 10p 265s L23 +3  |   2/1 9p 302s L22 +3
19 Wet Fields            2/1 8p 146s L23   |   1/0 2p 201s L23   |   1/0 1p 148s L22 
20 Flooded Village       1/0 8p 145s L24   |   1/0 4p 213s L24   |   2/1 4p 158s L24 
21 Spear Hills           1/0 7p 188s L24   |   2/1 6p 273s L26   |   1/0 1p 168s L25 
22 Eye of the Storm      1/0 3p  79s L25   |   1/0 0p  83s L27   |   1/0 2p  69s L25 
23 Broken Watchtowers    5/3 2p 137s L28   |   1/0 2p 191s L28   |   1/0 2p 160s L26 
24 Pepper Barracks       1/0 9p 127s L29 +5  |   1/0 9p 259s L29 +6  |   2/0 12p 191s L28 +6
25 Moonlit Approach      1/0 3p 107s L30   |   1/0 2p 170s L30   |   1/0 8p 118s L28 
26 The Dungeons          1/0 2p 105s L31   |   2/1 0p 182s L31   |   1/0 3p 165s L29 
27 Captains' Court       1/0 2p 139s L32   |   1/0 2p 194s L32   |   4/2 7p 172s L32 
28 Outer Wall            1/0 1p  64s L33   |   1/0 1p  93s L33   |   1/0 1p  82s L33 
29 Inner Keep            1/0 1p 185s L34   |   1/0 3p 218s L34   |   2/1 1p 233s L35 
30 Overlord's Hall       1/0 13p 208s L35 +10  |   1/0 10p 223s L35 +6  |   1/0 11p 292s L36 +6

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 3 3 2
 1 The Broken Bridge     1/0 3p 219s L 2   |   1/0 3p 200s L 2   |   1/0 4p 191s L 2 
 2 Date Palm Groves      5/2 0p 147s L 6   |   3/1 2p 165s L 5   |   2/0 5p 225s L 4 
 3 Reed Marsh            1/0 1p 143s L 7   |   1/0 3p 122s L 6   |   1/0 3p 179s L 5 
 4 The Old Mill          1/0 1p  77s L 8   |   1/0 3p 101s L 7   |   2/0 1p 117s L 6 
 5 Orchard Maze          1/0 2p 165s L 8   |   1/0 1p 199s L 8   |   2/0 2p 268s L 7 
 6 Melon Camp            2/0 12p 245s L 9 +8  |   3/0 21p 482s L 9 +15  |   4/0 22p 474s L10 +15
 7 Shifting Sands        2/0 5p 126s L10   |   3/1 3p 138s L11   |   1/0 6p 142s L10 
 8 Lost Caravan          3/0 3p 142s L11   |   1/0 5p 114s L11   |   7/3 3p 135s L12 
 9 Bandit Hideout        2/0 5p 155s L12   |   2/0 4p 163s L12   |   1/0 9p 168s L12 
10 Sandstorm Pit         3/0 3p  88s L13   |   4/0 2p  93s L13   |   4/1 1p  90s L13 
11 Buried Road           4/1 8p 192s L15   |   3/0 1p 222s L14   |   3/0 5p 182s L14 
12 Citrus Fort           1/0 9p 168s L15 +3  |   2/0 5p 245s L15 +1  |   2/0 8p 254s L15 +3
13 Canyon Mouth          3/0 7p 112s L16   |   4/0 0p 134s L16   |   7/3 4p 129s L17 
14 Quarry Prisoners      5/1 6p 121s L17   |   3/0 4p 194s L17   |   5/3 6p 143s L19 
15 Echo Cliffs           2/0 5p 166s L18   |   3/0 2p 231s L18   |   2/1 4p 174s L20 
16 The Rockfall          3/1 8p 111s L20   |   3/0 0p 135s L19   |   2/1 5p 153s L20 
17 Deep Gorge            4/2 2p 106s L21   |   3/0 0p 286s L20   |   2/1 0p 163s L21 
18 Carrot Stronghold     1/0 10p 143s L21 +2  |   3/0 7p 384s L21 +1  |   4/2 12p 261s L22 +4
19 Wet Fields            1/0 6p 137s L22   |   1/0 2p 214s L22   |   8/5 9p 143s L24 
20 Flooded Village       1/0 3p 109s L23   |   1/0 0p 153s L23   |   2/1 4p 150s L26 
21 Spear Hills           1/0 9p 155s L24   |   1/0 2p 196s L24   |   4/2 7p 157s L28 
22 Eye of the Storm      1/0 4p  74s L25   |   1/0 0p 127s L25   |   2/1 4p  75s L29 
23 Broken Watchtowers    1/0 10p 165s L26   |   2/1 10p 240s L27   |   1/0 5p 169s L29 
24 Pepper Barracks       2/0 17p 213s L28 +6  |   1/0 9p 138s L27 +5  |   4/2 14p 131s L31 +5
25 Moonlit Approach      4/2 5p 124s L31   |   4/2 3p 180s L30   |   1/0 2p  99s L31 
26 The Dungeons          1/0 10p 179s L32   |   4/2 6p 242s L32   |   1/0 6p 134s L32 
27 Captains' Court      11/7 6p 217s L35   |  22/14 8p 208s L37   |   1/0 5p 125s L33 
28 Outer Wall            2/1 3p  97s L36   |   1/0 0p  95s L37   |   2/1 1p  64s L34 
29 Inner Keep            8/5 6p 242s L38   |   1/0 0p 253s L38   |   4/2 7p 148s L36 
30 Overlord's Hall       2/1 16p 329s L39 +8  |   2/1 15p 344s L38 +5  |   1/0 9p 232s L37 +5

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 5 1 1
 1 The Broken Bridge     3/2 0p 115s L 3   |   5/4 1p 120s L 3   |   2/1 3p 198s L 2 
 2 Date Palm Groves      2/1 6p 156s L 5   |   2/1 6p 169s L 5   |   2/0 2p 176s L 4 
 3 Reed Marsh            2/1 5p 171s L 6   |   1/0 4p 159s L 6   |   1/0 0p 137s L 5 
 4 The Old Mill          1/0 4p 129s L 7   |   1/0 0p 142s L 6   |   2/0 0p  91s L 6 
 5 Orchard Maze          1/0 5p 246s L 8   |   2/0 0p 311s L 8   |   2/0 0p 179s L 8 
 6 Melon Camp            3/0 14p 280s L 9 +4  |   3/0 6p 235s L10   |   3/0 8p 285s L 9 
 7 Shifting Sands        2/0 6p 133s L10   |   4/2 2p 143s L11   |   2/0 1p 136s L10 
 8 Lost Caravan          2/0 10p 172s L11   |   1/0 3p 121s L12   |   2/0 6p 197s L11 
 9 Bandit Hideout        2/0 6p 197s L12   |   1/0 5p 200s L12   |   2/0 1p 186s L12 
10 Sandstorm Pit         3/0 5p  94s L13   |   3/0 3p 134s L13   |   3/0 1p 120s L13 
11 Buried Road           2/0 7p 171s L14   |   4/1 3p 264s L15   |   3/0 1p 238s L14 
12 Citrus Fort           2/0 12p 230s L15 +4  |   1/0 5p 261s L15 +1  |   2/0 7p 310s L15 
13 Canyon Mouth          4/0 6p 106s L16   |   3/0 3p 147s L16   |   3/0 2p  91s L16 
14 Quarry Prisoners      3/0 8p 194s L17   |   3/0 1p 216s L17   |   2/0 0p 118s L17 
15 Echo Cliffs           6/3 8p 147s L20   |   3/0 7p 188s L18   |   2/0 3p 145s L18 
16 The Rockfall          4/2 7p 126s L21   |   3/1 0p  96s L19   |   2/0 1p  81s L19 
17 Deep Gorge            2/1 12p 174s L22   |   3/0 8p 205s L20   |   3/0 2p 162s L20 
18 Carrot Stronghold     4/2 15p 217s L22 +5  |   2/0 9p 283s L21 +1  |   2/0 8p 227s L21 +1
19 Wet Fields            1/0 10p 166s L23   |   4/2 6p 167s L24   |   1/0 6p 174s L22 
20 Flooded Village       1/0 12p 166s L24   |   1/0 4p 166s L25   |   4/2 4p 178s L24 
21 Spear Hills           7/4 7p  97s L27   |   2/1 5p 191s L26   |   1/0 5p 162s L25 
22 Eye of the Storm     16/10 8p  92s L30   |   2/1 1p  97s L27   |   1/0 4p  93s L26 
23 Broken Watchtowers   19/12 9p 157s L33   |   1/0 8p 174s L28   |   1/0 5p 179s L27 
24 Pepper Barracks       2/1 17p 216s L33 +7  |   2/1 10p 237s L28 +4  |   1/0 9p 121s L27 +4
25 Moonlit Approach      1/0 7p 113s L33   |   2/1 4p 155s L29   |   7/4 9p 127s L32 
26 The Dungeons          1/0 3p 123s L34   |   2/1 3p 190s L31   |   2/1 6p 162s L33 
27 Captains' Court       1/0 4p 141s L35   |   1/0 2p 177s L32   |   4/2 5p 145s L35 
28 Outer Wall            4/2 1p  86s L36   |   1/0 1p 105s L33   |   1/0 0p 103s L35 
29 Inner Keep            1/0 6p 215s L37   |   1/0 7p 255s L34   |   1/0 3p 231s L36 
30 Overlord's Hall       1/0 15p 312s L37 +4  |   1/0 7p 298s L35 +2  |   1/0 5p 349s L37 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 1 1
 1 The Broken Bridge     3/2 9p 119s L 3   |   2/1 4p 120s L 2   |   3/2 2p 114s L 3 
 2 Date Palm Groves      7/4 3p  98s L 6   |   3/1 2p 120s L 5   |   4/2 7p 151s L 5 
 3 Reed Marsh            1/0 6p 124s L 7   |   1/0 2p 110s L 6   |   1/0 0p  88s L 6 
 4 The Old Mill          1/0 2p  82s L 8   |   1/0 2p  88s L 6   |   1/0 0p  82s L 7 
 5 Orchard Maze          1/0 3p 150s L 8   |   2/0 3p 155s L 8   |   1/0 0p 137s L 7 
 6 Melon Camp            2/0 12p 205s L10 +4  |   3/0 7p 196s L 9 +7  |   4/0 6p 209s L 9 
 7 Shifting Sands        1/0 5p 128s L10   |   2/0 0p  84s L10   |   2/0 1p  93s L10 
 8 Lost Caravan          8/4 4p 106s L12   |   3/1 2p 120s L11   |   3/0 2p 144s L11 
 9 Bandit Hideout        2/1 2p 100s L13   |   2/0 0p 145s L12   |   2/0 1p 110s L12 
10 Sandstorm Pit         4/2 0p  60s L14   |   4/1 0p  80s L13   |   2/0 0p  94s L13 
11 Buried Road           4/2 2p 143s L15   |   3/0 6p 159s L14   |   3/0 1p 168s L14 
12 Citrus Fort           1/0 7p 157s L16 +1  |   3/0 8p 233s L15 +1  |   2/0 8p 255s L15 +2
13 Canyon Mouth          1/0 3p 103s L16   |   4/0 3p 111s L16   |   4/0 5p  94s L16 
14 Quarry Prisoners      5/0 2p  94s L17   |   3/0 1p 139s L17   |   3/0 3p 129s L17 
15 Echo Cliffs           2/0 0p 120s L18   |   2/0 3p 113s L18   |   2/0 1p 132s L18 
16 The Rockfall          2/0 3p  99s L19   |   3/0 2p 113s L19   |   4/1 3p  81s L19 
17 Deep Gorge            3/0 5p 151s L20   |   4/0 4p 148s L20   |   2/0 6p 181s L20 
18 Carrot Stronghold     2/0 13p 240s L21 +6  |   2/0 11p 201s L21 +1  |   3/0 8p 287s L21 +1
19 Wet Fields            1/0 5p  83s L22   |   1/0 1p  99s L22   |   1/0 4p 132s L22 
20 Flooded Village       2/1 7p  80s L23   |   1/0 3p  93s L23   |   1/0 1p  77s L23 
21 Spear Hills           4/2 6p 101s L26   |   2/1 6p 100s L25   |   1/0 3p 118s L24 
22 Eye of the Storm     11/7 5p  49s L29   |   1/0 5p  59s L25   |   2/1 1p  52s L25 
23 Broken Watchtowers    4/2 5p  86s L30   |   1/0 5p 141s L26   |   1/0 6p 134s L26 
24 Pepper Barracks       4/2 8p  72s L32 +3  |   2/0 13p 226s L28 +6  |   2/0 10p 205s L28 +5
25 Moonlit Approach      5/3 5p  79s L33   |   1/0 2p 106s L29   |   1/0 1p  86s L29 
26 The Dungeons          1/0 1p  85s L34   |   1/0 6p 124s L30   |   1/0 5p 138s L30 
27 Captains' Court       1/0 3p 119s L34   |   1/0 3p  95s L31   |   1/0 2p 137s L31 
28 Outer Wall            2/1 0p  68s L35   |   1/0 3p  52s L32   |   1/0 1p  77s L32 
29 Inner Keep            1/0 2p 156s L36   |   1/0 3p 110s L33   |   1/0 5p 149s L33 
30 Overlord's Hall       1/0 6p 185s L37 +1  |   2/1 9p 180s L35 +5  |   1/0 10p 200s L34 +1
```
