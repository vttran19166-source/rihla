# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, carries and uses its best gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**In 0.29.0, with raiders of its own for every map and groups that work together:** about as hard as 0.25.0, only different. 40 stories were played with each version (all five classes, slow and normal players). For one story, on average:

| | 0.25.0 | 0.29.0 |
|---|---|---|
| Visits | 75 | 77 |
| Lost (middle value) | 22 (16) | 23 (20) |
| Lost in the worst story | 90 | 53 |
| Lost in Green Oasis | 2.9 | 2.6 |
| Lost in Sea of Dunes | 3.8 | 4.0 |
| Lost in Red Canyon | 5.2 | 4.5 |
| Lost in Storm Plains | 6.2 | 4.8 |
| Lost in Night Citadel | 4.2 | 6.6 |
| New maps of Dunes and Canyon beaten without an older visit or a loss | 15% | 16% |

All 1,200 maps were beaten in 0.29.0, all but two in 0.25.0. Chance alone moves the lost maps of a story by two or three. The 15 stories of the table below were unlucky ones: 61 to 148 visits (on average 84), of which 28 are lost.

**Comparing map by map** says more with less playing: the same hero, as it stood before each map in one story of 0.25.0, plays the map 16 times in both versions. Won, out of 400 for each region:

| | 0.25.0 | 0.29.0 |
|---|---|---|
| Green Oasis | 55% | 51% |
| Sea of Dunes | 56% | 54% |
| Red Canyon | 72% | 70% |
| Storm Plains | 79% | 80% |
| Night Citadel | 57% | 57% |

Date Palm Groves is the second map a new player sees. Its first mix, led by the Eggplant Runner, was won in 10% of 300 games, against 26% before. Led by the Carrot Guard it is 25%.

To get there, raiders of Sea of Dunes and Red Canyon got a little less health and damage (their new mixes are harder), and the first map hurts a little less because tomatoes jump now.

**A hero with old armor can get stuck** with the old raiders and the new ones: one Assassin came to Moonlit Approach at level 28 with armor of level 3 to 21 and won 4 of 16 games there with the old raiders, none of 16 with the new ones. The bot does not look for better armor; a person would.

**In 0.25.0, with one gadget for each map:** the 30 maps took 59 to 103 visits (on average 75; 0.23.0: 69), of which about 20 are lost (0.23.0: 16). All 450 maps were beaten. The most for one map was 22 visits: a normal Heavy Swordsman at Captains' Court. Lost maps per story: Swordsman 23, Archer 16, Heavy Swordsman 25, Support 22, Assassin 15.

30 stories were played with three gadgets that cost nothing and 30 with one stronger gadget that takes stamina, each pair with the same start. For one story, on average:

| | Three gadgets (0.23.0) | One (0.25.0) |
|---|---|---|
| Visits | 66 | 73 |
| Lost, all players | 13 | 19 |
| Lost, slow player | 17 | 26 |
| Lost, normal player | 13 | 20 |
| Lost, quick player | 9 | 10 |

So the story is somewhat harder, mostly for players who dodge little, in every region but the first; the difference is about twice what chance makes. This was left as it is: the owner wants fewer things to attack with, and that growing stays necessary. The bot uses its gadget as soon as it can and cannot run through raiders with the boots, slip away in the bush or save the whistle for a leader, so a person gets more out of it.

