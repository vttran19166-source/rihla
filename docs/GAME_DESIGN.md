# Game design (version 0.1)

Numbers live in `src/content/`; this page explains the rules. When a rule changes, change this page too.

## The loop
Camp → choose a map → fight, loot, reach the goal → gate → better equipment, skills, smith → next map.

## Controls
Walk, basic attack (hold), four skills, dodge, potion, use. Without a mouse the hero aims at the nearest raider.

## Fighting
- **Vigor** (0–100) comes back slowly and quickly through basic attacks. Skills use it and have their own waiting time.
- **Dodge:** two charges; nothing hits you while you dodge.
- **Potions:** four per map; heal 45%.
- **Red shapes** fill up from the inside. When the colour reaches the border, the hit lands. At most three raiders (later five) strike up close at the same time.
- Armor reduces every hit, up to 70%.
- Knocked out: back to camp or try again; everything found is kept.

## Heroes
| Hero | Role | Skills (level 1, 3, 6, 10) |
|---|---|---|
| Sand Wanderer | fast, close | Flying Crescent, Dash Strike, Sand Whirl, Hundred Cuts |
| Storm Archer | far, fragile | Arrow Fan, Piercing Shot, Arrow Rain, Storm Arrow |
| Mountain Breaker | slow, heavy | Ground Slam, Boulder Leap, Stone Skin, Earthsplitter |

Each hero has an own level (up to 50), equipment and points. One point per level, for skills (5 ranks, +18% each) or six talents (5 ranks). Points can always be taken back for free. Gold, scrap and bag are shared.

## Raiders
Seven ways to fight: hit, throw, charge, slam, guard (blocks half until broken), burst, and split into two. Champions and captains have a trait: Swift, Stonehide, Thorny, Fiery or Leader. Leaders of a region have six kinds of moves in a fixed order that can be learned, and get faster below half health.

## Maps
Five regions of six maps, built anew on every visit from a plan (road, ring, cross, maze, arena). Goals: reach the gate past its captain, free three travelers, defeat three captains, survive five waves, defeat the leader. Side rooms hold chests. Beating all 30 opens Hard (+30 levels) and Master (+60) with better loot.

## Loot
Six places: weapon, helmet, armor, gloves, belt, boots. Rarities: Common, Fine (1 extra value), Rare (2), Epic (3), Legendary (3 and a **power** that changes how you play). There are ten powers and eleven extra values. Leaders always drop something Epic or better. Unwanted items become **scrap**; the smith improves worn items with gold and scrap, up to +10. The game can scrap low rarities by itself.

## Arabic
- Every item shows its Arabic word and how to say it.
- **Word chests:** pick the picture that belongs to the word. Right: the best chest of the map. Wrong: a small reward and the answer.
- The **cook** in camp keeps the collected words, reads them aloud where the device can, and asks more for scrap. Words answered less often come first.
