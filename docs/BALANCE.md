# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, carries and uses its best gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**In 0.48.0, the dungeon of the day** (`npx tsx tools/daily.ts`): the story did not change. Five heroes, one of every class, saved at seven places of one story each, played ten days once each with 60% of the hits seen in time: 350 plays, 73% won, in 2 to 3 minutes for a bot that knows the way (a person needs longer). The fastest win took 76 seconds.

| Saved after map | 3 | 6 | 9 | 12 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| Level of the hero (middle) | 6 | 9 | 12 | 15 | 21 | 28 | 38 |
| Won | 44% | 46% | 76% | 96% | 96% | 88% | 66% |
| Seconds of a win (middle) | 212 | 166 | 178 | 164 | 143 | 146 | 146 |

By class from 65% (Support) to 78% (Archer). The days differ a lot, from 31% ("Fierce raiders" with captains) to 100%. Raiders of the full level of the hero were far too strong: 24% of 210 plays won.

Measured again with the ten weapons of 0.44.0 (six days, 210 plays): 81% won; after map 3 40%, 6 57%, 9 93%, 12 to 24 100%, 30 80%. The Archer saved after map 30 lost all six: level 38, but with a bow of level 25 and most armor of level 2 to 24. Raiders follow the level of the hero, not the gear.

**In 0.46.0, with the dry oasis** (measured before the ten weapons and the people of 0.44.0 and 0.45.0 came in)**:** 15 stories (every class, slow, normal and quick) took 76 visits on average, of which 18 were lost, against 75 and 17 in 0.40.0. That is within chance: the gifts of the oasis do not make the story shorter. All maps were beaten. The bot builds whatever it can pay and takes half of the piles of wood that it passed by.

How far the oasis is, for two normal players (Swordsman and Heavy Swordsman):

| After map | Levels of 18 | Visits |
|---|---|---|
| 5 | 3, 3 | 8, 8 |
| 10 | 8, 8 | 26, 23 |
| 15 | 10, 10 | 45, 36 |
| 20 | 15, 15 | 61, 48 |
| 25 | 16, 17 | 68, 55 |
| 30 | 18, 18 | 76, 60 |

Wood is what runs out. Seeds and water are left over, and the shop turns them into wood. In the middle of the journey it is the number of beaten maps that one waits for (`from` and `step` in `content/oasis.ts`).

**In 0.45.0, with the road guide and the lost traveler:** as hard as before. 15 stories took 75 visits on average, of which 16 were lost, against 75 and 17 in 0.40.0, and all maps were beaten. The bot takes the right door seven times in ten and always brings the right thing. The 90 seconds with the traveler do not show in the result. Together with the ten weapons of 0.44.0, six Swordsman stories each: 66 visits and 17 times standing up again with ten words, against 75 and 17 without the guide and the traveler, which is within chance.

**In 0.41.0, with more rooms from 4 stars on:** seven maps from The Broken Bridge to Echo Cliffs, 30 plays each with the same heroes (saved 8 maps further on for 4 stars, 14 for 8), 60% or 85% of the hits seen in time:

| | 0.40.0 | 0.41.0 |
|---|---|---|
| 4 ★, won | 143 of 210 | 140 of 210 |
| 4 ★, seconds for a map that was won | 150 | 170 |
| 8 ★, won | 55 of 210 | 47 of 210 |
| 8 ★, seconds, first four maps | 139 | 174 |

The story without stars did not change.

**In 0.40.0, with the gatekeeper, the treasure keeper and the merchant:** 15 stories (every class, slow, normal and quick) took 75 visits on average, of which 17 were lost, against 78 and 20 with the dungeon maps alone. That is within chance. All maps were beaten. The bot answers the gatekeeper at once, picks the right chest seven times in ten, and buys nothing from the merchant. The treasure keeper replaces the chest of a side room by three items (one after a wrong choice). The merchant takes gold out of the game: his first price is 1.5 times that of the camp, and the lowest one can reach is 0.83 or 1.0 times (`content/market.ts`).

