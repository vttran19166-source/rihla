import { PLOTS } from "../content/village";
import { PLOT_AT } from "./village";
import { BUILDINGS, type BuildId } from "../content/oasis";
import { BUILD_AT, PALMS, placeWood, POOL } from "./oasis";
import { ACTS, type RoomKind, type SetPiece, type Stage } from "../content/acts";
import { BOSSES, TRAITS, type Trait } from "../content/foes";
import { placeKeepers } from "./keepers";
import { WAYFARERS, type Side, type WareId } from "../content/wayfarers";
import type { Pick as Riddle } from "../content/riddles";
import { castOf, group, heftOf, runner } from "./packs";
import { between, pick, seeded, shuffle, weighted, type Rng } from "./rng";

/** 0 nothing (whatever lies around the land), 1 ground, 2 road, 3 water, 4 ground with something solid on it,
 *  5 and 8 a bridge along x or y, 6 paving, 7 a field. */
export type Tile = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export interface Spot { x: number; y: number }
export interface Prop extends Spot { type: "tree" | "rock" | "bush" | "pillar" | "stump" | "lamp" | "house" | "tent" | "gate" | "wall" | "crate" | "barrel" | "fence" | "hut" | "tower" | "hay" | "reeds" | "flowers" | "fountain" | "cart" | "fire" | "stall" | "banner" | "log" | "hedge" | "crop" | "spikes" | "vent" | /** The oasis next to the camp: dry ground, the pool, and a building with its level as look. */ "dry" | "pool" | BuildId; size: number; look: number; solid: boolean }
export interface FoeSpot extends Spot { foe: string; pack: number; trait?: Trait; captain?: boolean; boss?: boolean; /** Runs away with a sack of loot. */ sack?: boolean }
export interface Thing extends Spot { type: "jar" | "chest" | "key" | "door" | "wordchest" | "cage" | "well" | "exit" | "smith" | "camp" | "travel" | "trader" | "cook" | "units" | "sign" | "keg" | "farm" | "wood" | "school" | "stable" | BuildId | /** Wood for the oasis. */ "pile" | /** The gatekeeper and his gate. */ "keeper" | "gatekeep" | /** The treasure keeper and his three chests. */ "teller" | "pick" | /** Sells good things, and likes to bargain. */ "merchant" | /** Knows which of two doors is the way on. */ "guide" | "fork" | /** Looks for one of three things that lie in a dead end. */ "lost" | "ware"; used: boolean; pick?: Riddle; /** The side of a door at a fork; for the road guide the side of the right one. */ side?: Side; /** At a fork: the way goes on here. */ right?: boolean; /** One of three things, or the one that the lost traveler misses. */ ware?: WareId; /** Keys and doors: which key fits which door. */ lock?: Lock; /** Doors: the tiles they close, and whether the way through runs along x. */ shuts?: number[]; alongX?: boolean }
/** iron: a gate across the main way. gold: the door of a treasure room. */
export type Lock = "iron" | "gold";
/** What a room is for. start and goal: the ends of the main way. way: on the road. rest: water and no raiders. All others lie off the main way: hall leads on to more rooms, the rest are dead ends. treasure has a chest and guards, vault is a treasure room behind a gold door, den a key and its guards, store jars and barrels, trap a chest between spikes, riddle the treasure keeper with his three chests, dead the wrong way at the road guide (core/keepers.ts). */
export type Role = "start" | "way" | "rest" | "goal" | "hall" | "treasure" | "vault" | "den" | "store" | "trap" | "riddle" | "dead";
export interface Room extends Spot { r: number; role: Role; /** The room one comes from, by number; -1 for the start. */ from: number; /** The room of the main way that this one hangs on. */ root: number }
export interface GameMap { width: number; height: number; tiles: Uint8Array; start: Spot; /** The middle of the last room: the leader and the waves. */ arena: Spot; /** The gate. */ exit: Spot; rooms: Room[]; /** Rooms on the main way; they come first in the list. */ mains: number; props: Prop[]; /** Raiders that wait in hiding until someone comes this close. */ ambush?: (Spot & { r: number; n: number; used: boolean })[]; foes: FoeSpot[]; things: Thing[]; packs: number }

