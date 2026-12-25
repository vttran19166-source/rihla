import { fromServer } from "../lang";
import { DEEP, stageAt } from "../content/deep";
import { choose, noteFloor } from "../core/deep";
import { homing, lie } from "../core/arms";
import { CALL } from "../content/calls";
import { ARROWS } from "../content/arrows";
import { PARTY } from "../content/balance";
import { receive } from "../core/village";
import { addGood } from "../core/oasis";
import { BOSSES, FOES, TRAITS, type Trait } from "../content/foes";
import { UNITS } from "../content/units";
import type { AllyState } from "../core/allies";
import { Game, reachOf, type FoeState, type GameEvent, type Input } from "../core/game";
import { BASES } from "../content/items";
import { styleOf, type Item } from "../core/items";
import { readMarks } from "../core/marks";
import { flood, unlock, type Spot, type Thing } from "../core/map";
import { addGadget } from "../core/gadgets";
import { addUnit } from "../core/merge";
import { follow, wayOut } from "../core/orders";
import type { Player } from "../core/player";
import { STOCK_MAX } from "../content/supplies";
import { isOpen, newProfile, takeItem, tire, type Profile } from "../core/profile";
import { KINDS, LOOKS, r2, SHAPES, SHOTS, skillAt, STATES, unpackMap, type InputMessage, type Member, type Own, type Row, type Shared, type ToClient, type ToServer } from "./protocol";

/** Friends and raiders are shown this many seconds late, so there is always a next place to glide to. */
const DELAY = 0.1, HISTORY = 240;
type Path = { t: number; x: number; y: number }[];
/** The game of a party as one player sees it. The room decides everything; this copy only shows it, and moves the own hero at once so walking feels direct. */
export class Mirror extends Game {
  private paths = new Map<object, Path>(); private clock = 0; private heard = 0; private count_ = 0; private was = new Float64Array(HISTORY * 2); private acted = 0; private sent: InputMessage | null = null; private wait = 0; private helds: { t: number; e: GameEvent }[] = [];
  /** Seconds from this device to the room and back. */ lag = 0.05; /** Which journey of the party this is. */ readonly run: number; over: "finish" | "dead" | null = null;
  constructor(m: Extract<ToClient, { k: "map" }>, readonly id: number, profile: Profile, private send: (m: ToServer) => void) {
    super(m.stage === null ? null : stageAt(m.stage)!, null, m.tier, 1, true, unpackMap(m.map), m.tw);
    this.ghost = true; this.enter(id, profile); if (m.b.length) { this.me.boons = m.b; this.me.measure(this.level); } this.over = m.over; this.run = m.run; this.clock = m.s.t; this.hero.safe = 0; this.events = [];
    this.take(m.s, m.o); const me = m.s.p?.find(r => r[0] === id); if (me) { this.hero.x = me[1] as number; this.hero.y = me[2] as number; }
  }
  /** Names and looks of the others. */
  members(list: Member[]) {
    for (const m of list) {
      if (m.id === this.id) continue; let p = this.playerOf(m.id);
      if (!p) { const q = newProfile(); q.hero = m.hero as Profile["hero"]; p = this.enter(m.id, q); p.away = true; }
      if (p.save.id !== m.hero) { p.profile.hero = m.hero as Profile["hero"]; p.takeArm(); }
      p.name = m.name; p.save.level = m.level; (p as Player & { look?: Member["look"] }).look = m.look;
      // the weapon in the picture decides which attacks are shown
      const base = BASES.findIndex(b => b.type === m.arm), style = m.look.pieces.weapon?.style ?? 0; if (base >= 0 && (p.arm.id !== m.arm || styleOf(p.save.worn.weapon!) !== style)) { p.save.worn.weapon = { uid: 1, base, level: 1, rarity: 0, style, stats: { damage: 1 }, up: 0 }; p.takeArm(); } if (!m.here) p.away = true;
    }
    for (const p of [...this.players]) if (p.id !== this.id && !list.some(m => m.id === p.id)) this.players.splice(this.players.indexOf(p), 1);
  }
  protected override count() { this.crowd = Math.max(1, this.players.filter(p => !p.away).length); }