**In 0.30.0, with big moments for fifteen types and five types that are hard to get:** the 15 stories (all classes, slow, normal and quick) took 53 to 91 visits (on average 68), of which about 15 are lost. The same stories in 0.29.0 took 84 visits, 28 of them lost, but those were unlucky ones: 40 stories gave 77 and 23. So the game is a little easier than in 0.29.0 for a bot that uses what its weapon can do, and close to 0.25.0 (75 visits, 20 lost). All 450 maps were beaten, the most for one map was 11 visits. One set of stories differs much from the next, so small differences say little.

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

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 | 0.15.0 | 0.19.0 | 0.23.0 | 0.25.0 | 0.29.0 |
|---|---|---|---|---|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 9 | 19 | 9 | 31 | 23 | 18 |
| Archer | 10 | 6 | 11 | 10 | 9 | 10 | 22 | 11 | 16 | 38 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 4 | 6 | 7 | 13 | 25 | 35 |
| Support | 9 | 6 | 10 | 23 | 11 | 8 | 15 | 15 | 22 | 24 |
| Assassin | 11 | 10 | 9 | 7 | 11 | 15 | 20 | 11 | 15 | 26 |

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
 2 Date Palm Groves      2/0 5p 124s L 4   |   3/1 6p 112s L 5   |   1/0 7p 153s L 4 
 3 Reed Marsh            4/2 9p 118s L 6   |   1/0 2p  91s L 6   |   1/0 1p 102s L 5 
 4 The Old Mill          4/2 5p  82s L 8   |   1/0 1p  87s L 6   |   2/0 2p  79s L 7 
 5 Orchard Maze          1/0 3p 141s L 9   |   2/0 11p 153s L 8   |   2/1 6p 205s L 8 
 6 Melon Camp            2/1 10p 174s L10 +6  |   3/0 11p 219s L 9 +9  |   3/0 10p 223s L 9 +3
 7 Shifting Sands        5/3 3p 102s L11   |   5/2 4p 113s L11   |   3/1 5p 107s L11 
 8 Lost Caravan          1/0 10p 153s L12   |   1/0 6p 183s L12   |   1/0 4p 165s L11 
 9 Bandit Hideout       10/6 8p 147s L14   |   2/1 6p 154s L12   |   2/0 6p 185s L12 
10 Sandstorm Pit         1/0 4p  72s L15   |   4/1 3p  80s L13   |   3/0 2p  81s L13 
11 Buried Road           1/0 5p 163s L15   |   2/0 4p 186s L14   |   4/1 5p 180s L15 
12 Citrus Fort           1/0 9p 208s L15 +3  |   2/0 8p 211s L15 +2  |   1/0 9p 167s L15 +2
13 Canyon Mouth          2/0 7p  96s L16   |   3/0 2p  97s L16   |   3/0 2p  86s L16 
14 Quarry Prisoners      6/2 1p 102s L18   |   3/0 3p 113s L17   |   3/0 0p  97s L17 
15 Echo Cliffs           1/0 5p 149s L18   |   3/0 7p 147s L18   |   5/2 8p 135s L19 
16 The Rockfall          3/0 2p  74s L19   |   3/1 2p  79s L19   |   1/0 1p  68s L20 
17 Deep Gorge            7/2 5p 130s L21   |   8/3 12p 190s L21   |   4/2 4p 108s L21 
18 Carrot Stronghold     1/0 8p 167s L22 +4  |   2/1 8p 174s L22 +2  |   1/0 7p 146s L21 +1
19 Wet Fields            1/0 6p 129s L23   |   1/0 6p 118s L23   |   2/1 7p 136s L23 
20 Flooded Village       2/1 2p 120s L24   |   1/0 1p 115s L24   |   1/0 10p 125s L23 
21 Spear Hills           2/1 3p 149s L26   |   2/1 6p 147s L25   |   5/3 5p 127s L26 
22 Eye of the Storm      1/0 1p  74s L26   |   1/0 2p  71s L26   |   1/0 1p  62s L27 
23 Broken Watchtowers    7/4 2p 128s L29   |   1/0 5p 177s L27   |   1/0 2p 121s L28 
24 Pepper Barracks       1/0 7p 135s L30 +3  |   1/0 10p 167s L28 +5  |   2/1 8p 124s L29 +2
25 Moonlit Approach      1/0 2p 126s L31   |   2/1 4p 100s L29   |   1/0 0p  94s L30 
26 The Dungeons          1/0 1p 143s L32   |   1/0 0p 127s L30   |   1/0 3p 115s L31 
27 Captains' Court       1/0 2p 136s L33   |   1/0 3p 139s L31   |   1/0 4p 107s L32 
28 Outer Wall            1/0 0p  82s L33   |   2/1 1p  51s L32   |   4/2 2p  49s L34 
29 Inner Keep            1/0 4p 192s L34   |   1/0 4p 163s L34   |   2/1 1p 116s L36 
30 Overlord's Hall       1/0 12p 249s L35 +1  |   1/0 8p 180s L34 +1  |   2/1 6p 136s L37 +3

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 8 2 3
 1 The Broken Bridge     1/0 6p 247s L 2   |   2/1 6p 250s L 2   |   2/1 0p 134s L 3 
 2 Date Palm Groves      2/0 4p 186s L 4   |   2/0 6p 223s L 4   |   2/1 0p 184s L 4 
 3 Reed Marsh            2/1 4p 198s L 6   |   1/0 2p 163s L 5   |   1/0 0p 162s L 5 
 4 The Old Mill          1/0 3p 100s L 7   |   2/0 4p  88s L 6   |   2/0 1p  80s L 6 
 5 Orchard Maze          4/2 3p 205s L 9   |   3/1 4p 188s L 8   |   2/0 0p 217s L 7 
 6 Melon Camp            1/0 9p 245s L10 +6  |   3/0 5p 206s L 9 +2  |   4/0 5p 210s L 9 +1
 7 Shifting Sands        4/2 3p 139s L11   |   2/0 1p 119s L10   |   2/0 1p 135s L10 
 8 Lost Caravan          1/0 1p 230s L11   |   2/0 4p 212s L11   |   5/2 1p 207s L12 
 9 Bandit Hideout        3/1 5p 190s L12   |   2/0 5p 189s L12   |   8/5 1p 156s L14 