/** Road signs on a map: one for every word of a lesson. */
export const SIGNS = 8;
/** Rooms lie on a coarse grid. No room reaches into the next cell, so there is always a wall, a drop or a corridor between two rooms. */
const CELL = 20, EDGE = 5;
export const tileAt = (m: Pick<GameMap, "width" | "height" | "tiles">, x: number, y: number): Tile => (x < 0 || y < 0 || x >= m.width || y >= m.height ? 0 : (m.tiles[Math.floor(y) * m.width + Math.floor(x)] as Tile));
export const walkable = (t: Tile) => t !== 0 && t !== 3 && t !== 4;
const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/** The main way through the coarse grid, and branches of one to three rooms that hang on it and end somewhere. */
function plan(stage: Stage, rng: Rng) {
  const main: [number, number][] = [], side: { cell: [number, number]; /** Number of the room it hangs on. */ from: number; root: number }[] = [], used = new Set<string>(), key = (c: number, r: number) => `${c},${r}`;
  const put = (c: number, r: number) => { main.push([c, r]); used.add(key(c, r)); };
  const length = Math.max(4, Math.round(stage.size * { road: 0.6, ring: 0.55, cross: 0.48, maze: 0.45, arena: 0.6 }[stage.layout]));
  // a walk that never crosses itself; how it turns gives each layout its character
  const turn = { road: 0.35, cross: 0.25, maze: 0.75, ring: 0.5, arena: 0.2 }[stage.layout];
  for (let attempt = 0; attempt < 60; attempt++) {
    main.length = 0; used.clear();
    let c = 0, r = 0, dir = rng() < 0.5 ? 0 : 2;
    put(c, r);
    while (main.length < length) {
      if (rng() < turn) dir = pick([0, 1, 2, 3], rng);
      const free = shuffle([0, 1, 2, 3], rng).sort((a, b) => Number(b === dir) - Number(a === dir)).find(d => !used.has(key(c + NEXT[d]![0], r + NEXT[d]![1])));
      if (free === undefined) break;
      dir = free; c += NEXT[free]![0]; r += NEXT[free]![1]; put(c, r);
    }
    if (main.length === length) break;
  }
  for (let left = stage.size - main.length, tries = 0; left > 0 && tries < 400; tries++) {
    let from = Math.floor(rng() * (main.length - 1)), [c, r] = main[from]!; const root = from;
    // most branches are more than one room deep, so the end cannot be seen from the main way
    for (let deep = weighted([1, 2, 3], n => [3, 4, 2][n - 1]!, rng); deep > 0 && left > 0; deep--) {
      const free = shuffle(NEXT, rng).find(([dx, dy]) => !used.has(key(c + dx, r + dy))); if (!free) break;
      c += free[0]; r += free[1]; used.add(key(c, r)); side.push({ cell: [c, r], from, root }); from = main.length + side.length - 1; left--;
    }
  }
  return { main, side };
}
/** Gives every room its task, and chooses the doors: `ways` are the numbers of the rooms behind them. */
function roles(stage: Stage, mains: number, side: { from: number; root: number }[], rng: Rng) {
  const last = mains - 1, role: Role[] = [...Array.from({ length: mains }, (_, i): Role => (i === 0 ? "start" : i === last ? "goal" : "way")), ...side.map((): Role => "hall")], doors: { lock: Lock; behind: number; key: number }[] = [];
  const inner = new Set(side.map(s => s.from)), ends = shuffle(side.map((_, i) => mains + i).filter(i => !inner.has(i)), rng), root = (i: number) => side[i - mains]!.root, take = (ok: (i: number) => boolean) => { const at = ends.findIndex(ok); return at < 0 ? -1 : ends.splice(at, 1)[0]!; };
  // the first map teaches the game, and where waves come nobody should search for a key first
  const wants = stage.index > 0 && stage.goal !== "waves"; let gate = Infinity;
  if (wants && rng() < 0.8) { const from = Math.max(2, Math.ceil(last * 0.45)), at = from + Math.floor(rng() * Math.max(1, last - from)), key = at < last ? take(i => root(i) < at) : -1; if (key > 0) { gate = at; role[key] = "den"; doors.push({ lock: "iron", behind: at + 1, key }); } }
  if (wants && stage.index > 1 && ends.length > 3 && rng() < 0.8) {
    // the key of the treasure room lies in another dead end
    const vault = take(() => true), key = take(i => side[i - mains]!.from !== vault); role[vault] = "vault"; role[key] = "den"; doors.push({ lock: "gold", behind: vault, key });
  }
  const kinds: Role[] = ["treasure", "store", "trap", "treasure", "store"]; ends.forEach((i, n) => { const k = kinds[n % kinds.length]!; role[i] = k === "trap" && !stage.index ? "store" : k; });
  // water on the way: one quiet room for every six or so
  for (let k = 1, n = Math.max(1, Math.round(mains / 6)); k <= n; k++) { const at = Math.round((last * k) / (n + 1)); if (role[at] === "way") role[at] = "rest"; }
  return { role, doors, gate };
}

/** A place on the main way where the road guide can stand: the way goes on to one side of the screen, and on the other side is room for a dead end. */
function fork(stage: Stage, main: [number, number][], side: { cell: [number, number] }[], gate: number, rng: Rng): { at: number; cell: [number, number] } | null {
  if (stage.daily || stage.goal === "waves" || stage.index < WAYFARERS.guide.from || rng() >= WAYFARERS.guide.chance) return null; const used = new Set([...main, ...side.map(s => s.cell)].map(c => c.join())), list: { at: number; cell: [number, number] }[] = [];
  for (let at = 1; at < main.length - 2; at++) if (at !== gate) { const [c, r] = main[at]!, on = main[at + 1]!, right = on[0] - c - (on[1] - r) > 0; for (const [x, y] of NEXT) if (x - y > 0 !== right && !used.has(`${c + x},${r + y}`)) list.push({ at, cell: [c + x, r + y] }); }
  return list.length ? pick(list, rng) : null;
}

