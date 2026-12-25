import type { Stage } from "../content/acts";
import { MARKET } from "../content/market";
import { wareById, WARES, WAYFARERS, WAYS, type Side } from "../content/wayfarers";
import { CLUES, HUES, MARKS, PARTS, type Clue, type Pick } from "../content/riddles";
import { flood, tileAt, unlock, walkable, type GameMap, type Room, type Spot, type Thing, type Tile } from "./map";
import { seeded, shuffle, type Rng } from "./rng";

/** The people on a map who speak Arabic with the player. They come last and have chance of their own, so the rest of a map stays as it is. */
export function placeKeepers(map: GameMap, stage: Stage, seed: number) {
  // the first map teaches the game, and where waves come nobody should be held up
  if (!stage.index || stage.goal === "waves") return;
  // the endless dungeon asks its words on the stairs; only the treasure keeper is there too
  if (stage.floor) { if (stage.floor > 2) placeTreasure(map, seeded(seed * 53 + 11)); return; }
  placeGate(map); if (stage.index > 1) placeTreasure(map, seeded(seed * 53 + 11));
  const luck = seeded(seed * 71 + 29); if (!stage.daily && stage.index >= MARKET.from && luck() < MARKET.chance) placeMerchant(map, luck);
  if (stage.daily) return;
  placeGuide(map);
  const lost = seeded(seed * 43 + 23); if (stage.index >= WAYFARERS.lost.from && lost() < WAYFARERS.lost.chance) placeLost(map, lost);
}
const at = (m: GameMap, s: Spot) => Math.floor(s.y) * m.width + Math.floor(s.x);

