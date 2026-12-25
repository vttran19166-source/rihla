import { BIG } from "../content/balance";
import type { Skill } from "../content/heroes";
import type { FoeState, Game, Shot } from "./game";
import { tileAt, walkable, type Spot } from "./map";
import type { Player } from "./player";

/** The big moment of a weapon: something the player does fills it, and then one attack does far more than usual. Only some types have one; `big` in content/weapons.ts names it and says how.
 *  arms.ts calls these at the same moments as the passives. `g.me` is always the player it is about. How full it is (`load`, 0 to 1) is shown on the ground around the hero. */
const TAU = Math.PI * 2;
const calm = { angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 } as const;
const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
const around = (g: Game, at: Spot, r: number, not?: FoeState) => g.foes.filter(f => f !== not && !f.gone && !f.hidden && far(f, at) < r + f.r);
/** Rarer weapons have a stronger moment, as with the passive. */
const strength = (g: Game) => (g.me.arm.value ? g.armPower / g.me.arm.value : 1);

/** Something was done that fills it. */
function fill(g: Game, part: number) {
  const p = g.me; if (g.ghost || !p.arm.big || p.plain) return; const was = p.load; p.load = Math.min(1, p.load + part); p.loadLeft = BIG.stays;
  if (was < 1 && p.load >= 1) g.emit({ k: "ready", x: g.hero.x, y: g.hero.y });
}
function show(g: Game, at: Spot, angle: number, r: number) { if (!g.ghost) g.emit({ k: "big", x: at.x, y: at.y, angle, r }); }
const spend = (p: Player) => { p.load = 0; };
/** Hits everyone around a place. */
function sweep(g: Game, at: Spot, r: number, damage: number, k: Partial<Skill>, not?: FoeState) { for (const f of around(g, at, r, not)) g.hitFoe(f, damage, k, true, true); }

/** Whether this attack is the one that lets it out. */
export function lets(p: Player, k: Skill): boolean {
  if (p.load < 1 || p.plain) return false; const last = k === p.steps.at(-1);
  switch (p.arm.id) { case "gust": case "needle": case "great": case "spear": case "crossbow": case "buckler": case "longknife": case "tower": return last; case "greatbow": return true; default: return false; }
}
const REACH: Partial<Record<string, number>> = { needle: 1.7, spear: 1.7, longknife: 1.9, tower: 1.7, greatbow: 1.2 };
export const bigReach = (p: Player, k: Skill) => (lets(p, k) ? REACH[p.arm.id] ?? 1 : 1);

