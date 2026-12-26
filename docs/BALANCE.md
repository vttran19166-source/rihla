# Balance

`npm run balance` lets a bot play the whole story with each class, as a slow, a normal and a quick player (it reacts in time to 35%, 60% or 85% of the heavy hits). Between maps it wears the best equipment, repairs it, spends points and craftwork, carries and uses its best gadgets, takes pay from the notice board, makes potions and visits the smith. When a map asks for a higher level, or was lost twice, it goes back to one of the last four maps first.

**In 0.59.0, with fewer obstacles and larger rooms:** 15 stories took 73 visits on average, of which 17 were lost, against 75 and 17 for 0.55.0 played in the same way, and all maps were beaten. A map takes about 11% longer (190 seconds instead of 170). With the free ways alone the stories were easier (67 visits, 11 lost), so large rooms more often hold a second group: a map has about 145 raiders instead of 136.

**In 0.55.0, with the raiders that a party beats together:** 15 stories (every class, slow, normal and quick) took 75 visits on average, of which 17 were lost, the same as in 0.45.0. All maps were beaten. Five rounds of changes led there. They were measured with `npx tsx tools/fights.ts`: the same group fights the same heroes, once as it was and once with one of the new raiders in it, up to 1,300 results a round.

| | Seconds | Health lost |
|---|---|---|
| Alone, with companions | +3% | +2% |
| Party in which everyone fights the nearest | +3% | +4% |
| Party that helps each other | +2% | +3% |

What the rounds changed:
1. The new raiders were too weak: a group with one was up to 20% easier. More damage for Lime and Cherry, more healing, a stronger guard.
2. Almost nobody got sick (less than once in ten fights), because they went for companions and were beaten before they did anything. Now they mean heroes, begin with what only they can do, and throw splashes that stay.
3. More health for those that throw or hold, and wider clouds. With a Green Tomato or a Sticky Date someone now gets sick in about every second fight.
4. The Lime died in under a second. Now it waits behind the others and leaps. In a party that does not help, a Turnip costs 44% more health, in one that breaks its guard first 27%.
5. One leap could beat an Archer at once: 1.4 times the damage instead of 2.4. Fewer of them alone (16% instead of 20% of the groups, half of that below level 13) and weaker poison, because maps 7 and 9 had become too hard for one player.

**Who is good against whom** (`npx tsx tools/matchup.ts 14`): every class fights a group of every kind, worth the same, on open ground. The bot does not dodge shots, so throwers look hard for everyone; only the comparison between classes counts. Archer: heavy and slow ones (Pumpkin Stomper, golems, Iron Sweet Potato). Assassin: light and quick ones, and those behind (Radish, Corn, Melon Spitter, Garlic). Heavy Swordsman: guards (Potato, Pepper, Turnip), and he loses the least health. Swordsman: those who shoot from far away (Beet, Artichoke). Support: Canyon Golem, Red Onion, Chili. The two best for each are in `src/content/matchups.ts`.

**Speed:** one step of the rules with all raiders of a map awake around six heroes takes 0.10 ms, as before. Drawing a frame with every sign, ring and rope takes the same time as without them, within what can be measured.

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

**In 0.49.0, with Arabic tricks for the Citrus, Pepper and Eggplant leaders:** the same heroes, as the bot had them before each map, stood in front of the leader alone, with 60% of the hits seen in time. Swordsman 12 fights, Heavy Swordsman 3 to 5. Seconds of the fight, how often the hero was down, and the same with only guessed answers:

| | | 0.42.0 | 0.49.0 | Only guessing |
|---|---|---|---|---|
| Citrus | Swordsman | 113 s, 3.2 | 108 s, 0.4 | 154 s, 1.6 |
| Citrus | Heavy Swordsman | 189 s, 8.0 | 179 s, 2.7 | 211 s, 4.7 |
| Pepper | Swordsman | 97 s, 5.0 | 100 s, 2.5 | 148 s, 4.6 |
| Pepper | Heavy Swordsman | 233 s, 9.8 | 238 s, 2.7 | 360 s, 7.7 |
| Eggplant | Swordsman | 74 s, 5.8 | 100 s, 2.6 | 124 s, 3.4 |
| Eggplant | Heavy Swordsman | 196 s, 3.4 | 254 s, 1.0 | 297 s, 2.7 |

