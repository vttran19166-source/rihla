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

## Start
Every publish gives the scripts in `/assets/` new names and removes the old ones, so a page that opens just then can miss a part. Browsers also keep a "not found" there for a year, because `public/_headers` covers those answers too. The small script in `index.html` therefore asks for all parts anew (`cache: "reload"`) and reloads, at most five times in about a minute (as long as an update takes), and then says what is wrong. It is in the page and not in the game, so that it works when the game does not arrive. `src/platform/startup.ts` tells a missing part from a fault.

## One moment of play
`App.frame` reads `Controls` → `Game.step(1/60, input)` changes the state and adds **events** (`hit`, `drop`, `level`…) → `Scene.react` and the sounds answer to events → `Scene.render` draws the state → `Hud.update`.

`App.frame` reads the controls only when the game takes a step: a screen of 120 Hz draws pictures without one, and `Controls.read` forgets a tap once it is read. `Scene.keepUp` lowers the resolution on a device that cannot keep up. The places of the buttons on a phone are at the end of `main.css`.

A click becomes an `Order` (`core/orders.ts`): the hero finds a way, walks and attacks, and `follow` turns that into the same input as keys. World places are in tiles; `render/iso.ts` turns them into screen places. Random numbers come from `core/rng.ts`, so a seed always gives the same map and fight.

**Speed.** `render/land.ts` has the land in parts of 512 px, drawn by `ground.ts` in a worker before they are needed; without a worker, or when a part is late, the page draws it. `ground.ts` therefore uses nothing of the page and gives the same picture for a part every time. `Scene.show` brings all pictures of a map to the graphics card (`warm`) while the loading screen is open. Whatever is on the screen all the time (rings, waves, light) is a sprite that moves; only what changes its shape is a `Graphics` drawn anew. Things far away are taken out of the list, because the list is sorted in every picture.

## Windows
`ui/panels.ts` has one method for each window that gives its HTML. Small pieces (bars, prices, pips, tabs) are in `ui/parts.ts`. `sheet()` fills the part at the lower edge, `about()` is the text behind "?", `fold()` a line that opens. The numbers of bars come from `core/gauges.ts`.

## Playing together
`Game` knows several `players`; `me` is the one whose turn it is in the code (`each`, `share`), and `hero`, `sheet` and `save` point to them. Alone there is exactly one, and nothing else changes.

- **Server:** `worker/index.ts` gives each code one Durable Object, which holds a `Room` (`net/room.ts`). The room runs the real `Game` 30 times a second, reads the players' input and sends what changed.
- **Browser:** `Mirror` (`net/mirror.ts`) is a `Game` that takes over the server's state. It moves the own hero at once and corrects it, shows the others 0.1 second late, and never deals damage.
- **Messages** are in `net/protocol.ts`, where everything from outside is checked (`readMessage`, `fairProfile`). Raise `PROTOCOL` when their form changes. The save stays with the player: loot and experience are sent and written there.
- **Host:** `Room.host` works out who chooses now, from the host by right (`chief`), who is connected and who touched something. `go` from anyone else becomes a `wish`, which the host takes with `agree`.
- **Coming back:** the place is found by its key or by the name of the account. `run` is the number of a journey: when it is still the same, `App.resume` puts in a new `Mirror` without closing windows. What a player keeps (`KEPT`) is numbered and sent again until the page says it has it (`got`).
- **Restart of the server:** `Room.keep` writes who is in the party and on which map, `Room.load` reads it. The Durable Object stores it at most every 5 seconds and deletes it 2 hours after the last player, or when everyone left. It holds the part of the save that friends need (`slim`). An older page gets `old`, loads itself again once and joins the same party.
- **Connection:** `net/link.ts` connects again by itself, also when nothing was heard for 7 seconds, and rests while the page is in the background. The Worker only accepts its own page as origin.
- **Cost:** within Cloudflare's free plan, about 28 hours of open party a day. Above that parties stop working until midnight UTC; there is no bill.

