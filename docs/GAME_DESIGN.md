# Game design (version 0.9)

Numbers live in `src/content/`; this page explains the rules. When a rule changes, change this page too.

## The loop
Camp → pack potions and food → fight, loot, reach the goal → gate → repair, improve, learn → older maps and work from the notice board until the hero is strong enough → next map, or a beaten one as a challenge.

## Accounts
Playing needs an account: a name of 3 to 14 letters and a password of at least 8 characters. No email is asked. Capitals make no difference in a name. Friends see it in a party, and other players in the list of who is online. When it is made, a recovery code is shown once; it is the only way to set a new password.

The journey belongs to the account. A journey from before accounts comes along with the first account made on that device. When two devices both went on, the player chooses which journey stays. After 10 wrong passwords in 15 minutes an account waits. An empty journey is never offered beside one with progress. Under Account in the menu the player can put the whole account back to a time up to 29 days ago, see what was there, and return; signing out and deleting the account are there too.

## Languages
The game explains itself in English, French, Spanish, Dutch, Chinese, Turkish or Urdu; what is learned is always Arabic. The first time it takes the language of the browser. It can be changed at the top of the sign-in screen and in the menu, at any time and without losing anything. The button in stories and conversations that shows the meaning carries the short name of the language (EN, FR, ES, NL, 中, TR, اردو). In a party everybody has their own language. In Urdu the windows go from right to left; the buttons over the game keep their places, and "left" and "right" always mean the screen.

## Controls
A player with a mouse is asked once how the hero should walk; the menu shows both ways and can change it at any time.

**Click to walk (standard).** Right-click the ground to walk there around everything; hold the button to keep following the mouse. Click a raider to walk up and attack it until it is defeated; the hero then takes the next raider that is close. Click a chest, cage or well to use it. Q W E R (or 1 2 3 4) are the skills, aimed with the mouse; D or 5 health potion, G stamina potion, Z dates, X soup, T the gadget (aimed with the mouse), Y the arrows of the Archer, Space or 6 dodge, 7 8 9 the abilities of the companions, A attacks the nearest raider, S stops, F uses. The left button does the same as the right one.

**WASD to walk:** the mouse aims and attacks, 1 2 3 4 are the skills, F the gadget, Y the arrows. In both ways I (or B) opens the bag, K the skills, U the companions, M the map, L the notice board, O the gadgets, N the story, V the village and C the oasis (in the camp) and P playing together; the same key closes the window. **Own keys** (`src/core/keys.ts`): every key can be changed in the window "Keys", separately for both ways to walk. A key does one thing only: when it is the main key of another action, the two change places, and no action is ever without a key. Escape and the arrow keys stay as they are. Only changed keys are in the save. **Touch:** a stick under the left thumb and buttons on the right, or a tap on the ground or on a raider. Dodge lies beside attack, and the thumb that attacks can slide onto it. A touch up to 20 px beside a button counts for it. For 4 seconds after walking a tap only counts on raiders and things, not on the ground. Nothing that can be pressed lies where the left thumb walks. On a phone the camera stands a quarter further back than the size of the screen asks for (`Scene.lookFrom`), with letters that much larger. The rules for orders are in `src/core/orders.ts`.

## Windows
One quiet surface, few words, and one orange button for what the player most likely wants. Explanations are behind "?", details under a line that opens. What is tapped (item, companion, gadget) shows at the lower edge of the window, or on the right on a phone held sideways, so the list stays in place and the buttons stay under the thumb. A window shows only the money it can spend.

**The bag** shows what was found on the first screen of a phone. The hero and the nine worn places are a strip above it; the number of the power opens strengths and sets there, and on wider screens they are always open. **Several items at once:** “Select” (or Ctrl and a click) marks items with a tick, and the lower edge has what works for all of them: scrap, merge when exactly these go together, the store while in camp, or the ground. A button for each rarity marks all of it, without what is stronger than the worn item. Scrap needs a second tap when something epic, legendary or stronger is among them. **The first hero** is chosen from all five at once; the bars belong to the one that was tapped, and a button starts.

**One style** (top of `src/styles/main.css`): seven text sizes, `--s1` (14 px) to `--s7`, and `--s8` for the name of the game; four corners, `--r1` to `--r4`, besides circles; one list of named colours. New windows use these names and no new values; `tests/style.test.ts` checks it. Text has a contrast of at least 4.5 to 1, large text and symbols 3 to 1. What cannot be used is sand-brown with dark text, not see-through. An empty star is an outline. What is tapped gives way a little; with "reduce motion" on the device nothing in the windows moves.

**Bars** (`src/core/gauges.ts`) are calculated from the real rules. For damage, health and armor of an item, and damage and health of a hero, a full bar is legendary equipment of the hero's level (or the item's, when that is higher), improved as far as it goes. Armor in percent, critical hits and speed of a hero are full at the most the rules allow, skill damage at +100%. Damage of a weapon is one basic attack on average, so that a slow hammer and quick twin swords can be compared; speed is attacks in a second and reach is in steps, both compared with all types of weapon. Green is what is won compared with the worn item, red what is lost.

## On top of the world
**The fight bar:** every slot has the same dark ground, and the picture in it is the only colour; the weapon has an orange edge. With a mouse everything is in one bar at the lower edge: weapon and abilities, the heart (health, and the shell above it), potion, dodge, supplies, gadget, arrows; stamina and XP are thin lines below. Supplies that are used up stay as faint pictures, so nothing jumps. On a phone the slots are round and lie around the right thumb, and health and stamina are bars at the top left.

**The mouse pointer** (`src/ui/pointer.ts`, only with a mouse): a golden arrow, green on what can be clicked, a red and white target over a raider, and a golden sight on maps when the keys walk. Each has a dark line and a light or red rim, so it stands out on sand, grass and at night. They are pointers of the browser itself, so they never lag.

**While raiders are close** (within 9 steps and awake, or a leader, and 2.5 seconds after) a phone shows only what a fight needs: bag, skills and companions lie behind one button that opens them for 5 seconds, the small map is smaller, and the level is hidden. On a desktop there is room and they stay. The goal is shown whole with its Arabic for 8 seconds whenever it changes, then as one line, and not at all next to the bar of a leader.

**The map** (`src/render/atlas.ts`): the small map in the corner follows the hero and shows only land that a hero has been near. A tap on it, or M, opens the large map: all land that was seen, as large as it fits, with a list of the marks that are in the picture, and names of the places in the camp. It never shows more than what was seen; the arrow gives the direction of the goal once it was seen, as on the small map; a locked door is a grey-blue square, a key a yellow dot. On long maps the marks are smaller. It is a window like the others: alone the journey waits, with friends it goes on.

**Messages** (`src/core/notices.ts`): one large message at a time. The Danger sign, Knocked out and To the gate go first, then great finds, then the rest. One that started is finished; one that waited too long or is no longer true is left out. On a phone the small lines share that place and wait. How long a text stays depends on its length.

**Great moments** each have their own look and sound, larger the rarer they are: a new level (ring), an epic find (thick ring), a legendary find (rays), a beaten leader (dark band with the name, and a second of slow motion when nobody else plays along). No music, only short effects.

**Winning** (`src/ui/rewards.ts`, `src/core/rewards.ts`): the window at the end of a map shows the XP of this map in a filling bar, once per level that was reached, then the finds one after the other, the rarest last. Everything has its place from the start and the buttons work at once; a tap anywhere shows all of it. With "reduce motion" nothing moves. Nothing is decided by this window: what is shown was found before.

**Better finds:** a find is better when the hero can wear it now and has more power with it (`gainOf`). A green arrow marks it. On the way a button offers it for 9 seconds, never while raiders are close; at the end of a map one button puts on everything better. What was worn goes into the bag. An opened epic or legendary find can be worn at once too.

**Text** is at least 14 px. The menu has three sizes (1, 1.15 and 1.3 times) for windows, scenes and what is written in the world. The choice is kept on the device, not in the save.

## Fighting
- **Stamina** (0–100, called `vigor` in the code) comes back slowly, and a little with every basic hit. Skills use it and have their own waiting time; a dodge costs 12. Without enough of it neither works.
- **Dodge:** two charges; nothing hits you while you dodge. Pressed up to 0.25 seconds too early, it still comes. Without a direction the hero rolls out of red shapes and away from raiders (`wayOut`); without danger straight ahead. A dodge just before a hit lands is **perfect**: 25 stamina and 1.8 seconds of sure critical hits.
- **Health potions** heal 40%, with 5 seconds in between. After each loss on the same map the next try starts with one more, up to three more. See Potions and food.
- **Red shapes** fill up from the inside. When the colour reaches the border, the hit lands. At most three raiders (later five or six) strike up close at the same time.
- Armor reduces every hit, up to 70%.
- **Low health shows on the whole screen:** below half the edges turn red, below about a third the colours fade, a heartbeat is heard and seen, and a warning stands on the screen for 2 seconds, at most every 10. Below half a bar at the hero's feet shows the health. With "reduce motion" on the device nothing pulses.
- **What a weapon does can be seen on the raider.** Stunned: it sinks together and sways, three stars go around its head. Slowed, for any reason: the whole raider turns blue. Some also show the reason: a rope around the feet (rope dart, net), sand (sand, smoke, skills), something sharp in the way (throwing knives, arrow rain). On fire: flames. Tied together: a rope around the body, and one to the next raider. Also cuts, cracks, a soft spot, and knives that nail it down.
- **What comes back flies to whoever gets it,** only when it really gives something: red drops for health, a blue-green wave for stamina, green drops for companions.
- **Every ability that any weapon can have has its own bit and colour** that leaves the weapon in a fight. The weapon shines when strength has gathered (rising speed, harvest, full swing, firm stance, waiting) or the next attack is the special one. Rind stands around the hero in one to four plates, one for every 5% of health.
- Signs come first, small bits second: above ten marked raiders, or on a phone that cannot keep up, the bits are left out.
- Knocked out: back to camp or try again; everything found is kept.

## Classes
There is no magic, so there are no mages. Every class starts in plain gear that is visible on the body: a simple weapon, gloves, belt, legs and boots. The other places are empty until something is found.

| Class | Way to fight | Always on | Skills (level 1, 3, 6, 10) |
|---|---|---|---|
| Swordsman | Fast blade. Stays close and never stands still. | Rhythm: every hit with the sword makes the next ones 3% faster, up to 24% | Flying Crescent, Dash Strike, Sand Whirl, Hundred Cuts |
| Archer | Strong from afar, weak up close. Keep moving. | Long shot: +25% damage to raiders more than 5 steps away | Arrow Fan, Piercing Shot, Arrow Rain, Storm Arrow |
| Heavy Swordsman | Slow and tough. Every blow with his huge sword stuns. | Sturdy: takes 12% less damage and breaks guards twice as fast. With friends, raiders he hits go for him | Ground Slam, Boulder Leap, Stone Skin, Earthsplitter |
| Support | Keeps the caravan alive and makes companions fierce. | Leader of the caravan: companions hit 45% harder and have 45% more health | Bandages, Pushing Charge, Rally Banner, Caravan Charge |
| Assassin | Bow from afar, two daggers up close. Quick in, quick out. | First strike: +40% damage to raiders that are still unhurt, and to stunned ones | Shadow Step, Ring of Knives, Smoke Pot, Ten Marks |

Each hero has an own level (up to 50), equipment and points. One point per level, for skills (5 ranks, +18% each) or six talents (5 ranks). Points can always be taken back for free. **Practice:** every use of a skill counts; at 40, 130, 300, 600 and 1,000 uses it gets a step better (+6% damage, 4% less waiting). Gold, scrap and bag are shared.

The start screen shows bars for health, armor, strength (one basic attack, on average), speed (walking), range, stamina and companions. They compare the classes with each other in their first gear: the highest has a full bar, the lowest a quarter. `src/core/strengths.ts` calculates them from the real rules. Armor points and the size of the vigor bar are the same for everyone, so armor also counts Sturdy, and vigor is how fast it comes back while attacking.

## Weapon types
Each class has ten types of weapon: three ordinary ones, and seven rare ones that are found only on certain maps after Green Oasis. The type decides the basic attack and the passive; the level decides the damage, the rarity the number of extra values and how strong the passive is (15% more for each step), the style the shape and the set. Changing the weapon changes the attack at once, also in the middle of a map. All types of a class do about the same damage to one raider; a test guards that.

