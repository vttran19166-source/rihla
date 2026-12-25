import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { PARTS, type Pick } from "../src/content/riddles";
import { CALLS, callText, NOT, notThis, THANKS, WARES, WAYFARERS, WAYS, type WareId } from "../src/content/wayfarers";
import { gather } from "../src/core/allies";
import { Game, noInput } from "../src/core/game";
import { clueOf, openFork, openGate, picksOf, sideOf, wantOf, wayOf } from "../src/core/keepers";
import { buildMap, flood, unlock, type GameMap, type Spot } from "../src/core/map";
import { pronounce } from "../src/core/script";
import { player } from "./helpers";

const kinds = (g: Game) => g.events.map(e => e.k), all = (m: GameMap, type: string) => m.things.filter(t => t.type === type), one = (g: Game, type: string) => all(g.map, type)[0]!;
const reach = (m: GameMap) => { const d = flood(m, m.start); return (p: Spot) => d[Math.floor(p.y) * m.width + Math.floor(p.x)]! >= 0; };
/** A map with this person on it and no raiders. */
const visit = (type: string, shared = false) => { for (let seed = 1; ; seed++) { const g = new Game(STAGES[7]!, shared ? null : player(), 0, seed, shared); if (!one(g, type)) continue; g.foes = []; g.map.ambush = []; return g; } };
const party = (type: string, n: number) => { const g = visit(type, true); for (let i = 1; i <= n; i++) g.enter(i, player(), `P${i}`); return g; };
const useAt = (g: Game, id: number, at: Spot) => { const h = g.playerOf(id)!.hero; h.x = at.x; h.y = at.y; g.as(id, () => g.use()); }, hears = (g: Game, k: string) => g.events.splice(0).filter(e => e.k === k).map(e => e.p);

describe("the road guide and the lost traveler on a map", () => {
  it("one door of the fork leads on, the other to a dead end; the sides are those on the screen", () => {
    let forks = 0, maps = 0;
    for (const s of STAGES) for (let k = 0; k < 4; k++) {
      const m = buildMap(s, k * 53 + 9), guide = all(m, "guide")[0], doors = all(m, "fork"), where = `${s.name} ${k}`; if (s.index < WAYFARERS.guide.from || s.goal === "waves") { expect(doors, where).toHaveLength(0); expect(all(m, "lost")).toHaveLength(0); continue; }
      maps++; expect(doors.length, where).toBe(guide ? 2 : 0); if (!guide) continue; forks++; const right = doors.find(d => d.right)!, wrong = doors.find(d => !d.right)!, end = m.rooms.find(q => q.role === "dead")!;
      expect(right.side).not.toBe(wrong.side); expect(guide.side).toBe(right.side); for (const d of doors) expect(sideOf(guide, d), where).toBe(d.side);
      openGate(m); for (const d of all(m, "door")) unlock(m, d); expect(reach(m)(guide), where).toBe(true); expect(reach(m)(end), where).toBe(false); expect(reach(m)(m.exit), where).toBe(false);
      openFork(m, wrong); expect(reach(m)(end), where).toBe(true); expect(reach(m)(m.exit), where).toBe(false); expect(guide.used).toBe(false); expect(m.things.some(t => ["chest", "wordchest", "key", "cage"].includes(t.type) && Math.hypot(t.x - end.x, t.y - end.y) < end.r), where).toBe(false);
      openFork(m, right); expect(reach(m)(m.exit), where).toBe(true); expect(guide.used).toBe(true);
      // the road does not show the way
      for (let i = 0; i < m.tiles.length; i++) if (m.tiles[i] === 2 && !doors.some(d => d.shuts!.includes(i))) expect(Math.hypot((i % m.width) + 0.5 - right.x, Math.floor(i / m.width) + 0.5 - right.y), where).toBeGreaterThan(1);
    }
    expect(forks / maps).toBeGreaterThan(0.35);
  }, 20_000);
  it("the three things lie side by side in a dead end, and he can be reached", () => {
    let n = 0; for (const s of STAGES.slice(3)) for (let k = 0; k < 3; k++) { const m = buildMap(s, k * 29 + 3), lost = all(m, "lost")[0], wares = all(m, "ware"); expect(wares).toHaveLength(lost ? 3 : 0); if (!lost) continue; n++; openGate(m); for (const d of m.things) if (d.shuts) unlock(m, d); const q = m.rooms.find(q => Math.hypot(q.x - wares[0]!.x, q.y - wares[0]!.y) < q.r)!; expect(m.rooms.some(o => m.rooms[o.from] === q)).toBe(false); for (const w of [...wares, lost]) expect(reach(m)(w), s.name).toBe(true); expect(new Set(wares.map(w => w.ware)).size).toBe(3); for (const w of wares) expect(Math.hypot(w.x - q.x, w.y - q.y)).toBeLessThan(q.r); }
    expect(n).toBeGreaterThan(20);
  }, 20_000);
  it("everything they say can be read aloud, and says which side", () => {
    const lines = [...WAYS.flatMap(w => [w("right"), w("left")]), ...WARES.flatMap(w => w.wants), notThis(WARES[0]!, WARES[1]!), THANKS]; for (const l of lines) expect(pronounce(l.ar), l.ar).not.toMatch(/[\u0600-\u06ff]/); for (const w of WAYS) expect(w("right").ar).not.toBe(w("left").ar);
    expect(notThis(WARES[2]!, WARES[0]!).en).toBe("No, this is bread. I would like water, please."); const m = visit("guide").map; expect(wayOf(m, 0, 0)!.en).toContain(one({ map: m } as Game, "guide").side!); expect(wayOf(m, 29, 3)).not.toBeNull();
  });
});

