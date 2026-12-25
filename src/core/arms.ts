import { ARM } from "../content/balance";
import type { Skill } from "../content/heroes";
import type { FoeState, Game, Shot } from "./game";
import { tileAt, walkable, type Spot } from "./map";
import { bigCaught, bigDefeat, bigFoe, bigGuard, bigHit, bigPassed, bigReach, bigShot, bigStep, bigSwing, bigTimes, shatters } from "./moments";
import type { Player } from "./player";
import { throughSkin } from "./lure";
import { softened } from "./tricks";

/** What the weapons that belong to one region do, their named items, and the abilities that are only found after the Oasis.
 *  game.ts calls these at fixed moments: a swing, the end of a chain, a shot, a hit, a defeat, and when the hero gets hurt. `g.me` is always the player it is about. */
const TAU = Math.PI * 2;
/** Seconds that marks on a raider stay. */
const CRACK = 5, CUT = 4, TIE = 4, SOFT = 4, CHEER = 4;
const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
const calm = { angle: 0, width: 0, t: 0, by: "hero", from: 0, life: 0, tick: 0, slow: 0, push: 0 } as const;
/** Raiders that can be hit within some steps of a place, the nearest first. */
const around = (g: Game, at: Spot, r: number, not?: FoeState) => g.foes.filter(f => f !== not && !f.gone && !f.hidden && far(f, at) < r + f.r).sort((a, b) => far(a, at) - far(b, at));
/** This player and friends that stand close by. */
const company = (g: Game, r: number) => g.standing().filter(p => p === g.me || far(p.hero, g.hero) < r);

/** Some named weapons reach further. */
export const armReach = (g: Game, k: Skill, basic: boolean) => (basic && k.shape === "dash" && g.has("u-opener") ? 1.5 : 1) * (basic ? bigReach(g.me, k) : 1);

/** A swing begins to land. Gives extra damage as a part of the whole, and what else the hits do. */
export function armSwing(g: Game, k: Skill, basic: boolean, last: boolean, damage: number, angle: number, to: Spot, range: number): { power: number; extra: Partial<Skill>; wide: number } {
  const p = g.me, h = g.hero, arm = g.arm.id, v = g.armPower / 100, extra: Partial<Skill> = {}; let power = 0;
  if (!basic) { if (g.has("hand")) p.ready = 3; return { power, extra, wide: 1 }; }
  const waited = g.time - p.lastSwing; p.lastSwing = g.time;
  if (p.ready > 0) { p.ready--; power += 0.4; }
  if (g.has("calm") && waited > 1.5) power += 1;
  if (g.has("seeds") && p.blows % 5 === 0) for (const f of around(g, h, 7).slice(0, 3)) g.shoot(h.x, h.y, Math.atan2(f.y - h.y, f.x - h.x), 12, 7.5, 0.3, damage * 0.6, "hero", "seed", false, 0, true);
  if (arm === "ribbon") g.addArea({ ...calm, shape: "cone", x: h.x, y: h.y, angle, r: range, width: k.angle!, wait: 0.2, damage: damage * v, look: "sand" });
  if (last && g.has("u-bend")) g.pullIn(h, 4.5);
  if (arm === "repeater" && p.steps.indexOf(k) >= p.steps.length - 2) power += v;
  if (arm === "dart" && p.blows % 3 === 0) extra.slow = Math.min(0.95, v);
  if (arm === "greatbow") { if (far(p.stanceAt, h) > 0.5) p.stance = 0; power += v * p.stance; p.stance = Math.min(4, p.stance + 1); p.stanceAt = { x: h.x, y: h.y }; }
  if (arm === "sheath" && waited > 1) { power += v * (waited > 2 ? 2 : 1); if (g.has("u-dawn")) g.shoot(h.x, h.y, angle, 13, 7, 0.6, damage * (1 + power), "hero", "wave", true, 0, true); }
  if (g.has("u-opener") && k.shape === "dash") h.safe = Math.max(h.safe, 0.5);
  if (g.has("u-pendulum") && k.shape === "blow") { const d = Math.max(0.8, Math.min(range * 0.75, far(to, h))); g.addArea({ ...calm, shape: "circle", x: h.x + Math.cos(angle) * d, y: h.y + Math.sin(angle) * d, r: k.width!, wait: 0.38, damage: damage * 0.6, look: "sand" }); }
  if (arm === "waterpole" && last && around(g, h, range).length) for (const q of company(g, 5)) g.each(() => {
    g.heal(g.sheet.health * v); for (const a of g.allies) if (a.down <= 0) a.health = Math.min(a.max, a.health + a.max * v);
    if (p.sheet.powers.has("u-well")) g.hero.shell = Math.max(g.hero.shell, Math.min(g.sheet.health * 0.18, g.hero.shell + g.sheet.health * 0.06));
  }, [q]);
  if (arm === "forge") extra.burn = v;
  if (arm === "cape" && p.aside > 0) { p.aside--; p.asideBlow = p.blows; power += v; extra.stun = Math.max(0.4, k.stun ?? 0); }
  // cracks run on from where the pillar lands
  if (arm === "pillar") for (const a of g.has("u-ridge") ? [-0.6, 0, 0.6] : [0]) for (let i = 1; i <= ARM.cracks; i++) { const d = range * 0.75 + ARM.crackStep * i; g.addArea({ ...calm, shape: "circle", x: h.x + Math.cos(angle + a) * d, y: h.y + Math.sin(angle + a) * d, r: 0.95, wait: 0.09 * i, damage: damage * v, look: "stones" }); }
  // the kick of the fan crossbow
  if (arm === "fan" && around(g, h, 2.6).length) g.go(h, -Math.cos(angle) * 0.6, -Math.sin(angle) * 0.6, 0.28);
  const big = bigSwing(g, k, damage, angle, range); return { power: power + big.power, extra: { ...extra, ...big.extra }, wide: big.wide };
}