| Class | Weapon | Attacks in a row | Passive (common) |
|---|---|---|---|
| Swordsman | Curved sword | Cut, cut back, full turn | **Sweep:** +8% damage for every extra raider in the same cut, up to five |
| Swordsman | Long sword | Cut, long thrust, cut from above | **Pommel:** Every 4th hit stuns for 0.8 seconds |
| Swordsman | Twin swords | Left, right, lunge, crossed blades | **Second wind:** Every cut that hits heals 0.5% health |
| Heavy Swordsman | Greatsword | Slow swing, swing back, crash; all of them stun | **Unbroken:** +25% damage while you are below half health |
| Heavy Swordsman | Hammer | Crash, crash, shake everything around; the slowest, and stuns the longest | **Echo:** Every 3rd blow shakes the ground again for 50% damage |
| Heavy Swordsman | Battle axe | Full turn, full turn, split; short stuns | **Harvest:** Every defeat adds 5% damage for 5 seconds, up to five times |
| Support | Spear | Thrust, thrust, wide sweep, far thrust | **Reach:** +30% damage to raiders at the tip of the spear |
| Support | Mace and shield | Blow, blow, shield bash | **Shield:** You take 15% less damage |
| Support | Sling staff | Stone, stone, three stones | **Supplies:** Every hit heals your companions 2% health |
| Archer | Bow | Arrow, arrow, two arrows | **Heavy arrow:** Every 5th arrow goes through everyone and hits 80% harder |
| Archer | Crossbow | Bolt, bolt, bursting bolt | **Weak spot:** +40% critical damage |
| Archer | Short bow | Four quick arrows, then a fan | **On the move:** Shoot while walking at 85% speed |
| Assassin | Bow and daggers | Arrow, arrow, two arrows; stab, stab, full turn | **Switch:** The first hit after changing between bow and daggers is 60% harder |
| Assassin | Throwing knives | Three knives, three knives, seven knives | **Cripple:** Every hit slows raiders by 25% |
| Assassin | Ring blade | Ring, ring, two rings | **Return:** On the way back it hits 40% harder |
| Swordsman | Double blade (rare) | Turn, turn, turn, wide turn, all while walking | **Turned aside:** While you attack, 40% of what raiders shoot or throw at you is knocked away |
| Archer | Javelins (rare) | Throw, throw, long throw through everyone | **Barbs:** The third javelin in the same raider tears them all loose for 100% damage |
| Heavy Swordsman | Chain ball (rare) | Far crash, far crash, wide swing around you | **Full swing:** Every attack without a pause makes the next one 8% harder, up to five times |
| Support | Shepherd's crook (rare) | Hook, hook, sweep that stuns | **Flock:** Your companions go for the raider you hit and hit it 35% harder |
| Assassin | Twin sickles (rare) | Leap; cut, cut, cut, full turn | **Slip away:** After a leap that hits, nothing can hurt you for 0.3 seconds |
| Swordsman | Ribbon sword (rare) | Lash, lash, lash all around | **Way back:** Every lash strikes again on its way back, for 30% damage |
| Archer | Repeating crossbow (rare) | Six bolts in a row, then a pause to load | **Last bolts:** The last two bolts of every six hit 60% harder |
| Heavy Swordsman | Quarry pick (rare) | Chop, chop, long split | **Cracks:** Every hit cracks a raider for 5 seconds: it takes 8% more damage from everyone, up to three cracks |
| Support | Caravan standard (rare) | Stroke, stroke, the flag all around | **Colours:** When you hit, you, your companions and friends within 6 steps hit 10% harder for 4 seconds |
| Assassin | Rope dart (rare) | Throw, throw, circle around you | **Tangled feet:** Every 3rd attack ties up the feet of those it hits: 50% slower for 1.5 seconds |
| Swordsman | Thrusting sword (rare) | Stab, stab, stab, long stab | **Same spot:** Every hit on the same raider makes the next one 4% harder, up to eight times |
| Archer | Great bow (rare) | Arrow, arrow, arrow through everyone | **Firm stance:** Every arrow from the same place hits 10% harder than the one before, up to four times |
| Heavy Swordsman | Stone fists (rare) | Left, right, left, both fists | **Warm hands:** Every attack that hits makes all skills ready 0.2 seconds sooner |
| Support | Water pole (rare) | Swing, swing, water all around | **Fresh water:** When the last attack hits, you, your companions and friends within 5 steps heal 1.5% health |
| Assassin | Hand blades (rare) | Cut, cut, cut, lunge | **Running juice:** Every hit leaves a cut, up to five: each takes 12% of your damage every second, for 4 seconds |
| Heavy Swordsman | Battering ram (rare) | Charge, charge, heavy sweep | **Nowhere to go:** +35% damage to raiders with a wall or another raider right behind them |
| Assassin | Pepper jars (rare) | Jar, jar, three jars | **Hot ground:** Where a jar breaks the ground stays hot for 2 seconds: 9% damage, twice a second |
| Support | Spear and net (rare) | Stab, stab, net | **Held fast:** You and your companions do 25% more damage to raiders that are stunned or slowed |
| Archer | Cord bow (rare) | Arrow, arrow, three arrows | **Tied together:** Raiders you hit are tied together for 4 seconds: 30% of every hit on one also hurts up to three others |
| Swordsman | Sword and buckler (rare) | Cut, cut, bash with the shield | **Answer:** While you attack you catch 18% of all hits, and strike back |
| Archer | Fan crossbow (rare) | Five bolts, five bolts, seven bolts | **Kick:** Hits 30% harder within 2 steps, and every shot at a raider close by throws you a step back |
| Assassin | Long knife (rare) | Stab, run through | **The next one:** Whenever you defeat a raider, all your hits are critical for 1.2 seconds |
| Heavy Swordsman | Millstones (rare) | Stone, stone, two stones | **Rolling:** 18% harder for every raider the stone has already rolled over, up to five |
| Swordsman | Sheathed sword (rare) | Draw and cut through, full turn | **First cut:** After a second without attacking the first cut is 40% harder, after two seconds twice as much |
| Support | Tower shield (rare) | Shove, shove, run with the shield | **Cover:** Companions and friends within 5 steps take 15% less damage, and you half as much less |
| Support | Lantern pole (rare) | Stroke, stroke, set down the light | **Bright circle:** The last stroke sets a light on the ground for 4 seconds: raiders in it burn a little, and everyone hits them 12% harder |
| Swordsman | Sword and cape (rare) | Cut, cut, turn with the cape | **Side step:** After a dodge your next two attacks hit 60% harder and stun, and each that hits brings the next dodge a second closer |
| Archer | Blowpipe (rare) | Three quick darts, then three at once | **Heavy limbs:** Every dart in a raider makes it strike 6% softer for 5 seconds, up to five darts |
| Assassin | Grappling hook (rare) | Hook; cut, cut, hard cut | **Reeled in:** The hook pulls raiders to you, or you to captains and leaders; the first cut after that is 80% harder |
| Heavy Swordsman | Forge hammer (rare) | Blow, blow, blow, heavy blow | **Glowing iron:** Every blow sets raiders on fire for 30% of its damage |
| Heavy Swordsman | Stone pillar (rare) | Pound, pound, let it fall | **Fault line:** From every blow a crack runs 6 steps on through the ground, for 45% damage |
| Swordsman | Wind fan (rare) | Gust, gust, three gusts | **Head wind:** Gusts blow away what raiders shoot, and make raiders 20% slower |
| Archer | Sky bow (rare) | High arrow, high arrow, four at once | **Long fall:** Flies over everyone in front and hits a whole group; 6% harder for every step of distance, up to eight |
| Assassin | Snap traps (rare) | Trap, trap, three traps; stab, stab, full turn | **Patience:** Up to six traps wait for raiders and hold whoever steps in. One that has waited for a second hits 80% harder |
| Support | Flying shield (rare) | Throw, throw, hard throw; up close bash, bash, hard bash | **Good catch:** Jumps to up to three more raiders. Back in your hand, every raider it met gives you a rind that absorbs 1.5% of your health, up to 15% |

**The big moment.** Seventeen types have one: the player does something that fills a ring on the ground around the hero, and then one attack does far more than usual, with its Arabic word above it. What fills it is different for each type, so each asks for its own way to fight. Rules in `src/core/moments.ts`, numbers in `BIG` in `src/content/balance.ts`. A ring that nothing fills is lost after 8 seconds. Rarer weapons have a stronger moment, as with the passive. The other types have none, because their attack or passive already changes how one plays.

| Class | Weapon | Big moment |
|---|---|---|
| Swordsman | Twin swords | **Both blades** (سَيْفَان): Hit 14 times without a long pause: for 3.5 seconds every attack cuts twice, and you walk while you cut |
| Heavy Swordsman | Greatsword | **Payback** (رَدّ): Every swing that lands and every hit you take fills it: the next crash is far bigger, and stuns longer |
| Heavy Swordsman | Battle axe | **Whirl** (دَوَّامَة): Hits fill it, defeats fill it faster: then the axe spins around you for 2 seconds while you walk |
| Support | Spear | **Far thrust** (رُمْح): Hit 5 times with the tip: the next far thrust goes much further, stuns, and makes your companions strike harder |
| Support | Mace and shield | **Shield up** (تُرْس): Every 8 seconds the shield is ready: it catches the next hit whole, and strikes back at everyone around you |
| Archer | Crossbow | **Splinters** (شَظَايَا): Hit 5 times: the next bursting bolt breaks in the first raider, and five pieces fly on |
| Assassin | Bow and daggers | **Change of hands** (خَنْجَر): Change between bow and daggers: the first stab cuts and stuns everyone around you, the first shot sends five arrows |
| Assassin | Throwing knives | **Nailed** (مِسْمَار): Six knives in one raider nail it to the ground: go in, the next stab hits four times as hard |
| Heavy Swordsman | Quarry pick (hard to get) | **Shatter** (كَسْر): Crack a raider three times: the next long split breaks it open, and the pieces hit everyone around it |
| Swordsman | Thrusting sword | **Straight through** (طَعْنَة): Hit the same raider 10 times: the next long stab goes far through everyone and stuns |
| Archer | Great bow (hard to get) | **Full draw** (سَهْم): Four arrows from the same place: the fifth flies through everyone, hits three times as hard and throws them back |
| Heavy Swordsman | Battering ram | **Crash** (صَدْمَة): Push a raider into a wall or into others: all of them are hurt and stunned |
| Swordsman | Sword and buckler (hard to get) | **Answer back** (جَوَاب): Hits you catch fill it: the next bash strikes everyone around you, and nothing can hurt you for a moment |
| Assassin | Long knife (hard to get) | **Run through** (سِكِّين): Every defeat makes it ready: the next run goes twice as far through everyone, and nothing can hurt you on the way |
| Support | Tower shield (hard to get) | **Wall** (جِدَار): Hits you give and take fill it: the next run carries everyone off, and covers you and your friends with a shield |
| Heavy Swordsman | Forge hammer | **Red hot** (جَمْر): Hit with 7 attacks without a long pause: for 4 seconds every blow leaves burning ground and throws sparks at three raiders |
| Swordsman | Wind fan | **Storm** (عَاصِفَة): Hit with 9 attacks: the next three gusts become a storm that blows everyone around you away |

**Hard to get.** Five types, one for each class, are never an ordinary find: Quarry pick, Great bow, Sword and buckler, Long knife and Tower shield. Only whoever beats one of their three maps with the class it belongs to can find it. The chance is 3% the first time and grows by 1.5 points every time without it, so it takes about nine maps on average; every challenge star adds a seventh to the chance. The travel window shows the chance. Such a weapon is at least Epic, and it grows with the hero who wears it: its level is never below that of the hero. Rules in `src/core/hunt.ts`, numbers in `HUNT`. Whoever found one before 0.30.0 keeps it.

**Where weapons are found.** Every type is tied to certain maps; only harder play brings some of them earlier, see below. A map has one ordinary type for each class; the types take turns, so each is on two maps of every region. The first map has the weapon every class starts with. After Green Oasis every map also has rare types. A leader has all five that belong to the region; an ordinary map has three in Sea of Dunes, four in Night Citadel, and in Red Canyon and Storm Plains one for every class. The five that are hard to get are counted among these but found in their own way, see above. Half of the weapons found there are of these types, and the one for your own class comes three times as often as each of the others. A type that belongs to a region is found on three of its maps. One of them is its home: the first time a hero reaches the goal there it drops for certain. The five rare types from before drop for certain on each of their maps. The travel window shows what a map has, and every weapon shows where its type is found. Weapons come only from maps, so the trader and companion missions no longer bring them. Weapons that somebody already has stay as they are, and merging works as before. The rules are in `weaponsOn`, `raresOn` and `homesOn` in `src/content/weapons.ts`.