describe("meeting them", () => {
  it("nobody chooses a door before he has spoken; the wrong one keeps the right one open to try", () => {
    const g = visit("guide"), door = (r: boolean) => all(g.map, "fork").find(d => !!d.right === r)!, right = door(true), wrong = door(false); useAt(g, 1, right); expect(right.used).toBe(false);
    useAt(g, 1, one(g, "guide")); expect(kinds(g)).toContain("way"); useAt(g, 1, wrong); expect(g.events.find(e => e.k === "turned")).toMatchObject({ right: false, again: false }); expect(g.drops).toHaveLength(0); expect(one(g, "guide").used).toBe(false);
    g.events = []; useAt(g, 1, right); expect(g.events.find(e => e.k === "turned")).toMatchObject({ right: true }); expect(g.drops.filter(d => d.item)).toHaveLength(1); expect(one(g, "guide").used).toBe(true);
  });
  it("he takes only what he asked for, and then fights along for a while", () => {
    const g = visit("lost"), lost = one(g, "lost"), ware = (right: boolean) => all(g.map, "ware").find(w => (w.ware === lost.ware) === right)!; expect(wantOf(g.map, 7, 0)).not.toBeNull(); useAt(g, 1, ware(true)); expect(g.held).toBeNull();
    useAt(g, 1, lost); expect(kinds(g)).toContain("want"); useAt(g, 1, ware(false)); expect(g.held).toBe(ware(false).ware); useAt(g, 1, lost); expect(g.events.find(e => e.k === "helped")).toMatchObject({ right: false }); expect(lost.used).toBe(false);
    // only one thing can be carried, and the other one lies in its place again
    useAt(g, 1, ware(true)); expect(g.held).toBe(lost.ware); g.hero.x = ware(false).x; g.hero.y = ware(false).y; expect(g.nearby()).toBe(ware(false)); const own = g.allies.length; useAt(g, 1, lost); expect(lost.used).toBe(true); expect(g.held).toBeNull(); expect(g.allies).toHaveLength(own + 1); expect(g.allies.at(-1)!.guest).toBe(WAYFARERS.lost.stays); expect(all(g.map, "ware").every(w => w.used)).toBe(true);
    gather(g); expect(g.allies.filter(a => a.guest)).toHaveLength(1); for (let t = 0; t < WAYFARERS.lost.stays + 1; t += 0.05) g.step(0.05, noInput()); expect(g.allies).toHaveLength(own);
  });
  it("with friends all hear them, and anyone can bring the thing", () => {
    const g = party("lost", 3), lost = one(g, "lost"); useAt(g, 1, lost); expect(hears(g, "want")).toEqual([1, 2, 3]); useAt(g, 2, all(g.map, "ware").find(w => w.ware === lost.ware)!); useAt(g, 3, lost); expect(lost.used).toBe(true); expect(hears(g, "helped")).toEqual([1, 2, 3]); expect(g.playerOf(3)!.allies.some(a => a.guest)).toBe(true); expect(g.playerOf(1)!.allies.some(a => a.guest)).toBe(false); expect(g.drops.filter(d => d.item)).toHaveLength(3);
    const h = party("guide", 2); useAt(h, 1, one(h, "guide")); expect(hears(h, "way")).toEqual([1, 2]); useAt(h, 2, one(h, "guide")); expect(hears(h, "way")).toEqual([2]);
  });
});