/** The last attack of a chain, for named weapons. at: where it lands. */
export function armChain(g: Game, damage: number, angle: number, at: Spot, to: Spot) {
  const h = g.hero;
  const quake = (r: number, part: number, stun: number) => { for (const f of around(g, h, r)) g.hitFoe(f, damage * part, { stun }, true, true); g.emit({ k: "ground", x: h.x, y: h.y, r, by: "hero", own: true }); };
  if (g.has("u-hail")) for (let i = 0; i < 6; i++) g.shoot(h.x, h.y, angle + (i / 5 - 0.5) * 0.9, 15, 7, 0.27, damage * 0.6, "hero", "arrow", false, 0, true);
  if (g.has("u-quake")) quake(2.8, 0.45, 0.8);
  if (g.has("u-anvil")) quake(2.8, 0.6, 1);
  if (g.has("u-wall")) g.shoot(h.x, h.y, angle, 11, 6, 1, damage * 0.5, "hero", "wave", true, 1, true);
  if (g.has("u-cloud")) g.field(to.x, to.y, 1.7, 1.5, damage * 0.25, 0.2, "rain");
  if (g.arm.id === "lantern") { for (const a of g.areas) if (a.look === "light" && a.owner === g.me.id) a.done = true; g.field(at.x, at.y, ARM.light * (g.has("u-harbor") ? 2 : 1), ARM.lightTime, damage * ARM.lightBurn, 0, "light"); }
  if (g.has("u-khamsin")) { const x = h.x + Math.cos(angle) * 2.8, y = h.y + Math.sin(angle) * 2.8; g.field(x, y, 1.7, 2.5, damage * 0.2, 0.3, "sand"); g.pullIn({ x, y }, 3.5); }
  if (g.has("u-camp") && !g.areas.some(a => a.look === "banner" && a.owner === g.me.id && !a.done)) g.field(at.x, at.y, 3, 4, 0, 0, "banner", 0.015);
  if (g.has("u-goodbye") && h.close) { for (const f of around(g, h, 2)) g.hitFoe(f, damage * 0.4, { stun: 0.9 }, true, true); g.field(h.x, h.y, 1.8, 1.2, damage * 0.06, 0.4, "smoke"); g.go(h, -Math.cos(angle) * 2.6, -Math.sin(angle) * 2.6, 0.28); h.safe = Math.max(h.safe, 0.35); }
  if (g.has("u-rope") && !g.ghost) { const tied = g.foes.filter(f => f.tied > 0 && !f.gone && !f.boss && far(f, h) < 10), mx = tied.reduce((n, f) => n + f.x, 0) / tied.length, my = tied.reduce((n, f) => n + f.y, 0) / tied.length; if (tied.length > 1) for (const f of tied) { f.pushX = (mx - f.x) * 6; f.pushY = (my - f.y) * 6; } }
}