As long as before or a little longer, and milder for someone who knows the words, because a leader who asks or lies in the water does not hit. Somebody who only guesses still wins nearly always. Citrus: damage 2.2 to 3. Pepper: health 4 to 3.6, damage 1.8 to 2.1. Eggplant: health 5.5 to 6.2, damage 1.5 to 1.7. The whole story, 15 times: 64 to 109 visits, on average 79, of which 19 are lost. No map stayed closed.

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
days: 1 2 1
 1 The Broken Bridge     2/1 2p  82s L 3   |   1/0 5p  90s L 2   |   1/0 4p 101s L 2 
 2 Date Palm Groves      4/2 7p 172s L 5   |   5/2 8p 213s L 6   |   2/0 7p 218s L 4 
 3 Reed Marsh            2/1 3p 129s L 6   |   1/0 3p 156s L 7   |   1/0 8p 196s L 6 
 4 The Old Mill          1/0 5p  57s L 6   |   1/0 1p  66s L 7   |   2/1 2p  99s L 7 
 5 Orchard Maze          3/1 5p 129s L 8   |   1/0 0p 124s L 8   |   2/1 2p 203s L 8 
 6 Melon Camp            2/0 13p 230s L 9 +11  |   3/0 10p 189s L 9 +2  |   4/1 11p 225s L10 +11
 7 Shifting Sands        8/4 1p  79s L11   |   5/2 0p  92s L11   |   4/2 2p 113s L10 
 8 Lost Caravan          1/0 4p 140s L11   |   1/0 8p 185s L11   |   2/0 3p 132s L11 
 9 Bandit Hideout        3/0 5p 145s L12   |   6/2 9p 221s L13   |   5/1 5p 169s L13 
10 Sandstorm Pit         3/1 1p  56s L13   |   4/2 3p  57s L14   |   1/0 0p  77s L13 
11 Buried Road           3/0 1p 198s L14   |   1/0 3p 122s L14   |   4/0 4p 170s L14 
12 Citrus Fort           2/0 7p 156s L15 +3  |   3/0 8p 250s L15 +1  |   2/0 6p 152s L15 
13 Canyon Mouth          5/0 2p 121s L16   |   3/0 3p 118s L16   |   4/0 1p 149s L16 
14 Quarry Prisoners      3/0 3p 115s L17   |   2/0 1p 140s L17   |   2/0 2p 222s L17 
15 Echo Cliffs           4/0 4p 189s L18   |   4/0 3p 156s L18   |   5/2 7p 189s L19 
16 The Rockfall          4/0 2p  92s L19   |   4/1 2p  90s L19   |   4/2 4p 102s L20 
17 Deep Gorge            5/1 5p 163s L20   |   5/1 7p 129s L21   |   4/2 4p 141s L22 
18 Carrot Stronghold     2/0 6p 131s L21   |   1/0 9p 240s L21 +1  |   1/0 2p 138s L22 
19 Wet Fields            2/1 5p 147s L22   |   1/0 6p 115s L22   |   1/0 2p 117s L23 
20 Flooded Village       1/0 0p 166s L23   |   1/0 6p 160s L22   |   1/0 3p 143s L24 
21 Spear Hills           1/0 4p 132s L24   |   1/0 9p 208s L24   |   1/0 4p 259s L25 
22 Eye of the Storm      1/0 5p  72s L24   |   2/1 6p  71s L24   |   1/0 2p  73s L25 
23 Broken Watchtowers    2/0 4p 200s L26   |   3/1 5p 220s L26   |   1/0 2p 134s L26 
24 Pepper Barracks       2/0 6p 167s L27 +2  |   3/0 9p 134s L28 +2  |   2/0 10p 234s L28 
25 Moonlit Approach      2/1 6p 120s L28   |   1/0 7p  89s L29   |   1/0 4p 114s L28 
26 The Dungeons          1/0 0p 141s L30   |  13/8 2p 183s L34   |   1/0 4p 165s L30 
27 Captains' Court       4/2 6p 162s L33   |   1/0 6p 133s L35   |   1/0 8p 164s L31 
28 Outer Wall            2/1 2p  62s L34   |   1/0 5p  78s L35   |   1/0 3p  70s L32 
29 Inner Keep            1/0 5p 240s L35   |   2/1 12p 190s L36   |   1/0 6p 227s L33 
30 Overlord's Hall       1/0 10p 205s L36 +3  |   4/2 8p 218s L38   |   2/1 5p 162s L35 

