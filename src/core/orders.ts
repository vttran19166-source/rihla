import { inArea, type FoeState, type Game, type Input } from "./game";
import { flood, tileAt, walkable, type Spot, type Thing } from "./map";

/** What the player clicked on: a place to walk to, a raider to attack, or a thing to use. */
export interface Order { x: number; y: number; foe: number; thing: Thing | null; way: Int16Array | null; wayX: number; wayY: number; wait: number }
/** A body fits along the straight line between two places. */
export function clear(g: Game, a: Spot, b: Spot): boolean {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = (-(b.y - a.y) / d) * 0.3, ny = ((b.x - a.x) / d) * 0.3;
  return g.sees(a, b) && g.sees({ x: a.x + nx, y: a.y + ny }, { x: b.x + nx, y: b.y + ny }) && g.sees({ x: a.x - nx, y: a.y - ny }, { x: b.x - nx, y: b.y - ny });
}
/** The next place to walk to on the way down a field of steps, cutting corners where a straight line is free. */
export function stepDown(g: Game, from: Spot, way: Int16Array, to: Spot): Spot | null {
  const m = g.map; let cx = Math.floor(from.x), cy = Math.floor(from.y), here = way[cy * m.width + cx]!, best: Spot | null = null;
  if (here < 0) return null;
  for (let n = 0; n < 9; n++) {
    let nx = cx, ny = cy; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const d = way[(cy + j) * m.width + cx + i]!; if (d >= 0 && d < here) { here = d; nx = cx + i; ny = cy + j; } }
    if (nx === cx && ny === cy) return best ?? to;
    cx = nx; cy = ny; const at = { x: cx + 0.5, y: cy + 0.5 };
    if (best && !clear(g, from, at)) return best;
    best = at;
  }
  return best;
}
/** The nearest place the hero can stand, for a click on water, a rock or outside the land. */
function reachable(g: Game, x: number, y: number): Spot | null {
  const m = g.map, steps = flood(m, g.hero), ok = (a: number, b: number) => walkable(tileAt(m, a, b)) && steps[Math.floor(b) * m.width + Math.floor(a)]! >= 0;
  if (ok(x, y)) return { x, y };
  let best: Spot | null = null, far = 7;
  for (let j = Math.floor(y) - 6; j <= y + 6; j++) for (let i = Math.floor(x) - 6; i <= x + 6; i++) { const d = Math.hypot(i + 0.5 - x, j + 0.5 - y); if (d < far && ok(i + 0.5, j + 0.5)) { far = d; best = { x: i + 0.5, y: j + 0.5 }; } }
  return best;
}
/** Finds what is under a click: a raider first, then a thing, then the ground. */
export function orderAt(g: Game, x: number, y: number, only = false): Order | null {
  let foe: FoeState | null = null, near = 0.75;
  // the click is on the ground, the body stands above it: a bit of room towards the back
  for (const f of g.foes) for (const up of [0, 0.35, 0.7]) { const d = Math.hypot(f.x - up * f.size - x, f.y - up * f.size - y) - f.r; if (!f.gone && d < near) { near = d; foe = f; } }
  const make = (s: Spot, foe = 0, thing: Thing | null = null): Order => ({ x: s.x, y: s.y, foe, thing, way: null, wayX: NaN, wayY: NaN, wait: 0 });
  if (foe) return make(foe, foe.id);
  if (only) return null;
  const thing = g.map.things.find(t => !t.used && t.type !== "jar" && t.type !== "pile" && t.type !== "sign" && t.type !== "key" && Math.min(Math.hypot(t.x - x, t.y - y), Math.hypot(t.x - 0.6 - x, t.y - 0.6 - y)) < 0.95);
  if (thing) return make(thing, 0, thing);
  const s = reachable(g, x, y); return s && make(s);
}
/** Where a hero rolls who dodges without a direction: out of the red and away from raiders, not into them. Without danger straight ahead. */
export function wayOut(g: Game): number {
  const h = g.hero, FAR = 4, foes = g.foes.filter(f => !f.gone && !f.hidden && f.state !== "sleep" && Math.hypot(f.x - h.x, f.y - h.y) - f.r < FAR + 2.5), red = g.areas.filter(a => a.by === "foe" && !a.done && (a.t >= a.wait || a.wait - a.t < 1.2));
  if (!foes.some(f => Math.hypot(f.x - h.x, f.y - h.y) - f.r < 3.5) && !red.some(a => inArea(a, h.x, h.y, 0.4))) return h.angle;
  let best = h.angle, low = Infinity;
  for (let i = 0; i < 16; i++) {
    const a = h.angle + (i * Math.PI) / 8, at = (n: number) => ({ x: h.x + Math.cos(a) * n, y: h.y + Math.sin(a) * n }); let run = FAR; while (run > 0 && !clear(g, h, at(run))) run -= 0.5;
    const to = at(run); let cost = (FAR - run) * 1.5; for (const q of red) if (inArea(q, to.x, to.y, 0.35)) cost += q.t >= q.wait ? 2 : 6;
    for (const f of foes) cost += Math.max(0, 5 - Math.hypot(f.x - to.x, f.y - to.y) + f.r) * 0.6; if (cost < low - 0.01) { low = cost; best = a; }
  }
  return best;
}
/** Fills in walking and attacking for the order that is going on. */
export function follow(g: Game, dt: number, input: Input): Input {
  const o = g.order, h = g.hero; if (!o) return input;
  if (Math.hypot(input.x, input.y) > 0.2 || h.dead) { g.order = null; return input; }
  if (input.dodge && !input.aim) return input;
  if (o.foe) {
    let f = g.foes.find(x => x.id === o.foe && !x.gone);
    if (!f) { f = g.foes.filter(x => !x.gone && x.state !== "sleep").map(x => ({ x, d: Math.hypot(x.x - h.x, x.y - h.y) })).filter(e => e.d < 4.5 && g.sees(h, e.x)).sort((a, b) => a.d - b.d)[0]?.x; if (!f) { g.order = null; return input; } o.foe = f.id; }
    o.x = f.x; o.y = f.y; const far = Math.hypot(f.x - h.x, f.y - h.y), reach = g.basic.range! * 0.92 + f.r;
    if (far < reach && g.sees(h, f)) return { ...input, attack: true, aim: (input.skill >= 0 || input.tool >= 0 || input.dodge) && input.aim ? input.aim : { x: f.x, y: f.y } };
  } else if (Math.hypot(o.x - h.x, o.y - h.y) < (o.thing ? 1.3 : 0.16)) { const t = o.thing; g.order = null; if (t && g.nearby() === t) g.use(); return input; }
  let to: Spot | null = o;
  if (!clear(g, h, o)) {
    if (!o.way || (o.wait -= dt) <= 0 && Math.hypot(o.x - o.wayX, o.y - o.wayY) > 0.6) { o.way = flood(g.map, o, Infinity, o.way ?? undefined); o.wayX = o.x; o.wayY = o.y; o.wait = 0.3; }
    to = stepDown(g, h, o.way, o);
  }
  if (!to) { g.order = null; return input; }
  const dx = to.x - h.x, dy = to.y - h.y, n = Math.hypot(dx, dy) || 1; return { ...input, x: dx / n, y: dy / n };
}
