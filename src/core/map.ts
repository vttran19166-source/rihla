import { ACTS, type Stage } from "../content/acts";
import { BOSSES, FOES, TRAITS, type Trait } from "../content/foes";
import { between, pick, seeded, shuffle, weighted, type Rng } from "./rng";

/** 0 nothing (a cliff), 1 ground, 2 road, 3 water, 4 ground with something solid on it. */
export type Tile = 0 | 1 | 2 | 3 | 4;
export interface Spot { x: number; y: number }
export interface Prop extends Spot { type: "tree" | "rock" | "bush" | "pillar" | "stump" | "lamp" | "house" | "tent" | "gate"; size: number; look: number; solid: boolean }
export interface FoeSpot extends Spot { foe: string; pack: number; trait?: Trait; captain?: boolean; boss?: boolean }
export interface Thing extends Spot { type: "jar" | "chest" | "wordchest" | "cage" | "well" | "exit" | "smith" | "camp" | "travel" | "trader" | "cook" | "units" | "sign"; used: boolean }
export interface GameMap { width: number; height: number; tiles: Uint8Array; start: Spot; /** The middle of the last room: the leader and the waves. */ arena: Spot; /** The gate. */ exit: Spot; rooms: (Spot & { r: number })[]; props: Prop[]; foes: FoeSpot[]; things: Thing[]; packs: number }

const CELL = 12, EDGE = 4;
export const tileAt = (m: Pick<GameMap, "width" | "height" | "tiles">, x: number, y: number): Tile => (x < 0 || y < 0 || x >= m.width || y >= m.height ? 0 : (m.tiles[Math.floor(y) * m.width + Math.floor(x)] as Tile));
export const walkable = (t: Tile) => t === 1 || t === 2;
const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/** The main road through the coarse grid, and side rooms that hang on it. */
function plan(stage: Stage, rng: Rng) {
  const main: [number, number][] = [], side: [[number, number], number][] = [], used = new Set<string>(), key = (c: number, r: number) => `${c},${r}`;
  const put = (c: number, r: number) => { main.push([c, r]); used.add(key(c, r)); };
  const length = stage.layout === "arena" ? stage.rooms : Math.max(4, Math.round(stage.rooms * (stage.layout === "maze" ? 0.65 : stage.layout === "cross" ? 0.6 : stage.layout === "ring" ? 0.75 : 0.85)));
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
  for (let left = stage.rooms - main.length, tries = 0; left > 0 && tries < 200; tries++) {
    const at = Math.floor(rng() * (main.length - 1)), [c, r] = main[at]!, [dx, dy] = pick(NEXT, rng);
    if (used.has(key(c + dx, r + dy))) continue;
    used.add(key(c + dx, r + dy)); side.push([[c + dx, r + dy], at]); left--;
  }
  return { main, side };
}

