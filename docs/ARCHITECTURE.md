# Architecture

```
src/content/   what exists: regions, raiders, heroes, items, words, numbers   (data only)
src/core/      the rules: map building, fighting, loot, growth, saves         (no screen, no browser)
src/render/    the world on screen, PixiJS and canvas
src/ui/        loop, controls, HUD, windows
src/net/       playing together: messages, the room, the copy in the browser (no screen)
worker/        the Cloudflare Worker that runs a room for each party
src/platform/  sound, speech, storage, vibration
tools/         the playing bot, balance table, picture import
tests/         rules, 1200 random maps, saves, and the bot beating all maps
```

**The one rule:** `core` never imports from `render`, `ui` or `platform`. That is why a bot can play the story in seconds, and why the same rules can later run in an app or on a server.

## One moment of play
`App.frame` reads `Controls` → `Game.step(1/60, input)` changes the state and adds **events** (`hit`, `drop`, `level`…) → `Scene.react` and the sounds answer to events → `Scene.render` draws the state → `Hud.update`.

A click becomes an `Order` (`core/orders.ts`): the hero finds a way, walks and attacks, and `follow` turns that into the same input as keys. World places are in tiles; `render/iso.ts` turns them into screen places. Random numbers come from `core/rng.ts`, so a seed always gives the same map and fight.

## Playing together
`Game` knows several `players`; `me` is the one whose turn it is in the code (`each`, `share`), and `hero`, `sheet` and `save` point to them. Alone there is exactly one, and nothing else changes.

- **Server:** `worker/index.ts` gives each code one Durable Object, which holds a `Room` (`net/room.ts`). The room runs the real `Game` 30 times a second, reads the players' input and sends what changed.
- **Browser:** `Mirror` (`net/mirror.ts`) is a `Game` that takes over the server's state. It moves the own hero at once and corrects it, shows the others 0.1 second late, and never deals damage.
- **Messages** are in `net/protocol.ts`, where everything from outside is checked (`readMessage`, `fairProfile`). Raise `PROTOCOL` when their form changes. The save stays with the player: loot and experience are sent and written there.
- **Connection:** `net/link.ts` connects again by itself. The Worker only accepts its own page as origin.
- **Cost:** within Cloudflare's free plan, about 28 hours of open party a day. Above that parties stop working until midnight UTC; there is no bill.

## Words
`core/words.ts` decides which words a map teaches, what the gate asks and how hard a question is; `ui/quiz.ts` shows it. `profile.words` counts right answers (0 is met), `profile.lesson` is what still has to be answered.

## Adding things
- **Map:** a line in `ACTS` (`content/acts.ts`) with its `mood`: surroundings, shapes of rooms, places, weather, light. New kind of place: `setPiece` in `core/map.ts`; new thing in it: `Prop`, `PLACES` and `SHADOWS` in `render/shapes.ts`. New kind of goal: `GOAL_TEXT`, `Game.stepGoal`/`progress`, `map.ts` `fill`.
- **Raider:** a line in `FOES`, its picture in `art.json`, its juice colour in `scene.ts`, then name it in a region.
- **Leader:** `BOSSES`; new moves in `Game.bossMove` and `bossStrike`.
- **Class:** `HEROES`, three `WEAPONS` and the first one in `STARTER`, weapon names in `BASES`, body in `BUILD` (`armor.ts`), head in `import-art.py`, movement in `rig.ts`.
- **Weapon type:** the end of `WEAPONS` (`content/weapons.ts`) and of `BASES`, its drawing in `weaponOf` (`armor.ts`), its way of holding in `Pose` (`rig.ts`), its `chain` of attacks, its passive where `arm` is used in `game.ts`, its lines in `Scene.attack`. The test compares its damage with the others of the class.
- **Companion:** the end of `UNITS`, picture through `import-art.py`; a new ability in `core/allies.ts`.
- **Armor style:** the end of `STYLES`, names in `BASES`, shapes in `armor.ts`; see ART_GUIDE.
- **Extra value or ability:** `AFFIXES` / `POWERS`; with `unique` it is a named legendary item (exactly one for each weapon type and place). Abilities need their effect in `game.ts` and a test.
- **Word:** `content/words.json`, with vowel marks, pronunciation and a picture that preferably no other word has. The order is the order of teaching.

## Saves
`localStorage`, key `rihla-save`. `readProfile` accepts anything and returns a valid profile. Never rename ids of maps, heroes, skills, talents or powers, and never reorder `BASES`, `STYLES` or `DYES`: saves point to them by number. New entries go at the end.
