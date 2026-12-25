import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { BOONS, DEEP, DEEP_ID, floorArabic, floorStage, floorTwists, placeName, stageAt, stageById, type BoonId } from "../src/content/deep";
import { HEROES } from "../src/content/heroes";
import { starsOf } from "../src/content/twists";
import { boonsFor, comeAlong, deepest, deepOpen, goesDown, noteFloor, readBoons, startsOf, strengthen, withBoon } from "../src/core/deep";
import { Game, noInput } from "../src/core/game";
import { buildMap, flood } from "../src/core/map";
import { countPlay, PLAYS, playsLeft } from "../src/core/plays";
import { newProfile, readProfile, type Profile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { Mirror } from "../src/net/mirror";
import { PROTOCOL, readMessage, slim, type ToClient } from "../src/net/protocol";
import { Room, TIMES, type Seat } from "../src/net/room";
import { opened, player } from "./helpers";

const copy = (p: Profile) => readProfile(JSON.parse(JSON.stringify(p)));
/** A hero of this level who has beaten so many maps of the story. */
const hero = (maps: number, level = 12) => { const p = player(); p.cleared = Object.fromEntries(STAGES.slice(0, maps).map(s => [s.id, 1])); p.heroes.wanderer.level = level; return p; };
/** A floor that has just been beaten. */
const beaten = (floor: number, p: Profile) => { const g = new Game(floorStage(floor), p, 0, 3); g.foes = []; (g as unknown as { finish(): void }).finish(); return g; };

describe("the floors of the endless dungeon", () => {
  it("each one is harder than the last, for ever, and every fifth has a leader", () => {
    for (let n = 1; n <= DEEP.most; n++) { const s = floorStage(n); expect(s.level).toBe(n); expect(s.goal === "boss", s.id).toBe(n % DEEP.part === 0); expect(stageAt(DEEP.at + n)).toBe(s); expect(stageById(s.id)).toBe(s); expect(s.index).toBe(DEEP.at + n); expect(s.place).toBeLessThanOrEqual(n); }
    const hard = (from: number) => Array.from({ length: 20 }, (_, i) => starsOf(floorTwists(from + i))).reduce((a, b) => a + b); expect(floorTwists(3)).toEqual([]); expect(hard(26)).toBeGreaterThan(hard(6)); expect(hard(46)).toBeGreaterThan(hard(26));
    expect(stageAt(3)).toBe(STAGES[3]); for (const n of [30, 999, DEEP.at, DEEP.at + DEEP.most + 1]) expect(stageAt(n)).toBeUndefined(); for (const id of ["deep-0", "deep-", "deep-1x", "nothing"]) expect(stageById(id)).toBeUndefined(); expect(placeName(DEEP.at + 4)).toBe("Endless dungeon, floor 4");
  });
  it("everything on every floor can be reached", () => {
    for (let n = 1; n <= 60; n++) for (let seed = 0; seed < 5; seed++) {
      const m = opened(buildMap(floorStage(n), seed * 977 + n)), d = flood(m, m.start), where = `floor ${n}, ${seed}`; if (![m.exit, m.arena, ...m.things, ...m.foes].every(t => d[Math.floor(t.y) * m.width + Math.floor(t.x)]! >= 0)) throw new Error(`cannot be reached: ${where}`);
      expect(m.things.filter(t => t.type === "exit"), where).toHaveLength(1); expect(m.things.some(t => ["sign", "pile", "fork", "guide", "lost", "merchant"].includes(t.type)), where).toBe(false); expect(m.rooms.some(q => q.role === "dead"), where).toBe(false); if (floorStage(n).goal === "hunt") expect(m.foes.filter(f => f.captain).length, where).toBe(3);
    }
  });
  it("raiders get stronger from floor to floor for the same hero", () => { const most = (n: number) => { const g = new Game(floorStage(n), hero(30, 30), 2, 3); expect(g.level).toBe(n); expect(g.tier).toBe(0); return g.addFoe({ x: g.hero.x, y: g.hero.y, foe: "tomato", pack: 1 }).max; }; expect([1, 6, 11, 31, 61, 121].map(most)).toEqual([1, 6, 11, 31, 61, 121].map(most).sort((a, b) => a - b)); expect(most(121)).toBeGreaterThan(most(61) * 1.5); });
  it("every floor has a name in Arabic with vowel marks", () => {
    const all = Array.from({ length: 99 }, (_, i) => floorArabic(i + 1)); expect(new Set(all).size).toBe(99); for (const a of all) { expect(a).not.toMatch(/undefined/); expect(a).toMatch(/[\u064B-\u0652]/); }
    expect(floorArabic(7)).toBe("الطَّابِق السَّابِع"); expect(floorArabic(21)).toBe("الطَّابِق الْحَادِي وَالْعِشْرُون"); expect(floorArabic(120)).toContain("١٢٠"); for (const b of BOONS) expect(b.ar).toMatch(/[\u064B-\u0652]/);
  });
});

describe("the way down", () => {
  it("opens after the third map, and starts below every leader that was beaten", () => {
    expect(deepOpen(hero(2))).toBe(false); expect(startsOf(hero(2))).toEqual([]); expect(startsOf(hero(3))).toEqual([1]); expect(startsOf(hero(6))).toEqual([1, 6]); expect(startsOf(hero(30))).toEqual([1, 6, 11, 16, 21, 26]);
    const p = hero(30); p.cleared[STAGES[5]!.id] = 2; expect(startsOf(p).at(-1)).toBe(31); const q = hero(3); q.deep.wanderer = 14; expect(startsOf(q)).toEqual([1, 6, 11]); q.deep.wanderer = 15; expect(startsOf(q).at(-1)).toBe(16); q.hero = "archer"; expect(startsOf(q)).toEqual([1]); q.deep.archer = DEEP.most; expect(startsOf(q).at(-1)).toBeLessThan(DEEP.most);
  });
  it("keeps the deepest floor of each class, and nothing of the story changes", () => {
    const p = hero(6); beaten(4, p); expect(deepest(p)).toBe(4); beaten(2, p); expect(deepest(p)).toBe(4); expect(p.stars).toEqual({}); expect(p.cleared).toEqual(hero(6).cleared); expect(p.lesson).toEqual([]);
    p.hero = "archer"; expect(deepest(p)).toBe(0); expect(copy(p).deep).toEqual({ wanderer: 4 }); expect(readProfile({ ...JSON.parse(JSON.stringify(p)), deep: { wanderer: 1e9, archer: -3, nobody: 4, guide: "x" } }).deep).toEqual({ wanderer: DEEP.most }); const old = JSON.parse(JSON.stringify(p)); delete old.deep; expect(readProfile(old).deep).toEqual({});
  });
  it("a leader brings a certain gadget the first time only", () => { const p = hero(6), sum = () => Object.values(p.gadgets).reduce((a, b) => a + b, 0); beaten(5, p); expect(sum()).toBe(1); beaten(5, p); expect(sum()).toBe(1); beaten(6, p); expect(sum()).toBe(1); });
  it("in a party a floor only counts for who is strong enough for it", () => { const p = hero(3, 5); expect(noteFloor(p, 11, true)).toBe(false); expect(deepest(p)).toBe(0); expect(noteFloor(p, 10, true)).toBe(true); expect(noteFloor(p, 11, false)).toBe(true); const top = hero(30, 50); expect(noteFloor(top, 90, true)).toBe(true); });
  it("tries of a day are kept in the save", () => { const p = hero(3); countPlay(p, DEEP_ID, 9); expect(playsLeft(copy(p), DEEP_ID, 9)).toBe(PLAYS - 1); });
  it("a knock-out ends it: found things stay, the record stays, and the next map brings no extra potions", () => { const p = hero(6); beaten(7, p); const g = new Game(floorStage(8), p, 0, 3), gold = p.gold; (g as unknown as { lose(): void }).lose(); expect(g.lost).toBe(true); expect(deepest(p)).toBe(7); expect(p.gold).toBeGreaterThanOrEqual(gold); expect(p.fell).toBeUndefined(); expect(goesDown(g, floorStage(9))).toBe(false); });
  it("only the next floor is down the stairs", () => { const g = beaten(3, hero(6)); expect(goesDown(g, floorStage(4))).toBe(true); for (const s of [floorStage(5), floorStage(3), STAGES[3]!, null]) expect(goesDown(g, s)).toBe(false); expect(goesDown(new Game(floorStage(3), hero(6), 0, 3), floorStage(4))).toBe(false); expect(goesDown(null, floorStage(1))).toBe(false); });
});

describe("things from the stairs", () => {
  it("offers one that helps now and two different ones that last", () => { for (let i = 0; i < 200; i++) { const l = boonsFor(seeded(i)).map(id => BOONS.find(b => b.id === id)!); expect(l.map(b => !!b.now)).toEqual([true, false, false]); expect(l[1]).not.toBe(l[2]); } });
  it("every lasting one makes the hero better, and only so many are carried", () => {
    const sheet = () => ({ ...new Game(STAGES[0]!, hero(6), 0, 3).me.sheet }), was = sheet(); for (const b of BOONS.filter(b => !b.now)) { const s = sheet(); strengthen(s, [b.id]); expect(s, b.id).not.toEqual(was); for (const [k, v] of Object.entries(s)) if (typeof v === "number") expect(v, `${b.id} ${k}`).toBeGreaterThanOrEqual((was as unknown as Record<string, number>)[k]!); }
    let have: BoonId[] = ["speed"]; for (let i = 0; i < DEEP.carry; i++) have = withBoon(have, "power"); expect(have).toEqual(Array(DEEP.carry).fill("power")); expect(withBoon(["aim"], "bread")).toEqual(["aim"]); expect(readBoons(["power", "bread", "no", 5, null, "aim"])).toEqual(["power", "aim"]); expect(readBoons("power")).toEqual([]);
  });
  it("health, potions and what was used come along, with a short rest", () => {
    const go = (pick: string | null) => { const p = hero(6), a = beaten(3, p); a.hero.health = a.me.sheet.health * 0.2; a.hero.potions = 1; a.me.boons = ["power"]; if (pick) expect(a.pick(pick)).toBe(true); const b = new Game(floorStage(4), p, 0, 4); comeAlong(a, b); return b; };
    const plain = go(null), part = (g: Game) => g.hero.health / g.me.sheet.health; expect(part(plain)).toBeCloseTo(0.2 + DEEP.rest, 1); expect(plain.hero.potions).toBe(1 + DEEP.flasks); expect(plain.me.boons).toEqual(["power"]); expect(part(go("bread"))).toBe(1); expect(go("flask").hero.potions).toBeGreaterThan(plain.hero.potions); expect(go("armor").me.boons).toEqual(["power", "armor"]); expect(plain.me.pick).toBeNull();
  });
  it("can only be chosen on the stairs, and changed until then", () => { const p = hero(6), g = new Game(floorStage(3), p, 0, 3); expect(g.pick("power")).toBe(false); const d = beaten(3, p); expect(d.pick("nonsense")).toBe(false); expect(d.pick("power")).toBe(true); expect(d.pick("aim")).toBe(true); expect(d.me.pick).toBe("aim"); expect(new Game(STAGES[0]!, p, 0, 3).pick("aim")).toBe(false); });
});

/** Players of a party with a perfect line. */
function party(...all: Profile[]) {
  const room = new Room("BCDFG", seeded(5)), homes = all.map((profile, i) => { const got: ToClient[] = [], seat: Seat = room.join(JSON.stringify({ k: "hello", v: PROTOCOL, name: `P${i}`, key: "", got: -1, me: slim(profile) }), t => got.push(JSON.parse(t) as ToClient), () => {})!; return { profile, seat, got, say: (m: unknown) => room.receive(seat, JSON.stringify(m)), map: () => got.filter(m => m.k === "map").at(-1) as Extract<ToClient, { k: "map" }> }; });
  const pass = (s: number) => { for (let i = 0; i < s * 30; i++) { if (i % 30 === 0) for (const h of homes) h.say({ k: "ping", c: 1, a: true, got: 0 }); room.tick(1 / 30); } }; return { room, homes, pass, end: () => { room.game.foes = []; (room.game as unknown as { finish(): void }).finish(); } };
}
const floor = (n: number) => ({ k: "go", stage: DEEP.at + n, tier: 0, tw: ["alone"] });
describe("down there with friends", () => {
  it("the host starts where that hero may start, and nowhere else", () => { const w = party(hero(6), hero(0, 1)); w.homes[0]!.say(floor(8)); w.pass(TIMES.travel + 0.5); expect(w.room.game.stage).toBeNull(); w.homes[0]!.say(floor(6)); w.pass(TIMES.travel + 0.5); expect(w.room.game.stage!.floor).toBe(6); expect(w.room.game.twists).toEqual(floorTwists(6)); expect(w.homes[1]!.map().stage).toBe(DEEP.at + 6); expect(w.homes[1]!.map().down).toBe(false); });
  it("on the stairs the party waits until everyone has chosen, and everyone brings their own things", () => {
    const w = party(hero(6), hero(3, 9)), [a, b] = w.homes; a!.say(floor(1)); w.pass(TIMES.travel + 0.5); a!.say({ k: "pick", id: "power" }); expect(w.room.game.players[0]!.pick).toBeNull();
    w.end(); w.pass(0.5); a!.say({ k: "pick", id: "power" }); a!.say(floor(2)); w.pass(TIMES.travel + 2); expect(w.room.game.stage!.floor).toBe(1); b!.say({ k: "pick", id: "aim" }); w.pass(TIMES.travel + 0.5); expect(w.room.game.stage!.floor).toBe(2); expect([a!.map().b, b!.map().b]).toEqual([["power"], ["aim"]]); expect(b!.map().down).toBe(true);
    // the copy on the screen knows the same strength
    const m = new Mirror(b!.map(), b!.seat.id, b!.profile, () => {}); expect(m.me.boons).toEqual(["aim"]); expect(m.me.sheet.crit).toBeCloseTo(w.room.game.playerOf(b!.seat.id)!.sheet.crit); m.settle("finish"); expect(deepest(b!.profile)).toBe(2); expect(b!.profile.cleared).toEqual(hero(3).cleared);
  });
  it("nobody holds the others up for ever, and nobody skips a floor", () => { const w = party(hero(6), hero(6)), a = w.homes[0]!; a.say(floor(1)); w.pass(TIMES.travel + 0.5); w.end(); a.say(floor(3)); w.pass(1); a.say({ k: "pick", id: "bread" }); a.say(floor(2)); w.pass(DEEP.wait - 5); expect(w.room.game.stage!.floor).toBe(1); w.pass(TIMES.travel + 7); expect(w.room.game.stage!.floor).toBe(2); expect(w.room.game.players.map(p => p.boons)).toEqual([[], []]); });
  it("after a restart of the server the floor begins again, and nothing that was carried is lost", () => { const w = party(hero(6)), a = w.homes[0]!; a.say(floor(1)); w.pass(TIMES.travel + 0.5); w.end(); a.say({ k: "pick", id: "heart" }); a.say(floor(2)); w.pass(TIMES.travel + 0.5); const next = Room.load(w.room.keep(), seeded(4))!; expect(next.game.stage).toBe(floorStage(2)); expect(next.game.players[0]!.boons).toEqual(["heart"]); });
  it("odd messages are thrown away", () => { expect(readMessage('{"k":"pick","id":5}')).toBeNull(); expect(readMessage('{"k":"pick"}')).toBeNull(); expect(readMessage(JSON.stringify(floor(7)))).toMatchObject({ stage: DEEP.at + 7 }); const w = party(hero(3)); for (const stage of [1000, 1999, 1500, 998]) { w.homes[0]!.say({ k: "go", stage, tier: 0, tw: [] }); w.pass(0.1); } expect(w.room.game.stage).toBeNull(); });
  it("plays on by itself without an error", () => { for (const h of HEROES) { const p = newProfile(); p.hero = h.id; const g = new Game(floorStage(13), p, 0, 8); g.hero.safe = 99; for (let i = 0; i < 600; i++) g.step(1 / 60, { ...noInput(), x: 1, attack: true } as never); expect(Number.isFinite(g.hero.x)).toBe(true); } });
});