export function buildMap(stage: Stage, seed = stage.index * 7919 + 17): GameMap {
  const rng = seeded(seed), { main, side } = plan(stage, rng), all = [...main, ...side.map(s => s[0])];
  const minC = Math.min(...all.map(c => c[0])), minR = Math.min(...all.map(c => c[1]));
  const width = (Math.max(...all.map(c => c[0])) - minC + 1) * CELL + EDGE * 2, height = (Math.max(...all.map(c => c[1])) - minR + 1) * CELL + EDGE * 2;
  const tiles = new Uint8Array(width * height), last = main.length - 1;
  const room = ([c, r]: [number, number], big: number) => ({ x: EDGE + (c - minC + 0.5) * CELL + between(-1, 1, rng), y: EDGE + (r - minR + 0.5) * CELL + between(-1, 1, rng), r: big });
  const wide = (i: number) => (i === last && (stage.goal === "boss" || stage.goal === "waves") ? 6.2 : i === 0 ? 4 : between(3.9, 5.6, rng));
  const rooms = [...main.map((c, i) => room(c, wide(i))), ...side.map(s => room(s[0], between(3.4, 4.4, rng)))];
  const set = (x: number, y: number, t: Tile) => { if (x >= 1 && y >= 1 && x < width - 1 && y < height - 1) tiles[y * width + x] = t; };
  for (const q of rooms) {
    const wobble = Array.from({ length: 9 }, () => between(0.78, 1.08, rng)); wobble[8] = wobble[0]!;
    for (let y = Math.floor(q.y - 7); y <= q.y + 7; y++) for (let x = Math.floor(q.x - 7); x <= q.x + 7; x++) {
      const dx = x + 0.5 - q.x, dy = y + 0.5 - q.y, a = ((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 8, i = Math.min(7, Math.floor(a)), f = a - i;
      if (Math.hypot(dx, dy) < q.r * (wobble[i]! * (1 - f) + wobble[i + 1]! * f)) set(x, y, 1);
    }
  }
  const road = (a: Spot, b: Spot, half: number, isRoad: boolean) => {
    const bend = { x: (a.x + b.x) / 2 + between(-1.6, 1.6, rng), y: (a.y + b.y) / 2 + between(-1.6, 1.6, rng) }, steps = 60;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, px = (1 - t) ** 2 * a.x + 2 * t * (1 - t) * bend.x + t * t * b.x, py = (1 - t) ** 2 * a.y + 2 * t * (1 - t) * bend.y + t * t * b.y;
      for (let y = Math.floor(py - half); y <= py + half; y++) for (let x = Math.floor(px - half); x <= px + half; x++) if (Math.hypot(x + 0.5 - px, y + 0.5 - py) < half) { if (!tiles[y * width + x]) set(x, y, 1); }
      if (isRoad) for (let y = Math.floor(py - 1); y <= py + 1; y++) for (let x = Math.floor(px - 1); x <= px + 1; x++) if (Math.hypot(x + 0.5 - px, y + 0.5 - py) < 0.95) set(x, y, 2);
    }
  };
  for (let i = 0; i < last; i++) road(rooms[i]!, rooms[i + 1]!, 1.9, true);
  side.forEach(([, from], i) => road(rooms[from]!, rooms[main.length + i]!, 1.5, false));
  if (stage.layout === "ring" && main.length > 4) for (let i = 0; i < main.length; i++) for (let j = i + 3; j < main.length; j++) if (Math.hypot(rooms[i]!.x - rooms[j]!.x, rooms[i]!.y - rooms[j]!.y) < CELL * 1.25) road(rooms[i]!, rooms[j]!, 1.5, false);

  const map: GameMap = { width, height, tiles, start: { x: rooms[0]!.x, y: rooms[0]!.y }, arena: { x: rooms[last]!.x, y: rooms[last]!.y }, exit: { x: rooms[last]!.x, y: rooms[last]!.y }, rooms, props: [], foes: [], things: [], packs: 0 };
  // the gate stands at the back of the last room, so it never hides the fight
  for (let d = 0; walkable(tileAt(map, map.arena.x - d - 0.9, map.arena.y - d - 0.9)); d += 0.25) map.exit = { x: map.arena.x - d, y: map.arena.y - d };
  // ponds, and solid things, but only where everything stays reachable
  const everything = () => { const seen = flood(map, map.start); return [...rooms, map.exit].every(q => seen[Math.floor(q.y) * width + Math.floor(q.x)]! >= 0); };
  for (const q of rooms.slice(1)) if (q.r > 4.4 && q !== rooms[last] && rng() < 0.55) {
    const a = rng() * 7, px = q.x + Math.cos(a) * q.r * 0.55, py = q.y + Math.sin(a) * q.r * 0.55, big = between(1, 1.7, rng), changed: number[] = [];
    for (let y = Math.floor(py - 2); y <= py + 2; y++) for (let x = Math.floor(px - 2); x <= px + 2; x++) if (Math.hypot(x + 0.5 - px, y + 0.5 - py) < big && tiles[y * width + x] === 1) { tiles[y * width + x] = 3; changed.push(y * width + x); }
    if (!everything()) for (const i of changed) tiles[i] = 1;
  }
  const near = (s: Spot, d: number) => Math.hypot(s.x - map.start.x, s.y - map.start.y) < d || Math.hypot(s.x - map.exit.x, s.y - map.exit.y) < d || rooms.some(q => Math.hypot(s.x - q.x, s.y - q.y) < 1.3);
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const i = y * width + x;
    if (tiles[i] !== 1) continue;
    const s = { x: x + 0.5, y: y + 0.5 }, edge = NEXT.some(([dx, dy]) => tiles[(y + dy) * width + x + dx] === 0);
    // tall things stand at the back, where they hide nobody
    const front = tiles[(y + 1) * width + x] === 0 || tiles[i + 1] === 0;
    const chance = edge ? 0.3 : 0.022;
    if (rng() > chance || near(s, 3)) { if (rng() < 0.035) map.props.push({ ...s, type: "bush", size: between(0.7, 1.05, rng), look: 0, solid: false }); continue; }
    const type = weighted(["tree", "rock", "bush", "stump"] as const, t => ({ tree: front ? 0.4 : 6, rock: 4, bush: 3, stump: 1.2 })[t], rng), solid = type !== "bush";
    if (solid) { tiles[i] = 4; if (!everything()) { tiles[i] = 1; continue; } }
    map.props.push({ ...s, type, size: between(0.85, 1.2, rng), look: Math.floor(rng() * 3), solid });
  }
  fill(map, stage, main.length, rng);
  return map;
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
  const kinds = act.foes.map(id => FOES[id]!), first = kinds.slice(0, Math.min(kinds.length, 3 + stage.map));
  const pack = (q: Spot & { r: number }, count: number, captain = false) => {
    const id = map.packs++, lead = weighted(first, f => f.weight, rng), other = weighted(first, f => f.weight, rng), champion = !captain && stage.index > 0 && rng() < 0.22;
    for (let i = 0; i < count; i++) {
      const s = free(q, 0.8, 0.7), special = (captain || champion) && i === 0;
      map.foes.push({ ...s, foe: (i % 3 === 2 ? other : lead).id, pack: id, ...(special ? { trait: pick(traits, rng), captain } : {}) });
    }
  };
  const thing = (type: Thing["type"], q: Spot & { r: number }, spread = 0.75) => map.things.push({ ...free(q, spread, 1.3), type, used: false });
  taken.push({ ...map.start }, { ...map.exit }, { ...map.arena });
  const size = () => Math.round(between(4, 7, rng) + stage.act * 0.6 + (stage.index === 0 ? -1 : 0));
  if (stage.goal !== "waves") rooms.forEach((q, i) => {
    if (i === 0 || (i === last && stage.goal === "boss")) return;
    pack(q, size());
    if (q.r > 4.7 && rng() < 0.7) pack(q, size() - 2);
  });
  // side rooms are worth the walk
  const sides = rooms.slice(mains);
  sides.forEach((q, i) => thing(i % 2 ? "wordchest" : "chest", q, 0.5));
  if (!sides.length) thing("chest", rooms[Math.max(1, last - 1)]!);
  if (!map.things.some(t => t.type === "wordchest") && stage.goal !== "waves") thing("wordchest", rooms[Math.ceil(last / 2)]!);
  for (const q of rooms) for (let k = 0; k < 2; k++) if (rng() < 0.75) thing("jar", q, 0.9);
  if (rooms.length > 5) thing("well", rooms[Math.floor(mains / 2)]!, 0.6);
  const far = shuffle(rooms.slice(2).filter(q => q !== rooms[last]), rng), spread = (n: number) => Array.from({ length: n }, (_, i) => far[i % Math.max(1, far.length)] ?? rooms[last]!);
  if (stage.goal === "rescue") for (const q of spread(3)) thing("cage", q, 0.5);
  if (stage.goal === "hunt") for (const q of spread(3)) pack(q, 3 + Math.min(3, stage.act), true);
  if (stage.goal === "road") pack(rooms[last]!, 5 + stage.act, true);
  if (stage.goal === "boss") map.foes.push({ x: map.arena.x, y: map.arena.y, foe: BOSSES[act.boss]!.id, pack: map.packs++, boss: true });
  // road signs on the way, each with a word
  const way = Math.max(1, last - 1); for (const i of [Math.min(1, last), Math.max(1, Math.round(way / 2)), way]) thing("sign", rooms[i]!, 0.35);
  map.things.push({ ...map.exit, type: "exit", used: false });
}