**In 0.39.0, with weapons of later maps for harder play:** the story itself did not change. The 15 stories of `npm run balance` are the same as in 0.37.0, line by line, because the bot plays without challenges and nothing is added there. What a harder visit adds, from 120,000 finds for each region and step: with one step (4 stars, or Hard) 3.7% of all weapons and armor are such an early type, about 1.1% to 1.3% one of the own class; with two steps also 3.7%, 1.2% to 1.5% of the own class. With 28 finds on a visit that is one early weapon each time, and one for the own class on about every third visit. On its own map a rare type of the own class is 7% of the finds on an ordinary map.

**The endless dungeon, 0.47.0.** `npx tsx tools/deep.ts` lets a bot that sees 60% of the hits in time go down from the deepest start it has, three times with each class after every third map. When it is badly hurt it takes bread, otherwise one of the two lasting things:

| After map | Level | Starts at floor | Lost at floor, half of all | From, to | Minutes | XP a minute, middle |
|---|---|---|---|---|---|---|
| 3 | 6 to 7 | 1 | 7 | 3 to 8 | 13 | 117 |
| 6 | 9 to 10 | 6 | 9 | 7 to 13 | 9 | 145 |
| 9 | 12 to 13 | 6 | 14 | 8 to 16 | 12 | 238 |
| 12 | 15 to 15 | 11 | 17 | 13 to 23 | 10 | 369 |
| 15 | 18 to 19 | 11 | 22 | 17 to 24 | 14 | 537 |
| 18 | 21 to 21 | 16 | 23 | 16 to 32 | 10 | 660 |
| 21 | 23 to 28 | 16 | 28 | 18 to 32 | 16 | 557 |
| 24 | 27 to 30 | 21 | 32 | 23 to 33 | 14 | 655 |
| 27 | 31 to 33 | 21 | 32 | 23 to 35 | 14 | 524 |
| 30 | 35 to 39 | 26 | 36 | 33 to 37 | 9 | 493 |

A hero gets to about the own level, or a few floors below it, so there is always a deeper floor to grow for. Floor 32, three captains with a rule that makes them harder, stops many. How deep people get is not known yet. With the full experience of a map the dungeon gave two to four times as much in a minute as the map just beaten in Sea of Dunes and Red Canyon; with 22% it is about the same there and mostly less elsewhere, so older maps and quests stay the way to the next level. Finds in a minute are about those of a map. Nothing on the maps of the story was changed for it. All fifteen whole stories played again came out the same: 1228 visits and 312 lost, 1191 and 309 in the table below.

**Challenges from 4 stars on are much harder in 0.39.0,** because they bring those weapons. Before, a hero of level 2 won The Broken Bridge with 8 stars 16 times out of 16. Now four classes (no Support), saved at eight places of one story each, played The Broken Bridge, Melon Camp and Citrus Fort 8 times with each choice of twists, with 60% of the hits seen in time. Won, by the level of the hero compared with the level the challenge window names:

| | 4 ★ | 8 ★ |
|---|---|---|
| 4 or more levels too low | 9% of 256 | 2% of 304 |
| 1 to 3 levels too low | 47% of 192 | 27% of 104 |
| At that level, up to 3 above | 83% of 288 | 46% of 96 |
| 4 or more levels above | 97% of 416 | 89% of 72 |

**In 0.37.0, with maps like dungeons (about half more rooms, dead ends, locked doors):** about as hard as 0.35.0, and a map takes a little longer. The same heroes, saved before each map of one story, played every map in both versions, 180 plays each:

| | 0.35.0 | 0.37.0 |
|---|---|---|
| Won | 66% | 72% |
| Seconds for a map | 168 | 179 |
| Experience, in levels | 0.57 | 0.61 |
| Gold | 4,451 | 3,855 |
| Items | 32 | 28 |