describe("clues split between friends", () => {
  const right: Pick = { hue: "red", mark: "tree", big: true, right: true }, odd: Pick = { hue: "blue", mark: "rock", big: false, right: false }, twin: Pick = { hue: "green", mark: "lamp", big: true, right: false };
  it("no part is enough alone, and any two neighbours are", () => {
    const en = PARTS.map(l => l.map(c => c(right, odd, twin).en)); expect(en).toEqual([["The treasure is in a big chest.", "The treasure is in the blue or red chest.", "The treasure is next to the lamp or the tree."], ["The treasure is not next to the rock.", "The treasure is not in the green chest.", "The treasure is in a big chest."]]);
    // what each part rules out: the odd one or the twin
    const out = [["odd", "twin", "odd"], ["odd", "twin", "odd"]]; for (const l of out) for (let i = 0; i < 2; i++) expect(new Set([l[i], l[i + 1]]).size).toBe(2); for (const l of PARTS) for (const c of l) expect(pronounce(c(right, odd, twin).ar)).not.toMatch(/[\u0600-\u06ff]/);
  });
  it("each friend gets another one, and who is alone again gets all of it", () => {
    const g = party("teller", 3); useAt(g, 1, one(g, "teller")); const parts = g.events.splice(0).flatMap(e => (e.k === "tell" ? [e.part!] : [])); expect(parts).toEqual([[0, 3], [1, 3], [2, 3]]); for (const index of [4, 20]) expect(new Set(parts.map(p => clueOf(g.map, index, 0, p)!.ar)).size).toBe(3);
    g.leave(1, true); g.leave(2, true); useAt(g, 3, one(g, "teller")); expect(g.events.find(e => e.k === "tell")).not.toHaveProperty("part"); expect(clueOf(g.map, 4, 0, undefined)).not.toBeNull(); expect(picksOf(g.map)).toHaveLength(3);
  });
  it("friends call words from a fixed list, not too fast, and nobody does so alone", () => {
    expect(callText(0)).toBe(CALLS[0]!.ar); expect(callText(NOT)).toBe(`لَيْسَ ${CALLS[0]!.ar}`); for (const n of [-1, CALLS.length, 31, 63, 64, 1e6, 0.5]) expect(callText(n), String(n)).toBeNull();
    const g = party("teller", 2); g.as(1, () => { g.shout(3); g.shout(4); g.shout(31); }); expect(g.events.filter(e => e.k === "shout")).toMatchObject([{ n: 3, p: 1 }]); const s = visit("teller"); s.shout(3); expect(kinds(s)).not.toContain("shout"); const ids: WareId[] = WARES.map(w => w.id); expect(ids).toHaveLength(3);
  });
});