10 Sandstorm Pit         5/2 1p  70s L14   |   2/0 4p 107s L13   |   8/5 0p  81s L15 
11 Buried Road           1/0 2p 255s L15   |   3/0 2p 220s L14   |   2/1 1p 213s L16 
12 Citrus Fort           1/0 9p 164s L15 +4  |   3/0 8p 180s L15 +1  |   4/2 7p 206s L16 +3
13 Canyon Mouth          3/0 3p 136s L16   |   3/0 2p 150s L16   |   1/0 1p 127s L17 
14 Quarry Prisoners      3/0 4p 171s L17   |   3/0 1p 176s L17   |   2/1 2p 149s L17 
15 Echo Cliffs          12/7 6p 164s L20   |   5/2 1p 152s L19   |   2/0 7p 227s L18 
16 The Rockfall          1/0 2p  95s L21   |   1/0 0p  83s L19   |   3/0 2p  84s L19 
17 Deep Gorge            7/4 8p 201s L23   |   8/3 5p 206s L22   |   3/0 8p 211s L20 
18 Carrot Stronghold     5/3 15p 223s L24 +7  |   2/1 12p 255s L22 +5  |   2/0 10p 248s L21 +3
19 Wet Fields           22/14 4p 145s L29   |   1/0 6p 171s L23   |   2/1 6p 189s L22 
20 Flooded Village       1/0 3p 138s L29   |   1/0 4p 158s L24   |   1/0 3p 142s L23 
21 Spear Hills          19/12 7p 112s L33   |   1/0 8p 226s L25   |   1/0 4p 178s L24 
22 Eye of the Storm      5/3 3p  53s L34   |   1/0 7p 103s L25   |   1/0 2p  63s L25 
23 Broken Watchtowers    4/2 4p 139s L36   |   4/2 6p 194s L28   |   1/0 0p 162s L26 
24 Pepper Barracks       7/4 4p  53s L37 +4  |   1/0 10p 165s L29 +5  |   3/1 13p 206s L28 +8
25 Moonlit Approach     22/14 7p 128s L39   |  10/6 6p 120s L32   |   1/0 7p 158s L29 
26 The Dungeons          1/0 0p 138s L39   |   1/0 0p 144s L33   |   2/1 0p 175s L31 
27 Captains' Court       1/0 5p 151s L40   |   2/1 8p 164s L34   |   1/0 3p 180s L32 
28 Outer Wall            7/4 3p  72s L41   |   1/0 3p  61s L35   |   1/0 1p  75s L33 
29 Inner Keep            1/0 4p 198s L42   |   1/0 8p 226s L36   |   1/0 5p 215s L34 
30 Overlord's Hall       1/0 14p 226s L42 +5  |   2/1 16p 269s L37 +14  |   1/0 12p 238s L35 +8

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 5 2 7
 1 The Broken Bridge     1/0 5p 186s L 2   |   1/0 2p 178s L 2   |   1/0 4p 186s L 2 
 2 Date Palm Groves      5/2 9p 171s L 5   |   2/0 5p 262s L 4   |   2/0 5p 204s L 4 
 3 Reed Marsh            2/1 5p 198s L 7   |   1/0 10p 270s L 5   |   1/0 3p 150s L 5 
 4 The Old Mill          1/0 4p 111s L 7   |   2/0 3p 131s L 7   |   2/0 0p  84s L 7 
 5 Orchard Maze          2/1 6p 265s L 9   |   1/0 8p 302s L 7   |   1/0 5p 196s L 7 
 6 Melon Camp            1/0 21p 319s L10 +16  |   4/0 24p 623s L10 +16  |   3/0 4p 165s L 9 +2
 7 Shifting Sands        4/2 6p 102s L11   |   4/2 2p 142s L11   |   3/0 4p  85s L10 
 8 Lost Caravan          4/2 3p 199s L12   |   1/0 2p 201s L12   |   2/0 1p 135s L11 
 9 Bandit Hideout        1/0 6p 197s L13   |   5/3 10p 220s L13   |   6/3 2p  89s L13 
