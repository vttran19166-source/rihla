# Game design (version 0.2)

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
Nine places: weapon, helmet, shoulders, chest, gloves, belt, legs, boots, cloak. Rarities: Common, Fine (1 extra value), Rare (2), Epic (3), Legendary (3 and a **power** that changes how you play). There are ten powers and eleven extra values. Leaders always drop something Epic or better. Unwanted items become **scrap**; the smith improves worn items with gold and scrap, up to +10. The game can scrap low rarities by itself.

## Armor styles and sets
Every item belongs to one of eight styles (`src/content/styles.ts`), which decides its shape and colour. The rarity decides the trim: iron, brass, gold, gold with a gem.

| Style | Found in | 2 pieces | 4 pieces | 6 pieces |
|---|---|---|---|---|
| Traveler | region 1 | +12% gold and loot | +6% walking speed | +20% gold and loot, +10% damage |
| Oasis Guard | 1, 2 | +6% health | +12% armor | +12% health, +6% damage |
| Dune Rider | 2, 3 | +5% attack speed | +5% walking speed, +10% vigor recovery | +12% attack speed, +4% critical hits |
| Mirror Knight | 2, 3 | +10% armor | +5% critical hits | +18% armor, +25% critical damage |
| Canyon | 3, 4 | +5% damage | +8% health | +14% damage |
| Storm Scout | 4, 5 | +4% critical hits | +20% critical damage | +7% critical hits, +6% attack speed |
| Thunder | 4, 5 | +8% skill damage | +18% vigor recovery | +18% skill damage, +5% damage |
| Citadel | 5 | +6% skill damage, +4% health | +7% damage | +10% damage, +12% skill damage |

Items above level 31 come in all styles. Steps add up, and two sets can be worn together (6+2, 4+4). Every place counts, the weapon too.

## Looks
Every item that is picked up or bought adds its look to the wardrobe, also when it becomes scrap. A look can be shown in its place whatever is worn there; each piece can have one of 15 colours; helmet, shoulders and cloak can be hidden. All of this is free, belongs to one hero, and never changes power.

## Arabic
- Every item shows its Arabic word and how to say it.
- **Word chests:** pick the picture that belongs to the word. Right: the best chest of the map. Wrong: a small reward and the answer.
- The **cook** in camp keeps the collected words, reads them aloud where the device can, and asks more for scrap. Words answered less often come first.