## Who is online
`worker/online.ts` is one Durable Object for the whole game; the rules and their tests are in `net/online.ts`. Every page on the screen holds a WebSocket to `/api/online` (`ui/online.ts`). It tells where the player is when that changes, asks for the list once a minute (every 15 seconds while it is open), and gets invitations. The object sleeps between messages (hibernation): what it knows of a page (`Guest`) is kept with the connection, so nothing is written to storage, and "ping" is answered without waking it. A connection without a ping for 90 seconds counts as gone. The name comes from the account, never from the page. A player in the dungeon of the day has the stage `ASIDE` and is shown as "On a map". An invitation only carries the code of a party; joining goes the usual way. **Cost:** one request to the Worker for each connection; its messages count as a twentieth of a request.

## Accounts
- **Server:** `worker/account.ts` is one Durable Object for each account, found by its name (`accountId`). It keeps the hashed password and recovery code (PBKDF2, 600,000 rounds), hashed session tokens and the save. The routes are in `worker/index.ts` under `/api/account/`; the session is an HttpOnly cookie. Only the own page may change anything, and one address gets 10 tries a minute (`DOOR` in `wrangler.jsonc`).
- **Browser:** `platform/account.ts` signs in and keeps the save the same on both sides; `ui/gate.ts` has the windows. `net/account.ts` holds the rules both sides share, with tests.
- **What is guarded:** parties and saves, by the server. The game itself is a public page, so for playing alone the gate is only in the page: enough for players, not for someone who changes the code.
- **Without a server** (`npm run dev`, `tools/build-page.mjs`) there are no accounts (`ALONE`).
- **Cost:** a page writes at most twice a minute, and only when something changed. This and the parties share Cloudflare's free daily limit. When the server does not answer, whoever played on that device before can go on.

## The test version
`node tools/build-page.mjs <folder> --test` builds a page for the owner alone, with everything unlocked and a window "Test" that makes any weapon or armor, sets class and level, and goes to any map. `core/testing.ts` has the save and the made-to-order items, `ui/test.ts` the window. It is not an account: the save stays on the device under `rihla-test-save`, so it never meets a real journey. The code is only reached behind `import.meta.env.VITE_TEST`, which `npm run build` does not set, so the live game does not contain it; keep it that way (`grep -r test-save dist` finds nothing). Weapons, abilities and maps come from the content, so new ones appear by themselves.

## Words
`core/bounties.ts` holds the notice board. `track()` sees every event of a map once, from `app.ts` and from the bot, and counts work and practice. Potions and food are in `content/supplies.ts`; `Player.pack()` fills the belt, and a used one that was not free leaves `profile.stock` (at home in a party, through the `potion` event). Special arrows work the same way: `content/arrows.ts`, `core/arrows.ts`, `profile.arrows`, the `arrow` event. `profile.nock` is the kind that is loaded, `Shot.tip` makes a shot special, and `tipHits` in `game.ts` says what it does; a new weapon of the Archer that shoots needs nothing extra.

`core/words.ts` decides which words a map teaches, what the gate asks and how hard a question is; `ui/quiz.ts` shows it. `profile.words` counts right answers (0 is met), `profile.review` has the day on which a word comes back and its step in `GAPS`, `profile.lesson` is what still has to be answered. `noteAnswer` is the only place that changes `words` and `review`; `byNeed` and `pickWord` choose what is asked. `src/core` has no clock: the page sets `profile.today`, which goes to the server with the hero of the player but is not saved.

