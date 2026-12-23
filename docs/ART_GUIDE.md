# Art guide

## Style
The style of Qal'a Defense: chunky figures about two heads tall, thick dark outline, flat colours with two or three shades, warm sand with teal, orange and purple. No eyes. Figures look to the right; the game mirrors them.

- No ground shadow under figures.
- In a series of poses the clothes, items, colours and size stay the same; the whole body moves, feet too; weapons are held in the hands.
- An attack has at least: standing, wind-up, strike, recovery.
- Effects are flat shapes in a few shades with a clear form (crescents, cracks, chips of fruit), never magic circles.

## Where pictures come from
| Picture | Source |
|---|---|
| Heroes, trader, cook, raiders, leaders, camp buildings, skies | Copied unchanged from the Qal'a Defense repository by `tools/import-art.py`, which only crops and scales |
| Land, cliffs, water, trees, rocks, chests, jars, well, cage, gate | Drawn in code: `src/render/ground.ts`, `src/render/shapes.ts` |
| Equipment pictures, button symbols | Drawn in code: `shapes.ts`, `src/ui/dom.ts` |
| Effects | Drawn in code: `src/render/fx.ts` |

Before a public release, confirm that everyone who made the Qal'a pictures agrees to their use here.

## Pictures wanted (milestone 2), most useful first
1. **Heroes, walking:** 6 frames each, side view, same size as the standing picture.
2. **Heroes, attack:** 6 frames each instead of 2.
3. **Raiders:** wind-up and strike for the 26 kinds that have one picture now (leaders already have them).
4. **Travelers** to rescue: 4 different people. The trader stands in for them now.
5. **Smith and gatekeeper** for the camp.

## Adding a picture
1. Picture as WebP or PNG with a clear background; several poses side by side in equal cells, feet on the same line.
2. Add it to `tools/import-art.py` and run it. It writes `public/art/` and `src/content/art.json` (size, feet).
3. Use its key in `src/content/`. A figure with one picture leans and hops; with four, the order is standing, second standing, wind-up, strike.
