import { packMarks } from "../core/marks";
import { DEEP, stageAt, stageById } from "../content/deep";
import { comeAlong, goesDown, readBoons, startsOf } from "../core/deep";
import { ARROWS } from "../content/arrows";
import { PARTY } from "../content/balance";
import { UNITS } from "../content/units";
import { Game, noInput, type GameEvent, type Input } from "../core/game";
import type { Player } from "../core/player";
import { starsOf, type TwistId } from "../content/twists";
import { canTwist, heroOf, isOpen, type Profile } from "../core/profile";
import { fairProfile, KEPT, KINDS, LOOKS, memberOf, packMap, PRIVATE, PROTOCOL, r2, readMessage, SHAPES, SHOTS, skillIndex, slim, STATES, type InputMessage, type Own, type Row, type Shared, type ToClient, type WireEvent } from "./protocol";

const STEP = 1 / 60;
/** Seconds: a place is kept for someone who is away; a silent one stands still; without any message the connection counts as lost; an idle player leaves; before travelling. */
export const TIMES = { back: 300, silent: 1.5, lost: 10, idle: 600, travel: 5, /** A host whose connection broke stays host this long, and one who touches nothing this long. */ hostBack: 15, hostIdle: 90, /** A suggestion waits for the host; the same friend can make another after a pause. */ wish: 40, wishPause: 4, /** Without an answer to the words of the gate, until the others stop waiting. */ learn: 90, /** A player who watches the story is safe, at most this long and once on a map. */ story: 180 } as const;
interface Seat {
  id: number; key: string; name: string; profile: Profile; send: ((text: string) => void) | null; close: (() => void) | null;
  input: InputMessage | null; tap: { s: number; d: boolean; p: boolean; q: number; g: number; w: number; u: number }; /** Steps done with this input. */ age: number; quiet: number; idle: number; gone: number; budget: number; lastOwn: string; drops: Set<number>; /** Words of the gate still to answer, and seconds since the last answer while friends wait. */ words: number; held: number; /** Seconds of the story that are left; null: not watched on this map yet. */ story: number | null; /** Finds that may not have arrived yet, and the number of the last one. */ unsure: { n: number; e: WireEvent }[]; finds: number; /** Seconds until this player can suggest again. */ pause: number;
}
/** What is left of a party when the server starts again: who was in it, and where. */
interface Kept { code: string; next: number; chief: number; stage: string | null; tier: number; tw: TwistId[]; seats: { id: number; key: string; name: string; me: unknown; /** What was brought down the stairs. */ b?: string[] }[] }
/** One party. It runs the real game; players send what they do and get back what happened. It knows nothing about sockets or Cloudflare. */
export class Room {
  readonly seats: Seat[] = []; game: Game; private left = 0; private travel: { by: number; stage: number | null; tier: number; tw: TwistId[]; left: number; full: number; wait: number[] } | null = null; /** The words of this map were given out. */ private taught = false; private nextSeat = 1; /** The host by right: who started the party, or who was made host. */ private chief = 0; private shownHost = 0; private wish: { n: number; by: number; stage: number | null; tier: number; tw: TwistId[]; left: number } | null = null; private wishes = 0; private run = 1; private again = false; /** The party came down the stairs of the endless dungeon. */ private down = false;
  /** Something changed that keep() writes down. */ unsaved = false;
  private rows = { p: new Map<number, string>(), f: new Map<number, string>(), al: new Map<number, string>() }; private known = { f: new Set<number>(), ar: new Set<number>(), sh: new Set<number>(), used: new Set<number>() }; private goal = ""; private count = -1;
  constructor(readonly code: string, private random: () => number = Math.random) { this.game = new Game(null, null, 0, 1, true); }
  get empty() { return !this.seats.some(s => s.send); }
  /** Who chooses the map now. When the host is away or does not react, someone else does until the host is back. */
  get host(): number {
    const up = (s: Seat) => !!s.send && s.idle < TIMES.hostIdle, chief = this.seats.find(s => s.id === this.chief);
    if (chief && (up(chief) || (!chief.send && chief.gone < TIMES.hostBack))) return chief.id;
    return (this.seats.find(up) ?? (chief?.send ? chief : this.seats.find(s => s.send)) ?? chief ?? this.seats[0])?.id ?? 0;
  }
  /** Everything needed to go on after the server started again. A map that was not finished begins again. */
  keep(): string {
    const g = this.game; return JSON.stringify({ code: this.code, next: this.nextSeat, chief: this.chief, stage: g.finished ? null : g.stage?.id ?? null, tier: g.tier, tw: g.twists, seats: this.seats.map(s => ({ id: s.id, key: s.key, name: s.name, me: slim(s.profile), b: g.playerOf(s.id)?.boons ?? [] })) } satisfies Kept);
  }
  static load(text: string, random: () => number = Math.random): Room | null {
    try {
      const k = JSON.parse(text) as Kept, room = new Room(k.code, random); room.nextSeat = k.next; room.chief = k.chief;
      for (const s of k.seats) room.seats.push(room.seat(s.id, s.key, s.name, fairProfile(s.me)));
      const stage = stageById(k.stage); room.start(stage?.index ?? null, k.tier, k.tw); if (stage?.floor) for (const s of k.seats) { const p = room.game.playerOf(s.id); if (p) { p.boons = readBoons(s.b); p.measure(room.game.level); p.hero.health = p.sheet.health; } } room.again = !!stage; return room;
    } catch { return null; }
  }
  private seat(id: number, key: string, name: string, profile: Profile): Seat { return { id, key, name, profile, send: null, close: null, input: null, tap: { s: -1, d: false, p: false, q: -1, g: -1, w: -1, u: -1 }, age: 0, quiet: 0, idle: 0, gone: 0, budget: 120, lastOwn: "", drops: new Set(), words: 0, held: 0, story: null, unsure: [], finds: 0, pause: 0 }; }
  private key() { return Array.from({ length: 24 }, () => Math.floor(this.random() * 36).toString(36)).join(""); }