Archer: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 5 1 1
 1 The Broken Bridge     1/0 4p 178s L 2   |   2/1 0p 145s L 3   |   1/0 1p 175s L 2 
 2 Date Palm Groves      5/2 7p 306s L 5   |   4/2 1p 235s L 5   |   3/1 0p 218s L 5 
 3 Reed Marsh            2/1 6p 238s L 6   |   1/0 2p 252s L 6   |   1/0 5p 282s L 6 
 4 The Old Mill          1/0 2p  80s L 7   |   1/0 1p  67s L 7   |   1/0 0p  70s L 6 
 5 Orchard Maze          2/1 1p 238s L 7   |   2/1 2p 242s L 8   |   3/0 3p 222s L 8 
 6 Melon Camp            3/0 6p 204s L 9 +5  |   3/0 8p 309s L 9 +5  |   3/0 8p 253s L10 +6
 7 Shifting Sands        4/0 3p 159s L10   |   2/0 3p 148s L10   |   4/2 1p 124s L10 
 8 Lost Caravan          6/2 0p 202s L12   |   3/0 4p 257s L11   |   2/0 0p 195s L11 
 9 Bandit Hideout        1/0 2p 201s L12   |   4/1 4p 218s L13   |   6/3 2p 219s L13 
10 Sandstorm Pit         2/0 3p  82s L13   |   1/0 4p  97s L13   |   5/3 1p  62s L14 
11 Buried Road           5/0 1p 163s L14   |   4/1 2p 202s L14   |   1/0 1p 176s L14 
12 Citrus Fort           3/0 5p 253s L15 +2  |   2/0 2p 115s L15   |   3/1 5p 309s L15 +2
13 Canyon Mouth          3/0 5p 153s L16   |   4/0 1p 138s L16   |   5/2 2p 157s L17 
14 Quarry Prisoners      7/0 2p 185s L17   |   6/0 1p 118s L17   |   1/0 5p 187s L17 
15 Echo Cliffs           3/1 6p 253s L19   |   5/0 1p 160s L18   |   7/3 4p 198s L19 
16 The Rockfall          8/5 4p  95s L20   |   4/0 1p  86s L19   |   4/2 1p  84s L20 
17 Deep Gorge           29/19 3p 210s L23   |   4/0 2p 196s L20   |   4/2 2p 157s L21 
18 Carrot Stronghold     2/1 10p 235s L23 +6  |   2/0 1p 130s L21   |   1/0 7p 280s L22 +3
19 Wet Fields            1/0 5p 142s L24   |   2/1 0p 156s L22   |   4/2 0p 137s L23 
20 Flooded Village       1/0 5p 214s L25   |   1/0 0p 192s L23   |   1/0 0p 156s L24 
21 Spear Hills           1/0 3p 167s L25   |   1/0 1p 147s L24   |   1/0 2p 200s L25 
22 Eye of the Storm      1/0 2p  91s L26   |   2/1 1p  75s L25   |   1/0 1p  63s L25 
23 Broken Watchtowers    1/0 5p 227s L27   |   1/0 0p 138s L26   |   1/0 0p 129s L26 
24 Pepper Barracks       1/0 7p 228s L28 +5  |   3/0 11p 237s L28 +4  |   2/0 2p 137s L28 
25 Moonlit Approach      1/0 4p 157s L29   |   1/0 0p 146s L29   |   1/0 4p 129s L29 
26 The Dungeons          1/0 2p 216s L30   |   1/0 0p 159s L30   |   1/0 0p 162s L30 
27 Captains' Court       2/1 4p 231s L31   |   1/0 6p 189s L31   |   1/0 5p 174s L31 
28 Outer Wall            2/1 2p  82s L33   |   2/1 3p  79s L33   |   1/0 1p  63s L32 
29 Inner Keep            2/1 2p 229s L34   |   4/2 2p 214s L36   |   2/1 3p 205s L33 
30 Overlord's Hall       1/0 11p 351s L35 +7  |   1/0 8p 235s L36 +2  |   1/0 1p 145s L34 +2