10 Sandstorm Pit         2/1 4p 138s L13   |   2/1 3p  89s L14   |   1/0 1p  75s L14 
11 Buried Road           2/0 6p 270s L14   |   1/0 6p 279s L14   |   2/1 3p 203s L14 
12 Citrus Fort           3/0 12p 366s L15 +7  |   2/0 10p 289s L15 +6  |   3/0 7p 185s L15 +2
13 Canyon Mouth          3/0 4p 160s L16   |   3/0 5p 135s L16   |   2/0 2p 122s L16 
14 Quarry Prisoners      5/1 3p 169s L17   |   3/0 3p 177s L17   |   3/0 1p 142s L17 
15 Echo Cliffs           8/4 4p 152s L20   |   5/2 8p 207s L19   |   3/1 8p 185s L19 
16 The Rockfall          1/0 2p  99s L21   |   2/1 2p  97s L19   |   1/0 0p 106s L19 
17 Deep Gorge            5/3 10p 213s L22   |  12/6 7p 225s L22   |   5/1 11p 240s L21 
18 Carrot Stronghold     1/0 10p 262s L22 +5  |   1/0 7p 228s L23 +2  |   1/0 12p 321s L21 +5
19 Wet Fields            1/0 2p 173s L23   |   1/0 4p 190s L24   |   1/0 3p 194s L22 
20 Flooded Village       4/2 3p 168s L26   |   1/0 2p 157s L24   |   1/0 1p 185s L23 
21 Spear Hills          25/16 6p 158s L33   |   1/0 5p 171s L25   |   1/0 9p 230s L24 
22 Eye of the Storm      1/0 4p  77s L33   |   1/0 1p  82s L26   |   4/2 3p  81s L26 
23 Broken Watchtowers    2/1 6p 166s L34   |   2/1 0p 151s L28   |   1/0 6p 201s L27 
24 Pepper Barracks       8/5 7p 156s L36 +2  |   2/1 12p 157s L29 +5  |   1/0 14p 176s L27 +8
25 Moonlit Approach      1/0 7p 124s L36   |   1/0 8p 152s L30   |   1/0 10p 170s L28 
26 The Dungeons          1/0 4p 119s L36   |   1/0 6p 163s L31   |   7/4 8p 164s L32 
27 Captains' Court       4/2 5p 140s L37   |   1/0 5p 210s L32   |   1/0 7p 188s L33 
28 Outer Wall            2/1 6p  74s L38   |   1/0 3p  97s L33   |  16/10 5p  83s L35 
29 Inner Keep            1/0 6p 201s L38   |   1/0 3p 213s L34   |  32/21 12p 223s L40 
30 Overlord's Hall       1/0 18p 324s L39 +7  |   1/0 14p 349s L35 +5  |   1/0 5p 308s L40 

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 1 7
 1 The Broken Bridge     3/2 1p 105s L 3   |   2/1 4p 197s L 2   |   3/2 1p 125s L 3 
 2 Date Palm Groves      4/2 0p 139s L 6   |   2/0 3p 143s L 4   |   2/1 1p 172s L 4 
 3 Reed Marsh            1/0 2p 117s L 7   |   1/0 4p 138s L 6   |   1/0 0p 155s L 6 
 4 The Old Mill          1/0 2p  88s L 7   |   1/0 1p  89s L 6   |   1/0 0p 167s L 6 
 5 Orchard Maze          1/0 2p 191s L 8   |   2/0 3p 233s L 8   |   3/0 1p 272s L 8 
 6 Melon Camp            3/0 7p 250s L 9 +1  |   3/0 11p 311s L 9 +3  |   3/0 7p 486s L 9 +3
 7 Shifting Sands        2/0 2p 131s L10   |   5/2 5p 134s L11   |   3/1 6p 161s L10 
 8 Lost Caravan          3/0 6p 198s L11   |   1/0 0p 186s L12   |   3/1 4p 239s L11 
 9 Bandit Hideout        2/0 5p 255s L12   |   1/0 4p 190s L12   |   3/1 6p 212s L12 