/** The camp between the maps. */
export function buildCamp(): GameMap {
  const width = 26, height = 26, tiles = new Uint8Array(width * height), mid = 13;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const d = Math.hypot(x + 0.5 - mid, y + 0.5 - mid); if (d < 8.6 + Math.sin(x * 1.3 + y) * 0.5) tiles[y * width + x] = d < 1.8 || Math.abs(x - y) < 1.1 || Math.abs(x + y - 25) < 1.1 ? 2 : 1; }
  const map: GameMap = { width, height, tiles, start: { x: 14.2, y: 14.2 }, arena: { x: 13, y: 13 }, exit: { x: 8, y: 8 }, rooms: [{ x: mid, y: mid, r: 8 }], props: [], foes: [], things: [], packs: 0 };
  const solid = (x: number, y: number, r: number) => { for (let ty = 0; ty < height; ty++) for (let tx = 0; tx < width; tx++) if (Math.hypot(tx + 0.5 - x, ty + 0.5 - y) < r) tiles[ty * width + tx] = 4; };
  map.props.push({ x: 7, y: 7, type: "gate", size: 1, look: 0, solid: true }, { x: 17.5, y: 7.6, type: "house", size: 1, look: 0, solid: true }, { x: 7.6, y: 17.5, type: "tent", size: 1, look: 0, solid: true });
  solid(7, 7, 1.7); solid(17.5, 7.6, 1.9); solid(7.6, 17.5, 1.9);
  map.things.push({ x: 8.9, y: 8.9, type: "travel", used: false }, { x: 16.4, y: 9.9, type: "smith", used: false }, { x: 9.9, y: 16.4, type: "camp", used: false }, { x: 18.2, y: 13.4, type: "trader", used: false }, { x: 13.4, y: 18.4, type: "cook", used: false }, { x: 8.3, y: 12.7, type: "units", used: false });
  for (const [x, y, type] of [[19.6, 10.5, "tree"], [10.4, 19.8, "tree"], [18.6, 17.8, "tree"], [5.2, 13.4, "rock"], [13.2, 5.2, "tree"], [16.5, 19, "bush"], [19.5, 15.5, "bush"], [11.3, 11, "lamp"], [15.9, 15.3, "lamp"]] as const) { map.props.push({ x, y, type, size: 1, look: 1, solid: type !== "bush" }); if (type !== "bush") solid(x, y, 0.6); }
  return map;
}

/** Steps from a place to every tile; -1 where nobody can come. */
export function flood(map: Pick<GameMap, "width" | "height" | "tiles">, from: Spot, reach = Infinity, out?: Int16Array): Int16Array {
  const { width, height, tiles } = map, dist = out ?? new Int16Array(width * height), queue = [Math.floor(from.y) * width + Math.floor(from.x)];
  dist.fill(-1); dist[queue[0]!] = 0;
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q]!, d = dist[i]!;
    if (d >= reach) continue;
    for (const n of [i + 1, i - 1, i + width, i - width]) if (n >= 0 && n < tiles.length && dist[n]! < 0 && (tiles[n] === 1 || tiles[n] === 2)) { dist[n] = d + 1; queue.push(n); }
  }
  return dist;
}