  /** The first message of a connection. Gives the seat, or null when there is no place. name: the name of the account, which counts above the one in the message. */
  join(raw: unknown, send: (text: string) => void, close: () => void, name = ""): Seat | null {
    const m = readMessage(raw), no = (why: Extract<ToClient, { k: "no" }>["why"]) => { send(JSON.stringify({ k: "no", why } satisfies ToClient)); return null; };
    if (m?.k !== "hello") return null;
    if (m.v !== PROTOCOL) return no("old");
    // an account plays in one place only: it takes over its seat, also from another window or a phone that lost the page
    let seat = (m.key ? this.seats.find(s => s.key === m.key) : undefined) ?? (name ? this.seats.find(s => s.name === name) : undefined); const back = !!seat;
    if (seat) { const old = seat.close; this.tell(seat, { k: "no", why: "moved" }); seat.send = seat.close = null; old?.(); } else if (this.seats.length >= PARTY.max) { const gone = this.seats.find(s => !s.send); if (!gone) return no("full"); this.remove(gone); }
    const profile = fairProfile(m.me);
    if (!seat) { seat = this.seat(this.nextSeat++, this.key(), "", profile); this.seats.push(seat); this.chief ||= seat.id; this.game.enter(seat.id, profile, seat.name); }
    else { seat.profile = this.game.playerOf(seat.id)!.profile; this.game.back(seat.id); this.dress(seat, m.me); }
    Object.assign(seat, { send, close, name: name || m.name || `Player ${seat.id}`, input: null, quiet: 0, idle: 0, gone: 0, budget: 120, words: profile.lesson.length, held: 0 });
    this.tell(seat, { k: "welcome", id: seat.id, key: seat.key, code: this.code }); this.party(); this.show(seat, back);
    // what was found but never arrived; a page that was opened again has its own save
    seat.unsure = m.got < 0 ? [] : seat.unsure.filter(x => x.n > m.got); if (seat.unsure.length) this.tell(seat, { k: "s", s: { t: r2(this.game.time) }, o: { e: seat.unsure.map(x => x.e), n: seat.finds } });
    if (this.travel) this.road(seat); return seat;
  }
  /** The connection is gone; the place stays free for a while. */
  drop(seat: Seat, close: () => void) { if (seat.close !== close) return; seat.send = seat.close = null; seat.gone = 0; this.game.leave(seat.id, true); this.party(); }
  private remove(seat: Seat) { const at = this.seats.indexOf(seat); if (at >= 0) this.seats.splice(at, 1); if (this.chief === seat.id) this.chief = this.host; this.game.leave(seat.id); this.party(); }
  leave(seat: Seat) { const c = seat.close; seat.send = seat.close = null; this.remove(seat); c?.(); }

