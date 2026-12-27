# Art guide

## Style
The style of Qal'a Defense: chunky figures about two heads tall, thick dark outline, flat colours with two or three shades, warm sand with teal, orange and purple. No eyes. Figures look to the right; the game mirrors them.

- No ground shadow in the pictures of figures; the game lays a soft one under everything (`Scene.shadow`) and one in the shape of the picture, away from the sun in the upper left (`Scene.lay`, `SUN`).
- In a series of poses the clothes, items, colours and size stay the same; the whole body moves, feet too; weapons are held in the hands.
- An attack has at least: standing, wind-up, strike, recovery.
- Effects are flat shapes in a few shades with a clear form (crescents, cracks, chips of fruit), never magic circles.

## Where pictures come from
| Picture | Source |
|---|---|
| Heads of the heroes | Cut out of the Qal'a Defense pictures by `tools/import-art.py` |
| Equipment: weapons, shield, helmet, chest, shoulders, gloves, belt and cloak on the hero, and all item pictures | Made with the Art Lab of Qal'a Defense, all in `public/art/items.webp`; places, sizes and origins in `src/content/items-art.json`; put on the hero by `src/render/itemart.ts` and `pictured` in `src/render/armor.ts` |
| Bodies, legs and boots on the hero, bow strings, and all equipment when the sheet does not load | Drawn in code as separate layers: `src/render/armor.ts` (shapes), `src/render/rig.ts` (joints and movement) |
| Companions, trader, cook, raiders, camp buildings, skies | Copied unchanged from the Qal'a Defense repository by `tools/import-art.py`, which only crops and scales |
| Leaders (`boss0` to `boss4`) | Four-pose sheets in `public/art/boss0.webp` to `boss4.webp` (`src/content/art.json`), in the heavier armored look of the late regions |
| Land, water, walls, bridges, trees, rocks, buildings on the maps, chests, jars, well, cage | Drawn in code: `src/render/ground.ts`, `src/render/shapes.ts` (`world` adds light and shade) |
| Trees, rocks, bushes, stumps, pillars, lamps and flowers of each region | Drawn in code: `src/render/scenery.ts`. Which map has which is in `src/content/acts.ts`. No two dots side by side and no rings that look like eyes, no smooth ball on a stand, no open fire as a lamp |
| Pictures of abilities, talents, dodge, potions, food, gadgets and arrows, and the menu buttons | Drawn in code in colour: `src/ui/icons.ts`. One clear, bright thing on a dark slot, no sparks, speed lines or small parts. `tools/icon-refs.ts` makes the models for the Art Lab from them, and the icon page of Qal'a Defense (`/iconlab`) makes the new pictures |
| Signs for words at the gates, in camp talks, on the boards of the leaders and in the oasis, and the things on the stairs | Drawn in code in the same style: `src/content/signs.ts` (key: the emoji it replaces), colours and strokes in `src/content/brush.ts`. No emoji beside drawn art |
| Pictures of words on cards, in questions, the word list, the story and camp talks | Painted, one for each word: `public/art/words`, 256 px, found by the Arabic word in `src/content/word-art.json` and shown by `src/ui/wordart.ts`. Made with Tripo (GPT Image) from the list of designs in the Unity version, `tools/tripo/words`. No people, animals, eyes, crosses or writing |
| Other button symbols | Drawn in code as lines: `src/ui/dom.ts` |
| Effects | Drawn in code: `src/render/fx.ts`; the attack of each weapon type in `Scene.attack` |
| Weather, sunlight, waves and glints, the screen at low health | `src/render/mood.ts` |

Before a public release, confirm that everyone who made the Qal'a pictures agrees to their use here.

## Pictures wanted (milestone 2), most useful first
1. **Raiders:** wind-up and strike for the 27 kinds that have one picture now (leaders already have them).
2. **New raiders,** so that later regions need fewer guests from earlier ones. One of each would help most: a peach that rides or rolls for Sea of Dunes, a garlic or turnip in heavy armor for Red Canyon, a cabbage or a head of corn with a flag that makes its group faster for Storm Plains, a fig or date bandit for Night Citadel. Same rules as all figures: eyes covered or not drawn, no horns.
3. **Travelers** to rescue: 4 different people. The trader stands in for them now.
4. **Smith and gatekeeper** for the camp. The smith talks since 0.16, with a picture of the smithy in place of a face. An own farmer, teacher, carpenter and stable keeper would help too: all four use the picture of the trader.

**Weapons (0.11):** these are drawn in code (`src/render/armor.ts`) until the Art Lab has made them. In all eight styles: double blade (two blades on one shaft), javelins, chain ball (a round, smooth ball on a chain, no spikes like horns), shepherd's crook, sickle. As named items: `u-winds`, `u-reeds`, `u-landslide`, `u-herder`, `u-harvest`, and Champion's Blade (`u-champion`: broad pale blade, blue guard that slopes down), Evening Storm (`u-evening`: violet bow with silver bands), Echo of the Valley (`u-valley`: blue shaft, pale point like three leaves, no fork), The Whirlpool (`u-eddy`: violet block with a pale diamond), Three Strings (`u-strings`: dark iron, three light blue strings), Two Wings (`u-wings`: brown wood, green leaves as wings, no insect).