  /* ---------- what the room said ---------- */
  take(s: Shared, o: Own) {
    const before = this.heard; this.heard = s.t; const off = s.t - this.clock; if (Math.abs(off) > 0.5) this.clock = s.t; else this.clock += off * 0.08;
    const glide = (e: Spot & object, x: number, y: number) => { let p = this.paths.get(e); if (!p || Math.hypot(x - e.x, y - e.y) > 6) { this.paths.set(e, [{ t: s.t, x, y }]); e.x = x; e.y = y; return; } const l = p.at(-1)!; if (l.t < before) p.push({ t: before, x: l.x, y: l.y }); p.push({ t: s.t, x, y }); if (p.length > 12) p.shift(); };
    for (const [id, kind, trait, flags, pack] of (s.nf ?? []) as [number, number, Trait | null, number, number][]) {
      const boss = !!(flags & 1), f = this.addFoe({ x: 0, y: 0, foe: KINDS[kind]!, pack, boss, captain: !!(flags & 2), sack: !!(flags & 4), ...(trait && TRAITS[trait] ? { trait } : {}) }); if (!boss && !FOES[KINDS[kind]!] && !BOSSES[KINDS[kind]!]) continue; const pair = this.foes.find(o => o.twin === f.id); f.id = id; if (pair) pair.twin = id; f.max = f.health = 1000; f.guard = 0; const row = s.f?.find(r => r[0] === id); if (row) { f.x = row[1] as number; f.y = row[2] as number; }
    }
    if (s.nf || s.fx) this.nextId = 1e9;
    for (const [id, x, y, health, state, b, marks, mark] of (s.f ?? []) as number[][]) {
      const f = this.foes.find(f => f.id === id); if (!f) continue; glide(f, x!, y!); const next = STATES[state!]!;
      if (next !== f.state) f.t = next === "rest" ? f.def.rest : 0; f.state = next; if (health! < f.health) f.flash = 0.12; f.health = health!; f.face = b! & 1 ? 1 : -1; f.moving = !!(b! & 2); f.stun = b! & 4 ? 1 : 0; f.slow = b! & 8 ? 0.4 : 0; f.angry = !!(b! & 16); f.guard = b! & 32 ? 1 : 0; f.hidden = !!(b! & 64); f.bare = !!(b! & 128); f.loot = b! & 256 ? { gold: 0, owner: 0 } : null; f.mark = mark ?? 0; f.act = b! & 512 ? "roll" : f.hidden && f.def.trick === "pair" ? "down" : f.def.trick === "grab" && f.mark ? "hold" : ""; f.look = ((b! >> 10) * Math.PI) / 8; readMarks(f, marks ?? 0);
    }
    if (s.fx) { for (const f of this.foes) if (s.fx.includes(f.id)) { f.gone = true; this.paths.delete(f); } this.foes = this.foes.filter(f => !f.gone); }
    for (const [id, x, y, b, health, max, down, help] of (s.p ?? []) as number[][]) {
      let p = this.playerOf(id!); if (!p) { p = this.enter(id!, newProfile()); this.paths.delete(p.hero); } const h = p.hero, mine = id === this.id;
      if (p.away) { p.away = false; this.count(); h.x = x!; h.y = y!; } if (health! < h.health) h.flash = 0.18; h.health = health!; h.down = down!; h.help = help!; const dead = !!(b! & 32); if (dead && !h.dead) { h.cast = null; h.spin = h.dodge = 0; if (mine) this.order = null; } if (!dead && h.dead && mine) this.jump(x!, y!); h.dead = dead;
      if (mine) { continue; }
      glide(h, x!, y!); p.sheet.health = max!; h.face = b! & 1 ? 1 : -1; h.moving = !!(b! & 2); if (b! & 4) { if (h.dodge <= 0) h.dodge = 0.32; h.cast = null; } h.spin = b! & 8 ? 1 : 0; h.ward = b! & 16 ? 1 : 0; h.close = !!(b! & 64); h.unseen = b! & 256 ? 1 : 0; h.poison = b! & 512 ? 1 : 0; h.dark = b! & 1024 ? 1 : 0; h.sticky = b! & 2048 ? 1 : 0; h.held = b! & 4096 ? 1 : 0;
    }
    for (const [key, unit, star, x, y, b, health, wait, down] of (s.al ?? []) as number[][]) {
      const p = this.playerOf(Math.floor(key! / 10)), i = key! % 10, kind = UNITS[unit!]; if (!p || !kind) continue; let a = p.allies[i];
      if (!a || a.kind !== kind) { a = { kind, star: star!, x: x!, y: y!, face: 1, angle: 0, health: 100, max: 100, down: 0, state: "walk", t: 0, foe: 0, wait: 0, ready: 0, flash: 0, moving: false, rally: 0, act: 0, rush: null }; p.allies[i] = a; }
      glide(a, x!, y!); if (health! < a.health) a.flash = 0.12; a.star = star!; a.health = health!; a.face = b! & 1 ? 1 : -1; a.moving = !!(b! & 2); a.state = b! & 4 ? "wind" : "walk"; a.act = b! & 8 ? 0.1 : 0; a.rush = b! & 16 ? { angle: 0, t: 1, hits: new Set() } : null; a.rally = b! & 32 ? 0.5 : 0; a.guest = b! & 64 ? 1 : undefined; a.wait = Math.max(0, wait! - s.t); a.down = down ? Math.max(0.05, down - s.t) : 0;
    }
    if (s.ax) for (const key of s.ax) { const p = this.playerOf(Math.floor(key / 10)); if (p) p.allies = p.allies.filter((_, i) => i !== key % 10); }
    const lead = Math.min(0.25, this.lag);
    for (const [id, shape, x, y, angle, r, width, t, wait, foe, life, look, owner] of (s.ar ?? []) as number[][]) this.areas.push({ id: id!, shape: SHAPES[shape!]!, x: x!, y: y!, angle: angle!, r: r!, width: width!, t: t! + (foe ? lead : 0), wait: wait!, by: foe ? "foe" : "hero", life: life!, look: LOOKS[look!]!, owner: owner!, damage: 0, from: 0, tick: 0, slow: 0, push: 0, done: false });
    if (s.arx) this.areas = this.areas.filter(a => !s.arx!.includes(a.id));
    for (const [id, x, y, vx, vy, left, foe, look, back, owner, tip] of (s.sh ?? []) as number[][]) { const k = foe ? lead : 0; this.shots.push({ id: id!, x: x! + vx! * k, y: y! + vy! * k, vx: vx!, vy: vy!, r: 0.2, left: left! - k, damage: 0, by: foe ? "foe" : "hero", pierce: true, hits: new Set(), look: SHOTS[look!]!, back: !!back, slow: 0, basic: false, push: 0, skill: false, splash: 0, ally: false, done: false, owner: owner!, ...(ARROWS[tip!] && { tip: ARROWS[tip!]!.id }) }); }
    if (s.shx) for (const x of this.shots) if (s.shx.includes(x.id)) x.done = true;
    if (s.u) for (const i of s.u) { const t = this.map.things[i]; if (t) { t.used = true; if (t.shuts) unlock(this.map, t); } }
    if (s.g) { const { wave, leaving, held, ...goal } = s.g; this.goal = { ...goal, text: fromServer(goal.text) }; this.held = held; this.wave = wave; this.leaving = leaving; } if (s.n !== undefined) this.defeated = s.n; if (s.lu) this.lure = s.lu; if (s.lp && this.lure) this.lure.pal = { x: s.lp[0], y: s.lp[1] };
    for (const [id, x, y, kind, amount, item, t, by] of (o.d ?? []) as Row[]) this.drops.push({ id: id as number, x: x as number, y: y as number, kind: kind as "gold", amount: amount as number, ...(item ? { item: JSON.parse(item as string) as Item } : {}), t: t as number, done: false, ...(by ? { owner: 0, by: by as number } : { owner: this.id }) });
    if (o.dx) for (const d of this.drops) if (o.dx.includes(d.id)) d.done = true;
    if (o.m) this.mine(o.m, s.t);
    for (const e of [...(s.e ?? []), ...(o.e ?? [])]) this.hear(e as GameEvent & { i?: number }, s.t);
  }
  /** The own hero: compares where the room had it with where it was here at that moment, and slides the difference away. */
  private mine(m: number[], t: number) {
    const h = this.hero, n = m[0]!, at = (n % HISTORY) * 2, known = n > 0 && n <= this.count_ && n > this.count_ - HISTORY, x = known ? this.was[at]! : h.x, y = known ? this.was[at + 1]! : h.y, dx = m[1]! - x, dy = m[2]! - y, far = Math.hypot(dx, dy);
    if (far > 3.5) this.jump(m[1]!, m[2]!); else if (far > 0.02 && (known || n < 0)) { const k = far > 1 ? 0.35 : 0.14; this.go(h, dx * k, dy * k, 0.28); for (let i = 0; i < HISTORY; i++) { this.was[i * 2]! += dx * k; this.was[i * 2 + 1]! += dy * k; } }
    h.health = m[15]!; const left = (v: number) => (v ? Math.max(0, v - t) : 0); h.potions = m[4]!; h.potionWait = left(m[5]!); h.belt = m.slice(16, 19); h.drinkWait = left(m[19]!); h.fresh = left(m[20]!); h.strong = left(m[21]!); h.sturdy = left(m[22]!); h.toolWaits = [left(m[23]!)]; h.focus = left(m[24]!); h.shell = m[25] ?? 0; h.rising = m[26] ?? 0; h.risingTime = h.rising ? 1 : 0; h.oily = left(m[27] ?? 0); h.plated = left(m[28] ?? 0); h.quick = left(m[29] ?? 0); h.swift = left(m[30] ?? 0); h.unseen = left(m[31] ?? 0); h.quiver = ARROWS.map((_, i) => m[32 + i] ?? 0); const load = m[32 + ARROWS.length] ?? 0; const ails = 33 + ARROWS.length; h.poison = left(m[ails] ?? 0); h.dark = left(m[ails + 1] ?? 0); h.sticky = left(m[ails + 2] ?? 0); h.held = left(m[ails + 3] ?? 0); this.me.load = Math.abs(load); this.me.frenzy = load < 0 ? 1 : 0;
    // what was just used here is not yet known there
    if (n >= this.acted || n < 0) { h.vigor = Math.abs(h.vigor - m[3]!) > 1.5 ? m[3]! : h.vigor; h.dodges = m[6]!; h.dodgeWait = left(m[7]!); for (let i = 0; i < 4; i++) h.waits[i] = left(m[8 + i]!); h.momentum = left(m[12]!); h.rush = m[13]!; if (h.rush) h.rushTime = 1; }
  }
  /** The end of a map in the own save. It is also called for someone who was away in that moment. */
  settle(end: "finish" | "dead") { const s = this.stage; if (s?.floor && end === "finish") { tire(this.profile, true, DEEP.wear); noteFloor(this.profile, s.floor, true); return; } tire(this.profile, end === "finish"); if (end === "finish" && s && isOpen(this.profile, s.index, this.tier)) this.profile.cleared[s.id] = Math.max(this.profile.cleared[s.id] ?? 0, this.tier + 1); }
  private jump(x: number, y: number) { const h = this.hero; h.x = x; h.y = y; for (let i = 0; i < HISTORY; i++) { this.was[i * 2] = x; this.was[i * 2 + 1] = y; } }
  private hear(e: GameEvent & { i?: number }, t: number) {
    const mine = e.p === this.id, p = this.playerOf(e.p ?? 0);
    if ("text" in e && e.text) e.text = fromServer(e.text); if ("name" in e) e.name = fromServer(e.name);
    if (mine && (e.own || e.k === "begin" || e.k === "dodge" || e.k === "level" || e.k === "tired")) return;
    if (e.k === "cast" && p) { const skill = skillAt(p, e.i ?? -1); if (!skill) return; e = { ...e, skill }; }
    if (e.k === "stuck") { const { foe, n } = e, f = this.foes.find(f => f.id === foe); if (f) f.stuck = n; return; }
    if (e.k === "sign") this.signs = e.n + 1; if (e.k === "tell") this.told = true; if (e.k === "way") this.asked.guide = true; if (e.k === "want") this.asked.lost = true; if (e.k === "word") { this.events.push(e); return; }
    if (e.k === "xp") { if (mine) this.gain(e.n); return; }
    if (e.k === "gold") { this.profile.gold += e.n; this.me.gold += e.n; }
    if (mine && e.k === "potion" && e.paid) this.profile.stock[e.id] = Math.max(0, this.profile.stock[e.id] - 1); if (e.k === "supply") this.profile.stock[e.id] = Math.min(STOCK_MAX, this.profile.stock[e.id] + 1); if (e.k === "herb") this.profile.herbs += e.n; if (e.k === "good") addGood(this.profile, e.id, e.n); if (e.k === "arrow") this.profile.arrows[e.id] = Math.max(0, this.profile.arrows[e.id] - 1);
    if (e.k === "hunt") { this.profile.hunts[e.id] = e.n; return; }
    if (e.k === "gadget") addGadget(this.profile, e.id); if (e.k === "stars" && this.stage) this.profile.stars[this.stage.id] = Math.max(this.profile.stars[this.stage.id] ?? 0, e.n);
    if (e.k === "unit") { addUnit(this.profile, e.id); this.me.measure(this.level); }
    if (e.k === "called" && e.p === this.id) this.playerOf(this.id)!.callWait = CALL.wait;
    if (e.k === "gave") { const { uid } = e; this.giving = this.giving.filter(x => String(x.item.uid) !== uid); return; }
    if (e.k === "loot" && e.gift) receive(this.profile, e.item); else if (e.k === "loot") { this.me.found++; const known = this.profile.looks.length, where = takeItem(this.profile, e.item); e = { ...e, where, fresh: this.profile.looks.length > known }; }
    if (e.k === "finish" || e.k === "dead") { if (!this.over) this.settle(e.k); this.over = e.k; this.order = null; }
    // what others do is shown as late as they are
    if (!mine && (e.k === "begin" || e.k === "cast")) this.helds.push({ t, e }); else this.events.push(e);
  }