For this, a raider on the way gives 80% of the rewards of one in a wave (`longRoad`, before 60%). Whole stories, 15 with each version, the new ones already with the Carrot Chieftain of 0.36.0: 79 visits instead of 68, 21 of them lost instead of 15. All of the difference comes from two unlucky Assassins, who needed 143 and 122 visits; the other four classes lose 15 maps a story, as before. Played map by map from the same start, the Assassin wins 68% of 270 games, against 62% before. No map stayed closed.

**The bot knows the way, a person does not.** A walker who goes into every branch until the gate is found needs about 415 steps instead of 159, 2.6 times as many. So the real time for a map grows more than the bot's 7%.

**In 0.36.0, with the Carrot Chieftain who has to fall into pits:** the same heroes, as the bot had them before Carrot Stronghold, played the map 12 times in each version with 60% of the hits seen in time. Seconds of the fight, how often the hero was down, potions, falls:

| | 0.35.0 | 0.36.0 |
|---|---|---|
| Swordsman | 73 s, 0.6 down, 6.3 potions | 64 s, 0 down, 2.7 potions, 3 falls |
| Archer | 157 s, 5.2 down, 12.1 potions | 149 s, 1.5 down, 7.9 potions, 7 falls |
| Heavy Swordsman | 114 s, 2.2 down, 8.6 potions | 149 s, 1.0 down, 6.5 potions, 7 falls |

About as long, and somewhat milder for a bot that needs 3 seconds to answer and is right in three of four. With only guessed answers: Swordsman (35% of hits seen) 86 s and 2.0 down, Archer 200 s and 3.5 down; whoever reached him won every time. `LURE` in `content/balance.ts` sets it. His health went from 3.5 to 3.9 and his damage from 2.3 to 2.7.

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

**In 0.44.0, with ten more types (ten for every class):** the 15 stories took 64 to 115 visits (on average 77), of which about 18 are lost. The same stories in 0.41.0, before them, took 82 visits, 21 of them lost. That is within chance, so the new types change what heroes fight with and not how far they get. All 450 maps were beaten; the most for one map was 39 visits (0.41.0: 40, and one map was given up). Against one raider the ten stay within 1.6 times of the others of their class (tested). In a group the Wind fan, Sky bow and Grappling hook are among the best of theirs, the Blowpipe is the weakest: its strength is that raiders hit softer.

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

| Class | 0.8.2 | 0.9.0 | 0.10.0 | 0.11.0 | 0.13.0 | 0.15.0 | 0.19.0 | 0.23.0 | 0.25.0 | 0.29.0 | 0.37.0 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Swordsman | 14 | 13 | 17 | 10 | 9 | 19 | 9 | 31 | 23 | 18 | 20 |
| Archer | 10 | 6 | 11 | 10 | 9 | 10 | 22 | 11 | 16 | 38 | 9 |
| Heavy Swordsman | 3 | 8 | 6 | 5 | 4 | 6 | 7 | 13 | 25 | 35 | 14 |
| Support | 9 | 6 | 10 | 23 | 11 | 8 | 15 | 15 | 22 | 24 | 17 |
| Assassin | 11 | 10 | 9 | 7 | 11 | 15 | 20 | 11 | 15 | 26 | 43 |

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
days: 1 2 2
 1 The Broken Bridge     3/2 0p  71s L 3   |   1/0 3p  98s L 2   |   2/1 7p 103s L 2 
 2 Date Palm Groves      5/3 5p 146s L 6   |   2/0 10p 194s L 4   |   2/0 9p 213s L 5 
 3 Reed Marsh            1/0 7p 132s L 7   |   1/0 2p 178s L 6   |   1/0 6p 299s L 6 
 4 The Old Mill          2/1 5p  60s L 7   |   1/0 1p  83s L 6   |   1/0 2p  71s L 7 
 5 Orchard Maze          1/0 6p  97s L 8   |   3/0 1p 165s L 8   |   1/0 1p 130s L 7 
 6 Melon Camp            2/0 15p 209s L 9 +15  |   3/0 10p 235s L 9 +3  |   4/0 12p 221s L 9 +9
 7 Shifting Sands        5/2 3p  79s L11   |   2/0 6p  97s L10   |   9/5 2p  84s L11 
 8 Lost Caravan          2/1 8p 172s L12   |   3/0 5p 193s L11   |   2/1 3p 144s L12 
 9 Bandit Hideout        4/2 7p 160s L13   |   4/1 6p 204s L13   |   7/4 8p 148s L13 