export function buildMap(stage: Stage, seed = stage.index * 7919 + 17): GameMap {
  const rng = seeded(seed), { main, side } = plan(stage, rng), { role, doors, gate } = roles(stage, main.length, side, rng), split = stage.floor ? null : fork(stage, main, side, gate, seeded(seed * 37 + 17));
  // the wrong way at the road guide is a room of its own, so nothing worth finding is lost behind it
  if (split) { side.push({ cell: split.cell, from: split.at, root: split.at }); role.push("dead"); } const all = [...main, ...side.map(s => s.cell)];
  const minC = Math.min(...all.map(c => c[0])), minR = Math.min(...all.map(c => c[1]));
  const width = (Math.max(...all.map(c => c[0])) - minC + 1) * CELL + EDGE * 2, height = (Math.max(...all.map(c => c[1])) - minR + 1) * CELL + EDGE * 2;
  const tiles = new Uint8Array(width * height), last = main.length - 1;
  /** Small places at the ends, and every now and then a hall that is much larger than the rest. */
  const wide = (i: number) => { const k = role[i]!; return k === "goal" && (stage.goal === "boss" || stage.goal === "waves") ? 7.6 : k === "start" ? 5 : k === "store" || k === "trap" ? between(3.9, 4.7, rng) : k === "vault" ? 5.2 : rng() < (k === "way" ? 0.35 : 0.25) ? between(7.4, 8.4, rng) : between(4.6, 6, rng); };
  const rooms = all.map(([c, r], i): Room => { const big = wide(i), off = big > 7 ? 0.5 : 1, s = side[i - main.length]; return { x: EDGE + (c - minC + 0.5) * CELL + between(-off, off, rng), y: EDGE + (r - minR + 0.5) * CELL + between(-off, off, rng), r: big, role: role[i]!, from: s ? s.from : i - 1, root: s ? s.root : i }; });
  const set = (x: number, y: number, t: Tile) => { if (x >= 1 && y >= 1 && x < width - 1 && y < height - 1) tiles[y * width + x] = t; };
  const { mood } = stage, straight = mood.around === "walls", kinds = rooms.map((_, i): RoomKind => (i === 0 ? "blob" : i === last && stage.goal === "boss" ? "octagon" : i === last && stage.goal === "waves" ? mood.rooms[0]! : role[i] === "vault" ? "court" : pick(mood.rooms, rng)));
  rooms.forEach((q, n) => {
    const kind = kinds[n]!, wobble = Array.from({ length: 9 }, () => between(0.78, 1.08, rng)), wide = rng() < 0.5; wobble[8] = wobble[0]!;
    const inside = (dx: number, dy: number): boolean => {
      const ax = Math.abs(dx), ay = Math.abs(dy), r = q.r;
      if (kind === "court") return Math.max(ax, ay) < r * 0.88;
      if (kind === "hall") return wide ? ax < Math.min(8.9, r * 1.25) && ay < r * 0.66 : ay < Math.min(8.9, r * 1.25) && ax < r * 0.66;
      if (kind === "octagon") return Math.max(ax, ay) < r * 0.95 && ax + ay < r * 1.32;
      if (kind === "cross") return Math.max(ax, ay) < r * 1.08 && Math.min(ax, ay) < r * 0.5;
      if (kind === "quad") return Math.max(ax, ay) < r * 0.98;
      const a = ((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 8, i = Math.min(7, Math.floor(a)), f = a - i; return Math.hypot(dx, dy) < r * (wobble[i]! * (1 - f) + wobble[i + 1]! * f);
    };
    for (let y = Math.floor(q.y - 10); y <= q.y + 10; y++) for (let x = Math.floor(q.x - 10); x <= q.x + 10; x++) if (inside(x + 0.5 - q.x, y + 0.5 - q.y)) set(x, y, kind === "court" && n !== last && Math.max(Math.abs(x + 0.5 - q.x), Math.abs(y + 0.5 - q.y)) < q.r * 0.88 - 1 ? 6 : 1);
  });
  /** Tiles that belong to a way and not to a room, for each way: they can become a bridge. */
  const way = (a: Spot, b: Spot, half: number, isRoad: boolean, door = false) => {
    const bridge = !door && rng() < (mood.bridges ?? 0), along: Tile = Math.abs(a.x - b.x) > Math.abs(a.y - b.y) ? 5 : 8, bent = bridge || door ? 0 : 1.6, turns = straight && !bridge && !door, wide = bridge || door ? 1.3 : half;
    const bend = { x: (a.x + b.x) / 2 + between(-bent, bent, rng), y: (a.y + b.y) / 2 + between(-bent, bent, rng) }, steps = 90, road: number[] = [], fresh = new Set<number>();
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, px = turns ? (along === 5 ? a.x + (b.x - a.x) * t : t < 0.5 ? a.x : b.x) : (1 - t) ** 2 * a.x + 2 * t * (1 - t) * bend.x + t * t * b.x, py = turns ? (along === 8 ? a.y + (b.y - a.y) * t : t < 0.5 ? a.y : b.y) : (1 - t) ** 2 * a.y + 2 * t * (1 - t) * bend.y + t * t * b.y;
      const near = (x: number, y: number, r: number) => (turns ? Math.max(Math.abs(x + 0.5 - px), Math.abs(y + 0.5 - py)) < r : Math.hypot(x + 0.5 - px, y + 0.5 - py) < r);
      for (let y = Math.floor(py - wide - 0.5); y <= py + wide + 0.5; y++) for (let x = Math.floor(px - wide - 0.5); x <= px + wide + 0.5; x++) if (near(x, y, wide) && !tiles[y * width + x]) { set(x, y, 1); fresh.add(y * width + x); }
      if (isRoad) for (let y = Math.floor(py - 1); y <= py + 1; y++) for (let x = Math.floor(px - 1); x <= px + 1; x++) if (Math.hypot(x + 0.5 - px, y + 0.5 - py) < 0.95) road.push(x, y);
    }
    if (bridge) for (const i of fresh) if (tiles[i]) tiles[i] = along;
    for (let i = 0; i < road.length; i += 2) if (!bridge || !fresh.has(road[i + 1]! * width + road[i]!)) set(road[i]!, road[i + 1]!, 2);
  };
  const shut = (i: number) => doors.some(d => d.behind === i);
  rooms.forEach((q, i) => { if (i) way(rooms[q.from]!, q, i <= last ? (straight ? 1.6 : 1.9) : 1.5, i <= last, shut(i)); });
  // some ways lead round to a place one already knows, but never past a door
  const joins = { road: 0, cross: 1, maze: 2, ring: 4, arena: 0 }[stage.layout], pairs: [number, number][] = [], open = (i: number) => i > 0 && i !== last && !shut(i);
  for (let i = 0; i < rooms.length; i++) for (let j = i + 2; j < rooms.length; j++) if (open(i) && open(j) && role[i] !== "dead" && role[j] !== "dead" && (!split || rooms[i]!.root > split.at === rooms[j]!.root > split.at) && rooms[j]!.from !== i && rooms[i]!.from !== j && (rooms[i]!.root > gate) === (rooms[j]!.root > gate) && Math.abs(all[i]![0] - all[j]![0]) + Math.abs(all[i]![1] - all[j]![1]) === 1) pairs.push([i, j]);
  for (const [i, j] of shuffle(pairs, rng).slice(0, joins)) way(rooms[i]!, rooms[j]!, 1.5, false);

  const map: GameMap = { width, height, tiles, start: { x: rooms[0]!.x, y: rooms[0]!.y }, arena: { x: rooms[last]!.x, y: rooms[last]!.y }, exit: { x: rooms[last]!.x, y: rooms[last]!.y }, rooms, mains: main.length, props: [], foes: [], things: [], packs: 0 };
  // the gate stands at the back of the last room, so it never hides the fight
  for (let d = 0; walkable(tileAt(map, map.arena.x - d - 0.9, map.arena.y - d - 0.9)); d += 0.25) map.exit = { x: map.arena.x - d, y: map.arena.y - d };
  // ponds, and solid things, but only where everything stays reachable
  const whole = () => { const seen = flood(map, map.start); return [...rooms, map.exit].every(q => seen[Math.floor(q.y) * width + Math.floor(q.x)]! >= 0); };
  /** Most things stand free: when the ground around them hangs together, nothing was closed. Only otherwise the whole map is walked. */
  const everything = (x1: number, y1: number, x2 = x1, y2 = y1) => ringed(map, x1, y1, x2, y2) || whole();
  rooms.forEach((q, i) => { if (i && i !== last) setPiece(map, q, kinds[i]!, q.role === "vault" ? "vault" : q.role === "store" ? "store" : q.role === "rest" && mood.sets.includes("fountain") ? "fountain" : pick(mood.sets, rng), rng, everything); });
  if (stage.goal === "waves" || stage.goal === "boss") corners(map, rooms[last]!, mood.sets, rng, everything);
  for (const q of rooms.slice(1)) if (q.r > 5.6 && q !== rooms[last] && rng() < 0.3) {
    const a = rng() * 7, px = q.x + Math.cos(a) * q.r * 0.55, py = q.y + Math.sin(a) * q.r * 0.55, big = between(1, 1.7, rng), changed: number[] = [];
    for (let y = Math.floor(py - 2); y <= py + 2; y++) for (let x = Math.floor(px - 2); x <= px + 2; x++) if (Math.hypot(x + 0.5 - px, y + 0.5 - py) < big && tiles[y * width + x] === 1) { tiles[y * width + x] = 3; changed.push(y * width + x); }
    if (!whole()) for (const i of changed) tiles[i] = 1;
  }
  const near = (s: Spot, d: number) => Math.hypot(s.x - map.start.x, s.y - map.start.y) < d || Math.hypot(s.x - map.exit.x, s.y - map.exit.y) < d || rooms.some(q => Math.hypot(s.x - q.x, s.y - q.y) < 1.3);
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const i = y * width + x;
    if (tiles[i] !== 1) continue;
    const s = { x: x + 0.5, y: y + 0.5 }, edge = NEXT.some(([dx, dy]) => tiles[(y + dy) * width + x + dx] === 0);
    // tall things stand at the back, where they hide nobody
    const front = tiles[(y + 1) * width + x] === 0 || tiles[i + 1] === 0;
    const chance = edge ? 0.24 : 0.022, inRoom = rooms.some(q => Math.hypot(s.x - q.x, s.y - q.y) < q.r * 1.1);
    if (rng() > chance || near(s, 3)) { if (rng() < 0.035) map.props.push({ ...s, type: "bush", size: between(0.7, 1.05, rng), look: 0, solid: false }); continue; }
    const type = weighted(["tree", "rock", "bush", "stump", "flowers"] as const, t => ({ tree: front ? 0.4 : straight ? 1 : 6, rock: 4, bush: 3, stump: 1.2, flowers: 2 })[t], rng), solid = type !== "bush" && type !== "flowers";
    // solid things only stand along the edge of a room: the ways and the middle stay free to walk
    if (solid && (!edge || !inRoom || squeezes(map, x, y))) { if (rng() < 0.4) map.props.push({ ...s, type: rng() < 0.6 ? "bush" : "flowers", size: between(0.75, 1.05, rng), look: Math.floor(rng() * 3), solid: false }); continue; }
    if (solid) { tiles[i] = 4; if (!everything(x, y)) { tiles[i] = 1; continue; } }
    map.props.push({ ...s, type, size: between(0.85, 1.2, rng), look: Math.floor(rng() * 3), solid });
  }
  fill(map, stage, main.length, rng); danger(map, stage, main.length, rng); extras(map, stage, main.length, rng);
  for (const d of doors) lockUp(map, rooms[rooms[d.behind]!.from]!, rooms[d.behind]!, rooms[d.key]!, d.lock);
  placeKeepers(map, stage, seed); if (!stage.floor) placeWood(map, seed); return map;
}
/** True when something solid here would leave a gap of only one tile to the next solid thing or to the edge: too narrow to walk through in a hurry. */
function squeezes(m: GameMap, x: number, y: number): boolean {
  const open = (i: number, j: number) => walkable(tileAt(m, x + i, y + j)); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && open(i, j) && !open(i * 2, j * 2)) return true; return false;
}
/** True when the walkable tiles around a small box are joined to each other close by. */
function ringed(m: GameMap, x1: number, y1: number, x2: number, y2: number): boolean {
  const l = x1 - 3, t = y1 - 3, w = x2 - x1 + 7, h = y2 - y1 + 7, ok = (i: number, j: number) => i >= 0 && j >= 0 && i < w && j < h && walkable(tileAt(m, l + i, t + j)), seen = new Uint8Array(w * h), rim: number[] = [];
  for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) if (ok(i, j)) rim.push(j * w + i);
  if (!rim.length) return false; const queue = [rim[0]!]; seen[rim[0]!] = 1;
  for (let q = 0; q < queue.length; q++) { const i = queue[q]! % w, j = Math.floor(queue[q]! / w); for (const [dx, dy] of NEXT) { const n = (j + dy) * w + i + dx; if (ok(i + dx, j + dy) && !seen[n]) { seen[n] = 1; queue.push(n); } } }
  return rim.every(i => seen[i]);
}
/** Closes the way between two rooms with a door and lays its key in a third one. Where that would not work the way stays open. */
function lockUp(map: GameMap, a: Room, b: Room, den: Room, lock: Lock) {
  const { width, tiles } = map, alongX = Math.abs(a.x - b.x) > Math.abs(a.y - b.y), at = (s: Spot) => Math.floor(s.y) * width + Math.floor(s.x);
  for (const t of [0.5, 0.45, 0.55]) {
    const x = Math.floor(a.x + (b.x - a.x) * t), y = Math.floor(a.y + (b.y - a.y) * t), step = alongX ? width : 1, shuts: number[] = [];
    let i = y * width + x; if (!walkable(tiles[i] as Tile)) continue; while (walkable(tiles[i - step] as Tile)) i -= step; for (; walkable(tiles[i] as Tile); i += step) shuts.push(i); if (shuts.length > 5) continue;
    const was = shuts.map(i => tiles[i]!), first = shuts[0]!, end = shuts.at(-1)!, mid = { x: ((first % width) + (end % width) + 1) / 2, y: (Math.floor(first / width) + Math.floor(end / width) + 1) / 2 };
    for (const i of shuts) tiles[i] = 4; const seen = flood(map, map.start);
    // what is behind an earlier door counts as open here, because its key comes first
    const spots = map.things.filter(t => t.type !== "key" && Math.hypot(t.x - den.x, t.y - den.y) < den.r); let key: Spot | null = null;
    for (let n = 0; n < 40 && !key; n++) { const w = n * 2.4, d = (n / 40) * den.r * 0.8, s = { x: Math.floor(den.x + Math.cos(w) * d) + 0.5, y: Math.floor(den.y + Math.sin(w) * d) + 0.5 }; if (walkable(tiles[at(s)] as Tile) && spots.every(t => Math.hypot(t.x - s.x, t.y - s.y) > 1.3)) key = s; }
    const closed = map.things.filter(t => t.type === "door"), reach = (s: Spot) => { if (seen[at(s)]! >= 0) return true; for (const d of closed) for (const i of d.shuts!) tiles[i] = 2; const ok = flood(map, map.start)[at(s)]! >= 0; for (const d of closed) for (const i of d.shuts!) tiles[i] = 4; return ok; };
    if (!key || reach(b) || !reach(key)) { shuts.forEach((i, n) => (tiles[i] = was[n]!)); continue; }
    const far = (s: Spot) => Math.hypot(s.x - mid.x, s.y - mid.y) > 2.6; map.props = map.props.filter(p => p.solid || (p.type !== "spikes" && p.type !== "vent" && p.type !== "bush" && p.type !== "flowers") || far(p)); map.things = map.things.filter(t => t.type !== "keg" || far(t)); map.foes = map.foes.filter(f => tiles[at(f)] !== 4);
    map.things.push({ ...mid, type: "door", used: false, lock, shuts, alongX }, { ...key, type: "key", used: false, lock }); return;
  }
}
/** Opens the way behind a door. */
export function unlock(map: GameMap, door: Thing) { for (const i of door.shuts ?? []) map.tiles[i] = 2; }

