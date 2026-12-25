/** Raiders that a party beats together, and what they do to a hero until a friend helps. Who joins which map is in GUESTS (content/foes.ts), numbers in TEAM (content/balance.ts). */
import { TEAM } from "../content/balance";
import { FOES, GUESTS, type Foe, type Trick } from "../content/foes";
import type { HeroId } from "../content/heroes";
import type { AllyState } from "./allies";
import type { Area, FoeState, Game, HeroState } from "./game";
import type { FoeSpot, Spot } from "./map";
import { toll } from "./packs";
import type { Player } from "./player";
import { weighted, type Rng } from "./rng";
import { calm, HOP } from "./tricks";

const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
const text = (g: Game, at: Spot, name: string) => g.emit({ k: "ability", x: at.x, y: at.y, name });

/* ---------- who comes along ---------- */
/** The raiders of this kind that a map of this level can have. */
export const guestsOf = (level: number) => GUESTS.filter(q => level >= q.from);
/** The level that decides which of them a map can have. In the dungeon of the day it follows the region, because everyone meets the same raiders there. */
export const guestLevel = (s: { level: number; act: number; daily?: number }, level = s.level) => (s.daily ? (s.act + 1) * 6 : level);
/** How likely a group has one. Alone there are fewer of them on the first maps, where a hero has little against them. */
export const comes = (shared: boolean, level: number) => (shared ? TEAM.shared : TEAM.alone * (level < TEAM.early ? 0.5 : 1));
/** Some of a group make room for one of them: together they are worth about as much as before. who: the group, spare: which of them may go. Gives the places that change, and who stands there then; null means nobody. */
export function makeRoom(who: Foe[], spare: number[], level: number, chance: number, rng: Rng): { at: number; foe: string | null }[] {
  const pool = guestsOf(level); if (!pool.length || rng() > chance || who.length < 3) return [];
  // the two that are new here come more often
  const { id, n } = weighted(pool, q => (pool.indexOf(q) >= pool.length - 2 ? 2 : 1), rng), out: { at: number; foe: string | null }[] = []; let cost = toll(FOES[id]!) * n;
  for (const at of [...spare].reverse()) { if (out.length >= n && (cost < toll(who[at]!) / 2 || who.length - out.length < 3)) break; cost -= toll(who[at]!); out.push({ at, foe: out.length < n ? id : null }); }
  return out.length < n ? [] : out;
}
/** Puts them into the groups that sleep on a map. */
export function enlist(list: FoeSpot[], level: number, chance: number, rng: Rng): FoeSpot[] {
  const out = [...list] as (FoeSpot | null)[], packs = new Map<number, number[]>(); list.forEach((f, i) => { if (!f.boss && !f.sack) packs.set(f.pack, [...(packs.get(f.pack) ?? []), i]); });
  for (const at of packs.values()) {
    const spare = at.flatMap((i, k) => (k && !list[i]!.trait && !list[i]!.captain ? [k] : []));
    for (const m of makeRoom(at.map(i => FOES[list[i]!.foe]!), spare, level, chance, rng)) { const i = at[m.at]!; out[i] = m.foe ? { ...list[i]!, foe: m.foe } : null; }
  }
  return out.filter(f => f !== null);
}

/* ---------- whom they go for ---------- */
/** Who has the least to put against a raider that comes close: the first of these is hunted first. */
const FRAIL: Record<HeroId, number> = { archer: 0, guide: 1, assassin: 2, wanderer: 3, breaker: 4 };
/** A hunter hurts these more. */
export const huntHurt = (f: FoeState | null, id: HeroId) => (f?.def.trick === "hunt" && FRAIL[id] <= 2 ? TEAM.huntHurt : 1);
/** The one that a hunter picks: the frailest close by, and of two the one with less health. */
export function weakest(f: FoeState, up: Player[]): Player | undefined {
  return up.filter(p => far(p.hero, f) < TEAM.huntFar).sort((a, b) => FRAIL[a.kind.id] - FRAIL[b.kind.id] || a.hero.health / a.sheet.health - b.hero.health / b.sheet.health || a.id - b.id)[0];
}
/** Alone with companions: it runs past the guards to the hero who shoots or heals, or to a companion that shoots. */
export function huntPrey(g: Game, f: FoeState): (Spot & { ally?: AllyState }) | null {
  if (FRAIL[g.kind.id] <= 2 || g.standing().length > 1) return g.hero; const a = g.allies.filter(a => a.down <= 0 && a.kind.role === "Shooter" && far(a, f) < 8).sort((a, b) => far(a, f) - far(b, f))[0]; return a ? { x: a.x, y: a.y, ally: a } : null;
}