  receive(seat: Seat, raw: unknown) {
    // far more than anyone can press: not a player
    if ((seat.budget -= 1) < 0) { const c = seat.close; if (c) { this.drop(seat, c); c(); } return; }
    const m = readMessage(raw), p = this.game.playerOf(seat.id); if (!m || !p) return;
    seat.quiet = 0; if (m.k !== "ping" && !(m.k === "i" && !m.x && !m.y && !m.a && m.s < 0 && !m.d && !m.p && m.q < 0 && m.g < 0 && m.w < 0 && m.u < 0)) seat.idle = 0;
    switch (m.k) {
      case "i": { if (m.x || m.y || m.a || m.s >= 0 || m.d) seat.story &&= 0; seat.input = m; seat.age = 0; const t = seat.tap; if (m.s >= 0) t.s = m.s; if (m.u >= 0) t.u = m.u; t.d ||= m.d; t.p ||= m.p; if (m.q > 0) t.q = m.q; if (m.g >= 0) t.g = m.g; if (m.w >= 0) t.w = m.w; break; }
      case "ping": if (m.a) seat.idle = 0; seat.unsure = seat.unsure.filter(x => x.n > m.got); this.tell(seat, { k: "pong", c: m.c }); break;
      case "use": if (!this.game.finished) { this.game.me = p; if (!p.away && !p.hero.dead) this.game.use(); } break;
      case "tell": this.game.me = p; if (!p.away) this.game.sayTo(m.n); break;
      case "word": this.game.me = p; if (!this.game.finished) this.game.answer(m.a); break;
      case "learn": this.game.me = p; if (!this.game.finished) this.game.learn(m.n); break;
      case "shout": this.game.me = p; if (!p.away) this.game.shout(m.n); break;
      case "gear": this.dress(seat, m.me); this.party(); break;
      case "go": {
        const s = m.stage === null ? null : stageAt(m.stage); if (s === undefined || (s === null && !this.game.stage) || (s && !(s.floor ? goesDown(this.game, s) || startsOf(seat.profile).includes(s.floor) : isOpen(seat.profile, s.index, m.tier)))) break;
        const tw = s && !s.floor && canTwist(seat.profile, s.index, m.tier) ? m.tw : [];
        // only the host sets out; for everyone else it is a suggestion
        if (seat.id === this.host) { this.setOut(seat.id, m.stage, m.tier, tw); break; }
        if (seat.pause > 0) break; seat.pause = TIMES.wishPause; this.wish = { n: ++this.wishes, by: seat.id, stage: m.stage, tier: m.tier, tw, left: TIMES.wish }; this.all({ k: "wish", n: this.wish.n, by: seat.id, stage: m.stage, stars: starsOf(tw) }); break;
      }
      case "give": { const g = this.game, uid = String(m.item.uid); g.me = p; const ok = !p.away && !p.hero.dead && g.give(m.item); g.emit({ k: "gave", uid }); if (!ok) g.emit({ k: "loot", item: m.item, where: "bag", fresh: false, gift: true }); break; }
      case "take": this.game.me = p; if (!p.away) this.game.takeGift(m.id); break;
      case "pick": this.game.me = p; if (this.game.pick(m.id)) seat.held = 0; break;
      case "story": seat.story = m.on ? seat.story ?? (this.game.stage ? TIMES.story : 0) : 0; break;
      case "words": seat.words = m.n; seat.held = 0; break;
      case "agree": { const w = this.wish; if (w && w.n === m.n && seat.id === this.host) this.setOut(w.by, w.stage, w.tier, w.tw); break; }
      case "host": if (seat.id === this.host && this.seats.some(s => s.id === m.id && s.send)) { this.chief = m.id; this.seats.find(s => s.id === m.id)!.idle = 0; this.party(); } break;
      case "wait": if (seat.id === this.host && (this.travel || this.wish)) { this.travel = this.wish = null; this.all({ k: "stay", by: seat.id }); } break;
    }
  }
  private setOut(by: number, stage: number | null, tier: number, tw: TwistId[]) {
    const t = this.travel; this.wish = null; if (t && t.stage === stage && t.tier === tier && t.tw.join() === tw.join()) return;
    const full = this.seats.filter(s => s.send).length > 1 ? TIMES.travel : 0.01; for (const s of this.seats) s.held = 0;
    this.travel = { by, stage, tier, tw, left: full, full, wait: [] }; this.travel.wait = this.behind(); this.road();
  }
  /** Who still has to answer words before everyone goes to the next map. */
  private behind() {
    const to = this.travel?.stage == null ? null : stageAt(this.travel.stage)!; if (!to) return [];
    // on the stairs everyone may choose something first; a floor asks for no words
    if (to.floor) return goesDown(this.game, to) ? this.seats.filter(s => s.send && s.held < DEEP.wait && !this.game.playerOf(s.id)?.pick).map(s => s.id) : [];
    return this.seats.filter(s => s.send && s.words > 0 && s.held < TIMES.learn).map(s => s.id);
  }
  private road(to?: Seat) { const t = this.travel!, m: ToClient = { k: "travel", by: t.by, stage: t.stage, stars: starsOf(t.tw), left: t.left, wait: t.wait }; if (to) this.tell(to, m); else this.all(m); }
  /** Other equipment, points or companions; another hero only in the camp. */
  private dress(seat: Seat, raw: unknown) {
    const p = this.game.playerOf(seat.id)!, next = fairProfile(raw), was = heroOf(p.profile).id; if (this.game.stage && next.hero !== was) { next.hero = was; next.heroes[was] = p.profile.heroes[was]; }
    seat.profile = p.profile = next; this.game.me = p; const had = p.save.id; this.game.refresh(); if (p.save.id !== had) { p.hero.health = p.sheet.health; p.hero.cast = null; }
  }

