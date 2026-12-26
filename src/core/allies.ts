import { CALL } from "../content/calls";
import { LEADER } from "../content/heroes";
import { WAYFARERS } from "../content/wayfarers";
import { abilityTimes, starStrength, UNITS, waitTimes, type UnitKind } from "../content/units";
import { armCover } from "./arms";
import type { FoeState, Game } from "./game";
import type { Spot } from "./map";
import { teamOf } from "./merge";
import { clear, stepDown } from "./orders";
import { pick } from "./rng";
import { cure } from "./team";

/** A companion on the map. It never dies: knocked out, it rests a while and comes back. */
export interface AllyState { kind: UnitKind; star: number; x: number; y: number; face: 1 | -1; angle: number; health: number; max: number; down: number; state: "walk" | "wind" | "rest"; t: number; foe: number; wait: number; ready: number; flash: number; moving: boolean; rally: number; act: number; rush: { angle: number; t: number; hits: Set<number> } | null; /** Came for a whistle and leaves after so many seconds; the own team has none of this. */ guest?: number }
const REST = 12;
const leads = (g: Game) => (g.kind.id === "guide" ? LEADER : 1);
const healthOf = (g: Game, kind: UnitKind, star: number) => Math.round(g.sheet.health * kind.health * starStrength(star) * leads(g));
/** The team that was chosen, placed around the hero. Called again when the team changes. */
export function gather(g: Game) {
  if (g.ghost) return; const was = g.allies;
  g.allies = teamOf(g.profile).slice(0, g.room).map(({ kind, star }, i): AllyState => {
    const old = was.find(a => a.kind === kind && !a.guest), max = healthOf(g, kind, star); if (old) { old.health = Math.round((old.health / old.max) * max); old.max = max; old.star = star; return old; }
    const at = { x: g.hero.x, y: g.hero.y }, a = 2.4 + i * 1.5; g.go(at, Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.25);
    return { kind, star, ...at, face: 1, angle: 0, health: max, max, down: 0, state: "walk", t: 0, foe: 0, wait: 3, ready: 0, flash: 0, moving: false, rally: 0, act: 0, rush: null };
  }).concat(was.filter(a => a.guest && !teamOf(g.profile).some(t => t.kind === a.kind)));
}
/** The whistle: someone who is not in the team comes running, uses the ability soon and leaves again. Always behind the own team, so their numbers stay. */
export function callFriend(g: Game, star: number, time: number) {
  const mine = new Set(g.allies.map(a => a.kind.id)), act = g.stage?.act ?? 0, all = UNITS.filter(u => !mine.has(u.id)), kind = pick(all.filter(u => u.region <= act + 1), g.rng) ?? pick(all, g.rng); if (!kind) return;
  addGuest(g, kind, star, time, time); g.emit({ k: "say", text: `${kind.name} comes to help!` });
}
/** The lost traveler goes along with the player whose turn it is. Better companions come with later maps. */
export function joinTraveler(g: Game) { const kind = UNITS.find(u => u.id === WAYFARERS.lost.unit)!; addGuest(g, kind, Math.min(5, 2 + Math.floor((g.stage?.index ?? 0) / 8)), WAYFARERS.lost.stays, 0); }
function addGuest(g: Game, kind: UnitKind, star: number, time: number, rally: number) {
  const at = { x: g.hero.x, y: g.hero.y }, max = healthOf(g, kind, star); g.go(at, -Math.cos(g.hero.angle) * 1.4, -Math.sin(g.hero.angle) * 1.4, 0.25);
  g.allies = [...g.allies.filter(a => !a.guest), { kind, star, ...at, face: g.hero.face, angle: g.hero.angle, health: max, max, down: 0, state: "walk", t: 0, foe: 0, wait: 0, ready: 4, flash: 0, moving: false, rally, act: 0, rush: null, guest: time }];
}
export const powerOfAlly = (g: Game, a: AllyState) => g.sheet.damage * starStrength(a.star) * leads(g) * (a.rally > 0 ? 1.35 : 1);
export function hurtAlly(g: Game, a: AllyState, n: number) {
  if (a.down > 0 || a.rush) return;
  a.health -= n * 0.7 * armCover(g, a) * (1 - (g.sheet.garbs.get("sovereigncloak") ?? 0) / 100); a.flash = 0.12;
  if (a.health <= 0) { a.health = 0; a.down = REST; a.foe = 0; a.state = "walk"; g.emit({ k: "say", text: `${a.kind.name} needs a moment` }); }
}
export function stepAllies(g: Game, dt: number) {
  const h = g.hero, me = g.me, called = me.call > 0; me.call = Math.max(0, me.call - dt); me.callWait = Math.max(0, me.callWait - dt);
  if (g.allies.some(a => a.guest)) { for (const a of g.allies) if (a.guest) a.guest = Math.max(0.001, a.guest - dt); g.allies = g.allies.filter(a => !a.guest || (a.guest > 0.001 && a.down <= 0)); }
  g.allies.forEach((a, i) => {
    a.flash = Math.max(0, a.flash - dt); a.rally = Math.max(0, a.rally - dt); a.act = Math.max(0, a.act - dt); a.wait = Math.max(0, a.wait - dt); a.moving = false;
    if (a.down > 0) { if ((a.down -= dt * (g.sheet.garbs.get("sovereigncloak") ? 2 : 1)) <= 0) { a.health = a.max * 0.7; a.x = h.x; a.y = h.y; } return; }
    const far = Math.hypot(h.x - a.x, h.y - a.y);
    if (far > 13) { a.x = h.x; a.y = h.y; a.foe = 0; a.rush = null; }
    if (a.rush) {
      const r = a.rush, ok = g.go(a, Math.cos(r.angle) * 11 * dt, Math.sin(r.angle) * 11 * dt, 0.28); a.moving = true;
      for (const f of g.foes) if (!f.gone && !r.hits.has(f.id) && Math.hypot(f.x - a.x, f.y - a.y) < f.r + 1.1) { r.hits.add(f.id); g.hitFoe(f, powerOfAlly(g, a) * 2.4 * abilityTimes(a.star), { push: 1.3, stun: 0.6 }, true, false, true); }
      if ((r.t -= dt) <= 0 || !ok) a.rush = null;
      return;
    }
    // called: nothing matters but the way to the hero; close by they defend
    if (called && far > 1.5 + i * 0.5) { a.foe = 0; a.state = "walk"; a.angle = Math.atan2(h.y - a.y, h.x - a.x); turn(a); walk(g, a, h, dt, CALL.fast); return; }
    a.t -= dt;
    let f = g.foes.find(o => o.id === a.foe && !o.gone);
    if (f && Math.hypot(f.x - h.x, f.y - h.y) > 9) f = undefined;
    if (!f || (a.state === "walk" && a.t <= 0)) {
      // the raider the hero is told to attack comes first, then the nearest one that is awake
      const told = me.flockTime > 0 ? me.flock : g.order?.foe; const reach = called ? 2.5 : 8; let best = 8; f = undefined; a.t = 0.6;
      for (const o of g.foes) if (!o.gone && o.state !== "sleep" && Math.hypot(o.x - h.x, o.y - h.y) < reach) { const d = Math.hypot(o.x - a.x, o.y - a.y) - (o.id === told ? 3 : 0); if (d < best) { best = d; f = o; } }
    }
    a.foe = f?.id ?? 0;
    if (f && a.wait <= 0 && a.star >= 2 && (a.ready += dt) > 5) useAbility(g, i); // nobody told it to, so it helps by itself
    if (a.state === "wind") { if (a.t <= 0) { a.state = "rest"; a.t = a.kind.pace * 0.75; a.act = 0.2; if (f) strike(g, a, f); } return; }
    if (a.state === "rest" && a.t <= 0) a.state = "walk";
    if (f) {
      const d = Math.hypot(f.x - a.x, f.y - a.y), reach = a.kind.range + f.r; a.angle = Math.atan2(f.y - a.y, f.x - a.x); turn(a);
      if (d < reach && a.state === "walk" && g.sees(a, f)) { a.state = "wind"; a.t = a.kind.pace * 0.25; return; }
      if (a.state === "walk" && d > reach * 0.85) walk(g, a, f, dt); else if (a.kind.role === "Shooter" && d < 2) walk(g, a, { x: a.x * 2 - f.x, y: a.y * 2 - f.y }, dt);
      return;
    }
    a.health = Math.min(a.max, a.health + a.max * 0.06 * dt);
    if (far > 1.7 + i * 0.75) { a.angle = Math.atan2(h.y - a.y, h.x - a.x); turn(a); walk(g, a, h, dt, far > 5 ? 1.35 : 1); }
  });
}
function turn(a: AllyState) { const side = Math.cos(a.angle) - Math.sin(a.angle); if (Math.abs(side) > 0.12) a.face = side > 0 ? 1 : -1; }
function walk(g: Game, a: AllyState, to: Spot, dt: number, fast = 1) {
  const next = clear(g, a, to) ? to : stepDown(g, a, g.flow, g.hero) ?? to; let dx = next.x - a.x, dy = next.y - a.y; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
  for (const o of g.allies) if (o !== a && o.down <= 0) { const ox = a.x - o.x, oy = a.y - o.y, d = Math.hypot(ox, oy); if (d < 0.9 && d > 0.01) { dx += (ox / d) * (0.9 - d) * 1.6; dy += (oy / d) * (0.9 - d) * 1.6; } }
  const v = a.kind.speed * fast * dt; a.moving = g.go(a, dx * v, dy * v, 0.25);
}
function strike(g: Game, a: AllyState, f: FoeState) {
  const n = powerOfAlly(g, a) * a.kind.hit;
  if (a.kind.range > 3) { g.shoot(a.x, a.y, Math.atan2(f.y - a.y, f.x - a.x), 13, a.kind.range + 2, 0.3, n, "hero", a.kind.id === "falconer" || a.kind.id === "crossbow" ? "arrow" : "stone", false, 0, true, a.kind.splash ?? 0, true); return; }
  if (Math.hypot(f.x - a.x, f.y - a.y) > a.kind.range + f.r + 0.6) return;
  for (const o of g.foes) if (!o.gone && (o === f || (a.kind.splash && Math.hypot(o.x - f.x, o.y - f.y) < a.kind.splash + o.r))) g.hitFoe(o, n, a.kind.role === "Guard" ? { push: 0.25 } : null, false, false, true);
}
/** The special move of a companion, from two stars on. */
export function useAbility(g: Game, i: number): boolean {
  const a = g.allies[i]; if (!a || a.star < 2 || a.wait > 0 || a.down > 0 || a.rush || !g.stage) return false;
  const power = powerOfAlly(g, a) * abilityTimes(a.star), told = g.me.flockTime > 0 ? g.me.flock : g.order?.foe, near = g.foes.filter(f => !f.gone && f.state !== "sleep" && Math.hypot(f.x - a.x, f.y - a.y) < 9).sort((x, y) => Number(y.id === told) - Number(x.id === told) || Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y)), f = near[0];
  if (!f && a.kind.ability !== "water") return false;
  const angle = f ? Math.atan2(f.y - a.y, f.x - a.x) : 0, ring = (r: number, n: number, k: { stun?: number; push?: number }) => { for (const o of [...g.foes]) if (!o.gone && Math.hypot(o.x - a.x, o.y - a.y) < r + o.r) g.hitFoe(o, power * n, k, true, false, true); g.emit({ k: "ground", x: a.x, y: a.y, r, by: "hero" }); };
  a.wait = a.kind.cooldown * waitTimes(a.star); a.ready = 0; a.act = 0.35; a.angle = angle; if (f) turn(a);
  g.emit({ k: "ability", x: a.x, y: a.y, name: a.kind.abilityName });
  switch (a.kind.ability) {
    case "stones": g.field(f!.x, f!.y, 2.2, 3, power * 0.42, 0.4, "stones"); break;
    case "water": { const part = 0.22 * abilityTimes(a.star); cure(g); g.heal(g.sheet.health * part); for (const o of g.allies) if (o.down <= 0) o.health = Math.min(o.max, o.health + o.max * part); break; }
    case "whirl": ring(2.4, 1.5, { push: 0.3 }); break;
    case "cannon": g.addArea({ shape: "circle", x: f!.x, y: f!.y, angle: 0, r: 2.3, width: 0, t: 0, wait: 0.5, damage: power * 3, by: "hero", from: 0, life: 0, tick: 0, slow: 0, look: "sand", push: 0, stun: 1.1 }); break;
    case "swoop": { let last: Spot = a; for (const o of near.slice(0, 6)) { g.emit({ k: "chain", from: { x: last.x, y: last.y }, to: { x: o.x, y: o.y }, color: "#d9b06a" }); last = o; g.hitFoe(o, power * 1.35, null, true, false, true); } break; }
    case "wall": ring(3, 0.8, { push: 0.4 }); for (const o of near) if (!o.boss) { o.taunt = 5; o.taunter = a.kind.id; o.mark = g.me.id; } a.health = Math.min(a.max, a.health + a.max * 0.35); break;
    case "volley": for (let n = -3; n <= 3; n++) g.shoot(a.x, a.y, angle + n * 0.13, 15, 9, 0.35, power * 0.95, "hero", "arrow", true, 0.3, true, 0, true); break;
    case "pounce": { const o = [...near].sort((x, y) => y.health - x.health)[0]!, d = Math.hypot(o.x - a.x, o.y - a.y), to = Math.atan2(o.y - a.y, o.x - a.x); g.emit({ k: "chain", from: { x: a.x, y: a.y }, to: { x: o.x, y: o.y }, color: "#ffffff" }); g.go(a, Math.cos(to) * Math.max(0, d - o.r - 0.5), Math.sin(to) * Math.max(0, d - o.r - 0.5), 0.25); g.hitFoe(o, power * 3.4, { stun: 1.4 }, true, false, true); break; }
    case "roar": ring(3.7, 1.3, { stun: 1.4 }); break;
    case "stampede": a.rush = { angle, t: 0.75, hits: new Set() }; break;
  }
  return true;
}
