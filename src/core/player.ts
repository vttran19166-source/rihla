import { BALANCE, growth } from "../content/balance";
import { heroById, type HeroClass, type Skill } from "../content/heroes";
import { EDGES, passiveValue, type Edge, type WeaponType } from "../content/weapons";
import type { AllyState } from "./allies";
import type { HeroState, Input, Word } from "./game";
import { styleOf } from "./items";
import { armOf, sheetOf, type HeroSave, type Sheet } from "./hero";
import type { Spot, Thing } from "./map";
import { teamBonus } from "./merge";
import type { Order } from "./orders";
import { heroOf, packed, type Profile } from "./profile";
import type { BoonId } from "../content/deep";
import { strengthen } from "./deep";
import { ARROWS } from "../content/arrows";
import { usesArrows } from "./arrows";
import { SUPPLIES, SUPPLY, type SupplyId } from "../content/supplies";

export const newHeroState = ({ x, y }: Spot, health: number): HeroState => ({ x, y, face: 1, angle: 0, health, vigor: BALANCE.vigorMax, potions: 0, potionWait: 0, toolWaits: [0], belt: [0, 0, 0], free: [0, 0, 0, 0], quiver: ARROWS.map(() => 0), drinkWait: 0, fresh: 0, strong: 0, sturdy: 0, oily: 0, plated: 0, quick: 0, swift: 0, unseen: 0, moving: false, dodge: 0, dodgeX: 0, dodgeY: 0, dodges: BALANCE.dodgeCharges, dodgeWait: 0, cast: null, waits: [0, 0, 0, 0], safe: 1, ward: 0, spin: 0, tick: 0, momentum: 0, rising: 0, risingTime: 0, shell: 0, focus: 0, rhythm: 0, rhythmTime: 0, rally: 0, shoveX: 0, shoveY: 0, close: true, rush: 0, rushTime: 0, combo: 0, flash: 0, dead: false, poison: 0, dark: 0, sticky: 0, held: 0, holder: 0, pull: 0, down: 0, help: 0 });
/** What heroes and raiders both gain per level. */
const strength = (level: number) => growth(level) * (1 + (level - 1) * BALANCE.foeHealthMore);