/** These do not bother with companions. */
export const meansHero = (f: FoeState) => ["poison", "tears", "syrup", "grab"].includes(f.def.trick ?? "");

/* ---------- a raider is hit ---------- */
/** How much of a hit gets through because another raider steps in front of it. */
export const covered = (g: Game, f: FoeState) => (f.def.trick !== "keep" && !f.boss && g.foes.some(o => o.def.trick === "keep" && !o.gone && o.guard > 0 && o.stun <= 0 && o.pack === f.pack && far(o, f) < TEAM.keepFar) ? TEAM.keepPart : 1);
/** Someone has hit it. ally: a companion. */
export function struck(g: Game, f: FoeState, ally: boolean, chained: boolean) {
  const { trick } = f.def;
  // whoever the Heavy Swordsman hits goes for him
  if (!ally && !chained && !f.boss && g.kind.id === "breaker" && g.standing().length > 1) { f.taunt = Math.max(f.taunt, TEAM.taunt); f.taunter = "hero"; f.mark = g.me.id; }
  if (trick === "hunt" && (ally || g.me.id !== f.mark || f.taunter === "hero") && f.cool <= 0) { f.cool = TEAM.caughtWait; f.stun = Math.max(f.stun, TEAM.caught); g.drop(f); text(g, f, "Caught!"); }
  if (trick === "grab" && f.act === "hold") { if (ally || g.me.id !== f.mark || f.stun > 0) letGo(g, f); else if (!chained && ++f.n >= TEAM.tear) letGo(g, f); }
}
/** One of two that are tied together falls: it only lies down while the other one stands. True: it does not leave yet. */
export function liesDown(g: Game, f: FoeState): boolean {
  if (f.def.trick !== "pair" || f.hidden) return false; const o = other(g, f); if (!o || o.hidden) return false;
  f.health = Math.max(1, Math.round(f.max * TEAM.risePart)); f.hidden = true; f.act = "down"; f.state = "rest"; f.t = TEAM.rise; f.stun = f.burnTime = f.cutTime = f.slow = 0; f.cuts = 0; g.drop(f); text(g, f, "Down! Now the other one"); return true;
}
export const other = (g: Game, f: FoeState) => (f.twin ? g.foes.find(o => o.id === f.twin && !o.gone) : undefined);
/** They begin with what only they can do; the others take their time. */
export const firstWait = (trick: Trick | undefined, rng: Rng) => (trick && ["poison", "syrup", "grab"].includes(trick) ? rng() * 0.8 : 1.5 + rng() * 2);
/** Ties two of a group together that have nobody yet. */
export function tie(g: Game, f: FoeState) { if (f.def.trick !== "pair" || f.twin) return; const o = g.foes.find(o => o !== f && !o.gone && !o.twin && o.def.trick === "pair" && o.pack === f.pack); if (o) { f.twin = o.id; o.twin = f.id; } }