**Earlier, when playing harder.** More difficulty brings rare types of later maps to earlier ones. One step looks one region ahead, at the map in the same place there (The Broken Bridge gets what Shifting Sands has); two steps also look two regions ahead.

| Steps | Challenge in Story | On Hard | On Master |
|---|---|---|---|
| 0 | up to 3 ★ | | |
| 1 | 4 to 7 ★ | up to 3 ★ | |
| 2 | 8 ★ or more | 4 ★ or more | always |

A quarter of the weapons found then are of these types, three times as often for the own class. Their abilities and names are those of the later regions. The five types that are hard to get never come early, and the certain first drop stays on the home map. Night Citadel has no region after it, so nothing is added there. In a party the difficulty and the stars of the map count for everyone. 

**Much stronger raiders come with them.** For every step that comes from stars, raiders and leaders have 6 levels more, as in the region the weapons come from, and raiders 1.4 times the health and damage on top. The land is at least as hard as there and gives no more experience than there. Finds have the higher level too. So a hero who has just beaten the map has almost no chance; the challenge window names the level it is meant for (`levelForStars`), which is what the map ahead asks for. Nobody is kept out. Hard and Master have 30 and 60 levels more already, so there only the stars that bring another step count. Up to 3 stars nothing changes.

The travel window shows these weapons once a map was beaten. The numbers are `EARLY` in `src/content/balance.ts`, the rules `stepsOf`, `levelsUp`, `stepOn` and `earlyOn` in `src/content/weapons.ts` and `landAt` in `src/content/acts.ts`.

| Class | Weapon | Maps |
|---|---|---|
| Swordsman | Curved sword | 1, 4, 9, 12, 14, 17, 19, 22, 27, 30 |
| Swordsman | Long sword | 2, 5, 7, 10, 15, 18, 20, 23, 25, 28 |
| Swordsman | Twin swords | 3, 6, 8, 11, 13, 16, 21, 24, 26, 29 |
| Swordsman | Double blade (rare) | 17, 22, 27 |
| Heavy Swordsman | Greatsword | 1, 4, 9, 12, 14, 17, 19, 22, 27, 30 |
| Heavy Swordsman | Hammer | 3, 6, 8, 11, 13, 16, 21, 24, 26, 29 |
| Heavy Swordsman | Battle axe | 2, 5, 7, 10, 15, 18, 20, 23, 25, 28 |
| Heavy Swordsman | Chain ball (rare) | 16, 23, 26 |
| Support | Spear | 1, 4, 9, 12, 14, 17, 19, 22, 27, 30 |
| Support | Mace and shield | 2, 5, 7, 10, 15, 18, 20, 23, 25, 28 |
| Support | Sling staff | 3, 6, 8, 11, 13, 16, 21, 24, 26, 29 |
| Support | Shepherd's crook (rare) | 14, 20, 25 |
| Archer | Bow | 1, 4, 9, 12, 14, 17, 19, 22, 27, 30 |
| Archer | Crossbow | 3, 6, 8, 11, 13, 16, 21, 24, 26, 29 |
| Archer | Short bow | 2, 5, 7, 10, 15, 18, 20, 23, 25, 28 |
| Archer | Javelins (rare) | 15, 21, 28 |
| Assassin | Bow and daggers | 1, 4, 9, 12, 14, 17, 19, 22, 27, 30 |
| Assassin | Throwing knives | 2, 5, 7, 10, 15, 18, 20, 23, 25, 28 |
| Assassin | Ring blade | 3, 6, 8, 11, 13, 16, 21, 24, 26, 29 |
| Assassin | Twin sickles (rare) | 13, 19, 29 |
| Swordsman | Ribbon sword (rare) | 7, 9, 12 |
| Archer | Repeating crossbow (rare) | 8, 10, 12 |
| Heavy Swordsman | Quarry pick (rare) | 9, 11, 12 |
| Support | Caravan standard (rare) | 7, 10, 12 |
| Assassin | Rope dart (rare) | 8, 11, 12 |
| Swordsman | Thrusting sword (rare) | 13, 15, 18 |
| Archer | Great bow (rare) | 14, 16, 18 |
| Heavy Swordsman | Stone fists (rare) | 15, 17, 18 |
| Support | Water pole (rare) | 13, 16, 18 |
| Assassin | Hand blades (rare) | 14, 17, 18 |
| Heavy Swordsman | Battering ram (rare) | 19, 21, 24 |
| Assassin | Pepper jars (rare) | 20, 22, 24 |
| Support | Spear and net (rare) | 21, 23, 24 |
| Archer | Cord bow (rare) | 19, 22, 24 |
| Swordsman | Sword and buckler (rare) | 20, 23, 24 |
| Archer | Fan crossbow (rare) | 25, 27, 30 |
| Assassin | Long knife (rare) | 26, 28, 30 |
| Heavy Swordsman | Millstones (rare) | 27, 29, 30 |
| Swordsman | Sheathed sword (rare) | 25, 28, 30 |
| Support | Tower shield (rare) | 26, 29, 30 |
| Support | Lantern pole (rare) | 9, 15, 19 |
| Swordsman | Sword and cape (rare) | 10, 14, 19 |
| Archer | Blowpipe (rare) | 11, 13, 20 |
| Assassin | Grappling hook (rare) | 7, 15, 21 |
| Heavy Swordsman | Forge hammer (rare) | 8, 13, 20 |
| Heavy Swordsman | Stone pillar (rare) | 14, 22, 25 |
| Swordsman | Wind fan (rare) | 16, 21, 26 |
| Archer | Sky bow (rare) | 17, 23, 29 |
| Assassin | Snap traps (rare) | 16, 23, 27 |
| Support | Flying shield (rare) | 17, 22, 28 |

**Chains.** Attacks follow each other in a fixed row and start again after 1.3 seconds without attacking. The last one is the strongest.

**The metal** is decided by the style and gives the colour of every attack. It also adds something to the last attack of a chain:

| Metal | Style | The last attack of a chain |
|---|---|---|
| Steel | Traveler | Hits 25% harder |
| Water | Oasis Guard | Splashes: slows raiders and heals you a little |
| Sand | Dune Rider | Leaves whirling sand that hurts and slows |
| Mirror | Mirror Knight | Flies on as a bright cut |
| Stone | Canyon | Breaks the ground a moment later |
| Sparks | Storm Scout | Jumps on to three more raiders |
| Thunder | Thunder | Calls down lightning that stuns |
| Shards | Citadel | Throws six blades around you |

## Companions
Companions walk along, fight, can be knocked out, and stand up again after 12 seconds. One walks along at first, two after 4 maps, three after 12. They join from freed cages, from leaders, and from some captains, and can be hired in camp for gold: you always see exactly who you hire.

**Merging:** two equal companions with the same number of stars become one with a star more, up to five. Every star makes them stronger; from two stars they have an ability, which also starts by itself after a while.

| Companion | Role | Passive at 1 star | Ability from 2 stars |
|---|---|---|---|
| Slinger | Shooter | +8% gold and loot for you | **Hail of Stones:** Stones fall on the raiders for 3 seconds and slow them |
| Camel | Shooter | +8% stamina recovery for you | **Water Bags:** Heals you and all companions for 22% health |
| Blindfold Fencer | Fighter | +4% attack speed for you | **Turning Blade:** Cuts every raider around him |
| Fort Tortoise | Guard | +4% health for you | **Big Shot:** One heavy ball that crashes down and stuns |
| Falconer | Shooter | +2.5% critical hits for you | **Falcon Swoop:** The falcon strikes up to 6 raiders, one after the other |
| Moss Golem | Guard | +5% armor for you | **Stand Behind Me:** Shakes the ground; all raiders nearby attack the golem for 5 seconds |
| Crossbowman | Shooter | +9% critical damage for you | **Bolt Volley:** Seven bolts in a fan, right through everything |
| White Tiger | Fighter | +3% walking speed for you | **Pounce:** Jumps on the strongest raider nearby and stuns it |
| Lion | Fighter | +5% damage for you | **Roar:** Stuns and hurts all raiders around him |
| Tower Elephant | Guard | +6% skill damage for you | **Stampede:** Runs straight through the raiders and throws them aside |

## Class armor
25 pieces (src/content/classarmor.ts), five per class, one per region, slots helmet, shoulders, chest, gloves, cloak. Only that class can wear one. Each has a passive that grows 15% per rarity step; rules in core/game.ts. Found only on its maps (maps), surely on first clearing its home map for that class, and one or two regions early with Hard, Master or stars. Ten (hard: true, two per class) are hunted like hard-to-get weapons with hunts in the save (HUNT), never drop otherwise, are stronger (x1.18) and grow with the hero (keepUp). Art in src/render/classart.ts.

## The camp
Every person, place and building in the camp and the oasis has its name above it, with the Arabic name below that. The people met on the maps have both names too.

Travelers who were freed come to live in the camp. After the first map with captured travelers there is a farmer and a teacher, after the second a carpenter and a stable keeper. Everyone has a place with five levels, paid with gold and scrap; a place can be raised as far as the number of different rescue maps that were beaten (there are five). A yellow sign shows where something waits. In a party everyone sees their own village.

| Place | What it does | From level 1 to 5 |
|---|---|---|
| Field, farmer | Grows herbs for every map that is beaten, and holds those of four maps. From level 3 also a meal | 4, 7, 10, 14, 18 herbs |
| School, teacher | A lesson of five words after every beaten map, two can wait. All right: experience | 3%, 3.5%, 4%, 5%, 6% of a level |
| Workshop, carpenter | A store for items; nothing in it becomes scrap | 12, 20, 30, 40, 50 places |
| Stable, stable keeper | Sends companions on missions | 1, 1, 2, 2, 3 at a time, and they carry up to 75% more |

**Price of a level:** 150, 1,500, 5,000, 14,000 and 30,000 gold with 3, 10, 25, 50 and 90 scrap.

**Missions:** herbs or scrap (two beaten maps) or a find that is at least fine, or rare with three stars (four maps). More stars bring more. A companion that walks along stays, unless there is a second one of the same kind; one that is away cannot be merged.

### The dry oasis
South of the camp (`src/content/oasis.ts`). Six buildings with three levels each, paid with **wood** (piles on every map, at least three, walked into like jars; most lie off the main way), **seeds** (a raider drops one in 7.5% of cases) and **water** (wells, and 30% of the jars). In a party everyone gets the full amount, and everyone sees their own oasis. The places can be built one after the other, with the number of different maps that were beaten; each further level needs eight maps more.

| Building | From map | What it gives, level 1 to 3 | Price of the levels: wood, seeds, water |
|---|---|---|---|
| Well | 1 | 1, 2, 3 water after every beaten map | 4 2 2, 16 6 12, 34 14 30 |
| Orchard | 2 | Dates of strength after every 3, 2, 1 beaten maps | 4 10 6, 8 24 18, 16 50 34 |
| Bakery | 4 | With the first beaten map of a day 5%, 8%, 12% of a level | 10 8 5, 24 18 14, 46 38 28 |
| Guest house | 6 | 5, 10, 16 gold for each level of the hero, after every beaten map | 16 5 6, 36 12 14, 70 24 28 |
| Shop | 8 | Swaps 3, 2, 1 of one kind for 1 of another | 12 6 6, 26 16 16, 50 32 32 |
| Library | 10 | 1, 2, 3 more scrap for each right word at the cook | 14 4 4, 32 10 10, 62 22 22 |

**Words come first.** To build a level its three words are learned like in the school: shown once, then asked in two ways. A mistake only brings the word back. The picture of the building rises with every right answer. Only when all are right the price is paid and it stands; "Later" costs nothing. 41 of the 54 words are taught nowhere else, so the gate and the signs do not bring them first; afterwards they come back like every other word.

**It gets green again** with all levels together: the pool in five steps, the dry ground fades, palms replace stumps, then flowers, bushes, reeds and lamps. The gifts are small on purpose: they never replace playing older maps.

## Raiders
Six basic ways to fight: hit, throw, charge, slam, guard (blocks half until broken) and burst. On top of that every raider has one trick (rules in `src/core/tricks.ts`; the line for the player is `about` in `src/content/foes.ts`, shown in the travel window when its face is tapped):