## Languages
Arabic is what is learned; the language that explains it can be chosen (`src/platform/language.ts`, kept on the device as `rihla-lang`, not in the save). The code stays plain English.
- **Translations:** `src/lang/{fr,es,nl,zh,tr,ur}.json`. `texts` goes from the English text to the other one, `words` holds the meaning of each word to learn, by its Arabic. Only the chosen one is loaded, before the game itself; choosing another loads the page again.
- **How a text finds its translation:** while building, `tools/texts.ts` (a Vite plugin, see `vite.config.ts`) puts `T("…")` around every text it knows, also in templates: `Level ${n}` is `"Level {0}"`. So a new text only has to be translated. `T` is written by hand for single small words (they could be ids), for texts put together from parts, and where one English word needs two translations: `T("Traveler//style")`, the part after `//` is only a note.
- **In a translation** `{0}` can stand elsewhere, and `{0|day|days}` is one of two words by the number. French and Spanish join "de le" and "a el" by themselves.
- **After adding or changing a text:** `npm run texts` says what is not translated yet and takes out what is not used any more. A test fails as long as something is missing in one of the languages.
- **The server and the tests are always English.** Texts the server sends to a party are translated in the browser by `fromServer`, so friends can each have their own language.
- **Never compare a shown text** with an English one, and never save one: use the id.
- Chinese has no letters in our fonts and uses those of the device.
- **Urdu goes from right to left** (`rtl` in `src/lang/index.ts` puts `dir="rtl"` on the page). `src/styles/urdu.css`, only loaded for Urdu, has its letters and what differs. So write sides that follow the text as `margin-inline-start`, `padding-inline-end` and `text-align:start`; `left` and `right` are for places on the screen, like the buttons over the game. Names in the world with letters that join are drawn as real text (`label` in `src/render/scene.ts`).

## Lists of records, and the dungeon of the day
`net/board.ts` has the rules of a list that everybody shares, `worker/board.ts` is one Durable Object for each list, found by its name, and `/api/board/<name>` reads it (GET) or notes a record first (POST). `boardKind` decides from the name which lists there are, whether the lowest or the highest number is best, and when a list deletes itself. A list keeps the best of each account; the name comes from the account, never from the page. A new list needs a line in `boardKind` and in `boardsNow`.

`core/daily.ts` makes the map of a day (`dailyStage`, with `Stage.daily` set to the day) and has its rules; `ui/daily.ts` the window, the list and the clock of the server (`skew`, because the clock of a device can be wrong). `Game` gets `luck` there: map and raiders come from the seed of the day, finds and hits from `luck`. **Cost:** two requests for each win and one each time the window is opened.

## Words with friends
With friends the game goes on while somebody answers. `Player.word` is the open question: `stepWord` keeps its time and keeps the player safe. `Player.owed` are chests that still ask this player; `takeShare` gives the find. The event `free` closes the window of whoever ran out of time. `Game.asking` is only for a party (or a player alone) that fell in front of a leader: the world stands still, `pot` counts the right answers of all, and `standUp` follows when there are enough. Before a journey the room holds `travel`, and `behind()` names who has not chosen on the stairs; words of the gate hold nobody up (`App.learnHere` asks them on the next map). The answers themselves are checked on the page of the player.

## People on the map
`core/keepers.ts` places the gatekeeper and the treasure keeper at the end of `buildMap`, with a row of chance of its own, so a map stays the same as without them. The gate is a thing with `shuts`, like the iron door, and `unlock` opens it. `Player.word.lesson` is a lesson that is open, with the answers that are missing; `gateRight` counts the right ones of all. The questions are made and checked on the page of the player (`core/grammar.ts`, `ui/keeper.ts`), which tells the room with `learn` how many are left. `passed`, `tell` and `picked` are the events. The merchant needs nothing from the room: `core/market.ts` makes his goods, answers and understands texts, and `app.ts` keeps one `Market` for each map on the page of the player. The road guide (`placeGuide`) needs a dead end of its own: `fork` in `core/map.ts` adds a room with the role `dead` to the plan, on the other side of the screen from where the main way goes on, and nothing leads round it. His doors are things of the type `fork` with `shuts`, and the wrong and the right one are known on every page (`right`). The lost traveler (`placeLost`) puts three things of the type `ware` in a dead end. `Game.held` is what is carried; it travels with the goal of the map, so a page that comes back knows it. `way`, `turned`, `want`, `held` and `helped` are the events. In a party `tell` carries which part this player hears, `shout` sends a word by its number in `CALLS`, and the room lets nothing else through. `profile.grammar` counts right answers of each rule. The clue is made from the map itself (`clueOf`), so it is always true.

## Gadgets, craftwork, challenges, tries
Numbers and texts are in `content/gadgets.ts`, `crafts.ts` and `twists.ts`, the rules around the save in `core/gadgets.ts`, `core/crafts.ts` and `core/plays.ts`; what they do in a fight is in `game.ts` (`useTool`, `twist`, `sheet.craft`). The two choices on an item come from its `uid` and are never saved, only what was chosen (`Item.craft`). Tries are counted in `app.ts` when a map begins, on the clock of the player.