/** Builds one place in a room. Everything solid is taken back when it would close a way. */
function setPiece(map: GameMap, q: Room, kind: RoomKind, set: SetPiece, rng: Rng, everything: (x1: number, y1: number, x2?: number, y2?: number) => boolean) {
  const { width, tiles, props } = map, at = (x: number, y: number) => Math.floor(y) * width + Math.floor(x), ground = (i: number) => tiles[i] === 1 || tiles[i] === 6 || tiles[i] === 7;
  /** r: how far around the middle it is solid; 0 for things one can walk through. */
  const put = (type: Prop["type"], x: number, y: number, r = 0.45, size = 1, look = Math.floor(rng() * 3)): boolean => {
    if (!ground(at(x, y))) return false;
    // one thing alone never makes a narrow gap; what is larger brings its own room
    if (r && r < 0.5 && squeezes(map, Math.floor(x), Math.floor(y))) return false;
    if (r) {
      const was: [number, number][] = [];
      for (let ty = Math.floor(y - r); ty <= y + r; ty++) for (let tx = Math.floor(x - r); tx <= x + r; tx++) if (Math.hypot(tx + 0.5 - x, ty + 0.5 - y) <= Math.max(r, 0.71)) { const i = ty * width + tx; if (!ground(i)) { for (const [j, t] of was) tiles[j] = t; return false; } was.push([i, tiles[i]!]); tiles[i] = 4; }
      if (Math.hypot(x - q.x, y - q.y) < r + 1.2 || !everything(Math.floor(x - r), Math.floor(y - r), Math.floor(x + r), Math.floor(y + r))) { for (const [j, t] of was) tiles[j] = t; return false; }
    }
    props.push({ x, y, type, size, look, solid: r > 0 }); return true;
  };
  const tile = (d: number) => Math.floor(d) + 0.5, line = (type: Prop["type"], x1: number, y1: number, x2: number, y2: number, step: number, gap: number, look?: number) => { const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step)); for (let i = 0; i <= n; i++) if (rng() > gap) put(type, tile(x1 + ((x2 - x1) * i) / n), tile(y1 + ((y2 - y1) * i) / n), 0.45, 1, look); };
  const pave = (r: number, t: Tile) => { for (let y = Math.floor(q.y - r); y <= q.y + r; y++) for (let x = Math.floor(q.x - r); x <= q.x + r; x++) if (Math.max(Math.abs(x + 0.5 - q.x), Math.abs(y + 0.5 - q.y)) < r && tiles[y * width + x] === 1) tiles[y * width + x] = t; };
  const some = (n: number, near: number, far: number, run: (x: number, y: number) => void) => { const from = rng() * 6.3; for (let i = 0; i < n; i++) { const a = from + (i / n) * Math.PI * 2 + between(-0.2, 0.2, rng), d = between(near, far, rng); run(tile(q.x + Math.cos(a) * d), tile(q.y + Math.sin(a) * d)); } };
  const r = q.r * (kind === "hall" ? 0.6 : 0.78), back = [tile(q.x - r * 0.62), tile(q.y - r * 0.62)] as const;
  if (kind === "quad") for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) put(rng() < 0.5 ? "pillar" : "wall", tile(q.x + i * r * 0.55), tile(q.y + j * r * 0.55), 0.45, 1);
  switch (set) {
    case "ruin": pave(r * 0.72, 6); line("wall", q.x - r * 0.8, q.y - r * 0.8, q.x + r * 0.7, q.y - r * 0.8, 1, 0.35, 0); line("wall", q.x - r * 0.8, q.y, q.x - r * 0.8, q.y + r * 0.7, 1, 0.45, 1); some(3, r * 0.65, r * 0.85, (x, y) => put("pillar", x, y)); break;
    case "grove": some(6, r * 0.75, r * 0.98, (x, y) => put("tree", x, y, 0.45, between(0.9, 1.25, rng))); some(5, 1, r, (x, y) => put("flowers", x, y, 0)); break;
    case "garden": for (const s of [-1, 1]) { line("hedge", q.x - r * 0.8, q.y + s * r * 0.5, q.x + r * 0.8, q.y + s * r * 0.5, 1, 0.3); } some(9, 1.2, r, (x, y) => put("flowers", x, y, 0)); break;
    case "camp": put("tent", ...back, 1.45, 0.62); put("fire", tile(q.x + 1.6), tile(q.y - 1.6), 0.45); some(3, r * 0.75, r, (x, y) => put(pick(["crate", "barrel", "banner", "log"] as const, rng), x, y)); line("fence", q.x + r * 0.9, q.y - r * 0.8, q.x + r * 0.9, q.y + r * 0.4, 1, 0.35, 1); break;
    case "village": put("hut", ...back, 1.2, between(0.9, 1.1, rng)); put("hut", tile(q.x + r * 0.65), tile(q.y - r * 0.5), 1.2, 0.9); some(2, r * 0.75, r, (x, y) => put(pick(["barrel", "hay", "cart"] as const, rng), x, y)); line("fence", q.x - r * 0.8, q.y + r * 0.85, q.x + r * 0.2, q.y + r * 0.85, 1, 0.3, 0); break;
    case "fields": for (let y = Math.floor(q.y - r); y <= q.y + r; y++) for (let x = Math.floor(q.x - r); x <= q.x + r; x++) if (tiles[y * width + x] === 1 && Math.abs(y + 0.5 - q.y) > 1.1 && Math.abs(x + 0.5 - q.x) < r * 0.85) { tiles[y * width + x] = 7; if ((y & 1) === 0 && rng() < 0.7) props.push({ x: x + 0.5, y: y + 0.5, type: "crop", size: between(0.85, 1.1, rng), look: q.r > 5.9 ? 1 : 0, solid: false }); } some(3, r * 0.7, r, (x, y) => put("hay", x, y)); put("cart", tile(q.x + r * 0.7), tile(q.y - r * 0.6), 0.45); break;
    case "market": pave(r * 0.8, 6); put("stall", ...back, 0.95); put("stall", tile(q.x + r * 0.62), tile(q.y - r * 0.55), 0.95); some(3, r * 0.75, r, (x, y) => put(pick(["crate", "barrel", "cart", "crate"] as const, rng), x, y)); break;
    case "quarry": some(5, r * 0.72, r, (x, y) => put(rng() < 0.75 ? "rock" : "crate", x, y, 0.45, between(0.9, 1.4, rng))); put("cart", tile(q.x + r * 0.5), tile(q.y - r * 0.4), 0.45); break;
    case "towers": pave(r * 0.55, 6); put("tower", ...back, 1.1); line("wall", q.x - r * 0.1, q.y - r * 0.85, q.x + r * 0.8, q.y - r * 0.85, 1, 0.25, 0); some(2, r * 0.75, r, (x, y) => put(pick(["banner", "crate", "wall"] as const, rng), x, y)); break;
    case "fountain": pave(r * 0.85, 6); put("fountain", tile(q.x - r * 0.45), tile(q.y - r * 0.45), 1.1); some(4, r * 0.75, r * 0.95, (x, y) => put("lamp", x, y)); some(6, r * 0.6, r, (x, y) => put("flowers", x, y, 0)); break;
    case "vault": pave(r * 1.2, 6); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) put("lamp", tile(q.x + i * r * 0.8), tile(q.y + j * r * 0.8)); some(4, r * 0.75, r * 0.9, (x, y) => put(rng() < 0.6 ? "banner" : "crate", x, y)); break;
    case "store": pave(r * 0.8, 6); some(6, r * 0.8, r, (x, y) => put(pick(["crate", "barrel", "crate", "barrel", "hay"] as const, rng), x, y)); break;
    case "reeds": some(16, r * 0.4, r * 1.05, (x, y) => put("reeds", x + between(-0.3, 0.3, rng), y + between(-0.3, 0.3, rng), 0, between(0.8, 1.2, rng))); some(2, r * 0.6, r, (x, y) => put("log", x, y)); break;
  }
}
/** The last room stays open for the fight; only its corners are dressed. */
function corners(map: GameMap, q: Room, sets: SetPiece[], rng: Rng, everything: (x1: number, y1: number, x2?: number, y2?: number) => boolean) {
  const type: Prop["type"] = sets.includes("towers") || sets.includes("ruin") ? "pillar" : sets.includes("camp") ? "banner" : sets.includes("quarry") ? "rock" : "lamp";
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39, x = Math.floor(q.x + Math.cos(a) * q.r * 0.83) + 0.5, y = Math.floor(q.y + Math.sin(a) * q.r * 0.83) + 0.5, k = Math.floor(y) * map.width + Math.floor(x); if (map.tiles[k] !== 1 || Math.hypot(x - map.exit.x, y - map.exit.y) < 3) continue; map.tiles[k] = 4; if (everything(Math.floor(x), Math.floor(y))) map.props.push({ x, y, type, size: 1, look: Math.floor(rng() * 3), solid: true }); else map.tiles[k] = 1; }
}