/** A shot of a basic attack leaves the weapon. */
export function armShot(g: Game, s: Shot) {
  bigShot(g, s);
  if (s.look === "gust") s.slow = g.armPower / 100;
  if (s.look === "sky" || s.look === "trap") {
    // they come down where the raider stands, near or far
    const h = g.hero, to = h.cast?.to ?? h, d = Math.max(0.8, Math.min(s.left * Math.hypot(s.vx, s.vy), far(to, h))), a = Math.atan2(s.vy, s.vx), t = s.look === "sky" ? ARM.skyTime : ARM.trapTime;
    s.vx = (Math.cos(a) * d) / t; s.vy = (Math.sin(a) * d) / t; s.left = t;
    if (s.look === "sky") s.damage *= 1 + (g.armPower / 100) * Math.min(8, d); else { const own = g.shots.filter(o => o.look === "trap" && o.owner === s.owner && !o.done); while (own.length > ARM.traps) own.shift()!.done = true; }
  }
  if (g.has("u-horizon")) s.pierce = true;
  if (g.has("u-flock") || g.has("u-oldmill")) { s.back = true; if (g.has("u-flock")) s.pierce = true; }
}
/** Shots that fly back to the hand they came from. */
export const homing = (s: Shot) => s.look === "ring" || s.look === "disc";
/** A trap has landed and waits. */
export function lie(s: Shot) { s.vx = s.vy = 0; s.left = ARM.trapLife; }
/** Every step of a shot of a player. True when nothing else happens to it now. */
export function armFly(g: Game, s: Shot): boolean {
  if (s.look === "gust") for (const o of g.shots) if (o.by === "foe" && !o.done && far(o, s) < s.r + o.r + 0.2) { o.done = true; g.emit({ k: "guard", x: o.x, y: o.y, text: "Blown away" }); }
  // a shield that met nobody comes back too, through everyone on its way
  if (s.look === "disc" && s.back && s.left <= 0) { s.pierce = true; s.basic = false; s.met = s.met ?? 0; }
  if (s.look === "trap") {
    if (s.vx || s.vy) { if (s.left <= 0) lie(s); return true; }
    if (s.left < ARM.trapLife - 1 && !s.breaks) { s.breaks = true; s.damage *= 1 + g.armPower / 100; }
  }
  if (s.look === "sky") { if (s.left <= 0) lands(g, s); return true; }
  return false;
}
/** A high arrow comes down on everyone close by. */
function lands(g: Game, s: Shot) {
  s.done = true; const all = around(g, s, s.splash); g.emit({ k: "ground", x: s.x, y: s.y, r: s.splash, by: "hero" });
  for (const f of all) g.hitFoe(f, s.damage, null, s.skill); if (all.length && s.basic) g.gainVigor(); if (s.tip) g.tipHits(s, all[0] ?? null);
  if (g.has("u-firstrain")) for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + s.id; g.addArea({ ...calm, shape: "circle", x: s.x + Math.cos(a) * 1.3, y: s.y + Math.sin(a) * 1.3, r: 0.85, wait: 0.2 + i * 0.09, damage: s.damage * 0.4, look: "rain" }); }
}
/** The shield is back in the hand. */
export function armCatch(g: Game, s: Shot) { const h = g.hero, full = g.sheet.health; if (s.met) { h.shell = Math.max(h.shell, Math.min(full * ARM.catch, h.shell + (full * s.met * g.armPower) / 100)); g.emit({ k: "guard", x: h.x, y: h.y, text: "Caught" }); } }
/** The shield jumps on from the raider it has just hit, or comes back. */
function jump(g: Game, s: Shot, f: FoeState) {
  const long = g.has("u-round"), met = (s.met ?? 0) + 1, next = met > (long ? ARM.longJumps : ARM.jumps) ? undefined : around(g, f, ARM.jumpFar, f).find(o => !s.hits.has(o.id)), h = g.hero, to = next ?? h, v = Math.hypot(s.vx, s.vy);
  g.shoot(s.x, s.y, Math.atan2(to.y - s.y, to.x - s.x), v, next ? far(next, s) + 1 : 40, s.r, s.damage * (next ? (long ? 1.1 : 0.85) : 0.4), "hero", "disc", !next, 0, false); const o = g.shots.at(-1)!; o.met = met; o.basic = o.back = !!next; o.hits = next ? new Set(s.hits) : new Set([f.id]);
}
/** That shot has just hit one more raider. */
export function armPassed(g: Game, s: Shot, f: FoeState) {
  if (s.look === "disc") jump(g, s, f);
  if (s.look === "trap") {
    g.emit({ k: "ground", x: s.x, y: s.y, r: s.splash, by: "hero" }); for (const o of around(g, s, s.splash)) if (!o.boss) o.stun = Math.max(o.stun, ARM.trapHold * (o.trait ? 0.6 : 1));
    if (g.has("u-fox") && s.tip === undefined && !s.met) for (const a of [-1, 1]) { const x = s.x, y = s.y, w = Math.atan2(y - g.hero.y, x - g.hero.x) + (a * Math.PI) / 2; g.shoot(x, y, w, 1.6 / ARM.trapTime, 1.6, s.r, s.damage * 0.5, "hero", "trap", false, 0, false, s.splash); const o = g.shots.at(-1)!; o.basic = true; o.met = 1; }
  }
  const n = s.hits.size, v = g.armPower / 100;
  if (s.look === "mill" && n <= 5) s.damage *= (1 + v * n) / (1 + v * (n - 1));
  if (g.has("u-horizon")) s.damage *= 1.2;
  bigPassed(g, s);
}