## Endless dungeon
`content/deep.ts` makes a floor into a `Stage` (`floorStage`), with the number 1000 + floor as its `index` and `deep-<floor>` as its id. Whatever may be a floor is found with `stageAt` or `stageById`, never with `STAGES[n]`; numbers 900 to 999 are for the dungeon of the day. `Stage.floor` tells the rules that it is one, `Stage.place` is the map of the story whose weapons it drops. `core/deep.ts` has the starts, the record (`profile.deep`), the things from the stairs (`Player.boons`, `Player.pick`) and `comeAlong`, which carries heroes from one floor to the next, alone in `App.enter` and in a party in `Room.start`. The room counts in `behind()` who has not chosen; a page sends its choice with `pick`, and the map message brings `b` (what is carried) and `down`. `ui/stairs.ts` is the window between two floors, `App.dive` what one way down brought so far. `npx tsx tools/deep.ts [hero] [tries]` measures how deep a bot gets after each part of the story.

## Lists of records
`worker/board.ts` is one Durable Object for each list, `net/board.ts` has the rules, under `/api/board/<name>`. A list has a name (`boardKind`), and whether the lowest or the highest number is the best. The name of the player comes from the account. The record of a player is sent again whenever the server does not know it (`ui/deepest.ts`). A deleted account leaves all lists (`boardsNow`).

## The camp and items on the ground
`src/content/village.ts` has the places, prices and missions; `src/core/village.ts` the rules. Who lives in the camp follows from the beaten rescue maps and is never stored; the levels, the harvest, the lessons, the missions and the store are in the save (`village`, `store`). `passMap` runs once after every beaten map. The tiles of the four places are the same for everyone, so a party shares one camp; `villageProps` gives what stands on them, from the player's own save, and the scene draws it locally.

The dry oasis works the same way: `content/oasis.ts` has buildings, prices, words and gifts, `core/oasis.ts` the rules and what stands there (`oasisProps`), `render/oasis.ts` the drawings, `App.raise` the lesson before a level. `profile.goods` holds wood, seeds and water, `profile.oasis` the levels. `placeWood` puts the piles on a finished map and `Game.sow` rolls for goods, both with chance of their own, so everything else on a map stays the same as without them. In a party the room tells what a player found with the event `good`; what the oasis gives after a map (`oasisGives`) is worked out on the page of the player, so the room knows nothing about it.

An item that a player puts down is a `Drop` with `owner: 0` and `by`. In a party the bag is on the player's side: `give` sends the item, which waits in `Mirror.giving` until the room says `gave`; without an answer it comes back after 8 seconds. `take` asks for one; the room checks the distance and gives it to the first who asks. `fairItem` cuts impossible values.

## Speaking
`src/platform/voice.ts` is the one way to listen: `listen(right, done, hints, tell)`. It has two ears.

- **The browser** (`ar-SA`), where it understands Arabic. Its maker may receive the sound.
- **The listener of the game,** where the browser does not: Brave has the interface but every try ends in an error, Firefox has none, and others are found out by an error that is not about the microphone (`deafError`, kept as `rihla-ears`). `platform/mic.ts` records, `core/ear.ts` finds the beginning and end of the word, `platform/listener.ts` loads a small speech model and `listener.worker.ts` runs it away from the page with `onnxruntime-web`. Everything happens on the device. About 23 MB are loaded once and kept in the cache `rihla-voice`; the model is in `public/voice`, with its source and license.

The model alone writes only about two of three single words right. So `core/hearing.ts` asks it how well the words that the game waits for (`hints`) fit the sound, compared with mere noise and with nine other words. Give `hints` in every new call of `listen`. When one word does not fit at once, the same sound is heard again at two other speeds (`SPEEDS`) and the mean of all three decides, with a little grace towards similar words (`close`), and more when the word was missed before (`missed`). Pieces with letters that are not Arabic are never written. `core/ear.ts` puts the border between the room and the voice at the geometric mean of both, so the end of a word is also found in a loud room.

