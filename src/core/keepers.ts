import type { Stage } from "../content/acts";
import { MARKET } from "../content/market";
import { CLUES, HUES, MARKS, type Clue, type Pick } from "../content/riddles";
import { flood, tileAt, unlock, walkable, type GameMap, type Room, type Spot, type Thing, type Tile } from "./map";
import { seeded, shuffle, type Rng } from "./rng";

/** The people on a map who speak Arabic with the player. They come last and have chance of their own, so the rest of a map stays as it is. */
export function placeKeepers(map: GameMap, stage: Stage, seed: number) {
  // the first map teaches the game, and where waves come nobody should be held up
  if (!stage.index || stage.goal === "waves") return;
  // the endless dungeon asks its words on the stairs; only the treasure keeper is there too
  if (stage.floor) { if (stage.floor > 2) placeTreasure(map, seeded(seed * 53 + 11)); return; }
  placeGate(map); if (stage.index > 1) placeTreasure(map, seeded(seed * 53 + 11));
  const luck = seeded(seed * 71 + 29); if (stage.index >= MARKET.from && luck() < MARKET.chance) placeMerchant(map, luck);
}
const at = (m: GameMap, s: Spot) => Math.floor(s.y) * m.width + Math.floor(s.x);

/** A gate across the main way in its first part, or further on where a way leads round, and the gatekeeper on the side of the start. It has to close the way for certain; otherwise the map has none. */
function placeGate(map: GameMap): boolean {
  const { tiles, width, rooms, mains } = map, to = Math.max(1, Math.floor((mains - 1) * 0.4)), order = Array.from({ length: Math.max(to, mains - 3) }, (_, i) => i + 1).sort((a, b) => Math.abs(a - to * 0.75) - Math.abs(b - to * 0.75));
  const before = flood(map, map.start);
  for (const n of order) for (const t of [0.5, 0.46, 0.54, 0.42, 0.58, 0.38, 0.62, 0.34, 0.66]) {
    const a = rooms[n]!, b = rooms[n + 1]; if (!b || b.role === "goal" || before[at(map, b)]! < 0) continue;
    const alongX = Math.abs(a.x - b.x) > Math.abs(a.y - b.y), step = alongX ? width : 1, shuts: number[] = [];
    // the way can bend: look for it a little beside the straight line
    const line = [0, 1, -1, 2, -2].map(k => at(map, { x: a.x + (b.x - a.x) * t + (alongX ? 0 : k), y: a.y + (b.y - a.y) * t + (alongX ? k : 0) })).find(i => walkable(tiles[i] as Tile)); if (line === undefined) continue;
    let i = line; while (walkable(tiles[i - step] as Tile)) i -= step; for (; walkable(tiles[i] as Tile); i += step) shuts.push(i); if (shuts.length > 5) continue;
    const was = shuts.map(i => tiles[i]!), undo = () => shuts.forEach((i, n) => (tiles[i] = was[n]!)), first = shuts[0]!, end = shuts.at(-1)!, mid = { x: ((first % width) + (end % width) + 1) / 2, y: (Math.floor(first / width) + Math.floor(end / width) + 1) / 2 };
    for (const i of shuts) tiles[i] = 4; const seen = flood(map, map.start), here = (s: Spot) => seen[at(map, s)]! >= 0;
    // he stands beside the way in front of the gate, where it leaves room to walk past
    const back = alongX ? Math.sign(a.x - b.x) : Math.sign(a.y - b.y), spots = [1.5, 2, 2.5].flatMap(d => [-1.1, 1.1, -0.7, 0.7, 0].map(k => (alongX ? { x: mid.x + back * d, y: mid.y + k } : { x: mid.x + k, y: mid.y + back * d })));
    const spot = spots.find(s => here(s) && map.things.every(t => t.type === "sign" || Math.hypot(t.x - s.x, t.y - s.y) > 1.5));
    if (here(b) || !here(a) || !spot) { undo(); continue; }
    const far = (s: Spot) => Math.hypot(s.x - mid.x, s.y - mid.y) > 2.8; clear(map, far); map.foes = map.foes.filter(f => tiles[at(map, f)] !== 4); map.things = map.things.filter(t => (t.type !== "keg" && t.type !== "jar" && t.type !== "sign") || (far(t) && tiles[at(map, t)] !== 4) || (t.type === "sign" && tiles[at(map, t)] !== 4));
    map.things.push({ ...mid, type: "gatekeep", used: false, shuts, alongX }, { ...spot, type: "keeper", used: false }); return true;
  }
  return false;
}
/** Takes away what would lie in the way there. */
const clear = (map: GameMap, keep: (s: Spot) => boolean) => { map.props = map.props.filter(p => p.solid || (p.type !== "spikes" && p.type !== "vent" && p.type !== "bush" && p.type !== "flowers") || keep(p)); };