10 Sandstorm Pit         3/0 4p 129s L13   |   2/0 0p 102s L13   |   2/0 1p 105s L13 
11 Buried Road           3/0 3p 146s L14   |   2/0 3p 270s L14   |   3/0 3p 296s L14 
12 Citrus Fort           2/0 5p 139s L15   |   3/0 12p 329s L15 +7  |   3/0 11p 306s L15 +3
13 Canyon Mouth          2/0 3p 100s L16   |   6/3 2p 172s L17   |   3/0 5p 184s L16 
14 Quarry Prisoners      4/0 5p 126s L17   |   5/3 3p 246s L18   |   6/2 2p 218s L18 
15 Echo Cliffs           2/0 3p 148s L18   |   1/0 8p 122s L19   |  16/10 9p 271s L21 
16 The Rockfall          3/0 3p  66s L19   |   2/1 2p  65s L19   |   1/0 2p 127s L21 
17 Deep Gorge            2/0 5p 159s L20   |   6/3 1p 149s L21   |  32/21 3p 120s L25 
18 Carrot Stronghold     3/0 7p 201s L21   |   4/2 9p 204s L22 +1  |   1/0 5p 193s L25 
19 Wet Fields            1/0 4p 139s L22   |   1/0 4p 159s L23   |   1/0 0p 121s L26 
20 Flooded Village       1/0 2p 133s L23   |   1/0 4p 146s L24   |   1/0 5p 116s L27 
21 Spear Hills           1/0 1p 152s L24   |   1/0 2p 182s L25   |   2/1 7p 148s L28 
22 Eye of the Storm      4/2 1p  67s L26   |   1/0 2p  91s L26   |   1/0 1p  72s L29 
23 Broken Watchtowers    1/0 4p 160s L28   |   1/0 3p 206s L27   |   1/0 4p 167s L29 
24 Pepper Barracks       1/0 12p 196s L29 +6  |   1/0 9p 227s L28 +2  |   1/0 6p 154s L30 
25 Moonlit Approach      8/5 7p 152s L32   |   1/0 5p 138s L29   |   1/0 3p 133s L31 
26 The Dungeons          1/0 4p 169s L33   |   1/0 0p 170s L30   |   1/0 1p 143s L32 
27 Captains' Court       2/1 6p 187s L34   |   1/0 7p 172s L31   |   4/2 3p 152s L34 
28 Outer Wall            2/1 0p  75s L35   |   1/0 2p  83s L32   |   2/1 2p  70s L35 
29 Inner Keep            1/0 6p 199s L36   |   1/0 9p 210s L33   |   2/1 2p 200s L36 
30 Overlord's Hall       1/0 7p 249s L37 +1  |   1/0 9p 307s L34 +3  |   1/0 5p 269s L37 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 3 2 1
 1 The Broken Bridge     3/2 9p 111s L 2   |   2/1 4p 116s L 2   |   2/1 6p 151s L 2 
 2 Date Palm Groves      3/1 7p 140s L 5   |   3/1 8p 142s L 5   |   2/0 5p 147s L 4 
 3 Reed Marsh            2/1 5p 138s L 6   |   2/1 4p 152s L 6   |   1/0 0p 126s L 5 
 4 The Old Mill          1/0 4p 108s L 7   |   1/0 4p 102s L 7   |   2/0 0p  91s L 6 
 5 Orchard Maze          4/2 7p 143s L 9   |   4/2 4p 149s L 9   |   2/0 2p 182s L 8 
 6 Melon Camp            1/0 11p 185s L 9 +10  |   1/0 9p 246s L10 +9  |   3/0 9p 279s L 9 +2
 7 Shifting Sands        3/1 5p 107s L11   |   1/0 3p  92s L10   |   2/0 6p 129s L10 
 8 Lost Caravan          4/2 1p 125s L12   |   4/1 2p 127s L11   |   3/0 1p 141s L11 
 9 Bandit Hideout        1/0 3p 132s L12   |   2/0 1p 154s L12   |   3/1 4p 135s L13 