10 Sandstorm Pit         1/0 4p  77s L13   |   2/1 1p  93s L13   |   1/0 3p  83s L14 
11 Buried Road           2/0 1p 164s L14   |   2/0 4p 191s L14   |   1/0 8p 141s L14 
12 Citrus Fort           4/0 6p 143s L15 +1  |   2/0 12p 226s L15 +4  |   8/4 12p 176s L16 +3
13 Canyon Mouth          4/0 0p 120s L16   |   4/0 1p 100s L16   |   1/0 6p  82s L16 
14 Quarry Prisoners      4/0 3p 177s L17   |   3/0 1p 114s L17   |   5/0 2p 160s L17 
15 Echo Cliffs           2/0 6p 140s L18   |   2/0 5p 149s L18   |   3/0 7p 236s L18 
16 The Rockfall          4/0 4p  96s L19   |   7/3 2p  86s L20   |   3/1 0p  70s L19 
17 Deep Gorge            5/1 10p 149s L21   |   1/0 6p 124s L21   |   8/3 5p 209s L21 
18 Carrot Stronghold     1/0 7p 225s L21 +1  |   1/0 7p 209s L21   |   1/0 0p 160s L22 
19 Wet Fields            1/0 9p 108s L22   |   1/0 4p 105s L22   |   1/0 2p  79s L22 
20 Flooded Village       1/0 6p 249s L23   |   1/0 5p 240s L23   |   1/0 5p 227s L23 
21 Spear Hills           1/0 10p 142s L24   |   7/4 7p 165s L27   |   1/0 4p 134s L24 
22 Eye of the Storm      4/2 6p  64s L26   |  10/6 3p  83s L31   |   1/0 1p  69s L25 
23 Broken Watchtowers    1/0 6p 163s L27   |   1/0 2p 194s L31   |   1/0 2p 135s L26 
24 Pepper Barracks       5/3 17p 201s L30 +5  |   1/0 12p 203s L32 +4  |   3/0 11p 150s L27 +5
25 Moonlit Approach      1/0 6p 113s L31   |   1/0 5p 138s L32   |   1/0 6p 115s L28 
26 The Dungeons          1/0 6p 246s L31   |   2/1 3p 229s L33   |   1/0 2p 172s L30 
27 Captains' Court       1/0 8p 161s L32   |   4/2 3p 166s L35   |   2/1 10p 225s L32 
28 Outer Wall            5/3 8p  78s L34   |   1/0 2p  82s L36   |   1/0 2p  82s L33 
29 Inner Keep            1/0 6p 170s L35   |   1/0 3p 166s L36   |   1/0 6p 164s L34 
30 Overlord's Hall       4/2 10p 145s L37 +2  |   2/1 7p 244s L37 +2  |   1/0 12p 195s L35 +5

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     2/1 0p 117s L 2   |   2/1 0p 104s L 2   |   1/0 1p 174s L 2 
 2 Date Palm Groves      2/0 2p 263s L 5   |   2/0 1p 199s L 5   |   2/0 5p 316s L 4 
 3 Reed Marsh            4/2 0p 189s L 7   |   1/0 4p 281s L 6   |   1/0 2p 227s L 6 
 4 The Old Mill          1/0 3p  67s L 8   |   4/2 3p  61s L 8   |   1/0 0p  78s L 6 
 5 Orchard Maze          1/0 3p 206s L 8   |   1/0 2p 170s L 9   |   2/0 5p 247s L 8 
 6 Melon Camp            2/0 9p 234s L 9 +6  |   1/0 13p 265s L 9 +9  |   4/0 7p 192s L 9 +3
 7 Shifting Sands        4/1 7p 138s L10   |   3/0 2p 101s L10   |   5/2 0p 165s L11 
 8 Lost Caravan          3/0 4p 255s L11   |   4/0 1p 244s L11   |   1/0 0p 133s L12 
 9 Bandit Hideout        4/1 2p 202s L12   |   2/0 3p 190s L12   |   2/1 0p 152s L12 