| Raider | Trick |
|---|---|
| Tomato | Jumps at the hero from a few steps away; a circle shows where it lands |
| Blueberry | Splits into two little berries |
| Carrot Guard | Shield covers the front; from behind +30% damage, past the guard. It turns slowly |
| Eggplant Runner | Runs until something stops it; a wall makes it dizzy for 2 seconds |
| Pumpkin Stomper | A second, wider ring after the stomp, safe in the middle |
| Pineapple Thrower | Throws a pineapple that bursts where it lands |
| Melon Spitter | Spits five seeds in a fan, with room to stand between them |
| Lemon Bandit | Comes from the side. Takes gold with a hit and runs for 7 seconds, then comes back. Defeating it returns all of it |
| Orange Bandit | Charges twice |
| Plated Potato | Rolls and bounces off walls |
| Sandstone Golem | Digs and comes up under the hero; cannot be hit below ground |
| Radish Scout | Calls the nearest sleeping group (1.7 seconds; a stun stops it), once for each group. Hits and jumps back out of reach |
| Onion Fighter | Four layers; 15% faster with each one lost |
| Beet Thrower | Puddles that slow heroes to 55% |
| Iron Sweet Potato | Stomp throws the hero far back |
| Canyon Golem | Rocks fall where its charge ends; they hit raiders too |
| Chili Spearman | Spears leave a hot spot |
| Pepper Knight | Stops arrows for everyone behind it while its guard holds |
| Corn Lancer | Popcorn all around at half health |
| Broccoli Boxer | Comes from the side: three punches, then a pause |
| Storm Golem | Three strikes of lightning after its stomp; they hit raiders too |
| Coconut Brute | Hard shell, then +35% damage |
| Artichoke Archer | Jumps back, three arrows in a row |
| Pumpkin Knight | Loses its armor at half health: faster, but takes more |
| Bursting Durian | Bursts |
| Night Golem | Breaks into three small stones |

### Raiders that a party beats together
Eight raiders (`GUESTS` in `src/content/foes.ts`, rules in `src/core/team.ts`, numbers in `TEAM` in `src/content/balance.ts`). From their level on they take the place of others in a group, so that the group is worth about the same: in 16% of the groups for a player alone (half of that below level 13), in half of them in a party. Not in the endless dungeon.

| Raider | From level | What it does | What helps |
|---|---|---|---|
| Lime Sneak (two) | 4 | Waits behind the others, then leaps at the frailest hero (Archer, Support, Assassin) and hits those 40% harder. A red line shows whom it wants | A hit from anyone else stops it |
| Cherry Twin (two) | 5 | On one rope. One that falls is up again after 3.5 seconds while the other stands | Beat both quickly |
| Green Tomato | 7 | Throws a green splash. **Poison:** 3% of the health each second, for 6 seconds, never the last of it | Potion, a friend close by |
| Garlic Helper | 9 | Heals the hurt ones around it | Reach it first, or stun it |
| Zucchini Catcher | 11 | Throws a rope along a line and **holds** a hero for 3.5 seconds | A friend's hit on it, three own hits, a stun |
| Turnip Bodyguard | 13 | While its guard holds, others close to it take only 30% | Break its guard first |
| Red Onion | 16 | A blue cloud. **Tears:** you see and aim only 3 steps far, for 5 seconds | A friend close by |
| Sticky Date | 19 | A brown splash. **Glued:** no skills and no gadget for 6 seconds | Every basic hit takes some off, a friend close by |

- Splashes are shown on the ground first and then stay for 2.5 seconds.
- **A friend within 2.6 steps cures:** poison, tears and glue pass three times faster. Bandages, the tea kettle and the camel's Water Bags take everything away at once, for friends too.
- **With friends, raiders the Heavy Swordsman hits go for him** for 3 seconds (not leaders).
- **What someone has is always shown:** a sign over the hero, a ring on the ground, sign and name beside the friend's name, and below your own feet with the seconds left.
- **It is also said in Arabic** (`src/content/voices.json`): one line for whoever has it, another for friends within 16 steps. The recordings are in `public/voice`, made with `tools/make-voices.py`.
- The travel window names the two classes that are good against each raider (`src/content/matchups.ts`, measured with `tools/matchup.ts`).

**Every map has its own raiders** (`foes` in `src/content/acts.ts`). The first two are the main ones, the others are rarer. No two maps have the same main pair, every kind is a main raider somewhere, and some come from another region. The travel window shows who waits on the chosen map.

| Map | Main raiders | Others |
|---|---|---|
| 1 The Broken Bridge | Tomato Raider, Blueberry | Carrot Guard |
| 2 Date Palm Groves | Carrot Guard, Tomato Raider | Blueberry, Eggplant Runner |
| 3 Reed Marsh | Blueberry, Pineapple Thrower | Tomato Raider, Pumpkin Stomper |
| 4 The Old Mill | Tomato Raider, Pumpkin Stomper | Eggplant Runner, Carrot Guard, Pineapple Thrower |
| 5 Orchard Maze | Melon Spitter, Carrot Guard | Pineapple Thrower, Eggplant Runner, Blueberry |
| 6 Melon Camp | Pumpkin Stomper, Melon Spitter | Tomato Raider, Pineapple Thrower, Carrot Guard, Eggplant Runner |
| 7 Shifting Sands | Lemon Bandit, Orange Bandit | Blueberry |
| 8 Lost Caravan | Plated Potato, Lemon Bandit | Pineapple Thrower, Orange Bandit |
| 9 Bandit Hideout | Orange Bandit, Plated Potato | Lemon Bandit, Pumpkin Stomper, Eggplant Runner |
| 10 Sandstorm Pit | Lemon Bandit, Sandstone Golem | Orange Bandit, Plated Potato, Pumpkin Stomper |
| 11 Buried Road | Sandstone Golem, Blueberry | Plated Potato, Melon Spitter, Lemon Bandit |
| 12 Citrus Fort | Orange Bandit, Carrot Guard | Lemon Bandit, Pineapple Thrower, Sandstone Golem |
| 13 Canyon Mouth | Radish Scout, Onion Fighter | Beet Thrower |
| 14 Quarry Prisoners | Iron Sweet Potato, Radish Scout | Carrot Guard, Beet Thrower |
| 15 Echo Cliffs | Beet Thrower, Radish Scout | Onion Fighter, Carrot Guard, Eggplant Runner |
| 16 The Rockfall | Onion Fighter, Canyon Golem | Eggplant Runner, Iron Sweet Potato, Radish Scout |
| 17 Deep Gorge | Canyon Golem, Beet Thrower | Radish Scout, Plated Potato, Orange Bandit |
| 18 Carrot Stronghold | Carrot Guard, Beet Thrower | Onion Fighter, Radish Scout, Iron Sweet Potato, Canyon Golem |
| 19 Wet Fields | Chili Spearman, Pepper Knight | Corn Lancer |
| 20 Flooded Village | Broccoli Boxer, Corn Lancer | Beet Thrower, Pepper Knight |
| 21 Spear Hills | Chili Spearman, Eggplant Runner | Pepper Knight, Corn Lancer, Broccoli Boxer |
| 22 Eye of the Storm | Corn Lancer, Storm Golem | Broccoli Boxer, Chili Spearman, Eggplant Runner |
| 23 Broken Watchtowers | Storm Golem, Pepper Knight | Chili Spearman, Radish Scout, Broccoli Boxer |
| 24 Pepper Barracks | Pepper Knight, Corn Lancer | Chili Spearman, Broccoli Boxer, Storm Golem, Eggplant Runner |
| 25 Moonlit Approach | Coconut Brute, Artichoke Archer | Bursting Durian |
| 26 The Dungeons | Pumpkin Knight, Bursting Durian | Onion Fighter, Coconut Brute |
| 27 Captains' Court | Pepper Knight, Artichoke Archer | Pumpkin Knight, Coconut Brute, Broccoli Boxer |
| 28 Outer Wall | Bursting Durian, Coconut Brute | Artichoke Archer, Night Golem, Corn Lancer |
| 29 Inner Keep | Night Golem, Artichoke Archer | Pumpkin Knight, Broccoli Boxer, Coconut Brute, Bursting Durian |
| 30 Overlord's Hall | Pumpkin Knight, Coconut Brute | Pepper Knight, Artichoke Archer, Eggplant Runner, Night Golem |

**Raiders walk in groups that work together** (`src/core/packs.ts`):

| Group | What it is |
|---|---|
| Mix | Two or three kinds |
| Swarm | Many light ones of one kind |
| Wall | Shields in front, throwers behind. As long as a shield stands, the throwers of its group stay behind it: break it or go around |
| Big one | One heavy raider with light helpers |

A group is worth the same whatever it is made of: heavy ones are few, light ones many. How much a group is worth follows from the region, so the main raiders of a map do not make it harder. Waves and raiders in hiding are put together the same way.

**Easy to read** (`render/lanes.ts`, `Effects.place` and `tally`, `Hud.act`). While a leader is awake:
- His name and health are at the top edge (on an upright phone below the own health), and below them his question or one message. Nothing in the world is written above that line.
- The name of his move takes the place of his name for 1.6 seconds, in gold.
- Own hits on him are one number that grows, for at most 3 seconds, then a new one begins. Healing is added up the same way. Hits of friends have no number.
- Every other text gets a free place. Small ones (names of skills, hits on his raiders, finds) are left out when three texts are there already. Damage to the hero and what is said in Arabic for the trick are always shown.
- Companions show no stars and no names of abilities.

**Leaders** (`src/core/leaders.ts`) have moves that belong to their kind, with their name shown, in a fixed order that can be learned:

| Leader | Own moves |
|---|---|
| Melon Warlord | Rind (half damage until cracked, then dizzy for 1.5 seconds and in a pool of juice; a second one grows at half health), seeds from side to side, rolling, juice where he lands |
| Citrus Bandit King | Orange slices (every second one first), squirts of juice, peel that comes back, two charges in a row. Weapons hardly hurt him: see below |
| Carrot Chieftain | Into the earth and up under the hero with a ring after it, rows of growing carrots. Weapons hardly hurt him: see below |
| Pepper General | Hot breath and hot rain that stay on the ground, burning trail behind the charge. Weapons hardly hurt him: see below |
| Eggplant Overlord | Vines crossways, falling fruit, swelling (circle, then ring), skin that arrows bounce off for about four seconds. Weapons hardly hurt him: see below |

**Every leader but the Melon Warlord can only be beaten with Arabic** (`src/core/lure.ts`, words in `content/lure.ts`, numbers in `LURE`). Only 12% of every hit, burn and cut gets through. After the trick every hit does 260% for 7 seconds, then he gets up with a circle that is shown first, and a new question follows.

**The Carrot Chieftain** asks where something is:

1. Around him lie up to four pits, covered with sticks that hold a hero but not him. A board at each shows the picture of what lies in it: things whose words the players have met.
2. After three attacks he waits for 9 seconds and asks: أَيْنَ الْمِفْتَاح؟ (Where is the key?) The answers are buttons below his health; with a microphone they can also be said aloud. The fight never stops for it.
3. **Right:** the first time فِي الْحُفْرَة (in the pit) among other places. From the second time on he or she has to fit the thing as well: هُوَ فِي الْحُفْرَة for a key, هِيَ فِي الْحُفْرَة for an apple. After three falls the other place is only a small word away: above or near the pit.
4. He runs after whoever answered, for at most 14 seconds, and stomps when he is close. The others can hit raiders meanwhile. Over the pit with that thing he falls in and sits there for 7 seconds: every hit does 260%.
5. He climbs out with a circle that is shown first. That pit is closed for one question, and all things change. So he falls again and again, about three to seven times.

**The Citrus Bandit King** wants everything. A tree, a tent, a door and a stone stand around him, and an arrow shows the one he means: مَا هَذَا؟ (What is this?) The first time only the word has to be right, with هَذَا or هَذِهِ already fitting: هَذِهِ شَجَرَة. From the second time on also هَذَا or هَذِهِ. When it is right he shouts لِي! (Mine!), his way is shown on the ground for 1.3 seconds, and he runs into it head first. Whoever stands in the way is hit. He never charges at the same thing twice in a row.