/** How much harder a hit lands: marks on the raider count for everyone. */
export function armTimes(g: Game, f: FoeState, basic: boolean, ally: boolean): number {
  const p = g.me, h = g.hero, arm = g.arm.id, v = g.armPower / 100; let n = 1;
  if (f.crackTime > 0) n *= 1 + (f.crack * f.crackPart) / 100;
  if (f.soft > 0) n *= 1.15;
  if (arm === "net" && (f.stun > 0 || f.slow > 0)) n *= 1 + v;
  // in the light of a lantern everyone hits harder
  for (const a of g.areas) if (a.look === "light" && !a.done && far(a, f) < a.r + f.r) { const o = g.playerOf(a.owner); if (o?.arm.id === "lantern") { n *= 1 + o.armPower / 100; break; } }
  if (p.cheerTime > 0) n *= 1 + p.cheer / 100;
  if (!basic || ally) return n;
  n *= bigTimes(g, f);
  if (arm === "needle" && p.spot === f.id) n *= 1 + v * Math.min(8, p.spotHits);
  if (arm === "hook" && f.reeled > 0 && h.cast && p.nearSteps.includes(h.cast.skill)) n *= 1 + v;
  if (arm === "fan" && far(f, h) - f.r < 2) n *= 1 + v;
  if (arm === "ram") { const a = Math.atan2(f.y - h.y, f.x - h.x), at = { x: f.x + Math.cos(a) * (f.r + 0.6), y: f.y + Math.sin(a) * (f.r + 0.6) }; if (!walkable(tileAt(g.map, at.x, at.y)) || g.foes.some(o => o !== f && !o.gone && !o.hidden && far(o, at) < o.r + 0.45)) n *= 1 + v; }
  return n;
}

