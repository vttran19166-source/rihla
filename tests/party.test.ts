import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { HEROES } from "../src/content/heroes";
import { OASIS } from "../src/content/oasis";
import { PARTY } from "../src/content/balance";
import { Game, noInput, type Input } from "../src/core/game";
import { baseOfType, makeItem } from "../src/core/items";
import { newProfile, type Profile } from "../src/core/profile";
import { isRight } from "../src/core/lure";
import { Mirror } from "../src/net/mirror";
import { cleanName, fairProfile, newCode, PROTOCOL, readCode, readMessage, slim, type ToClient, type ToServer } from "../src/net/protocol";
import { Room, TIMES, type Seat } from "../src/net/room";
import { seeded } from "../src/core/rng";
import { player } from "./helpers";

/** Several players on one map, without a network. */
function party(n: number, stage = 0) { const g = new Game(STAGES[stage]!, null, 0, 3, true); for (let i = 0; i < n; i++) { const p = g.enter(i + 1, player(HEROES[i % 5]!.id)); p.hero.safe = 0; } g.foes = []; return g; }
const run = (g: Game, seconds: number, input: Partial<Input> = {}) => { for (let t = 0; t < seconds; t += 1 / 60) g.step(1 / 60, { ...noInput(), ...input }); };
/** A player at home: a profile, a line with a delay, and the copy of the game on the screen. */
class Home {
  mirror: Mirror | null = null; seat: Seat | null = null; no = ""; id = 0; key = ""; members = 0; waits: number[] = []; got = 0; private out: { at: number; m: ToServer }[] = []; private inn: { at: number; text: string }[] = []; close = () => { if (this.seat) this.room.drop(this.seat, this.close); this.seat = null; };
  constructor(private room: Room, private clock: { t: number }, readonly profile: Profile, private delay = 0, key = "") { const hello = { k: "hello", v: PROTOCOL, name: "Test", key, got: -1, me: slim(profile) }; this.seat = room.join(JSON.stringify(hello), text => this.inn.push({ at: clock.t + delay, text }), this.close); this.pull(); }
  send = (m: ToServer) => { this.out.push({ at: this.clock.t + this.delay, m }); };
  pull() {
    while (this.inn[0] && this.inn[0].at <= this.clock.t) { const text = this.inn.shift()!.text, m = JSON.parse(text) as ToClient; this.got += text.length; if (m.k === "no") this.no = m.why; if (m.k === "travel") this.waits = m.wait; if (m.k === "welcome") { this.id = m.id; this.key = m.key; } if (m.k === "party") { this.members = m.members.length; this.last = m; this.mirror?.members(m.members); } if (m.k === "map") { this.mirror = new Mirror(m, this.id, this.profile, this.send); this.mirror.lag = this.delay * 2; if (this.last) this.mirror.members(this.last.members); } if (m.k === "s") this.mirror?.take(m.s, m.o); }
    while (this.out[0] && this.out[0].at <= this.clock.t) { const m = this.out.shift()!.m; if (this.seat) this.room.receive(this.seat, JSON.stringify(m)); }
  }
  private last: Extract<ToClient, { k: "party" }> | null = null;
}
function world(n: number, delay = 0) { const clock = { t: 0 }, room = new Room("BCDFG", seeded(5)), homes = Array.from({ length: n }, (_, i) => { const p = newProfile(); p.hero = HEROES[i % 5]!.id; return new Home(room, clock, p, delay); }); return { clock, room, homes }; }
function pass(w: ReturnType<typeof world>, seconds: number, input: (h: Home, i: number) => Input = () => noInput()) { for (let k = 0; k < seconds * 60; k++) { w.clock.t += 1 / 60; w.homes.forEach((h, i) => { h.pull(); h.mirror?.step(1 / 60, input(h, i)); }); if (k % 2) w.room.tick(1 / 30); } }

