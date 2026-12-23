import { ACTS, GOAL_TEXT, type Stage } from "../content/acts";
import { BALANCE, growth } from "../content/balance";
import { BOSSES, FOES, TRAITS, type Boss, type BossMove, type Foe, type Trait } from "../content/foes";
import { heroById, type HeroClass, type Skill } from "../content/heroes";
import type { PowerId } from "../content/items";
import WORDS from "../content/words.json";
import { passiveValue, type WeaponType } from "../content/weapons";
import { armOf, gainXp, sheetOf, skillPower, type HeroSave, type Sheet } from "./hero";
import { makeItem, type Item, type LootLuck } from "./items";
import { buildCamp, buildMap, flood, tileAt, walkable, type FoeSpot, type GameMap, type Spot, type Thing } from "./map";
import { gather, hurtAlly, stepAllies, useAbility, type AllyState } from "./allies";
import { addUnit, teamBonus } from "./merge";
import { follow, type Order } from "./orders";
import { UNITS } from "../content/units";
import { heroOf, takeItem, type Profile } from "./profile";
import { pick, seeded, shuffle, type Rng } from "./rng";

export interface Input { x: number; y: number; attack: boolean; skill: number; dodge: boolean; potion: boolean; /** Which companion uses its ability, or -1. */ unit: number; /** Where the player points; without it the hero aims at the nearest raider. */ aim: Spot | null }
export const noInput = (): Input => ({ x: 0, y: 0, attack: false, skill: -1, dodge: false, potion: false, unit: -1, aim: null });
export interface Word { ar: string; tr: string; en: string; pic: string }

export interface HeroState {
  x: number; y: number; face: 1 | -1; angle: number; health: number; vigor: number; potions: number; potionWait: number; moving: boolean;
  dodge: number; dodgeX: number; dodgeY: number; dodges: number; dodgeWait: number;
  cast: { skill: Skill; index: number; t: number; hit: boolean; angle: number; to: Spot; wind: number; total: number } | null;
  waits: number[]; safe: number; ward: number; spin: number; tick: number; momentum: number; /** After a perfect dodge every hit is critical. */ focus: number; /** Swordsman: hits in a row. */ rhythm: number; rhythmTime: number; /** Near a rally banner. */ rally: number; /** Bow or daggers in the hands. */ close: boolean; rush: number; rushTime: number; combo: number; flash: number; dead: boolean;
}
export interface FoeState {
  id: number; def: Foe; boss: Boss | null; name: string; x: number; y: number; health: number; max: number; damage: number; speed: number; r: number; size: number; face: 1 | -1;
  state: "sleep" | "walk" | "wind" | "dash" | "rest"; t: number; angle: number; guard: number; trait: Trait | null; captain: boolean; pack: number;
  stun: number; slow: number; slowTime: number; burn: number; burnTime: number; flash: number; pushX: number; pushY: number; step: number; angry: boolean; moving: boolean; oil: number; move: BossMove | null; hitHero: boolean; gone: boolean; taunt: number; taunter: string;
}
/** An attack that can be seen coming, or a place that keeps hurting. */
export interface Area { shape: "circle" | "cone" | "line"; x: number; y: number; angle: number; r: number; width: number; t: number; wait: number; damage: number; by: "foe" | "hero"; from: number; life: number; tick: number; slow: number; look: "warn" | "sand" | "oil" | "rain" | "fire" | "stones" | "smoke" | "banner" | "rock" | "bolt"; stun?: number; heal?: number; push: number; done: boolean }
export interface Shot { x: number; y: number; vx: number; vy: number; r: number; left: number; damage: number; by: "foe" | "hero"; pierce: boolean; hits: Set<number>; look: "arrow" | "heavy" | "wave" | "seed" | "spear" | "thorn" | "stone" | "dagger" | "camel" | "ring"; /** Comes back once. */ back: boolean; slow: number; basic: boolean; push: number; skill: boolean; /** Radius of a hit that bursts. */ splash: number; ally: boolean; done: boolean }
export interface Drop { x: number; y: number; kind: "gold" | "potion" | "item"; amount: number; item?: Item; t: number; done: boolean }
export type GameEvent =
  | { k: "hit"; x: number; y: number; n: number; crit: boolean; foe: number } | { k: "hurt"; n: number } | { k: "heal"; n: number } | { k: "blocked"; x: number; y: number }
  | { k: "cast"; skill: Skill; x: number; y: number; angle: number; to: Spot } | { k: "ground"; x: number; y: number; r: number; by: "foe" | "hero" } | { k: "defeat"; x: number; y: number; size: number; art: string; big: boolean }
  | { k: "loot"; item: Item; where: "bag" | "scrap"; fresh: boolean } | { k: "ability"; x: number; y: number; name: string } | { k: "unit"; id: string } | { k: "perfect" } | { k: "gold"; n: number } | { k: "level"; level: number } | { k: "drop"; x: number; y: number; rarity: number } | { k: "chain"; from: Spot; to: Spot; color: string }
  | { k: "open"; x: number; y: number; type: Thing["type"] } | { k: "word"; word: Word; options: Word[] } | { k: "say"; text: string } | { k: "place"; type: Thing["type"] } | { k: "dodge" } | { k: "potion" } | { k: "goal" } | { k: "wave"; n: number } | { k: "dead" } | { k: "finish" } | { k: "boss"; name: string } | { k: "guard"; x: number; y: number } | { k: "shot"; look: Shot["look"] };

const TAU = Math.PI * 2;
/** Everyone takes this much room between solid things, so every raider fits wherever the hero fits. */
const BODY = 0.28;
export const angleGap = (a: number, b: number) => Math.abs(((a - b + Math.PI) % TAU + TAU) % TAU - Math.PI);
const inArea = (a: Pick<Area, "shape" | "x" | "y" | "angle" | "r" | "width">, x: number, y: number, r: number) => {
  const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy);
  if (a.shape === "circle") return d < a.r + r;
  if (a.shape === "cone") return d < a.r + r && (d < 0.5 || angleGap(Math.atan2(dy, dx), a.angle) < a.width + Math.asin(Math.min(1, r / d)));
  const along = dx * Math.cos(a.angle) + dy * Math.sin(a.angle), across = Math.abs(-dx * Math.sin(a.angle) + dy * Math.cos(a.angle));
  return along > -r && along < a.r + r && across < a.width / 2 + r;
};

/** One visit to a map. Nothing here knows about the screen: call step() and read the state and the events. */
export class Game {
  readonly map: GameMap; readonly level: number; readonly save: HeroSave; readonly kind: HeroClass; readonly rng: Rng;
  /** The weapon in the hands, its attacks, and how strong its passive is. */ arm!: WeaponType; basic!: Skill; near: Skill | null = null; armPower = 0; private blows = 0; private harvest = 0; private harvestTime = 0; private switched = false; private wish: { index: number; aim: Input["aim"]; left: number } | null = null;
  hero: HeroState; sheet: Sheet; foes: FoeState[] = []; areas: Area[] = []; shots: Shot[] = []; drops: Drop[] = []; allies: AllyState[] = []; order: Order | null = null; events: GameEvent[] = [];
  time = 0; defeated = 0; gold = 0; found = 0; paused = false; finished = false;
  goal = { text: "", have: 0, need: 1, done: false }; wave = 0; waveWait = 0; private nextId = 1; flow: Int16Array; private flowWait = 0; private hazardWait = 6; private word: { word: Word; thing: Thing } | null = null;