/** Raiders, chests, jars and what the goal needs. */
function fill(map: GameMap, stage: Stage, mains: number, rng: Rng) {
  const act = ACTS[stage.act]!, { rooms } = map, last = mains - 1, taken: Spot[] = [], traits = Object.keys(TRAITS) as Trait[], steps = flood(map, map.start);
  const free = (q: Spot & { r: number }, spread = 0.85, apart = 0.8): Spot => {
    for (let k = 0; k < 80; k++) {
      const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * q.r * spread, s = { x: q.x + Math.cos(a) * d, y: q.y + Math.sin(a) * d };
      if (steps[Math.floor(s.y) * map.width + Math.floor(s.x)]! >= 0 && taken.every(t => Math.hypot(t.x - s.x, t.y - s.y) > apart)) { taken.push(s); return s; }
    }
    return { x: q.x, y: q.y };
  };
  const cast = castOf(stage), heft = heftOf(stage);
  /** from: where the hero comes from. The front of a group stands on that side. */
  const pack = (q: Spot & { r: number }, count: number, from: Spot, captain = false) => {
    const id = map.packs++, who = group(cast, count, heft, rng), chief = Math.max(0, who.findIndex(f => f.weight > 2)), champion = !captain && stage.index > 0 && rng() < 0.38;
    const spots = who.map(() => free(q, 0.8, 0.7)).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
    for (let i = 0; i < who.length; i++) {
      const special = (captain || champion) && i === chief;
      map.foes.push({ ...spots[i]!, foe: who[i]!.id, pack: id, ...(special ? { trait: pick(traits, rng), captain } : {}) });
    }
  };
  const thing = (type: Thing["type"], q: Spot & { r: number }, spread = 0.75) => map.things.push({ ...free(q, spread, 1.3), type, used: false });
  taken.push({ ...map.start }, { ...map.exit }, { ...map.arena });
  /** The nearest place on the way here. */
  const before = (q: Spot) => { return rooms[Math.max(0, (q as Room).from)]!; };
  const size = () => Math.round(between(5, 8, rng) + stage.act * 0.8 + (stage.index === 0 ? -1 : 0)), chests: Room[] = [];
  rooms.forEach((q, i) => {
    if (i === 0 || (i === last && (stage.goal === "boss" || stage.goal === "waves"))) return;
    switch (q.role) {
      // quiet: there is water, and a moment to look at the map
      case "rest": thing("well", q, 0.6); break;
      case "store": if (rng() < 0.4) pack(q, 3 + (stage.act >> 1), before(q)); for (let k = 0; k < 4; k++) thing("jar", q, 0.9); break;
      case "trap": pack(q, 3 + (stage.act >> 1), before(q)); chests.push(q); break;
      case "treasure": pack(q, size() - 1, before(q)); chests.push(q); break;
      case "vault": pack(q, size() - 2, before(q)); for (let k = 0; k < 3; k++) thing(k % 2 ? "wordchest" : "chest", q, 0.55); for (let k = 0; k < 3; k++) thing("jar", q, 0.9); break;
      case "den": pack(q, size(), before(q)); break;
      // the wrong way: nothing is here but raiders in hiding, see placeGuide
      case "dead": break;
      case "hall": pack(q, size() - 2, before(q)); if (q.r > 6.1 && rng() < 0.5) pack(q, size() - 2, before(q)); break;
      // the large rooms have space for a second group
      default: pack(q, size(), before(q)); if (q.r > 6.1 && rng() < 0.8) pack(q, size() - 1, before(q));
    }
  });
  // dead ends are worth the walk
  chests.forEach((q, i) => thing(i % 2 ? "wordchest" : "chest", q, 0.5));
  if (!map.things.some(t => t.type === "chest")) thing("chest", rooms[Math.max(1, last - 1)]!);
  if (!map.things.some(t => t.type === "wordchest") && stage.goal !== "waves") thing("wordchest", rooms[Math.ceil(last / 2)]!);
  for (const q of rooms) for (let k = 0; k < 2; k++) if (q.role !== "vault" && rng() < 0.6) thing("jar", q, 0.9);
  // who has to be found is not on the main way, as long as there are other places
  const far = shuffle(rooms.slice(2).filter(q => q !== rooms[last] && q.role !== "rest" && q.role !== "vault" && q.role !== "den" && q.role !== "dead"), rng).sort((a, b) => Number(b.root !== rooms.indexOf(b)) - Number(a.root !== rooms.indexOf(a))), spread = (n: number) => Array.from({ length: n }, (_, i) => far[i % Math.max(1, far.length)] ?? rooms[last]!);
  if (stage.goal === "rescue") for (const q of spread(3)) thing("cage", q, 0.5);
  if (stage.goal === "hunt") for (const q of spread(3)) pack(q, 3 + Math.min(3, stage.act), before(q), true);
  if (stage.goal === "road") pack(rooms[last]!, 5 + stage.act, before(rooms[last]!), true);
  if (stage.goal === "boss") map.foes.push({ x: map.arena.x, y: map.arena.y, foe: BOSSES[act.boss]!.id, pack: map.packs++, boss: true });
  // road signs on the way, each with a word
  const way = Math.max(1, last - 1); for (let k = 0; k < (stage.floor ? 0 : SIGNS); k++) { const q = rooms[Math.min(last, Math.max(1, Math.round(1 + ((way - 1) * k) / (SIGNS - 1))))]!, all = map.things; let best: Thing | null = null, far = -1; for (let n = 0; n < 8; n++) { const count = all.length; thing("sign", q, 0.8); if (all.length === count) continue; const s = all.pop()!, d = Math.min(9, ...all.filter(t => t.type === "sign").map(t => Math.hypot(t.x - s.x, t.y - s.y))); if (d > far) { far = d; best = s; } } if (best) all.push(best); }
  map.things.push({ ...map.exit, type: "exit", used: false });
}