Measured on 106 single words by many people (Arabic speech commands) that were not used to choose the numbers, before and after 0.68.0; "again" is the grace of a second try with the same sound:

| Sound | right word before | now | again | wrong word before | now | again |
|---|---|---|---|---|---|---|
| clean | 87% | 93% | 96% | 0% | 1% | 3% |
| noise | 65% | 82% | 90% | 1% | 1% | 5% |
| loud noise | 23% | 63% | 75% | 3% | 4% | 10% |
| narrow, like a telephone | 89% | 93% | 94% | 2% | 3% | 3% |
| a room with echo | 73% | 86% | 91% | 2% | 2% | 4% |
| high and fast, like a child | 80% | 90% | 94% | 3% | 3% | 5% |
| the beginning cut off | 80% | 85% | 92% | 1% | 1% | 3% |

All but "clean" are the same recordings, changed by a program. Of 60 short sentences (Common Voice) all were found among three; mere noise was never accepted in 72 tries. About 0.3 seconds for a word on a computer. Nobody measured learners with an accent yet. The numbers in `HEARING` and `EAR` come from such recordings; measure again before changing them.

The private test version stands inside another page without a microphone; `tools/build-page.mjs` leaves the listener out, and `NO_MIC` says so to the player.

When the microphone is refused, it stays off until the page is loaded again. `src/core/said.ts` decides whether a text is the word, and has the tests. `aloud` turns any question into one that is said; `wireSpeech` in `ui/quiz.ts` changes it back when speaking does not work. The server gets only the answer, never sound or text. A call to the companions is `unit: 3` in the input.

## Conversations
`content/talks.ts` has the people, the lines, the gifts (`TALK` holds the amounts) and the steps (`TALK_STEPS`, `TALK_FROM`); `core/talks.ts` decides how hard it is (`talkStep`), who has a question, what comes next, what an answer counts for and what it brings; `ui/talk.ts` shows it. `saidWhich` in `core/said.ts` finds out which answer was said, from the words that the other answers do not have. In the save `talks` counts how often each was held and `village.spoke` who already gave something; `passMap` empties it.

## Story
`content/story.ts` has the scenes as text: who stands where (`"hero -1.2, tomato#2 1.5"`), what stands where, and the lines `[who, Arabic, English, what happens]`. `core/story.ts` reads what happens (`"walk hero 1; wait 0.5; strike hero"`, words in `DOES`) and says which scenes are due. `core/script.ts` makes the pronunciation from the vowel marks, so nobody has to write it. `render/stage.ts` draws a scene on its own canvas with the pictures and drawings of the game; a picture that is missing is left out, and loading waits at most 5 seconds. `ui/film.ts` shows it with the words and ends with "done", "skip" or "cut" (something else needed the screen). `App.watch` plays scenes one after the other.

`content/upper.ts` has the words and sentences for whoever speaks Arabic; their `pic` is empty, so every question has to ask `clueOf` instead; only the word card and the word list show their painted picture (`ui/wordart.ts`). `content/arabic.ts` has the levels and the steps from English to Arabic, `content/storywords.ts` the words that only the story teaches. `core/lines.ts` finds the words of the game in each line (`wordsIn`: without the article, with the endings listed as forms), decides the step of a scene (`stepOf`), what is asked (`askLines`) and which words come back (`againWords`). Everything is made from the lines themselves, so a new scene gets its questions without extra work. In the save `arabic` is the chosen level, null until it was asked; words of the story are in `words` and `review` like all others.

A party: the page sends `story` when it starts and stops watching, and the room keeps that hero safe (`TIMES.story`).