10 Sandstorm Pit         4/1 2p  59s L13   |   2/0 0p  73s L13   |   3/0 1p  58s L13 
11 Buried Road           3/0 2p 205s L14   |   4/0 0p 199s L14   |   3/0 1p 158s L14 
12 Citrus Fort           3/0 8p 207s L15 +3  |   2/0 8p 175s L15 +4  |   4/0 6p 167s L15 +4
13 Canyon Mouth          3/0 4p 160s L16   |   6/0 1p 213s L16   |   3/0 2p 121s L16 
14 Quarry Prisoners      4/0 7p 255s L17   |   3/0 0p 147s L17   |   3/0 0p 107s L17 
15 Echo Cliffs           3/1 8p 307s L19   |   5/0 1p 147s L18   |   4/0 1p 226s L18 
16 The Rockfall          2/1 3p 116s L19   |   3/0 2p  74s L19   |   3/0 2p  85s L19 
17 Deep Gorge            7/3 6p 209s L21   |   6/2 1p 185s L21   |   5/1 1p 184s L21 
18 Carrot Stronghold     2/1 4p 154s L21 +1  |   1/0 3p 244s L22 +2  |   2/1 1p 190s L21 
19 Wet Fields            1/0 2p 121s L22   |   1/0 5p 113s L22   |   1/0 3p 158s L21 
20 Flooded Village       1/0 1p 267s L23   |   1/0 3p 293s L23   |   1/0 1p 316s L23 
21 Spear Hills           1/0 6p 141s L24   |   1/0 5p 168s L24   |   1/0 1p 164s L24 
22 Eye of the Storm      2/1 1p  66s L25   |   4/2 4p  61s L26   |   1/0 1p  70s L24 
23 Broken Watchtowers    1/0 0p 157s L26   |   2/1 1p 176s L28   |   2/0 0p 140s L26 
24 Pepper Barracks       2/0 14p 199s L28 +6  |   1/0 12p 187s L28 +7  |   3/0 5p 154s L27 +2
25 Moonlit Approach      1/0 4p 144s L28   |   1/0 6p 135s L29   |   1/0 2p 136s L28 
26 The Dungeons          1/0 0p 199s L29   |   1/0 0p 226s L30   |   1/0 0p 183s L29 
27 Captains' Court       1/0 4p 209s L31   |   1/0 4p 177s L31   |   1/0 2p 181s L30 
28 Outer Wall            1/0 4p  74s L31   |   1/0 0p  57s L32   |   2/1 2p  77s L32 
29 Inner Keep            1/0 4p 214s L32   |   1/0 3p 213s L33   |   1/0 2p 243s L33 
30 Overlord's Hall       2/0 19p 330s L34 +12  |   1/0 13p 269s L34 +9  |   1/0 11p 367s L34 +6

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 2
 1 The Broken Bridge     1/0 0p 130s L 2   |   1/0 0p 134s L 2   |   1/0 0p 151s L 2 
 2 Date Palm Groves      2/0 13p 246s L 4   |   2/0 3p 223s L 4   |   2/0 1p 194s L 4 
 3 Reed Marsh            2/1 6p 241s L 6   |   1/0 5p 220s L 6   |   1/0 0p 167s L 6 
 4 The Old Mill          1/0 6p 104s L 7   |   1/0 2p  83s L 6   |   1/0 1p  76s L 6 
 5 Orchard Maze          2/1 10p 270s L 8   |   3/0 1p 180s L 8   |   2/0 1p 220s L 7 
 6 Melon Camp            4/0 11p 206s L 9 +4  |   4/0 11p 238s L 9 +6  |   3/0 14p 422s L10 +9
 7 Shifting Sands        3/1 1p 102s L10   |   5/2 3p 114s L10   |   1/0 3p 137s L10 
 8 Lost Caravan          3/0 5p 238s L11   |   2/0 2p 217s L11   |   3/0 1p 277s L11 
 9 Bandit Hideout        4/0 4p 235s L12   |   4/1 4p 257s L13   |   2/0 5p 243s L12 