/** Spikes in the ground, vents of hot steam, and places where raiders hide. The first map has none. */
function danger(map: GameMap, stage: Stage, mains: number, rng: Rng) {
  if (!stage.index) return;
  const { rooms, tiles, width } = map, free = (x: number, y: number) => { const t = tiles[Math.floor(y) * width + Math.floor(x)]; return t !== undefined && walkable(t as Tile) && t !== 5 && t !== 8 && Math.hypot(x - map.start.x, y - map.start.y) > 5 && map.things.every(t => t.type === "sign" || Math.hypot(t.x - x, t.y - y) > 1.6) && map.props.every(p => (p.type !== "spikes" && p.type !== "vent") || Math.hypot(p.x - x, p.y - y) > 1.2); };
  const lay = (x: number, y: number, look: number) => { x = Math.floor(x) + 0.5; y = Math.floor(y) + 0.5; if (free(x, y)) map.props.push({ x, y, type: stage.act >= 2 && rng() < 0.45 ? "vent" : "spikes", size: 1, look, solid: false }); };
  if (stage.goal !== "waves") for (let i = 1; i < mains; i++) {
    const a = rooms[i - 1]!, b = rooms[i]!, d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d;
    // a row across the way: the plates go off one after the other, so there is always a gap to walk through
    if (rng() < 0.35 + stage.act * 0.1) { const t = between(0.42, 0.58, rng); for (let k = -1; k <= 1; k++) lay(a.x + (b.x - a.x) * t + nx * k * 1.3, a.y + (b.y - a.y) * t + ny * k * 1.3, k + 1); }
  }
  for (const q of rooms.slice(1)) if (q.role === "trap" || (q.role !== "rest" && rng() < 0.25 + stage.act * 0.08)) for (let k = 0; k < (q.role === "trap" ? 6 : 2 + (stage.act >> 1)); k++) { const a = rng() * 6.3, r = q.r * between(0.3, 0.8, rng); lay(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, k % 3); }
  if (stage.goal !== "waves") map.ambush = shuffle(rooms.slice(2, mains - 1), rng).slice(0, 2 + (stage.act >> 1)).map(q => ({ x: q.x, y: q.y, r: q.r * 0.6, n: 3 + stage.act, used: false }));
}