10 Sandstorm Pit         2/0 2p  81s L13   |   2/0 0p  87s L13   |   1/0 1p  76s L13 
11 Buried Road           2/0 2p 169s L14   |   3/0 0p 182s L14   |   3/0 3p 138s L14 
12 Citrus Fort           2/0 15p 282s L15 +8  |   3/0 6p 136s L15 +1  |   3/0 5p 159s L15 +1
13 Canyon Mouth          4/0 1p  89s L16   |   3/0 0p  91s L16   |   3/0 1p  90s L16 
14 Quarry Prisoners      3/0 2p 122s L17   |   3/0 2p 116s L17   |   3/0 0p 101s L17 
15 Echo Cliffs           4/0 7p 143s L18   |   6/3 5p 108s L20   |   2/0 3p 133s L18 
16 The Rockfall          5/2 3p 104s L20   |   1/0 0p  90s L20   |   3/1 2p 102s L19 
17 Deep Gorge           13/8 12p 205s L23   |   7/4 8p 141s L22   |   3/0 3p 136s L20 
18 Carrot Stronghold    10/6 11p 234s L24 +5  |   5/3 9p 178s L23 +3  |   2/0 10p 150s L21 +1
19 Wet Fields            1/0 4p 125s L25   |   4/2 9p 140s L25   |   1/0 3p 112s L22 
20 Flooded Village       1/0 3p  92s L26   |   5/3 4p 133s L27   |   1/0 7p 113s L23 
21 Spear Hills           1/0 3p  95s L27   |   2/1 6p 160s L28   |   4/2 5p 148s L26 
22 Eye of the Storm      1/0 3p  59s L27   |   4/2 0p  66s L29   |   1/0 1p  52s L26 
23 Broken Watchtowers    1/0 6p 107s L28   |   1/0 1p 148s L30   |   1/0 3p 154s L27 
24 Pepper Barracks       2/1 11p 131s L29 +4  |   2/1 11p 206s L31 +6  |   1/0 9p 144s L28 +5
25 Moonlit Approach      2/1 8p 107s L30   |  14/9 14p 132s L34   |   4/2 10p 118s L30 
26 The Dungeons          2/1 2p 124s L32   |   1/0 5p 134s L35   |   1/0 2p 107s L31 
27 Captains' Court       1/0 7p 136s L33   |   7/4 8p 146s L37   |   1/0 3p 121s L32 
28 Outer Wall            2/1 4p  78s L34   |   1/0 3p  71s L37   |   1/0 0p  54s L33 
29 Inner Keep            2/1 10p 155s L35   |   5/3 9p 184s L38   |   1/0 4p 134s L34 
30 Overlord's Hall       1/0 10p 170s L36 +5  |   1/0 10p 273s L39 +4  |   1/0 7p 167s L35 
```