## Adding things
- **Gadget:** `GADGETS` and `TOOL`, its effect in `Game.useTool` (one that stands on the ground is a `field` with a `look` of its own, drawn in `Scene.paintAreas`; one that works for a while has its seconds in `HeroState`, also in `ownRow` and `Mirror.mine`), a sound in `TOOL_SOUND` (`app.ts`), an icon with its id in `ui/dom.ts`. **Craft:** `CRAFTS` at the end of its kind, its effect where `sheet.craft` is read. **Twist:** `TWISTS`, its effect through `twist(id)`. The tests in `tests/dungeon.test.ts` go through all of them.
- **Map:** a line in `ACTS` (`content/acts.ts`) with its `mood`: surroundings, shapes of rooms, places, weather, light. New kind of place: `setPiece` in `core/map.ts`; new thing in it: `Prop`, `PLACES` and `SHADOWS` in `render/shapes.ts`. New kind of goal: `GOAL_TEXT`, `Game.stepGoal`/`progress`, `map.ts` `fill`.
- **Scenery of a region or map:** a drawing with its name in `PAINT` (`render/scenery.ts`), and the name in `wild` of a region or a map in `content/acts.ts`. The core only knows the kind (`tree`, `rock`) and a `look`, so scenery never changes a map, a save or a party. The first tree, rock and lamp must be plain to see as one, because the treasure keeper asks for them (`tests/scenery.test.ts`).
- **Room with a task:** a `Role` in `core/map.ts`, given out in `roles`, its size in `wide`, what is in it in `fill`. **Door:** a `Thing` with `shuts`, the tiles it closes (4 while closed); `lockUp` places it with its key and leaves the way open when anything would not fit; `unlock` opens the tiles, also in `Mirror` when the room says that the door was used. Branches and joins never cross a door (`gate` in `buildMap`); `tests/map.test.ts` checks both.
- **Raider for a party:** as below, plus a line in `GUESTS` with its first level, rules in `core/team.ts`, what it does to a hero in `content/ails.ts`, its spoken lines in `content/voices.json` (Arabic only; what the own line means is `means`) (then `tools/make-voices.py`). Measure with `npx tsx tools/fights.ts` and `tools/matchup.ts`, and copy the two best classes into `content/matchups.ts`.
- **Raider:** a line in `FOES` with its trick (rules in `core/tricks.ts`) and what it does in one line, its picture in `art.json` (`render/pictures.ts` decides which ones a map loads), its juice colour in `scene.ts`, then name it in a region (`Act.foes`, which sets how much a group there is worth) and in the maps where it waits (`MapPlan.foes`, main raiders first). `core/packs.ts` puts groups together; `gait` is how it moves in a fight.
- **Leader:** `BOSSES` and `MOVES`; the moves in `core/leaders.ts`. A trick that has to be done first: `core/lure.ts`, with a `kind` for each leader (`LURES` in `content/lure.ts`): `crash`, `pit`, `camel`, `gate`. The question, the answers and the end of the trick differ, everything else is shared; `isSoft` says when he can be hurt. `Game.lure` is what everybody sees and goes to friends as a whole when it changes (`lu` in `Shared`), only the camel walks by itself (`lp`); an answer is `Game.sayTo`, which `Mirror` sends as `tell`; `throughSkin` is the part of every hit that counts; `ui/lure.ts` shows the question, `Scene.paintPits` the pits, things and gates. The bot in `tools/bot.ts` has to know the trick too.
- **Class:** `HEROES`, three ordinary `WEAPONS` and the first one in `STARTER`, weapon names in `BASES`, body in `BUILD` (`armor.ts`), head in `import-art.py`, movement in `rig.ts`.
- **Weapon type:** the end of `WEAPONS` (`content/weapons.ts`) and of `BASES`, its drawing in `render/forge.ts` (older ones in `weaponOf` in `armor.ts`), its way of holding in `Pose` (`rig.ts`), its `chain` of attacks, its passive in `core/arms.ts` (older ones where `arm` is used in `game.ts`; `armFly`, `lie`, `homing` and `armCatch` are for shots that fly a way of their own, as the traps, the high arrows and the flying shield do; numbers in `ARM`), its big moment, if it has one, in `core/moments.ts` with `big` in `WEAPONS` (`npx tsx tools/feel.ts` measures what passive and moment add), `hard` for one that is hard to get (`core/hunt.ts`), its lines in `Scene.attack`. The test compares its damage with the others of the class. With `maps` it is a rare type, found only there, and early on maps one or two regions before when playing harder (`earlyOn`, by itself unless it is `hard`); `home` is the map where it drops for certain the first time (without `home`: each of its maps); without, `weaponsOn` gives it its turn. `makeItem` gets the level of the map as `map`; what does not come from a map is made with `bare`, without weapons.
- **Ability of any weapon:** the end of `POWERS`, its effect in `game.ts` or `arms.ts`, and its bit and colour in `GIFTS` (`render/gifts.ts`; a test looks for it). When it makes the weapon shine: `chargeOf` there.
- **Text in the world:** `fx.number` or `fx.word`, with `minor` true when nobody misses it in the fight with a leader; `fx.tally` for many amounts that belong together. The place is found in `render/lanes.ts`.
- **Mark on a raider:** its field in `FoeState`, a place in `packMarks`/`readMarks` (`core/marks.ts`, so friends see it), its shape in `SHAPES` and its place in `paintMarks` (`render/marks.ts`). All shapes are in one picture and the sprites are used again, so marks hardly cost drawing calls. What slows is told by `by` in `hitFoe` and kept in `slowBy`, only for the picture.
- **Companion:** the end of `UNITS`, picture through `import-art.py`; a new ability in `core/allies.ts`.
- **Armor style:** the end of `STYLES`, names in `BASES`, shapes in `armor.ts`; see ART_GUIDE.
- **Extra value or ability:** `AFFIXES` / `POWERS`; with `unique` it is a named legendary item (at least one for each weapon type, exactly one for each other place); a weapon without a picture in the sheet is drawn by `ownWeapon` in `armor.ts`, or in the colors of `TINTS` in `forge.ts`. What is `late` is found only after Green Oasis. Abilities need their effect in `game.ts` and a test.
- **Scene:** an entry in `SCENES` (`content/story.ts`), short easy Arabic with all vowel marks; a new speaker goes in `ACTORS`. `tests/story.test.ts` checks the words, the cast and what they do.
- **Conversation:** the end of a person's list in `TALKS`; every last fitting answer needs a gift, never a weapon. `tests/talks.test.ts` checks the Arabic and that each answer can be told apart by voice.
- **Durable Object:** a class exported by `worker/index.ts`, a binding, and a new tag at the end of `migrations` in `wrangler.jsonc`, never in between: Cloudflare only runs what comes after the last tag it knows.
- **Building or level of the oasis:** the end of `BUILDINGS`, its place in `TURN` (`core/oasis.ts`), its drawing in `DRAW` (`render/oasis.ts`), its gift in `oasisGives`, its name in `hud.ts` and `atlas.ts`. New words go at the end of `OASIS_LIST`, not in `order.ts`. `tests/oasis.test.ts` checks words, prices and that each place can be reached.
- **Word:** `content/words.json`, with vowel marks, pronunciation and a picture that preferably no other word has: a sign, or `#name` for a drawn one in `content/pictures.ts`. The painted picture that is shown is `public/art/words/<name>.webp`, with the name in `content/word-art.json`; without one the sign is shown. Also give it a place in `content/order.ts`, the order of teaching; `tests/words.test.ts` checks that every word is there once and that words of one kind stay apart. To write a word or phrase in another way, keep the old spelling in `was`: `readProfile` moves what was learned to the new one.

## Saves
The server has the save of each account, with a number `rev` that goes up with every write. A write only counts when the page knew the newest `rev`; otherwise the game stops and the player loads again. The device keeps a copy in `localStorage` (`rihla-save-<account>`) and what it last exchanged (`rihla-sync-<account>`). `pickSave` decides which one counts, and asks when both went on. `rihla-save` is the save from before accounts; it moves into the first account made there, and is only removed after the server has it. Nothing is stored before the game has taken its journey with `account.load()`, because until then it holds an empty one.

**Going back:** `Account.rewind` uses the point-in-time recovery of Cloudflare (30 days), which puts back the whole object: save, password and places signed in. It gives a mark that leads back; the page keeps the last one in `rihla-undo`. It does not work under `wrangler dev`, so it can only be tried on the live game. `public/find.html` is a page on its own that reads the copies in `localStorage` without starting the game (which would replace them), and writes only when the player presses a button.

`readProfile` accepts anything and returns a valid profile. Never rename ids of maps, heroes, skills, talents or powers, and never reorder `BASES`, `STYLES` or `DYES`: saves point to them by number. New entries go at the end.