/** A gate across the main way in its first part, or further on where a way leads round, and the gatekeeper on the side of the start. It has to close the way for certain; otherwise the map has none. */
function placeGate(map: GameMap): boolean {
  const { tiles, width, rooms, mains } = map, to = Math.max(1, Math.floor((mains - 1) * 0.4)), order = Array.from({ length: Math.max(to, mains - 3) }, (_, i) => i + 1).sort((a, b) => Math.abs(a - to * 0.75) - Math.abs(b - to * 0.75));
  const before = flood(map, map.start);
  for (const n of order) for (const t of [0.5, 0.46, 0.54, 0.42, 0.58, 0.38, 0.62, 0.34, 0.66]) {
    const a = rooms[n]!, b = rooms[n + 1]; if (!b || b.role === "goal" || rooms.some(o => o.role === "dead" && o.from === n) || before[at(map, b)]! < 0) continue;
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
const apart = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
/** The tiles with every door open: whoever looks for the way later has the keys. */
const opened = (map: GameMap): GameMap => { const doors = new Set(map.things.flatMap(t => t.shuts ?? [])); return { ...map, tiles: map.tiles.map((t, i) => (doors.has(i) ? 2 : t)) }; };
/** Which side of a place another one is on, as one sees it on the screen; null when it lies almost straight above or below. */
export const sideOf = (from: Spot, to: Spot): Side | null => { const across = to.x - from.x - (to.y - from.y); return Math.abs(across) < 4 ? null : across > 0 ? "right" : "left"; };
/** Closes the way from room a to room b when that is the only way there, and gives the closed tiles. */
function closeWay(map: GameMap, a: Room, b: Room): { mid: Spot; shuts: number[]; alongX: boolean; undo: () => void } | null {
  const { tiles, width } = map, alongX = Math.abs(a.x - b.x) > Math.abs(a.y - b.y), step = alongX ? width : 1, taken = new Set(map.things.flatMap(t => t.shuts ?? []));
  for (const t of [0.45, 0.5, 0.41, 0.54]) {
    const line = [0, 1, -1, 2, -2].map(k => at(map, { x: a.x + (b.x - a.x) * t + (alongX ? 0 : k), y: a.y + (b.y - a.y) * t + (alongX ? k : 0) })).find(i => walkable(tiles[i] as Tile)); if (line === undefined) continue;
    const shuts: number[] = []; let i = line; while (walkable(tiles[i - step] as Tile)) i -= step; for (; walkable(tiles[i] as Tile); i += step) shuts.push(i); if (shuts.length > 5 || shuts.some(i => taken.has(i))) continue;
    const was = shuts.map(i => tiles[i]!), undo = () => shuts.forEach((i, n) => (tiles[i] = was[n]!)), first = shuts[0]!, end = shuts.at(-1)!; for (const i of shuts) tiles[i] = 4;
    if (flood(opened(map), a)[at(map, b)]! >= 0) { undo(); continue; }
    return { mid: { x: ((first % width) + (end % width) + 1) / 2, y: (Math.floor(first / width) + Math.floor(end / width) + 1) / 2 }, shuts, alongX, undo };
  }
  return null;
}
/** The road guide at a fork of the main way: a door on the right and one on the left. Behind one of them the way goes on, behind the other lies a dead end with raiders and nothing to find. */
function placeGuide(map: GameMap): boolean {
  const { tiles, width, rooms } = map, end = rooms.find(q => q.role === "dead"); if (!end) return false; const q = rooms[end.from]!, on = rooms[end.from + 1]!, inside = (q: Room, s: Spot) => apart(q, s) < q.r + 1.5;
  const good = closeWay(map, q, on), bad = good && closeWay(map, q, end); if (!good || !bad) { good?.undo(); return false; }
  const seen = flood(map, q), all = flood(opened(map), map.start), inner = (x: number, y: number) => seen[y * width + x]! >= 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => walkable(tileAt(map, x + i!, y + j!))), spots: Spot[] = [];
  for (let y = Math.floor(q.y - 4); y <= q.y + 4; y++) for (let x = Math.floor(q.x - 4); x <= q.x + 4; x++) if (inner(x, y) && all[y * width + x]! >= 0 && !map.props.some(p => p.solid && p.x + p.y > x + y + 1 && apart(p, { x, y }) < 2.6) && map.things.every(t => apart(t, { x: x + 0.5, y: y + 0.5 }) > 1.8)) spots.push({ x: x + 0.5, y: y + 0.5 });
  const spot = spots.sort((a, b) => apart(a, q) - apart(b, q))[0]; if (!spot || sideOf(spot, good.mid) !== sideOf(q, on) || sideOf(spot, bad.mid) !== sideOf(q, end)) { good.undo(); bad.undo(); return false; }
  const far = (s: Spot) => apart(s, good.mid) > 2.8 && apart(s, bad.mid) > 2.8, shut = new Set([...good.shuts, ...bad.shuts]); clear(map, s => far(s) && apart(s, spot) > 1);
  // the road must not tell which way is right, and neither must a road sign in front of the door
  const long = apart(q, on), ux = (on.x - q.x) / long, uy = (on.y - q.y) / long, along = (s: Spot) => (s.x - q.x) * ux + (s.y - q.y) * uy, beside = (s: Spot) => Math.abs((s.x - q.x) * uy - (s.y - q.y) * ux), stretch = (s: Spot) => along(s) > 0.5 && along(s) < long * 0.72 && beside(s) < 5;
  for (let i = 0; i < tiles.length; i++) if (tiles[i] === 2 && stretch({ x: (i % width) + 0.5, y: Math.floor(i / width) + 0.5 })) tiles[i] = 1;
  for (const t of map.things) if (t.type === "sign" && stretch(t) && along(t) < long * 0.6) { const s = { x: Math.floor(on.x - ux * 2) + 0.5, y: Math.floor(on.y - uy * 2) + 0.5 }; if (walkable(tileAt(map, s.x, s.y)) && map.things.every(o => apart(o, s) > 1.2)) { t.x = s.x; t.y = s.y; } }
  map.things = map.things.filter(t => ((t.type !== "keg" && t.type !== "jar") || far(t)) && !(t.type === "sign" && shut.has(at(map, t)))); map.foes = map.foes.filter(f => !shut.has(at(map, f)) && apart(f, spot) > 3); map.ambush = map.ambush?.filter(a => apart(a, end) > end.r);
  if (!map.foes.some(f => inside(end, f))) (map.ambush ??= []).push({ x: end.x, y: end.y, r: end.r * 0.7, n: 4, used: false });
  const door = (d: typeof good, room: Room, right: boolean): Thing => ({ ...d.mid, type: "fork", used: false, shuts: d.shuts, alongX: d.alongX, side: sideOf(q, room)!, right });
  map.things.push(...[door(good, on, true), door(bad, end, false)].sort((a, b) => (a.side! < b.side! ? -1 : 1)), { ...spot, type: "guide", used: false, side: sideOf(q, on)! }); return true;
}
/** The lost traveler waits in a room on the way or beside it. Three things lie side by side in a dead end, and he misses one of them. */
function placeLost(map: GameMap, rng: Rng): boolean {
  const { rooms, width } = map, seen = flood(opened(map), map.start), people = map.things.filter(t => ["guide", "keeper", "merchant", "teller", "exit", "cage"].includes(t.type)), leaf = (q: Room) => !rooms.some(o => rooms[o.from] === q);
  const spotsOf = (q: Room) => { const list: Spot[] = []; for (let y = Math.floor(q.y - q.r); y <= q.y + q.r; y++) for (let x = Math.floor(q.x - q.r); x <= q.x + q.r; x++) { const s = { x: x + 0.5, y: y + 0.5 }; if (seen[y * width + x]! >= 0 && apart(s, q) < q.r && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => walkable(tileAt(map, s.x + i!, s.y + j!))) && map.things.every(t => apart(t, s) > 1.7) && map.props.every(p => p.type !== "spikes" && p.type !== "vent" || apart(p, s) > 1.6)) list.push(s); } return list; };
  const ends = shuffle(rooms.filter(q => leaf(q) && (q.role === "store" || q.role === "trap" || q.role === "treasure")), rng), homes = shuffle(rooms.filter(q => (q.role === "way" || q.role === "hall" || q.role === "rest") && people.every(p => apart(p, q) > q.r + 1) && !map.foes.some(f => (f.captain || f.boss) && apart(f, q) < q.r + 4)), rng);
  for (const end of ends) {
    const floor = shuffle(spotsOf(end), rng), wares: Spot[] = []; for (const s of floor) if (wares.length < 3 && wares.every(w => apart(w, s) > 1.9)) wares.push(s); if (wares.length < 3) continue;
    for (const home of homes.sort((a, b) => apart(a, end) - apart(b, end))) {
      // nothing large stands in front of him on the screen
      const me = spotsOf(home).filter(s => apart(s, home) > 1.2 && !map.props.some(p => p.solid && p.x + p.y > s.x + s.y && apart(p, s) < 3.4)).sort((a, b) => apart(a, home) - apart(b, home))[0]; if (!me) continue;
      const want = WARES[Math.floor(rng() * WARES.length)]!; clear(map, s => apart(s, me) > 1 && wares.every(w => apart(w, s) > 1)); map.foes = map.foes.filter(f => apart(f, me) > 4.5); map.ambush = map.ambush?.filter(a => apart(a, me) > 6);
      map.things.push(...WARES.map((w, i): Thing => ({ ...wares[i]!, type: "ware", used: false, ware: w.id })), { ...me, type: "lost", used: false, ware: want.id }); return true;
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
/** How hard something is said: harder on later maps, and for whoever knows more Arabic. x: a place on the map, so that maps differ. */
const hardness = (most: number, index: number, arabic: number, x: number) => Math.max(0, Math.min(most, Math.max(0, Math.floor(index / 6) + arabic)) - (Math.floor(x) % 2));
/** What the road guide says to this player. */
export function wayOf(map: GameMap, index: number, arabic: number): Clue | null { const t = map.things.find(t => t.type === "guide"); return t ? WAYS[hardness(WAYS.length - 1, index, arabic, t.x)]!(t.side!) : null; }
/** What the lost traveler says to this player. */
export function wantOf(map: GameMap, index: number, arabic: number): Clue | null { const t = map.things.find(t => t.type === "lost"), w = t && wareById(t.ware!); return w ? w.wants[hardness(w.wants.length - 1, index, arabic, t.x)]! : null; }
/** What the treasure keeper says to this player. part: with friends, which of them this player is, and how many hear him: each one gets another part. */
export function clueOf(map: GameMap, index: number, arabic: number, part?: readonly [number, number]): Clue | null {
  const all = picksOf(map), right = all.find(t => t.pick.right); if (!right) return null;
  const n = hardness(CLUES.length - 1, index, arabic, right.x);
  // easy or hard is the same for all friends here, because only parts of one kind belong together
  if (part && part[1] > 1) { const others = all.filter(t => t !== right).map(t => t.pick), list = PARTS[index >= 12 ? 1 : 0]!; return list[part[0] % list.length]!(right.pick, others.find(o => o.big !== right.pick.big)!, others.find(o => o.big === right.pick.big)!); }
  return CLUES[n]!(right.pick, all.filter(t => t !== right).map(t => t.pick));
}
/** Opens one of the two doors at the fork. When the right one was found the road guide is done. */
export function openFork(map: GameMap, door: Thing) { door.used = true; unlock(map, door); if (door.right) for (const t of map.things) if (t.type === "guide") t.used = true; }
/** The lost traveler has what he missed: the other things are of no use any more. */
export function gotIt(map: GameMap) { for (const t of map.things) if (t.type === "lost" || t.type === "ware") t.used = true; }