**The Pepper General** is too hot to touch. A camel with water waits at the edge, and it takes orders, in two parts: first تَعَالَ! (come!), then it follows whoever called it, and when it is close to him صُبَّ الْمَاء! (pour the water!). From the second time on it may be a جَمَل (he) or a نَاقَة (she), and the order has to fit: تَعَالَيْ, صُبِّي. He fights on meanwhile. The camel cannot be hurt.

**The Eggplant Overlord** has four painted gates around him, each with a dry channel. An arrow shows the one that holds back the water: أَيَّ بَابٍ أَفْتَح؟ (Which door do I open?) The first time the colour is enough: الْأَحْمَر. After that it is a بَاب (he) or a بَوَّابَة (she), and the colour has to fit: الْبَابَ الْأَحْمَر, الْبَوَّابَةَ الْحَمْرَاء. The water runs, he follows whoever said it, and slips in the stream.

**For all four:**

**A wrong sentence, or the wrong pit, makes him stronger:** 12% more damage and 6% faster when he follows. At most three times, each fades after 20 seconds, and a fall takes all of it away. The answer is crossed out, the game says what it means or why it is he or she, and he asks the same again after one attack. No answer costs nothing. Mistakes never cost loot, and a player who only guesses still wins. A word counts as known when the trick worked without a mistake. All words are taught, in lessons or in the scene before the fight, before the leader is met.

Champions and captains have a trait: Swift, Stonehide, Thorny, Fiery, Leader, Guarded, Calling or Bursting. Raiders come from the sides, and throwers aim where you are going. Leaders get faster below half health. No hit can stun them: several players with stunning weapons kept a leader still for a third of the fight. Their hits have to be dodged: a plain one takes about two fifths of the health of a hero of the right level, a stomp more. `hp` and `dmg` in `content/foes.ts` set this for each leader. Heroes outgrow health, so that number rises from region to region (2.5 to 6.2), and a fight takes one and a half to three minutes.

**Ten words to stand up again** (`COMEBACK` in `content/balance.ts`). When the hero, or everyone in a party, is knocked out while the leader is awake, the fight stands still and there are words to answer: ten right ones alone, and with friends ten for each player, all counted together, so the quick ones answer for the slow ones. A mistake does not count and brings another word. Then all stand up with full health, at least one health potion and rested skills, companions too, and nothing can hurt them for 3 seconds. The leader does not heal. It works any number of times and costs no try and no condition. Whoever gives up loses the map as before; in a party the button takes everyone to camp. A player who does not answer for 60 seconds is not counted any more and stays on the ground until a friend helps or 20 seconds are over; when nobody answers, the map is lost.

## Maps
Five regions of six maps, built anew on every visit from a plan (road, ring, cross, maze, arena). Goals: drive two thirds of the raiders off the road, free three travelers, defeat three captains, survive five waves, defeat the leader. A map has 14 to 35 rooms (8 to 11 where waves come) and 60 to 280 raiders (fewer where waves come). Played with 4 ★ or more a map has about 20% more rooms, with 8 ★ or more 35% (`ROOMIER` in `content/balance.ts`), and as many more raiders: up to 47 rooms in Inner Keep. An ordinary raider on the way gives 80% of the experience, gold and finds of one in a wave. Every map has its own surroundings (cliffs, open water, dense trees or stone walls), its own shapes of rooms, bridges, weather and light, and places in it: ruins, groves, gardens, camps, villages, fields, markets, quarries, towers, fountains and reeds. Each region has its own trees, rocks, bushes, stumps, pillars, lamps and flowers (`Theme.wild` in `content/acts.ts`), and many maps change some of them; none stands in two regions. Regions have their own dangers, always announced on the ground: gusts of sand, falling rocks, lightning, arrows from the walls. Beating all 30 opens Hard (+30 levels) and Master (+60) with better loot.

**Room to walk** (`core/map.ts`, `Game.stroll`). Solid things stand along the edges of rooms, never on the ways between them, and one that would leave a gap of a single step is left out (`squeezes`). Bushes, grass and flowers can be walked through. A hero who runs against something is led around it on the shorter side; a wall stays a wall. About a third of the rooms on the main way and a quarter of the others are large (7.4 to 8.4 steps from the middle to the edge, the others 4.6 to 6) and often hold a second group.

**Maps are dungeons** (`core/map.ts`). Rooms never touch: between two rooms there is always a corridor, or a wall, water, wood or a drop. About half of the rooms lie on the main way; the others are branches of one to three rooms that end somewhere, so the way has to be found. The road and its signs follow the main way. In mazes and rings some branches lead round to a room one already knows. Every room has a task (`Room.role`):

| Room | What is there |
|---|---|
| Way, hall | Raiders; a hall leads on to more rooms |
| Rest | A well and no raiders, about one for every six rooms of the main way |
| Treasure (dead end) | A chest or word chest with guards |
| Trap (dead end) | A chest between six traps |
| Store (dead end) | Jars, crates and barrels, sometimes a few raiders |
| Den (dead end) | A key and its guards |
| Gold room (dead end) | Three chests and jars behind a gold door |

Captured travelers and captains wait off the main way where there is room.

**Doors and keys.** From the second map on, four of five maps have an iron door across the main way, in its second half; from the third map on most have a gold door before a treasure room. The key of each door always lies on this side of it, and no other way leads around a door. Walking over a key takes it; it counts for everyone in a party. There are no doors on the first map and where waves come. Nobody has to open a gold door.

**Finding the way.** The arrow on the map points to the goal or the gate only after a hero has been near it, and to a door when its key was found. On the first map it always points the way. Waves go on while raiders in side rooms sleep.

**Dangers.** From the second map on, plates with spikes and (from the third region) steam vents lie on the way. They go off by the clock, one after the other, and show red first, so there is always a gap to walk through. In one to three rooms raiders hide and jump out when someone comes in; they wait a moment before they strike.

**Levels open the road.** Every map after the first asks for a hero level, shown in the travel window: the level of the map plus 1, plus 2 for the fourth and fifth map of a region, plus 3 for a leader. In Sea of Dunes and Red Canyon it is always plus 3. Levels come slower than maps, so older maps have to be played again. A map that was beaten once stays open for every hero. In a party only the one who chooses or suggested the map needs the level; for a friend who is too low the map does not count as beaten.

**Harder regions.** On the first journey, raiders in Sea of Dunes have 34% more health and do 36% more damage than their level says, in Red Canyon 48% and 42%. Traps, kegs and the weather grow with the damage. Leaders do not. Maps there give 36% of the experience, less than half a level for a visit, so almost every new map there needs one or two visits to older ones first. Hard and Master are not changed. The numbers are `LANDS` in `src/content/balance.ts`.

**Kegs and runaways.** On every map but the first, kegs of hot pepper can stand around: a hit lights one, the ground shows red for a moment, and it bursts for raiders and heroes. On about one map in five a raider with a sack runs away from the hero. Caught in time it leaves three items, gold, herbs and, three times in four, a gadget; otherwise it is gone.

**Five tries a day.** Each map can be started five times a day, won or lost, and new tries come at midnight where the player is. The travel window and the end of a map show how many are left. Other maps are not touched by it, so there is always something to play. In a party the one who chooses or suggested the map needs a try left; it counts as a try for everyone, but nobody is left behind without one. The limit is there against endless repeating of one good map, it is kept by the game of the player and not by the server.

## Endless dungeon
الْقَبْو الْعَمِيق. It opens after the third map of Green Oasis (`src/content/deep.ts`, `src/core/deep.ts`).

**Floors.** Floor n has raiders of level n, whoever plays and whatever the difficulty, so depths can be compared. Five floors look like one region: drive the raiders off, three captains, waves, a maze, and its leader. After the fifth region it begins again. Floors are short (5 to 10 rooms), with walls all around and little light. There are no signs and no gatekeeper, road guide, lost traveler or merchant; a treasure keeper can stand on floors from the third on. Nothing for the oasis is found here. From floor 7 some floors have a rule that makes them harder, the same for everyone; more of them after floor 25, and two at once after floor 40. Floors of leaders have none.

**The stairs.** After a floor 30% of the health and one health potion come back; everything else stays as it was, also what was used. Everyone chooses one of three things: one that helps now (bread for 60% health, or two potions) and two that last until the way down ends. The third is for whoever answers one word right; a mistake costs nothing, another try is free. Six lasting things are carried, a new one takes the place of the oldest. The same thing can be taken more than once.

**Start and end.** One can start at floor 1 and below every leader who was beaten, in the dungeon with this class or on the journey (those of Hard and Master count as the second and third round). Being knocked out ends the way down. Everything found is kept, and the record is written after every floor. Leaving or loading the page again ends it too. In front of a leader ten words bring the hero back, as on every map.

**Rewards.** Raiders drop as on the map of the same level, weapons are those of that map, and nothing hard to get or promised by a map falls here. Experience is 22%, about what a map gives in the same time, so the dungeon does not replace the journey. The first time a class beats a leader's floor there is an epic find and a gadget. A floor wears equipment a quarter as much as a map. Beating floors opens no maps and counts for no difficulty.

**Tries.** Five ways down a day; the floors on one way cost nothing more.

**With friends.** The host leads the way down. The party waits up to 20 seconds for whoever has not chosen. A floor counts for the record of everyone who is at most five levels below it.

**The deepest players.** The list shows the 20 deepest players and the own place, one line for each player with their best class. The record itself is in the save; the server takes what the page says and only refuses impossible values.

## Story
The story is told in 36 short scenes (`src/content/story.ts`): one before the first journey, one before each map, and one after each leader. The gate of the Great Garden has five locks, and each leader holds a key. The Eggplant Overlord turns out to be the plant that nobody gave water; in the end the caravans bring it to the whole garden.

**Every line answers the one before.** A scene has to make sense to somebody who reads only its Arabic: no loose sentences that are there for a word.

**To learn from.** Everything that is said is easy Arabic: at most eight words in a line, everyday words, all vowel marks. How much English and pronunciation stands below it depends on the step (see below); "EN" shows or hides it for a line. A device with an Arabic voice reads the line aloud when the sound is on.

**From English to Arabic.** The scenes have seven steps (`STEPS` in `src/content/arabic.ts`); the last one is only for "I speak Arabic". Whoever is new to Arabic starts at the first one; "some words" starts one step further, "I can read" two and "I speak Arabic" five. The level is chosen before the first journey and can be changed in the Story window. It also counts as right answers for how hard the words of the gate, the school and the chests are asked.

| From map | English | Pronunciation | Asked about the scene | Words from before |
| --- | --- | --- | --- | --- |
| 1 | every line | every line | nothing | none |
| 4 | every line | every line | 1: meaning or missing word | 1, choose the meaning |
| 7 | the longest 60% | every line | 2: missing word, meaning or order | 2, choose the meaning |
| 13 | the longest 30% | the longest 60% | 2: write a word (10 letters), meaning or order | 2, choose the Arabic |
| 19 | none | none | 3: missing word, order, write (16 letters) | 2, write |
| 25 | none, and no vowel marks on words that are known well | none | 3: order, write (all letters) | 2, write |
| only "I speak Arabic" | none, and no vowel marks at all | none | 4: order with three words too many, write without the first letter; a slip counts as a mistake | 3, write |

**Vowel marks.** On the last step a word loses its marks after three right answers; all others keep them, because learners read better with marks than without. Whoever chose "I speak Arabic" reads without any.

**Repetition.** The words that are asked are the ones that are due or shaky, then new ones that the story says most often. After the last line come words from earlier scenes, and once more each word that was missed. Every answer counts in the word review, so a word of the story also comes back at the gate, in the school and in chests. While scenes ask nothing yet, two of their words are kept for the gate all the same. A mistake costs nothing. When building a sentence or a word a wrong piece is not taken; one slip still counts as right, "Help" does not. Letters that differ only in their hamza count as the same.

**The player decides.** A line stays until the player taps. "Skip" ends the scenes that wait, and they count as seen. Each scene plays once by itself: not on a second try, and not when "Play new scenes by themselves" is off. The Story window shows all scenes the road has led to. A save from before the story has every scene of its maps there.

**Alone** the map waits behind the scene. **In a party** nobody waits: the map goes on, whoever watches cannot be hurt until the first step or attack, for at most three minutes and once on a map. When the party travels on or the map ends, the scene stops and plays another time.

## Dungeon of the day
One special map each day, the same for everyone, and a list of the best times. The way in is at the top of the travel window, once three maps of the story were beaten. Rules in `src/core/daily.ts`, numbers in `DAILY`.

