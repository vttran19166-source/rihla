/** What only one kind of raider does. The seven basic ways to fight are in core/game.ts; here is the trick on top, one for each entry of Trick. */
import { MOVES } from "../content/foes";
import { BODY, angleGap, type Area, type FoeState, type Game, type Shot } from "./game";
import { throughSkin } from "./lure";
import { ail } from "./team";
import type { Spot } from "./map";

const TAU = Math.PI * 2;
const toward = (a: Spot, b: Spot) => Math.atan2(b.y - a.y, b.x - a.x);
export const calm = { angle: 0, width: 0, t: 0, by: "foe", from: 0, life: 0, tick: 0, slow: 0, push: 0, look: "warn" } as const;
/** A place on the ground that slows heroes. It does not hurt. */
export const puddle = (g: Game, x: number, y: number, r = 1.1, life = 4.5) => { if (g.areas.filter(a => a.look === "juice").length < 24) g.addArea({ ...calm, shape: "circle", x, y, r, wait: 0.15, life, damage: 0, look: "juice" }); };
/** A place that burns for a while. */
export const hotSpot = (g: Game, f: { x: number; y: number }, damage: number, r = 0.8, life = 2.6, wait = 0.35) => g.addArea({ ...calm, shape: "circle", x: f.x, y: f.y, r, wait, life, damage, look: "oil" });
const text = (g: Game, f: FoeState, name: string) => g.emit({ k: "ability", x: f.x, y: f.y, name, foe: f.id });
/** How far something can run before a wall stops it. */
export function wayAhead(g: Game, f: Spot, angle: number, most: number) { const at = { x: f.x, y: f.y }; let r = 0; while (r < most) { const x = at.x, y = at.y; g.go(at, Math.cos(angle) * 0.25, Math.sin(angle) * 0.25, BODY); if (Math.hypot(at.x - x, at.y - y) < 0.1) break; r += 0.25; } return Math.max(1.2, r); }
/** The next group that still sleeps, for a raider that calls. */
function nextPack(g: Game, f: FoeState) { let best: FoeState | null = null, near = 19; for (const o of g.foes) { if (o.gone || o.state !== "sleep" || o.boss || o.captain || o.pack === f.pack) continue; const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < near) { near = d; best = o; } } return best; }

/** How much of a hit gets through because of a trick. */
export function tricky(g: Game, f: FoeState, ally: boolean): number {
  if (f.boss) return throughSkin(g, f);
  switch (f.def.trick) {
    // the shield points one way only; companions hit it from any side
    case "shield": if (f.guard > 0 && !ally && f.stun <= 0 && angleGap(toward(f, g.hero), f.look) > 1.2) { f.act = "behind"; return 1.3; } return 1;
    case "shell": return f.bare ? 1.35 : 1;
    case "wild": return f.bare ? 1.3 : 0.9;
    default: return 1;
  }
}
/** The guard is broken: dizzy for a moment, a leader with a rind for longer. */
export function softened(g: Game, f: FoeState) {
  f.guard = 0; f.bare = true; const melon = f.boss?.id === "boss0"; f.stun = Math.max(f.stun, melon ? 1.5 : 1.1);
  g.emit({ k: "guard", x: f.x, y: f.y, ...(melon ? { text: "The rind is cracked!" } : f.def.trick === "shell" ? { text: "Cracked!" } : {}) });
  if (melon) for (let i = 0; i < 6; i++) puddle(g, f.x + Math.cos((i / 6) * TAU) * 2.4, f.y + Math.sin((i / 6) * TAU) * 2.4);
}

/** Half beaten, the melon grows a second rind. */
export function harden(g: Game, f: FoeState) { f.guard = f.max * 0.08; f.bare = false; g.emit({ k: "guard", x: f.x, y: f.y, text: "A new rind!" }); }