/** One person on the map: a hero with everything that belongs to it. A map has 1 to PARTY.max of them. */
export class Player {
  name = ""; save!: HeroSave; kind!: HeroClass; hero!: HeroState; sheet!: Sheet;
  /** The weapon in the hands, its attacks, and how strong its passive is. */
  arm!: WeaponType; basic!: Skill; near: Skill | null = null; armPower = 0;
  /** All attacks of the chain, and those for close by; how far the chain is, and when it starts again. */
  steps: Skill[] = []; nearSteps: Skill[] = []; step = 0; stepTime = 0; /** What the metal of the weapon adds. */ edge: Edge = EDGES[0]!;
  /** For the abilities of items: more damage from how many raiders are near, seconds until a stone falls, defeats, hits taken. */
  press = 1; stoneWait = 4; eaten = 0; taken = 0; breath = true; trailWait = 0;
  /** Seconds the companions still stay close after a call, and seconds until the next call. */
  call = 0; callWait = 0;
  /** When this player last called a word to the friends. */ shouted = -9;
  allies: AllyState[] = []; order: Order | null = null; gold = 0; found = 0; word: { word: Word; thing: Thing | null; left: number; /** It is a lesson of the gatekeeper: so many of its answers are missing. The page asks the questions. */ lesson?: number } | null = null; /** With friends: chests that still ask this player for a word, and whether there was a mistake. */ owed: { thing: Thing; slip: boolean }[] = [];
  /** Steps to this hero, for everyone who walks to it. */
  flow: Int16Array; flowWait = 0;
  /** Lost the connection: the hero is not on the map until the player is back. */
  away = false;
  /** The endless dungeon: lasting things from the stairs, and what was chosen on these ones. */ boons: BoonId[] = []; pick: BoonId | null = null;
  /** Chain ball: attacks without a pause. Double blade: turns that still come, and seconds until the next. Crook: the raider the companions go for, and how long. */
  swing = 0; turns = 0; turnWait = 0; flock = 0; flockTime = 0;
  /** Hits since the last bit of rind. */ rind = 0; /** Seconds until the next special arrow. */ tipWait = 0;
  /** For the weapons in arms.ts. When the last attack was, how many hits landed, and attacks that are still stronger after a skill. */ lastSwing = -9; landed = 0; ready = 0;
  /** Thrusting sword: the raider that is hit again and again. Great bow: arrows from the same place. Stone fists: the last attack that made the skills ready sooner. Standard: how much harder this player hits, and how long. */
  spot = 0; spotHits = 0; stance = 0; stanceAt: Spot = { x: 0, y: 0 }; warmed = 0; cheer = 0; cheerTime = 0;
  /** The big moment (moments.ts): how full it is, and seconds until that is lost; the raider the thrusting sword is at; the last attack that filled it; when the last one was; the next shot carries it; seconds of the twin swords and the axe. plain: without it, for measuring. */
  load = 0; loadLeft = 0; needled = 0; filled = -1; lastBig = -9; loaded = false; frenzy = 0; whirl = 0; whirlWait = 0; plain = false;
  /** Running boots: when each raider was run over. Bush: where the hero was last seen. */ trod = new Map<number, number>(); lost: Spot = { x: 0, y: 0 };
  /** Sword and cape: attacks that are still stronger after a dodge, whether this dodge has counted, and whom it cut. */ aside = 0; asideBlow = -1; rolling = false; brushed = new Set<number>();
  /** Class armor counters and short buffs. */ garbCut = 0; garbCrit = 0; garbHits = 0; garbSpeed = 0; garbSpeedTime = 0; garbRindAt = -9; garbSafeAt = -9; garbSparkAt = -9;
  blows = 0; harvest = 0; harvestTime = 0; switched = false; /** A dodge that was pressed a moment too early. */ roll: { aim: Input["aim"]; left: number } | null = null; wish: { index: number; aim: Input["aim"]; left: number } | null = null;
  constructor(readonly id: number, public profile: Profile, tiles: number) { this.flow = new Int16Array(tiles).fill(-1); this.takeArm(); }
  /** Reads the hero and the weapon from the profile again. */
  takeArm() { const old = this.arm as WeaponType | undefined; this.save = heroOf(this.profile); this.kind = heroById(this.save.id); const w = (this.arm = armOf(this.save)); this.edge = EDGES[this.save.worn.weapon ? styleOf(this.save.worn.weapon) : 0]!; const look = { name: w.name, color: this.edge.color };
    const chain = (first: Partial<Skill>, more: Partial<Skill>[], name: string): Skill[] => [{}, ...more].map(m => ({ ...this.kind.basic, ...first, ...m, ...look, name }));
    this.steps = chain(w.basic, w.chain, w.name); this.nearSteps = w.near ? chain(w.near, w.nearChain ?? [], w.near.name ?? w.name) : []; this.basic = this.steps[0]!; this.near = this.nearSteps[0] ?? null; this.step = 0; if (w !== old) { this.load = 0; this.frenzy = this.whirl = 0; this.loaded = false; } this.armPower = passiveValue(w, this.save.worn.weapon?.rarity ?? 0); }
  /** How many dodges this hero has, and how many more health potions it can carry. */
  get charges() { return BALANCE.dodgeCharges + (this.sheet.powers.has("u-goat") ? 1 : 0); }
  get more() { return this.sheet.powers.has("saddle") ? 2 : 0; }
  get carry() { return SUPPLY.health.carry + this.more; }
  /** Fills the belt before a map: free ones first, the rest from the store at home. */
  pack(dry = false) { const h = this.hero, more = (id: SupplyId, extra = 0) => (dry ? Math.min(SUPPLY[id].carry + extra, this.profile.stock[id]) : packed(this.profile, id, extra)); h.potions = more("health", this.more); h.belt = [more("stamina"), more("power"), more("guard")]; h.free = SUPPLIES.map(s => (dry ? 0 : s.free)); h.quiver = ARROWS.map(a => (usesArrows(this.kind.id) ? Math.min(a.carry, this.profile.arrows[a.id]) : 0)); }
  /** What the hero can do. liftTo: friends of a lower level fight as if they had this level, so everyone can play together. */
  measure(liftTo = 0) {
    this.sheet = sheetOf(this.save, teamBonus(this.profile));
    if (liftTo > this.save.level) { const k = strength(liftTo) / strength(this.save.level); this.sheet.health = Math.round(this.sheet.health * k); this.sheet.damage *= k; }
    strengthen(this.sheet, this.boons);
  }
}
