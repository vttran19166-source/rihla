import { listed } from "../lang";
import { friendStars, GADGET, TOOL, type GadgetId } from "../content/gadgets";
import { STAR, STAR_STEPS, starsOf, type TwistId } from "../content/twists";
import { addGadget, gadgetLevel, gadgetPower, pickGadget, toolPlaces } from "./gadgets";
import { ARROWS, TIP, type ArrowId } from "../content/arrows";
import { loadArrow } from "./arrows";
import { DEEP, floorTwists } from "../content/deep";
import { choose, deepest, noteFloor } from "./deep";
import { STURDY } from "../content/heroes";
import { actOfLevel, actOfStage, GOAL_TEXT, roomier, landAt, type Stage } from "../content/acts";
import { BALANCE, COMEBACK, DAILY, growth, HUNT, PARTY, TEAM } from "../content/balance";
import { beatDaily } from "./daily";
import { bossMove, bossStrike } from "./leaders";
import { countMove, followed, isSoft, reply, startLure, stepLure, throughSkin, type Lure } from "./lure";
import { armCatch, armChain, armDefeat, armFly, armFoe, armGuard, armHit, armPassed, armReach, armShare, armShot, armStep, armSwing, armTimes, homing } from "./arms";
import { comes, covered, cure, enlist, firstWait, guestLevel, huntHurt, huntPrey, liesDown, makeRoom, meansHero, shakeOff, splashed, stepAils, stepTeam, strikeTeam, struck, tie, weakest } from "./team";
import { afterDash, dashStep, harden, inJuice, onHeroHit, shotEnds, softened, stepTrick, strikeTrick, takeCover, tricky, windTrick } from "./tricks";
import { BOSSES, FOES, TRAITS, type Boss, type BossMove, type Foe, type Trait } from "../content/foes";
import type { Skill } from "../content/heroes";
import { slowOfArea, slowOfArm, type SlowBy } from "./marks";
import { bigHurt, bigPace } from "./moments";
import { CHAIN_TIME, EDGES, homesOn, levelsUp, stepsOf } from "../content/weapons";
import { garbHomesOn, type GarbId } from "../content/classarmor";
import type { PowerId } from "../content/items";
import { STOCK_MAX, SUPPLIES, SUPPLY, type SupplyId } from "../content/supplies";
import { gainXp, skillPower, skillWait } from "./hero";
import { garbHuntFor, hunt, huntFor } from "./hunt";
import { baseOfGarb, baseOfType, keepUp, makeItem, type Item, type LootLuck } from "./items";
import { receive } from "./village";
import { isGood, OASIS, type GoodId } from "../content/oasis";
import { addGood } from "./oasis";
import { buildCamp, buildMap, flood, tileAt, unlock, walkable, type FoeSpot, type GameMap, type Lock, type Spot, type Thing } from "./map";
import { callAllies } from "./calls";
import { callFriend, gather, hurtAlly, joinTraveler, stepAllies, useAbility, type AllyState } from "./allies";
import { addUnit } from "./merge";
import { follow, wayOut } from "./orders";
import { newHeroState, Player } from "./player";
import { UNITS } from "../content/units";
import { gotIt, openFork, openGate, picksOf } from "./keepers";
import { GATE_ANSWERS } from "./grammar";
import { callText, type Side, type WareId } from "../content/wayfarers";
import { CHEST, chestOptions, noteAnswer, pickWord, TAUGHT } from "./words";
import { isOpen, takeItem, tire, type Profile } from "./profile";
import { castOf, group, heftOf } from "./packs";
import { pick, seeded, shuffle, type Rng } from "./rng";

export interface Input { x: number; y: number; attack: boolean; skill: number; dodge: boolean; potion: boolean; /** Stamina potion 1, dates 2, soup 3, or -1. */ supply: number; /** Uses the gadget: 0, or -1. */ tool: number; /** Loads special arrows: 1 and up for the kinds in ARROWS, 0 for plain ones, or -1. */ load: number; /** Which companion uses its ability, 3 to call all of them, or -1. */ unit: number; /** Where the player points; without it the hero aims at the nearest raider. */ aim: Spot | null }
export const noInput = (): Input => ({ x: 0, y: 0, attack: false, skill: -1, dodge: false, potion: false, supply: -1, tool: -1, load: -1, unit: -1, aim: null });
export interface Word { ar: string; tr: string; en: string; pic: string; /** How it was written before; saves from then still know it by that. */ was?: string }

export interface HeroState {
  x: number; y: number; face: 1 | -1; angle: number; health: number; vigor: number; potions: number; potionWait: number; /** Seconds until each gadget works again. */ toolWaits: number[]; /** Stamina potions, dates and soup at hand; how many of all four kinds were free; seconds until the next one, and how long each still works. */ belt: number[]; free: number[]; /** Special arrows at hand, for each kind in ARROWS. */ quiver: number[]; drinkWait: number; fresh: number; strong: number; sturdy: number; /** Gadgets: seconds that pepper oil, iron plates, coffee and running boots still work, and how long raiders do not see the hero. */ oily: number; plated: number; quick: number; swift: number; unseen: number; moving: boolean;
  dodge: number; dodgeX: number; dodgeY: number; dodges: number; dodgeWait: number;
  cast: { skill: Skill; index: number; t: number; hit: boolean; angle: number; to: Spot; wind: number; total: number } | null;
  waits: number[]; safe: number; ward: number; spin: number; tick: number; momentum: number; /** Abilities of weapons: hits that made the attacks faster and how long that lasts, and damage that is absorbed. */ rising: number; risingTime: number; shell: number; /** After a perfect dodge every hit is critical. */ focus: number; /** Swordsman: hits in a row. */ rhythm: number; rhythmTime: number; /** Near a rally banner. */ rally: number; /** Thrown back by a heavy stomp. */ shoveX: number; shoveY: number; /** Bow or daggers in the hands. */ close: boolean; rush: number; rushTime: number; combo: number; flash: number; dead: boolean; /** What raiders of core/team.ts leave on the hero, in seconds: poisoned, tears in the eyes, skills glued, held by a rope; who holds it, and until the rope hurts again. */ poison: number; dark: number; sticky: number; held: number; holder: number; pull: number; /** Knocked out while friends still stand: seconds until the hero gets up alone, and how far a friend has helped (0 to 1). */ down: number; help: number;
}
export interface FoeState {
  id: number; def: Foe; boss: Boss | null; name: string; x: number; y: number; health: number; max: number; damage: number; speed: number; r: number; size: number; face: 1 | -1;
  state: "sleep" | "walk" | "wind" | "dash" | "rest"; t: number; angle: number; guard: number; trait: Trait | null; captain: boolean; pack: number;
  stun: number; slow: number; slowTime: number; /** What slows it, for the picture. */ slowBy: SlowBy; burn: number; burnTime: number; flash: number; pushX: number; pushY: number; step: number; angry: boolean; moving: boolean; oil: number; move: BossMove | null; hitHero: boolean; gone: boolean; taunt: number; taunter: string; /** The player it goes for. */ mark: number; /** Where a leader lands. */ leapX: number; leapY: number; /** Runs away with loot: seconds until it is gone; 0 for all others. */ sack: number;
  /** For its trick: a count, seconds until the next time, what it is doing now, under the ground, armor or shell gone, which way its shield points, and stolen gold with the seconds it still runs. */ n: number; cool: number; act: string; hidden: boolean; bare: boolean; look: number; loot: { gold: number; owner: number } | null; run: number; /** Javelins that are stuck in it. */ stuck: number;
  /** Marks of the weapons in arms.ts: cracks, how much each adds in percent and how long; cuts, damage of each in a second, how long and by whom; seconds that it is tied to others or has a soft spot. */ crack: number; crackPart: number; crackTime: number; cracked: boolean; cuts: number; cut: number; cutTime: number; cutBy: number; tied: number; soft: number; /** Seconds open to First Strike again. */ open: number; /** Throwing knives in it, and seconds that it is nailed to the ground. */ pins: number; nailed: number; /** Darts of the blowpipe, how much softer each makes it strike, and how long. */ weak: number; weakPart: number; weakTime: number; /** The one it is tied to, for a pair. */ twin: number; /** Seconds since the hook pulled it in still count. */ reeled: number;
}
/** An attack that can be seen coming, or a place that keeps hurting. */
export interface Area { shape: "circle" | "cone" | "line" | /** Safe in the middle: width is how thick it is. */ "ring"; x: number; y: number; angle: number; r: number; width: number; t: number; wait: number; damage: number; by: "foe" | "hero"; from: number; life: number; tick: number; slow: number; look: "warn" | "sand" | "oil" | "rain" | "fire" | "stones" | "smoke" | "banner" | "rock" | "bolt" | "keg" | "net" | "juice" | "fruit" | "sprout" | "kettle" | "flag" | "catapult" | "bees" | "light" | "tears" | "venom" | "syrup"; stun?: number; heal?: number; push: number; done: boolean; /** The player it belongs to. */ owner: number; id: number }
export interface Shot { id: number; owner: number; x: number; y: number; vx: number; vy: number; r: number; left: number; damage: number; by: "foe" | "hero"; pierce: boolean; hits: Set<number>; look: "arrow" | "heavy" | "wave" | "seed" | "spear" | "thorn" | "stone" | "dagger" | "camel" | "ring" | "barrel" | "corn" | "peel" | "juice" | "javelin" | "mill" | "jar" | "prick" | "gust" | "sky" | "trap" | "disc"; /** A special arrow: what happens at the first raider it hits, or where it ends. */ tip?: ArrowId; /** What it leaves where it ends. */ end?: "juice" | "hot"; /** Comes back once. */ back: boolean; slow: number; basic: boolean; push: number; skill: boolean; /** Breaks in the first raider. */ breaks?: boolean; /** Leaves a soft spot on raiders it hits. */ soft?: boolean; /** Flying shield: raiders it has met. */ met?: number; /** Radius of a hit that bursts. */ splash: number; ally: boolean; done: boolean }
/** From how far a drop comes to the hero. */
export const reachOf = (d: Drop) => (d.kind === "potion" || d.kind === "item" ? 1.6 : 3);
export interface Drop { x: number; y: number; kind: "gold" | "potion" | "herb" | "item" | GoodId; amount: number; item?: Item; t: number; done: boolean; /** Everyone finds their own loot; 0: put down by a player, for anyone. */ owner: number; id: number; /** Who put it down, and whether that player has walked away from it since. */ by?: number; off?: boolean }
/** p: the player it is about. own: comes straight from a move of that player, who has already seen it. */
export type GameEvent = { p?: number; own?: boolean } & (
  | { k: "hit"; x: number; y: number; n: number; crit: boolean; foe: number } | { k: "hurt"; n: number } | { k: "heal"; n: number } | /** A hit gave the hero something back, from a raider at this place: health, stamina, or health for the companions. */ { k: "gain"; what: "life" | "breath" | "allies"; x: number; y: number } | { k: "blocked"; x: number; y: number }
  | { k: "cast"; skill: Skill; x: number; y: number; angle: number; to: Spot } | { k: "ground"; x: number; y: number; r: number; by: "foe" | "hero" } | { k: "defeat"; x: number; y: number; size: number; art: string; big: boolean }
  | { k: "loot"; item: Item; where: "bag" | "scrap"; fresh: boolean; /** Was put down by a player. */ gift?: boolean } | /** What this player put down lies there. */ { k: "gave"; uid: string } | { k: "took"; by: number; item: Item } | { k: "ability"; x: number; y: number; name: string; /** The raider who does it; otherwise a companion. */ foe?: number } | /** The player called the companions. */ { k: "called"; x: number; y: number } | { k: "unit"; id: string } | { k: "perfect" } | { k: "gold"; n: number } | { k: "level"; level: number } | { k: "drop"; x: number; y: number; rarity: number } | { k: "chain"; from: Spot; to: Spot; color: string }
  | /** Wood, seeds or water for the oasis. */ { k: "good"; id: GoodId; n: number } | { k: "open"; x: number; y: number; type: Thing["type"] } | { k: "word"; word: Word; options: Word[]; /** Someone fell in front of a leader: right answers that are still missing, from everyone together. */ left?: number } | /** With friends in front of a leader: who can still answer, and how many right answers there are of all that are needed. Nobody left: all stand up. */ { k: "answers"; left: number[]; have: number; all: number } | /** With friends: right answers at the gatekeeper so far, together. */ { k: "count"; n: number } | /** The time for the word or the lesson of this player is over. */ { k: "free" } | /** The gatekeeper has a lesson for this player. */ { k: "lesson" } | /** The gate is open. */ { k: "passed" } | /** The treasure keeper speaks; first: for the first time. */ { k: "tell"; first: boolean; /** With friends: this player is number … of … who hear him. Each one hears another part. */ part?: [number, number] } | /** The road guide speaks. */ { k: "way"; first: boolean } | /** A door at his fork was opened. again: the right one was open already. */ { k: "turned"; right: boolean; side: Side; again: boolean } | /** The lost traveler speaks. */ { k: "want"; first: boolean } | /** Someone carries one of the three things for him. */ { k: "held"; ware: WareId } | /** He was given something. */ { k: "helped"; right: boolean; ware: WareId; by: number } | /** A word that a player calls to the friends, see CALLS. */ { k: "shout"; n: number } | /** One of his three chests was opened. */ { k: "picked"; right: boolean } | { k: "say"; text: string } | { k: "place"; type: Thing["type"] } | { k: "dodge" } | { k: "potion"; id: SupplyId; /** Came from the store at home. */ paid: boolean } | { k: "supply"; id: SupplyId } | /** A special arrow was shot; left: how many are still at hand. */ { k: "arrow"; id: ArrowId; left: number } | /** Pepper bursts. */ { k: "burst"; x: number; y: number; r: number } | { k: "herb"; n: number } | { k: "tired" } | /** A gadget was used, or found. */ { k: "tool"; id: GadgetId; x: number; y: number; to: Spot } | { k: "gadget"; id: GadgetId } | { k: "fled" } | { k: "stars"; n: number } | { k: "ambush"; x: number; y: number } | { k: "goal" } | { k: "wave"; n: number } | { k: "dead" } | { k: "finish" } | { k: "boss"; name: string } | /** A player answered the leader who asks. n: number of the answer. */ { k: "told"; x: number; y: number; n: number; text: string; right: boolean } | /** What he does then. */ { k: "lure"; what: "ask" | "wrong" | "follow" | "fall" | "not" | "lost" | "out"; x: number; y: number; text: string } | /** The player showed that this word is known. */ { k: "learn"; ar: string }
  | /** A raider did something to the hero that lasts, and it is over because of help. */ { k: "ail"; what: "poison" | "dark" | "sticky" | "held"; x: number; y: number } | { k: "cured"; what: "all" | "held"; x: number; y: number }
  | { k: "guard"; x: number; y: number; /** Instead of "Guard broken!". */ text?: string } | { k: "shot"; look: Shot["look"] }
  | /** The big moment of a weapon is ready, or happens. */ { k: "ready"; x: number; y: number } | { k: "big"; x: number; y: number; angle: number; r: number } | /** A map without the weapon that is hard to get: how often now. */ { k: "hunt"; id: string; n: number }
  | /** So many javelins are stuck in a raider now. */ { k: "stuck"; foe: number; n: number } | { k: "begin"; index: number; angle: number; wind: number; total: number } | { k: "xp"; n: number } | { k: "down" } | { k: "up" } | { k: "gate"; left: number } | { k: "sign"; n: number } | { k: "found"; rarity: number } | /** What the last attack of a chain adds: number in EDGES; -1 a cut all around. */ { k: "edge"; e: number; x: number; y: number; angle: number });

const TAU = Math.PI * 2;
export const LOCKS: Record<Lock, { name: string; ar: string; found: string; shut: string }> = {
  iron: { name: "Iron key", ar: "مِفْتَاح", found: "You found the iron key مِفْتَاح", shut: "The iron door is locked. Its key مِفْتَاح is somewhere on this side" },
  gold: { name: "Gold key", ar: "مِفْتَاح", found: "You found the gold key مِفْتَاح of a treasure room", shut: "A treasure room! Look for the gold key مِفْتَاح" },
};
/** Stands for a lesson of the gatekeeper, which has no single word. */
const LESSON: Word = { ar: "", tr: "", en: "", pic: "" };
/** Everyone takes this much room between solid things, so every raider fits wherever the hero fits. */
export const BODY = 0.28;
export const angleGap = (a: number, b: number) => Math.abs(((a - b + Math.PI) % TAU + TAU) % TAU - Math.PI);
export const inArea = (a: Pick<Area, "shape" | "x" | "y" | "angle" | "r" | "width">, x: number, y: number, r: number) => {
  const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy);
  if (a.shape === "circle") return d < a.r + r;
  if (a.shape === "ring") return d < a.r + r && d > a.r - a.width - r * 0.3;
  if (a.shape === "cone") return d < a.r + r && (d < 0.5 || angleGap(Math.atan2(dy, dx), a.angle) < a.width + Math.asin(Math.min(1, r / d)));
  const along = dx * Math.cos(a.angle) + dy * Math.sin(a.angle), across = Math.abs(-dx * Math.sin(a.angle) + dy * Math.cos(a.angle));
  return along > -r && along < a.r + r && across < a.width / 2 + r;
};

/** The raiders that bees fly to: the nearest ones that are awake. */
export const swarm = (foes: readonly FoeState[], at: Spot) => foes.filter(f => !f.gone && !f.hidden && f.state !== "sleep" && Math.hypot(f.x - at.x, f.y - at.y) < TOOL.hiveFar).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)).slice(0, TOOL.stung);
/** Skins an onion still has: 4 to 1. */
export const layersOf = (f: { health: number; max: number }) => Math.max(1, Math.ceil((f.health / f.max) * 4));

/** Number of an attack in a chain: -10 and down, -20 and down for the attacks close by. */
export const stepCode = (p: Player, s: Skill) => { const i = p.steps.indexOf(s); return i >= 0 ? -10 - i : -20 - Math.max(0, p.nearSteps.indexOf(s)); };

/** One visit to a map. Nothing here knows about the screen: call step() and read the state and the events. */
export class Game {
  readonly map: GameMap; readonly level: number; readonly rng: Rng; /** Words have a row of chance of their own, so which word is asked never changes what a map brings. */ readonly words: Rng; readonly players: Player[] = [];
  /** The player whose turn it is. The rules below are written for one hero; with friends they run once for each. On a screen this is always the person who looks at it. */ me!: Player;
  foes: FoeState[] = []; areas: Area[] = []; shots: Shot[] = []; drops: Drop[] = []; events: GameEvent[] = [];
  time = 0; defeated = 0; paused = false; finished = false; /** Everybody was knocked out. */ lost = false;
  /** Stars of the challenge: what the chosen twists add up to. */ get stars() { return this.stage?.floor ? 0 : starsOf(this.twists); }
  /** How hard this region is. */ get land() { return landAt(this.stage, this.tier, this.stars); }
  /** What a plain raider of this map does with one hit: traps, kegs and the weather are measured by it. */
  private get blow() { return BALANCE.foeDamage * growth(this.level) * (1 + (this.level - 1) * BALANCE.foeDamageMore) * this.land.damage; }
  twist(id: TwistId) { return this.twists.includes(id); }
  goal = { text: "", have: 0, need: 1, done: false }; wave = 0; waveWait = 0; /** Road signs read. */ signs = 0; /** The treasure keeper has spoken. */ told = false; /** The road guide has spoken, and the lost traveler. */ asked = { guide: false, lost: false }; /** What someone carries for the lost traveler. */ held: WareId | null = null; /** With friends: seconds until everyone goes through the gate. */ leaving = 0; /** Everyone fell in front of a leader: right answers given by each player, which count together, the words that were asked, and who does not answer. */ asking: { gave: Map<number, number>; asked: Set<string>; silent: Set<number> } | null = null; /** Right answers of all players at the gatekeeper, together. */ gateRight = 0; nextId = 1; private hazardWait = 6; crowd = 1;
  /** A leader who can only be beaten with a trick in Arabic. */ lure: Lure | null = null;
  /** The player whose turn it is answers him. */ sayTo(n: number): boolean { return !this.finished && reply(this, n); }
  /** The player whose turn it is chooses a thing on the stairs of the endless dungeon. */ pick(id: string): boolean { return !!this.stage?.floor && this.finished && !this.lost && choose(this.me, id); }
  /** Shows moves of the own hero at once, while the real game runs somewhere else: nothing gets hurt here. */ ghost = false;
  get save() { return this.me.save; } get kind() { return this.me.kind; } get arm() { return this.me.arm; } get basic() { return this.me.basic; } get near() { return this.me.near; } get armPower() { return this.me.armPower; }
  get hero() { return this.me.hero; } get sheet() { return this.me.sheet; } get profile() { return this.me.profile; } get flow() { return this.me.flow; } get gold() { return this.me.gold; } get found() { return this.me.found; }
  get allies() { return this.me.allies; } set allies(a) { this.me.allies = a; } get order() { return this.me.order; } set order(o) { this.me.order = o; }