/** Seconds that a hop is in the air. */
export const HOP = 0.32;
/** Throwers with a shield in their group stay behind it. True: it is on its way there. */
export function takeCover(g: Game, f: FoeState, dt: number, h: Spot, pace: number): boolean {
  let best: FoeState | null = null, near = 6;
  for (const o of g.foes) if (o.pack === f.pack && !o.gone && o.guard > 0 && !o.boss && o.def.ai !== "shoot" && o.state !== "sleep") { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < near) { near = d; best = o; } }
  if (!best) return false; const a = toward(h, best), x = best.x + Math.cos(a) * 1.5 - f.x, y = best.y + Math.sin(a) * 1.5 - f.y, d = Math.hypot(x, y); if (d < 0.5) return true;
  const v = Math.min(d, f.speed * pace * dt); f.moving = g.go(f, (x / d) * v, (y / d) * v, BODY); return true;
}
/** Every step of an awake raider. True: it is busy with its trick. */
export function stepTrick(g: Game, f: FoeState, dt: number, h: Spot, far: number, pace: number): boolean {
  const trick = f.def.trick; if (f.cool > 0 && !f.boss) f.cool -= dt;
  if (trick === "shield" && f.state !== "wind") { const to = toward(f, h), gap = ((to - f.look + Math.PI) % TAU + TAU) % TAU - Math.PI, most = 2.1 * dt * pace; f.look += Math.max(-most, Math.min(most, gap)); }
  if (trick === "pop" && !f.bare && f.health < f.max / 2) { f.bare = true; text(g, f, "Pop!"); for (let i = 0; i < 10; i++) g.shoot(f.x, f.y, (i / 10) * TAU + f.id, 4.4, 5, 0.2, f.damage * 0.45, "foe", "corn"); }
  if (trick === "wild" && !f.bare && f.health < f.max / 2) { f.bare = f.angry = true; f.stun = 0.7; g.emit({ k: "guard", x: f.x, y: f.y, text: "Armor off!" }); return true; }
  // under the ground: follows, then shows where it comes up
  if (f.hidden && f.state === "walk") {
    if ((f.n -= dt) > 0 && far > 0.5) { g.chase(f, dt, f.boss ? 2.6 : 2.9, far, h); return true; }
    f.state = "wind"; f.t = f.boss ? MOVES.burrow!.wait : 0.95; f.n = 0; g.warn(f, { shape: "circle", r: f.boss ? 2.7 : 1.8, damage: f.damage * (f.boss ? 1.3 : 1), push: 1 }); return true;
  }
  // in the air: the circle on the ground does the hurting
  if (f.act === "hop" && f.state === "dash") { const k = Math.min(1, dt / Math.max(dt, f.t + dt)); g.go(f, (f.leapX - f.x) * k, (f.leapY - f.y) * k, BODY); f.moving = true; if (f.t <= 0) { f.state = "rest"; f.t = f.def.rest; f.act = ""; } return true; }
  if (f.state !== "walk" || f.boss) return false;
  if (trick === "hop" && f.cool <= 0 && far > 2.2 && far < 5 && g.mayStrike() && g.sees(f, h)) { f.cool = 6; f.act = "hop"; f.state = "wind"; f.t = 0.7; f.angle = toward(f, h); f.leapX = h.x; f.leapY = h.y; g.warn(f, { shape: "circle", x: h.x, y: h.y, r: 0.95, wait: f.t + HOP }); return true; }
  if (trick === "dig" && f.cool <= 0 && far > 2.4 && far < 8) { f.hidden = true; f.n = 2; f.cool = 8; g.emit({ k: "ground", x: f.x, y: f.y, r: 1, by: "foe" }); return true; }
  if (trick === "roll" && f.cool <= 0 && far > 2.2 && far < 6.5 && g.sees(f, h)) { f.cool = 6; f.act = "roll"; f.state = "wind"; f.t = 0.8; f.angle = toward(f, h); g.warn(f, { shape: "line", r: wayAhead(g, f, f.angle, 9), width: f.r * 2 + 0.2, damage: 0 }); return true; }
  if (trick === "call" && !f.n && far < 8 && g.sees(f, h)) {
    // one of a group is enough
    for (const o of g.foes) if (o.pack === f.pack && o.def.trick === "call") o.n = 1;
    if (!nextPack(g, f)) return false;
    f.act = "call"; f.state = "wind"; f.t = 1.7; f.angle = toward(f, h); text(g, f, "Calls for help!"); return true;
  }
  return false;
}
/** The start of an attack. True: the trick shows its own warning. */
export function windTrick(g: Game, f: FoeState, angle: number): boolean {
  if (f.def.trick === "crash") { g.warn(f, { shape: "line", r: wayAhead(g, f, angle, 9), width: f.r * 2 + 0.2, damage: 0 }); return true; }
  if (f.def.trick === "fling") { g.warn(f, { shape: "circle", r: f.def.range + f.r * 0.6, push: 3.2 }); return true; }
  if (f.def.trick === "combo") { f.n = 0; return false; }
  if (f.def.trick === "arrows") { f.n = 0; const h = g.prey(f); if (Math.hypot(h.x - f.x, h.y - f.y) < 5) { f.pushX = -Math.cos(angle) * 11; f.pushY = -Math.sin(angle) * 11; } return true; }
  return false;
}
/** The moment of the attack. True: the trick did it all. */
export function strikeTrick(g: Game, f: FoeState): boolean {
  const { trick, range, rest } = f.def, h = g.prey(f), done = (t = rest) => { f.state = "rest"; f.t = t; f.act = ""; return true; };
  if (f.hidden) { f.hidden = false; return done(); }
  if (f.act === "call") { const o = nextPack(g, f); if (o) { g.wake(o); text(g, f, "Help is coming!"); } return done(0.3); }
  if (f.act === "hop") { f.state = "dash"; f.t = HOP; return true; }
  if (f.def.gait === "dart") { f.pushX = -Math.cos(f.angle) * 9; f.pushY = -Math.sin(f.angle) * 9; }
  if (f.act === "roll") { f.state = "dash"; f.t = 2.3; f.hitHero = false; return true; }
  switch (trick) {
    case "ring": g.addArea({ ...calm, shape: "ring", x: f.x, y: f.y, r: 3.7, width: 1.6, wait: 0.8, damage: f.damage * 0.72, from: f.id }); return false;
    case "lob": {
      // lands where the hero is going, from the second region on
      const k = g.hero.moving && g.stage!.act && !("ally" in h) ? 0.6 * g.kind.speed : 0;
      g.addArea({ ...calm, shape: "circle", x: h.x + Math.cos(g.hero.angle) * k, y: h.y + Math.sin(g.hero.angle) * k, r: 1.2, wait: 1, damage: f.damage, look: "fruit" }); return done();
    }
    case "fan": for (let i = -2; i < 3; i++) g.shoot(f.x, f.y, f.angle + i * 0.3, 5.4, range + 2, 0.2, f.damage * 0.7, "foe", "seed"); return done();
    case "storm": for (let i = 0; i < 3; i++) { const a = g.rng() * TAU, d = i ? 1.2 + g.rng() * 1.6 : 0; g.addArea({ ...calm, shape: "circle", x: h.x + Math.cos(a) * d, y: h.y + Math.sin(a) * d, r: 1.15, wait: 0.95 + i * 0.3, damage: f.damage * 0.72, look: "bolt" }); } return false;
    case "combo":
      if (++f.n > 2) return done();
      f.angle = toward(f, h); f.state = "wind"; f.t = 0.36; g.go(f, Math.cos(f.angle) * 0.35, Math.sin(f.angle) * 0.35, BODY); g.warn(f, { shape: "cone", r: range + f.r, width: f.n === 2 ? 1.05 : 0.75 }); return true;
    case "arrows":
      g.shoot(f.x, f.y, g.lead(f, h), 7, range + 3, 0.2, f.damage * 0.46, "foe", "arrow"); if (++f.n > 2) return done(1.9);
      f.state = "wind"; f.t = 0.24; return true;
    default: return false;
  }
}