  /* ---------- time ---------- */
  /** dt: seconds since the last call. */
  tick(dt: number) {
    // with everyone away the fight stands still until somebody is back
    if (this.empty) return;
    for (const s of [...this.seats]) {
      s.budget = Math.min(120, s.budget + dt * 60); s.quiet += dt; s.idle += dt; s.pause -= dt;
      if (s.send && s.quiet > TIMES.lost) { const c = s.close!; this.drop(s, c); c(); continue; }
      if (!s.send && (s.gone += dt) > TIMES.back) this.remove(s); else if (s.send && s.idle > TIMES.idle) { this.tell(s, { k: "no", why: "idle" }); this.leave(s); }
    }
    if (this.wish && (this.wish.left -= dt) <= 0) this.wish = null; if (this.host !== this.shownHost) this.party();
    if (this.travel) {
      const t = this.travel; for (const s of this.seats) if (s.words > 0 || stageAt(t.stage ?? -1)?.floor) s.held += dt;
      const wait = this.behind(); if (wait.join() !== t.wait.join()) { t.wait = wait; t.left = t.full; this.road(); }
      if (!wait.length && (t.left -= dt) <= 0) { this.travel = null; this.start(t.stage, t.tier, t.tw); return; }
    }
    for (const s of this.seats) if (s.story) { s.story = Math.max(0, s.story - dt); const h = this.game.playerOf(s.id)?.hero; if (h) h.safe = Math.max(h.safe, 0.5); s.idle = 0; }
    this.left = Math.min(0.15, this.left + dt); let ran = false;
    while (this.left >= STEP - 1e-9) { this.left -= STEP; ran = true; this.game.step(STEP, p => this.inputOf(p)); for (const s of this.seats) s.age++; }
    // the words of a map wait for everyone who was there; how many, each player tells
    if (this.game.finished && !this.game.lost && !this.taught && !this.game.stage?.floor) { this.taught = true; for (const s of this.seats) s.words = Math.max(1, s.words); }
    if (ran) this.broadcast();
  }
  private inputOf(p: Player): Input {
    const s = this.seats.find(s => s.id === p.id), m = s?.input; if (!s || !m || s.quiet > TIMES.silent) { p.order = null; return noInput(); }
    const t = s.tap; s.tap = { s: -1, d: false, p: false, q: -1, g: -1, w: -1, u: -1 }; const aim = m.aim && { x: m.aim[0], y: m.aim[1] };
    p.order = m.foe ? { x: 0, y: 0, foe: m.foe, thing: null, way: null, wayX: 0, wayY: 0, wait: 0 } : null;
    return { x: m.x, y: m.y, attack: m.a, skill: t.s >= 0 ? t.s : m.s, dodge: t.d, potion: t.p, supply: t.q, tool: t.g, load: t.w, unit: t.u, aim };
  }
  start(stage: number | null, tier: number, tw: TwistId[] = []) {
    this.run = 1 + Math.floor(this.random() * 1e9); this.again = false; this.wish = null;
    if (this.game.events.length) this.broadcast(); this.taught = false; for (const s of this.seats) s.story = null; const gifts = this.game.drops.filter(d => !d.owner && !d.done);
    const to = stage === null ? null : stageAt(stage)!, was = this.game; this.down = goesDown(was, to);
    this.game = new Game(to, null, tier, stage === null ? 1 : Math.floor(this.random() * 1e6), true, undefined, tw);
    for (const s of this.seats) { s.input = null; s.lastOwn = ""; s.drops.clear(); this.game.enter(s.id, s.profile, s.name); if (!s.send) this.game.leave(s.id, true); }
    if (this.down) comeAlong(was, this.game);
    for (const m of Object.values(this.rows)) m.clear(); for (const k of Object.values(this.known)) k.clear(); this.goal = this.lured = ""; this.count = -1; this.left = 0;
    // what nobody picked up goes back to its owner; without one it lies at the start of the next map
    const home = new Map<Seat, WireEvent[]>(); for (const d of gifts) { const s = this.seats.find(s => s.id === d.by && s.send); if (s) home.set(s, [...(home.get(s) ?? []), { k: "loot", item: d.item!, where: "bag", fresh: false, gift: true, p: s.id }]); else this.game.drops.push({ ...d, x: this.game.map.start.x, y: this.game.map.start.y, id: this.game.nextId++, t: 0 }); }
    this.changes(); this.party(); for (const s of this.seats) this.show(s, false); for (const [s, e] of home) this.tell(s, { k: "s", s: { t: r2(this.game.time) }, o: { e } });
  }