  /* ---------- moving on ---------- */
  override step(dt: number, input: Input) {
    this.clock += dt; this.time = this.clock; const now = this.clock - DELAY, me = this.me = this.playerOf(this.id)!, h = me.hero;
    for (const x of this.helds) if (x.t <= now) { const p = this.playerOf(x.e.p!); if (p && x.e.k === "begin") { const e = x.e, k = skillAt(p, e.index); if (k) p.hero.cast = { skill: k, index: Math.max(-1, e.index), t: 0, hit: false, angle: e.angle, to: p.hero, wind: e.wind, total: e.total }; } this.events.push(x.e); } this.helds = this.helds.filter(x => x.t > now);
    this.count_++;
    if (!h.dead && !me.word && !this.over) { const i = follow(this, dt, input); if (i.dodge && !i.aim && h.dodge <= 0 && Math.hypot(i.x, i.y) <= 0.2) { const a = wayOut(this); i.aim = { x: h.x + Math.cos(a) * 4, y: h.y + Math.sin(a) * 4 }; } this.tell(i, dt); this.stepHero(dt, { ...i, potion: false, supply: -1, tool: -1 }); } else { h.moving = false; this.tell({ ...input, x: 0, y: 0, attack: false, skill: -1, dodge: false, potion: false, supply: -1, tool: -1, load: -1, unit: -1, aim: null }, dt); }
    this.was[(this.count_ % HISTORY) * 2] = h.x; this.was[(this.count_ % HISTORY) * 2 + 1] = h.y;
    if ((me.flowWait -= dt) <= 0) { me.flowWait = 0.5; flood(this.map, h, 26, me.flow); }
    for (const p of this.players) { if (p === me) continue; const o = p.hero; this.slide(o, now); o.flash = Math.max(0, o.flash - dt); o.dodge = Math.max(0, o.dodge - dt); const c = o.cast; if (c) { c.t += dt; if (c.t >= c.wind) c.hit = true; if (c.t >= c.total) o.cast = null; } }
    for (const p of this.players) for (const a of p.allies as AllyState[]) { this.slide(a, now); a.flash = Math.max(0, a.flash - dt); a.wait = Math.max(0, a.wait - dt); if (a.down > 0) a.down = Math.max(0.01, a.down - dt); }
    for (const f of this.foes as FoeState[]) { if (f.state !== "sleep") this.slide(f, now); f.flash = Math.max(0, f.flash - dt); f.t -= dt; }
    for (const a of this.areas) { a.t += dt; if (a.t >= a.wait + a.life) a.done = true; if (a.look === "bees") { const o = this.playerOf(a.owner)?.hero; if (o) { a.x = o.x; a.y = o.y; } } }
    for (const s of this.shots) { if (s.look === "trap" && s.left <= dt && (s.vx || s.vy)) lie(s); s.x += s.vx * dt; s.y += s.vy * dt; if ((s.left -= dt) <= 0) { if (s.back) { s.back = false; s.left = 1.2; if (s.by === "foe") { s.vx = -s.vx; s.vy = -s.vy; s.left = 1.3; } } else s.done = true; } const o = this.playerOf(s.owner)?.hero; if (homing(s) && !s.back && o) { const a = Math.atan2(o.y - s.y, o.x - s.x), v = Math.hypot(s.vx, s.vy); s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; } }
    for (const x of [...this.giving]) if ((x.t += dt) > 8) { this.giving.splice(this.giving.indexOf(x), 1); receive(this.profile, x.item); }
    me.callWait = Math.max(0, me.callWait - dt); this.askWait -= dt; for (const d of this.drops) { d.t += dt; if (!d.owner) { if (this.atGift(d, me) && this.askWait <= 0 && !this.over) { this.askWait = 0.4; this.send({ k: "take", id: d.id }); } continue; } const far = Math.hypot(h.x - d.x, h.y - d.y); if (d.t > 0.45 && far < reachOf(d) && far > 0.1) { const v = Math.min(far, 12 * dt); d.x += ((h.x - d.x) / far) * v; d.y += ((h.y - d.y) / far) * v; } }
    this.areas = this.areas.filter(a => !a.done); this.shots = this.shots.filter(s => !s.done); this.drops = this.drops.filter(d => !d.done);
  }
  private slide(e: Spot & object, now: number) {
    const p = this.paths.get(e); if (!p?.length) return; while (p.length > 1 && p[1]!.t <= now) p.shift();
    const a = p[0]!, b = p[1]; if (!b || now <= a.t) { if (now >= a.t || !b) { e.x = a.x; e.y = a.y; } return; } const k = (now - a.t) / (b.t - a.t); e.x = a.x + (b.x - a.x) * k; e.y = a.y + (b.y - a.y) * k;
  }
  /** Sends what the player does: at once when a button is pressed, otherwise only when something changed. */
  private tell(i: Input, dt: number) {
    const m: InputMessage = { k: "i", n: this.count_, x: r2(i.x), y: r2(i.y), a: i.attack, s: i.skill, d: i.dodge, p: i.potion, q: i.supply, g: i.tool, w: i.load, u: i.unit, aim: i.aim && [r2(i.aim.x), r2(i.aim.y)], foe: this.order?.foe ?? 0 }, was = this.sent; this.wait -= dt;
    const press = m.d || m.p || m.q > 0 || m.g >= 0 || m.w >= 0 || m.u >= 0 || (m.s >= 0 && m.s !== was?.s), other = !was || m.a !== was.a || m.s !== was.s || m.foe !== was.foe || Math.hypot(m.x - was.x, m.y - was.y) > 0.03 || (!!m.aim && (m.a || m.s >= 0) && (!was.aim || Math.hypot(m.aim[0] - was.aim[0], m.aim[1] - was.aim[1]) > 0.3));
    if (m.d || m.s >= 0) this.acted = this.count_;
    if (press || (other && this.wait <= 0.45) || this.wait <= 0) { this.sent = m; this.wait = 0.5; this.send(m); }
  }
  /** The hero stops: the page is hidden or a window is open. */
  still() { this.order = null; this.sent = null; this.send({ k: "i", n: this.count_, x: 0, y: 0, a: false, s: -1, d: false, p: false, q: -1, g: -1, w: -1, u: -1, aim: null, foe: 0 }); }
  override use() { const t = this.nearby(); if (!t || this.hero.dead) return; if (!this.stage || t.type === "merchant") this.events.push({ k: "place", type: t.type as Thing["type"], p: this.id }); else this.send({ k: "use" }); }
  /** Put down, and not yet heard of from the room: after a while it comes back. */
  giving: { item: Item; t: number }[] = []; private askWait = 0;
  override give(item: Item) { if (this.over || this.drops.filter(d => d.by === this.id).length + this.giving.length >= PARTY.gifts) return false; delete item.craft; this.giving.push({ item, t: 0 }); this.send({ k: "give", item }); return true; }
  override reclaim() { for (const x of this.giving.splice(0)) receive(this.profile, x.item); }
  override learn(left: number) { this.send({ k: "learn", n: left }); }
  override pick(id: string) { if (!choose(this.me, id)) return false; this.send({ k: "pick", id }); return true; }
  override shout(n: number) { this.send({ k: "shout", n }); }
  override sayTo(n: number) { this.send({ k: "tell", n }); return false; }
  override answer(ar: string) { this.send({ k: "word", a: ar }); return false; }
}
