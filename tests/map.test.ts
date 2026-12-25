import { openFork, openGate as gateOnly } from "../src/core/keepers";
import { describe, expect, it } from "vitest";
import { ACTS, roomier, STAGES } from "../src/content/acts";
import { FOES } from "../src/content/foes";
import { buildCamp, buildMap, flood, tileAt, unlock, walkable, type GameMap } from "../src/core/map";
import { Game, noInput } from "../src/core/game";
import type { TwistId } from "../src/content/twists";
import { empty, opened } from "./helpers";
import { aimOf, look } from "../src/render/atlas";
import ART from "../src/content/art.json";

/** The people on the way have let everyone through. */
const openGate = (m: GameMap) => { gateOnly(m); for (const t of m.things) if (t.type === "fork") openFork(m, t); };
const reach = (m: GameMap) => { const d = flood(m, m.start); return (x: number, y: number) => d[Math.floor(y) * m.width + Math.floor(x)]! >= 0; };
/** The maps in turn as they are without stars, with 4 and with 8. */
const starred = (s: (typeof STAGES)[number], seed: number) => roomier(s, [0, 4, 8][seed % 3]!);

describe("maps", () => {
  it("has five regions of six maps, and every raider and leader has a picture", () => {
    expect(STAGES).toHaveLength(30); expect(new Set(STAGES.map(s => s.id)).size).toBe(30);
    for (const a of ACTS) { expect(a.maps.at(-1)!.goal).toBe("boss"); expect(a.boss in ART).toBe(true); for (const f of a.foes) expect(FOES[f]!.art in ART).toBe(true); }
  });
  it.each(ACTS.map((a, i) => [a.name, i] as const))("everything on 1200 random maps can be reached: %s", (_, act) => {
    for (const s of STAGES.filter(s => s.act === act)) for (let seed = 0; seed < 40; seed++) {
      const m = opened(buildMap(starred(s, seed), seed * 977 + s.index)), ok = reach(m), where = `${s.name} ${seed}`;
      expect(walkable(tileAt(m, m.start.x, m.start.y)), where).toBe(true);
      if (![m.exit, m.arena, ...m.things, ...m.foes].every(t => ok(t.x, t.y))) throw new Error(`cannot be reached: ${where}`);
      const n = (t: string) => m.things.filter(x => x.type === t).length; expect(n("exit"), where).toBe(1); if (s.goal === "rescue") expect(n("cage"), where).toBe(3); if (s.goal === "hunt") expect(m.foes.filter(f => f.captain).length, where).toBe(3); if (s.goal === "boss") expect(m.foes.filter(f => f.boss).length, where).toBe(1);
    }
  }, 20_000);
  it("the same seed gives the same map, another seed another one", () => { const t = (n: number) => buildMap(STAGES[3]!, n).tiles.join(""); expect(t(5)).toBe(t(5)); expect(t(5)).not.toBe(t(6)); });
  it("everyone in the camp can be reached", () => { const m = buildCamp(), ok = reach(m); for (const t of m.things) expect(ok(t.x, t.y), t.type).toBe(true); });
  it("a map is a dungeon: rooms that do not touch, branches, and dead ends off the main way", () => {
    for (const s of STAGES) for (let seed = 0; seed < 6; seed++) {
      const m = buildMap(starred(s, seed), seed * 71 + 3), { rooms, mains } = m, inner = new Set(rooms.map(q => q.from)), ends = rooms.filter((_, i) => i >= mains && !inner.has(i)), where = `${s.name} ${seed}`;
      expect(rooms.length, where).toBeGreaterThanOrEqual(s.goal === "waves" ? 7 : 13); expect(ends.length, where).toBeGreaterThanOrEqual(s.goal === "waves" ? 1 : 2);
      expect(rooms.slice(mains).every((q, i) => q.root < mains - 1 && q.from < mains + i), where).toBe(true); expect(rooms[mains - 1]!.role).toBe("goal"); expect(rooms[0]!.role).toBe("start");
      for (let i = 0; i < rooms.length; i++) for (let j = i + 1; j < rooms.length; j++) expect(Math.hypot(rooms[i]!.x - rooms[j]!.x, rooms[i]!.y - rooms[j]!.y), where).toBeGreaterThan(rooms[i]!.r + rooms[j]!.r);
    }
  }, 20_000);
  it("a challenge of 4 stars brings more rooms, 8 stars more again, fewer stars none", () => {
    for (const s of STAGES) { const rooms = (stars: number) => buildMap(roomier(s, stars), 9).rooms.length, [none, three, four, seven, eight] = [0, 3, 4, 7, 8].map(rooms) as [number, number, number, number, number]; expect(three, s.name).toBe(none); expect(four, s.name).toBeGreaterThan(none); expect(seven, s.name).toBe(four); expect(eight, s.name).toBeGreaterThan(four); expect(eight, s.name).toBeLessThan(none * 1.5); }
    const played = (twists: TwistId[]) => new Game(STAGES[1]!, null, 0, 9, false, undefined, twists).map.rooms.length; expect(played(["named", "traps", "dry", "tired"])).toBe(buildMap(roomier(STAGES[1]!, 4), 9).rooms.length); expect(played(["dry"])).toBe(buildMap(STAGES[1]!, 9).rooms.length);
  }, 20_000);
  it("a door closes the way, and its key can always be found on this side", () => {
    let iron = 0, gold = 0;
    for (const s of STAGES) for (let seed = 0; seed < 12; seed++) {
      const m = buildMap(starred(s, seed), seed * 131 + 7), doors = m.things.filter(t => t.type === "door"), where = `${s.name} ${seed}`; openGate(m); if (!s.index || s.goal === "waves") expect(doors, where).toHaveLength(0);
      for (const d of doors) if (d.lock === "iron") { iron++; expect(reach(m)(m.exit.x, m.exit.y), where).toBe(false); } else { gold++; const v = m.rooms.find(q => q.role === "vault")!; expect(reach(m)(v.x, v.y), where).toBe(false); }
      // whoever opens each door as soon as its key is in reach gets everywhere
      for (let left = doors.length; left > 0; left--) { const ok = reach(m), d = doors.find(d => !d.used && m.things.some(k => k.type === "key" && k.lock === d.lock && ok(k.x, k.y))); if (!d) throw new Error(`a key is out of reach: ${where}`); d.used = true; unlock(m, d); }
      expect(m.things.every(t => reach(m)(t.x, t.y)), where).toBe(true);
    }
    expect(iron).toBeGreaterThan(150); expect(gold).toBeGreaterThan(120);
  }, 20_000);
  it("a door asks for its key, and stays open", () => {
    const g = empty(4); openGate(g.map); const d = g.map.things.find(t => t.type === "door" && t.lock === "iron")!, k = g.map.things.find(t => t.type === "key" && t.lock === "iron")!, say = () => g.events.splice(0).flatMap(e => (e.k === "say" ? [e.text] : [])).join(), idle = () => g.step(1 / 60, noInput());
    const side = d.alongX ? { x: d.x - 1, y: d.y } : { x: d.x, y: d.y - 1 }; Object.assign(g.hero, side); g.use(); expect(d.used).toBe(false); expect(say()).toContain("locked");
    Object.assign(g.hero, { x: k.x, y: k.y }); idle(); expect(k.used).toBe(true); expect(say()).toContain("iron key"); expect(g.hasKey("iron")).toBe(true); expect(g.hasKey("gold")).toBe(false);
    Object.assign(g.hero, side); g.use(); expect(d.used).toBe(true); expect(g.hasKey("iron")).toBe(false); expect(reach(g.map)(g.map.exit.x, g.map.exit.y)).toBe(true);
  });
  it("raiders that sleep in a side room do not hold up the waves", () => { const g = empty(3), side = g.map.rooms[g.map.mains]!; g.sheet.health = g.hero.health = 1e7; g.addFoe({ x: side.x, y: side.y, foe: "tomato", pack: 1 }); Object.assign(g.hero, g.map.arena); for (let n = 1; n <= 5; n++) { for (let t = 0; t < 300 && g.wave < n; t++) g.step(1 / 60, noInput()); expect(g.wave).toBe(n); for (const f of g.foes) if (f.pack >= 1000) g.hitFoe(f, 1e9, null, false); g.foes = g.foes.filter(f => f.pack < 1000); } for (let t = 0; t < 300; t++) g.step(1 / 60, noInput()); expect(g.goal.done).toBe(true); });
  it("the map points only to places that were seen; the first map always does", () => {
    const g = empty(4), seen = new Uint8Array(g.map.tiles.length); g.goal.done = true; look(g.map, seen, g.hero); expect(aimOf(g, seen)).toBeUndefined(); look(g.map, seen, g.map.exit); expect(aimOf(g, seen)).toBe(g.map.exit);
    const first = empty(0); first.goal.done = true; expect(aimOf(first, new Uint8Array(first.map.tiles.length))).toBe(first.map.exit);
  });
  it("there is room to walk: ways are free, few things stand in rooms, some rooms are large", () => {
    for (const s of STAGES) { let floor = 0, solid = 0, narrow = 0, large = 0, all = 0;
      for (let seed = 0; seed < 5; seed++) { const m = buildMap(s, seed * 131 + 7), shut = new Set(m.things.flatMap(t => t.shuts ?? [])), stop = (x: number, y: number) => !walkable(tileAt(m, x, y)); all += m.rooms.length; large += m.rooms.filter(q => q.r > 7.3).length;
        for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) { const t = tileAt(m, x, y); if (!t || t === 3 || shut.has(y * m.width + x)) continue; floor++; if (t === 4) solid++; else if ((stop(x - 1, y) && stop(x + 1, y)) || (stop(x, y - 1) && stop(x, y + 1))) narrow++; }
      }
      expect(solid / floor, `${s.name}: solid`).toBeLessThan(0.08); expect(narrow / floor, `${s.name}: narrow`).toBeLessThan(0.02); expect(large / all, `${s.name}: large rooms`).toBeGreaterThan(0.08);
    }
  });
  it("whoever runs against a tree is led around it, and a wall stays a wall", () => {
    const run = (dx: number, dy: number, off: number, wide = 0) => { const g = empty(3), q = g.map.arena, m = g.map, X = Math.floor(q.x), Y = Math.floor(q.y); m.props = []; g.foes = []; for (let y = Y - 6; y <= Y + 6; y++) for (let x = X - 6; x <= X + 6; x++) m.tiles[y * m.width + x] = 1; for (let k = -wide; k <= wide; k++) m.tiles[(Y + k) * m.width + X] = 4;
      const l = Math.hypot(dx, dy), h = g.hero; h.x = X + 0.5 - (dx / l) * 2.5 - (dy / l) * off; h.y = Y + 0.5 - (dy / l) * 2.5 + (dx / l) * off; const from = { x: h.x, y: h.y }; for (let i = 0; i < 95; i++) g.step(1 / 60, { ...noInput(), x: dx / l, y: dy / l }); return ((h.x - from.x) * dx + (h.y - from.y) * dy) / l; };
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [0.5, 1]] as const) for (const off of [0, 0.2, -0.35, 0.5]) expect(run(dx, dy, off), `${dx} ${dy} ${off}`).toBeGreaterThan(3.4);
    expect(run(1, 0, 0, 6)).toBeLessThan(2.4);
  });
});