  constructor(readonly stage: Stage | null, readonly profile: Profile, readonly tier = profile.tier, seed?: number) {
    this.map = stage ? buildMap(stage, seed) : buildCamp();
    this.rng = seeded((seed ?? 1) * 31 + (stage?.index ?? 99));
    this.level = stage ? stage.level + BALANCE.tierLevels[tier]! : 1;
    this.save = heroOf(profile); this.kind = heroById(this.save.id); this.takeArm(); this.sheet = sheetOf(this.save, teamBonus(profile));
    const { x, y } = this.map.start;
    this.hero = { x, y, face: 1, angle: 0, health: this.sheet.health, vigor: BALANCE.vigorMax, potions: BALANCE.potions, potionWait: 0, moving: false, dodge: 0, dodgeX: 0, dodgeY: 0, dodges: BALANCE.dodgeCharges, dodgeWait: 0, cast: null, waits: [0, 0, 0, 0], safe: 1, ward: 0, spin: 0, tick: 0, momentum: 0, focus: 0, rhythm: 0, rhythmTime: 0, rally: 0, close: true, rush: 0, rushTime: 0, combo: 0, flash: 0, dead: false };
    this.flow = new Int16Array(this.map.width * this.map.height);
    for (const f of this.map.foes) this.addFoe(f);
    if (stage) this.goal = { text: GOAL_TEXT[stage.goal], have: 0, need: { road: 1, rescue: 3, hunt: 3, waves: 5, boss: 1 }[stage.goal], done: stage.goal === "road" };
    gather(this);
  }

  addFoe(s: FoeSpot, awake = false): FoeState {
    const boss = s.boss ? BOSSES[s.foe]! : null, def = boss ? BOSS_BODY(boss) : FOES[s.foe]!, special = !!s.trait, k = growth(this.level);
    const longer = 1 + (this.level - 1) * (boss ? BALANCE.bossHealthMore : BALANCE.foeHealthMore), health = Math.round((boss ? BALANCE.bossHealth : BALANCE.foeHealth * def.hp * (special ? BALANCE.eliteHealth : 1)) * k * longer);
    const f: FoeState = {
      id: this.nextId++, def, boss, name: boss ? boss.name : special ? `${TRAITS[s.trait!].name} ${def.name}` : def.name, x: s.x, y: s.y, health, max: health, damage: (boss ? BALANCE.bossDamage : BALANCE.foeDamage * def.dmg * (special ? BALANCE.eliteDamage : 1)) * k * (1 + (this.level - 1) * BALANCE.foeDamageMore) * (this.level === 1 ? BALANCE.firstMapDamage : 1),
      speed: def.speed * (s.trait === "swift" ? 1.35 : 1), r: def.r * (special ? 1.25 : 1), size: def.size * (special ? 1.3 : 1), face: -1, state: awake ? "walk" : "sleep", t: 0, angle: 0, guard: def.ai === "guard" ? health * 0.45 : 0, trait: s.trait ?? null, captain: !!s.captain, pack: s.pack,
      stun: 0, slow: 0, slowTime: 0, burn: 0, burnTime: 0, flash: 0, pushX: 0, pushY: 0, step: 0, angry: false, moving: false, oil: 0, move: null, hitHero: false, gone: false, taunt: 0, taunter: "",
    };
    this.foes.push(f); return f;
  }
  private takeArm() { const w = this.arm = armOf(this.save); this.basic = { ...this.kind.basic, ...w.basic, name: w.name }; this.near = w.near ? { ...this.kind.basic, ...w.near } : null; this.armPower = passiveValue(w, this.save.worn.weapon?.rarity ?? 0); }
  has(p: PowerId) { return this.sheet.powers.has(p); }
  /** After changing equipment or points. */
  refresh() { this.takeArm(); const part = this.hero.health / this.sheet.health; this.sheet = sheetOf(this.save, teamBonus(this.profile)); this.hero.health = Math.max(1, Math.round(part * this.sheet.health)); gather(this); }