  /** shared: played with friends. Nobody can pause, and players come and go with join() and leave(). luck: the map and who is on it still come from the seed, but finds, hits and words from this. */
  constructor(readonly stage: Stage | null, profile: Profile | null, readonly tier = profile?.tier ?? 0, seed?: number, readonly shared = false, map?: GameMap, readonly twists: TwistId[] = [], luck?: number) {
    if (stage?.floor) { this.tier = 0; this.twists = floorTwists(stage.floor); }
    this.map = map ?? (stage ? buildMap(roomier(stage, this.stars), seed) : buildCamp());
    this.rng = seeded((seed ?? 1) * 31 + (stage?.index ?? 99)); this.words = seeded((seed ?? 1) * 37 + (stage?.index ?? 99) + 7); this.sow = seeded((seed ?? 1) * 41 + (stage?.index ?? 99) + 3);
    this.level = stage ? stage.level + BALANCE.tierLevels[this.tier]! + levelsUp(this.tier, this.stars) : 1;
    if (stage) this.goal = { text: GOAL_TEXT[stage.goal], have: 0, need: { road: 1, rescue: 3, hunt: 3, waves: 5, boss: 1 }[stage.goal], done: false };
    if (!map) for (const f of this.band(stage && !stage.floor ? enlist(this.map.foes, guestLevel(stage, this.level), comes(this.shared, guestLevel(this.stage!, this.level)), seeded((seed ?? 1) * 43 + stage.index)) : this.map.foes)) this.addFoe(f);
    if (luck !== undefined) { this.rng = seeded(luck); this.words = seeded(luck + 7); }
    if (stage?.goal === "road") this.goal.need = Math.max(1, Math.ceil(this.foes.filter(f => f.pack < 1000).length * BALANCE.roadPart));
    if (profile) this.enter(1, profile);
  }

  /** Twists that change who is on the map: more raiders, and more of them with a name. */
  private band(list: FoeSpot[]): FoeSpot[] {
    if (!this.twists.length) return list; const plain = (f: FoeSpot) => !f.boss && !f.captain && !f.trait && !f.sack, out = [...list], names = Object.keys(TRAITS) as Trait[];
    if (this.twist("crowd")) for (const f of list) if (plain(f) && this.rng() < 0.34) { const a = this.rng() * TAU, at = { x: f.x, y: f.y }; this.go(at, Math.cos(a) * 0.8, Math.sin(a) * 0.8, BODY); out.push({ ...f, ...at }); }
    return this.twist("named") ? out.map(f => (plain(f) && this.rng() < 0.14 ? { ...f, trait: pick(names, this.rng) } : f)) : out;
  }
  /* ---------- players ---------- */
  playerOf(id: number) { return this.players.find(p => p.id === id); }
  /** Heroes that are on the map and on their feet. */
  standing() { return this.players.filter(p => !p.away && !p.hero.dead); }
  enter(id: number, profile: Profile, name = ""): Player {
    const p = new Player(id, profile, this.map.width * this.map.height), near = this.standing()[0]?.hero, at = { x: this.map.start.x, y: this.map.start.y };
    p.name = name; p.measure(this.shared ? this.level : 0); this.players.push(p);
    // whoever comes later starts next to a friend
    if (near) { at.x = near.x; at.y = near.y; const a = id * 1.1; this.go(at, Math.cos(a) * 1.2, Math.sin(a) * 1.2, BODY); }
    p.hero = newHeroState(at, p.sheet.health); p.pack(this.twist("dry")); if (!this.shared && this.stage && p.profile.fell?.stage === this.stage.id) { const n = Math.min(BALANCE.mercyPotions, p.profile.fell.n); p.hero.potions += n; p.hero.free[0]! += n; } p.hero.dodges = p.charges; if (this.shared) p.hero.safe = 3;
    this.me ??= p; this.count(); return p;
  }
  /** away: the player may still come back. */
  leave(id: number, away = false) {
    const p = this.playerOf(id); if (!p) return;
    p.word = null; p.order = null; p.away = true; if (this.asking) this.tellAnswers(); if (!away) this.players.splice(this.players.indexOf(p), 1);
    this.drops = this.drops.filter(d => d.owner !== id || away); if (this.me === p) this.me = this.players[0] ?? p; this.count();
  }
  back(id: number) { const p = this.playerOf(id); if (!p) return null; const f = this.standing()[0]; if (f && p.away) { p.hero.x = f.hero.x; p.hero.y = f.hero.y; } p.away = false; p.hero.safe = 3; this.count(); /* a chest asks again */ p.word = null; if (p.hero.dead && this.asking) { this.asking.silent.delete(id); this.each(() => this.question(null), [p]); this.tellAnswers(); } return p; }
  /** More players: tougher raiders and fewer companions each. */
  protected count() {
    const n = Math.max(1, this.players.filter(p => !p.away).length), k = (n: number, f: FoeState) => 1 + (f.boss ? PARTY.bossHealth : PARTY.foeHealth) * (n - 1);
    if (n !== this.crowd) { for (const f of this.foes) { const m = k(n, f) / k(this.crowd, f); f.max = Math.round(f.max * m); f.health *= m; f.guard *= m; f.damage *= (1 + PARTY.foeDamage * (n - 1)) / (1 + PARTY.foeDamage * (this.crowd - 1)); } this.crowd = n; }
    this.each(() => gather(this), this.players);
  }
  /** How many companions a player can bring now. */
  get room() { return this.twist("alone") ? 0 : PARTY.companions[Math.min(PARTY.companions.length, this.crowd) - 1]!; }
  /** Runs a rule once for every player, standing ones by default. */
  each(run: (p: Player) => void, who = this.standing()) { const was = this.me; for (const p of who) { this.me = p; run(p); } this.me = was; }
  as(id: number, run: () => void) { const p = this.playerOf(id); if (p) this.each(run, [p]); }
  emit(...events: GameEvent[]) { for (const e of events) { e.p ??= this.me?.id ?? 0; this.events.push(e); } }
  addArea(a: Omit<Area, "id" | "owner" | "done">) { if (!this.ghost) this.areas.push({ ...a, done: false, id: this.nextId++, owner: this.me?.id ?? 0 }); }