  /* ---------- telling the players ---------- */
  private tell(s: Seat, m: ToClient) { s.send?.(JSON.stringify(m)); }
  private all(m: ToClient) { const text = JSON.stringify(m); for (const s of this.seats) s.send?.(text); }
  private party() { const host = (this.shownHost = this.host); this.unsaved = true; this.all({ k: "party", members: this.seats.map(s => memberOf(s.id, s.name, !!s.send, s.id === host, s.profile)) }); }
  /** The whole map, for someone who just arrived. */
  private show(s: Seat, back: boolean) {
    const g = this.game; s.lastOwn = ""; s.drops.clear();
    this.tell(s, { k: "map", stage: g.stage?.index ?? null, tier: g.tier, tw: g.twists, map: packMap(g.map), s: { t: r2(g.time), nf: g.foes.map(newFoe), f: g.foes.map(foeRow), p: g.players.filter(p => !p.away).map(playerRow), al: allies(g), ar: g.areas.map(areaRow), sh: g.shots.map(shotRow), u: g.map.things.flatMap((t, i) => (t.used ? [i] : [])), g: this.goalNow(), n: g.defeated, ...(g.lure && { lu: g.lure }) }, o: this.own(s, []), over: g.lost ? "dead" : g.finished ? "finish" : null, run: this.run, back, again: this.again, b: g.playerOf(s.id)?.boons ?? [], down: this.down });
  }
  private lured = ""; private pal = "";
  private goalNow() { const g = this.game; return { ...g.goal, wave: g.wave, leaving: g.leaving > 0 ? 1 : 0, held: g.held }; }
  private changed(map: Map<number, string>, rows: Row[]): { rows?: Row[]; gone?: number[] } {
    const out: Row[] = [], here = new Set<number>(); for (const r of rows) { const id = r[0] as number, text = r.join(); here.add(id); if (map.get(id) !== text) { map.set(id, text); out.push(r); } }
    const gone = [...map.keys()].filter(id => !here.has(id)); for (const id of gone) map.delete(id); return { ...(out.length && { rows: out }), ...(gone.length && { gone }) };
  }
  private fresh<T extends { id: number }>(known: Set<number>, list: T[], row: (x: T) => Row) { const now = new Set(list.map(x => x.id)), rows = list.filter(x => !known.has(x.id)).map(row), gone = [...known].filter(id => !now.has(id)); known.clear(); for (const id of now) known.add(id); return { ...(rows.length && { rows }), ...(gone.length && { gone }) }; }
  private changes(): Shared {
    const g = this.game, s: Shared = { t: r2(g.time) }, nf = this.fresh(this.known.f, g.foes, newFoe), ar = this.fresh(this.known.ar, g.areas, areaRow), sh = this.fresh(this.known.sh, g.shots, shotRow);
    if (nf.rows) s.nf = nf.rows; if (nf.gone) { s.fx = nf.gone; for (const id of nf.gone) this.rows.f.delete(id); }
    // raiders that sleep do not change
    const f: Row[] = []; for (const x of g.foes) { if (x.state === "sleep" && this.rows.f.has(x.id)) continue; const r = foeRow(x), text = r.join(); if (this.rows.f.get(x.id) !== text) { this.rows.f.set(x.id, text); f.push(r); } } if (f.length) s.f = f;
    const p = this.changed(this.rows.p, g.players.filter(p => !p.away).map(playerRow)), al = this.changed(this.rows.al, allies(g)); if (p.rows) s.p = p.rows; if (al.rows) s.al = al.rows; if (al.gone) s.ax = al.gone;
    if (ar.rows) s.ar = ar.rows; if (ar.gone) s.arx = ar.gone; if (sh.rows) s.sh = sh.rows; if (sh.gone) s.shx = sh.gone;
    const used = g.map.things.flatMap((t, i) => (t.used && !this.known.used.has(i) ? [i] : [])); if (used.length) { s.u = used; for (const i of used) this.known.used.add(i); }
    const goal = JSON.stringify(this.goalNow()); if (goal !== this.goal) { this.goal = goal; s.g = this.goalNow(); } if (g.defeated !== this.count) s.n = this.count = g.defeated; const lure = g.lure ? JSON.stringify({ ...g.lure, pal: null }) : ""; if (lure !== this.lured) { this.lured = lure; if (g.lure) s.lu = g.lure; } else if (g.lure?.pal) { const { x, y } = g.lure.pal, at = `${r2(x)} ${r2(y)}`; if (at !== this.pal) { this.pal = at; s.lp = [r2(x), r2(y)]; } }
    return s;
  }
  private own(s: Seat, events: WireEvent[]): Own {
    const g = this.game, p = g.playerOf(s.id), o: Own = {}; if (!p) return o;
    const m = ownRow(p, g.time, s.input ? s.input.n + s.age - 1 : -1), text = m.slice(1).join(); if (text !== s.lastOwn || (s.input && s.age < 4)) { s.lastOwn = text; o.m = m; }
    if (events.length) { o.e = events; const keep = events.filter(e => KEPT.has(e.k)); if (keep.length) { for (const e of keep) s.unsure.push({ n: ++s.finds, e }); if (s.unsure.length > 300) s.unsure.splice(0, s.unsure.length - 300); o.n = s.finds; } }
    const mine = g.drops.filter(d => d.owner === s.id || !d.owner), now = new Set(mine.map(d => d.id)), d = mine.filter(d => !s.drops.has(d.id)), dx = [...s.drops].filter(id => !now.has(id)); s.drops = now;
    if (d.length) o.d = d.map(d => [d.id, r2(d.x), r2(d.y), d.kind, d.amount, d.item ? JSON.stringify(d.item) : null, r2(d.t), d.by ?? 0]); if (dx.length) o.dx = dx; return o;
  }
  private broadcast() {
    const g = this.game, events = g.events.filter(e => e.k !== "shot"); g.events = []; const s = this.changes(), open = events.filter(e => !PRIVATE.has(e.k)).map(e => wire(g, e)); if (open.length) s.e = open;
    // the shared part is written once for everyone
    const text = JSON.stringify(s); for (const seat of this.seats) if (seat.send) seat.send(`{"k":"s","s":${text},"o":${JSON.stringify(this.own(seat, events.filter(e => PRIVATE.has(e.k) && e.p === seat.id).map(e => wire(g, e))))}}`);
  }
}
export type { Seat };
function wire(g: Game, e: GameEvent): WireEvent {
  if (e.k === "cast") { const p = g.playerOf(e.p!), { skill, ...rest } = e; return { ...rest, i: p ? skillIndex(p, skill) : -1, x: r2(e.x), y: r2(e.y), angle: r2(e.angle), to: { x: r2(e.to.x), y: r2(e.to.y) } }; }
  const o: Record<string, unknown> = { ...e }; for (const k in o) if (typeof o[k] === "number") o[k] = r2(o[k] as number); return o as unknown as WireEvent;
}
const bits = (...b: boolean[]) => b.reduce((n, x, i) => n | (Number(x) << i), 0);
const until = (g: number, left: number) => (left > 0 ? Math.round((g + left) * 10) / 10 : 0);
const newFoe = (f: Game["foes"][number]): Row => [f.id, KINDS.indexOf(f.boss ? f.boss.id : f.def.id), f.trait, bits(!!f.boss, f.captain, !!f.sack), f.pack];
const foeRow = (f: Game["foes"][number]): Row => [f.id, r2(f.x), r2(f.y), Math.max(1, Math.ceil((f.health / f.max) * 1000)), STATES.indexOf(f.state), bits(f.face > 0, f.moving, f.stun > 0, f.slow > 0, f.angry, f.guard > 0, f.hidden, f.bare, !!f.loot, f.act === "roll") | (f.def.trick === "shield" ? (Math.round(f.look / (Math.PI / 8)) & 15) << 10 : 0), packMarks(f), f.def.trick === "hunt" ? (f.state === "sleep" ? 0 : f.mark) : f.act === "hold" ? f.mark : 0];
const playerRow = (p: Player): Row => { const h = p.hero; return [p.id, r2(h.x), r2(h.y), bits(h.face > 0, h.moving, h.dodge > 0, h.spin > 0, h.ward > 0, h.dead, h.close, !!p.word, h.unseen > 0, h.poison > 0, h.dark > 0, h.sticky > 0, h.held > 0), Math.ceil(h.health), p.sheet.health, Math.ceil(h.down), Math.round(h.help * 20) / 20]; };
const areaRow = (a: Game["areas"][number]): Row => [a.id, SHAPES.indexOf(a.shape), r2(a.x), r2(a.y), r2(a.angle), r2(a.r), r2(a.width), r2(a.t), r2(a.wait), a.by === "foe" ? 1 : 0, r2(a.life), LOOKS.indexOf(a.look), a.owner];
const shotRow = (s: Game["shots"][number]): Row => [s.id, r2(s.x), r2(s.y), r2(s.vx), r2(s.vy), r2(s.left), s.by === "foe" ? 1 : 0, SHOTS.indexOf(s.look), s.back ? 1 : 0, s.owner, ARROWS.findIndex(a => a.id === s.tip)];
/** key: player × 10 + place in the team. */
const allies = (g: Game): Row[] => g.players.filter(p => !p.away).flatMap(p => p.allies.map((a, i) => [p.id * 10 + i, UNITS.indexOf(a.kind), a.star, r2(a.x), r2(a.y), bits(a.face > 0, a.moving, a.state === "wind", a.act > 0, !!a.rush, a.rally > 0, !!a.guest), Math.ceil((a.health / a.max) * 100), until(g.time, a.wait), until(g.time, a.down)]));
const ownRow = (p: Player, t: number, n: number) => { const h = p.hero; return [n, r2(h.x), r2(h.y), Math.floor(h.vigor), h.potions, until(t, h.potionWait), h.dodges, h.dodges < p.charges ? until(t, h.dodgeWait) : 0, ...h.waits.map(w => until(t, w)), until(t, h.momentum), h.rush, h.rhythm, Math.floor(h.health), ...h.belt, until(t, h.drinkWait), until(t, h.fresh), until(t, h.strong), until(t, h.sturdy), ...h.toolWaits.map(w => until(t, w)), until(t, h.focus), Math.ceil(h.shell), h.rising, until(t, h.oily), until(t, h.plated), until(t, h.quick), until(t, h.swift), until(t, h.unseen), ...h.quiver, r2(p.frenzy > 0 || p.whirl > 0 ? -p.load : p.load), until(t, h.poison), until(t, h.dark), until(t, h.sticky), until(t, h.held)]; };