/** A swing begins to land. Gives extra damage, what else the hits do, and how much wider they are. */
export function bigSwing(g: Game, k: Skill, damage: number, angle: number, range: number): { power: number; extra: Partial<Skill>; wide: number } {
  const p = g.me, h = g.hero, s = strength(g), none = { power: 0, extra: {}, wide: 1 }; if (p.plain) return none;
  if (p.arm.id === "twin" && p.frenzy > 0) g.addArea({ ...calm, shape: "cone", x: h.x, y: h.y, angle, r: Math.max(1.7, range), width: Math.max(0.95, k.angle ?? 0), wait: 0.09, damage: damage * BIG.twin * s, look: "sand" });
  // red hot: burning ground, and sparks for the nearest
  if (p.arm.id === "forge" && p.frenzy > 0) { const d = range * 0.75, at = { x: h.x + Math.cos(angle) * d, y: h.y + Math.sin(angle) * d }; g.field(at.x, at.y, 1.5, 2, damage * BIG.hotGround * s, 0, "fire"); for (const f of around(g, h, 6).sort((a, b) => far(a, h) - far(b, h)).slice(0, 3)) g.shoot(h.x, h.y, Math.atan2(f.y - h.y, f.x - h.x), 13, 6.5, 0.3, damage * BIG.hotSpark * s, "hero", "seed", false, 0, true); }
  if (p.arm.id === "daggers" && p.switched && g.time - p.lastBig > BIG.again) {
    p.lastBig = g.time; show(g, h, angle, 1.8);
    if (p.nearSteps.includes(k)) { sweep(g, h, 2.1, damage * BIG.daggers * s, { stun: 0.6 }); h.safe = Math.max(h.safe, 0.35); }
    else for (const a of [-0.3, -0.15, 0.15, 0.3]) g.shoot(h.x, h.y, angle + a, 16, range, 0.3, damage * BIG.daggers * 0.7 * s, "hero", "arrow", true, 0, true);
    return none;
  }
  if (!lets(p, k)) return none;
  spend(p); p.lastBig = g.time; show(g, h, angle, range);
  switch (p.arm.id) {
    case "gust": for (let i = 0; i < 12; i++) { g.shoot(h.x, h.y, angle + (i / 12) * TAU, 10, 5.5, 0.7, damage * BIG.storm * 0.5 * s, "hero", "gust", true, 1.3, true); } return none;
    case "needle": return { power: BIG.needle * s, extra: { stun: 0.9 }, wide: 1.6 };
    case "great": return { power: BIG.great * s, extra: { stun: 1.6, push: 0.9 }, wide: 1.5 };
    case "spear": for (const a of g.allies) if (a.down <= 0) a.rally = Math.max(a.rally, 3); return { power: BIG.spear * s, extra: { stun: 0.8 }, wide: 1.7 };
    case "crossbow": p.loaded = true; return { power: BIG.crossbow * s, extra: {}, wide: 1 };
    case "greatbow": p.loaded = true; p.stance = 0; return { power: BIG.greatbow * s, extra: {}, wide: 1 };
    case "buckler": sweep(g, h, 2.8, damage * BIG.buckler * s, { stun: 1.2, push: 0.5 }); h.safe = Math.max(h.safe, 0.8); return { power: BIG.buckler * s, extra: { stun: 1.2 }, wide: 1.3 };
    case "longknife": h.safe = Math.max(h.safe, 0.6); return { power: BIG.longknife * s, extra: {}, wide: 1.5 };
    case "tower": for (const q of g.standing()) if (q === p || far(q.hero, h) < 5) g.each(() => { g.hero.shell = Math.max(g.hero.shell, g.sheet.health * BIG.towerShell); }, [q]); for (const a of g.allies) if (a.down <= 0) a.health = Math.min(a.max, a.health + a.max * BIG.towerShell); h.safe = Math.max(h.safe, 0.5); return { power: BIG.tower * s, extra: { push: 1.4, stun: 1.3 }, wide: 1.5 };
  }
  return none;
}
/** A shot of a basic attack leaves the weapon. */
export function bigShot(g: Game, s: Shot) {
  if (!g.me.loaded) return; g.me.loaded = false; s.pierce = true; s.r *= 1.8; s.look = "heavy"; if (g.arm.id === "greatbow") s.push = Math.max(s.push, 1.2); else s.breaks = true;
}
/** That shot has just hit a raider: the bolt of the crossbow breaks, and its pieces fly on. */
export function bigPassed(g: Game, s: Shot) {
  if (!s.breaks) return; s.breaks = false; const a = Math.atan2(s.vy, s.vx); g.emit({ k: "ground", x: s.x, y: s.y, r: 1.2, by: "hero" });
  for (let i = -2; i <= 2; i++) { g.shoot(s.x, s.y, a + i * 0.32, 14, 5, 0.32, s.damage * BIG.splinter, "hero", "heavy", true, 0.3, true); if (!g.ghost) for (const id of s.hits) g.shots.at(-1)!.hits.add(id); }
}
/** The long split of the pick on a raider with three cracks. */
export const shatters = (p: Player, f: FoeState) => !p.plain && f.crack >= 3 && f.crackTime > 0 && p.hero.cast?.skill === p.steps.at(-1);
/** How much harder a hit lands. */
export function bigTimes(g: Game, f: FoeState): number {
  if (g.me.plain) return 1; const k = g.hero.cast?.skill, s = strength(g);
  if (g.arm.id === "pick" && shatters(g.me, f)) return 1 + BIG.pick * s;
  if (g.arm.id === "knives" && f.nailed > 0 && k && g.me.nearSteps.includes(k)) return 1 + BIG.knives * s;
  return 1;
}
/** A hit of a basic attack has done its damage. amount: before armor and luck. breaks: the pick breaks it open. */
export function bigHit(g: Game, f: FoeState, amount: number, breaks: boolean) {
  const p = g.me, h = g.hero, k = h.cast?.skill, base = g.sheet.damage, s = strength(g); if (p.plain) return;
  const angle = Math.atan2(f.y - h.y, f.x - h.x), once = p.filled !== p.blows; p.filled = p.blows;
  switch (p.arm.id) {
    // what one attack hits counts once, so a crowd does not fill it at a stroke
    case "twin": if (once && p.frenzy <= 0) { fill(g, 1 / 14); if (p.load >= 1) { p.frenzy = BIG.frenzy; p.lastBig = g.time; show(g, h, angle, 2); } } break;
    case "gust": if (once) fill(g, 1 / 9); break;
    case "forge": if (once && p.frenzy <= 0) { fill(g, 1 / 7); if (p.load >= 1) { p.frenzy = BIG.hot; p.lastBig = g.time; show(g, h, angle, 2); } } break;
    case "needle": if (p.spot === f.id && p.needled !== f.id) { p.needled = f.id; p.load = 0; } if (p.needled === f.id) fill(g, 1 / 10); break;
    case "great": if (once) fill(g, 1 / 9); break;
    case "axe": if (once) fill(g, 1 / 11); break;
    case "spear": if (once && k && far(f, h) - f.r > (k.range ?? 2) * 0.5) fill(g, 1 / 5); break;
    case "crossbow": if (once) fill(g, 1 / 5); break;
    case "greatbow": if (!p.plain && once) { p.load = 0; fill(g, p.stance / 4); } break;
    case "buckler": if (once) fill(g, 1 / 14); break;
    case "longknife": if (once) fill(g, 1 / 10); break;
    case "tower": if (once) fill(g, 1 / 8); break;
    case "pick": {
      if (breaks) { f.crack = 0; f.crackTime = 0; f.cracked = false; spend(p); if (g.time > p.lastBig) { p.lastBig = g.time; show(g, f, angle, 2.6); } else g.emit({ k: "ground", x: f.x, y: f.y, r: 1.2, by: "hero" }); sweep(g, f, 2.6, base * BIG.pickAround * s, { stun: 0.8 }, f); }
      else { p.load = 0; fill(g, Math.min(3, f.crack) / 3); }
      break;
    }
    case "knives": {
      if (k && p.nearSteps.includes(k)) { if (f.nailed > 0) { f.nailed = 0; spend(p); show(g, f, angle, 1.4); } break; }
      f.pins++; p.load = 0; fill(g, Math.min(1, f.pins / 6));
      if (f.pins >= 6) { f.pins = 0; f.nailed = f.boss ? 4 : 2.5; f.stun = f.boss ? f.stun : Math.max(f.stun, 1.6); g.emit({ k: "guard", x: f.x, y: f.y, text: "Nailed!" }); }
      break;
    }
    case "ram": {
      if (g.time - p.lastBig < BIG.again) break; const at = { x: f.x + Math.cos(angle) * (f.r + 0.7), y: f.y + Math.sin(angle) * (f.r + 0.7) }, behind = g.foes.filter(o => o !== f && !o.gone && !o.hidden && far(o, at) < o.r + 0.6);
      if (!behind.length && walkable(tileAt(g.map, at.x, at.y))) break;
      p.lastBig = g.time; show(g, f, angle, 1.8); sweep(g, at, 1.4, amount * BIG.ram * s, { stun: 1.4, push: 0.6 }); break;
    }
  }
}
/** A raider has fallen. */
export function bigDefeat(g: Game) { const id = g.arm.id; if (id === "axe") fill(g, 0.2); if (id === "longknife") fill(g, 1); }
/** Someone strikes the hero. True when the shield caught it. */
export function bigGuard(g: Game): boolean {
  const p = g.me, h = g.hero, s = strength(g); if (p.plain) return false;
  if (p.arm.id === "mace" && p.load >= 1) { spend(p); p.lastBig = g.time; h.safe = 0.5; g.emit({ k: "blocked", x: h.x, y: h.y }); show(g, h, h.angle, 2.8); sweep(g, h, 2.8, g.sheet.damage * BIG.mace * s, { stun: 1.1, push: 0.9 }); return true; }
  return false;
}
/** The hero has been hurt. part: of the full health. */
export function bigHurt(g: Game, part: number) { const id = g.arm.id; if (id === "great") fill(g, part * 3); if (id === "tower") fill(g, 0.25); }
/** The buckler has caught a hit. */
export const bigCaught = (g: Game) => { if (g.arm.id === "buckler") fill(g, 0.5); };
/** How fast the hero walks during its own attacks, if faster than usual. */
export const bigPace = (p: Player) => ((p.frenzy > 0 && p.arm.id === "twin") || p.whirl > 0 ? 0.95 : 0);