/* ---------- a raider's turn ---------- */
/** Every step. True: it is busy. */
export function stepTeam(g: Game, f: FoeState, dt: number, h: Spot, d: number): boolean {
  const { trick } = f.def;
  if (f.act === "down") { const o = other(g, f); if (!o || o.hidden) { f.hidden = false; f.act = "fall"; return true; } if (f.t <= 0) { f.hidden = false; f.act = ""; f.state = "walk"; text(g, f, "Up again!"); g.emit({ k: "chain", from: { x: o.x, y: o.y }, to: { x: f.x, y: f.y }, color: "#ff8a9a" }); } return true; }
  if (trick === "grab" && f.act === "hold") { if (f.t <= 0 || !g.players.some(p => p.id === f.mark && p.hero.holder === f.id)) { f.act = ""; f.state = "walk"; f.cool = TEAM.grabWait; } return true; }
  if (f.state !== "walk") return false;
  // a hunter waits behind the others, then leaps over them
  if (trick === "hunt") {
    if ((f.oil += dt) > (f.n ? TEAM.leapWait : TEAM.leapFirst + (f.id % 4) * 0.4) && d > 1.8 && d < TEAM.leapFar && g.sees(f, h)) { f.oil = 0; f.n = 1; f.act = "hop"; f.state = "wind"; f.t = TEAM.leapTime; f.angle = Math.atan2(h.y - f.y, h.x - f.x); f.leapX = h.x; f.leapY = h.y; g.warn(f, { shape: "circle", x: h.x, y: h.y, r: 1.1, wait: f.t + HOP }); return true; }
    if (!f.n && d < 6 && f.taunt <= 0) { f.moving = g.go(f, ((f.x - h.x) / Math.max(d, 0.1)) * f.speed * 0.7 * dt, ((f.y - h.y) / Math.max(d, 0.1)) * f.speed * 0.7 * dt, 0.25); return true; }
    if (!f.n && d < 7.5) return true;
  }
  if (trick === "mend" && f.cool <= 0 && hurtOnes(g, f).length) { f.act = "mend"; f.state = "wind"; f.t = TEAM.mendTime; text(g, f, "Bandages!"); return true; }
  if (trick === "grab" && f.cool <= 0 && !("ally" in h) && d > 1.6 && d < TEAM.grabFar - 0.5 && g.sees(f, h) && g.hero.held <= 0) { f.act = "grab"; f.state = "wind"; f.t = TEAM.grabTime; f.angle = g.lead(f, h); g.warn(f, { shape: "line", r: TEAM.grabFar, width: 1.3, damage: 0 }); return true; }
  if (trick === "poison" && f.cool <= 0 && !("ally" in h) && d < TEAM.venomFar && g.sees(f, h)) { f.act = "venom"; f.state = "wind"; f.t = 0.35; f.angle = Math.atan2(h.y - f.y, h.x - f.x); return true; }
  if (trick === "tears" && d < f.def.range && g.sees(f, h)) { f.act = "tears"; f.state = "wind"; f.t = f.def.wind; f.angle = Math.atan2(h.y - f.y, h.x - f.x); return true; }
  if (trick === "syrup" && f.cool <= 0 && !("ally" in h) && d < TEAM.syrupFar && g.sees(f, h)) { f.act = "syrup"; f.state = "wind"; f.t = 0.35; f.angle = Math.atan2(h.y - f.y, h.x - f.x); return true; }
  return false;
}
const hurtOnes = (g: Game, f: FoeState) => g.foes.filter(o => o !== f && !o.gone && !o.hidden && !o.boss && o.state !== "sleep" && o.health < o.max * 0.9 && far(o, f) < TEAM.mendFar);
/** Two splashes, shown on the ground first: one where the hero stands, one where the hero is going. They stay for a while, also when the thrower is beaten: whoever stands in one gets what it does. */
function lob(g: Game, f: FoeState, look: "tears" | "venom" | "syrup", part: number) {
  const h = g.prey(f), d = Math.max(1.5, far(f, h)), a = g.lead(f, h), at = [{ x: h.x, y: h.y }, { x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d }]; if (far(at[0]!, at[1]!) < 0.9) at.pop();
  for (const { x, y } of at) g.addArea({ ...calm, shape: "circle", x, y, r: look === "tears" ? TEAM.cloud : TEAM.splash, wait: TEAM.splashTime, life: TEAM.splashLife, damage: f.damage * part, from: f.id, look });
}
/** The warning is over. True: it was one of these moves. */
export function strikeTeam(g: Game, f: FoeState): boolean {
  const act = f.act, done = (cool: number) => { f.act = ""; f.state = "rest"; f.t = f.def.rest; f.cool = cool; return true; };
  if (act === "mend") { for (const o of hurtOnes(g, f)) { o.health = Math.min(o.max, o.health + o.max * TEAM.mend * (o.trait ? 0.4 : 1)); g.emit({ k: "chain", from: { x: f.x, y: f.y }, to: { x: o.x, y: o.y }, color: "#8fe07a" }); } return done(TEAM.mendWait); }
  if (act === "tears") { lob(g, f, "tears", 0.2); return done(0); }
  if (act === "venom") { lob(g, f, "venom", 0.15); return done(TEAM.venomWait); }
  if (act === "syrup") { lob(g, f, "syrup", 0.15); return done(TEAM.syrupWait); }
  if (act === "grab") {
    const cos = Math.cos(f.angle), sin = Math.sin(f.angle); let who: Player | null = null, near = TEAM.grabFar + 0.3;
    for (const p of g.standing()) { const dx = p.hero.x - f.x, dy = p.hero.y - f.y, along = dx * cos + dy * sin; if (along > 0 && along < near && Math.abs(dx * sin - dy * cos) < 0.8 && p.hero.safe <= 0 && p.hero.held <= 0 && g.sees(f, p.hero)) { near = along; who = p; } }
    if (!who) return done(TEAM.grabWait * 0.6);
    f.act = "hold"; f.state = "rest"; f.t = TEAM.hold; f.n = 0; f.mark = who.id; g.each(p => { const h = p.hero; h.held = TEAM.hold; h.holder = f.id; h.pull = 0.6; h.cast = null; h.spin = 0; p.order = null; g.emit({ k: "ail", what: "held", x: h.x, y: h.y }); }, [who]); return true;
  }
  return false;
}
/** The rope is torn. */
export function letGo(g: Game, f: FoeState) { f.act = ""; f.state = "rest"; f.t = 0.8; f.cool = TEAM.grabWait; f.n = 0; for (const p of g.players) if (p.hero.holder === f.id && p.hero.held > 0) g.each(() => free(g), [p]); }
function free(g: Game) { const h = g.hero; h.held = 0; h.holder = 0; if (g.ghost) return; h.safe = Math.max(h.safe, 0.4); g.emit({ k: "cured", x: h.x, y: h.y, what: "held" }); }