**Weapons (0.23):** drawn in code (`src/render/forge.ts`) until the Art Lab has made them. In all eight styles: ribbon sword (long blade in waves), repeating crossbow (wooden box on top), quarry pick, caravan standard (spear with a small plain flag), rope dart (coil of rope and a point), thrusting sword (thin blade, round cup as guard), great bow (as tall as the hero, bound with bands), stone fists, water pole (a gourd at each end), hand blades, battering ram (short trunk with a stone head), pepper jars, spear and net, cord bow (with a coil of rope), sword and buckler, fan crossbow (three bolts), long knife, millstones, sheathed sword (with its sheath), tower shield with a short club. The named ones and their colors are the list `TINTS`. No faces, no letters, no signs on flags and shields, and no guard that makes a cross.

**Weapons (0.44):** also drawn in code (`src/render/forge.ts`). In all eight styles: lantern pole (a long pole with a hanging lamp), sword and cape (the cape over the other arm), blowpipe (a plain hollow reed, no holes: it must never look like a flute), grappling hook (three points on a rope), forge hammer (the face of the iron glows), stone pillar (a piece of a column with a handle), wind fan (folded cloth on ribs), sky bow (long, with bands), snap traps (an open ring with teeth, as a spring trap), flying shield (round, with a diamond boss, no cross and no signs).

**People on the maps (0.40):** the gatekeeper uses the guard with the crossbow and the treasure keeper the falconer. Figures of their own would help: a gatekeeper (حَارِس الْبَاب) with a big ring of keys and no weapon, friendly, standing; and a treasure keeper (حَارِس الْكَنْز), an older man with a lantern and a small ledger. The merchant (بَائِع) borrows the trader: one with a large pack or a donkey would tell him apart. Seen like the cook and the trader, eyes covered or not drawn.

**People on the maps (0.45):** the road guide borrows the traveler with the straw hat, and the lost traveler the blindfold fencer. Figures of their own would help: a road guide (دَلِيل الطَّرِيق) with a walking staff and a rolled map, one arm pointing; and a lost traveler (مُسَافِر) with a bundle on the back and a small sword, who can also fight. Seen like the cook and the trader, eyes covered or not drawn. The three things he looks for (waterskin, house key, loaf) are drawn in code.

**For the camp (0.9):** the four villagers all use the traveler with the straw hat now. Figures of their own from the Art Lab would help most here: a farmer (فَلَّاح), a teacher (مُعَلِّم), a carpenter (نَجَّار) and a stable keeper (سَائِس), standing, seen like the cook and the trader.

## Armor
- Each piece is one layer, drawn around the joint it turns on. All five heroes use the same drawings; `BUILD` gives their width.
- A style has its own silhouette first, its own colour second: someone must recognise it in one colour.
- Helmets are drawn around the middle of the brow. Open ones leave beard and mouth free; closed ones have a dark slit. No eyes, no horns, no faces on armor, and no crosses: also not by accident, where a stripe and a band meet.
- Weapons too: guards of swords slope down like a roof, so no sword ever looks like a cross. Each type must be recognised by its outline.
- New style: a line at the end of `STYLES`, a name in every line of `BASES`, and its shapes in `armor.ts`. Look at it on all five heroes, standing, walking and striking.

## Equipment from the Art Lab
- The layer drawn in code is the reference picture, so the new one keeps its outline. Four on one picture (2 by 2) keep full quality. The free allowance of a day is about 100 pictures.
- Name the material of every part ("shining steel blade"), else whole blades turn into leather. Say what must stay away: people, faces, eyes, horns, crosses, letters.
- Look at every picture before it goes in: guards slope down, no crossing straps, no pairs of round spots that look like eyes, no plume like a horn.
- Cut out, turn weapons upright and fit them to the size and origin of the drawn layer. Names: `<kind>_<number of the style>`, or the id of the named item (`u-mill`); a second part of it ends in 2 (`u-gate2` is the shield).
- Bows and crossbows come without a string; the code draws it.

## Recolored raiders
The eight raiders that a party beats together (`foe_x_*`) are pictures of the style source in other colours, made with `python3 tools/recolor-art.py`. Pictures of their own are wanted: a lime with a scarf, two cherries on one rope, a green tomato, a garlic with bandages, a zucchini with a rope, a turnip with a big shield, a red onion, a date dripping with syrup. No eyes, as always.

## Adding a picture
1. Picture as WebP or PNG with a clear background; several poses side by side in equal cells, feet on the same line.
2. Add it to `tools/import-art.py` and run it. It writes `public/art/` and `src/content/art.json` (size, feet).
3. Use its key in `src/content/`. A figure with one picture leans and hops; with four, the order is standing, second standing, wind-up, strike.

## Class armor
The 25 class armors are drawn in code in src/render/classart.ts, in 3/4 view, lit (drawing(..., lit)), one clear form per piece, no pairs of round dots, no crosses, no faces. Check each on all its class in stand, walk and attack.