/** Every step, for the hero. */
export function bigStep(g: Game, dt: number) {
  const p = g.me, h = g.hero; if (!p.arm.big || h.dead || g.ghost) { if (!p.arm.big || h.dead) { p.load = 0; p.frenzy = p.whirl = 0; } return; }
  if (p.arm.id === "mace") { fill(g, dt / BIG.shieldTime); return; }
  if (p.frenzy > 0) { p.frenzy = Math.max(0, p.frenzy - dt); p.load = p.frenzy / (p.arm.id === "forge" ? BIG.hot : BIG.frenzy); return; }
  if (p.arm.id === "axe") {
    if (p.load >= 1 && p.whirl <= 0 && g.target(3)) { p.whirl = BIG.whirl; p.whirlWait = 0; p.lastBig = g.time; show(g, h, h.angle, 2.6); }
    if (p.whirl > 0) {
      p.whirl = Math.max(0, p.whirl - dt); p.load = p.whirl / BIG.whirl;
      if ((p.whirlWait -= dt) <= 0) { p.whirlWait = 0.25; h.angle = (h.angle + 2.1) % TAU; sweep(g, h, 2.5, g.sheet.damage * BIG.axe * strength(g), { push: -0.15 }); g.emit({ k: "edge", e: -1, x: h.x, y: h.y, angle: h.angle }); }
      return;
    }
  }
  if (p.load > 0 && (p.loadLeft -= dt) <= 0) p.load = 0;
}
/** Marks on a raider fade. */
export function bigFoe(f: FoeState, dt: number) { f.nailed = Math.max(0, f.nailed - dt); }