/* ---------- what a hero has ---------- */
const GIVES: Partial<Record<Area["look"] | Trick, "poison" | "dark" | "sticky">> = { poison: "poison", venom: "poison", tears: "dark", syrup: "sticky" };
/** The hero whose turn it is gets it, or has it for the full time again. */
function give(g: Game, what: "poison" | "dark" | "sticky" | undefined) { const h = g.hero; if (!what || h.dead) return; if (h[what] <= 0) g.emit({ k: "ail", what, x: h.x, y: h.y }); h[what] = Math.max(h[what], TEAM[what]); }
/** A raider's own hit. */
export const ail = (g: Game, f: FoeState) => f.def.trick && give(g, GIVES[f.def.trick]);
/** A splash came down on the hero. */
export const splashed = (g: Game, look: Area["look"]) => give(g, GIVES[look]);
export const isIll = (h: Pick<HeroState, "poison" | "dark" | "sticky" | "held">) => h.poison > 0 || h.dark > 0 || h.sticky > 0 || h.held > 0;
/** Bandages, tea and water take everything away, and cut the rope. */
export function cure(g: Game) {
  const h = g.hero; if (g.ghost || !isIll(h)) return; const holder = h.held > 0 && g.foes.find(f => f.id === h.holder && !f.gone); if (h.poison > 0 || h.dark > 0 || h.sticky > 0) g.emit({ k: "cured", x: h.x, y: h.y, what: "all" });
  h.poison = h.dark = h.sticky = 0; if (holder) letGo(g, holder); else if (h.held > 0) free(g);
}
/** Every step, for the hero. */
export function stepAils(g: Game, dt: number) {
  const h = g.hero; if (h.poison <= 0 && h.dark <= 0 && h.sticky <= 0 && h.held <= 0) return;
  // a friend close by cures: it passes faster
  const fast = dt * (g.standing().some(p => p !== g.me && far(p.hero, h) < TEAM.helpNear) ? TEAM.helpFast : 1);
  h.dark = Math.max(0, h.dark - fast); h.sticky = Math.max(0, h.sticky - fast);
  if (h.poison > 0) { h.poison = Math.max(0, h.poison - fast); const least = g.sheet.health * TEAM.poisonLeast; if (!g.ghost && h.health > least) h.health = Math.max(least, h.health - g.sheet.health * TEAM.poisonPart * dt); }
  if (h.held > 0) {
    h.held = Math.max(0, h.held - dt); if (g.ghost) return; const f = g.foes.find(f => f.id === h.holder && !f.gone);
    if (!f || f.act !== "hold" || h.held <= 0) { free(g); return; } if (f.stun > 0) { letGo(g, f); return; }
    if ((h.pull -= dt) <= 0) { h.pull = 0.8; g.hurtHero(f.damage * TEAM.holdHurt, null); }
  }
}
/** A basic attack that hits shakes some of the syrup off. */
export const shakeOff = (h: HeroState) => { if (h.sticky > 0) h.sticky = Math.max(0, h.sticky - TEAM.shake); };