/** One step of a charge or a roll. False: something solid stopped it. */
export function dashStep(g: Game, f: FoeState, dt: number): boolean {
  const rolls = f.act === "roll", v = (rolls ? (f.boss ? 8.5 : 7) : 11) * dt, dx = Math.cos(f.angle) * v, dy = Math.sin(f.angle) * v, x = f.x, y = f.y;
  if (!rolls) { const ok = g.go(f, dx, dy, BODY); if (f.boss?.id === "boss3" && (f.oil -= dt) <= 0) { f.oil = 0.1; hotSpot(g, f, f.damage * 0.3, 0.75, 2.2); } return f.def.trick === "crash" ? Math.hypot(f.x - x, f.y - y) > v * 0.4 : ok; }
  // off the walls like a ball; every turn it can hit again
  g.go(f, dx, 0, BODY); const flipX = Math.abs(dx) > 0.01 && Math.abs(f.x - x) < Math.abs(dx) * 0.4; g.go(f, 0, dy, BODY); const flipY = Math.abs(dy) > 0.01 && Math.abs(f.y - y) < Math.abs(dy) * 0.4;
  if (flipX || flipY) { f.angle = Math.atan2(flipY ? -dy : dy, flipX ? -dx : dx) + (g.rng() - 0.5) * 0.3; f.hitHero = false; if (f.boss) puddle(g, f.x, f.y, 1.3); }
  const side = Math.cos(f.angle) - Math.sin(f.angle); if (Math.abs(side) > 0.1) f.face = side > 0 ? 1 : -1;
  return true;
}
/** The charge is over. */
export function afterDash(g: Game, f: FoeState, ok: boolean) {
  f.act = "";
  if (f.def.trick === "crash" && !ok) { f.stun = Math.max(f.stun, 2); g.emit({ k: "ground", x: f.x, y: f.y, r: 0.8, by: "hero" }); text(g, f, "Dizzy!"); }
  if (f.def.trick === "twice") { if (f.n++) f.n = 0; else { f.state = "wind"; f.t = 0.45; f.angle = toward(f, g.prey(f)); g.warn(f, { shape: "line", r: f.def.range + 0.8, width: f.r * 2 + 0.2, damage: 0 }); } }
  if (f.def.trick === "rocks") for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + g.rng(), d = 1.7 + g.rng(); g.addArea({ ...calm, shape: "circle", x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, r: 1, wait: 0.85 + i * 0.15, damage: f.damage * 0.72, look: "rock" }); }
}
/** A raider hit the hero whose turn it is. */
export function onHeroHit(g: Game, f: FoeState) {
  ail(g, f);
  if (f.def.trick !== "thief" || f.loot || f.gone) return;
  const gold = Math.min(g.profile.gold, Math.round(8 + g.level * 2.5)); if (gold < 1) return;
  g.profile.gold -= gold; g.me.gold -= gold; f.loot = { gold, owner: g.me.id }; f.run = 7; f.state = "walk";
  g.emit({ k: "gold", n: -gold }, { k: "say", text: `The ${f.def.name} took ${gold} gold. Catch it!` });
}
/** Where a shot with something in it ends. */
export function shotEnds(g: Game, s: Shot) { if (s.end === "juice") puddle(g, s.x, s.y); else if (s.end === "hot") hotSpot(g, s, s.damage * 0.3); }
/** Slowed by juice on the ground. Also asked by the copy of the game on each screen, so walking feels right at once. */
export const inJuice = (areas: Area[], h: Spot) => areas.some(a => a.look === "juice" && !a.done && a.t >= a.wait && Math.hypot(a.x - h.x, a.y - h.y) < a.r);