  step(dt: number, input: Input) {
    if (this.paused || this.finished) return;
    this.time += dt;
    if (input.unit >= 0) useAbility(this, input.unit);
    this.stepHero(dt, follow(this, dt, input));
    if (this.hero.dead) return;
    if ((this.flowWait -= dt) <= 0) { this.flowWait = 0.25; flood(this.map, this.hero, 26, this.flow); }
    for (const f of this.foes) if (!f.gone) this.stepFoe(f, dt);
    stepAllies(this, dt); this.stepHazards(dt);
    this.stepAreas(dt); this.stepShots(dt); this.stepDrops(dt); this.stepGoal(dt);
    this.foes = this.foes.filter(f => !f.gone); this.areas = this.areas.filter(a => !a.done); this.shots = this.shots.filter(s => !s.done); this.drops = this.drops.filter(d => !d.done);
  }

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
  sees(a: Spot, b: Spot) { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2); for (let i = 1; i < n; i++) if (!walkable(tileAt(this.map, a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n))) return false; return true; }

  /* ---------- the hero ---------- */
  target(range: number): FoeState | null {
    let best: FoeState | null = null, score = range;
    for (const f of this.foes) { if (f.gone) continue; const d = Math.hypot(f.x - this.hero.x, f.y - this.hero.y) - f.r; if (d < score) { score = d; best = f; } }
    return best;
  }
  private stepHero(dt: number, input: Input) {
    const h = this.hero, s = this.sheet;
    for (let i = 0; i < 4; i++) h.waits[i] = Math.max(0, h.waits[i]! - dt);
    h.potionWait = Math.max(0, h.potionWait - dt); h.safe = Math.max(0, h.safe - dt); h.ward = Math.max(0, h.ward - dt); h.momentum = Math.max(0, h.momentum - dt); h.flash = Math.max(0, h.flash - dt); h.focus = Math.max(0, h.focus - dt); h.rally = Math.max(0, h.rally - dt); if ((h.rhythmTime -= dt) <= 0) h.rhythm = 0;
    if ((h.rushTime -= dt) <= 0) h.rush = 0;
    if ((this.harvestTime -= dt) <= 0) this.harvest = 0;
    h.vigor = Math.min(BALANCE.vigorMax, h.vigor + BALANCE.vigorPerSecond * (1 + s.vigor / 100) * dt);
    h.health = Math.min(s.health, h.health + s.regen * dt);
    if (h.dodges < BALANCE.dodgeCharges && (h.dodgeWait -= dt) <= 0) { h.dodges++; h.dodgeWait = BALANCE.dodgeRecharge; }
    if (input.potion) this.drink();

    const size = Math.hypot(input.x, input.y), mx = size > 1 ? input.x / size : input.x, my = size > 1 ? input.y / size : input.y;
    if (input.dodge && h.dodge <= 0 && h.dodges > 0) {
      const a = input.aim && (this.order || size <= 0.2) ? Math.atan2(input.aim.y - h.y, input.aim.x - h.x) : size > 0.2 ? Math.atan2(my, mx) : h.angle;
      // rolling away at the last moment, right out of a hit
      if (this.areas.some(q => q.by === "foe" && q.damage > 0 && !q.life && !q.done && q.wait - q.t < 0.32 && inArea(q, h.x, h.y, 0.22)) || this.shots.some(q => q.by === "foe" && Math.hypot(q.x - h.x, q.y - h.y) < 1.5)) { h.focus = 1.8; h.vigor = Math.min(BALANCE.vigorMax, h.vigor + 25); this.events.push({ k: "perfect" }); }
      if (h.dodges === BALANCE.dodgeCharges) h.dodgeWait = BALANCE.dodgeRecharge;
      h.dodges--; h.dodge = BALANCE.dodgeTime; h.dodgeX = Math.cos(a); h.dodgeY = Math.sin(a); h.cast = null; h.safe = Math.max(h.safe, BALANCE.dodgeTime + 0.05); this.turn(a);
      if (this.has("sandstep")) this.field(h.x, h.y, 1.3, 3, s.damage * 0.45, 0.5, "sand");
      if (this.has("momentum")) h.momentum = 3;
      this.events.push({ k: "dodge" });
    }
    if (h.dodge > 0) { h.dodge -= dt; this.go(h, h.dodgeX * BALANCE.dodgeSpeed * dt, h.dodgeY * BALANCE.dodgeSpeed * dt, 0.28); h.moving = true; return; }

    if (h.spin > 0) this.spin(dt);
    let pace = 1;
    // a skill pressed during a swing is kept for a moment, and starts as soon as the swing has landed
    if (input.skill >= 0) this.wish = { index: input.skill, aim: input.aim, left: 0.5 }; else if (this.wish && (this.wish.left -= dt) <= 0) this.wish = null;
    if (this.wish && h.cast && h.cast.index < 0 && h.cast.hit && this.ready(this.wish.index)) h.cast = null;
    if (h.cast) { this.stepCast(dt); pace = h.cast ? (h.cast.index < 0 ? (this.arm.id === "shortbow" ? Math.min(1, this.armPower / 100) : 0.45) : 0.15) : 1; }
    else if (this.wish && this.canCast(this.wish.index)) { const w = this.wish; this.wish = null; this.startCast(this.kind.skills[w.index]!, w.index, w.aim ? { ...input, aim: w.aim } : input); pace = 0.15; }
    else if (input.attack && h.spin <= 0) { this.startCast(this.basicNow(input), -1, input); pace = 0.45; }
    if (h.dead) return;
    h.moving = size > 0.12;
    if (h.moving) {
      const v = this.kind.speed * (1 + (s.speed + Math.min(40, h.rush * 4)) / 100) * pace;
      this.go(h, mx * v * dt, my * v * dt, 0.28);
      if (!h.cast) this.turn(Math.atan2(my, mx));
    }
  }
  /** Left and right on the screen, which looks at the world from a corner. */
  private turn(a: number) { this.hero.angle = a; const side = Math.cos(a) - Math.sin(a); if (Math.abs(side) > 0.1) this.hero.face = side > 0 ? 1 : -1; }
  private ready(i: number) { const k = this.kind.skills[i]; return !!k && this.save.level >= k.unlock && this.hero.waits[i]! <= 0 && this.hero.vigor >= k.cost && this.stage !== null; }
  canCast(i: number) { return !this.hero.cast && this.ready(i); }
  /** Bow or daggers: whoever has a second basic attack uses it for raiders that stand close. */
  private basicNow(input: Input): Skill {
    const { near, basic } = this; if (!near) return basic;
    const f = input.aim && this.order?.foe ? this.foes.find(o => o.id === this.order!.foe) : this.target(near.range! + 0.4); const was = this.hero.close; this.hero.close = !!f && Math.hypot(f.x - this.hero.x, f.y - this.hero.y) - f.r < near.range! + 0.3; if (was !== this.hero.close) this.switched = true; return this.hero.close ? near : basic;
  }
  private startCast(skill: Skill, index: number, input: Input) {
    const h = this.hero, reach = skill.range ?? 3, aimed = this.target(index < 0 ? reach + (skill.shape === "arc" ? 1.2 : 0) : reach + 1.5);
    const to = input.aim ?? (aimed ? { x: aimed.x, y: aimed.y } : { x: h.x + Math.cos(h.angle) * Math.min(reach, 4), y: h.y + Math.sin(h.angle) * Math.min(reach, 4) });
    const angle = Math.atan2(to.y - h.y, to.x - h.x), fast = 1 + (this.sheet.haste + (h.momentum > 0 ? 40 : 0) + h.rhythm * 3) / 100;
    if (index >= 0 && this.near) h.close = true;
    this.turn(angle);
    if (index >= 0) { h.vigor -= skill.cost; h.waits[index] = skill.cooldown; }
    h.cast = { skill, index, t: 0, hit: false, angle, to, wind: skill.wind / fast, total: (skill.wind + skill.rest) / fast };
  }
  private stepCast(dt: number) {
    const h = this.hero, c = h.cast!;
    c.t += dt;
    if (!c.hit && c.t >= c.wind) { c.hit = true; this.release(c.skill, c.index, c.angle, c.to); }
    if (c.t >= c.total && h.cast === c) h.cast = null;
  }
  private release(k: Skill, index: number, angle: number, to: Spot) {
    const h = this.hero, basic = index < 0, damage = this.sheet.damage * k.mult * (basic ? 1 : skillPower(this.save, k.id) * (1 + this.sheet.skill / 100)), range = k.range ?? 2;
    this.events.push({ k: "cast", skill: k, x: h.x, y: h.y, angle, to });
    const arm = basic ? this.arm.id : null, v = this.armPower; if (basic) this.blows++;
    let power = 1; if (arm === "daggers" && this.switched) { power += v / 100; this.switched = false; }
    const strike = (a: Pick<Area, "shape" | "x" | "y" | "angle" | "r" | "width">) => {
      let hits = 0; const struck = this.foes.filter(f => !f.gone && inArea(a, f.x, f.y, f.r));
      if (arm === "curved") power += (v / 100) * Math.min(5, Math.max(0, struck.length - 1));
      for (const f of struck) {
        const tip = arm === "spear" && Math.hypot(f.x - h.x, f.y - h.y) - f.r > range * 0.5 ? 1 + v / 100 : 1;
        this.hitFoe(f, damage * power * tip, arm === "long" && this.blows % 4 === 0 ? { ...k, stun: v } : arm === "knives" ? { ...k, slow: v / 100 } : k, !basic); hits++;
      }
      if (hits && arm === "twin") this.heal(this.sheet.health * v / 100, false);
      if (hits && basic) { this.gainVigor(); if (this.kind.id === "wanderer") { h.rhythm = Math.min(8, h.rhythm + 1); h.rhythmTime = 2.5; } }
      return hits;
    };
    const here = { x: h.x, y: h.y, angle };
    switch (k.shape) {
      case "arc": strike({ shape: "cone", ...here, r: range, width: k.angle! }); break;
      case "blow": { const at = { x: h.x + Math.cos(angle) * range * 0.75, y: h.y + Math.sin(angle) * range * 0.75 }; strike({ shape: "circle", ...at, angle, r: k.width!, width: 0 }); this.events.push({ k: "ground", ...at, r: k.width!, by: "hero" }); if (this.blows % 3 === 0) this.areas.push({ shape: "circle", ...at, angle: 0, r: k.width! * 1.45, width: 0, t: 0, wait: 0.35, damage: damage * v / 100, by: "hero", from: 0, life: 0, tick: 0, slow: 0, look: "sand", push: 0, done: false }); break; }
      case "ring": strike({ shape: "circle", ...here, r: range, width: 0 }); this.events.push({ k: "ground", x: h.x, y: h.y, r: range, by: "hero" }); break;
      case "shots": {
        const n = k.count ?? 1, spread = k.spread ?? 0, heavy = arm === "bow" && this.blows % 5 === 0; if (heavy) power += v / 100;
        for (let i = 0; i < n; i++) { const a = angle + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0); const side = k.shot === "camel" ? (i - (n - 1) / 2) * 1.1 : 0, back = side || k.shot === "camel" ? 2 : 0; this.shoot(h.x - Math.sin(angle) * side - Math.cos(angle) * back, h.y + Math.cos(angle) * side - Math.sin(angle) * back, a, k.flight ?? (k.pierce && !basic && this.kind.id === "wanderer" ? 11 : 15), range, k.width! / 2 + 0.1, damage * power, "hero", heavy ? "heavy" : k.shot ?? (k.pierce ? (this.kind.id === "archer" ? "heavy" : "wave") : "arrow"), !!k.pierce || heavy, k.push ?? 0, !basic, k.splash ?? 0); const shot = this.shots.at(-1)!; shot.basic = basic; shot.back = !!k.back; shot.slow = arm === "knives" ? v / 100 : 0; }
        break;
      }
      case "dash": {
        const from = { x: h.x, y: h.y }; h.safe = Math.max(h.safe, 0.3);
        this.go(h, Math.cos(angle) * range, Math.sin(angle) * range, 0.28);
        strike({ shape: "line", ...from, angle, r: Math.hypot(h.x - from.x, h.y - from.y) + 0.6, width: k.width! * 1.6 });
        break;
      }
      case "leap": {
        let d = Math.min(range, Math.hypot(to.x - h.x, to.y - h.y));
        while (d > 0 && !this.open(h.x + Math.cos(angle) * d, h.y + Math.sin(angle) * d, 0.28)) d -= 0.25;
        d = Math.max(0, d); h.x += Math.cos(angle) * d; h.y += Math.sin(angle) * d; h.safe = Math.max(h.safe, 0.35);
        strike({ shape: "circle", x: h.x, y: h.y, angle, r: k.width!, width: 0 }); this.events.push({ k: "ground", x: h.x, y: h.y, r: k.width!, by: "hero" });
        break;
      }
      case "spin": h.spin = k.time!; h.tick = 0; break;
      case "ward": h.ward = k.time!; break;
      case "rain": { const d = Math.min(8, Math.hypot(to.x - h.x, to.y - h.y)); this.field(h.x + Math.cos(angle) * d, h.y + Math.sin(angle) * d, range, k.time!, damage, k.slow ?? 0, "rain"); break; }
      case "crack": strike({ shape: "line", ...here, r: range, width: k.width! * 2 }); for (let i = 1; i <= 4; i++) this.field(h.x + (Math.cos(angle) * range * i) / 4.4, h.y + (Math.sin(angle) * range * i) / 4.4, 1, 3, damage * 0.09, 0, "fire"); this.events.push({ k: "ground", x: h.x + Math.cos(angle) * 3, y: h.y + Math.sin(angle) * 3, r: 3, by: "hero" }); break;
      case "aid": this.heal(this.sheet.health * k.heal! * skillPower(this.save, k.id)); for (const a of this.allies) if (a.down > 0) a.down = Math.min(a.down, 0.1); else a.health = Math.min(a.max, a.health + a.max * k.heal! * 1.5); strike({ shape: "circle", ...here, r: range, width: 0 }); this.events.push({ k: "ground", x: h.x, y: h.y, r: range, by: "hero" }); break;
      case "banner": this.field(h.x, h.y, range, k.time!, 0, 0, "banner", k.heal! * skillPower(this.save, k.id)); break;
      case "smoke": {
        strike({ shape: "circle", ...here, r: range, width: 0 }); this.field(h.x, h.y, range, 2.4, damage * 0.12, 0.6, "smoke"); this.go(h, -Math.cos(angle) * 3.4, -Math.sin(angle) * 3.4, 0.28); h.safe = Math.max(h.safe, 0.7); h.momentum = 3; break;
      }
      case "flurry": {
        const near = this.foes.filter(f => !f.gone && Math.hypot(f.x - h.x, f.y - h.y) < range).sort((a, b) => Number(!!b.boss) - Number(!!a.boss) || b.health - a.health).slice(0, k.count!);
        // a lone raider takes the blows meant for many
        let last: Spot = { x: h.x, y: h.y };
        for (const f of near) { this.events.push({ k: "chain", from: last, to: { x: f.x, y: f.y }, color: k.color }); last = { x: f.x, y: f.y }; this.hitFoe(f, damage * (near.length === 1 ? 2 : near.length < 4 ? 1.4 : 1), k, true); }
        h.safe = Math.max(h.safe, 0.4); break;
      }
    }
    if (basic && ++h.combo % 4 === 0 && this.has("wave")) this.shoot(h.x, h.y, angle, 11, 7, 0.55, damage * 1.3, "hero", "wave", true, 0, false);
    if (!basic && this.has("aftershock") && k.shape !== "ward") { const at = k.shape === "rain" ? to : h; this.areas.push({ shape: "circle", x: at.x, y: at.y, angle: 0, r: 2.2, width: 0, t: 0, wait: 0.45, damage: damage * 0.5, by: "hero", from: 0, life: 0, tick: 0, slow: 0, look: "sand", push: 0, done: false }); }
  }
  private spin(dt: number) {
    const h = this.hero, k = this.kind.skills.find(s => s.shape === "spin")!;
    h.spin -= dt;
    if ((h.tick -= dt) > 0) return;
    h.tick = 0.25;
    for (const f of this.foes) if (!f.gone && Math.hypot(f.x - h.x, f.y - h.y) < k.range! + f.r) this.hitFoe(f, this.sheet.damage * k.mult * skillPower(this.save, k.id) * (1 + this.sheet.skill / 100), k, true);
  }
  private gainVigor() { this.hero.vigor = Math.min(BALANCE.vigorMax, this.hero.vigor + BALANCE.vigorPerHit); }
  heal(n: number, show = true) { const h = this.hero, gain = Math.min(this.sheet.health - h.health, n); h.health += gain; if (show && gain >= 1) this.events.push({ k: "heal", n: Math.round(gain) }); }
  private drink() {
    const h = this.hero;
    if (!h.potions || h.potionWait > 0 || h.health >= this.sheet.health) return;
    h.potions--; h.potionWait = BALANCE.potionCooldown; this.heal(this.sheet.health * BALANCE.potionHeal); this.events.push({ k: "potion" });
    if (this.has("spring")) { h.vigor = BALANCE.vigorMax; h.safe = 3; }
  }

  /* ---------- hitting ---------- */
  hitFoe(f: FoeState, amount: number, k: Pick<Skill, "stun" | "slow" | "burn" | "push"> | null, skill: boolean, chained = false, ally = false) {
    if (f.gone) return;
    this.wake(f);
    const s = this.sheet, crit = this.rng() * 100 < s.crit || (!ally && this.hero.focus > 0);
    let n = amount * (0.92 + this.rng() * 0.16) * (crit ? 1 + (s.critPower + (!ally && this.arm.id === "crossbow" ? this.armPower : 0)) / 100 : 1);
    if (!ally) {
      if (this.kind.id === "archer" && Math.hypot(f.x - this.hero.x, f.y - this.hero.y) > 5) n *= 1.25;
      if (this.kind.id === "assassin" && (f.health >= f.max || f.stun > 0)) n *= 1.4;
      if (this.hero.rally > 0) n *= 1.35;
      if (this.arm.id === "great" && this.hero.health < this.sheet.health / 2) n *= 1 + this.armPower / 100;
      if (this.arm.id === "axe") n *= 1 + (this.harvest * this.armPower) / 100;
    }
    if ((f.boss || f.captain || f.trait) && this.has("giant")) n *= 1.35;
    if (f.trait === "stone") n *= 0.65;
    if (f.guard > 0) { f.guard -= n * (!ally && this.kind.id === "breaker" ? 2 : 1); n *= 0.5; if (f.guard <= 0) { f.stun = Math.max(f.stun, 1.1); this.events.push({ k: "guard", x: f.x, y: f.y }); } }
    n = Math.max(1, Math.round(n)); f.health -= n; f.flash = 0.12;
    this.events.push({ k: "hit", x: f.x, y: f.y, n, crit, foe: f.id });
    if (k) {
      const tough = f.boss ? 0.25 : f.trait ? 0.6 : 1;
      if (k.stun) { f.stun = Math.max(f.stun, k.stun * tough); if (f.state === "wind" && !f.boss) this.stopFoe(f); }
      if (k.slow) { f.slow = k.slow * tough; f.slowTime = 1.5; }
      if (k.burn) { f.burn = (amount * k.burn) / 3; f.burnTime = 3; }
      if (k.push) { const a = Math.atan2(f.y - this.hero.y, f.x - this.hero.x); f.pushX = Math.cos(a) * k.push * 9 * tough; f.pushY = Math.sin(a) * k.push * 9 * tough; }
    }
    if (f.trait === "thorny" && !chained && this.rng() < 0.12) for (let i = 0; i < 6; i++) this.shoot(f.x, f.y, (i / 6) * TAU + this.rng(), 5, 4.5, 0.16, f.damage * 0.4, "foe", "thorn");
    if (crit && !chained && this.has("chain")) this.foes.filter(o => o !== f && !o.gone && Math.hypot(o.x - f.x, o.y - f.y) < 4).slice(0, 2).forEach(o => { this.events.push({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#9fe7ff" }); this.hitFoe(o, amount * 0.45, null, skill, true); });
    if (f.health <= 0) this.defeat(f);
  }
  private wake(f: FoeState) { if (f.state !== "sleep") return; for (const o of this.foes) if (o.pack === f.pack && o.state === "sleep") { o.state = "walk"; o.t = this.rng() * 0.5; if (o.boss) this.events.push({ k: "boss", name: o.boss.name }); } }
  private stopFoe(f: FoeState) { f.state = "rest"; f.t = 0.4; for (const a of this.areas) if (a.from === f.id && a.look === "warn") a.done = true; }
  private defeat(f: FoeState, reward = true) {
    if (f.gone) return;
    f.gone = true; this.defeated++;
    for (const a of this.areas) if (a.from === f.id && a.look === "warn") a.done = true;
    this.events.push({ k: "defeat", x: f.x, y: f.y, size: f.size, art: f.boss ? f.boss.id : f.def.art, big: !!f.boss || !!f.trait });
    if (f.def.split) for (let i = 0; i < 2; i++) { const a = this.rng() * TAU, at = { x: f.x, y: f.y }; this.go(at, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.25); this.addFoe({ ...at, foe: f.def.split, pack: f.pack }, true); }
    if (f.captain && this.stage?.goal === "hunt") this.progress();
    if (f.boss) this.progress();
    if (reward && this.stage && (f.boss || (f.captain && this.rng() < BALANCE.captainUnit))) this.join();
    if (!reward) return;
    const h = this.hero, s = this.sheet;
    if (this.arm.id === "axe") { this.harvest = Math.min(5, this.harvest + 1); this.harvestTime = 5; }
    if (s.onDefeat) this.heal(s.health * s.onDefeat, false);
    h.rush = Math.min(10, h.rush + (this.has("rush") ? 1 : 0)); h.rushTime = 4;
    this.giveXp((BALANCE.xpBase + BALANCE.xpPerLevel * this.level) * (f.boss ? 14 : f.trait ? 4 : f.def.weight ? Math.max(0.8, f.def.hp * 0.7) : 0.3));
    this.lootFrom(f);
  }
  /** A companion comes along: mostly from this region, sometimes from one before it. */
  private join() { const act = this.stage!.act, id = pick(UNITS.filter(u => (this.rng() < 0.65 ? u.region === act : u.region <= act)), this.rng)?.id ?? "slinger"; addUnit(this.profile, id); this.events.push({ k: "unit", id }); gather(this); }
  private giveXp(xp: number) {
    // maps far below the hero teach little
    const gap = this.save.level - this.level, up = gainXp(this.save, Math.round(xp * (gap > 4 ? Math.max(0.1, 1 - (gap - 4) * 0.18) : 1)));
    if (up) { this.sheet = sheetOf(this.save, teamBonus(this.profile)); gather(this); this.hero.health = this.sheet.health; this.hero.vigor = BALANCE.vigorMax; this.events.push({ k: "level", level: this.save.level }); }
  }

  /* ---------- loot ---------- */
  dropItem(x: number, y: number, luck: LootLuck = {}) {
    const item = makeItem(this.level + (this.rng() < 0.25 ? 1 : 0), this.save.id, this.rng, { fortune: this.sheet.fortune + (BALANCE.tierLoot[this.tier]! - 1) * 100, ...luck });
    const at = this.scatter(x, y); this.drops.push({ ...at, kind: "item", amount: 1, item, t: 0, done: false }); this.events.push({ k: "drop", ...at, rarity: item.rarity });
  }
  private dropGold(x: number, y: number, times: number) { this.drops.push({ ...this.scatter(x, y), kind: "gold", amount: Math.max(1, Math.round((3 + this.level * 1.4) * times * (0.7 + this.rng() * 0.6) * (1 + this.sheet.fortune / 100))), t: 0, done: false }); }
  private scatter(x: number, y: number): Spot { const a = this.rng() * TAU, at = { x, y }; this.go(at, Math.cos(a) * (0.4 + this.rng() * 0.7), Math.sin(a) * (0.4 + this.rng() * 0.7), 0.2); return at; }
  private lootFrom(f: FoeState) {
    const { x, y } = f, more = 1 + this.sheet.fortune / 200;
    if (f.boss) { for (let i = 0; i < BALANCE.dropBoss; i++) this.dropItem(x, y, i === 0 ? { least: 3 } : i === 1 ? { least: 2 } : { least: 1 }); for (let i = 0; i < 8; i++) this.dropGold(x, y, 2.5); return; }
    if (f.trait) { this.dropItem(x, y, { least: f.captain ? 2 : 1 }); this.dropGold(x, y, 3); if (f.captain) this.dropGold(x, y, 3); }
    else if (f.def.weight) { if (this.rng() < BALANCE.dropFoe * more) this.dropItem(x, y); if (this.rng() < BALANCE.goldFoe) this.dropGold(x, y, 1); }
    if (this.rng() < 0.028) this.drops.push({ ...this.scatter(x, y), kind: "potion", amount: 1, t: 0, done: false });
  }
  private stepDrops(dt: number) {
    const h = this.hero;
    for (const d of this.drops) {
      d.t += dt;
      const dx = h.x - d.x, dy = h.y - d.y, far = Math.hypot(dx, dy);
      if (d.t < 0.45 || (d.kind === "potion" && h.potions >= BALANCE.potions + 2)) continue;
      if (far < (d.kind === "gold" ? 3 : 1.6)) { const v = Math.min(far, 12 * dt); d.x += (dx / (far || 1)) * v; d.y += (dy / (far || 1)) * v; }
      if (far > 0.45) continue;
      d.done = true;
      if (d.kind === "gold") { this.profile.gold += d.amount; this.gold += d.amount; this.events.push({ k: "gold", n: d.amount }); if (this.has("coins")) this.heal(this.sheet.health * 0.02, false); }
      else if (d.kind === "potion") { h.potions++; this.events.push({ k: "say", text: "+1 potion" }); }
      else { this.found++; const known = this.profile.looks.length, where = takeItem(this.profile, d.item!); this.events.push({ k: "loot", item: d.item!, where, fresh: this.profile.looks.length > known }); }
    }
  }

  /* ---------- the hero gets hurt ---------- */
  private hurtHero(amount: number, from: FoeState | null): boolean {
    const h = this.hero;
    if (h.safe > 0 || h.dead) return false;
    let n = amount * (1 - this.sheet.reduction) * (0.9 + this.rng() * 0.2);
    if (this.kind.id === "breaker") n *= 0.88;
    if (this.arm.id === "mace") n *= 1 - this.armPower / 100;
    if (h.ward > 0) { n *= 0.5; const k = this.kind.skills.find(s => s.shape === "ward")!; if (from) this.hitFoe(from, this.sheet.damage * k.mult * skillPower(this.save, k.id), null, true); }
    n = Math.max(1, Math.round(n)); h.health -= n; h.flash = 0.18; h.safe = 0.12;
    this.events.push({ k: "hurt", n });
    if (this.has("thorns")) for (let i = 0; i < 8; i++) this.shoot(h.x, h.y, (i / 8) * TAU, 9, 5, 0.25, this.sheet.damage * 0.7, "hero", "thorn", true);
    if (h.health <= 0) { h.health = 0; h.dead = true; h.cast = null; this.events.push({ k: "dead" }); }
    return true;
  }

  /* ---------- raiders ---------- */
  /** Whom a raider goes for: the hero, unless a companion stands clearly closer or asks for it. */
  private prey(f: FoeState): Spot & { ally?: AllyState } {
    const h = this.hero; if (f.boss) return h;
    let best: Spot & { ally?: AllyState } = h, near = Math.hypot(h.x - f.x, h.y - f.y);
    for (const a of this.allies) { if (a.down > 0) continue; const d = Math.hypot(a.x - f.x, a.y - f.y); if (f.taunt > 0 && f.taunter === a.kind.id) return { x: a.x, y: a.y, ally: a }; if (d < 5 && d + (a.kind.role === "Guard" ? 0.2 : 1.1) < near) { near = d; best = { x: a.x, y: a.y, ally: a }; } }
    return best;
  }
  private stepFoe(f: FoeState, dt: number) {
    const h = f.state === "sleep" ? this.hero : this.prey(f), dx = h.x - f.x, dy = h.y - f.y, far = Math.hypot(dx, dy);
    f.flash = Math.max(0, f.flash - dt); f.moving = false;
    if (f.state === "sleep") { if (far < (f.boss ? 6.5 : 7.5) && (far < 3 || this.sees(f, h))) this.wake(f); return; }
    f.taunt = Math.max(0, f.taunt - dt);
    if (f.burnTime > 0) { f.burnTime -= dt; f.health -= f.burn * dt; if (f.health <= 0) { this.defeat(f); return; } }
    if ((f.slowTime -= dt) <= 0) f.slow = 0;
    if (Math.abs(f.pushX) + Math.abs(f.pushY) > 0.1) { this.go(f, f.pushX * dt, f.pushY * dt, BODY); const keep = 0.0008 ** dt; f.pushX *= keep; f.pushY *= keep; }
    if (f.stun > 0) { f.stun -= dt; return; }
    const pace = (1 - f.slow) * (f.angry ? 1.25 : 1) * (this.foes.some(o => o.trait === "leader" && o !== f && !o.gone && o.pack === f.pack) ? 1.2 : 1);
    f.t -= dt * pace * (f.trait === "swift" ? 1.25 : 1);
    if (f.trait === "fiery" && (f.oil -= dt) <= 0) { f.oil = 1.1; this.areas.push({ shape: "circle", x: f.x, y: f.y, angle: 0, r: 0.75, width: 0, t: 0, wait: 0.5, damage: f.damage * 0.35, by: "foe", from: f.id, life: 2.6, tick: 0, slow: 0, look: "oil", push: 0, done: false }); }
    if (f.boss && !f.angry && f.health < f.max / 2) { f.angry = true; this.events.push({ k: "say", text: `${f.name} is furious!` }); }

    if (f.state === "wind") { if (f.t <= 0) this.strike(f); return; }
    if (f.state === "dash") {
      f.moving = true;
      const v = 11 * dt, ok = this.go(f, Math.cos(f.angle) * v, Math.sin(f.angle) * v, BODY);
      const me = this.hero; if (!f.hitHero && Math.hypot(me.x - f.x, me.y - f.y) < f.r + 0.4) f.hitHero = this.hurtHero(f.damage * 1.15, f);
      for (const a of this.allies) if (a.down <= 0 && a.flash <= 0 && Math.hypot(a.x - f.x, a.y - f.y) < f.r + 0.4) hurtAlly(this, a, f.damage * 1.15);
      if (f.t <= 0 || !ok) { f.state = "rest"; f.t = f.boss ? this.bossRest(f) : f.def.rest; }
      return;
    }
    const side = dx - dy; if (Math.abs(side) > 0.15) f.face = side > 0 ? 1 : -1;
    if (f.state === "rest" && f.t <= 0) f.state = "walk";
    if (far > 22) return;
    if (f.boss) { if (f.state === "walk" && f.t <= 0 && far < 7.5) { this.bossMove(f, Math.atan2(dy, dx), far); return; } if (far > 1.6 + f.r && f.state === "walk") this.chase(f, dt, pace, far, h); return; }
    const reach = f.def.range + f.r, ranged = f.def.ai === "shoot", sees = far < reach + 0.5 && this.sees(f, h);
    if (f.state === "walk" && far < reach + (ranged || f.def.ai === "charge" ? 0 : 0.25) && sees && (ranged || this.busy() < 3 + this.stage!.act * 0.5)) { this.wind(f, Math.atan2(dy, dx)); return; }
    if (ranged && far < 3.2) { f.moving = this.go(f, (-dx / far) * f.speed * 0.8 * dt * pace, (-dy / far) * f.speed * 0.8 * dt * pace, BODY); return; }
    if (far > (ranged ? reach * 0.85 : f.r + 0.55) || !sees) this.chase(f, dt, pace, far, h);
  }
  /** Only a few raiders strike at the same time; the others wait for their turn. */
  private busy() { return this.foes.reduce((n, f) => n + Number((f.state === "wind" || f.state === "dash") && f.def.ai !== "shoot" && !f.boss), 0); }
  private chase(f: FoeState, dt: number, pace: number, far: number, h: Spot) {
    const m = this.map; let ax = h.x - f.x, ay = h.y - f.y;
    if (far > 1.5 && !(far < 9 && this.sees(f, h))) {
      const cx = Math.floor(f.x), cy = Math.floor(f.y), here = this.flow[cy * m.width + cx]!;
      if (here < 0) return;
      let best = here; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const d = this.flow[(cy + j) * m.width + cx + i]!; if (d >= 0 && d < best) { best = d; ax = cx + i + 0.5 - f.x; ay = cy + j + 0.5 - f.y; } }
    }
    let n = Math.hypot(ax, ay) || 1; ax /= n; ay /= n;
    for (const o of this.foes) { if (o === f || o.gone) continue; const ox = f.x - o.x, oy = f.y - o.y, d = Math.hypot(ox, oy), want = f.r + o.r; if (d < want && d > 0.001) { ax += (ox / d) * (1 - d / want) * 2.2; ay += (oy / d) * (1 - d / want) * 2.2; } }
    n = Math.max(1, Math.hypot(ax, ay));
    const v = f.speed * pace * (f.state === "rest" ? 0.4 : 1) * dt;
    f.moving = this.go(f, (ax / n) * v, (ay / n) * v, BODY);
  }
  private warn(f: FoeState, a: Partial<Area> & Pick<Area, "shape" | "r">) { this.areas.push({ x: f.x, y: f.y, angle: f.angle, width: 0, t: 0, wait: f.t, damage: f.damage, by: "foe", from: f.id, life: 0, tick: 0, slow: 0, look: "warn", push: 0, done: false, ...a }); }
  private wind(f: FoeState, angle: number) {
    f.state = "wind"; f.angle = angle; f.t = f.def.wind;
    const { ai, range } = f.def;
    if (ai === "melee" || ai === "guard") this.warn(f, { shape: "cone", r: range + f.r, width: 0.75 });
    else if (ai === "slam" || ai === "burst") this.warn(f, { shape: "circle", r: range + f.r * 0.6 });
    else if (ai === "charge") this.warn(f, { shape: "line", r: range + 0.8, width: f.r * 2 + 0.2, damage: 0 });
  }
  private strike(f: FoeState) {
    const { ai, rest, range } = f.def;
    if (f.boss) { this.bossStrike(f); return; }
    const p = this.prey(f);
    if (ai === "shoot") this.shoot(f.x, f.y, Math.atan2(p.y - f.y, p.x - f.x), 6.2, range + 3, 0.22, f.damage, "foe", f.def.id === "chili" ? "spear" : "seed");
    if (ai === "charge") { f.state = "dash"; f.t = (range + 0.8) / 11; f.hitHero = false; return; }
    if (ai === "burst") { this.defeat(f); return; }
    f.state = "rest"; f.t = rest;
  }
  private bossRest(f: FoeState) { return f.angry ? 0.55 : 1; }
  private bossMove(f: FoeState, angle: number, far: number) {
    let move = f.boss!.moves[f.step++ % f.boss!.moves.length]!;
    if (move === "cone" && far > 4.2) move = "charge";
    if (move === "summon" && this.foes.length > 12) move = "volley";
    f.move = move; f.state = "wind"; f.angle = angle; f.t = { cone: 0.75, slam: 0.95, charge: 0.8, volley: 0.7, quake: 0.9, summon: 0.8 }[move];
    if (move === "cone") this.warn(f, { shape: "cone", r: 3.7, width: 0.85, push: 1 });
    if (move === "slam") this.warn(f, { shape: "circle", r: 3.1, damage: f.damage * 1.4, push: 1 });
    if (move === "charge") this.warn(f, { shape: "line", r: 8, width: 1.7, damage: 0 });
    // rocks fall where the hero is and around it, one after the other
    if (move === "quake") for (let i = 0; i < (f.angry ? 9 : 6); i++) { const a = this.rng() * TAU, d = i ? 1 + this.rng() * 3.2 : 0; this.warn(f, { shape: "circle", x: this.hero.x + Math.cos(a) * d, y: this.hero.y + Math.sin(a) * d, r: 1.35, wait: 0.8 + i * 0.22, damage: f.damage * 1.1, from: 0 }); }
  }
  private bossStrike(f: FoeState) {
    const at = Math.atan2(this.hero.y - f.y, this.hero.x - f.x);
    if (f.move === "charge") { f.state = "dash"; f.t = 8 / 11; f.hitHero = false; return; }
    if (f.move === "volley") for (let i = 0; i < (f.angry ? 13 : 9); i++) this.shoot(f.x, f.y, at + (i - (f.angry ? 6 : 4)) * 0.17, 5.6, 9, 0.24, f.damage * 0.75, "foe", "seed");
    if (f.move === "summon") { const kinds = ACTS[this.stage!.act]!.foes; for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, s = { x: f.x, y: f.y }; this.go(s, Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0.3); this.addFoe({ ...s, foe: kinds[i % 2]!, pack: f.pack }, true); } }
    f.state = "rest"; f.t = this.bossRest(f);
  }

  /* ---------- areas and shots ---------- */
  field(x: number, y: number, r: number, life: number, damage: number, slow: number, look: Area["look"], heal = 0) { this.areas.push({ shape: "circle", x, y, angle: 0, r, width: 0, t: 0, wait: look === "rain" || look === "stones" ? 0.25 : 0, damage, by: "hero", from: 0, life, tick: 0, slow, look, heal, push: 0, done: false }); }
  private stepAreas(dt: number) {
    const h = this.hero;
    for (const a of this.areas) {
      if (a.done) continue;
      a.t += dt;
      if (a.t < a.wait) continue;
      if (!a.life) {
        a.done = true;
        if (a.by === "hero") { this.events.push({ k: "ground", x: a.x, y: a.y, r: a.r, by: "hero" }); for (const f of this.foes) if (!f.gone && inArea(a, f.x, f.y, f.r)) this.hitFoe(f, a.damage, a.stun ? { stun: a.stun } : null, true, false, !!a.stun); continue; }
        const from = this.foes.find(f => f.id === a.from) ?? null;
        if (a.damage && a.shape === "circle") this.events.push({ k: "ground", x: a.x, y: a.y, r: a.r, by: "foe" });
        if (a.damage) for (const o of this.allies) if (o.down <= 0 && inArea(a, o.x, o.y, 0.2)) hurtAlly(this, o, a.damage);
        // falling rocks and lightning do not choose sides
        if (a.look === "rock" || a.look === "bolt") for (const f of [...this.foes]) if (!f.gone && !f.boss && inArea(a, f.x, f.y, f.r)) this.hitFoe(f, a.damage * 1.5, { stun: 0.8 }, true, false, true);
        if (a.damage && inArea(a, h.x, h.y, 0.22) && this.hurtHero(a.damage, from) && a.push) this.go(h, Math.cos(Math.atan2(h.y - a.y, h.x - a.x)) * a.push, Math.sin(Math.atan2(h.y - a.y, h.x - a.x)) * a.push, 0.28);
        continue;
      }
      if (a.t > a.wait + a.life) { a.done = true; continue; }
      if ((a.tick -= dt) > 0) continue;
      a.tick = 0.5;
      if (a.look === "banner") { if (inArea(a, h.x, h.y, 0)) { h.rally = 0.7; this.heal(this.sheet.health * a.heal! * 0.5, false); } for (const o of this.allies) if (o.down <= 0 && inArea(a, o.x, o.y, 0)) { o.rally = 0.7; o.health = Math.min(o.max, o.health + o.max * a.heal!); } continue; }
      if (a.by === "foe") { if (inArea(a, h.x, h.y, 0)) this.hurtHero(a.damage, null); }
      else for (const f of this.foes) if (!f.gone && inArea(a, f.x, f.y, f.r)) this.hitFoe(f, a.damage, a.slow ? { slow: a.slow } : null, true, false, a.look === "stones");
    }
  }
  shoot(x: number, y: number, angle: number, speed: number, range: number, r: number, damage: number, by: Shot["by"], look: Shot["look"], pierce = false, push = 0, skill = false, splash = 0, ally = false) {
    this.shots.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r, left: range / speed, damage, by, pierce, hits: new Set(), look, push, skill, splash, ally, back: false, slow: 0, basic: false, done: false });
    this.events.push({ k: "shot", look });
  }
  private stepShots(dt: number) {
    const h = this.hero;
    for (const s of this.shots) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.left -= dt;
      if (s.left <= 0 && s.back) { s.back = false; s.left = 1.2; s.damage *= 1 + this.armPower / 100; s.hits.clear(); }
      if (s.look === "ring" && !s.back) { const a = Math.atan2(h.y - s.y, h.x - s.x), v = Math.hypot(s.vx, s.vy); s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; if (Math.hypot(h.x - s.x, h.y - s.y) < 0.4) { s.done = true; continue; } }
      if (s.left <= 0) { s.done = true; continue; }
      if (s.by === "foe") { if (Math.hypot(h.x - s.x, h.y - s.y) < s.r + 0.26 && h.safe <= 0) { s.done = true; this.hurtHero(s.damage, null); } for (const a of this.allies) if (!s.done && a.down <= 0 && Math.hypot(a.x - s.x, a.y - s.y) < s.r + 0.3) { s.done = true; hurtAlly(this, a, s.damage); } continue; }
      for (const f of this.foes) {
        if (f.gone || s.hits.has(f.id) || Math.hypot(f.x - s.x, f.y - s.y) > s.r + f.r) continue;
        s.hits.add(f.id); this.hitFoe(f, s.damage, s.push || s.slow ? { push: s.push, slow: s.slow } : null, s.skill, false, s.ally);
        if (s.basic && this.arm.id === "sling") for (const a of this.allies) if (a.down <= 0) a.health = Math.min(a.max, a.health + (a.max * this.armPower) / 100);
        if (s.splash) { for (const o of this.foes) if (o !== f && !o.gone && Math.hypot(o.x - s.x, o.y - s.y) < s.splash + o.r) this.hitFoe(o, s.damage * 0.7, null, true, false, true); this.events.push({ k: "ground", x: s.x, y: s.y, r: s.splash, by: "hero" }); }
        if (!s.skill && s.hits.size === 1 && s.look !== "thorn") this.gainVigor();
        if (!s.pierce) { s.done = true; break; }
      }
    }
  }

  /* ---------- goals and things ---------- */
  private progress() {
    const g = this.goal;
    if (g.done) return;
    if (++g.have >= g.need) { g.done = true; g.text = "The gate is open"; this.events.push({ k: "goal" }); }
  }
  /** The land joins in while there is a fight: sand gusts, falling rocks, lightning, arrows from the walls. Always shown first. */
  private stepHazards(dt: number) {
    if (!this.stage || !this.stage.act || (this.hazardWait -= dt) > 0) return;
    const h = this.hero, act = this.stage.act; this.hazardWait = 1;
    if (!this.foes.some(f => f.state !== "sleep" && Math.hypot(f.x - h.x, f.y - h.y) < 9)) return;
    this.hazardWait = 7 + this.rng() * 5; const damage = BALANCE.foeDamage * growth(this.level) * (1 + (this.level - 1) * BALANCE.foeDamageMore);
    const put = (a: Partial<Area> & Pick<Area, "shape" | "x" | "y" | "r" | "wait" | "look">) => this.areas.push({ angle: 0, width: 0, t: 0, damage, by: "foe", from: 0, life: 0, tick: 0, slow: 0, push: 0, done: false, ...a });
    const around = (d: number) => { const a = this.rng() * TAU, s = this.rng() * d; return { x: h.x + Math.cos(a) * s, y: h.y + Math.sin(a) * s }; };
    if (act === 1) { const angle = this.rng() * TAU; put({ shape: "line", x: h.x - Math.cos(angle) * 6, y: h.y - Math.sin(angle) * 6, angle, r: 12, width: 2.4, wait: 1.3, look: "warn", damage: damage * 0.6, push: 2 }); this.events.push({ k: "say", text: "A gust of sand!" }); }
    if (act === 2) for (let i = 0; i < 4; i++) put({ shape: "circle", ...around(4), r: 1.25, wait: 1.1 + i * 0.25, look: "rock" });
    if (act === 3) for (let i = 0; i < 3; i++) put({ shape: "circle", ...around(3.5), r: 1.4, wait: 1 + i * 0.4, look: "bolt" });
    if (act === 4) { const angle = this.rng() * TAU, s = around(1.5); for (let i = -2; i <= 2; i++) put({ shape: "circle", x: s.x + Math.cos(angle) * i * 1.7, y: s.y + Math.sin(angle) * i * 1.7, r: 0.95, wait: 1.2 + (i + 2) * 0.12, look: "warn", damage: damage * 0.8 }); }
  }
  private stepGoal(dt: number) {
    for (const t of this.map.things) if (t.type === "jar" && !t.used && Math.hypot(t.x - this.hero.x, t.y - this.hero.y) < 0.75) { t.used = true; this.events.push({ k: "open", x: t.x, y: t.y, type: "jar" }); if (this.rng() < 0.75) this.dropGold(t.x, t.y, 1.2); else if (this.rng() < 0.5) this.dropItem(t.x, t.y); }
    if (this.stage?.goal !== "waves" || this.goal.done) return;
    const { arena } = this.map;
    if (!this.wave && Math.hypot(this.hero.x - arena.x, this.hero.y - arena.y) > 4.5) return;
    if (this.wave && this.foes.length) return;
    if ((this.waveWait -= dt) > 0) return;
    if (this.wave) this.progress();
    if (this.goal.done) { for (let i = 0; i < 3; i++) this.dropItem(arena.x, arena.y, { least: i ? 1 : 2 }); return; }
    this.wave++; this.waveWait = 1.6; this.events.push({ k: "wave", n: this.wave });
    const kinds = ACTS[this.stage.act]!.foes, n = 5 + this.wave * 2 + this.stage.act;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + this.rng(), s = { x: arena.x, y: arena.y }; this.go(s, Math.cos(a) * (3 + this.rng() * 2.4), Math.sin(a) * (3 + this.rng() * 2.4), 0.3);
      this.addFoe({ ...s, foe: kinds[Math.floor(this.rng() * Math.min(kinds.length, 2 + this.wave))]!, pack: 1000 + this.wave, ...(this.wave >= 3 && i === 0 ? { trait: pick(Object.keys(TRAITS) as Trait[], this.rng) } : {}) }, true).t = 0.6 + this.rng();
    }
  }
  /** The thing the hero can use now. */
  nearby(): Thing | null {
    let best: Thing | null = null, d = 1.5;
    for (const t of this.map.things) if (!t.used && t.type !== "jar") { const far = Math.hypot(t.x - this.hero.x, t.y - this.hero.y); if (far < d) { d = far; best = t; } }
    return best;
  }
  use() {
    const t = this.nearby(), h = this.hero;
    if (!t || h.dead) return;
    const guards = this.foes.some(f => f.state !== "sleep" && Math.hypot(f.x - h.x, f.y - h.y) < 7 && this.sees(h, f));
    switch (t.type) {
      case "chest": this.openChest(t, 2, 1); break;
      case "well": t.used = true; h.health = this.sheet.health; h.vigor = BALANCE.vigorMax; h.potions = Math.max(h.potions, BALANCE.potions); this.events.push({ k: "open", x: t.x, y: t.y, type: "well" }, { k: "say", text: "Fresh water: health and potions refilled" }); break;
      case "cage": if (guards) { this.events.push({ k: "say", text: "Defeat the raiders nearby first" }); break; } t.used = true; this.events.push({ k: "open", x: t.x, y: t.y, type: "cage" }); this.join(); this.giveXp((BALANCE.xpBase + BALANCE.xpPerLevel * this.level) * 6); this.dropItem(t.x, t.y, { least: 1 }); this.progress(); break;
      case "wordchest": {
        if (guards) { this.events.push({ k: "say", text: "Defeat the raiders nearby first" }); break; }
        // words that were answered less often come first
        const word = shuffle(WORDS as Word[], this.rng).sort((a, b) => Math.min(3, this.profile.words[a.ar] ?? 0) - Math.min(3, this.profile.words[b.ar] ?? 0))[Math.floor(this.rng() * 12)]!;
        const others = shuffle(WORDS as Word[], this.rng).filter((o, i, all) => o.en !== word.en && o.pic !== word.pic && all.findIndex(x => x.en === o.en || x.pic === o.pic) === i).slice(0, 2);
        this.word = { word, thing: t }; this.paused = true; this.events.push({ k: "word", word, options: shuffle([word, ...others], this.rng) }); break;
      }
      case "exit": if (!this.goal.done) { this.events.push({ k: "say", text: this.goal.text }); break; } if (this.foes.some(f => f.captain && Math.hypot(f.x - t.x, f.y - t.y) < 9)) { this.events.push({ k: "say", text: "The captain guards this gate" }); break; } this.finish(); break;
      default: this.events.push({ k: "place", type: t.type });
    }
  }
  private openChest(t: Thing, items: number, least: 0 | 1 | 2) { t.used = true; this.events.push({ k: "open", x: t.x, y: t.y, type: t.type }); for (let i = 0; i < items; i++) this.dropItem(t.x, t.y, { least: i ? 0 : least }); for (let i = 0; i < 3; i++) this.dropGold(t.x, t.y, 2); }
  /** The answer at a word chest. Right: the best chest of the map. Wrong: still a small one. */
  answer(ar: string): boolean {
    const w = this.word; if (!w) return false;
    const right = ar === w.word.ar; this.word = null; this.paused = false;
    if (right) { this.profile.words[w.word.ar] = (this.profile.words[w.word.ar] ?? 0) + 1; this.openChest(w.thing, 3, 2); } else this.openChest(w.thing, 1, 0);
    return right;
  }
  private finish() {
    this.finished = true;
    const id = this.stage!.id; this.profile.cleared[id] = Math.max(this.profile.cleared[id] ?? 0, this.tier + 1);
    // what still lies on the ground comes along
    for (const d of this.drops) if (d.item) { this.found++; takeItem(this.profile, d.item); } else if (d.kind === "gold") { this.profile.gold += d.amount; this.gold += d.amount; }
    this.events.push({ k: "finish" });
  }
}
/** A leader uses the same body as a raider, with its own moves. */
const BOSS_BODY = (b: Boss): Foe => ({ id: b.id, art: b.id, name: b.name, ai: "melee", hp: 1, dmg: 1, speed: b.speed, r: 0.75, size: b.size, range: 2, wind: 1, rest: 1, weight: 0 });