Heavy Swordsman: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 3 4 1
 1 The Broken Bridge     1/0 2p 136s L 2   |   1/0 1p 140s L 2   |   1/0 0p 142s L 2 
 2 Date Palm Groves      3/1 2p 172s L 5   |   2/0 6p 360s L 4   |   2/0 6p 320s L 4 
 3 Reed Marsh            1/0 4p 334s L 6   |   2/1 3p 197s L 6   |   1/0 7p 227s L 6 
 4 The Old Mill          1/0 3p 124s L 7   |   1/0 0p  97s L 7   |   1/0 4p  97s L 6 
 5 Orchard Maze          1/0 2p 161s L 7   |   1/0 3p 173s L 7   |   2/0 4p 272s L 7 
 6 Melon Camp            3/0 12p 316s L 9 +7  |   5/0 15p 240s L 9 +5  |   4/0 16p 321s L10 +10
 7 Shifting Sands        2/0 3p 142s L10   |   4/1 3p 140s L10   |   1/0 1p 140s L10 
 8 Lost Caravan          3/0 2p 194s L11   |   4/1 2p 296s L11   |   4/1 8p 339s L11 
 9 Bandit Hideout        3/0 6p 187s L12   |   4/1 7p 255s L12   |   3/0 6p 199s L12 
10 Sandstorm Pit         4/0 1p 103s L13   |   2/0 3p 108s L13   |   4/0 1p 100s L13 
11 Buried Road           4/0 1p 209s L14   |   3/0 4p 288s L14   |   4/0 2p 239s L14 
12 Citrus Fort           2/0 9p 233s L15 +4  |   3/0 9p 316s L15 +2  |   2/0 7p 271s L15 +2
13 Canyon Mouth          4/0 2p 155s L16   |   3/0 1p 130s L16   |   3/0 1p 148s L16 
14 Quarry Prisoners      7/0 1p 173s L17   |   3/0 3p 152s L17   |   2/0 1p 220s L17 
15 Echo Cliffs           3/0 6p 236s L18   |   3/0 5p 232s L18   |   2/0 4p 208s L18 
16 The Rockfall          4/1 4p  91s L19   |   8/3 2p  82s L20   |   3/0 0p  98s L19 
17 Deep Gorge            2/0 6p 160s L20   |   1/0 8p 181s L20   |   4/0 5p 219s L20 
18 Carrot Stronghold     2/0 8p 249s L21 +3  |   2/0 4p 258s L21   |   3/0 3p 242s L21 
19 Wet Fields            2/1 8p 172s L22   |   2/1 3p 171s L22   |   2/1 1p 172s L22 
20 Flooded Village       1/0 9p 219s L23   |   1/0 3p 226s L23   |   1/0 3p 213s L23 
21 Spear Hills           4/2 4p 145s L26   |   1/0 5p 190s L24   |   1/0 4p 188s L24 
22 Eye of the Storm      4/2 5p  86s L27   |   1/0 1p  99s L25   |   1/0 3p 109s L25 
23 Broken Watchtowers    1/0 7p 223s L28   |   1/0 5p 154s L25   |   1/0 4p 165s L25 
24 Pepper Barracks       1/0 9p 193s L29 +3  |   4/0 10p 283s L28 +5  |   3/0 5p 151s L27 
25 Moonlit Approach      2/1 8p 149s L30   |  10/6 5p 153s L32   |   4/2 5p 170s L30 
26 The Dungeons          1/0 4p 151s L31   |   1/0 4p 180s L32   |   1/0 1p 196s L31 
27 Captains' Court      16/10 5p 237s L37   |   8/5 3p 205s L34   |   1/0 5p 237s L32 
28 Outer Wall            2/1 1p  66s L37   |  13/8 2p  68s L36   |   2/1 7p 118s L33 
29 Inner Keep            1/0 6p 200s L37   |   1/0 0p 161s L37   |   4/2 3p 180s L35 
30 Overlord's Hall       1/0 12p 455s L38 +5  |   1/0 7p 276s L37   |   1/0 8p 271s L36 +1