- **The day is that of UTC,** so it changes for everyone at the same moment. Everything follows from the number of the day: region and goal go round (never the same two days in a row; no waves and no leaders), the shape of the map, the weather, and its raiders: two of that region and three from anywhere. It is named after its weekday, in English and in Arabic.
- **Two twists of the challenges** make each day different, together always three stars. "No free potions" and "Known raiders" are left out.
- **Raiders keep up with the hero,** so everyone can take part: about three quarters of the level of the hero, and less for a hero with few skills. Map, raiders, doors, keys and people are the same for all; finds and hits are not, so nobody can learn them by heart.
- **The clock** is the time of the game. It stands still while a window is open and while questions are answered, so Arabic never costs time. The best win of the day counts. Five tries a day, apart from those of the story.
- **Reward:** the first win of a day brings one epic find for the own class and gold (30 for each level). There is no reward for the place in the list, and none for many days in a row: nobody should have to come.
- **No weapons are found here,** because every type belongs to its own maps, and there is no merchant, road guide or lost traveler. Companions come from regions the hero has reached. XP, and the wood, seeds and water for the oasis, are those of the region for that level. It does not count as a map of the story, brings no gadgets for stars, and no extra potions after a loss.
- **Everyone plays it alone;** whoever is in a party has to leave it first.
- **The list** shows the first 20 with name, class and level, the own place, and also the list of yesterday. Whoever set out before midnight UTC has two more hours. A time that cannot be sent waits on the device. The server refuses times under 45 seconds, but it trusts the page like it does for saves: someone who changes the code can lie.

## Map challenges
A map that was beaten on this difficulty can be started with twists, chosen freely:

| Twist | What it does | Stars |
|---|---|---|
| Faster raiders | Raiders move and strike 20% faster | 2 |
| Tougher raiders | Raiders have half as much health again | 2 |
| Fierce raiders | Raiders hit half as hard again | 2 |
| Bigger groups | A third more raiders | 2 |
| Known raiders | Many more raiders with a name and a trick | 1 |
| Quick traps | Traps go off twice as often | 1 |
| No free potions | You only have what the cook made for you | 1 |
| Heavy legs | Stamina comes back half as fast | 1 |
| On your own | Your companions stay in the camp | 1 |

Every star adds 5% luck with rare finds, 12% gold and 8% experience. The best number of stars is kept for each map; reaching 3, 6, 9 and 12 for the first time gives a gadget each. In a party the twists hold for everyone.

## Gadgets
Twenty hand-made tools without any magic, for every class. **One** comes along to a map, chosen in the camp; on the road only an empty place can be filled. Each costs stamina, like a skill, and then needs 26 to 60 seconds before it works again. A thrown one goes to the mouse or to the nearest raider. Without enough stamina, or with nothing to use it on, it stays ready.

| Gadget | At level 1 | Stamina | Again after |
|---|---|---|---|
| Pepper pot (جَرَّة الْفُلْفُل) | Bursts where it lands for 340% damage and leaves the ground hot | 35 | 28 s |
| Fishing net (شَبَكَة) | Holds everyone under it for 3.0 seconds | 35 | 34 s |
| Grapple rope (حَبْل) | Pulls all raiders around you close, for 120% damage | 30 | 28 s |
| Water skin (قِرْبَة) | You, your companions and friends nearby get 40% health back | 40 | 50 s |
| Round shield (تُرْس) | Nothing can hurt you for 3.0 seconds | 40 | 42 s |
| Rolling barrel (بَرْمِيل) | Rolls through everyone in its way for 320% damage and pushes them aside | 35 | 26 s |
| Wind fan (مِرْوَحَة) | Blows raiders and everything they throw away from you, for 120% damage | 30 | 28 s |
| Whetstone (مِسَنّ) | Every hit is critical for 6.0 seconds | 40 | 42 s |
| Sack of sand (كِيس رَمْل) | A cloud of sand slows raiders by half for 7 seconds and hurts them | 35 | 36 s |
| Fireworks (أَلْعَاب نَارِيَّة) | A rocket bursts for 240% damage, then 6 sparks burst around it for 110% each and stun | 45 | 36 s |
| Pepper oil (زَيْت الْفُلْفُل) | For 10 seconds you hit 50% harder and everything you hit burns | 40 | 45 s |
| Iron plates (صَفَائِح حَدِيد) | For 10 seconds hits hurt you 45% less, and whoever hits you takes 90% damage | 40 | 45 s |
| Soup kettle (قِدْر الْحَسَاء) | Stands on the ground for 9 seconds. Everyone near it gets 7.0% health back every second | 45 | 60 s |
| Coffee pot (دَلَّة الْقَهْوَة) | For 9 seconds you attack 45% faster, and skills take no stamina | 30 | 50 s |
| Red flag (رَايَة حَمْرَاء) | Raiders nearby run to it and strike it instead of you for 6.0 seconds. They do not look out then: every hit does 40% more. Leaders do not fall for it | 35 | 42 s |
| Small catapult (مَنْجَنِيق) | Stands for 11 seconds and throws stones by itself, 140% damage each | 45 | 46 s |
| Running boots (حِذَاء الْجَرْي) | For 6 seconds you run 110% faster and knock over every raider in your way, for 110% damage | 30 | 34 s |
| Bush disguise (شُجَيْرَة) | Raiders lose you for 6.0 seconds. Your first hit ends it and does 200% more. Leaders are not fooled | 35 | 40 s |
| Bee hive (خَلِيَّة النَّحْل) | Bees fly with you for 11 seconds. Twice a second they sting up to 3 raiders for 42% damage and slow them | 40 | 44 s |
| Whistle (صَفَّارَة) | A strong companion who is not in your team comes running and fights beside you for 18 seconds. Every time it can be another one, with 2 stars | 50 | 60 s |

**The whistle** calls a companion who is not in the own team, from the regions reached so far or the next one. It uses its ability by itself, cannot be told what to do, and leaves when the time is over or when it is knocked out. **The bush:** raiders strike the place where they last saw the hero. In a party they go for friends they can see. **Running boots:** each raider falls over at most once in 1.5 seconds.

The first map gives the first gadget. Others come from leaders and runaways (three times in four) and from challenges. A gadget that was never found turns up twice as easily as one that is known. Finding one again counts towards the next level: 2, 4, 7 and 11 finds in all for levels 2 to 5, and each level is stronger. When all are at the highest level there is gold instead.

## Special arrows
Only for the Archer, with every weapon of the class. The smith makes them from what is found on the road, six in a bundle; they are gone when they are shot. Rules in `src/core/arrows.ts`, numbers in `src/content/arrows.ts`.

| Arrows | What they do | From level | A bundle of six costs |
|---|---|---|---|
| Pepper arrows (سِهَام الْفُلْفُل) | Burst where they land: 90% damage to everyone within 1.6 steps, who then burns. They light kegs | 3 | 6 herbs and gold |
| Lightning arrows (سِهَام الْبَرْق) | Copper tips: stun the raider for half a second and jump on to four more, for 75% damage and a stun each | 8 | 4 scrap and gold |

- **Loading:** at the smith before a journey, or with the arrow button (Y) at any moment in a fight. The first ones that are made are loaded at once. Up to 18 of each kind come along to a map; the store holds 60.
- **Not wasted:** a special arrow is only used when a raider is in its way, at most one every half second. The shots in between are plain. The damage is a part of the hero's damage and not of the weapon's, so quick and slow weapons get the same out of an arrow.
- What the tip does comes on top of the shot. It counts as a skill for abilities of weapons, so healing and the like do not start from it. Leaders are not stunned.
- The Assassin's bow does not use them: they belong to the class that fights from afar.

## Work and supplies
**Notice board** (in the travel window and the menu): three pieces of work at a time, never two of the same kind: defeat raiders, defeat captains and raiders with a name, open chests, beat one of the last maps again, answer words right. It counts on every map. It pays about a quarter of a level, gold and herbs, and new work comes at once.

**Potions and food** are made by the cook from herbs (raiders, jars, work) and gold. What is not used is kept; the store holds 30 of each.

| | Does | On a map | Free per map |
|---|---|---|---|
| Health potion | 40% of the health | 5 | 2 |
| Stamina potion | 60 stamina, and it comes back twice as fast for 8 seconds | 4 | 1 |
| Dates of strength | 30% more damage for 15 seconds | 2 | 0 |
| Lentil soup | 30% less hurt for 15 seconds | 2 | 0 |

Free ones are used first. The well on a map gives a health and a stamina potion.

## Loot
Nine places: weapon, helmet, shoulders, chest, gloves, belt, legs, boots, cloak. Rarities: Common, Fine (1 extra value), Rare (2), Epic (3), Legendary (4 and an ability only it has). There are 40 abilities, 70 named items and eleven extra values. Every Epic item has an ability, and about one in three Rare ones; for weapons it is every Rare one and three in ten Fine ones. High rarities are rare on purpose: an ordinary find is Epic once in 200 times and Legendary once in 1,250, and each step is clearly stronger (7%, 17%, 33%, 55% above Common). A leader is certain to drop an Epic item the first time you beat them, and a Rare one after that. Unwanted items become **scrap**; the smith improves worn items with gold and scrap, up to +10. The game can scrap low rarities by itself. When the bag is full, Common, Fine and Rare finds become scrap; Epic and Legendary ones are always kept, above the number of places.

**Looking after it.** Worn equipment loses 4% condition for every map won and 12% for every one lost. Down to half nothing happens; below that its main values fall, to 60% when it is worn out. The smith repairs everything at once for gold. An item can be at most one level above the hero who wears it; a red level says that it has to wait. The bag has 24 places and grows by 6 for gold, up to 48; saves from before 0.7 keep 48. When it is full, finds become scrap.

**For any class.** Weapons of every class can drop; at least a third are for your own. A weapon of another class shows whose it is, and waits in the shared bag until you play that class. Every picture of an item shows its level.

**Abilities of weapons.** These are only on weapons, but on every type of weapon, by chance. The last seven are found only after Green Oasis:

| Ability | What it does |
|---|---|
| of Sweet Juice | Hits heal you for 4% of the damage they do, at most 2% of your health at once |
| of Rising Speed | Every hit makes you attack 4% faster for 3 seconds, up to 40% |
| of the Thick Rind | Every 5th hit gives you a rind that absorbs damage: 5% of your health, up to 20% |
| of the Second Strike | One hit in six strikes twice |
| of the Pulled Net | Every 5th attack pulls the raiders around you close |
| of the Heavy Hand | One hit in ten stuns for 0.8 seconds |
| of Ripe Fruit | Raiders you defeat burst and hurt everyone close by |
| of the Soft Spot | Every 4th hit leaves a soft spot: that raider takes 15% more damage for 4 seconds |
| of Flying Seeds | Every 5th attack also throws a seed at each of the three nearest raiders |
| of the Calm Start | After 1.5 seconds without attacking, the first attack hits twice as hard |
| of the Ready Hand | After a skill, your next three attacks hit 40% harder |
| of the Nutcracker | Breaks guards and shells three times as fast |
| of Good Company | Hits heal your companions and friends within 6 steps by 1% health |
| of Deep Lungs | One hit in four gives you 8 more stamina |

The rind is shown as a pale edge over the life globe. It takes damage before health does, and stays until it is used up or the map ends.

**Named items.** A Legendary find is always one of these. Types with more than one give one of them by chance:

| Named item | Place | What only this one does |
|---|---|---|
| New Crescent | Curved sword | The last cut of a chain throws three crescents that cut through everyone |
| The Long Road | Long sword | Thrusts reach twice as far and stun |
| Two Rivers | Twin swords | Every cut strikes a second time for half damage |
| Mountain Edge | Greatsword | The crash at the end of a chain runs on through the ground, three times |
| The Forge | Hammer | Every crash leaves burning ground |
| Mill Wheel | Battle axe | The last blow of a chain throws a spinning blade that comes back |
| Harbor Anchor | Spear | Thrusts pull raiders towards you |
| City Gate | Mace and shield | The shield stops every 4th hit completely and strikes back all around |
| Quarry Rain | Sling staff | The last throw of a chain makes stones rain for 2 seconds |
| Three Falcons | Bow | Two lighter arrows fly along with every arrow |
| Tower Breaker | Crossbow | Every bolt bursts |
| Swarm of Locusts | Short bow | Arrows jump on to one more raider |
| Dawn and Dusk | Bow and daggers | After changing between bow and daggers, every hit is critical for 2 seconds |
| Palm Leaves | Throwing knives | The last throw of a chain sends knives in all directions |
| Full Moon | Ring blade | Rings are twice as large and hit 40% harder |
| The Night Watch | Helmet | Raiders within 5 steps move and strike 20% slower |
| Caravan Master | Shoulders | +15% damage for every companion that stands |
| The Fortress | Chest | Below half your health you take 35% less damage |
| Hands of the Smith | Gloves | Critical hits make all skills ready half a second sooner |
| The Water Seller | Belt | Potions burst: raiders around you are pushed back and stunned, companions healed |
| Mountain Goat | Legs | One more dodge |
| Dune Walker | Boots | Walking leaves burning sand behind you |
| Cloak of the Night | Cloak | After a dodge nothing hurts you for one more second |
| Champion's Blade | Greatsword | Hits 25% harder and throws raiders far back |
| Evening Storm | Short bow | You shoot 35% faster |
| Echo of the Valley | Spear | Reaches 30% further, and one hit in three strikes twice |
| The Whirlpool | Hammer | Crashes are a third wider and pull in everyone within 4 steps |
| Three Strings | Crossbow | Shoots three bolts at once, and one in three jumps on to another raider |
| Two Wings | Crossbow | Shoots 50% faster with lighter bolts, at two raiders at once |
| East and West | Double blade | After the last turn of a chain the blades go on turning around you, three more times |
| Reed Thicket | Javelins | Javelins that tear loose fly on into every raider nearby and stay stuck there |
| Landslide | Chain ball | At full swing, two more crashes land beside every crash |
| The Herder | Shepherd's crook | The last attack of a chain pulls in all raiders within 4.5 steps, and your companions hit 35% harder for 3 seconds |
| The Harvester | Twin sickles | Every leap ends with a cut all around |
| River Bend | Ribbon sword | The last lash of a chain pulls in all raiders within 4.5 steps |
| Hailstorm | Repeating crossbow | The last bolt of every six brings a fan of six more |
| The Miner | Quarry pick | When a cracked raider falls, everyone within 3 steps gets all its cracks |
| Heart of the Camp | Caravan standard | The last stroke plants a flag for 4 seconds: whoever stands near it hits 35% harder and heals |
| The Kite | Rope dart | Every hit flies on to two more raiders for 60% damage |
| The Bee | Thrusting sword | Every 5th hit on the same raider bursts and hurts everyone within 2 steps |
| The Horizon | Great bow | Every arrow goes through everyone, and gets 20% harder with each raider |
| Two Boulders | Stone fists | The blow with both fists shakes the ground all around you and stuns |
| The Deep Well | Water pole | The water also gives you and friends close by a rind that absorbs 6% of your health, up to 18% |
| The Desert Cat | Hand blades | The fifth cut in a raider makes all of them burst, for it and everyone within 2 steps |
| The Gate Opener | Battering ram | Charges go 50% further, and nothing can hurt you while you charge |
| The Spice Seller | Pepper jars | Every jar that hits breaks into three small ones that burst around it |
| The Full Net | Spear and net | The net is 60% wider and pulls everyone in it together |
| The Long Rope | Cord bow | The last shot of a chain pulls all tied raiders to each other |
| The Last Answer | Sword and buckler | After you catch a hit, all your hits are critical for 2 seconds |
| Flock of Starlings | Fan crossbow | The bolts turn around at the end and fly back through everyone for 60% damage |
| The Last Word | Long knife | Raiders that your hits leave below a fifth of their health fall at once, but not leaders |
| The Old Mill | Millstones | The stones roll back to you and strike everyone again for 60% damage |
| First Light | Sheathed sword | A first cut after a second of waiting flies on through everyone, 7 steps far |
| The City Wall | Tower shield | Running with the shield sends a wide shock ahead that throws raiders back |
| The Two Winds | Twin swords (after Green Oasis) | Every 12th hit gives back a dodge |
| The Woodcutter | Battle axe (after Green Oasis) | Raiders you defeat throw eight splinters in all directions |
| The Anvil | Mace and shield (after Green Oasis) | The shield bash shakes the ground all around you and stuns |
| The Heavy Cloud | Bow (after Green Oasis) | The last shot of a chain makes arrows rain on that place |
| The Quick Goodbye | Bow and daggers (after Green Oasis) | The last stab throws you back out of a cloud of smoke that stuns |
| The Pendulum | Chain ball (after Green Oasis) | Every far crash strikes the same place once more, for 60% damage |
| The Harbor Light | Lantern pole | The light is twice as wide, and heals you, your companions and friends in it by 2% a second |
| The Passing Shadow | Sword and cape | While you dodge you cut everyone you pass |
| The Noon Nap | Blowpipe | The fifth dart in a raider makes it sleep for 2 seconds, and everyone within 2 steps of it |
| The Fishing Boat | Grappling hook | Everyone within 2.5 steps of the raider you hook is pulled along |
| Sparks in the Straw | Forge hammer | Burning raiders that fall set everyone within 3 steps on fire |
| The Broken Ridge | Stone pillar | The crack runs in three directions |
| The Khamsin | Wind fan | The last gusts leave a whirl of sand for 2.5 seconds that pulls raiders in |
| The First Rain | Sky bow | Where an arrow lands, three more fall around it |
| The Clever Fox | Snap traps | A trap that snaps shut throws two new ones beside it |
| The Long Round | Flying shield | Jumps to up to six more raiders, and hits 10% harder with each |

**Great finds.** An Epic or Legendary item lands with a beam, a slow moment and its own sound, and friends in the party hear of it. It is **sealed**: right answers in a row (Epic 2 words, Legendary 3) open it. A mistake only means starting again. Until then it cannot be worn or merged, but it can be scrapped. Opened finds are kept with their date under **Treasures**, also when the item is scrapped later.

## Merging items
Items for the same place with the same rarity become one of the next rarity, for gold: 3 common, 4 fine, 5 rare or 6 epic ones. It keeps the highest level and the best values of them all. Weapons of one class may be of different types; the result has the type and style of the first one, so merging from a weapon in the bag chooses the type. Three legendary items become one with two powers. "Merge all" works up to epic and leaves out what is stronger than what is worn. The result is never a matter of luck.

## Craftwork
Every hero has one point per level for the smith to put into worn items. A Fine item has one place, Rare and Epic two, Legendary three; each place offers a choice of two, fixed for that item. The three levels of a choice cost 1, 2 and 3 points. Choosing the other one gives the points back, and so does taking the item off. The same craft on several items adds up, to six levels at most.

| Craftwork | On | Per level |
|---|---|---|
| Hot edge | weapon, gloves, belt | 10% of your hits burn |
| Splinters | weapon, gloves, belt | 9% of your hits also strike a raider nearby |
| First strike | weapon, gloves, belt | +18% damage to raiders without a scratch |
| Last strike | weapon, gloves, belt | +12% damage to raiders below 40% health |
| Heavy head | weapon, gloves, belt | 5% of your hits stun for a moment |
| True aim | weapon, gloves, belt | +7% damage to leaders, captains and raiders with a name |
| Bandages | the other places | Every raider you defeat gives 0.6% health |
| Hard plates | the other places | Whoever hits you takes 50% of your damage |
| Padding | the other places | Below half health, hits hurt 6% less |
| Light soles | the other places | +3% walking speed |
| Deep breath | the other places | Stamina comes back 9% faster |
| Deep pockets | the other places | +9% gold |

## Armor styles and sets
Every item belongs to one of eight styles (`src/content/styles.ts`), which decides its shape and colour. The rarity decides the trim: iron, brass, gold, gold with a gem.

| Style | Found in | 2 pieces | 4 pieces | 6 pieces |
|---|---|---|---|---|
| Traveler | region 1 | +12% gold and loot | +6% walking speed | +20% gold and loot, +10% damage |
| Oasis Guard | 2 (and 1 with stars or on Hard) | +6% health | +12% armor | +12% health, +6% damage |
| Dune Rider | 2, 3 | +5% attack speed | +5% walking speed, +10% stamina recovery | +12% attack speed, +4% critical hits |
| Mirror Knight | 2, 3 | +10% armor | +5% critical hits | +18% armor, +25% critical damage |
| Canyon | 3, 4 | +5% damage | +8% health | +14% damage |
| Storm Scout | 4, 5 | +4% critical hits | +20% critical damage | +7% critical hits, +6% attack speed |
| Thunder | 4, 5 | +8% skill damage | +18% stamina recovery | +18% skill damage, +5% damage |
| Citadel | 5 | +6% skill damage, +4% health | +7% damage | +10% damage, +12% skill damage |

Items above level 31 come in all styles. Steps add up, and two sets can be worn together (6+2, 4+4). Every place counts, the weapon too.

## Looks
Every item that is picked up or bought adds its look to the wardrobe, also when it becomes scrap. A look can be shown in its place whatever is worn there; each piece can have one of 15 colours; helmet, shoulders and cloak can be hidden. All of this is free, belongs to one hero, and never changes power.

## Arabic
271 words, 53 words of the story, 41 words of the oasis and 46 short phrases with vowel marks (`content/words.json`, `content/storywords.ts`, `content/oasis.ts`, `content/phrases.json`). `content/order.ts` is the order of teaching: first what is useful soon and often, such as water, yes, where and I want. Two words of the same kind (two colours, two numbers, two opposites) stand apart in it, because learners mix them up.

**The Arabic is fusha.** Inside a phrase, a name or a sentence every word has its ending (**بَابٌ أَحْمَر**, **سِهَامُ الْفُلْفُل**); only the last word, before a pause, does without it, as it is read aloud. Words of everyday speech have a better one in writing: مُبَارَك and not مبروك, مُتْعَب and not تعبان, أَنْتَ عَلَى حَقّ and not معك حق. A sentence begins with the verb where that is the natural order. `tests/fusha.test.ts` watches over the endings and over these words.

- **Road signs:** eight on every map, with up to four new words and, once twelve words are known, a phrase. For every eight words that are due today there is one new word less and an old one instead, and no phrase; one new word always stays. Walking past shows it with its picture and says it, without stopping the game.
- **Words of the gate:** after a map its words and three older ones wait, the ones that are due first. A new map opens when all have been answered; maps that were beaten before stay open. A new word is asked twice across every starter level: first what it means, and after the other words the other way round. Where a word comes from one of 43 three-letter roots (`content/roots.ts`), its card and answer show the root and up to two words of the same family that were already met. Here and in the school a mistake shows the answer and brings the word back at the end. "Later" is always possible, and nothing is lost.
- **Questions grow with the word:** first the meaning of the Arabic, then the Arabic for a picture, then by sound (where the device can speak Arabic), then reading it without a picture, then putting the letters (or the words of a phrase) in order, with some too many. Wrong answers start to look and sound like the right one, favouring light and heavy twin letters (**ت / ط**, **س / ص**, **د / ض**, **ذ / ظ**, **ك / ق**, **ه / ح**, **أ / ع**), and the smaller story keyboards include those twins too. A right answer counts one up, a mistake one down; four dots means known well.
- **Words come back on time.** Every word has a day on which it comes back, just before it would be forgotten: 1 day after the first right answer, then 3, 7, 14, 30 and 60 days. Only a right answer on or after that day moves it one step on, so asking a word ten times in a row does not push it away. A mistake brings it back today, and then it starts again with one day. Days change at midnight where the player is. There is no extra task and nothing is lost by staying away: the gate, the school, word chests, sealed finds, the notice board, the ten words in front of a leader and the cook simply ask first what is due, the word nearest to being forgotten before the others. After an answer the game says when the word comes back. Words from before 0.17 have no day until they are answered once; well-known ones then start with up to 7 days. In a party each player gets their own words.
- **Sealed finds** are opened with words (see Loot).
- **Word chests:** a word that was met before. Right: the best chest of the map. Wrong: a small reward and the answer.
- The **cook** in camp keeps the words, reads them aloud and asks more for scrap. Words that are due today stand first, under "Back today".
- **"I speak Arabic" is a school of its own.** 64 harder words and 16 sentences (`content/upper.ts`) come first there, then the rarest of the others. They have no picture: Arabic says what a word is ("عَدَمُ الْخَوْفِ عِنْدَ الْخَطَر"), and the wrong answers are words close to it. Words are typed on a keyboard or written down after listening, everything stands without vowel marks until it is answered, and chests ask the same way. The others get these words after all easier ones, and type a word once it has five right answers.
- **Voices:** when a device has several Arabic voices they take turns.
- Every item shows its Arabic word and how to say it.
- **While playing:** names of maps, goals, windows, places, raiders and skills stand in Arabic next to the English, and raiders defeated quickly after each other are counted out loud: اِثْنَان, ثَلَاثَة, أَرْبَعَة.