10 Sandstorm Pit         2/0 0p  67s L13   |   1/0 0p  78s L13   |   2/0 0p  98s L13 
11 Buried Road           2/0 3p 172s L14   |   2/0 1p 253s L14   |   3/0 0p 227s L14 
12 Citrus Fort           3/1 14p 380s L15 +8  |   3/0 7p 263s L15 +2  |   2/0 10p 293s L15 +6
13 Canyon Mouth          3/0 2p 149s L16   |   4/0 3p 124s L16   |   3/0 2p 168s L16 
14 Quarry Prisoners      4/0 4p 243s L17   |   6/1 4p 158s L18   |   3/0 4p 168s L17 
15 Echo Cliffs           2/0 5p 182s L18   |   2/1 3p 155s L19   |   5/2 3p 211s L19 
16 The Rockfall          3/0 5p  78s L19   |   1/0 0p  72s L19   |   4/2 1p 110s L20 
17 Deep Gorge            5/1 8p 174s L20   |   3/0 2p 124s L20   |  13/8 8p 160s L22 
18 Carrot Stronghold     2/0 8p 168s L21   |   2/0 5p 141s L21   |   1/0 7p 288s L22 +3
19 Wet Fields            2/1 3p 153s L22   |   1/0 1p  82s L21   |   5/3 8p 139s L24 
20 Flooded Village       1/0 3p 290s L23   |   1/0 3p 245s L23   |   2/1 7p 181s L25 
21 Spear Hills           1/0 6p 165s L24   |   1/0 3p 119s L24   |   1/0 6p 188s L25 
22 Eye of the Storm      1/0 4p  80s L25   |   1/0 2p  71s L24   |   7/4 4p  83s L28 
23 Broken Watchtowers    1/0 3p 119s L25   |   2/0 4p 149s L26   |   1/0 2p 224s L29 
24 Pepper Barracks       4/0 9p 147s L28 +2  |   2/0 15p 286s L27 +11  |   2/1 22p 313s L29 +12
25 Moonlit Approach      4/2 3p 142s L30   |   2/1 4p 112s L29   |   1/0 1p 249s L30 
26 The Dungeons          1/0 3p 168s L31   |   1/0 5p 199s L30   |   1/0 3p 182s L31 
27 Captains' Court       2/1 6p 237s L32   |   2/1 6p 267s L32   |   1/0 5p 216s L32 
28 Outer Wall            2/1 3p  79s L34   |   2/1 3p 112s L33   |   2/1 5p  91s L33 
29 Inner Keep            1/0 5p 257s L35   |   1/0 8p 253s L34   |   1/0 4p 250s L34 
30 Overlord's Hall       1/0 7p 139s L36 +1  |   1/0 14p 354s L35 +7  |   2/1 14p 376s L37 +3

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 2 2 2
 1 The Broken Bridge     1/0 6p 129s L 2   |   2/1 2p 110s L 2   |   1/0 4p 133s L 2 
 2 Date Palm Groves      3/1 3p 181s L 5   |   5/2 1p 287s L 5   |   2/0 1p 219s L 4 
 3 Reed Marsh            1/0 6p 369s L 6   |   1/0 0p 350s L 6   |   1/0 2p 225s L 6 
 4 The Old Mill          1/0 2p 100s L 6   |   1/0 0p 119s L 7   |   5/3 2p 119s L 8 
 5 Orchard Maze          2/0 1p 279s L 8   |   1/0 0p 230s L 8   |   1/0 2p 182s L 8 
 6 Melon Camp            3/0 10p 257s L10 +4  |   3/0 8p 505s L10 +6  |   2/0 8p 286s L 9 +5
 7 Shifting Sands        1/0 2p 116s L10   |   4/2 1p 162s L11   |   4/1 0p 124s L10 
 8 Lost Caravan          3/0 1p 260s L11   |   2/1 6p 353s L11   |   2/0 3p 222s L11 
 9 Bandit Hideout        3/0 5p 185s L12   |   9/5 7p 237s L13   |   3/0 5p 213s L12 