/** Kegs of hot pepper that burst for everyone near, and sometimes a raider that runs away with a sack of loot. The first map has none. */
function extras(map: GameMap, stage: Stage, mains: number, rng: Rng) {
  if (!stage.index) return; const { tiles, width, rooms } = map, way = flood(map, map.start);
  for (const q of rooms.slice(1)) if (q.role !== "rest" && rng() < 0.4) for (let k = 0, n = 2 + Math.floor(rng() * 3); k < n; k++) {
    const a = rng() * 6.3, r = q.r * between(0.35, 0.75, rng), x = Math.floor(q.x + Math.cos(a) * r) + 0.5, y = Math.floor(q.y + Math.sin(a) * r) + 0.5, t = tiles[Math.floor(y) * width + Math.floor(x)];
    if (t !== undefined && walkable(t as Tile) && way[Math.floor(y) * width + Math.floor(x)]! >= 0 && t !== 5 && t !== 8 && Math.hypot(x - map.start.x, y - map.start.y) > 5 && Math.hypot(x - map.exit.x, y - map.exit.y) > 2.5 && map.things.every(o => Math.hypot(o.x - x, o.y - y) > 1.8) && map.props.every(p => Math.hypot(p.x - x, p.y - y) > 1)) map.things.push({ x, y, type: "keg", used: false });
  }
  if (stage.goal !== "waves" && mains > 3 && rng() < 0.22) { const q = pick(rooms.slice(2, mains - 1), rng); if (way[Math.floor(q.y) * width + Math.floor(q.x)]! >= 0) map.foes.push({ x: q.x, y: q.y, foe: runner(stage, rng), pack: 3000, sack: true }); }
}