/** The treasure keeper takes over a dead end: nothing else stays in it but him, three chests, and something to know each of them by. */
function placeTreasure(map: GameMap, rng: Rng): boolean {
  const { tiles, width } = map, inside = (q: Room, s: Spot, more = 1.5) => Math.hypot(s.x - q.x, s.y - q.y) < q.r + more;
  const free = map.rooms.filter(q => (q.role === "treasure" || q.role === "store" || q.role === "trap") && !map.rooms.some(o => map.rooms[o.from] === q) && !map.things.some(t => ["cage", "key", "door", "gatekeep", "keeper", "exit", "well"].includes(t.type) && inside(q, t)) && !map.foes.some(f => (f.captain || f.boss) && inside(q, f)));
  const words = map.things.filter(t => t.type === "wordchest"), only = (q: Room) => words.length > 0 && words.every(t => inside(q, t)), rank = { treasure: 0, store: 1, trap: 2 } as Partial<Record<Room["role"], number>>;
  for (const q of shuffle(free, rng).sort((a, b) => Number(only(a)) - Number(only(b)) || rank[a.role]! - rank[b.role]!)) {
    const was = tiles.slice(), props = map.props; map.props = props.filter(p => !inside(q, p));
    for (let y = Math.floor(q.y - q.r - 2); y <= q.y + q.r + 2; y++) for (let x = Math.floor(q.x - q.r - 2); x <= q.x + q.r + 2; x++) { const i = y * width + x; if (inside(q, { x: x + 0.5, y: y + 0.5 }) && (tiles[i] === 4 || tiles[i] === 3 || tiles[i] === 7) && !map.things.some(t => t.shuts?.includes(i))) tiles[i] = 1; }
    const set = arrange(map, q, rng); if (!set) { tiles.set(was); map.props = props; continue; }
    map.things = map.things.filter(t => !inside(q, t) || t.type === "sign" && set.every(s => Math.hypot(s.x - t.x, s.y - t.y) > 1.6)); map.foes = map.foes.filter(f => !inside(q, f)); map.ambush = map.ambush?.filter(a => !inside(q, a)); q.role = "riddle";
    map.things.push(...set); return true;
  }
  return false;
}
/** The merchant stands at his stall at the edge of a room on the way or beside it, and no raider waits near him. */
function placeMerchant(map: GameMap, rng: Rng): boolean {
  // doors count as open here: he may stand behind them
  const { tiles } = map, doors = new Set(map.things.flatMap(t => t.shuts ?? [])), walk = () => flood({ width: map.width, height: map.height, tiles: tiles.map((t, i) => (doors.has(i) ? 2 : t)) }, map.start), seen = walk(), free = (x: number, y: number) => walkable(tileAt(map, x, y)), apart = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
  const rooms = map.rooms.filter(q => q.role === "way" || q.role === "rest" || q.role === "store" || q.role === "trap");
  for (const q of shuffle(rooms, rng)) {
    if (map.foes.some(f => (f.captain || f.boss) && apart(f, q) < q.r + 4)) continue; const spots: { me: Spot; stall: Spot }[] = [];
    for (let y = Math.floor(q.y - q.r); y <= q.y + q.r; y++) for (let x = Math.floor(q.x - q.r); x <= q.x + q.r; x++) for (const [i, j] of [[-1, 0], [0, -1]] as const) {
      const me = { x: x + 0.5, y: y + 0.5 }, stall = { x: me.x + i * 1.5, y: me.y + j * 1.5 }, block = [1, 2].map(n => ({ x: me.x + i * n, y: me.y + j * n }));
      if (apart(me, q) > 2 && seen[at(map, me)]! >= 0 && block.every(b => free(b.x, b.y)) && !free(me.x + i * 3, me.y + j * 3) && map.things.every(t => apart(t, me) > 2.6 && apart(t, stall) > 2)) spots.push({ me, stall });
    }
    for (const { me, stall } of shuffle(spots, rng).slice(0, 12)) {
      const block = [...new Set([at(map, stall), at(map, { x: (stall.x + me.x) / 2, y: (stall.y + me.y) / 2 }), at(map, { x: stall.x * 1.34 - me.x * 0.34, y: stall.y * 1.34 - me.y * 0.34 })])].filter(i => i !== at(map, me)), was = block.map(i => tiles[i]!), open = seen.reduce((n, d) => n + Number(d >= 0), 0);
      for (const i of block) tiles[i] = 4; const now = walk(); if (now.reduce((n, d) => n + Number(d >= 0), 0) !== open - block.length || now[at(map, me)]! < 0) { block.forEach((i, n) => (tiles[i] = was[n]!)); continue; }
      clear(map, s => apart(s, me) > 3 && !block.includes(at(map, s))); map.foes = map.foes.filter(f => apart(f, me) > 6); map.ambush = map.ambush?.filter(a => apart(a, me) > 8);
      map.props.push({ ...stall, type: "stall", size: 0.95, look: 1, solid: true }); map.things.push({ ...me, type: "merchant", used: false }); return true;
    }
  }
  return false;
}
/** Finds places for three chests, their neighbours and the keeper, or gives null when the room is too narrow. */
function arrange(map: GameMap, q: Room, rng: Rng): Thing[] | null {
  const { tiles, width } = map, floor: Spot[] = [], way = map.rooms[q.from]!, ok = (x: number, y: number) => walkable(tileAt(map, x, y)), seen = flood(map, q);
  for (let y = Math.floor(q.y - q.r); y <= q.y + q.r; y++) for (let x = Math.floor(q.x - q.r); x <= q.x + q.r; x++) { const s = { x: x + 0.5, y: y + 0.5 }; if (Math.hypot(s.x - q.x, s.y - q.y) < q.r + 0.5 && seen[y * width + x]! >= 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => ok(s.x + i!, s.y + j!))) floor.push(s); }
  if (floor.length < 12) return null; const apart = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
  // he waits where one comes in
  const to = Math.hypot(way.x - q.x, way.y - q.y) || 1, door = { x: q.x + ((way.x - q.x) / to) * 1.6, y: q.y + ((way.y - q.y) / to) * 1.6 }, keeper = [...floor].sort((a, b) => apart(a, door) - apart(b, door))[0]!;
  for (let n = 0; n < 160; n++) {
    const least = n < 80 ? 3.6 : 3, chests: Spot[] = []; for (const s of shuffle(floor, rng)) if (chests.length < 3 && apart(s, keeper) > 2.4 && chests.every(c => apart(c, s) >= least)) chests.push(s); if (chests.length < 3) continue;
    // what stands beside a chest stands behind it on the screen, where it hides nothing, and is far from the others
    const marks: Spot[] = []; for (const c of chests) { const m = [[-1, 0], [0, -1], [-1, 1], [1, -1]].map(([i, j]) => ({ x: c.x + i! , y: c.y + j! })).find(m => tiles[Math.floor(m.y) * width + Math.floor(m.x)] && ok(m.x, m.y) && apart(m, keeper) > 1.6 && apart(m, q) > 1 && chests.every(o => o === c || apart(o, m) > 2.2) && marks.every(o => apart(o, m) > 1.5)); if (m) marks.push(m); } if (marks.length < 3) continue;
    const was = marks.map(m => tiles[at(map, m)]!); marks.forEach(m => (tiles[at(map, m)] = 4)); const now = flood(map, keeper), reach = (s: Spot) => now[at(map, s)]! >= 0;
    if (!chests.every(reach) || !reach(way) || !floor.every(s => reach(s) || marks.some(m => apart(m, s) < 0.1))) { marks.forEach((m, i) => (tiles[at(map, m)] = was[i]!)); continue; }
    const hues = shuffle(HUES, rng), kinds = shuffle(MARKS, rng), big = rng() < 0.5, odd = 1 + Math.floor(rng() * 2);
    // the right one has a twin of its own size, so its size alone never tells
    const list = shuffle([0, 1, 2], rng).map((c, i): Thing => ({ ...chests[c]!, type: "pick", used: false, pick: { hue: hues[c]!.id, mark: kinds[c]!.id, big: i === odd ? !big : big, right: i === 0 } }));
    marks.forEach((m, c) => map.props.push({ ...m, type: kinds[c]!.id, size: kinds[c]!.id === "tree" ? 0.85 : 1, look: 0, solid: true })); return [...list, { ...keeper, type: "teller", used: false }];
  }
  return null;
}

/** Opens the gate, and the gatekeeper is done too. */
export function openGate(map: GameMap) { for (const t of map.things) if (t.type === "gatekeep") { t.used = true; unlock(map, t); } else if (t.type === "keeper") t.used = true; }
export const picksOf = (map: GameMap) => map.things.filter(t => t.type === "pick") as (Thing & { pick: Pick })[];
/** What the treasure keeper says to this player: harder on later maps, and for whoever knows more Arabic. */
export function clueOf(map: GameMap, index: number, arabic: number): Clue | null {
  const all = picksOf(map), right = all.find(t => t.pick.right); if (!right) return null;
  const hard = Math.min(CLUES.length - 1, Math.max(0, Math.floor(index / 6) + arabic)), n = Math.max(0, hard - (Math.floor(right.x) % 2));
  return CLUES[n]!(right.pick, all.filter(t => t !== right).map(t => t.pick));
}