10 Sandstorm Pit         3/1 3p  98s L13   |   2/1 1p 179s L14   |   2/0 1p 110s L13 
11 Buried Road           3/0 3p 258s L14   |   1/0 0p 190s L14   |   5/0 0p 196s L14 
12 Citrus Fort           2/0 12p 310s L15 +5  |   2/0 5p 198s L15   |   4/0 3p 220s L15 +2
13 Canyon Mouth          4/0 3p 141s L16   |   3/0 1p 131s L16   |   4/0 2p 179s L16 
14 Quarry Prisoners     11/6 11p 186s L18   |   3/0 0p 136s L17   |   3/0 2p 164s L17 
15 Echo Cliffs           4/2 7p 235s L19   |   3/0 2p 269s L18   |   8/3 8p 188s L19 
16 The Rockfall          4/2 2p  73s L20   |   3/0 0p  95s L19   |   4/2 0p  86s L20 
17 Deep Gorge            1/0 2p 157s L20   |   4/0 1p 216s L20   |   1/0 1p 131s L21 
18 Carrot Stronghold     2/0 4p 199s L21 +1  |   2/0 3p 235s L21   |   1/0 0p 267s L21 
19 Wet Fields            1/0 5p 112s L22   |   4/2 2p 132s L22   |   1/0 0p 134s L22 
20 Flooded Village       1/0 2p 262s L23   |   2/1 2p 112s L24   |   1/0 2p 259s L23 
21 Spear Hills           1/0 2p 157s L23   |   2/1 5p 205s L25   |   1/0 2p 157s L24 
22 Eye of the Storm      3/1 0p  72s L24   |   1/0 3p  83s L26   |   1/0 0p  88s L25 
23 Broken Watchtowers    2/0 0p 151s L26   |   2/1 5p 271s L27   |   1/0 1p 178s L26 
24 Pepper Barracks       3/0 8p 177s L28   |   1/0 15p 336s L28 +7  |   2/0 10p 327s L27 +4
25 Moonlit Approach      1/0 2p 140s L29   |   1/0 0p 133s L29   |   2/1 4p 115s L29 
26 The Dungeons          1/0 1p 199s L30   |   2/1 1p 254s L30   |   4/2 3p 184s L32 
27 Captains' Court       1/0 2p 211s L31   |   1/0 1p 186s L31   |   2/1 5p 209s L33 
28 Outer Wall            1/0 2p  97s L32   |   1/0 1p  96s L32   |   1/0 4p  68s L34 
29 Inner Keep            1/0 8p 248s L33   |   1/0 5p 240s L34   |  10/6 4p 215s L37 
30 Overlord's Hall       1/0 11p 370s L34 +2  |   1/0 12p 473s L35 +8  |   1/0 11p 304s L38 +3

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 10 6 1
 1 The Broken Bridge     2/1 3p  78s L 2   |   2/1 4p  96s L 3   |   1/0 5p 115s L 2 
 2 Date Palm Groves      8/4 1p 128s L 7   |   4/2 6p 200s L 5   |   2/0 6p 183s L 4 
 3 Reed Marsh            1/0 4p 134s L 7   |   1/0 0p 264s L 6   |   1/0 5p 190s L 5 
 4 The Old Mill          2/1 2p  94s L 8   |   1/0 0p  66s L 7   |   2/0 0p  96s L 6 
 5 Orchard Maze          1/0 9p 131s L 9   |   1/0 0p 108s L 7   |   2/0 4p 162s L 7 
 6 Melon Camp            1/0 6p 156s L 9 +6  |   4/0 6p 154s L 9 +2  |   3/0 10p 212s L 9 +7
 7 Shifting Sands        9/5 7p 139s L12   |   2/0 0p  90s L10   |   5/2 0p 160s L11 
 8 Lost Caravan          7/4 8p 143s L13   |   3/0 1p 209s L11   |   1/0 0p 166s L12 
 9 Bandit Hideout        1/0 7p 210s L14   |   3/0 4p 147s L12   |   2/1 7p 185s L12 