### People met on the way
**The gatekeeper** stands at a locked gate across the way, between the second room and about 40% of the main way, on every map but the first and those where waves come. (On about one map in fifty there is no place for him.) He explains one small grammar rule in plain English with two examples, asks three questions about it, and opens. The rules follow each other, the easiest first (`content/grammar.ts`): this is (هَذَا, هَذِهِ), is this (هَلْ), the (ال), it (هُوَ, هِيَ), describing (كَبِير, كَبِيرَة), two (ان), my, his, her, three-letter root families (جِذْرُ الْكَلِمَة), light and heavy sounds (حُرُوفٌ مُتَشَابِهَة); and then five that many get wrong in writing: three to ten (ثَلَاثَةُ أَبْوَاب), many things (الْكُتُبُ جَدِيدَة), that and which (الَّذِي, الَّتِي), not (لَمْ, لَا, لَنْ) and was (كَانَ). "I speak Arabic" begins with those five. Exercises only say what makes sense: no new mountain, and nobody owns a bridge. A rule is known after six right answers, or three for who knows some Arabic already; then he asks the next one and mixes in an older one. Every answer is chosen or said aloud. A mistake costs nothing: he says why, and asks about something else. "The rule" shows the explanation again at any time, and after the gate it stays in the bar at the top. Alone the player can go away and come back. The fight stands still while he talks.

**With friends right answers count together:** the gate opens with three, whoever gave them. Everyone within 12 steps who is not in a fight gets a rule of their own, by what they know; who comes later can ask him too. The game goes on meanwhile, and nothing can hurt whoever is learning. Everyone can leave at any time, and may finish the own lesson after the gate has opened. Right answers stay when somebody leaves. After 150 seconds without an answer the lesson ends.

**The treasure keeper** stands in a side room from the third map on, with three chests around him. He says in Arabic which one holds the treasure: by its colour, by what stands next to it, by what it is not, or by its size (`content/riddles.ts`; harder forms come on later maps). What he said stays at the top as "What he said" and can be opened and read again at any time, with the sound and, after a press on EN, the English. Only one chest can be opened. The right one holds three items and gold, a wrong one still one item and a little gold. In a party more than half of the players have to stand at the chest, so nobody chooses for the others by accident; everyone finds their own loot.

**The merchant** stands at a stall on about 45% of the maps from the fourth on, never where waves come, and no raider waits near him. He has a weapon that the map allows, a piece of armor and one more thing, all rare or (on three visits in ten) all epic, for the class of the player and shown exactly. Prices are counted in sacks of gold, because the numbers up to nine are road-sign words: he starts at nine sacks, one and a half times the price of the camp, and his secret last price is five or six. To make it cheaper the player talks: غَالٍ ("too expensive"), مِنْ فَضْلِكَ ("please") and walking away take off one sack each, once; a lower number brings him towards it. He never goes up again, never takes more than he asked for, and only a press on "Pay" costs gold. The player speaks (the large button), writes, or taps a line. Written Arabic counts with or without vowel marks, in daily speech, in Latin letters ("ghali", "sab3a") or as a digit; for an English word he shows the Arabic one. Speaking is easier to reach but not cheaper, because not every browser understands Arabic. In a party everyone finds goods of their own. Numbers are in `content/market.ts`.

**The road guide** stands at a fork of the main way on about half of the maps from the third on, never where waves come. There are two closed doors, one on the right of the screen and one on the left. He says in Arabic which way leads on, with يَمِين ("right") and يَسَار ("left"): first the plain word, on later maps "do not go to the left" or "whoever went to the left came back to me". Both doors open only after he has spoken. Behind the right one the way goes on, and an item and gold lie at the door. The wrong one leads into a dead end with four or more raiders in hiding and nothing to find; the player walks back, he keeps the words with their meaning, and the right door gives the same reward as before. The road and the signs do not show the way there, and the room behind the wrong door is always an extra one, so nothing is missed.

**The lost traveler** stands beside the way on about half of the maps from the fourth on. He misses one of three things: water (مَاء), his key (مِفْتَاح) or bread (خُبْز). First he names it, later he only says that he is thirsty, hungry, or cannot open his door. All three lie together in a dead end nearby, with raiders where that room has some, and only as pictures without names. One can be carried at a time, and taking another one puts the first back. With the wrong one he says what it is and asks again in the easiest way. With the right one everyone finds an item, and he fights for 90 seconds beside the player who handed it over, with 2 to 5 stars by the number of the map, on top of the own companions.

**In a party the message of the treasure keeper is split.** Each player hears another part, and no part is enough alone: one hears that the chest is small, another that it is the red or the blue one. Any two parts that follow each other give the answer, so with three to six players some parts say the same in other words. For telling each other there are buttons with the words of the three chests, and لَيْسَ ("not") to put before them: the word is heard aloud by all, stands above the hero, and is listed with the own part. Only these words can be sent. Who asks again gets a part for those who are there now, and the whole message when nobody else is left. The road guide and the lost traveler say the same to everyone, and anyone can open a door or bring the thing. Numbers are in `content/wayfarers.ts`.

### Conversations in the camp
Everyone in the camp can be talked to: the smith, the trader and the cook from the start, the farmer, teacher, carpenter and stable keeper once they live there. There are 32 conversations (`src/content/talks.ts`) of two or three turns: 18 easy ones and 14 hard ones, with up to 14 words in a line. The person says a line, and the player taps one of up to three answers or says it aloud. A green "؟" shows who has a question.

- **They get harder.** Four steps (`TALK_STEPS`), by the level of Arabic and the maps that were beaten (`TALK_FROM`):

| Step | Conversations | How to say it | Vowel marks | More |
|---|---|---|---|---|
| 1 | easy | with every line | yes | English and pictures the first time |
| 2 | easy and hard | only what the person says | yes | |
| 3 | hard | no | yes | the first answer has to be put together again from memory, with three words too many |
| 4 | hard | no | no | the person is heard first and only read after a tap; two answers from memory |

New players reach the steps after 0, 6, 14 and 28 maps, "some words" after 0, 3, 10 and 22, "I can read" starts at the second and "I speak Arabic" at the fourth. Whoever said the whole answer aloud does not have to build it.
- **Wrong answers make sense too.** They are things a person could say that do not fit here: another time, another place, a wrong sum. Nobody is a chair or drinks the sea.
- **You get what you say.** The answers of the last turn decide what comes, once from each person after every beaten map. After that a conversation can still be held for practice, without a gift.

| Person | Gives |
|---|---|
| Smith | Repairs the piece that was named for free; 3 scrap when it is not worn |
| Trader | The piece of armor that was named, at least Fine |
| Cook | The potion or meal that was named |
| Farmer | 6 herbs |
| Teacher | 2% of a level |
| Carpenter | 3 scrap |
| Stable keeper | 10 gold, and 5 more for each level |

- **No weapons.** Whoever asks for a sword gets the own weapon repaired by the smith, and hears from the trader that swords are out on the road.
- **Nothing is lost.** An answer that does not fit gets a friendly reply that shows what it means, and the player tries again. Leaving is always possible.
- **Help.** On the first step, the first time a conversation comes, the person's line has its English and the answers have pictures, unless the question itself is about a picture. Later both are gone. "EN" shows all English at any time, and brings back the vowel marks and how to say it.
- **Words.** A fitting answer counts as a right answer for its word when other answers did not fit, at the first go and without "EN". Otherwise the word is only met. An answer that does not fit never counts as a mistake.
- **Order.** The second conversation of a person comes after 3 beaten maps, the third after 8; which ones come up depends on the step. The one that was held least comes next.

### Speaking
The player says Arabic words aloud at chests, for the pay of the notice board, and for half of the questions of the gate, the school and sealed finds; the rest stays reading, listening and spelling. The picture and the meaning are shown, and until a word was answered right three times also the Arabic. The browser turns speech into text. Vowel marks, hamza and the article make no difference, and in longer words one letter may differ, unless that makes another word of the game. What was not understood is never a mistake, since the browser may have misheard; after the first time the player may choose the answer instead. When the same word is said again, the listener of the game is a little less strict.

**Calling:** تَعَالَ ("come"), also in its other forms, brings all companions to the hero. They run more than twice as fast, defend him for a few seconds, and get up if they were knocked out. It works again after 20 seconds.

The first time the game explains where the speech goes, and asks: microphone or choosing. Where the browser understands Arabic, its maker may receive the speech. Everywhere else Rihla listens itself: it loads its listener once (about 25 MB), and what is said stays on the device. The microphone is only on after a press on the button. The six seconds to speak begin once the browser listens, not while it still asks for permission.

Speaking works in every newer browser, also in Brave and Firefox. When a browser turns out not to understand Arabic, the game says so and listens itself from the next question on. When speaking still fails, the game says why: not allowed, no microphone, or no speech service.

## Playing together
Up to six players in one party, through a code or a link. One map, one server that decides everything.

**Who is online** (`src/net/online.ts`, `src/ui/online.ts`). The page "Online" in the window Play together lists every other player who has the game open on the screen: name, class, level, camp or map, and whether they are in a party, never the code of it. Only signed-in players see it. Closing the game takes a player off at once; a page in the background, or without internet, after a minute and a half. "Others can see that I am online" is on at the start and belongs to the journey; whoever switches it off still sees the others, but cannot be invited. The number on the button counts the others.

**Friends** (`src/core/friends.ts`) are an own list of up to 50 names, kept with the star. Nobody is asked or told. Friends come first in the list and stay there when they are not online or hide.

**Invitations.** One tap on Invite asks a player into the party; without one, a party is started first, which ends a map that is played alone (loot is kept). The invitation stands at the top of the screen for a minute, never over a question, the end of a map or a scene. The same player can be invited again after 30 seconds. "No" keeps invitations of that player away for 15 minutes; the sender only hears that it cannot be done right now.

- **The host** is who started the party. Only the host sets out, and only the host can stop the countdown of 5 seconds; choosing the same map again does not restart it. Everyone else suggests: the host sees it for 40 seconds and says Go or No. The host can make someone else the host.
- **Someone is always the host.** When the host leaves, the player who joined first after them is the host. When the connection of the host is gone for 15 seconds, or the host touches nothing for 90 seconds, that player takes over until the host is back.
- **Being away:** after 15 seconds in the background the hero leaves the fight and nobody waits for it; coming back puts it next to a friend. With everyone away the fight stands still. The party can be joined again for 2 hours, unless everyone left it on purpose. An account has one place in a party: opening it in a second window takes it over.
- **After an update of the game** everyone comes back by itself. A map that was not finished begins again and costs no try.
- Everyone has an own bag, own loot, own gold and own companions (3 each alone or with two, 2 with three or four, 1 with five or six). Nobody can take another player's find.
- **Giving something away:** an item that is dragged out of the bag lies on the ground, for everyone to see. Whoever walks over it takes it, once, if there is room in the bag. The one who dropped it has to walk away first to take it back. What nobody takes goes back to its owner when the party moves on. Each player can have twelve items lying there.
- Raiders get 55% more health and leaders 75% more for every extra player, and hit 4% harder.
- Low levels are lifted to the level of the map, so friends of any level can play together.
- Who is knocked out can be helped up by a friend standing close for 3 seconds, or stands up again after 20. The map is lost only when everyone is down, and in front of a leader right words, ten for each player and counted together, bring the party back.
- The map ends 20 seconds after the first player uses the gate, or as soon as everyone is there. The game does not pause for windows.
- The Support's care also heals friends. Whoever loses the connection keeps the place for 5 minutes.
- **Chests open at once.** When someone opens a chest, every player gets a word for their own share, and nobody waits: whoever has answered walks on, whoever is still answering cannot be hurt, and raiders go for the others. Who has a raider close by is asked after the fight. A mistake shows the answer and brings another word; in a word chest the share is then a little smaller. Leaving it, or no right answer within 60 seconds, brings one item and a little gold. So does the end of the map.
- **Words of the gate come along.** The party leaves five seconds after the host has chosen, whoever still has words. They come first on the next map, where the player is safe for up to three minutes while friends walk on. "Later" is always possible; a host who puts them off there answers them before choosing another map.