/** A hit of a basic attack has done its damage. amount: before armor and luck. */
export function armHit(g: Game, f: FoeState, amount: number) {
  const p = g.me, h = g.hero, arm = g.arm.id, v = g.armPower, base = g.sheet.damage, breaks = arm === "pick" && shatters(p, f); p.landed++;
  if (g.has("soft") && p.landed % 4 === 0) f.soft = SOFT;
  if (g.has("lungs") && g.rng() < 0.25) { h.vigor = Math.min(100, h.vigor + 8); g.emit({ k: "gain", what: "breath", x: f.x, y: f.y }); }
  if (g.has("company")) { if (g.allies.some(a => a.down <= 0 && a.health < a.max)) g.emit({ k: "gain", what: "allies", x: f.x, y: f.y }); for (const a of g.allies) if (a.down <= 0) a.health = Math.min(a.max, a.health + a.max * 0.01); g.each(() => g.heal(g.sheet.health * 0.01, false), company(g, 6).filter(q => q !== p)); }
  if (g.has("nut") && f.guard > 0) { f.guard -= amount; if (f.guard <= 0) softened(g, f); }
  if (g.has("u-breeze") && p.landed % 12 === 0) h.dodges = Math.min(p.charges, h.dodges + 1);
  if (arm === "needle") {
    // a stab goes through others too: the first one stays the one, until it falls or gets away
    const one = g.foes.find(o => o.id === p.spot && !o.gone && far(o, h) - o.r < 2.6); if (!one) { p.spot = f.id; p.spotHits = 0; }
    if (p.spot === f.id) { p.spotHits++; if (g.has("u-bee") && p.spotHits % 5 === 0) burst(g, f, 2, base * 1.2); }
  }
  if (arm === "pick" && !breaks) { if (f.crackTime <= 0) f.crack = 0; f.crack = Math.min(3, f.crack + 1); f.crackPart = v; if (f.crack === 3 && !f.cracked) { f.cracked = true; g.emit({ k: "guard", x: f.x, y: f.y, text: "Cracked!" }); } f.crackTime = CRACK; }
  bigHit(g, f, amount, breaks);
  if (arm === "claws") { f.cuts = f.cutTime > 0 ? Math.min(5, f.cuts + 1) : 1; f.cutTime = CUT; f.cut = (base * v) / 100; f.cutBy = p.id; if (g.has("u-cat") && f.cuts === 5) { f.cuts = 0; f.cutTime = 0; burst(g, f, 2, base * 2); } }
  if (arm === "hook") {
    if (h.cast && p.nearSteps.includes(h.cast.skill)) f.reeled = 0;
    else {
      f.reeled = 2.5; const reel = (o: FoeState) => { const d = far(o, h) - o.r - 0.6; if (d > 0) { o.pushX = ((h.x - o.x) / (d + o.r + 0.6)) * d * 7; o.pushY = ((h.y - o.y) / (d + o.r + 0.6)) * d * 7; } };
      if (f.boss || f.trait || f.captain) { const d = far(f, h) - f.r - 0.9; if (d > 0) g.go(h, ((f.x - h.x) / (d + f.r + 0.9)) * d, ((f.y - h.y) / (d + f.r + 0.9)) * d, 0.28); } else reel(f);
      if (g.has("u-boat")) for (const o of around(g, f, 2.5, f)) if (!o.boss && !o.trait && !o.captain) { reel(o); g.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#e2bd7c" }); }
    }
  }
  if (arm === "blowpipe") {
    // what it strikes with gets weaker, and comes back all at once
    const was = f.weakTime > 0 ? f.weak : 0; if (!was) f.weakPart = Math.min(0.12, v / 100); const now = Math.min(ARM.darts, was + 1);
    f.damage *= (1 - now * f.weakPart) / (1 - was * f.weakPart); f.weak = now; f.weakTime = ARM.dartTime;
    if (was === ARM.darts - 1 && g.has("u-noon")) for (const o of around(g, f, 2)) if (!o.boss) { o.stun = Math.max(o.stun, 2 * (o.trait ? 0.6 : 1)); }
  }
  if (arm === "cape" && p.asideBlow === p.blows && p.warmed !== p.blows) { p.warmed = p.blows; h.dodgeWait = Math.max(0, h.dodgeWait - 1); }
  if (arm === "standard") for (const q of company(g, 6)) { q.cheer = v; q.cheerTime = CHEER; }
  if (arm === "fists" && p.warmed !== p.blows) { p.warmed = p.blows; for (let i = 0; i < 4; i++) h.waits[i] = Math.max(0, h.waits[i]! - v); }
  if (arm === "jars") {
    g.field(f.x, f.y, 1.2, 2, (base * v) / 100, 0, "fire");
    if (g.has("u-spice")) for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + h.angle; g.addArea({ ...calm, shape: "circle", x: f.x + Math.cos(a) * 1.3, y: f.y + Math.sin(a) * 1.3, r: 1, wait: 0.22 + i * 0.06, damage: amount * 0.6, look: "sand" }); }
  }
  if (g.has("u-kite")) for (const o of around(g, f, 4, f).slice(0, 2)) { g.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: g.me.edge.color }); g.hitFoe(o, amount * 0.6, null, true, true); }
  if (g.has("u-word") && !f.boss && f.health > 0 && f.health < f.max * 0.2) f.health = 0;
}
/** Any hit of the player, also of a skill: raiders that are tied together share it. */
export function armShare(g: Game, f: FoeState, amount: number, basic: boolean) {
  if (g.arm.id !== "cord") return;
  if (f.tied > 0) for (const o of around(g, f, 7, f).filter(o => o.tied > 0).slice(0, 3)) { g.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#e2bd7c" }); g.hitFoe(o, (amount * g.armPower) / 100, null, true, true); }
  if (basic) f.tied = TIE;
}
function burst(g: Game, f: FoeState, r: number, damage: number) { const at = { x: f.x, y: f.y }; g.emit({ k: "ground", ...at, r, by: "hero" }); for (const o of around(g, at, r)) g.hitFoe(o, damage, null, true, true); }

/** A raider has fallen by a hit of this player. */
export function armDefeat(g: Game, f: FoeState) {
  bigDefeat(g);
  if (g.has("u-straw") && f.burnTime > 0) for (const o of around(g, f, 3, f)) { o.burn = Math.max(o.burnTime > 0 ? o.burn : 0, f.burn); o.burnTime = 3; g.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#ff8a2c" }); }
  if (g.arm.id === "longknife") g.hero.focus = Math.max(g.hero.focus, g.armPower);
  if (g.has("u-miner") && f.crackTime > 0) for (const o of around(g, f, 3, f)) { o.crack = Math.max(o.crackTime > 0 ? o.crack : 0, f.crack); o.crackPart = f.crackPart; o.crackTime = CRACK; g.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#ff8a5c" }); }
  if (g.has("u-wood")) for (let i = 0; i < 8; i++) g.shoot(f.x, f.y, (i / 8) * TAU, 11, 3.6, 0.25, g.sheet.damage * 0.6, "hero", "dagger", false, 0, true);
}

/** Marks on a raider fade, and cuts take their part. True when that defeats it. */
export function armFoe(g: Game, f: FoeState, dt: number): boolean {
  bigFoe(f, dt); f.reeled = Math.max(0, f.reeled - dt);
  if (f.weakTime > 0 && (f.weakTime -= dt) <= 0) { f.damage /= 1 - f.weak * f.weakPart; f.weak = 0; }
  f.soft = Math.max(0, f.soft - dt); f.tied = Math.max(0, f.tied - dt);
  if (f.crackTime > 0 && (f.crackTime -= dt) <= 0) { f.crack = 0; f.cracked = false; }
  if (f.cutTime <= 0) return false;
  f.cutTime -= dt; f.health -= f.cut * f.cuts * dt * Math.min(1, throughSkin(g, f)); return f.health <= 0;
}

/** Part of the damage that gets through to someone at this place, behind tower shields. own: whoever carries one is covered half as well. */
export function armCover(g: Game, at: Spot, own?: Player): number {
  let best = 0; for (const p of g.standing()) if (p.arm.id === "tower" && far(p.hero, at) < 5) best = Math.max(best, p === own ? p.armPower / 2 : p.armPower);
  return 1 - best / 100;
}
/** The hero is about to be hurt. Gives the part that gets through; 0 when the hit was caught. */
export function armGuard(g: Game, from: FoeState | null): number {
  const h = g.hero;
  if (g.arm.id === "buckler" && h.cast && h.cast.index < 0 && (h.cast.skill === g.me.steps.at(-1) || g.rng() * 100 < g.armPower)) {
    h.safe = 0.3; bigCaught(g); g.emit({ k: "blocked", x: h.x, y: h.y }); if (g.has("u-answer")) h.focus = Math.max(h.focus, 2);
    const f = from && !from.gone && far(from, h) < 2.6 + from.r ? from : around(g, h, 2.2)[0]; if (f) g.hitFoe(f, g.sheet.damage * 1.2, { push: 0.3 }, true, true);
    return 0;
  }
  if (bigGuard(g)) return 0;
  return armCover(g, h, g.me);
}
/** Every step, for the hero. */
export function armStep(g: Game, dt: number) {
  const p = g.me, h = g.hero; p.cheerTime = Math.max(0, p.cheerTime - dt); bigStep(g, dt);
  if (p.arm.id === "cape") {
    if (h.dodge > 0 && !p.rolling) { p.aside = 2; p.brushed.clear(); } p.rolling = h.dodge > 0;
    if (p.rolling && g.has("u-passing")) for (const f of around(g, h, 0.7)) if (!p.brushed.has(f.id)) { p.brushed.add(f.id); g.hitFoe(f, g.sheet.damage * 1.2, null, true, true); g.emit({ k: "edge", e: -1, x: h.x, y: h.y, angle: h.angle }); }
  } else p.aside = 0;
  if (g.has("u-harbor") && !g.ghost) for (const a of g.areas) if (a.look === "light" && a.owner === p.id && !a.done) { const part = ARM.harbor * dt; g.each(() => g.heal(g.sheet.health * part, false), g.standing().filter(q => far(q.hero, a) < a.r)); for (const q of g.players) for (const o of q.allies) if (o.down <= 0 && far(o, a) < a.r) o.health = Math.min(o.max, o.health + o.max * part); }
}