10 Sandstorm Pit         2/1 4p  80s L14   |   4/0 1p  55s L13   |   5/2 1p  97s L13 
11 Buried Road           1/0 6p 126s L14   |   3/0 0p 166s L14   |   3/0 0p 162s L14 
12 Citrus Fort           6/3 11p 185s L16 +3  |   5/0 4p 115s L15 +2  |   2/0 8p 235s L15 +2
13 Canyon Mouth          4/2 4p 100s L17   |   3/0 0p 105s L16   |   3/0 2p 110s L16 
14 Quarry Prisoners      2/1 11p 153s L17   |   5/0 1p 172s L17   |   3/0 0p  79s L17 
15 Echo Cliffs          27/16 7p 133s L20   |   3/0 0p 203s L18   |   2/0 1p 129s L18 
16 The Rockfall          8/5 2p  74s L21   |   4/0 0p  78s L19   |   4/1 3p  73s L19 
17 Deep Gorge           32/21 11p 128s L24   |   2/0 3p 126s L20   |   2/0 6p 123s L20 
18 Carrot Stronghold     2/1 5p 180s L24 +2  |   2/0 3p 158s L21 +1  |   2/0 2p 120s L21 +2
19 Wet Fields            7/4 5p 118s L25   |   1/0 5p 105s L22   |   1/0 3p  86s L22 
20 Flooded Village       1/0 6p  72s L26   |   1/0 1p 212s L23   |   2/1 2p  78s L24 
21 Spear Hills           1/0 4p 102s L27   |   1/0 6p 128s L24   |   1/0 6p 181s L25 
22 Eye of the Storm      2/1 4p  55s L27   |   1/0 1p  62s L24   |   2/1 3p  44s L26 
23 Broken Watchtowers    4/2 5p 164s L28   |   2/0 6p 160s L26   |   2/1 6p 183s L28 
24 Pepper Barracks       1/0 9p 133s L29 +5  |   2/0 6p 144s L27 +3  |   1/0 13p 170s L28 +7
25 Moonlit Approach      2/1 5p 116s L31   |  25/16 4p  90s L33   |   1/0 8p 118s L29 
26 The Dungeons          1/0 5p 200s L32   |   2/1 1p 181s L33   |   4/2 2p 159s L32 
27 Captains' Court       2/1 8p 180s L33   |   7/4 8p 190s L35   |   1/0 6p 146s L33 
28 Outer Wall            1/0 2p  50s L33   |  19/12 3p  52s L37   |   2/1 1p  67s L34 
29 Inner Keep            1/0 11p 178s L35   |   7/4 7p 157s L38   |   1/0 0p 149s L35 
30 Overlord's Hall       4/2 13p 196s L36 +8  |   2/1 10p 119s L38 +6  |   2/1 0p  85s L36 
```