  addFoe(s: FoeSpot, awake = false): FoeState {
    const boss = s.boss ? BOSSES[s.foe]! : null, def = boss ? BOSS_BODY(boss) : FOES[s.foe]!, special = !!s.trait, k = growth(this.level);
    const longer = 1 + (this.level - 1) * (boss ? BALANCE.bossHealthMore : BALANCE.foeHealthMore), health = Math.round((boss ? BALANCE.bossHealth * boss.hp : BALANCE.foeHealth * this.land.health * def.hp * (special ? BALANCE.eliteHealth : s.sack ? BALANCE.sackHealth : 1)) * k * longer * (this.twist("tough") ? 1.5 : 1));
    const f: FoeState = {
      id: this.nextId++, def, boss, name: s.sack ? `Runaway ${def.name}` : boss ? boss.name : special ? `${TRAITS[s.trait!].name} ${def.name}` : def.name, x: s.x, y: s.y, health, max: health, damage: (boss ? BALANCE.bossDamage * boss.dmg : BALANCE.foeDamage * this.land.damage * def.dmg * (special ? BALANCE.eliteDamage : 1)) * k * (1 + (this.level - 1) * BALANCE.foeDamageMore) * (this.level === 1 ? BALANCE.firstMapDamage : 1) * (this.twist("fierce") ? 1.5 : 1),
      speed: s.sack ? BALANCE.sackSpeed : def.speed * (s.trait === "swift" ? 1.35 : 1) * (this.twist("fast") ? 1.2 : 1), r: def.r * (special ? 1.25 : 1), size: def.size * (special ? 1.3 : 1), face: -1, state: awake ? "walk" : "sleep", t: 0, angle: 0, guard: def.ai === "guard" ? health * 0.45 : def.trick === "shell" ? health * 0.3 : boss?.id === "boss0" ? health * 0.16 : s.trait === "guarded" ? health * 0.35 : 0, trait: s.trait ?? null, captain: !!s.captain, pack: s.pack,
      stun: 0, slow: 0, slowTime: 0, slowBy: "", burn: 0, burnTime: 0, flash: 0, pushX: 0, pushY: 0, step: 0, angry: false, moving: false, oil: 0, move: null, hitHero: false, gone: false, taunt: 0, taunter: "", mark: 0, leapX: 0, leapY: 0, sack: s.sack ? BALANCE.sackTime : 0, n: 0, cool: firstWait(def.trick, this.rng), act: "", hidden: false, bare: false, look: awake && this.me ? Math.atan2(this.me.hero.y - s.y, this.me.hero.x - s.x) : this.rng() * TAU, loot: null, run: 0, stuck: 0, crack: 0, crackPart: 0, crackTime: 0, cracked: false, cuts: 0, cut: 0, cutTime: 0, cutBy: 0, tied: 0, soft: 0, open: 0, pins: 0, nailed: 0, weak: 0, weakPart: 0, weakTime: 0, reeled: 0, twin: 0,
    };
    if (this.crowd > 1) { const m = 1 + (boss ? PARTY.bossHealth : PARTY.foeHealth) * (this.crowd - 1); f.health = f.max = Math.round(health * m); f.guard *= m; f.damage *= 1 + PARTY.foeDamage * (this.crowd - 1); }
    this.foes.push(f); tie(this, f); return f;
  }
  has(p: PowerId) { return this.sheet.powers.has(p); }
  garb(id: GarbId) { return this.sheet.garbs.get(id) ?? 0; }
  private bedrock() { return this.garb("quarrybastion") > 0 && (this.hero.cast !== null || this.hero.health < this.sheet.health * 0.5); }
  private stormSparks(v: number) {
    const h = this.hero; h.vigor = Math.min(BALANCE.vigorMax, h.vigor + 8);
    const near = this.foes.filter(f => !f.gone && !f.hidden && Math.hypot(f.x - h.x, f.y - h.y) < 4.2 + f.r).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)).slice(0, 3);
    for (const f of near) { this.emit({ k: "chain", from: { x: h.x, y: h.y }, to: { x: f.x, y: f.y }, color: "#9fe7ff", own: true }); this.hitFoe(f, this.sheet.damage * (v / 100), null, true, true); }
  }
  /** After changing equipment or points. */
  refresh() { const p = this.me; p.takeArm(); const part = p.hero.health / p.sheet.health; p.measure(this.shared ? this.level : 0); p.hero.health = p.hero.dead ? 0 : Math.max(1, Math.round(part * p.sheet.health)); gather(this); }

  /** input: what the player does, or a function that gives it for each player. */
  step(dt: number, input: Input | ((p: Player) => Input)) {
    if (this.paused || this.finished) return;
    this.time += dt; if (!this.lure && this.stage?.goal === "boss" && this.players.length) this.lure = startLure(this); const inputOf = typeof input === "function" ? input : () => input;
    for (const p of [...this.players]) {
      if (p.away) continue; this.me = p;
      if (p.hero.dead) { if (!this.asking) this.rest(dt); continue; } if (this.shared) this.stepWord(dt);
      if (Math.abs(p.hero.shoveX) + Math.abs(p.hero.shoveY) > 0.2) { const h = p.hero, keep = 0.0009 ** dt; this.go(h, h.shoveX * dt, h.shoveY * dt, BODY); h.shoveX *= keep; h.shoveY *= keep; }
      const i = p.word || this.asking ? noInput() : inputOf(p); if (p.word) p.hero.safe = Math.max(p.hero.safe, 0.5);
      if (i.unit === 3) callAllies(this); else if (i.unit >= 0) useAbility(this, i.unit);
      this.stepHero(dt, this.shared ? i : follow(this, dt, i));
    }
    if (this.asking) { this.stepAsking(dt); return; }
    const up = this.standing(); if (!up.length) { if (!this.players.some(p => !p.away) || this.lost) return; if (this.facing) this.askBack(); else if (this.shared) this.lose(); return; }
    this.me = up[0]!;
    this.each(p => { if ((p.flowWait -= dt) <= 0) { p.flowWait = 0.25; flood(this.map, p.hero, 26, p.flow); } });
    for (const f of this.foes) if (!f.gone) { this.me = this.markOf(f, up); this.stepFoe(f, dt); }
    this.me = up[0]!; this.each(() => stepAllies(this, dt)); this.stepHazards(dt); this.stepTraps(dt);
    this.stepAreas(dt); this.stepShots(dt); this.stepDrops(dt); this.stepGoal(dt); if (this.leaving > 0) this.stepGate(dt);
    this.foes = this.foes.filter(f => !f.gone); this.areas = this.areas.filter(a => !a.done); this.shots = this.shots.filter(s => !s.done); this.drops = this.drops.filter(d => !d.done);
  }
  /** The leader of this map is awake and not beaten: whoever falls now can come back with words. */
  get facing() { return this.stage?.goal === "boss" && this.foes.some(f => f.boss && !f.gone && f.state !== "sleep"); }
  /** The map is lost for everyone. */
  private lose() {
    this.lost = this.finished = true;
    this.share(() => { const p = this.profile, id = this.stage?.id; if (!this.shared && id && !this.stage!.daily && !this.stage!.floor) p.fell = { stage: id, n: p.fell?.stage === id ? p.fell.n + 1 : 1 }; tire(p, false); });
    this.emit({ k: "dead" });
  }
  /** Alone: no more words, the map is lost. */
  giveUp() { if (!this.asking) return; this.asking = null; this.me.word = null; this.lose(); }
  /** Raiders go for the nearest player, and do not change their mind for a small difference. */
  private markOf(f: FoeState, up: Player[]): Player {
    if (up.length === 1) return up[0]!; const after = followed(this, f), led = after ? up.find(p => p.id === after) : undefined; if (led) return led; const free = up.filter(p => !p.word); if (free.length) up = free; const seen = up.filter(p => p.hero.unseen <= 0); if (seen.length && !f.boss) up = seen;
    const now = up.find(p => p.id === f.mark); if (now && f.act === "hold") return now; if (now && (f.taunt > 0 || f.state === "wind" || f.state === "dash")) return now;
    if (f.def.trick === "hunt") { const p = weakest(f, up); if (p) { f.mark = p.id; return p; } }
    let best = up[0]!, far = Infinity; for (const p of up) { const d = Math.hypot(p.hero.x - f.x, p.hero.y - f.y) - (p === now ? 1.5 : 0); if (d < far) { far = d; best = p; } }
    f.mark = best.id; return best;
  }
  /** Knocked out while friends still stand: a friend close by helps the hero up; otherwise it takes a while. */
  private rest(dt: number) {
    const h = this.hero; if (!this.shared) return;
    const friend = this.standing().find(p => Math.hypot(p.hero.x - h.x, p.hero.y - h.y) < PARTY.helpNear); h.down -= dt; h.help = Math.max(0, h.help + (friend ? dt / PARTY.helpTime : -dt / 6));
    if (h.help < 1 && h.down > 0) return;
    const to = this.standing()[0]; if (h.help < 1 && to) { h.x = to.hero.x; h.y = to.hero.y; }
    h.dead = false; h.help = h.down = 0; h.health = Math.round(this.sheet.health * 0.5); h.safe = 2.5; h.vigor = Math.max(h.vigor, 40); this.emit({ k: "up" });
  }
  /** Everyone at the gate, or the time is over: the map is done. */
  private stepGate(dt: number) { const { exit } = this.map; if ((this.leaving -= dt) <= 0 || this.players.every(p => p.away || Math.hypot(p.hero.x - exit.x, p.hero.y - exit.y) < 5)) { this.leaving = 0; this.finish(); } }

  /* ---------- moving ---------- */
  private open(x: number, y: number, r: number) { const m = this.map; return walkable(tileAt(m, x - r, y)) && walkable(tileAt(m, x + r, y)) && walkable(tileAt(m, x, y - r)) && walkable(tileAt(m, x, y + r)); }
  go(e: Spot, dx: number, dy: number, r: number): boolean {
    // small steps, so nobody gets through a corner at high speed
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.25)); let moved = false;
    // whoever starts too close to something solid slides back to the middle of the tile, instead of being stuck there
    if (!this.open(e.x, e.y, r)) { const cx = Math.floor(e.x) + 0.5 - e.x, cy = Math.floor(e.y) + 0.5 - e.y, d = Math.hypot(cx, cy), v = Math.min(d, Math.max(0.02, Math.hypot(dx, dy))); if (d > 0) { e.x += (cx / d) * v; e.y += (cy / d) * v; } return true; }
    for (let i = 0; i < n; i++) {
      if (this.open(e.x + dx / n, e.y, r)) { e.x += dx / n; moved = true; }
      if (this.open(e.x, e.y + dy / n, r)) { e.y += dy / n; moved = true; }
    }
    return moved;
  }
  /** Walking of a hero: whoever runs against a tree or a corner is led around it, on the side where the way is shorter. A wall stays a wall. */
  private stroll(h: Spot, mx: number, my: number, time: number) {
    const long = Math.hypot(mx, my), r = 0.28; if (!long) return; const ux = mx / long, uy = my / long, far = long * time;
    if (this.open(h.x, h.y, r) && !this.open(h.x + ux * 0.3, h.y + uy * 0.3, r)) for (let k = 0.15; k < 1.1; k += 0.15) for (const s of [1, -1]) {
      const sideX = -uy * s, sideY = ux * s, px = h.x + sideX * k, py = h.y + sideY * k; if (!this.open(px, py, r) || !this.open(px + ux * 0.6, py + uy * 0.6, r)) continue;
      if (this.go(h, (sideX * 0.87 + ux * 0.5) * far, (sideY * 0.87 + uy * 0.5) * far, r)) return;
    }
    this.go(h, mx * time, my * time, r);
  }
  sees(a: Spot, b: Spot) { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2); for (let i = 1; i < n; i++) if (!walkable(tileAt(this.map, a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n))) return false; return true; }

  /** Like sees, but wide enough for a body: nobody gets caught on a corner. */
  private clear(a: Spot, b: Spot) { const n = Math.hypot(b.x - a.x, b.y - a.y) || 1, x = (-(b.y - a.y) / n) * 0.3, y = ((b.x - a.x) / n) * 0.3; return this.sees({ x: a.x + x, y: a.y + y }, { x: b.x + x, y: b.y + y }) && this.sees({ x: a.x - x, y: a.y - y }, { x: b.x - x, y: b.y - y }); }

  /* ---------- the hero ---------- */
  target(range: number): FoeState | null {
    if (this.hero.dark > 0) range = Math.min(range, TEAM.darkSee);
    let best: FoeState | null = null, score = range;
    for (const f of this.foes) { if (f.gone || f.hidden) continue; const d = Math.hypot(f.x - this.hero.x, f.y - this.hero.y) - f.r; if (d < score) { score = d; best = f; } }
    return best;
  }
  protected stepHero(dt: number, input: Input) {
    const h = this.hero, s = this.sheet;
    for (let i = 0; i < 4; i++) h.waits[i] = Math.max(0, h.waits[i]! - dt);
    h.toolWaits = h.toolWaits.map(w => Math.max(0, w - dt));
    h.potionWait = Math.max(0, h.potionWait - dt); h.safe = Math.max(0, h.safe - dt); h.ward = Math.max(0, h.ward - dt); h.momentum = Math.max(0, h.momentum - dt); h.flash = Math.max(0, h.flash - dt); h.focus = Math.max(0, h.focus - dt); h.rally = Math.max(0, h.rally - dt); if ((h.rhythmTime -= dt) <= 0) h.rhythm = 0; if ((h.risingTime -= dt) <= 0) h.rising = 0;
    if ((h.rushTime -= dt) <= 0) h.rush = 0; if (!h.cast) this.me.stepTime -= dt;
    armStep(this, dt); if ((this.me.harvestTime -= dt) <= 0) this.me.harvest = 0; if ((this.me.garbSpeedTime -= dt) <= 0) this.me.garbSpeed = 0;
    this.me.flockTime = Math.max(0, this.me.flockTime - dt); this.me.tipWait = Math.max(0, this.me.tipWait - dt);
    if (this.me.turns > 0 && (this.me.turnWait -= dt) <= 0) { this.me.turns--; this.me.turnWait = 0.22; this.cutAround(2.3, s.damage * 0.55); }
    h.vigor = Math.min(BALANCE.vigorMax, h.vigor + BALANCE.vigorPerSecond * (1 + s.vigor / 100) * (h.fresh > 0 ? 2 : 1) * (this.twist("tired") ? 0.5 : 1) * dt); h.fresh = Math.max(0, h.fresh - dt); h.strong = Math.max(0, h.strong - dt); h.sturdy = Math.max(0, h.sturdy - dt); h.oily = Math.max(0, h.oily - dt); h.plated = Math.max(0, h.plated - dt); h.quick = Math.max(0, h.quick - dt); h.swift = Math.max(0, h.swift - dt); h.unseen = Math.max(0, h.unseen - dt); h.drinkWait = Math.max(0, h.drinkWait - dt);
    if (h.poison <= 0) h.health = Math.min(s.health, h.health + s.regen * dt); stepAils(this, dt); if (h.dead) return;
    if (h.ward > 0 && this.garb("ironcrown")) h.health = Math.min(s.health, h.health + s.health * 0.03 * dt);
    const crowded = this.garb("dunewind") > 0 && this.foes.some(f => !f.gone && !f.hidden && f.state !== "sleep" && Math.hypot(f.x - h.x, f.y - h.y) < 3 + f.r);
    if (crowded && h.dodges < this.me.charges) h.dodgeWait -= dt * 0.4;
    if (h.health < s.health * 0.33 && this.has("shade")) h.health = Math.min(s.health, h.health + s.health * 0.025 * dt);
    if (this.has("falling") && (this.me.stoneWait -= dt) <= 0) { const f = this.target(6.5); if (f && f.state !== "sleep") { this.me.stoneWait = 4; this.addArea({ shape: "circle", x: f.x, y: f.y, r: 1.3, wait: 0.5, damage: s.damage * 1.6, look: "rock", angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 }); } }
    if (h.dodges < this.me.charges && (h.dodgeWait -= dt) <= 0) { h.dodges++; h.dodgeWait = BALANCE.dodgeRecharge; }
    if (input.potion) this.drink(); if (input.supply > 0) this.consume(input.supply); if (input.tool >= 0) this.useTool(input.tool, input.aim); if (input.load >= 0) loadArrow(this.profile, ARROWS[input.load - 1]?.id ?? null);
    // a dodge pressed during another one, or just before the next is ready, is kept for a moment
    if (input.dodge) this.me.roll = { aim: input.aim, left: BALANCE.dodgeKeep }; else if (this.me.roll && (this.me.roll.left -= dt) <= 0) this.me.roll = null;
    if (h.held > 0) this.me.roll = null;
    let roll = h.dodge <= 0 && h.dodges > 0 ? this.me.roll : null; if (roll) this.me.roll = null;
    if (roll && h.vigor < BALANCE.dodgeCost) { roll = null; this.emit({ k: "tired" }); }

    const size = Math.hypot(input.x, input.y), mx = size > 1 ? input.x / size : input.x, my = size > 1 ? input.y / size : input.y;
    if (roll) {
      const a = roll.aim && (this.order || size <= 0.2) ? Math.atan2(roll.aim.y - h.y, roll.aim.x - h.x) : size > 0.2 ? Math.atan2(my, mx) : wayOut(this);
      // rolling away at the last moment, right out of a hit
      if (this.areas.some(q => q.by === "foe" && q.damage > 0 && !q.life && !q.done && q.wait - q.t < 0.32 && inArea(q, h.x, h.y, 0.22)) || this.shots.some(q => q.by === "foe" && Math.hypot(q.x - h.x, q.y - h.y) < 1.5)) { h.focus = 1.8; h.vigor = Math.min(BALANCE.vigorMax, h.vigor + 25); this.emit({ k: "perfect" }); if (this.has("gust")) h.waits.fill(0); }
      if (h.dodges === this.me.charges) h.dodgeWait = BALANCE.dodgeRecharge;
      h.dodges--; h.vigor -= BALANCE.dodgeCost; h.dodge = BALANCE.dodgeTime; h.dodgeX = Math.cos(a); h.dodgeY = Math.sin(a); h.cast = null; h.safe = Math.max(h.safe, BALANCE.dodgeTime + (this.has("u-night") ? 1 : 0.05)); this.turn(a);
      if (this.has("sandstep")) this.field(h.x, h.y, 1.3, 3, s.damage * 0.45, 0.5, "sand");
      if (this.has("momentum")) h.momentum = 3;
      if (this.garb("mirage")) { h.rhythm = Math.min(8, h.rhythm + 2); h.rhythmTime = 3.2; this.me.garbCut = this.garb("mirage"); }
      if (this.garb("rainneedle")) this.me.garbCrit = this.garb("rainneedle");
      this.emit({ k: "dodge" });
    }
    if (h.dodge > 0) { h.dodge -= dt; this.go(h, h.dodgeX * BALANCE.dodgeSpeed * dt, h.dodgeY * BALANCE.dodgeSpeed * dt, 0.28); h.moving = true; if (h.dodge <= 0 && this.has("landing")) this.addArea({ shape: "circle", x: h.x, y: h.y, r: 1.8, wait: 0.02, damage: s.damage * 0.9, look: "sand", angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 }); return; }

    if (h.spin > 0) this.spin(dt);
    let pace = 1;
    // a skill pressed during a swing is kept for a moment, and starts as soon as the swing has landed
    if (input.skill >= 0) this.me.wish = { index: input.skill, aim: input.aim, left: 0.5 }; else if (this.me.wish && (this.me.wish.left -= dt) <= 0) this.me.wish = null;
    if (this.me.wish && h.cast && h.cast.index < 0 && h.cast.hit && this.ready(this.me.wish.index)) h.cast = null;
    if (h.cast) { this.stepCast(dt); pace = h.cast ? (h.cast.index < 0 ? (this.arm.id === "shortbow" ? Math.min(1, this.armPower / 100) : this.arm.id === "double" ? 0.85 : Math.max(0.45, bigPace(this.me))) : 0.15) : 1; }
    else if (this.me.wish && this.canCast(this.me.wish.index)) { const w = this.me.wish; this.me.wish = null; this.startCast(this.kind.skills[w.index]!, w.index, w.aim ? { ...input, aim: w.aim } : input); pace = 0.15; }
    else if (input.attack && h.spin <= 0) { this.startCast(this.basicNow(input), -1, input); pace = 0.45; }
    if (h.dead) return;
    h.moving = size > 0.12 && h.held <= 0;
    if (h.moving) {
      const garbFast = (h.rhythm > 0 ? h.rhythm * this.garb("reedwind") : 0) + (crowded ? this.garb("dunewind") : 0) + this.me.garbSpeed;
      const v = this.kind.speed * (1 + (s.speed + garbFast + Math.min(40, h.rush * 4) + (h.swift > 0 ? TOOL.boots * (0.9 + this.strengthOf("boots") * 0.1) * 100 : 0)) / 100) * pace * (inJuice(this.areas, h) ? BALANCE.juice : 1);
      this.stroll(h, mx, my, v * dt);
      if (!h.cast) this.turn(Math.atan2(my, mx));
      if (h.swift > 0) this.trample();
      if (this.has("u-dune") && (this.me.trailWait -= dt) <= 0) { this.me.trailWait = 0.4; this.field(h.x, h.y, 0.85, 1.6, s.damage * 0.25, 0.2, "fire"); }
    }
  }
  /** Left and right on the screen, which looks at the world from a corner. */
  private turn(a: number) { this.hero.angle = a; const side = Math.cos(a) - Math.sin(a); if (Math.abs(side) > 0.1) this.hero.face = side > 0 ? 1 : -1; }
  private ready(i: number) { const k = this.kind.skills[i]; return !!k && this.save.level >= k.unlock && this.hero.waits[i]! <= 0 && (this.hero.vigor >= k.cost || this.hero.quick > 0) && this.stage !== null && this.hero.sticky <= 0; }
  canCast(i: number) { return !this.hero.cast && this.ready(i); }
  /** Bow or daggers: whoever has a second basic attack uses it for raiders that stand close. */
  private basicNow(input: Input): Skill {
    const { near, basic } = this; if (!near) return basic;
    // a leap needs someone to leap at
    if (basic.shape === "dash" && !this.target(basic.range!)) return near;
    const f = input.aim && this.order?.foe ? this.foes.find(o => o.id === this.order!.foe) : this.target(near.range! + 0.4); const was = this.hero.close; this.hero.close = !!f && Math.hypot(f.x - this.hero.x, f.y - this.hero.y) - f.r < near.range! + 0.3; if (was !== this.hero.close) { this.me.switched = true; this.me.step = 0; if (this.has("u-dusk")) this.hero.focus = 2; if (this.garb("rainneedle")) this.me.garbCrit = this.garb("rainneedle"); } return this.hero.close ? near : basic;
  }
  private startCast(skill: Skill, index: number, input: Input) {
    if (index < 0) { const me = this.me, list = skill === this.near ? me.nearSteps : me.steps; if (me.stepTime <= 0) me.swing = 0; if (me.stepTime <= 0 || me.step >= list.length) me.step = 0; skill = list[me.step++]!; me.stepTime = CHAIN_TIME; }
    const h = this.hero, reach = skill.range ?? 3, aimed = this.target(index < 0 ? reach + (skill.shape === "arc" ? 1.2 : 0) : reach + 1.5);
    const to = input.aim ?? (aimed ? { x: aimed.x, y: aimed.y } : { x: h.x + Math.cos(h.angle) * Math.min(reach, 4), y: h.y + Math.sin(h.angle) * Math.min(reach, 4) });
    const angle = Math.atan2(to.y - h.y, to.x - h.x), fast = 1 + (this.sheet.haste + (h.momentum > 0 ? 40 : 0) + h.rhythm * 3 + h.rising * 4 + (h.quick > 0 ? TOOL.coffee * this.strengthOf("coffee") * 100 : 0) + (index < 0 ? (this.has("u-evening") ? 35 : this.has("u-wings") ? 50 : 0) : 0)) / 100;
    if (index >= 0 && this.near) h.close = true;
    this.turn(angle);
    if (index >= 0) { if (h.quick <= 0) h.vigor -= skill.cost; h.waits[index] = skillWait(this.save, skill); if (!this.ghost && this.has("echo") && this.rng() < 0.25) h.waits[index] = 0.2; }
    h.cast = { skill, index, t: 0, hit: false, angle, to, wind: skill.wind / fast, total: (skill.wind + skill.rest) / fast };
    this.emit({ k: "begin", index: index < 0 ? stepCode(this.me, skill) : index, angle, wind: h.cast.wind, total: h.cast.total });
  }
  private stepCast(dt: number) {
    const h = this.hero, c = h.cast!;
    c.t += dt;
    if (!c.hit && c.t >= c.wind) { c.hit = true; this.release(c.skill, c.index, c.angle, c.to); }
    if (c.t >= c.total && h.cast === c) h.cast = null;
  }
  private release(k: Skill, index: number, angle: number, to: Spot) {
    const h = this.hero, basic = index < 0, damage = this.sheet.damage * k.mult * (basic ? 1 : skillPower(this.save, k.id) * (1 + this.sheet.skill / 100)), range = (k.range ?? 2) * (basic && k.shape === "line" && this.has("u-road") ? 2 : basic && this.has("u-valley") ? 1.3 : 1) * armReach(this, k, basic), broad = basic && this.has("u-eddy") ? 1.33 : basic && this.has("u-fisher") ? 1.6 : 1, last = basic && (k === this.me.steps.at(-1) || k === this.me.nearSteps.at(-1)), edge = this.me.edge.id;
    const around = this.foes.reduce((n, f) => n + Number(!f.gone && Math.hypot(f.x - h.x, f.y - h.y) < 5), 0); this.me.press = (around === 1 && this.has("duel") ? 1.3 : 1) * (this.has("crowd") ? 1 + 0.06 * Math.min(6, around) : 1);
    this.emit({ k: "cast", skill: k, x: h.x, y: h.y, angle, to, own: true });
    const arm = basic ? this.arm.id : null, v = this.armPower; if (basic) this.me.blows++;
    let power = 1; if (arm === "daggers" && this.me.switched) power += v / 100;
    if (basic && this.me.garbCut > 0) { power += this.me.garbCut / 100; this.me.garbCut = 0; }
    if ((last || k.id === "hundred") && this.garb("crescentcourt")) { power += this.garb("crescentcourt") / 100; this.heal(this.sheet.health * 0.015, false); }
    if (!basic && (k.id === "pierce" || k.id === "bolt") && this.garb("watchwall")) power += this.garb("watchwall") / 100;
    if (!basic && (k.id === "step" || k.id === "smoke") && this.garb("dunestalker")) power += this.garb("dunestalker") / 100;
    if (last && edge === "steel") power += 0.25; if (basic && this.has("u-champion")) power += 0.25;
    const full = this.me.swing >= 5; if (arm === "flail") { power += (v / 100) * Math.min(5, this.me.swing); this.me.swing++; }
    const own = armSwing(this, k, basic, last, damage, angle, to, range); power += own.power; if (basic) this.me.switched = false; const wide = broad * own.wide;
    const extra: Partial<Skill> = Object.keys(own.extra).length ? own.extra : basic && this.has("u-road") && k.shape === "line" ? { stun: 0.7 } : basic && this.has("u-anchor") ? { push: -0.45 } : basic && this.has("u-champion") ? { push: 1.1 } : basic && this.has("u-eddy") ? { push: 0 } : {};
    const strike = (a: Pick<Area, "shape" | "x" | "y" | "angle" | "r" | "width">) => {
      this.lightIn(a);
      let hits = 0; const struck = this.foes.filter(f => !f.gone && inArea(a, f.x, f.y, f.r));
      if (arm === "curved") power += (v / 100) * Math.min(5, Math.max(0, struck.length - 1));
      // the companions follow the crook to the nearest one it hits
      if (arm === "crook" && struck.length) { this.me.flock = struck.reduce((a, b) => (Math.hypot(b.x - h.x, b.y - h.y) < Math.hypot(a.x - h.x, a.y - h.y) ? b : a)).id; this.me.flockTime = 4; }
      for (const f of struck) {
        if (!basic && (k.id === "step" || k.id === "smoke") && this.garb("dunestalker")) f.open = 3;
        const tip = arm === "spear" && Math.hypot(f.x - h.x, f.y - h.y) - f.r > range * 0.5 ? 1 + v / 100 : 1;
        this.hitFoe(f, damage * power * tip, { ...k, ...extra, ...(arm === "long" && this.me.blows % 4 === 0 && { stun: v }), ...(arm === "knives" && { slow: v / 100 }), ...(arm === "crook" && k.push! < 0 && Math.hypot(f.x - h.x, f.y - h.y) - f.r < 1.1 && { push: 0 }) }, !basic); hits++;
      }
      if (hits && arm === "twin") this.drain(struck[0]!, this.sheet.health * v / 100);
      if (hits && basic) { this.gainVigor(); if (this.kind.id === "wanderer") { h.rhythm = Math.min(8, h.rhythm + 1); h.rhythmTime = 2.5; } }
      return hits;
    };
    const here = { x: h.x, y: h.y, angle };
    switch (k.shape) {
      case "arc": { const arcW = k.angle! * (basic && h.rhythm > 0 && this.garb("reedwind") ? 1 + 0.03 * h.rhythm : 1); strike({ shape: "cone", ...here, r: range, width: arcW }); if (basic && this.has("u-streams")) this.addArea({ shape: "cone", ...here, r: range, width: arcW, wait: 0.16, damage: damage * power * 0.5, look: "sand", t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 }); break; }
      case "line": strike({ shape: "line", ...here, r: range, width: k.width! * 1.8 * own.wide }); break;
      case "blow": {
        // the ball lands where the raider stands, near or far
        const far = arm === "flail" || arm === "net" ? Math.max(0.8, Math.min(range * 0.75, Math.hypot(to.x - h.x, to.y - h.y))) : range * 0.75, at = { x: h.x + Math.cos(angle) * far, y: h.y + Math.sin(angle) * far };
        if (full && basic && this.has("u-landslide")) for (const s of [-1, 1]) this.addArea({ shape: "circle", x: at.x - Math.sin(angle) * 1.7 * s, y: at.y + Math.cos(angle) * 1.7 * s, r: 1.15, wait: 0.2 + 0.1 * s, damage: damage * 0.6, look: "sand", angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 });
        strike({ shape: "circle", ...at, angle, r: k.width! * wide, width: 0 }); if (basic && this.has("u-eddy")) this.pullIn(at, 4); if (basic && this.has("u-fisher")) this.pullIn(at, 3); this.emit({ k: "ground", ...at, r: k.width! * wide, by: "hero", own: true }); if (this.has("u-forge")) this.field(at.x, at.y, 1.2, 2.5, damage * 0.16, 0, "fire"); if (this.has("u-mountain")) for (let i = 1; i <= 3; i++) this.addArea({ shape: "circle", r: 1.35, wait: 0.17 * i, damage: damage * 0.6, look: "sand", angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0, x: at.x + Math.cos(angle) * 1.6 * i, y: at.y + Math.sin(angle) * 1.6 * i }); if (arm === "maul" && this.me.blows % 3 === 0) this.addArea({ shape: "circle", ...at, angle: 0, r: k.width! * 1.45, width: 0, t: 0, wait: 0.35, damage: damage * v / 100, by: "hero", from: 0, life: 0, tick: 0, slow: 0, look: "sand", push: 0 }); break; }
      case "ring": { const ringR = range * wide * (!basic && k.id === "slam" && this.garb("basaltwall") ? 1 + this.garb("basaltwall") / 100 : 1); if (!basic && k.id === "slam" && this.garb("basaltwall")) this.pullIn(h, 3.5); strike({ shape: "circle", ...here, r: ringR, width: 0 }); if (basic && this.has("u-eddy")) this.pullIn(h, 4); this.emit({ k: "ground", x: h.x, y: h.y, r: ringR, by: "hero", own: true }); if (basic && this.has("u-forge")) this.field(h.x, h.y, 1.6, 2.5, damage * 0.16, 0, "fire"); if (arm === "maul" && this.me.blows % 3 === 0) this.addArea({ shape: "circle", x: h.x, y: h.y, r: range * 1.3, wait: 0.35, damage: damage * v / 100, look: "sand", angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 }); break; }
      case "shots": {
        const herdMore = !basic && k.id === "herd" && this.garb("sovereigncloak") ? 2 : 0;
        const three = basic && this.has("u-strings"), n = three ? 3 : (k.count ?? 1) + herdMore, spread = three ? 0.3 : (k.spread ?? 0) * (herdMore ? 1.3 : 1), heavy = arm === "bow" && this.me.blows % 5 === 0; if (heavy) power += v / 100; if (three) power *= 0.45; if (basic && this.has("u-wings")) power *= 0.6;
        const tip = basic ? this.takeTip(angle, range) : undefined;
        // the second bow of the two wings has a raider of its own
        if (basic && this.has("u-wings")) { const o = this.foes.filter(f => !f.gone && !f.hidden && Math.hypot(f.x - h.x, f.y - h.y) < range && angleGap(Math.atan2(f.y - h.y, f.x - h.x), angle) > 0.12).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; if (o) { this.shoot(h.x, h.y, Math.atan2(o.y - h.y, o.x - h.x), 15, range, k.width! / 2 + 0.1, damage * power, "hero", "heavy", true, 0, false, k.splash ?? 0); if (!this.ghost) this.shots.at(-1)!.basic = true; } }
        for (let i = 0; i < n; i++) { const a = angle + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0); const side = k.shot === "camel" ? (i - (n - 1) / 2) * 1.1 : 0, back = side || k.shot === "camel" ? 2 : 0; this.shoot(h.x - Math.sin(angle) * side - Math.cos(angle) * back, h.y + Math.cos(angle) * side - Math.sin(angle) * back, a, k.flight ?? (k.pierce && !basic && this.kind.id === "wanderer" ? 11 : 15), range, (k.width! / 2 + 0.1) * (basic && this.has("u-moons") ? 2 : 1), damage * power * (basic && this.has("u-moons") ? 1.4 : 1), "hero", heavy ? "heavy" : k.shot ?? (k.pierce ? (this.kind.id === "archer" ? "heavy" : "wave") : "arrow"), !!k.pierce || heavy, k.push ?? 0, !basic, Math.max(k.splash ?? 0, basic && this.has("u-siege") ? 1.3 : 0)); const shot = this.ghost ? null : this.shots.at(-1)!; if (shot) { shot.basic = basic; shot.back = !!k.back; shot.slow = arm === "knives" ? v / 100 : 0; if (!basic && k.id === "pierce" && this.garb("watchwall")) shot.soft = true; if (tip && i === n >> 1) shot.tip = tip; if (basic) armShot(this, shot); } }
        if (basic && this.has("u-falcon") && k !== this.near) for (const a of [-0.17, 0.17]) this.shoot(h.x, h.y, angle + a, 15, range, 0.25, damage * 0.4, "hero", "arrow");
        break;
      }
      case "dash": {
        if (h.held > 0) cure(this); const from = { x: h.x, y: h.y }, far = basic ? Math.max(0, own.wide > 1 && arm !== "buckler" ? range : Math.min(range, Math.hypot(to.x - h.x, to.y - h.y) - 0.7)) : range; if (!basic) h.safe = Math.max(h.safe, 0.3);
        this.go(h, Math.cos(angle) * far, Math.sin(angle) * far, 0.28);
        const met = strike({ shape: "line", ...from, angle, r: Math.hypot(h.x - from.x, h.y - from.y) + (basic ? 1.5 : 0.6), width: k.width! * 1.6 * own.wide });
        if (!basic && k.id === "dash" && this.garb("galescale")) this.stormSparks(this.garb("galescale"));
        if (arm === "sickles" && met) { h.safe = Math.max(h.safe, v); if (this.has("u-harvest")) this.cutAround(2.2, damage * 0.7); }
        break;
      }
      case "leap": {
        if (h.held > 0) cure(this);
        let d = Math.min(range, Math.hypot(to.x - h.x, to.y - h.y));
        while (d > 0 && !this.open(h.x + Math.cos(angle) * d, h.y + Math.sin(angle) * d, 0.28)) d -= 0.25;
        d = Math.max(0, d); h.x += Math.cos(angle) * d; h.y += Math.sin(angle) * d; h.safe = Math.max(h.safe, 0.35);
        const leapR = k.width! * (this.garb("basaltwall") ? 1 + this.garb("basaltwall") / 100 : 1);
        if (this.garb("basaltwall")) this.pullIn(h, 3.5);
        strike({ shape: "circle", x: h.x, y: h.y, angle, r: leapR, width: 0 }); this.emit({ k: "ground", x: h.x, y: h.y, r: leapR, by: "hero", own: true });
        break;
      }
      case "spin": h.spin = k.time!; h.tick = 0; break;
      case "ward": h.ward = k.time!; break;
      case "rain": { const d = Math.min(8, Math.hypot(to.x - h.x, to.y - h.y)); this.field(h.x + Math.cos(angle) * d, h.y + Math.sin(angle) * d, range, k.time!, damage, k.slow ?? 0, "rain"); break; }
      case "crack": strike({ shape: "line", ...here, r: range, width: k.width! * 2 }); for (let i = 1; i <= 4; i++) this.field(h.x + (Math.cos(angle) * range * i) / 4.4, h.y + (Math.sin(angle) * range * i) / 4.4, 1, 3, damage * 0.09, 0, "fire"); this.emit({ k: "ground", x: h.x + Math.cos(angle) * 3, y: h.y + Math.sin(angle) * 3, r: 3, by: "hero", own: true }); break;
      case "aid": { const more = 1 + this.garb("healercoat") / 100; this.heal(this.sheet.health * k.heal! * skillPower(this.save, k.id) * more); if (this.garb("healercoat")) h.vigor = Math.min(BALANCE.vigorMax, h.vigor + 18); for (const a of this.allies) if (a.down > 0) a.down = Math.min(a.down, 0.1); else a.health = Math.min(a.max, a.health + a.max * k.heal! * 1.5 * more); cure(this); this.eachFriend(Math.max(range, PARTY.aidFar), p => { cure(this); this.heal(p.sheet.health * k.heal! * PARTY.aidShare * more); if (more > 1) p.hero.vigor = Math.min(BALANCE.vigorMax, p.hero.vigor + 18); }); strike({ shape: "circle", ...here, r: range, width: 0 }); this.emit({ k: "ground", x: h.x, y: h.y, r: range, by: "hero", own: true }); break; }
      case "banner": this.field(h.x, h.y, range, k.time! + (this.garb("beaconhelm") ? 3 : 0), 0, 0, "banner", k.heal! * skillPower(this.save, k.id)); break;
      case "smoke": {
        strike({ shape: "circle", ...here, r: range, width: 0 }); this.field(h.x, h.y, range, 2.4, damage * 0.12, 0.6, "smoke"); this.go(h, -Math.cos(angle) * 3.4, -Math.sin(angle) * 3.4, 0.28); h.safe = Math.max(h.safe, 0.7); h.momentum = 3; break;
      }
      case "flurry": {
        const extraHits = k.id === "tenfold" && this.garb("nightveil") ? 2 : 0;
        const near = this.foes.filter(f => !f.gone && Math.hypot(f.x - h.x, f.y - h.y) < range).sort((a, b) => Number(!!b.boss) - Number(!!a.boss) || b.health - a.health).slice(0, k.count! + extraHits);
        const targets = [...near];
        if (extraHits && near.length && near.length <= k.count!) for (let i = 0; i < extraHits; i++) targets.push(near[i % near.length]!);
        // a lone raider takes the blows meant for many
        let last: Spot = { x: h.x, y: h.y };
        for (const f of targets) { if (f.gone) continue; this.emit({ k: "chain", from: last, to: { x: f.x, y: f.y }, color: k.color, own: true }); last = { x: f.x, y: f.y }; if (k.id === "bolt" && this.garb("watchwall")) f.soft = Math.max(f.soft, 4); this.hitFoe(f, damage * (near.length === 1 ? 2 : near.length < 4 ? 1.4 : 1), k, true); }
        h.safe = Math.max(h.safe, 0.4); break;
      }
    }
    if (last) this.finishChain(damage, angle, k.shape === "shots" ? Math.min(range, Math.hypot(to.x - h.x, to.y - h.y)) : Math.min(1.5, range * 0.7), to);
    if (basic && this.me.blows % 6 === 0 && this.has("whirl")) { strike({ shape: "circle", ...here, r: 2.2, width: 0 }); this.emit({ k: "edge", e: -1, x: h.x, y: h.y, angle, own: true }); }
    if (basic && this.me.blows % 5 === 0 && this.has("net")) { this.pullIn(h, 4.5); this.emit({ k: "edge", e: -1, x: h.x, y: h.y, angle, own: true }); }
    if (basic && ++h.combo % 4 === 0 && this.has("wave")) this.shoot(h.x, h.y, angle, 11, 7, 0.55, damage * 1.3, "hero", "wave", true, 0, false);
    if (!basic && this.has("aftershock") && k.shape !== "ward") { const at = k.shape === "rain" ? to : h; this.addArea({ shape: "circle", x: at.x, y: at.y, angle: 0, r: 2.2, width: 0, t: 0, wait: 0.45, damage: damage * 0.5, by: "hero", from: 0, life: 0, tick: 0, slow: 0, look: "sand", push: 0 }); }
  }
  /** A special arrow for this shot, when one is loaded. Nothing is wasted: without a raider in its way it stays in the quiver. */
  private takeTip(angle: number, range: number): ArrowId | undefined {
    const h = this.hero, id = this.profile.nock, n = ARROWS.findIndex(a => a.id === id); if (this.ghost || !this.stage || !id || !(h.quiver[n]! > 0) || this.me.tipWait > 0) return;
    if (!this.foes.some(f => { const d = Math.hypot(f.x - h.x, f.y - h.y); return !f.gone && !f.hidden && d < range + f.r && angleGap(Math.atan2(f.y - h.y, f.x - h.x), angle) < 0.15 + Math.asin(Math.min(1, f.r / d)); })) return;
    const left = --h.quiver[n]!; this.me.tipWait = TIP.every; this.profile.arrows[id] = Math.max(0, this.profile.arrows[id] - 1); this.emit({ k: "arrow", id, left }); return id;
  }
  /** What the tip of a special arrow does at a place. on: the raider it hit. */
  tipHits(s: Shot, on: FoeState | null) {
    const id = s.tip, damage = this.sheet.damage; delete s.tip;
    if (id === "pepper") {
      const at = { x: s.x, y: s.y, r: TIP.burstWide }; this.emit({ k: "burst", ...at }); this.lightIn({ ...at, shape: "circle", angle: 0, width: 0 });
      for (const f of [...this.foes]) if (!f.gone && Math.hypot(f.x - s.x, f.y - s.y) < TIP.burstWide + f.r) this.hitFoe(f, damage * TIP.burst, { burn: TIP.burn }, true, true);
    } else if (id === "lightning" && on) {
      const hit = new Set([on.id]); let last: Spot = { x: on.x, y: on.y }; if (!on.gone && !on.boss) on.stun = Math.max(on.stun, TIP.stun * (on.trait ? 0.6 : 1));
      for (let i = 0; i < TIP.jumps; i++) {
        let next: FoeState | null = null, far: number = TIP.jumpFar; for (const f of this.foes) { const d = Math.hypot(f.x - last.x, f.y - last.y) - f.r; if (!f.gone && !f.hidden && !hit.has(f.id) && d < far) { far = d; next = f; } } if (!next) break;
        hit.add(next.id); const to = { x: next.x, y: next.y }; this.emit({ k: "chain", from: last, to, color: "#9fe7ff" }); last = to; this.hitFoe(next, damage * TIP.jump, { stun: TIP.stun }, true, true);
      }
    }
  }
  /** The last attack of a chain: what the metal of the weapon adds, and what a named weapon does. */
  private finishChain(damage: number, angle: number, far: number, to: Spot) {
    const h = this.hero, id = this.me.edge.id, at = { x: h.x + Math.cos(angle) * far, y: h.y + Math.sin(angle) * far }, near = (r: number, n: number) => this.foes.filter(f => !f.gone && Math.hypot(f.x - at.x, f.y - at.y) < r + f.r).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)).slice(0, n);
    const calm = { angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 } as const;
    this.emit({ k: "edge", e: EDGES.indexOf(this.me.edge), ...at, angle, own: true });
    if (id === "water") { for (const f of near(1.6, 9)) this.hitFoe(f, damage * 0.3, { slow: 0.4, by: "" }, true, true); this.heal(this.sheet.health * 0.008, false); }
    if (id === "sand") this.field(at.x, at.y, 1.25, 1.8, damage * 0.12, 0.35, "sand");
    if (id === "mirror") this.shoot(h.x, h.y, angle, 13, 6.5, 0.5, damage * 0.5, "hero", "wave", true, 0, true);
    if (id === "stone") this.addArea({ ...calm, shape: "circle", ...at, r: 1.5, wait: 0.32, damage: damage * 0.5, look: "sand" });
    if (id === "spark") { let last: Spot = at; for (const f of near(4, 3)) { this.emit({ k: "chain", from: last, to: { x: f.x, y: f.y }, color: this.me.edge.color, own: true }); last = { x: f.x, y: f.y }; this.hitFoe(f, damage * 0.35, null, true, true); } }
    if (id === "thunder") { const f = near(3, 1)[0]; if (f) this.addArea({ ...calm, shape: "circle", x: f.x, y: f.y, r: 0.95, wait: 0.14, damage: damage * 0.55, look: "bolt", stun: 0.5 }); }
    if (id === "shards") for (let i = 0; i < 6; i++) this.shoot(h.x, h.y, angle + (i / 6) * TAU, 12, 3.2, 0.22, damage * 0.3, "hero", "dagger", true, 0, true);
    if (this.has("u-crescent")) for (const a of [-0.35, 0, 0.35]) this.shoot(h.x, h.y, angle + a, 12, 7, 0.55, damage * 0.6, "hero", "wave", true, 0, true);
    if (this.has("u-mill")) { this.shoot(h.x, h.y, angle, 11, 5.5, 0.6, damage * 0.8, "hero", "ring", true, 0, true); const s = this.ghost ? null : this.shots.at(-1)!; if (s) s.back = true; }
    if (this.has("u-winds")) { this.me.turns = 3; this.me.turnWait = 0.22; }
    if (this.has("u-herder")) { for (const f of [...this.foes]) { const d = Math.hypot(f.x - h.x, f.y - h.y) - f.r; if (!f.gone && d < 4.5) this.hitFoe(f, damage * 0.4, { push: -Math.max(0, d - 0.8) * 0.8 }, true, true); } for (const a of this.allies) a.rally = Math.max(a.rally, 3); this.emit({ k: "edge", e: -1, x: h.x, y: h.y, angle, own: true }); }
    if (this.has("u-quarry")) this.field(to.x, to.y, 1.9, 2, damage * 0.35, 0.2, "stones");
    armChain(this, damage, angle, at, to);
    if (this.has("u-palm")) for (let i = 0; i < 12; i++) this.shoot(h.x, h.y, (i / 12) * TAU, 13, 4.5, 0.25, damage * 0.8, "hero", "dagger", true, 0, true);
  }
  /** Raiders around a place are drawn towards it. */
  pullIn(at: Spot, r: number) {
    if (this.ghost) return; for (const f of this.foes) { const d = Math.hypot(f.x - at.x, f.y - at.y); if (f.gone || f.hidden || f.boss || d > r + f.r || d < 0.7) continue; const v = ((d - 0.6) * 7) * (f.trait ? 0.6 : 1); f.pushX = ((at.x - f.x) / d) * v; f.pushY = ((at.y - f.y) / d) * v; }
  }
  /** A named weapon that cuts everyone around the hero once more. */
  private cutAround(r: number, damage: number) { const h = this.hero; for (const f of [...this.foes]) if (!f.gone && Math.hypot(f.x - h.x, f.y - h.y) < r + f.r) this.hitFoe(f, damage, null, true, true); this.emit({ k: "edge", e: -1, x: h.x, y: h.y, angle: h.angle, own: true }); }
  private spin(dt: number) {
    const h = this.hero, k = this.kind.skills.find(s => s.shape === "spin")!;
    h.spin -= dt;
    if ((h.tick -= dt) > 0) return;
    h.tick = 0.25;
    if (this.garb("galescale") && this.time - this.me.garbSparkAt >= 0.75) { this.me.garbSparkAt = this.time; this.stormSparks(this.garb("galescale")); }
    for (const f of this.foes) if (!f.gone && Math.hypot(f.x - h.x, f.y - h.y) < k.range! + f.r) this.hitFoe(f, this.sheet.damage * k.mult * skillPower(this.save, k.id) * (1 + this.sheet.skill / 100), k, true);
  }
  /** Standing friends of this player that are close by. */
  private eachFriend(range: number, run: (p: Player) => void) { const me = this.me, h = this.hero; if (this.players.length > 1) this.each(run, this.standing().filter(p => p !== me && Math.hypot(p.hero.x - h.x, p.hero.y - h.y) < range)); }
  gainVigor() { this.hero.vigor = Math.min(BALANCE.vigorMax, this.hero.vigor + BALANCE.vigorPerHit); }
  /** Health that comes out of a raider: seen on its way, without a number. */
  drain(f: Spot, n: number) { const was = this.hero.health; this.heal(n, false); if (this.hero.health > was) this.emit({ k: "gain", what: "life", x: f.x, y: f.y }); }
  heal(n: number, show = true) { if (this.ghost) return; const h = this.hero, gain = Math.min(this.sheet.health - h.health, n); h.health += gain; if (show && gain >= 1) this.emit({ k: "heal", n: Math.round(gain) }); }
  private drink() {
    if (this.ghost) return;
    const h = this.hero;
    if (!h.potions || h.potionWait > 0 || (h.health >= this.sheet.health && h.poison <= 0)) return;
    h.potions--; h.potionWait = BALANCE.potionCooldown; h.poison = 0; this.heal(this.sheet.health * BALANCE.potionHeal); this.used(0);
    if (this.has("u-pouch")) { for (const f of this.foes) if (!f.gone && Math.hypot(f.x - h.x, f.y - h.y) < 3 + f.r) this.hitFoe(f, this.sheet.damage * 0.8, { push: 1.2, stun: 1.2 }, true); for (const a of this.allies) if (a.down <= 0) a.health = a.max; this.emit({ k: "edge", e: 1, x: h.x, y: h.y, angle: 0 }); }
    if (this.has("spring")) { h.vigor = BALANCE.vigorMax; h.safe = 3; }
  }

  /** Free ones go first, then those from the store at home. */
  private used(n: number) { const { id } = SUPPLIES[n]!, h = this.hero, paid = h.free[n]! <= 0; if (paid) this.profile.stock[id] = Math.max(0, this.profile.stock[id] - 1); else h.free[n]!--; this.emit({ k: "potion", id, paid }); }
  /** Stamina potion, dates or soup. Nothing is wasted: it does not work while the last one still does. */
  private consume(n: number) {
    if (this.ghost || !this.stage) return; const h = this.hero;
    if (!(h.belt[n - 1]! > 0) || h.drinkWait > 0 || (n === 1 ? h.vigor > BALANCE.vigorMax - 10 : n === 2 ? h.strong > 0 : h.sturdy > 0)) return;
    h.belt[n - 1]!--; h.drinkWait = 1.5; if (n === 1) { h.vigor = Math.min(BALANCE.vigorMax, h.vigor + BALANCE.staminaPotion); h.fresh = BALANCE.staminaTime; } else if (n === 2) h.strong = BALANCE.foodTime; else h.sturdy = BALANCE.foodTime; this.used(n);
  }

  /** How strong a gadget is: 1 at level 1. */
  private strengthOf(id: GadgetId) { return gadgetPower(Math.max(1, gadgetLevel(this.profile, id))); }
  /** Uses the gadget in a place: thrown where the player points, or at the nearest raider; the others work around the hero. */
  private useTool(n: number, aim: Spot | null) {
    const h = this.hero, id = this.save.tools[n], s = this.sheet; if (!id || this.ghost || !this.stage || n >= toolPlaces(this.save) || h.toolWaits[n]! > 0 || h.sticky > 0) return;
    const g = GADGET[id], level = gadgetLevel(this.profile, id); if (!level) return;
    const k = gadgetPower(level), f = this.target(g.range || (id === "hive" || id === "whistle" || id === "bush" ? 9 : 6)), far = (r: number) => this.foes.filter(o => !o.gone && Math.hypot(o.x - h.x, o.y - h.y) < r + o.r); let to: Spot = { x: h.x, y: h.y };
    // nothing is wasted: without a raider near, or with everyone healthy, it stays ready
    if (g.range) { if (!aim && !f) return; const p = aim ?? f!, a = Math.atan2(p.y - h.y, p.x - h.x), d = Math.min(g.range, Math.hypot(p.x - h.x, p.y - h.y)); to = { x: h.x + Math.cos(a) * d, y: h.y + Math.sin(a) * d }; }
    else if (["rope", "wind", "oil", "hive", "whistle", "bush"].includes(id) && !f) return;
    else if ((id === "skin" || id === "kettle") && h.health >= s.health * 0.98 && this.allies.every(a => a.down > 0 || a.health >= a.max * 0.9) && this.standing().every(p => p.hero.health >= p.sheet.health * 0.98)) return;
    const boom = { shape: "circle", ...to, angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 } as const, power = s.damage * k * (1 + s.skill / 200);
    if (h.vigor < g.cost) { this.emit({ k: "tired" }); return; }
    h.vigor -= g.cost; h.toolWaits[n] = g.wait; this.emit({ k: "tool", id, x: h.x, y: h.y, to });
    if (id === "pepper") { this.addArea({ ...boom, r: 2, wait: 0.4, damage: power * TOOL.pepper, look: "sand" }); this.field(to.x, to.y, 1.7, 3, power * TOOL.pepperBurn, 0, "fire"); }
    else if (id === "net") this.addArea({ ...boom, r: 2.5, wait: 0.35, damage: power * TOOL.net, look: "net", stun: TOOL.netTime * (0.8 + k * 0.2) });
    else if (id === "rope") for (const o of far(6)) { const d = Math.hypot(o.x - h.x, o.y - h.y); if (!o.boss && d > 1.2) this.go(o, ((h.x - o.x) / d) * (d - 1.1 - o.r), ((h.y - o.y) / d) * (d - 1.1 - o.r), BODY); this.hitFoe(o, power * TOOL.rope, { stun: 0.7 }, true, true); }
    else if (id === "skin") { const n = TOOL.skin * k; this.heal(s.health * n); this.eachFriend(6, p => this.heal(p.sheet.health * n)); for (const a of this.allies) if (a.down <= 0) a.health = Math.min(a.max, a.health + a.max * n); }
    else if (id === "shield") h.safe = Math.max(h.safe, TOOL.shield * k);
    else if (id === "barrel") this.shoot(h.x, h.y, Math.atan2(to.y - h.y, to.x - h.x), 9, 9, 0.75, power * TOOL.barrel, "hero", "barrel", true, 0.9, true);
    else if (id === "wind") { for (const o of far(4.5)) this.hitFoe(o, power * TOOL.fan, { push: 1.6, stun: 0.3 }, true, true); for (const q of this.shots) if (q.by === "foe" && Math.hypot(q.x - h.x, q.y - h.y) < 6) q.done = true; }
    else if (id === "whetstone") h.focus = Math.max(h.focus, TOOL.whetstone * k);
    else if (id === "firework") {
      this.addArea({ ...boom, r: 1.8, wait: 0.55, damage: power * TOOL.rocket, look: "sand" });
      for (let i = 0; i < TOOL.sparks; i++) { const a = (i / TOOL.sparks) * TAU; this.addArea({ ...boom, x: to.x + Math.cos(a) * TOOL.sparkFar, y: to.y + Math.sin(a) * TOOL.sparkFar, r: 1.05, wait: 0.8 + i * 0.09, damage: power * TOOL.spark, look: "sand", stun: 0.6 }); }
    }
    else if (id === "oil") h.oily = TOOL.oilTime;
    else if (id === "plates") h.plated = TOOL.platesTime;
    else if (id === "coffee") h.quick = TOOL.coffeeTime;
    else if (id === "boots") { h.swift = TOOL.bootsTime; this.me.trod.clear(); }
    else if (id === "bush") { h.unseen = TOOL.bush * (0.8 + k * 0.2); this.me.lost = { x: h.x, y: h.y }; }
    else if (id === "hive") this.field(h.x, h.y, TOOL.hiveFar, TOOL.hiveTime, power * TOOL.sting, TOOL.stingSlow, "bees");
    else if (id === "whistle") callFriend(this, friendStars(k), TOOL.friend);
    else if (id === "kettle") { const at = { x: h.x - h.face * 0.8, y: h.y + h.face * 0.8 }; this.stand(at); this.field(at.x, at.y, TOOL.kettleNear, TOOL.kettleTime, 0, 0, "kettle", TOOL.kettle * k); }
    else if (id === "flag") { this.stand(to); this.field(to.x, to.y, 0.8, TOOL.flag * k, 0, 0, "flag"); }
    else if (id === "catapult") { this.stand(to); this.field(to.x, to.y, 0.7, TOOL.catapultTime, power * TOOL.stone, 0, "catapult"); }
    else this.field(to.x, to.y, 2.6, TOOL.sandTime, power * TOOL.sand, 0.5, "sand");
  }
  /** Running boots: whoever stands in the way is knocked over, each only now and then. */
  private trample() {
    if (this.ghost) return; const h = this.hero, trod = this.me.trod;
    for (const f of this.foes) if (!f.gone && !f.hidden && Math.hypot(f.x - h.x, f.y - h.y) < f.r + 0.75 && (trod.get(f.id) ?? -9) < this.time - TOOL.trampleEvery) { trod.set(f.id, this.time); this.hitFoe(f, this.sheet.damage * TOOL.trample * this.strengthOf("boots"), { push: 0.9, stun: 1 }, true, true); }
  }
  /** What stands on the ground is put on the way there, never inside something solid. */
  private stand(to: Spot) { const h = this.hero, at = { x: h.x, y: h.y }; this.go(at, to.x - h.x, to.y - h.y, BODY); to.x = at.x; to.y = at.y; }
  /** Everyone gets a gadget; when all are at their best it is gold. */
  private giveGadget() { const id = pickGadget(this.profile, this.rng); if (!id) { const n = 60 + this.level * 12; this.profile.gold += n; this.me.gold += n; this.emit({ k: "gold", n }); return; } addGadget(this.profile, id); this.emit({ k: "gadget", id }); }
  /** A hit on a keg of pepper lights it: a moment later it bursts, for raiders and heroes alike. */
  private light(t: Thing) {
    if (t.used || this.ghost) return; t.used = true; this.emit({ k: "open", x: t.x, y: t.y, type: "keg" });
    this.addArea({ shape: "circle", x: t.x, y: t.y, r: 2.6, wait: 0.9, damage: this.blow * BALANCE.kegDamage, by: "foe", from: 0, look: "keg", angle: 0, width: 0, t: 0, life: 0, tick: 0, slow: 0, push: 1 });
  }
  private lightIn(a: Pick<Area, "shape" | "x" | "y" | "angle" | "r" | "width">) { for (const t of this.map.things) if (t.type === "keg" && !t.used && inArea(a, t.x, t.y, 0.3)) this.light(t); }

  /* ---------- hitting ---------- */
  hitFoe(f: FoeState, amount: number, k: (Pick<Skill, "stun" | "slow" | "burn" | "push"> & { by?: SlowBy }) | null, skill: boolean, chained = false, ally = false) {
    if (f.gone || f.hidden || this.ghost) return;
    this.wake(f);
    const s = this.sheet, sharp = !ally && !chained && this.me.garbCrit > 0 ? this.me.garbCrit : 0, crit = sharp > 0 || this.rng() * 100 < s.crit || (!ally && this.hero.focus > 0), dist = Math.hypot(f.x - this.hero.x, f.y - this.hero.y), wasHeld = f.stun > 0 || f.guard > 0;
    if (sharp) this.me.garbCrit = 0;
    let n = amount * (1 + sharp / 100) * (0.92 + this.rng() * 0.16) * (crit ? 1 + (s.critPower + (!ally && this.arm.id === "crossbow" ? this.armPower : 0)) / 100 : 1);
    if (ally && this.arm.id === "crook" && this.me.flockTime > 0 && this.me.flock === f.id) n *= 1 + this.armPower / 100;
    if (!ally) {
      if (this.hero.strong > 0) n *= 1 + BALANCE.foodPower;
      // out of the bush: everyone the first swing reaches is hit harder, then the disguise is gone
      if (this.hero.unseen > 0 && !chained) { n *= 1 + TOOL.bushHit * this.strengthOf("bush"); this.hero.unseen = Math.min(this.hero.unseen, 0.06); }
      if (this.hero.oily > 0) { n *= 1 + TOOL.oil * this.strengthOf("oil"); if (!chained) k = { ...k, burn: Math.max(TOOL.oilBurn, k?.burn ?? 0) }; }
      if (this.kind.id === "archer" && dist > 5) n *= 1.25 * (this.garb("cliffsight") ? 1 + (Math.min(5, dist - 5) * this.garb("cliffsight")) / 100 : 1);
      if (this.kind.id === "assassin" && (f.health >= f.max || f.stun > 0 || f.open > 0)) { n *= 1.4; if (this.garb("orchardcowl")) { this.me.garbSpeed = this.garb("orchardcowl"); this.me.garbSpeedTime = 2.5; } }
      if (!chained && wasHeld && this.garb("sandcrusher")) n *= 1 + this.garb("sandcrusher") / 100;
      if (this.hero.rally > 0) n *= 1.35;
      if (this.arm.id === "great" && this.hero.health < this.sheet.health / 2) n *= 1 + this.armPower / 100;
      if (this.arm.id === "axe") n *= 1 + (this.me.harvest * this.armPower) / 100;
    }
    n *= armTimes(this, f, !skill && !chained, ally);
    if ((f.boss || f.captain || f.trait) && this.has("giant")) n *= 1.35;
    if (!ally) { n *= this.me.press; if (this.has("u-caravan")) n *= 1 + 0.15 * this.allies.filter(a => a.down <= 0).length; if (f.health < f.max / 3 && this.has("hunter")) n *= 1.3; }
    const c = s.craft; if (!ally) { if (c.first && f.health >= f.max) n *= 1 + c.first / 100; if (c.last && f.health < f.max * 0.4) n *= 1 + c.last / 100; if (c.aim && (f.boss || f.captain || f.trait)) n *= 1 + c.aim / 100; }
    if (!ally && !chained) { if (c.heat && this.rng() * 100 < c.heat) k = { ...k, burn: Math.max(0.6, k?.burn ?? 0) }; if (c.weight && this.rng() * 100 < c.weight) k = { ...k, stun: Math.max(0.7, k?.stun ?? 0) }; }
    if (!f.boss && this.areas.some(a => a.look === "flag" && Math.hypot(a.x - f.x, a.y - f.y) < TOOL.flagNear)) n *= 1 + TOOL.flagHit;
    if (f.trait === "stone") n *= 0.65;
    n *= tricky(this, f, ally) * covered(this, f);
    if (f.guard > 0 && f.act !== "behind") { f.guard -= n * (!ally && this.kind.id === "breaker" ? 2 : 1); n *= f.def.trick === "shield" ? 0.42 : f.def.trick === "shell" ? 0.35 : 0.5; if (f.guard <= 0) softened(this, f); }
    if (f.act === "behind") f.act = "";
    n = Math.max(1, Math.round(n)); f.health -= n; f.flash = 0.12;
    this.emit({ k: "hit", x: f.x, y: f.y, n, crit, foe: f.id });
    struck(this, f, ally, chained);
    if (!skill && !ally && !chained) {
      const h = this.hero; shakeOff(h); if (this.has("leech")) this.drain(f, Math.min(n * 0.04, s.health * 0.02));
      if (this.has("rising")) { h.rising = Math.min(10, h.rising + 1); h.risingTime = 3; }
      if (this.has("absorb") && ++this.me.rind % 5 === 0) h.shell = Math.max(h.shell, Math.min(s.health * 0.2, h.shell + s.health * 0.05));
      if (this.has("fist") && this.rng() < 0.1) k = { ...k, stun: Math.max(0.8, k?.stun ?? 0) };
      if (dist > 5 && this.garb("palmdraw")) h.vigor = Math.min(BALANCE.vigorMax, h.vigor + this.garb("palmdraw"));
      if (this.garb("signalsash")) for (const a of this.allies) if (a.down <= 0) { a.rally = Math.max(a.rally, 2.5); a.wait = Math.max(0, a.wait - 0.25 * (1 + this.garb("signalsash") / 100)); }
      if (this.garb("gorgemender") && ++this.me.garbHits % 4 === 0) {
        const part = this.garb("gorgemender") / 100, hurtA = this.allies.filter(a => a.down <= 0 && a.health < a.max).sort((a, b) => a.health / a.max - b.health / b.max)[0];
        const hurtF = this.standing().filter(p => p !== this.me && Math.hypot(p.hero.x - h.x, p.hero.y - h.y) < 6 && p.hero.health < p.sheet.health).sort((a, b) => a.hero.health / a.sheet.health - b.hero.health / b.sheet.health)[0];
        if (hurtA && (!hurtF || hurtA.health / hurtA.max <= hurtF.hero.health / hurtF.sheet.health)) { hurtA.health = Math.min(hurtA.max, hurtA.health + hurtA.max * part); this.emit({ k: "gain", what: "allies", x: f.x, y: f.y }); }
        else if (hurtF) this.each(() => this.heal(hurtF.sheet.health * part), [hurtF]);
        else this.heal(s.health * part * 0.5, false);
      }
    }
    if (!ally && !chained) { if (!skill) armHit(this, f, amount); armShare(this, f, amount, !skill); }
    if (!skill && !ally && !k?.slow && this.has("cold")) k = { ...k, slow: 0.25, by: "" };
    if (crit && !ally && !chained) { if (this.has("embers")) k = { ...k, burn: Math.max(0.5, k?.burn ?? 0) }; if (this.has("u-smith")) for (let i = 0; i < 4; i++) this.hero.waits[i] = Math.max(0, this.hero.waits[i]! - 0.5); }
    if (k) {
      const tough = f.boss ? 0.25 : f.trait ? 0.6 : 1, stunMult = !ally && this.garb("ironcrown") ? 1 + this.garb("ironcrown") / 100 : 1;
      // leaders cannot be stunned: with a few players they would hardly ever get to strike
      if (k.stun && !f.boss) {
        f.stun = Math.max(f.stun, k.stun * tough * stunMult); if (f.state === "wind") this.stopFoe(f);
        if (!ally && this.garb("milltimber") && this.time - this.me.garbRindAt >= 0.35) { this.me.garbRindAt = this.time; this.hero.shell = Math.max(this.hero.shell, Math.min(s.health * 0.18, this.hero.shell + s.health * (this.garb("milltimber") / 100))); }
      }
      if (k.slow) { f.slow = k.slow * tough; f.slowTime = 1.5; f.slowBy = k.by ?? (skill ? "sand" : slowOfArm(this.arm.id)); }
      if (k.burn) { f.burn = (amount * k.burn) / 3; f.burnTime = 3; }
      if (k.push) { const a = Math.atan2(f.y - this.hero.y, f.x - this.hero.x); f.pushX = Math.cos(a) * k.push * 9 * tough; f.pushY = Math.sin(a) * k.push * 9 * tough; }
    }
    if (f.trait === "thorny" && !chained && this.rng() < 0.12) for (let i = 0; i < 6; i++) this.shoot(f.x, f.y, (i / 6) * TAU + this.rng(), 5, 4.5, 0.16, f.damage * 0.4, "foe", "thorn");
    if (!ally && !chained && c.splinter && this.rng() * 100 < c.splinter) { const o = this.foes.find(o => o !== f && !o.gone && Math.hypot(o.x - f.x, o.y - f.y) < 3.5); if (o) { this.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#ffd9a0" }); this.hitFoe(o, amount * 0.5, null, skill, true); } }
    if (f.sack && !f.gone && f.health > 0 && this.rng() < 0.3) this.share(() => this.dropGold(f.x, f.y, 1));
    if (crit && !chained && this.has("chain")) this.foes.filter(o => o !== f && !o.gone && Math.hypot(o.x - f.x, o.y - f.y) < 4).slice(0, 2).forEach(o => { this.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#9fe7ff" }); this.hitFoe(o, amount * 0.45, null, skill, true); });
    if (crit && !ally && !chained && dist > 5 && this.garb("stormdraw")) this.foes.filter(o => o !== f && !o.gone && Math.hypot(o.x - f.x, o.y - f.y) < 4.2).slice(0, 2).forEach(o => { this.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#9fe7ff" }); this.hitFoe(o, amount * (this.garb("stormdraw") / 100), { slow: 0.35, by: "" }, skill, true); });
    if (!ally && !chained && wasHeld && this.garb("sandcrusher")) for (const o of this.foes.filter(o => o !== f && !o.gone && Math.hypot(o.x - f.x, o.y - f.y) < 1.8 + o.r)) this.hitFoe(o, amount * 0.35, null, true, true);
    if (f.health <= 0) { this.defeat(f); return; }
    if (!skill && !ally && !chained && this.garb("cliffdancer") && this.hero.rhythm >= 5 && ++this.me.garbHits % 3 === 0) { this.emit({ k: "chain", from: { x: f.x - 0.4, y: f.y + 0.4 }, to: { x: f.x + 0.4, y: f.y - 0.4 }, color: "#ffd35c" }); this.hitFoe(f, amount * (this.garb("cliffdancer") / 100), null, true, true); if (f.gone) return; }
    if (!skill && !ally && !chained && ((this.has("twice") && this.rng() < 1 / 6) || (this.has("u-valley") && this.rng() < 1 / 3))) { this.emit({ k: "chain", from: { x: f.x - 0.5, y: f.y + 0.5 }, to: { x: f.x + 0.5, y: f.y - 0.5 }, color: "#ffffff" }); this.hitFoe(f, amount, null, true, true); }
  }
  wake(f: FoeState) { if (f.state !== "sleep") return; for (const o of this.foes) if (o.pack === f.pack && o.state === "sleep") { o.state = "walk"; o.t = this.rng() * 0.5; if (o.boss) this.emit({ k: "boss", name: o.boss.name }); } }
  /** What it was about to do does not happen. */
  drop(f: FoeState) { for (const a of this.areas) if (a.from === f.id && a.look === "warn") a.done = true; if (f.state === "wind") { f.state = "rest"; f.t = 0.4; if (f.act !== "down") f.act = ""; } }
  private stopFoe(f: FoeState) { f.state = "rest"; f.t = 0.4; f.act = ""; f.n = f.def.trick === "call" ? 1 : 0; for (const a of this.areas) if (a.from === f.id && a.look === "warn") a.done = true; }
  private defeat(f: FoeState, reward = true) {
    if (f.gone || liesDown(this, f)) return;
    f.gone = true; this.defeated++;
    for (const a of this.areas) if (a.from === f.id && a.look === "warn") a.done = true;
    this.emit({ k: "defeat", x: f.x, y: f.y, size: f.size, art: f.boss ? f.boss.id : f.def.art, big: !!f.boss || !!f.trait });
    if (f.trait === "bursting") this.addArea({ shape: "circle", x: f.x, y: f.y, r: 2.3, wait: 0.9, damage: f.damage * 1.3, by: "foe", from: 0, look: "warn", angle: 0, width: 0, t: 0, life: 0, tick: 0, slow: 0, push: 0 });
    if (f.loot) this.as(f.loot.owner, () => this.addDrop({ ...this.scatter(f.x, f.y), kind: "gold", amount: f.loot!.gold, t: 0 }));
    if (f.def.split) for (let i = 0; i < (f.def.trick === "crumble" ? 3 : 2); i++) { const a = this.rng() * TAU, at = { x: f.x, y: f.y }; this.go(at, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.25); this.addFoe({ ...at, foe: f.def.split, pack: f.pack }, true); }
    if (f.captain && this.stage?.goal === "hunt") this.progress(); if (f.pack < 1000 && this.stage?.goal === "road" && f.def.weight) this.progress();
    if (f.boss) this.progress();
    if (!reward) return;
    if (this.stage) this.share(() => { if (f.boss || (f.captain && this.rng() < BALANCE.captainUnit)) this.join(); });
    const h = this.hero, s = this.sheet;
    armDefeat(this, f);
    if (this.garb("echoridge")) { h.waits[0] = Math.max(0, h.waits[0]! - this.garb("echoridge")); h.waits[1] = Math.max(0, h.waits[1]! - this.garb("echoridge")); }
    if (this.garb("nightveil")) { h.waits[0] = 0; if (this.time - this.me.garbSafeAt >= 2.2) { this.me.garbSafeAt = this.time; h.safe = Math.max(h.safe, this.garb("nightveil")); } }
    if (this.arm.id === "axe") { this.me.harvest = Math.min(5, this.me.harvest + 1); this.me.harvestTime = 5; }
    if (this.has("ripe")) this.addArea({ shape: "circle", x: f.x, y: f.y, r: 1.8, wait: 0.18, damage: s.damage * 0.5, look: "sand", angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 });
    if (s.onDefeat) this.heal(s.health * s.onDefeat, false); if (this.has("feast") && ++this.me.eaten % 8 === 0) this.heal(s.health * 0.12);
    h.rush = Math.min(10, h.rush + (this.has("rush") ? 1 : 0)); h.rushTime = 4;
    this.share(() => this.giveXp((BALANCE.xpBase + BALANCE.xpPerLevel * this.level) * (f.boss ? 14 : f.trait ? 4 : f.def.weight ? Math.max(0.8, f.def.hp * 0.7) : 0.3) * this.part(f) * (1 + this.stars * STAR.xp)));
    this.share(() => this.lootFrom(f));
  }
  /** Everyone in the party gets their own experience and loot. */
  private share(run: () => void) { this.each(run, this.players.filter(p => !p.away)); }
  /** Friends of a lower level find things for a level they can use. */
  private get lootLevel() { return this.shared ? Math.min(this.level, this.save.level + PARTY.lootAhead) : this.level; }
  /** A companion comes along: mostly from this region, sometimes from one before it. */
  private join() { const s = this.stage!, act = s.daily ? Math.min(s.act, actOfLevel(s.level)) : s.act, id = pick(UNITS.filter(u => (this.rng() < 0.65 ? u.region === act : u.region <= act)), this.rng)?.id ?? "slinger"; addUnit(this.profile, id); this.emit({ k: "unit", id }); gather(this); }
  private giveXp(xp: number) {
    // maps far below the hero teach little, and maps far above it not more than it can use
    const gap = this.save.level - this.level, base = this.lootLevel < this.level ? (BALANCE.xpBase + BALANCE.xpPerLevel * this.lootLevel) / (BALANCE.xpBase + BALANCE.xpPerLevel * this.level) : 1;
    const n = Math.round(xp * base * (this.stage ? this.land.xp : 1) * (gap > 4 ? Math.max(0.1, 1 - (gap - 4) * 0.18) : 1)); this.emit({ k: "xp", n }); this.gain(n);
  }
  protected gain(n: number) {
    if (!gainXp(this.save, n)) return; for (const i of Object.values(this.save.worn)) keepUp(i, this.save.level);
    this.me.measure(this.shared ? this.level : 0); gather(this); if (!this.hero.dead) this.hero.health = this.sheet.health; this.hero.vigor = BALANCE.vigorMax; this.emit({ k: "level", level: this.save.level });
  }

  /* ---------- loot ---------- */
  dropItem(x: number, y: number, luck: LootLuck = {}) {
    const item = makeItem(this.lootLevel + (this.rng() < 0.25 ? 1 : 0), this.save.id, this.rng, { any: true, ...(this.stage?.daily ? { bare: true } : { map: this.stage?.place ?? this.stage?.level, steps: stepsOf(this.tier, this.stars) }), fortune: this.sheet.fortune + (BALANCE.tierLoot[this.tier]! - 1) * 100 + this.stars * STAR.fortune, ...luck }); if (item.rarity >= 3) item.sealed = true;
    const at = this.scatter(x, y); this.addDrop({ ...at, kind: "item", amount: 1, item, t: 0 }); this.emit({ k: "drop", ...at, rarity: item.rarity });
  }
  private dropGold(x: number, y: number, times: number) { this.addDrop({ ...this.scatter(x, y), kind: "gold", amount: Math.max(1, Math.round((3 + this.level * 1.4) * times * (0.7 + this.rng() * 0.6) * (1 + (this.sheet.fortune + (this.sheet.craft.purse ?? 0)) / 100) * (1 + this.stars * STAR.gold))), t: 0 }); }
  private herbs(x: number, y: number, n: number) { this.addDrop({ ...this.scatter(x, y), kind: "herb", amount: n, t: 0 }); }
  /** Wood, seeds and water have chance of their own, so a fight goes the same way with or without them. */
  private sow: Rng;
  private good(x: number, y: number, id: GoodId, n: number) { const a = this.sow() * TAU, at = { x, y }; this.go(at, Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.2); this.addDrop({ ...at, kind: id, amount: n, t: 0 }); }
  private addDrop(d: Omit<Drop, "id" | "owner" | "done">) { this.drops.push({ ...d, done: false, id: this.nextId++, owner: this.me.id }); }
  private scatter(x: number, y: number): Spot { const a = this.rng() * TAU, at = { x, y }; this.go(at, Math.cos(a) * (0.4 + this.rng() * 0.7), Math.sin(a) * (0.4 + this.rng() * 0.7), 0.2); return at; }
  /** What a raider on the long way is worth, compared with one of a wave. */
  private part(f: FoeState) { return f.pack < 1000 && !f.captain && !f.boss ? BALANCE.longRoad : 1; }
  private lootFrom(f: FoeState) {
    const part = this.part(f), { x, y } = f, more = 1 + this.sheet.fortune / 200; if (!this.stage?.floor && (f.def.weight || f.trait) && this.sow() < OASIS.seeds * part) this.good(x, y, "seeds", 1);
    if (f.boss) { for (let i = 0; i < BALANCE.dropBoss; i++) this.dropItem(x, y, i === 0 ? { least: this.stage && (this.stage.floor ? this.stage.floor <= deepest(this.profile) : this.profile.cleared[this.stage.id]) ? 2 : 3 } : i === 1 ? { least: 2 } : { least: 1 }); for (let i = 0; i < 8; i++) this.dropGold(x, y, 2.5); if (this.rng() < BALANCE.gadgetBoss) this.giveGadget(); return; }
    if (f.sack) { for (let i = 0; i < 3; i++) this.dropItem(x, y, { least: i ? 1 : 2 }); for (let i = 0; i < 7; i++) this.dropGold(x, y, 2.5); this.herbs(x, y, 5); if (this.rng() < BALANCE.gadgetSack) this.giveGadget(); return; }
    if (f.trait) { if (this.rng() < part) this.dropItem(x, y, { least: f.captain ? 1 : 0 }); this.dropGold(x, y, 3); if (f.captain) this.dropGold(x, y, 3); }
    else if (f.def.weight) { if (this.rng() < BALANCE.dropFoe * part * more) this.dropItem(x, y); if (this.rng() < BALANCE.goldFoe * part) this.dropGold(x, y, 1); }
    if (this.rng() < 0.028) this.addDrop({ ...this.scatter(x, y), kind: "potion", amount: this.rng() < 0.5 ? 0 : 1, t: 0 }); if (f.trait || (f.def.weight && this.rng() < BALANCE.herbFoe * part)) this.herbs(x, y, f.trait ? 3 : 1);
  }
  private stepDrops(dt: number) {
    const me = this.me;
    for (const d of this.drops) {
      if (!d.owner) { d.t += dt; if (this.shared) { const by = this.playerOf(d.by!); if (by) this.atGift(d, by); } else if (this.atGift(d, me)) this.takeGift(d.id); continue; }
      const p = this.playerOf(d.owner); if (!p) { d.done = true; continue; }
      d.t += dt; if (p.away || p.hero.dead) continue; this.me = p; const h = p.hero;
      const dx = h.x - d.x, dy = h.y - d.y, far = Math.hypot(dx, dy);
      if (d.t < 0.45) continue;
      if (far < reachOf(d)) { const v = Math.min(far, 12 * dt); d.x += (dx / (far || 1)) * v; d.y += (dy / (far || 1)) * v; }
      if (far > 0.45) continue;
      d.done = true;
      if (d.kind === "gold") { this.profile.gold += d.amount; this.me.gold += d.amount; this.emit({ k: "gold", n: d.amount }); if (this.has("coins")) this.heal(this.sheet.health * 0.02, false); }
      else if (d.kind === "herb") { this.profile.herbs += d.amount; this.emit({ k: "herb", n: d.amount }); }
      else if (isGood(d.kind)) { addGood(this.profile, d.kind, d.amount); this.emit({ k: "good", id: d.kind, n: d.amount }); }
      else if (d.kind === "potion") { const { id } = SUPPLIES[d.amount]!; if (d.amount) h.belt[d.amount - 1]!++; else h.potions++; this.profile.stock[id] = Math.min(STOCK_MAX, this.profile.stock[id] + 1); this.emit({ k: "supply", id }); }
      else { this.me.found++; const known = this.profile.looks.length, where = takeItem(this.profile, d.item!); this.emit({ k: "loot", item: d.item!, where, fresh: this.profile.looks.length > known }); if (d.item!.rarity >= 3) this.emit({ k: "found", rarity: d.item!.rarity }); }
    }
    this.me = me;
  }

  /** Takes something out of the bag and puts it on the ground, where anyone can pick it up. */
  putDown(item: Item): boolean { const { bag } = this.profile, at = bag.indexOf(item); if (at < 0 || this.hero.dead || this.finished) return false; bag.splice(at, 1); if (this.give(item)) return true; bag.splice(at, 0, item); return false; }
  give(item: Item): boolean {
    if (this.finished || this.drops.filter(d => d.by === this.me.id).length >= PARTY.gifts) return false;
    delete item.craft; const at = this.scatter(this.hero.x, this.hero.y); this.drops.push({ ...at, kind: "item", amount: 1, item, t: 0, done: false, owner: 0, by: this.me.id, off: false, id: this.nextId++ }); return true;
  }
  /** This player stands on it. Whoever put it down has to walk away first, so it does not jump back. */
  protected atGift(d: Drop, p: Player): boolean { const far = Math.hypot(p.hero.x - d.x, p.hero.y - d.y); if (d.by === p.id && !d.off) { if (far > 1.6) d.off = true; return false; } return d.t > 0.45 && far < 0.8 && !p.hero.dead && p.profile.bag.length < p.profile.bagSize; }
  /** Picks up what a player put down. */
  takeGift(id: number): boolean {
    const d = this.drops.find(d => d.id === id && !d.owner && !d.done), h = this.hero; if (!d || h.dead || Math.hypot(h.x - d.x, h.y - d.y) > 2.2 || (d.by === this.me.id && !d.off)) return false;
    d.done = true; if (!this.shared) receive(this.profile, d.item!); this.emit({ k: "loot", item: d.item!, where: "bag", fresh: false, gift: true }); if (d.by !== this.me.id) this.emit({ k: "took", by: d.by!, item: d.item! }); return true;
  }
  /** Alone: what still lies there when the hero leaves goes back into the bag. */
  reclaim() { for (const d of this.drops) if (!d.owner && !d.done) { d.done = true; receive(this.profile, d.item!); } }

  /* ---------- the hero gets hurt ---------- */
  hurtHero(amount: number, from: FoeState | null): boolean {
    const h = this.hero;
    if (h.safe > 0 || h.dead) return false;
    const part = armGuard(this, from); if (!part) return false;
    let n = amount * part * huntHurt(from, this.kind.id) * (1 - this.sheet.reduction) * (0.9 + this.rng() * 0.2);
    if (this.kind.id === "breaker") n *= STURDY;
    if (this.bedrock()) n *= 1 - this.garb("quarrybastion") / 100;
    if (this.arm.id === "mace") n *= 1 - this.armPower / 100;
    if (h.sturdy > 0) n *= 1 - BALANCE.foodGuard;
    if (h.plated > 0) { const k = this.strengthOf("plates"); n *= 1 - TOOL.plates * k; if (from) this.hitFoe(from, this.sheet.damage * TOOL.platesBack * k, null, true, true); }
    if (h.ward > 0) { n *= 0.5; const k = this.kind.skills.find(s => s.shape === "ward")!; if (from) this.hitFoe(from, this.sheet.damage * k.mult * skillPower(this.save, k.id), null, true); }
    if (!h.moving && this.has("bulwark")) n *= 0.75;
    if (this.sheet.craft.calm && h.health < this.sheet.health / 2) n *= 1 - this.sheet.craft.calm / 100;
    if (this.sheet.craft.mirror && from) this.hitFoe(from, (this.sheet.damage * this.sheet.craft.mirror) / 100, null, true, true);
    if (h.health < this.sheet.health / 2 && this.has("u-fort")) n *= 0.65;
    if (this.has("deflect") && this.rng() < 1 / 6) { h.safe = 0.3; this.emit({ k: "blocked", x: h.x, y: h.y }); return false; }
    if (this.has("u-gate") && ++this.me.taken % 4 === 0) { h.safe = 0.3; this.emit({ k: "blocked", x: h.x, y: h.y }, { k: "ground", x: h.x, y: h.y, r: 2.2, by: "hero" }); for (const f of [...this.foes]) if (!f.gone && Math.hypot(f.x - h.x, f.y - h.y) < 2.2 + f.r) this.hitFoe(f, this.sheet.damage, { push: 0.8 }, true, true); return false; }
    n = Math.max(1, Math.round(n));
    if (h.shell > 0) { const off = Math.min(h.shell, n); h.shell -= off; n = Math.round(n - off); if (h.shell < 1) h.shell = 0; if (n < 1) { h.safe = 0.12; this.emit({ k: "blocked", x: h.x, y: h.y }); return false; } }
    h.health -= n; h.flash = 0.18; h.safe = 0.12; bigHurt(this, n / this.sheet.health);
    this.emit({ k: "hurt", n });
    if (this.has("thorns")) for (let i = 0; i < 8; i++) this.shoot(h.x, h.y, (i / 8) * TAU, 9, 5, 0.25, this.sheet.damage * 0.7, "hero", "thorn", true);
    if (h.health <= 0 && this.me.breath && this.has("second")) { this.me.breath = false; h.health = Math.round(this.sheet.health * 0.4); h.safe = 2; this.emit({ k: "say", text: "Second breath!" }, { k: "up" }); }
    if (h.health <= 0) { h.health = 0; h.dead = true; h.poison = h.dark = h.sticky = h.held = 0; h.cast = null; h.spin = 0; h.dodge = 0; h.down = PARTY.downTime; h.help = 0; this.order = null; if (this.shared) this.emit({ k: "down" }); else if (!this.facing) this.lose(); }
    return true;
  }

  /* ---------- raiders ---------- */
  /** Whom a raider goes for: the hero, unless a companion stands clearly closer or asks for it. */
  prey(f: FoeState): Spot & { ally?: AllyState } {
    const h = this.hero; if (f.boss) return h;
    const flag = this.areas.find(a => a.look === "flag" && !a.done && Math.hypot(a.x - f.x, a.y - f.y) < TOOL.flagFar && this.sees(f, a)); if (flag) return flag;
    // disguised: they look for the hero where it was last seen
    let best: Spot & { ally?: AllyState } = h.unseen > 0 ? this.me.lost : h, near = Math.hypot(best.x - f.x, best.y - f.y);
    if (f.act === "hold") return h; if (f.def.trick === "hunt" && f.taunt <= 0 && h.unseen <= 0) { const p = huntPrey(this, f); if (p) return p; }
    // what makes sick or ties up is meant for heroes; only a companion that calls it can turn it away
    if (f.taunt <= 0 && meansHero(f)) return best;
    for (const a of this.allies) { if (a.down > 0) continue; const d = Math.hypot(a.x - f.x, a.y - f.y); if (f.taunt > 0 && f.taunter === a.kind.id) return { x: a.x, y: a.y, ally: a }; if (d < 5 && d + (a.kind.role === "Guard" ? 0.2 : 1.1) < near) { near = d; best = { x: a.x, y: a.y, ally: a }; } }
    return best;
  }
  private stepFoe(f: FoeState, dt: number) {
    const h = f.state === "sleep" ? this.hero : this.prey(f), dx = h.x - f.x, dy = h.y - f.y, far = Math.hypot(dx, dy);
    f.flash = Math.max(0, f.flash - dt); f.moving = false;
    if (f.state === "sleep") { if (far < (f.boss ? 6.5 : 7.5) && (far < 3 || this.sees(f, h))) this.wake(f); return; }
    f.taunt = Math.max(0, f.taunt - dt);
    if (f.burnTime > 0) { f.burnTime -= dt; f.health -= f.burn * dt * Math.min(1, throughSkin(this, f)); if (f.health <= 0) { this.defeat(f); return; } }
    if (armFoe(this, f, dt)) { const p = this.playerOf(f.cutBy); if (p) this.me = p; this.defeat(f); return; }
    if ((f.slowTime -= dt) <= 0) f.slow = 0; f.open = Math.max(0, f.open - dt);
    if (Math.abs(f.pushX) + Math.abs(f.pushY) > 0.1) { this.go(f, f.pushX * dt, f.pushY * dt, BODY); const keep = 0.0008 ** dt; f.pushX *= keep; f.pushY *= keep; }
    if (f.stun > 0 && !f.hidden) { f.stun -= dt; return; }
    const pace = (1 - f.slow) * (this.has("u-watch") && Math.hypot(this.hero.x - f.x, this.hero.y - f.y) < 5 ? 0.8 : 1) * (f.angry ? 1.25 : 1) * (f.def.trick === "layers" ? 1.6 - layersOf(f) * 0.15 : 1) * (this.foes.some(o => o.trait === "leader" && o !== f && !o.gone && o.pack === f.pack) ? 1.2 : 1);
    f.t -= dt * pace * (f.trait === "swift" ? 1.25 : 1) * (this.twist("fast") ? 1.2 : 1);
    if (f.sack) { if ((f.sack -= dt) <= 0) { f.sack = 0; f.gone = true; this.emit({ k: "fled" }); return; } this.flee(f, dt, 1 - f.slow); return; }
    if (f.run > 0) { f.run -= dt; f.state = "walk"; this.flee(f, dt, (1 - f.slow) * 1.2); return; }
    if (f.trait === "fiery" && (f.oil -= dt) <= 0) { f.oil = 1.1; this.addArea({ shape: "circle", x: f.x, y: f.y, angle: 0, r: 0.75, width: 0, t: 0, wait: 0.5, damage: f.damage * 0.35, by: "foe", from: f.id, life: 2.6, tick: 0, slow: 0, look: "oil", push: 0 }); }
    if (f.boss && !f.angry && f.health < f.max / 2) { f.angry = true; this.emit({ k: "say", text: `${f.name} is furious!` }); if (f.boss.id === "boss0") harden(this, f); }

    if (f.trait === "caller" && !f.angry && f.health < f.max / 2) { f.angry = true; const kinds = this.stage!.foes; this.emit({ k: "say", text: `${f.name} calls for help!` }); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU, s = { x: f.x, y: f.y }; this.go(s, Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.3); this.addFoe({ ...s, foe: kinds[i % 2]!, pack: f.pack }, true); } }

    if (stepTeam(this, f, dt, h, far)) { if (f.act === "fall") this.defeat(f); return; }
    if (stepLure(this, f, dt, h, far) || stepTrick(this, f, dt, h, far, pace)) return;
    if (f.state === "wind") { if (f.t <= 0) this.strike(f); return; }
    if (f.state === "dash") {
      f.moving = true;
      const ok = dashStep(this, f, dt);
      this.each(({ hero: me }) => { if (!f.hitHero && Math.hypot(me.x - f.x, me.y - f.y) < f.r + 0.4) { f.hitHero = this.hurtHero(f.damage * 1.15, f); if (f.hitHero) onHeroHit(this, f); } });
      this.each(() => { for (const a of this.allies) if (a.down <= 0 && a.flash <= 0 && Math.hypot(a.x - f.x, a.y - f.y) < f.r + 0.4) hurtAlly(this, a, f.damage * 1.15); });
      if (f.t <= 0 || !ok) { f.state = "rest"; f.t = f.boss ? this.bossRest(f) : f.def.rest; afterDash(this, f, ok); }
      return;
    }
    const side = dx - dy; if (Math.abs(side) > 0.15) f.face = side > 0 ? 1 : -1;
    if (f.state === "rest" && f.t <= 0) f.state = "walk";
    if (far > 22) return;
    if (f.boss) { if (f.state === "walk" && f.t <= 0 && far < 7.5) { countMove(this, f); bossMove(this, f, Math.atan2(dy, dx), far); return; } if (far > 1.6 + f.r && f.state === "walk") this.chase(f, dt, pace, far, h); return; }
    const reach = f.def.range + f.r, ranged = f.def.ai === "shoot", sees = far < reach + 0.5 && this.sees(f, h);
    if (f.state === "walk" && far < reach + (ranged || f.def.ai === "charge" ? 0 : 0.25) && sees && (ranged || this.mayStrike())) { this.wind(f, Math.atan2(dy, dx)); return; }
    if (ranged && takeCover(this, f, dt, h, pace)) return;
    if (ranged && far < 3.2) { f.moving = this.go(f, (-dx / far) * f.speed * 0.8 * dt * pace, (-dy / far) * f.speed * 0.8 * dt * pace, BODY); return; }
    if (far > (ranged ? reach * 0.85 : f.r + 0.55) || !sees) this.chase(f, dt, pace, far, h);
  }
  /** Runs away from everyone, along the way that leads farthest; when the time is over it is gone with its sack. */
  private flee(f: FoeState, dt: number, pace: number) {
    const m = this.map, h = this.hero, far = Math.hypot(f.x - h.x, f.y - h.y); if (far > 11) return;
    let best: Spot | null = null, score = -Infinity;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = f.x + Math.cos(a) * 1.5, y = f.y + Math.sin(a) * 1.5; if (!this.clear(f, { x, y }) || !walkable(tileAt(m, x, y))) continue; const steps = this.flow[Math.floor(y) * m.width + Math.floor(x)]!, v = (steps < 0 ? 27 : steps) + Math.hypot(x - h.x, y - h.y) * 0.4 + (angleGap(a, f.angle) < 0.8 ? 0.9 : 0); if (v > score) { score = v; best = { x, y }; f.leapX = a; } }
    if (!best) return; f.angle = f.leapX; const side = Math.cos(f.angle) - Math.sin(f.angle); if (Math.abs(side) > 0.15) f.face = side > 0 ? 1 : -1;
    f.moving = this.go(f, Math.cos(f.angle) * f.speed * pace * dt, Math.sin(f.angle) * f.speed * pace * dt, BODY);
  }
  /** Only a few raiders strike at the same time; the others wait for their turn. */
  mayStrike() { return this.busy() < (BALANCE.strikers + this.stage!.act * 0.5) * (1 + (this.crowd - 1) * 0.5); }
  private busy() { return this.foes.reduce((n, f) => n + Number((f.state === "wind" || f.state === "dash") && f.def.ai !== "shoot" && !f.boss), 0); }
  chase(f: FoeState, dt: number, pace: number, far: number, h: Spot) {
    const m = this.map, straight = { x: h.x - f.x, y: h.y - f.y }; let ax = straight.x, ay = straight.y, turned = false;
    if (far > 1.5 && !(far < 9 && this.clear(f, h))) {
      const cx = Math.floor(f.x), cy = Math.floor(f.y), here = this.flow[cy * m.width + cx]!;
      if (here < 0) return;
      let best = here; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const d = this.flow[(cy + j) * m.width + cx + i]!; if (d >= 0 && d < best) { best = d; ax = cx + i + 0.5 - f.x; ay = cy + j + 0.5 - f.y; } }
    }
    else if (far > 2 && far < 7 && f.def.ai !== "shoot" && !f.boss) { const side = f.def.gait === "flank" ? (f.id % 2 ? 1.3 : -1.3) : ((f.id % 3) - 1) * 0.45; const px = -ay * side, py = ax * side; ax += px; ay += py; turned = true; } // from the sides, not in one line
    let n = Math.hypot(ax, ay) || 1; ax /= n; ay /= n;
    for (const o of this.foes) { if (o === f || o.gone) continue; const ox = f.x - o.x, oy = f.y - o.y, d = Math.hypot(ox, oy), want = f.r + o.r; if (d < want && d > 0.001) { ax += (ox / d) * (1 - d / want) * 2.2; ay += (oy / d) * (1 - d / want) * 2.2; } }
    n = Math.max(1, Math.hypot(ax, ay));
    const v = f.speed * pace * (f.state === "rest" ? 0.4 : 1) * dt;
    const { x, y } = f; f.moving = this.go(f, (ax / n) * v, (ay / n) * v, BODY);
    // something solid beside the way: straight on instead
    if (turned && Math.hypot(f.x - x, f.y - y) < v * 0.3) f.moving = this.go(f, (straight.x / far) * v, (straight.y / far) * v, BODY);
  }
  warn(f: FoeState, a: Partial<Area> & Pick<Area, "shape" | "r">) { this.addArea({ x: f.x, y: f.y, angle: f.angle, width: 0, t: 0, wait: f.t, damage: f.damage, by: "foe", from: f.id, life: 0, tick: 0, slow: 0, look: "warn", push: 0, ...a }); }
  private wind(f: FoeState, angle: number) {
    f.state = "wind"; f.angle = angle; f.t = f.def.wind;
    const { ai, range } = f.def; if (windTrick(this, f, angle)) return;
    if (ai === "melee" || ai === "guard") this.warn(f, { shape: "cone", r: range + f.r, width: 0.75 });
    else if (ai === "slam" || ai === "burst") this.warn(f, { shape: "circle", r: range + f.r * 0.6 });
    else if (ai === "charge") this.warn(f, { shape: "line", r: range + 0.8, width: f.r * 2 + 0.2, damage: 0 });
  }
  private strike(f: FoeState) {
    const { ai, rest, range } = f.def;
    if (f.boss) { bossStrike(this, f); return; }
    if (strikeTeam(this, f) || strikeTrick(this, f)) return;
    const p = this.prey(f);
    if (ai === "shoot") this.shoot(f.x, f.y, this.lead(f, p), 6.2, range + 3, 0.22, f.damage, "foe", f.def.id === "chili" ? "spear" : f.def.trick === "puddle" ? "juice" : "seed").end = f.def.trick === "hot" ? "hot" : f.def.trick === "puddle" ? "juice" : undefined;
    if (ai === "charge") { f.state = "dash"; f.t = (range + 0.8) / 11; f.hitHero = false; return; }
    if (ai === "burst") { this.defeat(f); return; }
    f.state = "rest"; f.t = rest;
  }
  /** From the second region on, throwers aim at where the hero is going. */
  lead(f: FoeState, p: Spot) { const h = this.hero, t = p === h && h.moving && this.stage!.act ? Math.min(1, Math.hypot(p.x - f.x, p.y - f.y) / 6.2) * 0.75 * this.kind.speed : 0; return Math.atan2(p.y + Math.sin(h.angle) * t - f.y, p.x + Math.cos(h.angle) * t - f.x); }
  /** A leader strikes faster below half its health, and faster again below a quarter. */
  bossRest(f: FoeState) { return f.health < f.max / 4 ? 0.3 : f.angry ? 0.5 : 0.9; }

  /* ---------- areas and shots ---------- */
  field(x: number, y: number, r: number, life: number, damage: number, slow: number, look: Area["look"], heal = 0) { this.addArea({ shape: "circle", x, y, angle: 0, r, width: 0, t: 0, wait: look === "rain" || look === "stones" ? 0.25 : 0, damage, by: "hero", from: 0, life, tick: 0, slow, look, heal, push: 0 }); }
  private stepAreas(dt: number) {
    const me = this.me;
    for (const a of this.areas) {
      if (a.done) continue;
      this.me = (a.by === "hero" && this.playerOf(a.owner)) || me;
      a.t += dt;
      if (a.t < a.wait) continue;
      if (!a.life) {
        a.done = true; if (a.damage) this.lightIn(a);
        if (a.by === "hero") { this.emit({ k: "ground", x: a.x, y: a.y, r: a.r, by: "hero" }); for (const f of this.foes) if (!f.gone && inArea(a, f.x, f.y, f.r)) this.hitFoe(f, a.damage, a.stun ? { stun: a.stun } : null, true, false, !!a.stun); continue; }
        const from = this.foes.find(f => f.id === a.from) ?? null;
        if (a.damage && a.shape === "circle") this.emit({ k: "ground", x: a.x, y: a.y, r: a.r, by: "foe" });
        if (a.damage) this.each(() => { for (const o of this.allies) if (o.down <= 0 && inArea(a, o.x, o.y, 0.2)) hurtAlly(this, o, a.damage); });
        if (a.look === "keg") for (const f of [...this.foes]) if (!f.gone && inArea(a, f.x, f.y, f.r)) this.hitFoe(f, f.max * (f.boss ? 0.03 : f.trait || f.sack ? 0.15 : 0.55), { stun: 0.6 }, true, true, true);
        // falling rocks and lightning do not choose sides
        if (a.look === "rock" || a.look === "bolt") for (const f of [...this.foes]) if (!f.gone && !f.boss && inArea(a, f.x, f.y, f.r)) this.hitFoe(f, a.damage * 1.5, { stun: 0.8 }, true, false, true);
        this.each(({ hero: h }) => { if (a.damage && inArea(a, h.x, h.y, 0.22) && this.hurtHero(a.damage, from)) { if (from) onHeroHit(this, from); if (this.bedrock()) return; if (a.push > 1.5) { const d = Math.atan2(h.y - a.y, h.x - a.x); h.shoveX = Math.cos(d) * a.push * 7; h.shoveY = Math.sin(d) * a.push * 7; } else if (a.push) this.go(h, Math.cos(Math.atan2(h.y - a.y, h.x - a.x)) * a.push, Math.sin(Math.atan2(h.y - a.y, h.x - a.x)) * a.push, 0.28); } });
        continue;
      }
      if (a.t > a.wait + a.life) { a.done = true; continue; }
      if ((a.tick -= dt) > 0) continue;
      a.tick = 0.5;
      if (a.look === "banner") { const ward = this.playerOf(a.owner)?.sheet.garbs.get("beaconhelm") ?? 0; this.each(({ hero: h }) => { if (inArea(a, h.x, h.y, 0)) { h.rally = 0.7; this.heal(this.sheet.health * a.heal! * 0.5, false); if (ward) h.shell = Math.max(h.shell, Math.min(this.sheet.health * 0.18, h.shell + this.sheet.health * (ward / 100))); } for (const o of this.allies) if (o.down <= 0 && inArea(a, o.x, o.y, 0)) { o.rally = 0.7; o.health = Math.min(o.max, o.health + o.max * a.heal!); } }); continue; }
      if (a.look === "flag") continue;
      if (a.look === "bees") {
        const o = this.me.hero; if (o.dead) { a.done = true; continue; } a.x = o.x; a.y = o.y;
        for (const f of swarm(this.foes, a)) this.hitFoe(f, a.damage, { slow: a.slow, by: "" }, true, true); continue;
      }
      if (a.look === "kettle") { this.each(({ hero: h }) => { if (inArea(a, h.x, h.y, 0)) { cure(this); this.heal(this.sheet.health * a.heal! * 0.5, false); } for (const o of this.allies) if (o.down <= 0 && inArea(a, o.x, o.y, 0)) o.health = Math.min(o.max, o.health + o.max * a.heal! * 0.5); }); continue; }
      if (a.look === "catapult") { a.tick = TOOL.stoneEvery; const f = this.foes.filter(f => !f.gone && !f.hidden && f.state !== "sleep" && Math.hypot(f.x - a.x, f.y - a.y) < TOOL.catapultFar).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (f) this.addArea({ shape: "circle", x: f.x, y: f.y, angle: 0, r: 1.3, width: 0, t: 0, wait: 0.45, damage: a.damage, by: "hero", from: 0, life: 0, tick: 0, slow: 0, look: "rock", push: 0 }); continue; }
      if (a.by === "foe") { if (a.damage) this.each(({ hero: h }) => { if (inArea(a, h.x, h.y, 0) && this.hurtHero(a.damage, null)) splashed(this, a.look); }); }
      else for (const f of this.foes) if (!f.gone && inArea(a, f.x, f.y, f.r)) this.hitFoe(f, a.damage, a.slow ? { slow: a.slow, by: slowOfArea(a.look) } : null, true, false, a.look === "stones");
    }
    this.me = me;
  }
  shoot(x: number, y: number, angle: number, speed: number, range: number, r: number, damage: number, by: Shot["by"], look: Shot["look"], pierce = false, push = 0, skill = false, splash = 0, ally = false): { end?: Shot["end"]; back?: boolean } {
    if (this.ghost) return {};
    const s: Shot = { id: this.nextId++, owner: this.me?.id ?? 0, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r, left: range / speed, damage, by, pierce, hits: new Set(), look, push, skill, splash, ally, back: false, slow: 0, basic: false, done: false }; this.shots.push(s);
    this.emit({ k: "shot", look }); return s;
  }
  /** A javelin stays in the raider; the third tears them all loose. */
  private stick(f: FoeState) {
    if (++f.stuck < 3) { this.emit({ k: "stuck", foe: f.id, n: f.stuck }); return; }
    f.stuck = 0; this.emit({ k: "stuck", foe: f.id, n: 0 }, { k: "ground", x: f.x, y: f.y, r: 0.9, by: "hero" }); const { x, y } = f, damage = (this.sheet.damage * this.armPower) / 100; this.hitFoe(f, damage, { stun: 0.4 }, true, true);
    if (this.has("u-reeds")) for (const o of [...this.foes]) if (o !== f && !o.gone && !o.hidden && Math.hypot(o.x - x, o.y - y) < 3 + o.r) { this.emit({ k: "chain", from: { x, y }, to: { x: o.x, y: o.y }, color: "#b9d47a" }); this.hitFoe(o, damage * 0.5, null, true, true); if (!o.gone && o.stuck < 2) { o.stuck++; this.emit({ k: "stuck", foe: o.id, n: o.stuck }); } }
  }
  private stepShots(dt: number) {
    const me = this.me;
    for (const s of this.shots) {
      this.me = (s.by === "hero" && this.playerOf(s.owner)) || me; const h = this.hero;
      s.x += s.vx * dt; s.y += s.vy * dt; s.left -= dt;
      if (s.by === "hero" && armFly(this, s)) continue;
      if (s.left <= 0 && s.back && s.by === "foe") { s.back = false; s.left = 1.3; s.vx = -s.vx; s.vy = -s.vy; }
      if (s.left <= 0 && s.back && !homing(s)) { s.back = false; s.left = Math.hypot(h.x - s.x, h.y - s.y) / Math.hypot(s.vx, s.vy) + 0.1; s.vx = -s.vx; s.vy = -s.vy; s.damage *= 0.6; s.hits.clear(); }
      if (s.left <= 0 && s.back) { s.back = false; s.left = 1.2; s.damage *= 1 + this.armPower / 100; s.hits.clear(); }
      if (homing(s) && !s.back) { const a = Math.atan2(h.y - s.y, h.x - s.x), v = Math.hypot(s.vx, s.vy); s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; if (Math.hypot(h.x - s.x, h.y - s.y) < 0.4) { s.done = true; if (s.look === "disc") armCatch(this, s); continue; } }
      if (s.left <= 0) { s.done = true; if (s.tip) this.tipHits(s, null); continue; }
      if (s.by === "hero") { const t = this.map.things.find(t => t.type === "keg" && !t.used && Math.hypot(t.x - s.x, t.y - s.y) < s.r + 0.35); if (t) this.light(t); }
      if (s.by === "foe") { this.each(({ hero: h }) => { if (!s.done && Math.hypot(h.x - s.x, h.y - s.y) < s.r + 0.26 && h.safe <= 0) { s.done = true; if (this.arm.id === "double" && h.cast && h.cast.index < 0 && this.rng() * 100 < this.armPower) this.emit({ k: "blocked", x: h.x, y: h.y }); else this.hurtHero(s.damage, null); } for (const a of this.allies) if (!s.done && a.down <= 0 && Math.hypot(a.x - s.x, a.y - s.y) < s.r + 0.3) { s.done = true; hurtAlly(this, a, s.damage); } }); continue; }
      for (const f of this.foes) {
        if (f.gone || f.hidden || s.hits.has(f.id) || Math.hypot(f.x - s.x, f.y - s.y) > s.r + f.r + (f.def.trick === "cover" && f.guard > 0 ? 0.35 : 0)) continue;
        s.hits.add(f.id); if (f.boss && f.bare && f.boss.id === "boss4" && !isSoft(this, f)) { s.done = true; this.emit({ k: "blocked", x: f.x, y: f.y }); if (!s.ally) this.shoot(f.x, f.y, Math.atan2(this.hero.y - f.y, this.hero.x - f.x), 7, 9, 0.22, f.damage * 0.55, "foe", "thorn"); break; } if (f.def.trick === "cover" && f.guard > 0 && s.look !== "camel" && s.look !== "ring") s.pierce = false; if (s.soft) f.soft = Math.max(f.soft, 4); this.hitFoe(f, s.damage, s.push || s.slow ? { push: s.push, slow: s.slow } : null, s.skill, false, s.ally);
        if (s.tip) this.tipHits(s, f);
        if (s.basic) armPassed(this, s, f);
        if (s.basic && this.arm.id === "sling" && this.allies.some(a => a.down <= 0 && a.health < a.max)) this.emit({ k: "gain", what: "allies", x: f.x, y: f.y });
        if (s.basic && this.arm.id === "sling") for (const a of this.allies) if (a.down <= 0) a.health = Math.min(a.max, a.health + (a.max * this.armPower) / 100);
        if (s.basic && s.look === "javelin" && !f.gone) this.stick(f);
        if (s.basic && this.has("u-strings") && this.rng() < 1 / 3) { const o = this.foes.filter(o => o !== f && !o.gone && !o.hidden && Math.hypot(o.x - f.x, o.y - f.y) < 4.5).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; if (o) { this.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#9fe7ff" }); this.hitFoe(o, s.damage, null, true, true); } }
        if (s.basic && this.has("u-locust")) { const o = this.foes.find(o => o !== f && !o.gone && !s.hits.has(o.id) && Math.hypot(o.x - s.x, o.y - s.y) < 4); if (o) { this.emit({ k: "chain", from: { x: s.x, y: s.y }, to: { x: o.x, y: o.y }, color: "#f7bf5a" }); this.hitFoe(o, s.damage * 0.6, null, true, true); } }
        if (s.splash) { for (const o of this.foes) if (o !== f && !o.gone && Math.hypot(o.x - s.x, o.y - s.y) < s.splash + o.r) this.hitFoe(o, s.damage * 0.7, null, true, false, true); this.emit({ k: "ground", x: s.x, y: s.y, r: s.splash, by: "hero" }); }
        if (!s.skill && s.hits.size === 1 && s.look !== "thorn") this.gainVigor();
        if (!s.pierce) { s.done = true; break; }
      }
    }
    for (const s of [...this.shots]) if (s.done && s.end) shotEnds(this, s);
    this.me = me;
  }

  /* ---------- goals and things ---------- */
  private progress() {
    const g = this.goal;
    if (g.done) return;
    if (++g.have >= g.need) { g.done = true; g.text = "The gate is open"; this.emit({ k: "goal" });
      // whoever reaches the goal here for the first time surely finds the weapon of this map, and any class armor at home here for their class
      if (this.stage?.floor) return; const homes = this.stage && !this.stage.daily ? homesOn(this.stage.level) : [], garbs = this.stage && !this.stage.daily ? garbHomesOn(this.stage.level) : [];
      if (homes.length || garbs.length) this.share(() => {
        if (this.profile.cleared[this.stage!.id]) return;
        for (const w of homes) this.dropItem(this.hero.x, this.hero.y, { base: baseOfType(w.id), least: 1 });
        const own = garbs.find(x => x.hero === this.save.id); if (own) this.dropItem(this.hero.x, this.hero.y, { base: baseOfGarb(own.id), least: 1 });
        const names = [...homes.map(w => w.name), ...(own ? [own.name] : [])]; if (names.length) this.emit({ k: "say", text: `Rare: ${listed(names)}` });
      });
      if (this.stage && !this.stage.daily) this.share(() => {
        const w = huntFor(this.stage!.level, this.save.id); if (w) { const here = hunt(this.profile, w, this.stars, this.rng); this.emit({ k: "hunt", id: w.id, n: this.profile.hunts[w.id]! }); if (here) { this.dropItem(this.hero.x, this.hero.y, { base: baseOfType(w.id), least: HUNT.least }); this.emit({ k: "say", text: `Found at last: ${w.name}!` }); } }
        const a = garbHuntFor(this.stage!.level, this.save.id); if (a) { const here = hunt(this.profile, a, this.stars + this.tier * 2, this.rng); this.emit({ k: "hunt", id: a.id, n: this.profile.hunts[a.id]! }); if (here) { this.dropItem(this.hero.x, this.hero.y, { base: baseOfGarb(a.id), least: HUNT.least }); this.emit({ k: "say", text: `Found at last: ${a.name}!` }); } }
      }); }
  }
  /** The land joins in while there is a fight: sand gusts, falling rocks, lightning, arrows from the walls. Always shown first. */
  private stepHazards(dt: number) {
    if (!this.stage || !this.stage.act || (this.hazardWait -= dt) > 0) return;
    const up = this.standing(); if (up.length > 1) this.me = pick(up, this.rng);
    const h = this.hero, act = this.stage.act; this.hazardWait = 1;
    if (!this.foes.some(f => f.state !== "sleep" && Math.hypot(f.x - h.x, f.y - h.y) < 9)) return;
    this.hazardWait = 7 + this.rng() * 5; const damage = this.blow;
    const put = (a: Partial<Area> & Pick<Area, "shape" | "x" | "y" | "r" | "wait" | "look">) => this.addArea({ angle: 0, width: 0, t: 0, damage, by: "foe", from: 0, life: 0, tick: 0, slow: 0, push: 0, ...a });
    const around = (d: number) => { const a = this.rng() * TAU, s = this.rng() * d; return { x: h.x + Math.cos(a) * s, y: h.y + Math.sin(a) * s }; };
    if (act === 1) { const angle = this.rng() * TAU; put({ shape: "line", x: h.x - Math.cos(angle) * 6, y: h.y - Math.sin(angle) * 6, angle, r: 12, width: 2.4, wait: 1.3, look: "warn", damage: damage * 0.6, push: 2 }); this.emit({ k: "say", text: "A gust of sand!" }); }
    if (act === 2) for (let i = 0; i < 4; i++) put({ shape: "circle", ...around(4), r: 1.25, wait: 1.1 + i * 0.25, look: "rock" });
    if (act === 3) for (let i = 0; i < 3; i++) put({ shape: "circle", ...around(3.5), r: 1.4, wait: 1 + i * 0.4, look: "bolt" });
    if (act === 4) { const angle = this.rng() * TAU, s = around(1.5); for (let i = -2; i <= 2; i++) put({ shape: "circle", x: s.x + Math.cos(angle) * i * 1.7, y: s.y + Math.sin(angle) * i * 1.7, r: 0.95, wait: 1.2 + (i + 2) * 0.12, look: "warn", damage: damage * 0.8 }); }
  }
  /** Plates in the ground go off by the clock, one after the other, while someone is near; hidden raiders jump out once. */
  private stepTraps(dt: number) {
    if (!this.stage) return; const up = this.standing(), near = (s: Spot, r: number) => up.some(({ hero: h }) => Math.hypot(h.x - s.x, h.y - s.y) < r), hit = this.blow * BALANCE.trapDamage, every = BALANCE.trapEvery / (this.twist("traps") ? 2 : 1);
    for (const p of this.map.props) {
      if (p.type !== "spikes" && p.type !== "vent") continue; const at = (p.look / 3) * every, now = Math.floor((this.time + at) / every);
      if (now === Math.floor((this.time - dt + at) / every) || !near(p, 9)) continue;
      const vent = p.type === "vent"; this.addArea({ shape: "circle", x: p.x, y: p.y, r: vent ? 0.95 : 0.8, wait: 0.9, damage: hit * (vent ? 0.45 : 1), look: vent ? "oil" : "warn", life: vent ? 0.9 : 0, angle: 0, width: 0, t: 0, by: "foe", from: 0, tick: 0, slow: 0, push: 0 });
    }
    for (const a of this.map.ambush ?? []) if (!a.used && near(a, a.r)) {
      a.used = true; const who = group(castOf(this.stage), a.n, heftOf(this.stage), this.rng); this.emit({ k: "ambush", x: a.x, y: a.y });
      for (let i = 0; i < who.length; i++) { const w = (i / who.length) * TAU + this.rng() * 0.5, s = { x: a.x, y: a.y }; this.go(s, Math.cos(w) * (3 + this.rng()), Math.sin(w) * (3 + this.rng()), 0.3); this.addFoe({ ...s, foe: who[i]!.id, pack: 2000 }, true).t = 0.7 + this.rng() * 0.6; }
    }
  }
  private stepGoal(dt: number) {
    this.each(({ hero: h }) => { for (const t of this.map.things) if (t.type === "jar" && !t.used && Math.hypot(t.x - h.x, t.y - h.y) < 0.75) { t.used = true; this.emit({ k: "open", x: t.x, y: t.y, type: "jar" }); this.share(() => { if (this.rng() < 0.75) this.dropGold(t.x, t.y, 1.2); else if (this.rng() < 0.5) this.dropItem(t.x, t.y); if (this.rng() < BALANCE.herbJar) this.herbs(t.x, t.y, 1 + Math.floor(this.rng() * 3)); if (this.sow() < OASIS.jar) this.good(t.x, t.y, "water", 1); }); } });
    this.each(({ hero: h }) => { for (const t of this.map.things) if (t.type === "pile" && !t.used && Math.hypot(t.x - h.x, t.y - h.y) < 0.9) { t.used = true; this.emit({ k: "open", x: t.x, y: t.y, type: "pile" }); this.share(() => { const n = OASIS.pile[actOfStage(this.stage)]!; for (let i = 0; i < n; i++) this.good(t.x, t.y, "wood", 1); }); } });
    // road signs along the road show a word to everyone
    this.each(({ hero: h }) => { for (const t of this.map.things) if (t.type === "sign" && !t.used && Math.hypot(t.x - h.x, t.y - h.y) < 1.6) { t.used = true; this.signs++; this.emit({ k: "open", x: t.x, y: t.y, type: "sign" }); this.share(() => this.emit({ k: "sign", n: this.signs - 1 })); } });
    this.each(({ hero: h }) => { for (const t of this.map.things) if (t.type === "key" && !t.used && Math.hypot(t.x - h.x, t.y - h.y) < 1) { t.used = true; this.emit({ k: "open", x: t.x, y: t.y, type: "key" }); this.share(() => this.emit({ k: "say", text: LOCKS[t.lock!].found })); } });
    if (this.stage?.goal !== "waves" || this.goal.done) return;
    const { arena } = this.map;
    if (!this.wave && !this.standing().some(({ hero: h }) => Math.hypot(h.x - arena.x, h.y - arena.y) <= 4.5)) return;
    // raiders that still sleep in other rooms do not hold up the next wave
    if (this.wave && this.foes.some(f => f.state !== "sleep" || (f.pack >= 1000 && f.pack < 2000))) return;
    if ((this.waveWait -= dt) > 0) return;
    if (this.wave) this.progress();
    if (this.goal.done) { this.share(() => { for (let i = 0; i < 3; i++) this.dropItem(arena.x, arena.y, { least: i ? 0 : 1 }); }); return; }
    this.wave++; this.waveWait = 1.6; this.emit({ k: "wave", n: this.wave });
    const who = group(castOf(this.stage).slice(0, 2 + this.wave), Math.round((5 + this.wave * 2 + this.stage.act) * (this.twist("crowd") ? 1.34 : 1)), heftOf(this.stage, this.wave), this.rng); if (!this.stage.floor) { const gone = new Set<number>(); for (const m of makeRoom(who, who.map((_, i) => i).slice(1), guestLevel(this.stage, this.level), comes(this.shared, guestLevel(this.stage!, this.level)), this.rng)) if (m.foe) who[m.at] = FOES[m.foe]!; else gone.add(m.at); const left = who.filter((_, i) => !gone.has(i)); who.splice(0, who.length, ...left); }
    const n = who.length, chief = Math.max(0, who.findIndex(f => f.weight > 2));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + this.rng(), s = { x: arena.x, y: arena.y }; this.go(s, Math.cos(a) * (3 + this.rng() * 2.4), Math.sin(a) * (3 + this.rng() * 2.4), 0.3);
      this.addFoe({ ...s, foe: who[i]!.id, pack: 1000 + this.wave, ...((this.wave >= 3 && i === chief) || (this.twist("named") && this.rng() < 0.14) ? { trait: pick(Object.keys(TRAITS) as Trait[], this.rng) } : {}) }, true).t = 0.6 + this.rng();
    }
  }
  /** A key belongs to everyone on the map, and stays until its door is open. */
  hasKey(lock: Lock) { const at = (type: Thing["type"]) => this.map.things.find(t => t.type === type && t.lock === lock); return !!at("key")?.used && !at("door")?.used; }
  /** The thing the hero can use now. */
  nearby(): Thing | null {
    let best: Thing | null = null, d = 1.5;
    for (const t of this.map.things) if (!t.used && t.type !== "jar" && t.type !== "pile" && t.type !== "sign" && t.type !== "key" && !(t.type === "ware" && t.ware === this.held)) { const w = this.map.width, far = Math.min(Math.hypot(t.x - this.hero.x, t.y - this.hero.y), ...(t.shuts ?? []).map(i => Math.hypot((i % w) + 0.5 - this.hero.x, Math.floor(i / w) + 0.5 - this.hero.y))); if (far < d) { d = far; best = t; } }
    return best;
  }
  /** A raider that is awake is close to this hero. */
  private pressed() { const h = this.hero; return this.foes.some(f => f.state !== "sleep" && Math.hypot(f.x - h.x, f.y - h.y) < 7 && this.sees(h, f)); }
  use() {
    const t = this.nearby(), h = this.hero;
    if (!t || h.dead || this.me.word || this.asking) return;
    const guards = this.pressed();
    switch (t.type) {
      case "chest": if (this.players.filter(p => !p.away).length < 2) { this.openChest(t, 2, 1); break; } if (guards) { this.emit({ k: "say", text: "Defeat the raiders nearby first" }); break; } this.shareChest(t); break;
      case "keg": this.light(t); break;
      case "keeper": case "gatekeep": if (guards) { this.emit({ k: "say", text: "Defeat the raiders nearby first" }); break; } this.askGate(this.map.things.find(t => t.type === "gatekeep")!); break;
      case "teller": this.tellClue(); break;
      case "merchant": if (guards) { this.emit({ k: "say", text: "Defeat the raiders nearby first" }); break; } this.emit({ k: "place", type: t.type }); break;
      case "pick": this.openPick(t); break;
      case "guide": this.hears("guide"); break;
      case "fork": this.takeFork(t); break;
      case "lost": if (this.held) this.handOver(t); else this.hears("lost"); break;
      case "ware": if (!this.asked.lost) { this.emit({ k: "say", text: "Who may have lost this?" }); break; } this.held = t.ware!; this.emit({ k: "held", ware: t.ware! }); break;
      case "door": if (!this.hasKey(t.lock!)) { this.emit({ k: "say", text: LOCKS[t.lock!].shut }); break; } t.used = true; unlock(this.map, t); this.freshWays(); this.emit({ k: "open", x: t.x, y: t.y, type: "door" }); break;
      case "well": t.used = true; this.emit({ k: "open", x: t.x, y: t.y, type: "well" }); this.each(({ hero: h }) => { h.health = this.sheet.health; h.vigor = BALANCE.vigorMax; const more = Math.max(0, SUPPLY.health.free + 1 - h.potions); h.potions += more; h.free[0]! += more; if (!h.belt[0]) { h.belt[0] = 1; h.free[1]!++; } this.emit({ k: "say", text: "Fresh water: health, stamina and flasks refilled" }); }); this.share(() => this.good(t.x, t.y, "water", OASIS.well[actOfStage(this.stage)]!)); break;
      case "cage": if (guards) { this.emit({ k: "say", text: "Defeat the raiders nearby first" }); break; } t.used = true; this.emit({ k: "open", x: t.x, y: t.y, type: "cage" }); this.share(() => { this.join(); this.giveXp((BALANCE.xpBase + BALANCE.xpPerLevel * this.level) * 6); this.dropItem(t.x, t.y, { least: 1 }); }); this.progress(); break;
      case "wordchest": {
        if (guards) { this.emit({ k: "say", text: "Defeat the raiders nearby first" }); break; }
        if (this.shared) this.shareChest(t); else { this.question(t); this.paused = true; } break;
      }
      case "exit": if (!this.goal.done) { this.emit({ k: "say", text: this.goal.text }); break; } if (this.foes.some(f => f.captain && Math.hypot(f.x - t.x, f.y - t.y) < 9)) { this.emit({ k: "say", text: "The captain guards this gate" }); break; } if (!this.shared || this.standing().length < 2) { this.finish(); break; } if (!this.leaving) { this.leaving = PARTY.gateTime; this.emit({ k: "gate", left: this.leaving }); } break;
      default: this.emit({ k: "place", type: t.type });
    }
  }
  private openChest(t: Thing, items: number, least: 0 | 1 | 2) { t.used = true; this.emit({ k: "open", x: t.x, y: t.y, type: t.type }); this.share(() => { for (let i = 0; i < items; i++) this.dropItem(t.x, t.y, { least: i ? 0 : least }); for (let i = 0; i < 3; i++) this.dropGold(t.x, t.y, 2); }); }
  /** A word for this player: one that is due, or that needs it most; at the very start one of the first words. */
  private question(t: Thing | null) {
    const back = t ? null : this.asking, last = this.me.word?.word, seen = this.profile.words, all = CHEST.filter(w => seen[w.ar] !== undefined && w !== last), fresh = back ? all.filter(w => !back.asked.has(`${this.me.id} ${w.ar}`)) : all, met = fresh.length >= 3 ? fresh : all, word = pickWord(this.profile, met.length >= 3 ? met : TAUGHT.slice(0, 6).filter(w => w !== last), this.words);
    const others = chestOptions(this.profile, word, this.words);
    back?.asked.add(`${this.me.id} ${word.ar}`); this.me.word = { word, thing: t, left: PARTY.wordTime }; this.emit({ k: "word", word, options: shuffle([word, ...others], this.words), ...(back && { left: this.stillNeeded() }) });
  }
  /** With friends a chest opens at once, and everyone gets a word for their own share. Nobody waits: who has answered walks on, and who fights is asked when no raider is close any more. */
  private shareChest(t: Thing) { t.used = true; this.emit({ k: "open", x: t.x, y: t.y, type: t.type }); for (const p of this.players) p.owed.push({ thing: t, slip: false }); }
  /** The word of this player with friends: its time runs, the game goes on meanwhile, and nothing can hurt them. */
  private stepWord(dt: number) {
    const p = this.me, w = p.word;
    if (!w) { if (p.owed.length && !this.pressed()) this.question(p.owed[0]!.thing); return; }
    if ((w.left -= dt) <= 0) this.letGo();
  }
  /** This player does not answer any more: a small share of the chest, and off they go. */
  private letGo() { const w = this.me.word; if (!w) return; this.me.word = null; if (!w.lesson) this.takeShare(1, 0); this.emit({ k: "free" }); }
  /** The share of the chest that was asked about falls beside it, or at the feet of whoever has walked on. */
  private takeShare(items: number, least: 0 | 1 | 2) {
    const o = this.me.owed.shift(); if (!o) return; const h = this.hero, at = Math.hypot(o.thing.x - h.x, o.thing.y - h.y) < 4 ? o.thing : h;
    for (let i = 0; i < items; i++) this.dropItem(at.x, at.y, { least: i ? 0 : least }); for (let i = 0; i < 3; i++) this.dropGold(at.x, at.y, 2);
  }
  /** Everyone fell in front of a leader: right answers of all count together until there are enough for everyone. Then all stand up again, and the leader keeps its wounds. */
  private askBack() {
    this.asking = { gave: new Map(), asked: new Set(), silent: new Set() }; this.areas = this.areas.filter(a => a.by !== "foe"); this.shots = this.shots.filter(s => s.by !== "foe");
    this.each(() => this.question(null), this.players.filter(p => !p.away)); this.tellAnswers();
  }
  /** Right answers so far and all that are needed: ten for each player, but no more than were given for one who is away or silent. */
  private pot(): { have: number; all: number } { const a = this.asking!; let have = 0, all = 0; for (const n of a.gave.values()) have += n; for (const p of this.players) all += p.away || !p.hero.dead || a.silent.has(p.id) ? a.gave.get(p.id) ?? 0 : COMEBACK.words; for (const [id, n] of a.gave) if (!this.playerOf(id)) all += n; return { have, all }; }
  private stillNeeded() { const { have, all } = this.pot(); return Math.max(0, all - have); }
  /** The gatekeeper explains a rule and asks about it. With friends everyone close by is asked, right answers count together, and whoever comes later can join in. */
  private askGate(t: Thing) {
    if (!this.shared) { this.teach(t); this.paused = true; return; }
    const { x, y } = this.hero, asker = this.me; this.each(p => { if (!p.word && !p.owed.length && (p === asker || (Math.hypot(p.hero.x - x, p.hero.y - y) < PARTY.lessonNear && !this.pressed()))) this.teach(t); });
  }
  private teach(t: Thing) { this.me.word = { word: LESSON, thing: t, left: PARTY.lessonTime, lesson: GATE_ANSWERS }; this.emit({ k: "lesson" }, { k: "count", n: this.gateRight }); }
  /** So many answers are still missing in the lesson of this player; -1: not now. With friends -1 also leaves a chest. */
  learn(left: number) {
    const w = this.me.word; if (!w) return; if (this.shared && left < 0) { if (!this.asking) this.letGo(); return; } if (w.lesson === undefined) return; w.left = PARTY.lessonTime;
    if (!this.shared) { if (left > 0) return; this.me.word = null; this.paused = false; if (!left) this.pass(); return; }
    // the gate opens with enough right answers of all together; whoever is still learning may finish
    if (left < w.lesson) { this.gateRight += w.lesson - left; w.lesson = left; this.emit({ k: "count", n: this.gateRight }); if (this.gateRight >= GATE_ANSWERS && !w.thing!.used) this.pass(); }
    if (!left) this.me.word = null;
  }
  private pass() { const t = this.map.things.find(t => t.type === "gatekeep")!; openGate(this.map); this.freshWays(); this.emit({ k: "open", x: t.x, y: t.y, type: "gatekeep" }); this.emit({ k: "passed" }); }
  /** A way was opened: everyone who walks looks for it anew. */
  private freshWays() { for (const p of this.players) { p.flowWait = 0; if (p.order) p.order.wait = 0; } }
  /** What the treasure keeper says is for everyone; each player hears it as hard as fits their own Arabic. */
  private tellClue() { const first = !this.told; this.told = true; const here = this.players.filter(p => !p.away), n = here.length; this.each(p => this.emit({ k: "tell", first, ...(n > 1 && { part: [here.indexOf(p), n] as [number, number] }) }), first ? here : [this.me]); }
  /** The road guide or the lost traveler speaks: the first time to everyone, later to whoever asks again. */
  private hears(who: "guide" | "lost") { const first = !this.asked[who]; this.asked[who] = true; this.each(() => this.emit({ k: who === "guide" ? "way" : "want", first }), first ? this.players.filter(p => !p.away) : [this.me]); }
  /** One of the two doors at the fork. The wrong one costs nothing but the way back and a fight. */
  private takeFork(t: Thing) {
    if (!this.asked.guide) { this.emit({ k: "say", text: "Ask the road guide first" }); return; }
    const again = this.map.things.some(o => o.type === "fork" && o.right && o.used); openFork(this.map, t); this.freshWays(); this.emit({ k: "open", x: t.x, y: t.y, type: "fork" });
    this.share(() => { this.emit({ k: "turned", right: !!t.right, side: t.side!, again }); if (t.right) { this.dropItem(this.hero.x, this.hero.y, { least: 1 }); for (let i = 0; i < 3; i++) this.dropGold(this.hero.x, this.hero.y, 2); } });
  }
  /** The lost traveler gets what someone carries. With the wrong thing he says what it is, and asks again. */
  private handOver(t: Thing) {
    const ware = this.held!, right = ware === t.ware, by = this.me.id;
    if (right) { gotIt(this.map); this.held = null; joinTraveler(this); this.emit({ k: "open", x: t.x, y: t.y, type: "lost" }); }
    this.share(() => { this.emit({ k: "helped", right, ware, by }); if (right) this.dropItem(t.x, t.y, { least: 1 }); });
  }
  /** Calls a word to the friends. */
  shout(n: number) { if (!this.shared || !callText(n) || this.time - this.me.shouted < 0.7) return; this.me.shouted = this.time; this.emit({ k: "shout", n }); }
  /** One of three chests. The first one that is opened counts. With friends more than half of those who stand have to be there, so that nobody decides alone. */
  private openPick(t: Thing) {
    if (!this.told) { this.emit({ k: "say", text: "Ask the treasure keeper first" }); return; }
    const up = this.standing(), here = up.filter(p => Math.hypot(p.hero.x - t.x, p.hero.y - t.y) < 3).length; if (here * 2 <= up.length) { this.emit({ k: "say", text: "Agree with your friends: more of you have to stand at this chest" }); return; }
    const right = t.pick!.right; for (const o of picksOf(this.map)) o.used = true; const teller = this.map.things.find(t => t.type === "teller"); if (teller) teller.used = true; this.emit({ k: "open", x: t.x, y: t.y, type: "pick" });
    this.share(() => { this.emit({ k: "picked", right }); for (let i = 0; i < (right ? 3 : 1); i++) this.dropItem(t.x, t.y, { least: right && !i ? 2 : 0 }); for (let i = 0; i < (right ? 4 : 1); i++) this.dropGold(t.x, t.y, 2); });
  }
  private standUp() {
    const { silent } = this.asking!, up = this.players.filter(p => !p.away && !silent.has(p.id)); for (const p of this.players) p.word = null; this.asking = null; this.emit({ k: "answers", left: [], have: 0, all: 0 }); if (!up.length) { this.lose(); return; }
    this.each(() => {
      const h = this.hero; h.dead = false; h.help = h.down = 0; h.health = this.sheet.health; h.vigor = BALANCE.vigorMax; if (h.potions < COMEBACK.potions) h.potions = h.free[0] = COMEBACK.potions; h.safe = COMEBACK.safe; h.cast = null; h.waits = h.waits.map(() => 0);
      for (const a of this.allies) { a.down = 0; a.health = a.max; } this.emit({ k: "up" });
    }, up);
    for (const f of this.foes) if (f.state !== "sleep") { f.state = "rest"; f.t = COMEBACK.safe * 0.6; f.act = ""; f.hidden = false; }
  }
  private tellAnswers() { this.emit({ k: "answers", left: this.players.filter(p => p.word && !p.away).map(p => p.id), ...this.pot() }); }
  private stepAsking(dt: number) {
    const a = this.asking!; let changed = false; if (!this.players.some(p => !p.away)) return;
    // whoever lost the connection or does not answer at all holds nobody up
    for (const p of this.players) if (p.word && this.shared && (p.word.left -= dt) <= 0) { p.word = null; a.silent.add(p.id); changed = true; }
    if (changed) this.tellAnswers(); if (!this.stillNeeded() || !this.players.some(p => p.word)) this.standUp();
  }
  /** The answer at a chest. Alone, right opens the best chest of the map and wrong still a small one. With friends a mistake brings another word. */
  answer(ar: string): boolean {
    const w = this.me.word; if (!w || w.lesson) return false;
    const right = ar === w.word.ar, a = this.asking;
    if (a) { if (right) { a.gave.set(this.me.id, (a.gave.get(this.me.id) ?? 0) + 1); noteAnswer(this.profile, w.word, true); } if (this.stillNeeded()) this.question(null); else this.me.word = null; this.tellAnswers(); return right; }
    // with friends a mistake brings another word in the time that is left, and makes the own share a little smaller
    if (this.shared) { const o = this.me.owed[0]!; if (right) { noteAnswer(this.profile, w.word, true); this.me.word = null; const best = o.thing.type === "wordchest" && !o.slip; this.takeShare(best ? 3 : 2, best ? 2 : 1); } else { o.slip = true; this.question(w.thing); this.me.word!.left = w.left; } return right; }
    this.me.word = null; this.paused = false; if (!w.thing) return right;
    if (right) { noteAnswer(this.profile, w.word, true); this.openChest(w.thing, 3, 2); } else this.openChest(w.thing, 1, 0);
    return right;
  }
  private finish() {
    // whoever has not answered yet gets a small share
    this.share(() => { this.me.word = null; while (this.me.owed.length) this.takeShare(1, 0); }); this.finished = true; const { id, index, daily, floor } = this.stage!;
    this.share(() => {
      if (floor) { if (noteFloor(this.profile, floor, this.shared) && floor % DEEP.part === 0) this.giveGadget(); tire(this.profile, true, DEEP.wear); this.collect(); return; }
      // with friends a map counts for everyone who could have gone there alone
      if (this.profile.fell?.stage === id) delete this.profile.fell; tire(this.profile, true);
      if (!daily && (!this.shared || isOpen(this.profile, index, this.tier))) this.profile.cleared[id] = Math.max(this.profile.cleared[id] ?? 0, this.tier + 1);
      // the first map brings the first gadget; harder challenges bring one the first time
      if (!Object.keys(this.profile.gadgets).length) this.giveGadget();
      if (daily) this.dayDone(daily); const stars = this.stars, best = this.profile.stars[id] ?? 0; if (!daily && stars > best) { for (const n of STAR_STEPS) if (n > best && n <= stars) this.giveGadget(); this.profile.stars[id] = stars; this.emit({ k: "stars", n: stars }); }
      this.collect();
    });
    this.emit({ k: "finish" });
  }
  /** What still lies on the ground comes along. */
  private collect() {
    for (const d of this.drops) if (d.owner !== this.me.id) continue; else if (d.item) { this.me.found++; const where = takeItem(this.profile, d.item); if (this.shared) this.emit({ k: "loot", item: d.item, where, fresh: false }); } else if (d.kind === "gold") { this.profile.gold += d.amount; this.me.gold += d.amount; if (this.shared) this.emit({ k: "gold", n: d.amount }); }
  }
  /** The dungeon of the day: the time counts, and the first time on a day brings an epic find and gold. */
  private dayDone(day: number) {
    const { first } = beatDaily(this.profile, day, Math.round(this.time * 1000)); if (!first) return;
    const item = makeItem(this.save.level, this.save.id, this.rng, { bare: true, exact: 3 }), gold = DAILY.gold * this.save.level; item.sealed = true; this.me.found++; this.profile.gold += gold; this.me.gold += gold; this.emit({ k: "gold", n: gold }, { k: "loot", item, where: takeItem(this.profile, item), fresh: false });
  }
}
/** A leader uses the same body as a raider, with its own moves. */
const BOSS_BODY = (b: Boss): Foe => ({ id: b.id, art: b.id, name: b.name, ar: b.ar, ai: "melee", hp: 1, dmg: 1, speed: b.speed, r: 0.75, size: b.size, range: 2, wind: 1, rest: 1, weight: 0 });