Support: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 4
 1 The Broken Bridge     3/2 1p  96s L 3   |   1/0 5p 136s L 2   |   3/2 1p  86s L 3 
 2 Date Palm Groves      4/2 8p 231s L 5   |   2/0 3p 228s L 4   |   1/0 9p 239s L 4 
 3 Reed Marsh            2/1 1p 196s L 7   |   1/0 3p 212s L 6   |   1/0 0p 229s L 5 
 4 The Old Mill          2/1 6p  71s L 8   |   1/0 2p  84s L 6   |   2/0 2p 130s L 6 
 5 Orchard Maze          2/1 2p 141s L 8   |   3/0 0p 208s L 8   |   2/0 2p 277s L 8 
 6 Melon Camp            2/0 21p 346s L10 +19  |   4/0 9p 326s L10 +4  |   3/0 7p 257s L10 
 7 Shifting Sands        4/2 0p 227s L11   |   1/0 6p 162s L10   |   1/0 0p 105s L10 
 8 Lost Caravan          1/0 2p 196s L11   |   3/0 2p 238s L11   |   3/0 3p 199s L11 
 9 Bandit Hideout        6/3 11p 215s L13   |   2/0 3p 243s L12   |   3/0 4p 181s L12 
10 Sandstorm Pit         4/2 1p  79s L14   |   3/0 2p  72s L13   |   6/2 0p  99s L13 
11 Buried Road           1/0 2p 147s L14   |   3/0 4p 254s L14   |   4/0 1p 226s L14 
12 Citrus Fort           5/0 3p 163s L15   |   3/0 2p 370s L15   |   3/0 0p 293s L15 
13 Canyon Mouth          3/0 0p 101s L16   |   3/0 5p 195s L16   |   3/0 2p 124s L16 
14 Quarry Prisoners      3/0 0p 107s L17   |   2/0 6p 295s L17   |   5/0 4p 185s L17 
15 Echo Cliffs           5/0 2p 123s L18   |   9/4 8p 252s L20   |   2/0 4p 151s L18 
16 The Rockfall          6/3 1p  64s L19   |   7/4 0p  83s L21   |   3/0 2p  85s L19 
17 Deep Gorge            2/0 3p 132s L20   |   1/0 3p 216s L21   |   4/1 6p 223s L21 
18 Carrot Stronghold     3/0 3p 218s L21   |   1/0 6p 361s L22 +1  |   1/0 8p 312s L21 
19 Wet Fields            1/0 2p 137s L22   |   1/0 1p 171s L23   |   2/1 6p 155s L22 
20 Flooded Village       1/0 2p 214s L23   |   1/0 4p 228s L23   |   1/0 3p 162s L23 
21 Spear Hills           1/0 2p 147s L24   |   1/0 0p 151s L24   |   7/4 6p 169s L27 
22 Eye of the Storm      1/0 1p  81s L24   |   1/0 0p  64s L25   |   2/1 7p  85s L28 
23 Broken Watchtowers    2/0 3p 206s L25   |   1/0 0p 124s L26   |   2/1 5p 191s L29 
24 Pepper Barracks       3/0 6p 152s L27 +1  |   2/0 1p 256s L28   |   7/4 10p 234s L32 
25 Moonlit Approach      1/0 7p 133s L28   |   1/0 0p 131s L29   |   1/0 9p 131s L32 
26 The Dungeons          1/0 4p 172s L29   |   1/0 1p 174s L30   |   4/2 5p 158s L33 
27 Captains' Court       1/0 7p 170s L30   |   1/0 2p 185s L31   |  10/6 6p 159s L36 
28 Outer Wall            2/1 6p  93s L31   |   2/1 1p  95s L32   |   2/1 3p  99s L36 
29 Inner Keep            1/0 10p 190s L32   |   2/1 7p 255s L34   |   1/0 7p 168s L37 
30 Overlord's Hall       2/0 12p 317s L34 +2  |   1/0 4p 405s L34   |  20/13 4p 301s L40 