describe("several players in one game", () => {
  it("the leader who asks: a friend answers over the network, and everyone sees whom he follows and where he falls", () => {
    const w = world(2, 0.04), [a, b] = w.homes as [Home, Home]; a.profile.cleared = b.profile.cleared = Object.fromEntries(STAGES.map(s => [s.id, 1])); for (const h of [a, b]) { h.profile.heroes[h.profile.hero!].level = 30; h.send({ k: "gear", me: slim(h.profile) }); } pass(w, 0.2); a.send({ k: "go", stage: 17, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5);
    const g = w.room.game, f = g.foes.find(f => f.boss)!; expect(g.stage!.index).toBe(17); g.foes = [f]; f.health = f.max = 1e7; f.state = "walk"; const safe = (n: number) => { for (const p of g.players) p.hero.safe = 99; pass(w, n); }; for (const p of g.players) { p.hero.x = f.x - 2; p.hero.y = f.y; } safe(0.2);
    for (let i = 0; i < 40 && !b.mirror!.lure?.open; i++) safe(0.5); const l = b.mirror!.lure!; expect(l.open).toBe(true); expect(l.pits).toEqual(g.lure!.pits); b.mirror!.sayTo(l.options.findIndex((_, n) => isRight(l, n))); safe(0.3); expect(g.lure!.by).toBe(b.id); expect(a.mirror!.lure!.by).toBe(b.id);
    const pit = g.lure!.pits[g.lure!.item]!, p = g.playerOf(b.id)!; f.state = "walk"; f.x = pit.x + 1.5; f.y = pit.y; p.hero.x = pit.x - 2; p.hero.y = pit.y; for (let i = 0; i < 12 && a.mirror!.lure!.phase !== "stuck"; i++) safe(0.5); expect(a.mirror!.lure!.phase).toBe("stuck"); expect(a.mirror!.foes.find(f => f.boss)!.bare).toBe(true);
    expect(readMessage(JSON.stringify({ k: "tell", n: 99 }))).toEqual({ k: "tell", n: 7 }); expect(g.sayTo(7)).toBe(false);
  });
  it("the camel of the Pepper General walks to the friend who called it, on every screen", () => {
    const w = world(2, 0.04), [a, b] = w.homes as [Home, Home]; a.profile.cleared = b.profile.cleared = Object.fromEntries(STAGES.map(s => [s.id, 1])); for (const h of [a, b]) { h.profile.heroes[h.profile.hero!].level = 30; h.send({ k: "gear", me: slim(h.profile) }); } pass(w, 0.2); a.send({ k: "go", stage: 23, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5);
    const g = w.room.game, f = g.foes.find(f => f.boss)!; g.foes = [f]; f.health = f.max = 1e7; f.state = "walk"; const safe = (n: number) => { for (const p of g.players) p.hero.safe = 99; pass(w, n); }; for (const p of g.players) { p.hero.x = f.x - 2; p.hero.y = f.y; } safe(0.2);
    for (let part = 0; part < 2; part++) { for (let i = 0; i < 40 && !(b.mirror!.lure?.open && b.mirror!.lure.part === part); i++) { if (g.lure!.phase === "follow") { const h = g.playerOf(b.id)!.hero; h.x = f.x - 1.5; h.y = f.y; } safe(0.25); } const l = b.mirror!.lure!; expect(l.part).toBe(part); b.mirror!.sayTo(l.options.findIndex((_, n) => isRight(l, n))); safe(0.3); }
    expect(a.mirror!.lure!.phase).toBe("stuck"); for (const h of [a, b]) { expect(Math.abs(h.mirror!.lure!.pal!.x - g.lure!.pal!.x)).toBeLessThan(0.8); expect(Math.abs(h.mirror!.lure!.pal!.y - g.lure!.pal!.y)).toBeLessThan(0.8); }
  });
  it("everyone gets their own loot and experience", () => {
    const g = party(3), f = g.addFoe({ x: g.hero.x + 1, y: g.hero.y, foe: "tomato", pack: 1000, trait: "swift" }, true); g.me = g.players[1]!; g.hitFoe(f, 1e6, null, false);
    for (const p of g.players) { expect(p.save.xp).toBeGreaterThan(0); expect(g.drops.some(d => d.owner === p.id && d.kind === "item")).toBe(true); }
    run(g, 3); for (const d of g.drops) expect(g.playerOf(d.owner)).toBeTruthy(); expect(g.players[0]!.profile).not.toBe(g.players[1]!.profile);
  });
  it("more players meet tougher raiders and bring fewer companions", () => {
    const g = party(1), f = g.addFoe({ x: 1, y: 1, foe: "tomato", pack: 1 }), alone = f.max; expect(g.room).toBe(3); for (let i = 2; i <= 6; i++) g.enter(i, player()); expect(f.max / alone).toBeCloseTo(1 + PARTY.foeHealth * 5, 1); expect(g.room).toBe(1); expect(g.addFoe({ x: 1, y: 1, foe: "tomato", pack: 1 }).max / f.max).toBeCloseTo(1, 1);
    for (let i = 2; i <= 6; i++) g.leave(i); expect(Math.abs(f.max - alone)).toBeLessThan(4); expect(g.players.length).toBe(1);
  });
  it("a friend helps a knocked out hero up; the map is only lost when everyone is down", () => {
    const g = party(2), [a, b] = g.players as [typeof g.players[0], typeof g.players[0]]; const knock = (p: typeof a) => { p.hero.safe = 0; g.me = p; const f = g.addFoe({ x: p.hero.x, y: p.hero.y, foe: "tomato", pack: 9 }, true); f.damage = 1e6; f.health = 1e9; for (let k = 0; k < 600 && !p.hero.dead; k++) { for (const o of g.players) if (o !== p) o.hero.safe = 1; g.step(1 / 60, noInput()); } g.foes = []; g.areas = []; };
    knock(a); expect(a.hero.dead).toBe(true); expect(g.lost).toBe(false); b.hero.x = a.hero.x + 0.5; b.hero.y = a.hero.y; run(g, PARTY.helpTime + 0.2); expect(a.hero.dead).toBe(false); expect(a.hero.health).toBeGreaterThan(1);
    knock(a); b.hero.x += 6; run(g, 5); expect(a.hero.dead).toBe(true); knock(b); run(g, 0.05); expect(g.lost).toBe(true); expect(g.finished).toBe(true);
  });
  it("a friend of a low level is lifted up, but finds loot it can use", () => {
    const g = new Game(STAGES[20]!, null, 0, 3, true), p = g.enter(1, player()); const alone = new Game(STAGES[20]!, player(), 0, 3); expect(p.sheet.damage).toBeGreaterThan(alone.sheet.damage * 3); g.dropItem(p.hero.x, p.hero.y); expect(g.drops[0]!.item!.level).toBeLessThanOrEqual(1 + PARTY.lootAhead + 1);
  });
  const chest = (g: Game, type: "chest" | "wordchest") => { const t = { type, x: g.players[0]!.hero.x, y: g.players[0]!.hero.y, used: false }; g.map.things.unshift(t); g.me = g.players[0]!; g.use(); return t; };
  const say = (g: Game, i: number, right: boolean) => { const p = g.players[i]!; g.me = p; return g.answer(right ? p.word!.word.ar : "?"); };
  const items = (g: Game, id: number) => g.drops.filter(d => d.owner === id && d.kind === "item").length;
  it("a chest opens at once, and everyone gets their share with their own word; a mistake asks another one", () => {
    for (const type of ["chest", "wordchest"] as const) {
      const g = party(3), t = chest(g, type); expect(t.used).toBe(true); run(g, 0.1); expect(g.events.filter(e => e.k === "word").map(e => e.p)).toEqual([1, 2, 3]);
      say(g, 0, true); const best = type === "wordchest" ? 3 : 2; expect([items(g, 1), items(g, 2), items(g, 3)]).toEqual([best, 0, 0]); const first = g.players[1]!.word!.word; expect(say(g, 1, false)).toBe(false); expect(g.players[1]!.word!.word).not.toBe(first);
      say(g, 1, true); expect(items(g, 2)).toBe(2); g.as(3, () => g.learn(-1)); expect(items(g, 3)).toBe(1); run(g, 0.1); expect(g.players.some(p => p.word || p.owed.length)).toBe(false);
    }
  });
  it("whoever has answered walks on while the others are safe, and a word does not wait for ever, also with mistakes", () => {
    const g = party(2), t = chest(g, "wordchest"), [a, b] = g.players as [Game["me"], Game["me"]]; run(g, 0.1); say(g, 0, true); const x = a.hero.x, y = b.hero.x, health = b.hero.health; b.hero.safe = 0; const f = g.addFoe({ x: b.hero.x + 1, y: b.hero.y, foe: "tomato", pack: 1 }, true); f.damage = 1e6; a.hero.safe = 99;
    run(g, 1, { x: -1 }); expect(Math.abs(a.hero.x - x)).toBeGreaterThan(1); expect(b.hero.x).toBeCloseTo(y, 1); expect(b.hero.health).toBe(health); expect(t.used).toBe(true); g.foes = []; g.areas = []; run(g, PARTY.wordTime - 3); say(g, 1, false); run(g, 2.5); expect(b.word).toBeNull(); expect(b.found + items(g, 2)).toBe(1); expect(g.events.filter(e => e.k === "free").map(e => e.p)).toEqual([2]);
  });
  it("a fight is not interrupted by a chest: the word comes afterwards, also after a lost connection, and at the end of the map there is a small share", () => {
    const g = party(3), [, b, c] = g.players as [Game["me"], Game["me"], Game["me"]], spot = { ...g.map.exit }; b.hero.x = spot.x; b.hero.y = spot.y; const f = g.addFoe({ x: spot.x - 1, y: spot.y, foe: "tomato", pack: 1 }, true); f.damage = 0; f.health = 1e9; chest(g, "chest"); run(g, 0.5); expect(b.word).toBeNull(); expect(b.owed).toHaveLength(1);
    g.foes = []; run(g, 0.1); expect(b.word).toBeTruthy(); say(g, 1, true); expect(g.drops.filter(d => d.owner === 2).every(d => Math.hypot(d.x - b.hero.x, d.y - b.hero.y) < 4)).toBe(true);
    g.leave(3, true); expect(c.word).toBeNull(); g.back(3); run(g, 0.1); expect(c.word).toBeTruthy(); const found = c.found; g.goal.done = true; for (const p of g.players) Object.assign(p.hero, spot); g.me = b; g.use(); run(g, 0.1); expect(g.finished).toBe(true); expect(c.found).toBeGreaterThan(found); expect(c.word).toBeNull();
  });
  it("alone in a party an ordinary chest just opens", () => { const g = party(1), t = chest(g, "chest"); expect(t.used).toBe(true); });
  it("everyone leaves together through the gate, also when someone stays behind", () => {
    const g = party(2); g.goal.done = true; const { exit } = g.map; g.me = g.players[0]!; g.hero.x = exit.x; g.hero.y = exit.y; g.use(); expect(g.finished).toBe(false); run(g, PARTY.gateTime + 0.5); expect(g.finished).toBe(true); for (const p of g.players) expect(p.profile.cleared[STAGES[0]!.id]).toBe(1);
  });
});
describe("a party over a connection", () => {
  it("takes six players and no seventh, and keeps the place of someone who falls out", () => {
    const w = world(6); expect(w.room.seats.length).toBe(6); expect(new Home(w.room, w.clock, newProfile()).no).toBe("full");
    const h = w.homes[2]!; h.close(); pass(w, 1); expect(w.room.seats.length).toBe(6); const again = new Home(w.room, w.clock, h.profile, 0, h.key); expect(again.id).toBe(h.id); expect(again.mirror).toBeTruthy(); again.close(); w.homes.splice(2, 1); pass(w, TIMES.back + 1); expect(w.room.seats.length).toBe(5); expect(w.homes[0]!.members).toBe(5);
  });
  it("shows everyone the same map and walks without delay", () => {
    const w = world(6, 0.06); pass(w, 0.5); w.homes[0]!.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5); for (const h of w.homes) expect(h.mirror!.stage).toBe(STAGES[0]);
    const h = w.homes[1]!, x0 = h.mirror!.hero.x, y0 = h.mirror!.hero.y; pass(w, 0.1, x => (x === h ? { ...noInput(), x: 1 } : noInput())); expect(Math.hypot(h.mirror!.hero.x - x0, h.mirror!.hero.y - y0)).toBeGreaterThan(0.2);
    const rng = seeded(3); let dir = 0; pass(w, 6, x => { if (rng() < 0.01) dir = rng() * 6; return x.mirror!.players.length ? { ...noInput(), x: Math.cos(dir + x.id), y: Math.sin(dir + x.id) } : noInput(); }); pass(w, 1);
    for (const h of w.homes) for (const p of w.room.game.players) { const q = h.mirror!.playerOf(p.id)!; expect(Math.hypot(q.hero.x - p.hero.x, q.hero.y - p.hero.y), `${h.id} sees ${p.id}`).toBeLessThan(0.25); }
    expect(h.mirror!.map.things.length).toBe(w.room.game.map.things.length);
  });
  it("a pile of wood gives everyone the same, and it is saved at home", () => {
    const w = world(2, 0.04); w.homes[0]!.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5); const g = w.room.game, pile = g.map.things.find(t => t.type === "pile")!; g.foes = []; for (const p of g.players) Object.assign(p.hero, { x: pile.x, y: pile.y });
    pass(w, 3); expect(pile.used).toBe(true); for (const h of w.homes) expect(h.profile.goods.wood).toBe(OASIS.pile[0]);
  });
  it("fighting, loot and experience arrive in the own save", () => {
    const w = world(3, 0.04); w.homes[0]!.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5); const g = w.room.game; g.foes = []; const p = g.players[0]!; for (let i = 0; i < 5; i++) { const f = g.addFoe({ x: p.hero.x + 1, y: p.hero.y + i * 0.2, foe: "tomato", pack: 1, trait: "swift" }, true); f.health = 2; }
    pass(w, 5, h => ({ ...noInput(), attack: h.id === 1 })); expect(g.defeated).toBe(5); expect(w.homes[0]!.mirror!.defeated).toBe(5); expect(w.homes[0]!.mirror!.foes.length).toBe(0);
    for (const h of w.homes) { const s = h.profile.heroes[h.profile.hero!], there = g.playerOf(h.id)!.save; expect(s.level).toBe(there.level); expect(s.xp).toBe(there.xp); } expect(w.homes[0]!.profile.bag.length).toBeGreaterThan(0);
  });
  it("a key found by one opens the door for all, and whoever comes later finds it open", () => {
    const w = world(2, 0.04), [a, b] = w.homes as [Home, Home]; for (const h of w.homes) { for (const s of STAGES.slice(0, 4)) h.profile.cleared[s.id] = 1; h.profile.heroes[h.profile.hero!].level = 20; h.send({ k: "gear", me: slim(h.profile) }); } pass(w, 0.2);
    let g = w.room.game; for (let n = 0; n < 8 && !g.map.things.some(t => t.type === "door"); n++) { w.room.start(4, 0); g = w.room.game; } pass(w, 0.5); g.foes = []; const door = g.map.things.find(t => t.type === "door")!, key = g.map.things.find(t => t.type === "key" && t.lock === door.lock)!, shut = (h: Home) => door.shuts!.every(i => h.mirror!.map.tiles[i] === 4);
    expect(shut(a) && shut(b)).toBe(true); Object.assign(g.playerOf(a.id)!.hero, { x: key.x, y: key.y }); pass(w, 0.5); expect(b.mirror!.hasKey(door.lock!)).toBe(true);
    Object.assign(g.playerOf(b.id)!.hero, door.alongX ? { x: door.x - 1, y: door.y } : { x: door.x, y: door.y - 1 }); b.send({ k: "use" }); pass(w, 0.5); expect(door.used).toBe(true); expect(shut(a) || shut(b)).toBe(false);
    b.close(); pass(w, 0.5); const again = new Home(w.room, w.clock, b.profile, 0, b.key); expect(shut(again)).toBe(false);
  });
  it("the big moment fills and is shown on the own screen, and friends see it happen", () => {
    const w = world(2, 0.04), [a, b] = w.homes as [Home, Home]; a.profile.hero = "wanderer"; a.profile.heroes.wanderer.worn.weapon = makeItem(1, "wanderer", seeded(1), { base: baseOfType("twin"), exact: 1 }); a.send({ k: "gear", me: slim(a.profile) }); pass(w, 0.2); a.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5);
    const g = w.room.game, p = g.playerOf(a.id)!; g.foes = []; const f = g.addFoe({ x: p.hero.x + 1.2, y: p.hero.y, foe: "tomato", pack: 1 }, true); f.health = f.max = 1e7; f.stun = 99; pass(w, 1.2, h => ({ ...noInput(), attack: h === a })); expect(p.load).toBeGreaterThan(0.1); expect(a.mirror!.me.load).toBeGreaterThan(0); expect(Math.abs(a.mirror!.me.load - p.load)).toBeLessThan(0.3);
    p.load = 0.99; p.loadLeft = 8; pass(w, 1, h => ({ ...noInput(), attack: h === a })); expect(p.frenzy).toBeGreaterThan(0); expect(a.mirror!.me.frenzy).toBeGreaterThan(0); expect(b.mirror!.playerOf(a.id)!.arm.id).toBe("twin");
    a.mirror!.profile.hunts = {}; g.emit({ k: "hunt", id: "pick", n: 5 }); g.events.at(-1)!.p = a.id; pass(w, 0.3); expect(a.profile.hunts.pick).toBe(5); expect(b.profile.hunts.pick).toBeUndefined();
  });
  it("a map beaten together counts at home, and what was used leaves the store there", () => {
    const w = world(2, 0.04); for (const h of w.homes) { h.profile.stock.stamina = 2; h.send({ k: "gear", me: slim(h.profile) }); } pass(w, 0.2); w.homes[0]!.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5); const g = w.room.game; g.foes = []; g.goal.done = true; g.map.things = g.map.things.filter(t => t.type === "exit"); for (const p of g.players) { p.hero.vigor = 5; p.hero.free = [0, 0, 0, 0]; }
    let n = 0; pass(w, 1, h => ({ ...noInput(), supply: h.id === 1 && n++ === 5 ? 1 : -1 })); expect(w.homes[0]!.profile.stock.stamina).toBe(1); expect(w.homes[1]!.profile.stock.stamina).toBe(2); expect(w.homes[0]!.mirror!.players.find(p => p.id === 1)!.hero.belt[0]).toBe(2);
    for (const p of g.players) Object.assign(p.hero, { x: g.map.exit.x, y: g.map.exit.y }); w.homes[0]!.send({ k: "use" }); pass(w, PARTY.gateTime + 1); for (const h of w.homes) { expect(h.profile.cleared[STAGES[0]!.id]).toBe(1); expect(Object.values(h.profile.heroes[h.profile.hero!].worn)[0]!.wear).toBeGreaterThan(0); }
  });
  it("a friend sees what a gadget does, and its own timers", () => {
    const start = (id: "flag" | "bush" | "whistle" | "hive") => { const w = world(2, 0.04), [a, b] = w.homes as [Home, Home]; a.profile.gadgets = { [id]: 1 }; a.profile.heroes[a.profile.hero!].tools = [id]; a.send({ k: "gear", me: slim(a.profile) }); pass(w, 0.2); a.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5);
      const g = w.room.game; g.foes = []; const p = g.playerOf(a.id)!, f = g.addFoe({ x: p.hero.x + 1.5, y: p.hero.y, foe: "tomato", pack: 1 }, true); f.health = f.max = 1e6; f.stun = 99; let n = 0; pass(w, 1, x => ({ ...noInput(), tool: x === a && n++ === 3 ? 0 : -1 })); return { w, a, b, p, seen: b.mirror!.playerOf(a.id)! }; };
    expect(start("flag").b.mirror!.areas.some(x => x.look === "flag")).toBe(true);
    const u = start("bush"); expect(u.p.hero.unseen).toBeGreaterThan(3); expect(Math.abs(u.a.mirror!.hero.unseen - u.p.hero.unseen)).toBeLessThan(0.4); expect(u.seen.hero.unseen).toBeGreaterThan(0); expect(u.b.mirror!.hero.unseen).toBe(0); expect(Math.abs(u.a.mirror!.hero.vigor - u.p.hero.vigor)).toBeLessThan(3);
    const q = start("whistle"), n = q.p.allies.length; expect(q.p.allies.at(-1)!.guest).toBeGreaterThan(10); expect(q.seen.allies.at(-1)!.guest).toBeTruthy(); pass(q.w, 19); expect(q.p.allies).toHaveLength(n - 1); expect(q.seen.allies).toHaveLength(n - 1);
    const h = start("hive"), bees = h.b.mirror!.areas.find(x => x.look === "bees")!; h.p.hero.x += 1; pass(h.w, 0.6); expect(bees.x).toBeCloseTo(h.p.hero.x, 0);
  });
  it("a challenge, gadgets and what they bring work with friends", () => {
    const w = world(2, 0.04), [a, b] = w.homes as [Home, Home]; for (const h of [a, b]) { h.profile.gadgets = { net: 1 }; h.profile.heroes[h.profile.hero!].tools = ["net"]; h.send({ k: "gear", me: slim(h.profile) }); } pass(w, 0.2); a.send({ k: "go", stage: 0, tier: 0, tw: ["fast"] }); pass(w, TIMES.travel + 0.5); expect(w.room.game.stars).toBe(0);
    a.profile.cleared[STAGES[0]!.id] = 1; a.send({ k: "gear", me: slim(a.profile) }); pass(w, 0.2); a.send({ k: "go", stage: 0, tier: 0, tw: ["fast", "dry", "tired"] }); pass(w, TIMES.travel + 0.5); const g = w.room.game; expect(g.stars).toBe(4); expect(b.mirror!.stars).toBe(4); expect(b.mirror!.hero.potions).toBe(0);
    g.foes = []; const p = g.playerOf(a.id)!, f = g.addFoe({ x: p.hero.x + 1.5, y: p.hero.y, foe: "tomato", pack: 1 }, true); f.health = f.max = 1e6; let n = 0; pass(w, 1, h => ({ ...noInput(), tool: h === a && n++ === 3 ? 0 : -1 })); expect(p.hero.toolWaits[0]).toBeGreaterThan(10); expect(Math.abs(a.mirror!.hero.toolWaits[0]! - p.hero.toolWaits[0]!)).toBeLessThan(0.4); expect(f.health).toBeLessThan(f.max);
    g.foes = []; g.goal.done = true; for (const q of g.players) Object.assign(q.hero, { x: g.map.exit.x, y: g.map.exit.y }); a.send({ k: "use" }); pass(w, PARTY.gateTime + 1); for (const h of [a, b]) { expect(h.profile.stars[STAGES[0]!.id]).toBe(4); expect(Object.values(h.profile.gadgets).reduce((x, y) => x + y, 0)).toBe(2); }
  });
  it("the party leaves for the next map without waiting for words; whoever answers them there is safe", () => {
    const w = world(3, 0.04), [a, b] = w.homes as [Home, Home]; a.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5); const g = w.room.game; expect(g.stage).toBe(STAGES[0]); g.foes = []; g.goal.done = true; for (const p of g.players) Object.assign(p.hero, { x: g.map.exit.x, y: g.map.exit.y }); a.send({ k: "use" }); pass(w, 1); expect(g.finished).toBe(true);
    a.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, 1); expect(a.waits).toEqual([]); expect(w.room.game).toBe(g); pass(w, TIMES.travel); expect(w.room.game).not.toBe(g);
    b.send({ k: "story", on: true }); pass(w, 4); expect(w.room.game.playerOf(b.id)!.hero.safe).toBeGreaterThan(0.3); expect(w.room.game.playerOf(a.id)!.hero.safe).toBeLessThanOrEqual(0);
  });
  it("everyone gets a word over the connection, and the chest is open for all", () => {
    const w = world(2, 0.04), [a, b] = w.homes as [Home, Home]; a.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 0.5); const g = w.room.game, i = g.map.things.findIndex(t => t.type === "chest"), t = g.map.things[i]!; g.foes = []; Object.assign(g.playerOf(a.id)!.hero, { x: t.x, y: t.y }); for (const h of [a, b]) h.mirror!.events = []; a.send({ k: "use" }); pass(w, 0.3); expect(b.mirror!.map.things[i]!.used).toBe(true);
    const e = a.mirror!.events.find(e => e.k === "word"); if (e?.k !== "word") throw new Error("no word"); a.mirror!.answer(e.word.ar); expect(b.mirror!.events.some(e => e.k === "word")).toBe(true); b.mirror!.learn(-1); pass(w, 0.3); expect(g.players.some(p => p.word)).toBe(false); expect(b.mirror!.events.some(e => e.k === "free" && e.p === b.id)).toBe(true); expect(a.mirror!.events.some(e => e.k === "free")).toBe(false);
  });
  it("sends little enough for a phone", () => { const w = world(6, 0.04); w.homes[0]!.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 1); const b = w.homes[0]!.got; pass(w, 5, h => ({ ...noInput(), attack: true, x: Math.sin(h.id), y: Math.cos(h.id) })); expect((w.homes[0]!.got - b) / 5).toBeLessThan(40_000); });
  it("changing the hero only works in the camp", () => { const w = world(1), h = w.homes[0]!; h.profile.hero = "archer"; h.send({ k: "gear", me: slim(h.profile) }); pass(w, 0.2); expect(w.room.game.players[0]!.kind.id).toBe("archer"); h.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, 1); h.send({ k: "gear", me: slim({ ...h.profile, hero: "guide" }) }); pass(w, 0.2); expect(w.room.game.players[0]!.kind.id).toBe("archer"); });
  it("a closed map cannot be chosen, and the host can stop the journey", () => { const w = world(2); w.homes[0]!.send({ k: "go", stage: 5, tier: 0, tw: [] }); pass(w, 7); expect(w.room.game.stage).toBeNull(); w.homes[0]!.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, 2); w.homes[0]!.send({ k: "wait" }); pass(w, 6); expect(w.room.game.stage).toBeNull(); });
});
describe("a host, and coming back", () => {
  const join = (room: Room, name: string, more: object = {}) => { const got: ToClient[] = [], p = player(), end = { n: 0 }, close = () => { end.n++; }; const seat = room.join(JSON.stringify({ k: "hello", v: PROTOCOL, name, key: "", got: -1, me: slim(p), ...more }), t => got.push(JSON.parse(t)), close, name); return { seat: seat!, got, end, say: (m: object) => room.receive(seat!, JSON.stringify(m)), last: <K extends ToClient["k"]>(k: K) => got.filter(m => m.k === k).at(-1) as Extract<ToClient, { k: K }> | undefined }; };
  type J = ReturnType<typeof join>;
  const go = { k: "go", stage: 0, tier: 0, tw: [] }, live = (room: Room, seconds: number, who: J[]) => { for (let t = 0; t < seconds; t += 0.05) { for (const j of who) j.say({ k: "ping", c: 1, a: true, got: -1 }); room.tick(0.05); } };
  const three = () => { const room = new Room("BCDFG", seeded(2)); return { room, a: join(room, "Ali"), b: join(room, "Bilal"), c: join(room, "Cem") }; };
  it("only the host starts and stops the countdown, and nobody else can make it start again", () => {
    const { room, a, b, c } = three(), all = [a, b, c]; expect(room.host).toBe(a.seat.id); a.say(go); live(room, 3, all); expect(a.last("travel")!.left).toBe(TIMES.travel);
    const n = b.got.filter(m => m.k === "travel").length; b.say({ k: "wait" }); c.say(go); b.say({ ...go, stage: null }); a.say(go); live(room, TIMES.travel - 3 - 0.3, all); expect(b.got.filter(m => m.k === "travel").length).toBe(n); expect(a.last("stay")).toBeUndefined(); expect(room.game.stage).toBeNull(); live(room, 0.6, all); expect(room.game.stage).toBe(STAGES[0]);
    a.say({ ...go, stage: null }); live(room, 1, all); a.say({ k: "wait" }); live(room, TIMES.travel + 1, all); expect(room.game.stage).toBe(STAGES[0]);
  });
  it("a friend suggests a map and the host decides", () => {
    const { room, a, b, c } = three(), all = [a, b, c]; b.say(go); live(room, TIMES.travel + 1, all); expect(room.game.stage).toBeNull(); const w = a.last("wish")!; expect(w).toMatchObject({ by: b.seat.id, stage: 0 });
    c.say({ k: "agree", n: w.n }); a.say({ k: "agree", n: w.n + 1 }); live(room, TIMES.travel + 1, all); expect(room.game.stage).toBeNull(); a.say({ k: "agree", n: w.n }); live(room, TIMES.travel + 1, all); expect(room.game.stage).toBe(STAGES[0]); expect(a.last("travel")!.by).toBe(b.seat.id);
  });
  it("someone else is the host while the host is gone or does nothing, and the host gets it back", () => {
    const { room, a, b, c } = three(), names = () => b.last("party")!.members.find(m => m.host)!.name; expect(names()).toBe("Ali");
    a.seat.close!(); room.drop(a.seat, a.seat.close!); live(room, TIMES.hostBack - 1, [b, c]); expect(names()).toBe("Ali"); live(room, 2, [b, c]); expect(names()).toBe("Bilal"); const back = join(room, "Ali", { key: a.seat.key }); expect(back.seat.id).toBe(a.seat.id); expect(names()).toBe("Ali");
    for (let t = 0; t < TIMES.hostIdle + 1; t += 0.05) { back.say({ k: "ping", c: 1, a: false, got: -1 }); live(room, 0.05, [b, c]); } expect(names()).toBe("Bilal"); live(room, 0.1, [back, b, c]); expect(names()).toBe("Ali");
    b.say({ k: "host", id: c.seat.id }); expect(names()).toBe("Ali"); back.say({ k: "host", id: c.seat.id }); expect(names()).toBe("Cem"); room.leave(c.seat); live(room, 0.1, [back, b]); expect(["Ali", "Bilal"]).toContain(names());
  });
  it("one account has one place: a second window takes it over", () => { const { room, a } = three(), again = join(room, "Ali"); expect(room.seats.length).toBe(3); expect(again.seat.id).toBe(a.seat.id); expect(a.last("no")!.why).toBe("moved"); expect(a.end.n).toBe(1); room.drop(again.seat, () => {}); expect(again.seat.send).toBeTruthy(); });
  it("a phone that says nothing any more counts as away, and with everyone away the fight stands still", () => {
    const { room, a, b, c } = three(); live(room, TIMES.lost + 1, [a, b]); expect(c.seat.send).toBeNull(); expect(c.end.n).toBe(1); expect(a.last("party")!.members.find(m => m.name === "Cem")!.here).toBe(false); for (const j of [a, b]) room.drop(j.seat, j.seat.close!); const t = room.game.time; for (let i = 0; i < 100; i++) room.tick(60); expect(room.game.time).toBe(t); expect(room.seats.length).toBe(3);
  });
  it("the party outlives a restart of the server, and an unfinished map begins again for free", () => {
    const { room, a, b, c } = three(); a.say(go); live(room, TIMES.travel + 1, [a, b, c]); const next = Room.load(room.keep(), seeded(4))!, x = join(next, "Bilal", { key: b.seat.key }); expect(x.seat.id).toBe(b.seat.id); expect(next.game.stage).toBe(STAGES[0]); expect(x.last("map")).toMatchObject({ again: true, back: true, stage: 0 }); expect(x.last("party")!.members.map(m => m.name)).toEqual(["Ali", "Bilal", "Cem"]); const y = join(next, "Ali"); expect(next.host).toBe(y.seat.id);
    next.game.finished = true; expect(Room.load(next.keep())!.game.stage).toBeNull(); for (const bad of ["", "{}", "null", '{"code":"BCDFG","seats":[null]}']) expect(Room.load(bad)).toBeNull();
  });
  it("what was found while the connection was dying arrives later, once", () => {
    const { room, a, b } = three(), item = makeItem(4, "breaker", seeded(8), { any: true }), finds = (j: J) => j.got.flatMap(m => (m.k === "s" ? m.o.e ?? [] : [])).filter(e => e.k === "loot").length; room.game.emit({ k: "loot", item, where: "bag", fresh: false, p: a.seat.id } as never); room.game.events.at(-1)!.p = a.seat.id; live(room, 0.1, [a, b]); expect(finds(a)).toBe(1); expect(finds(b)).toBe(0);
    room.drop(a.seat, a.seat.close!); const lost = join(room, "Ali", { got: 0 }); expect(finds(lost)).toBe(1); expect(lost.last("s")!.o.n).toBe(1); room.drop(lost.seat, lost.seat.close!); expect(finds(join(room, "Ali", { got: 1 }))).toBe(0);
  });
});
describe("messages from outside", () => {
  it("odd messages are thrown away", () => { for (const x of [null, 5, "", "{", "[]", "null", '{"k":"i"}', '{"k":"i","x":9,"y":0}', '{"k":"i","x":null,"y":0}', '{"k":"zzz"}', `{"k":"word","a":"${"x".repeat(900)}"}`]) expect(readMessage(x), String(x)).toBeNull(); expect(readMessage('{"k":"i","x":1,"y":0,"s":99,"u":-5,"aim":[1e9,0]}')).toMatchObject({ s: -1, u: -1, aim: null }); });
  it("nobody can bring impossible equipment", () => { const p = player(); p.heroes.wanderer.worn.weapon!.stats.damage = 1e9; p.heroes.wanderer.worn.weapon!.up = 999; p.heroes.wanderer.worn.weapon!.level = 1; const f = fairProfile(JSON.parse(JSON.stringify(slim(p)))); expect(f.heroes.wanderer.worn.weapon!.stats.damage).toBeLessThan(100); expect(f.heroes.wanderer.worn.weapon!.up).toBeLessThanOrEqual(10); expect(fairProfile("nonsense").heroes.wanderer.worn.weapon).toBeTruthy(); });
  it("names and codes are safe", () => { expect(cleanName("<b>Ali</b>  ٣ سَلام\u202e")).toBe("bAlib ٣ سَلام"); expect(cleanName(5)).toBe(""); const rng = seeded(1); for (let i = 0; i < 50; i++) { const c = newCode(rng); expect(readCode(c.toLowerCase())).toBe(c); } expect(readCode("AAAAA")).toBeNull(); expect(readCode("../..")).toBeNull(); });
  it("someone who floods the room is sent away", () => { const w = world(2), h = w.homes[0]!; for (let i = 0; i < 400; i++) if (h.seat) w.room.receive(h.seat, '{"k":"use"}'); expect(h.seat).toBeNull(); expect(w.room.seats[0]!.send).toBeNull(); });
  it("an item that is put down goes to the friend who walks over it, once", () => {
    const w = world(3, 0.05); pass(w, 0.5); const [a, b, c] = w.homes as [Home, Home, Home], item = makeItem(4, "breaker", seeded(8), { any: true, fortune: 50 }); a.profile.bag = [item]; const own = (h: Home) => h.profile.bag.length;
    expect(a.mirror!.putDown(item)).toBe(true); expect(own(a)).toBe(0); pass(w, 1); expect(a.mirror!.giving).toHaveLength(0); const lies = w.room.game.drops.filter(d => !d.owner); expect(lies).toHaveLength(1); for (const h of w.homes) expect(h.mirror!.drops.filter(d => !d.owner)).toHaveLength(1);
    for (const h of [b, c]) { const p = w.room.game.playerOf(h.id)!; p.hero.x = lies[0]!.x; p.hero.y = lies[0]!.y; } pass(w, 1.5); expect(own(b) + own(c)).toBe(1); expect(own(a)).toBe(0); const got = [...b.profile.bag, ...c.profile.bag][0]!; expect(got.base).toBe(item.base); expect(got.stats).toEqual(item.stats); expect(got.uid).not.toBe(item.uid);
  });
  it("what nobody picks up comes back when the party moves on", () => {
    const w = world(2, 0.05); pass(w, 0.5); const a = w.homes[0]!, item = makeItem(4, "breaker", seeded(9), { any: true }); a.profile.bag = [item]; a.mirror!.putDown(item); pass(w, 0.6); expect(a.profile.bag).toHaveLength(0);
    a.send({ k: "go", stage: 0, tier: 0, tw: [] }); pass(w, TIMES.travel + 1); expect(w.room.game.stage).not.toBeNull(); expect(a.profile.bag).toHaveLength(1);
  });
  it("an impossible item is refused", () => {
    const item = makeItem(4, "breaker", seeded(8), { any: true }); expect(readMessage(JSON.stringify({ k: "give", item }))).toMatchObject({ k: "give" }); expect(readMessage(JSON.stringify({ k: "give", item: { ...item, base: 9999 } }))).toBeNull(); expect(readMessage(JSON.stringify({ k: "give", item: { ...item, junk: "x".repeat(5000) } }))).toBeNull();
    const m = readMessage(JSON.stringify({ k: "give", item: { ...item, stats: { damage: 1e9 }, junk: 1 } })) as Extract<ToServer, { k: "give" }>; expect(m.item.stats.damage ?? 0).toBeLessThan(1e5); expect(m.item).not.toHaveProperty("junk");
  });
  it("friends see the tricks: under the ground, stolen gold, shells and shields", () => {
    const w = world(2), g = w.room.game; w.room.start(6, 0); pass(w, 0.5); const room = w.room.game; room.foes = []; const at = room.players[0]!.hero, put = (foe: string, more: object) => Object.assign(room.addFoe({ x: at.x + 3, y: at.y, foe, pack: 1 }, true), { stun: 99, ...more });
    const dig = put("sandgolem", { hidden: true, state: "rest", t: 99 }), lemon = put("lemon", { loot: { gold: 5, owner: 1 } }), nut = put("coconut", { bare: true }), carrot = put("carrot", { look: Math.PI / 2 }); expect(g).not.toBe(room); pass(w, 0.4);
    for (const h of w.homes) { const see = (id: number) => h.mirror!.foes.find(f => f.id === id)!; expect(see(dig.id).hidden).toBe(true); expect(see(lemon.id).loot).toBeTruthy(); expect(see(nut.id).bare).toBe(true); expect(see(carrot.id).look).toBeCloseTo(Math.PI / 2, 1); expect(see(carrot.id).hidden).toBe(false); }
  });
  it("special arrows are counted by the room, and friends see them fly", () => {
    const clock = { t: 0 }, room = new Room("BCDFG", seeded(5)), homes = [0, 1].map(() => { const p = newProfile(); p.hero = "archer"; p.heroes.archer.level = 20; p.arrows.pepper = 20; p.nock = "pepper"; return new Home(room, clock, p, 0.05); }), w = { clock, room, homes }, [a, b] = homes as [Home, Home];
    pass(w, 0.5); room.start(0, 0); pass(w, 0.5); expect(a.mirror!.hero.quiver).toEqual([18, 0]);
    const g = room.game, h = g.playerOf(a.id)!.hero; g.foes = []; const f = g.addFoe({ x: h.x + 4, y: h.y, foe: "tomato", pack: 1 }, true); f.health = f.max = 1e9; f.damage = f.speed = 0; let seen = 0;
    pass(w, 2, home => { if (home === b && b.mirror!.shots.some(s => s.tip === "pepper")) seen++; return { ...noInput(), attack: home === a }; }); pass(w, 0.5);
    const left = g.playerOf(a.id)!.hero.quiver[0]!; expect(left).toBeLessThan(18); expect(a.mirror!.hero.quiver[0]).toBe(left); expect(a.profile.arrows.pepper).toBe(left + 2); expect(seen).toBeGreaterThan(0); expect(b.profile.arrows.pepper).toBe(20);
    let first = true; pass(w, 0.5, home => { const load = home === a && first ? 0 : -1; if (home === a) first = false; return { ...noInput(), load }; }); expect(g.playerOf(a.id)!.profile.nock).toBeNull(); expect(a.profile.nock).toBeNull();
  });
});