/** The camp between the maps, with the oasis south of it. The four places of the village are always solid; what stands on them comes from core/village.ts, and what grows in the oasis from core/oasis.ts. */
export function buildCamp(): GameMap {
  const width = 47, height = 47, tiles = new Uint8Array(width * height), mid = 18;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const d = Math.hypot(x + 0.5 - mid, y + 0.5 - mid); if (d < 13 + Math.sin(x * 1.3 + y) * 0.5) tiles[y * width + x] = d < 1.8 || Math.abs(x - y) < 1.1 || Math.abs(x + y - 35) < 1.1 || (d > 8 && d < 9.1 && x + y > 33) ? 2 : 1; }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x, far = Math.hypot(x + 0.5 - POOL.x, y + 0.5 - POOL.y), way = Math.abs(x - y) < 1.1 && x > 24 && x < 32;
    if (far < POOL.wide + Math.sin(x * 1.7 + y) * 0.4 || (Math.abs(x - y) < 3 && x + y > 48 && x + y < 60)) tiles[i] = way || (far > 3.4 && far < 4.7) ? 2 : tiles[i] || 1;
  }
  const map: GameMap = { width, height, tiles, start: { x: 19.2, y: 19.2 }, arena: { x: 18, y: 18 }, exit: { x: 13, y: 13 }, rooms: [{ x: mid, y: mid, r: 12, role: "start", from: -1, root: 0 }], mains: 1, props: [], foes: [], things: [], packs: 0 };
  const solid = (x: number, y: number, r: number) => { for (let ty = 0; ty < height; ty++) for (let tx = 0; tx < width; tx++) if (Math.hypot(tx + 0.5 - x, ty + 0.5 - y) < r) tiles[ty * width + tx] = 4; };
  map.props.push({ x: 12, y: 12, type: "gate", size: 1, look: 0, solid: true }, { x: 22.5, y: 12.6, type: "house", size: 1, look: 0, solid: true }, { x: 12.6, y: 22.5, type: "tent", size: 1, look: 0, solid: true });
  solid(12, 12, 1.7); solid(22.5, 12.6, 1.9); solid(12.6, 22.5, 1.9);
  map.things.push({ x: 13.9, y: 13.9, type: "travel", used: false }, { x: 21.4, y: 14.9, type: "smith", used: false }, { x: 14.9, y: 21.4, type: "camp", used: false }, { x: 23.2, y: 18.4, type: "trader", used: false }, { x: 18.4, y: 23.4, type: "cook", used: false }, { x: 13.3, y: 17.7, type: "units", used: false });
  for (const { id } of PLOTS) { const at = PLOT_AT[id]; solid(at.x, at.y, 1.25); map.things.push({ ...at.who, type: id, used: false }); }
  solid(POOL.x, POOL.y, POOL.r); for (const { id } of BUILDINGS) { const at = BUILD_AT[id]; solid(at.x, at.y, 1.75); map.things.push({ ...at.front, type: id, used: false }); } for (const s of PALMS) solid(s.x, s.y, 0.6);
  for (const [x, y, type] of [[25.4, 9.6, "tree"], [9.6, 25.4, "tree"], [29, 20, "tree"], [7.4, 15.4, "tree"], [8, 19.4, "rock"], [16.4, 7.6, "tree"], [19.8, 8, "bush"], [28.8, 17.4, "bush"], [17.4, 29.2, "bush"], [16.3, 16, "lamp"], [20.9, 20.3, "lamp"]] as const) { map.props.push({ x, y, type, size: 1, look: 1, solid: type !== "bush" }); if (type !== "bush") solid(x, y, 0.6); }
  return map;
}

/** Steps from a place to every tile; -1 where nobody can come. */
export function flood(map: Pick<GameMap, "width" | "height" | "tiles">, from: Spot, reach = Infinity, out?: Int16Array): Int16Array {
  const { width, height, tiles } = map, dist = out ?? new Int16Array(width * height), queue = [Math.floor(from.y) * width + Math.floor(from.x)];
  dist.fill(-1); dist[queue[0]!] = 0;
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q]!, d = dist[i]!;
    if (d >= reach) continue;
    for (const n of [i + 1, i - 1, i + width, i - width]) if (n >= 0 && n < tiles.length && dist[n]! < 0 && walkable(tiles[n] as Tile)) { dist[n] = d + 1; queue.push(n); }
  }
  return dist;
}