Assassin: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player
days: 1 1 1
 1 The Broken Bridge     3/2 1p  78s L 3   |   2/1 0p  76s L 3   |   2/1 4p 100s L 2 
 2 Date Palm Groves      7/4 6p 176s L 6   |   4/2 2p 188s L 6   |   2/0 5p 192s L 5 
 3 Reed Marsh            1/0 6p 213s L 7   |   1/0 0p 163s L 7   |   1/0 5p 248s L 6 
 4 The Old Mill          2/1 5p  77s L 7   |   1/0 0p  75s L 7   |   1/0 2p  75s L 6 
 5 Orchard Maze          1/0 1p 155s L 8   |   1/0 1p 151s L 8   |   2/0 0p 193s L 8 
 6 Melon Camp            3/0 10p 209s L 9 +5  |   3/0 9p 206s L 9 +4  |   3/0 5p 240s L 9 +5
 7 Shifting Sands        5/2 2p  85s L11   |   3/1 4p  90s L10   |   3/1 5p  80s L10 
 8 Lost Caravan          1/0 5p 135s L12   |   4/1 4p 248s L11   |   4/1 1p 259s L11 
 9 Bandit Hideout        5/3 3p 111s L14   |   4/1 4p 215s L12   |   5/2 0p 172s L13 
10 Sandstorm Pit         4/2 3p  55s L14   |   2/0 4p  92s L13   |   1/0 0p  69s L13 
11 Buried Road           1/0 8p 125s L15   |   4/0 2p 230s L14   |   3/0 2p 178s L14 
12 Citrus Fort           1/0 13p 273s L15 +8  |   2/0 5p 232s L15 +2  |   3/0 5p 197s L15 +1
13 Canyon Mouth          3/0 5p 114s L16   |   4/1 1p 125s L16   |   5/0 1p 121s L16 
14 Quarry Prisoners      5/2 4p 160s L18   |   3/0 3p 104s L17   |   4/0 1p 170s L17 
15 Echo Cliffs           4/2 6p 156s L19   |   3/0 3p 188s L18   |   4/0 1p 196s L18 
16 The Rockfall          1/0 2p  75s L20   |   4/0 3p  80s L19   |   3/1 0p  82s L19 
17 Deep Gorge            1/0 7p 122s L20   |   4/0 3p 156s L21   |   3/0 5p 153s L20 
18 Carrot Stronghold     6/1 12p 286s L21 +6  |   1/0 6p 245s L21 +1  |   3/0 5p 274s L21 
19 Wet Fields            2/1 10p 144s L22   |   1/0 2p 117s L22   |   2/1 3p 169s L22 
20 Flooded Village       2/1 2p  98s L24   |   1/0 1p 173s L22   |   1/0 0p 178s L23 
21 Spear Hills           1/0 3p 169s L24   |   1/0 2p 177s L23   |   1/0 2p 145s L24 
22 Eye of the Storm      4/2 1p  60s L26   |   3/0 1p  70s L25   |   1/0 0p  55s L25 
23 Broken Watchtowers    1/0 1p 143s L27   |   1/0 0p 115s L26   |   1/0 0p  87s L26 
24 Pepper Barracks       1/0 6p 200s L28 +1  |   3/0 3p 247s L28 +3  |   3/0 6p 208s L28 +1
25 Moonlit Approach      1/0 1p 103s L29   |   1/0 5p 105s L29   |   1/0 0p 100s L29 
26 The Dungeons          1/0 2p 150s L30   |   1/0 1p 157s L30   |   2/1 2p 182s L30 
27 Captains' Court       1/0 3p 141s L31   |   1/0 2p 164s L31   |   1/0 7p 160s L31 
28 Outer Wall            1/0 7p  74s L32   |   1/0 2p  75s L32   |   4/2 0p  78s L33 
29 Inner Keep            1/0 2p 191s L33   |   1/0 2p 229s L33   |   2/1 1p 167s L35 
30 Overlord's Hall       1/0 6p 163s L34 +2  |   1/0 1p 184s L34   |   1/0 6p 181s L36 +2
```
