import type { Around, Theme } from "../content/acts";
import { tileAt, walkable, type GameMap, type Tile } from "../core/map";
import { seeded } from "../core/rng";
import { sx, sy, toWorld } from "./iso";

type Point = [number, number];
/** The border around all tiles that pass the test, as closed lines. */
function outlines(map: Pick<GameMap, "width" | "height" | "tiles">, inside: (t: number) => boolean): Point[][] {
  const next = new Map<string, Point[]>(), add = (a: Point, b: Point) => { const k = a.join(); next.set(k, [...(next.get(k) ?? []), b]); };
  for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
    if (!inside(tileAt(map, x, y))) continue;
    if (!inside(tileAt(map, x, y - 1))) add([x, y], [x + 1, y]);
    if (!inside(tileAt(map, x + 1, y))) add([x + 1, y], [x + 1, y + 1]);
    if (!inside(tileAt(map, x, y + 1))) add([x + 1, y + 1], [x, y + 1]);
    if (!inside(tileAt(map, x - 1, y))) add([x, y + 1], [x, y]);
  }
  const loops: Point[][] = [];
  while (next.size) {
    const first = next.keys().next().value!, loop: Point[] = []; let at = first;
    for (;;) {
      const to = next.get(at); if (!to) break;
      const b = to.pop()!; if (!to.length) next.delete(at);
      loop.push(b); at = b.join(); if (at === first) break;
    }
    loops.push(loop);
  }
  return loops;
}
/** Cuts corners a few times, so the land looks drawn instead of built from squares. */
function smooth(loop: Point[], times: number): Point[] {
  let p = loop.map(([x, y]): Point => [x + Math.sin(x * 12.9 + y * 4.1) * 0.14, y + Math.cos(x * 5.3 + y * 9.7) * 0.14]);
  for (let k = 0; k < times; k++) p = p.flatMap((a, i): Point[] => { const b = p[(i + 1) % p.length]!; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; });
  return p;
}
/** Closed lines on the screen, with the box around each. */
interface Outline { p: Point[]; l: number; t: number; r: number; b: number }
const drawn = (loops: Point[][], times: number): Outline[] => loops.map(loop => { const p = (times ? smooth(loop, times) : loop).map(([x, y]): Point => [sx(x, y), sy(x, y)]), xs = p.map(q => q[0]), ys = p.map(q => q[1]), min = (n: number[]) => n.reduce((a, b) => Math.min(a, b)), max = (n: number[]) => n.reduce((a, b) => Math.max(a, b)); return { p, l: min(xs), t: min(ys), r: max(xs), b: max(ys) }; });
/** The part of a closed line on one side of a border. axis 0 is x, 1 is y. */
function side(p: Point[], axis: 0 | 1, at: number, way: 1 | -1): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!, b = p[(i + 1) % p.length]!, da = (a[axis] - at) * way, db = (b[axis] - at) * way; if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) { const k = da / (da - db); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  }
  return out;
}
/** Only what is near one part of the land. The cut runs so far outside that no line along it can be seen. */
function cutTo(lines: Outline[], l: number, t: number, r: number, b: number): Path2D {
  const path = new Path2D();
  for (const o of lines) {
    if (o.r < l || o.l > r || o.b < t || o.t > b) continue; let p = o.p;
    if (o.l < l) p = side(p, 0, l, 1); if (o.r > r) p = side(p, 0, r, -1); if (o.t < t) p = side(p, 1, t, 1); if (o.b > b) p = side(p, 1, b, -1);
    if (p.length < 3) continue; p.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath();
  }
  return path;
}

export const CHUNK = 512;
const CLIFF = 46;
/** The widest line and the deepest cliff reach this far into the next part. */
const REACH = 170;
/** Height of the walls behind the rooms of a building. */
const WALL = 78;
const bridge = (t: number) => t === 5 || t === 8;
/** Draws any part of the land on a canvas. The scene asks for the parts around the hero through land.ts. */
export class Ground {
  private land!: Path2D; private road!: Path2D; private water!: Path2D; private lines: { land: Outline[]; road: Outline[]; water: Outline[] }; private marks: { x: number; y: number; kind: number; size: number }[] = []; /** Places along the edges that look towards the player, every few steps. */ private rim: { x: number; y: number; d: number }[] = [];
  constructor(private map: Pick<GameMap, "width" | "height" | "tiles">, private t: Theme, private around: Around = "cliff") {
    const straight = around === "walls" ? 0 : 3;
    this.lines = { land: drawn(outlines(map, x => x !== 0 && !bridge(x)), straight), road: drawn(outlines(map, x => x === 2 || bridge(x)), 3), water: drawn(outlines(map, x => x === 3), 3) };
    // the land lies to the left of its outline, so an edge that runs to the left looks towards the player
    for (const { p } of this.lines.land) { let far = 0; for (let i = 0; i < p.length; i++) { const a = p[i]!, b = p[(i + 1) % p.length]!, dx = b[0] - a[0], l = Math.hypot(dx, b[1] - a[1]); if (dx < -0.01) for (let s = Math.ceil(far / 7) * 7; s < far + l; s += 7) { const k = (s - far) / l, x = a[0] + dx * k; this.rim.push({ x, y: a[1] + (b[1] - a[1]) * k, d: this.dice(Math.round(x), i) }); } far += l; } }
    const rng = seeded(map.width * 31 + map.height);
    for (let y = 1; y < map.height - 1; y++) for (let x = 1; x < map.width - 1; x++) {
      const tile = tileAt(map, x, y);
      if (tile === 1 || tile === 4) { if (rng() < 0.62) this.marks.push({ x: sx(x + rng(), y + rng()), y: sy(x + 0.5, y + 0.5), kind: rng() < 0.3 ? 0 : rng() < 0.62 ? 1 : 2, size: 0.7 + rng() * 0.7 }); }
      else if (tile === 2 && rng() < 0.6) this.marks.push({ x: sx(x + rng(), y + rng()), y: sy(x + 0.5, y + 0.5), kind: 3, size: 0.6 + rng() * 0.6 });
      else if (tile === 0 && rng() < 0.1) this.marks.push({ x: sx(x, y), y: sy(x, y), kind: 4, size: 0.8 + rng() });
    }
  }
  /** Number between 0 and 1 that is always the same for a tile. */
  private dice(x: number, y: number, n = 0) { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); }
  private paved(x: number, y: number) { const m = this.map, t = tileAt(m, x, y); return t === 6 || (t === 4 && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => tileAt(m, x + i!, y + j!) === 6).length >= 2); }
  draw(cx: number, cy: number, scale: number): HTMLCanvasElement | OffscreenCanvas {
    // in a worker there is no page
    const size = Math.ceil(CHUNK * scale), c = typeof document === "undefined" ? new OffscreenCanvas(size, size) : document.createElement("canvas"), g = c.getContext("2d") as CanvasRenderingContext2D, t = this.t, x0 = cx * CHUNK, y0 = cy * CHUNK, m = this.map;
    c.width = c.height = size; g.scale(scale, scale); g.translate(-x0, -y0); g.lineJoin = "round"; g.lineCap = "round";
    const cut = (o: Outline[]) => cutTo(o, x0 - REACH, y0 - REACH, x0 + CHUNK + REACH, y0 + CHUNK + REACH); this.land = cut(this.lines.land); this.road = cut(this.lines.road); this.water = cut(this.lines.water);
    const near = this.marks.filter(m => m.x > x0 - 70 && m.x < x0 + CHUNK + 70 && m.y > y0 - 70 && m.y < y0 + CHUNK + 70), at = (dy: number, draw: () => void) => { g.save(); g.translate(0, dy); draw(); g.restore(); };
    // the tiles of this part, the ones at the back first
    const tiles: [number, number, Tile][] = [], sum = Math.ceil(CHUNK / 26) + 8;
    for (let s = Math.floor(y0 / 26) - 3; s < Math.floor(y0 / 26) + sum; s++) for (let d = Math.floor(x0 / 52) - 2; d <= (x0 + CHUNK) / 52 + 2; d++) if (((s + d) & 1) === 0) { const x = (s + d) / 2, y = (s - d) / 2; tiles.push([x, y, tileAt(m, x, y)]); }
    const quad = (x: number, y: number, i = 0) => { g.beginPath(); g.moveTo(sx(x + i, y + i), sy(x + i, y + i)); g.lineTo(sx(x + 1 - i, y + i), sy(x + 1 - i, y + i)); g.lineTo(sx(x + 1 - i, y + 1 - i), sy(x + 1 - i, y + 1 - i)); g.lineTo(sx(x + i, y + 1 - i), sy(x + i, y + 1 - i)); g.closePath(); };
    const rim = this.rim.filter(m => m.x > x0 - 20 && m.x < x0 + CHUNK + 20 && m.y > y0 - CLIFF - 30 && m.y < y0 + CHUNK + 30);
    this.beyond(g, x0, y0, near, tiles, at); if (this.around === "cliff") this.cracks(g, rim);
    g.strokeStyle = t.edge; g.lineWidth = this.around === "water" ? 6 : 9; g.stroke(this.land); g.fillStyle = t.floor; g.fill(this.land);
    g.save(); g.clip(this.land);
    // soft patches of light and dark, so no two places look the same
    for (const [x, y, tile] of tiles) if (tile) { const d = this.dice(x, y); if (d < 0.32) { g.fillStyle = d < 0.16 ? "rgba(255,244,200,.10)" : "rgba(40,26,70,.07)"; g.beginPath(); g.ellipse(sx(x + 0.5, y + 0.5), sy(x + 0.5, y + 0.5), 58 + d * 90, 26 + d * 46, 0, 0, 7); g.fill(); } }
    this.sunlight(g, x0, y0, "rgba(255,238,170,", "rgba(38,30,86,", 0.2, 0.15);
    g.strokeStyle = t.floor2; g.lineWidth = 34; g.stroke(this.land); g.strokeStyle = "rgba(42,26,18,.16)"; g.lineWidth = 15; g.stroke(this.land);
    at(this.around === "walls" ? 0 : 3, () => { g.strokeStyle = "rgba(255,250,220,.3)"; g.lineWidth = 3; g.stroke(this.land); });
    for (const m of near) if (m.kind === 0) { g.fillStyle = t.floor2; g.beginPath(); g.ellipse(m.x, m.y, 40 * m.size, 17 * m.size, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,250,215,.12)"; g.beginPath(); g.ellipse(m.x - 6, m.y - 3, 26 * m.size, 9 * m.size, 0, 0, 7); g.fill(); }
    this.scatter(g, x0, y0); this.fields(g, tiles, quad); this.paving(g, tiles, quad);
    if (this.around === "walls") { g.fillStyle = t.floor2; for (const [x, y, tile] of tiles) if (tile === 1 && !this.paved(x, y)) { g.globalAlpha = 0.35 + this.dice(x, y, 2) * 0.4; quad(x, y, 0.05); g.strokeStyle = t.floor2; g.lineWidth = 3; g.stroke(); } g.globalAlpha = 1; }
    g.strokeStyle = t.floor2; g.lineWidth = 14; g.stroke(this.road); g.fillStyle = t.path; g.fill(this.road);
    g.save(); g.clip(this.road); g.strokeStyle = "rgba(90,56,26,.14)"; g.lineWidth = 9; at(3, () => g.stroke(this.road)); g.strokeStyle = "rgba(255,252,230,.35)"; g.lineWidth = 4; at(5, () => g.stroke(this.road));
    for (const [x, y, tile] of tiles) if (tile === 2) for (let i = 0; i < 3; i++) { const px = sx(x + this.dice(x, y, i), y + this.dice(x, y, i + 5)), py = sy(x + this.dice(x, y, i), y + this.dice(x, y, i + 5)); g.fillStyle = i ? "rgba(120,80,40,.18)" : "rgba(255,255,240,.32)"; g.beginPath(); g.ellipse(px, py, 5 + i * 2, 2.5 + i, 0, 0, 7); g.fill(); }
    g.restore();
    g.strokeStyle = t.edge; g.lineWidth = 13; g.stroke(this.water); g.strokeStyle = t.cliff; g.lineWidth = 7; g.stroke(this.water); g.fillStyle = t.water; g.fill(this.water);
    g.save(); g.clip(this.water); this.sunlight(g, x0, y0, "rgba(190,255,240,", "rgba(8,30,90,", 0.2, 0.2); g.strokeStyle = "rgba(10,40,70,.28)"; g.lineWidth = 16; at(4, () => g.stroke(this.water)); at(-7, () => { g.strokeStyle = t.waterLight; g.lineWidth = 5; g.stroke(this.water); }); g.restore();
    for (const m of near) {
      if (m.kind === 1) { for (const [w, color, up] of [[3.6, t.grass, 0], [1.6, "rgba(255,255,210,.4)", 1]] as const) { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); for (const [dx, h] of [[-9, 7], [-4, 12], [1, 15], [6, 11], [10, 6]] as const) { g.moveTo(m.x + dx * 0.5 * m.size - up, m.y - up * 3); g.lineTo(m.x + dx * m.size - up, m.y - h * m.size); } g.stroke(); } }
      if (m.kind === 2) { g.fillStyle = "rgba(42,26,18,.2)"; g.beginPath(); g.ellipse(m.x + 2, m.y + 2, 7 * m.size, 4 * m.size, 0, 0, 7); g.fill(); g.fillStyle = t.rock; g.beginPath(); g.ellipse(m.x, m.y, 6 * m.size, 4 * m.size, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(m.x - 1.5, m.y - 1.5, 2.6 * m.size, 1.4 * m.size, 0, 0, 7); g.fill(); }
      if (m.kind === 3) { g.fillStyle = t.floor2; g.beginPath(); g.ellipse(m.x, m.y, 9 * m.size, 4 * m.size, 0, 0, 7); g.fill(); }
    }
    g.restore();
    if (this.around !== "walls" && this.around !== "trees" && (t.tree === "palm" || t.tree === "pine")) this.fringe(g, rim);
    this.bridges(g, tiles, quad);
    if (this.around === "walls") this.walls(g, tiles);
    return c;
  }
  /** What lies around the land. */
  private beyond(g: CanvasRenderingContext2D, x0: number, y0: number, near: Ground["marks"], tiles: [number, number, Tile][], at: (dy: number, draw: () => void) => void) {
    const t = this.t, fill = (c: string) => { g.fillStyle = c; g.fillRect(x0, y0, CHUNK, CHUNK); };
    if (this.around === "water") {
      fill(t.water); this.sunlight(g, x0, y0, "rgba(150,250,235,", "rgba(8,30,90,", 0.2, 0.24); g.strokeStyle = "rgba(10,40,70,.16)"; g.lineWidth = 9; for (const m of near) if (m.kind === 4) { g.beginPath(); g.moveTo(m.x - 40 * m.size, m.y); g.quadraticCurveTo(m.x, m.y - 14 * m.size, m.x + 40 * m.size, m.y); g.stroke(); }
      at(16, () => { for (const [w, c] of [[120, "rgba(150,235,230,.16)"], [82, "rgba(170,240,232,.22)"], [50, "rgba(255,255,255,.3)"], [40, t.water]] as const) { g.strokeStyle = c; g.lineWidth = w; g.stroke(this.land); } g.strokeStyle = t.waterLight; g.lineWidth = 22; g.stroke(this.land); });
      for (let d = 18; d >= 0; d -= 4) at(d, () => { g.strokeStyle = g.fillStyle = d > 9 ? t.cliffShade : t.cliff; g.lineWidth = 5; g.stroke(this.land); g.fill(this.land); }); return;
    }
    if (this.around === "trees") {
      fill(mix(t.leafShade, "#101a14", 0.55)); const m = this.map, empty = (x: number, y: number) => !tileAt(m, x, y);
      for (const [x, y, tile] of tiles) {
        if (tile) continue; let close = 9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (!empty(x + i, y + j)) close = Math.min(close, Math.max(Math.abs(i), Math.abs(j)));
        const front = !empty(x - 1, y) || !empty(x, y - 1) || !empty(x - 1, y - 1), d = this.dice(x, y), px = sx(x + 0.5, y + 0.5) + (d - 0.5) * 16, py = sy(x + 0.5, y + 0.5) + (front ? 12 : -10 - d * 16), r = (front ? 27 : 36) + d * 9, c = close > 2 ? mix(t.leafShade, "#101a14", 0.35) : mix(t.leaf, t.leafShade, d);
        g.fillStyle = "rgba(20,14,10,.75)"; g.beginPath(); g.ellipse(px, py + 5, r + 4, r * 0.8 + 4, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(px, py, r, r * 0.78, 0, 0, 7); g.fill();
        if (close < 4) { g.fillStyle = "rgba(255,250,190,.2)"; g.beginPath(); g.ellipse(px - r * 0.25, py - r * 0.28, r * 0.55, r * 0.34, -0.3, 0, 7); g.fill(); g.strokeStyle = "rgba(20,30,16,.3)"; g.lineWidth = 3; g.beginPath(); g.arc(px + r * 0.2, py + r * 0.1, r * 0.4, 0.2, 2); g.stroke(); }
      }
      return;
    }
    if (this.around === "walls") { fill(mix(t.cliffShade, "#120d1c", 0.6)); g.strokeStyle = "rgba(255,255,255,.035)"; g.lineWidth = 3; for (const [x, y, tile] of tiles) if (!tile && this.dice(x, y) < 0.5) { g.beginPath(); g.moveTo(sx(x, y), sy(x, y)); g.lineTo(sx(x + 1, y), sy(x + 1, y)); g.lineTo(sx(x + 1, y + 1), sy(x + 1, y + 1)); g.stroke(); } return; }
    fill(t.deep); this.sunlight(g, x0, y0, "rgba(255,244,214,", "rgba(46,18,50,", 0.26, 0.24); g.strokeStyle = t.deep2; g.lineWidth = 7;
    for (const m of near) if (m.kind === 4) { g.beginPath(); g.moveTo(m.x - 46 * m.size, m.y); g.quadraticCurveTo(m.x, m.y - 18 * m.size, m.x + 46 * m.size, m.y); g.stroke(); }
    // the cliff below the land: a dark foot, the wall in layers of rock, a bright edge
    at(CLIFF + 22, () => { g.strokeStyle = "rgba(30,16,30,.12)"; g.lineWidth = 46; g.stroke(this.land); }); at(CLIFF + 14, () => { g.fillStyle = t.deep2; g.strokeStyle = t.deep2; g.lineWidth = 14; g.stroke(this.land); g.fill(this.land); });
    at(CLIFF, () => { g.strokeStyle = t.edge; g.lineWidth = 9; g.stroke(this.land); g.fillStyle = t.cliffShade; g.fill(this.land); });
    const layers = [mix(t.cliffShade, "#2a1626", 0.35), t.cliffShade, mix(t.cliffShade, t.cliff, 0.5), t.cliff, mix(t.cliff, "#fff0cc", 0.18)];
    for (let d = CLIFF - 4; d >= 0; d -= 4) at(d, () => { const c = layers[Math.min(4, Math.floor((1 - d / CLIFF) * 5))]!; g.fillStyle = c; g.fill(this.land); g.strokeStyle = c; g.lineWidth = 4 + (Math.floor(d / 4) % 3 ? 0 : 3); g.stroke(this.land); });
    for (const f of [0.3, 0.62]) at(CLIFF * f, () => { g.strokeStyle = "rgba(40,20,20,.3)"; g.lineWidth = 2.5; g.stroke(this.land); });
  }
  /** Wide, soft fields of light and shade: no two places have quite the same colour. */
  private sunlight(g: CanvasRenderingContext2D, x0: number, y0: number, light: string, dark: string, up: number, down: number) {
    const step = 210, far = 230; g.save();
    for (let j = Math.floor((y0 - far) / step); j <= (y0 + CHUNK + far) / step; j++) for (let i = Math.floor((x0 - far) / step); i <= (x0 + CHUNK + far) / step; i++) {
      const d = this.dice(i, j, 11); if (d > 0.3 && d < 0.5) continue; const r = 130 + this.dice(i, j, 12) * 95, x = (i + this.dice(i, j, 13)) * step, y = (j + this.dice(i, j, 14)) * step, c = d < 0.5 ? light : dark, a = d < 0.5 ? up : down;
      g.setTransform(g.getTransform().translate(x, y).scale(1, 0.55)); const s = g.createRadialGradient(0, 0, 0, 0, 0, r); s.addColorStop(0, `${c}${a})`); s.addColorStop(0.5, `${c}${a * 0.55})`); s.addColorStop(1, `${c}0)`); g.fillStyle = s; g.fillRect(-r, -r, r * 2, r * 2); g.setTransform(g.getTransform().scale(1, 1 / 0.55).translate(-x, -y));
    }
    g.restore();
  }
  /** Small things that grow or lie on open ground: flowers and clover, ripples of sand, or cracks in dry earth. */
  private scatter(g: CanvasRenderingContext2D, x0: number, y0: number) {
    const t = this.t, step = 58, green = t.tree === "palm" || t.tree === "pine", colors = t.tree === "pine" ? ["#ffffff", "#f3d9ff", "#ffe27a"] : ["#ffffff", "#ffd84a", "#ff9db0"]; if (this.around === "walls") return;
    for (let j = Math.floor(y0 / step) - 1; j <= (y0 + CHUNK) / step + 1; j++) for (let i = Math.floor(x0 / step) - 1; i <= (x0 + CHUNK) / step + 1; i++) {
      const d = this.dice(i, j, 21); if (d > 0.52) continue; const x = (i + this.dice(i, j, 22)) * step, y = (j + this.dice(i, j, 23)) * step, w = toWorld(x, y); if (tileAt(this.map, w.x, w.y) !== 1) continue; const size = 0.75 + this.dice(i, j, 24) * 0.5;
      if (green && d < 0.2) { const c = colors[Math.floor(this.dice(i, j, 25) * 3)]!; for (let k = 0; k < 4; k++) { const px = x + Math.cos(k * 2.1 + d * 40) * 11 * size, py = y + Math.sin(k * 2.1 + d * 40) * 6 * size; g.strokeStyle = t.leafShade; g.lineWidth = 1.8; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py + 5); g.stroke(); g.fillStyle = "rgba(42,26,18,.25)"; g.beginPath(); g.ellipse(px + 1.5, py + 5.5, 4, 1.8, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(px, py, 2.9 * size, 0, 7); g.fill(); g.fillStyle = "#d98a2a"; g.beginPath(); g.arc(px, py, 1.1 * size, 0, 7); g.fill(); } }
      else if (green) { for (let k = 0; k < 5; k++) { const px = x + Math.cos(k * 1.9 + d * 30) * 14 * size, py = y + Math.sin(k * 1.9 + d * 30) * 7 * size; g.fillStyle = k % 2 ? "rgba(255,255,190,.22)" : t.floor2; g.beginPath(); g.ellipse(px, py, 5 * size, 2.8 * size, 0, 0, 7); g.fill(); } }
      else if (t.tree === "cactus") { for (let k = 0; k < 3; k++) for (const [c, o] of [["rgba(120,70,24,.2)", 0], ["rgba(255,250,220,.4)", 2.2]] as const) { g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 26 * size, y + k * 8 + o); g.quadraticCurveTo(x - 9 * size, y - 7 + k * 8 + o, x + 4 * size, y + k * 8 + o); g.quadraticCurveTo(x + 15 * size, y + 5 + k * 8 + o, x + 28 * size, y - 1 + k * 8 + o); g.stroke(); } }
      else { const a = this.dice(i, j, 26) * 3; for (const [c, o] of [["rgba(255,240,214,.3)", 1.8], ["rgba(42,20,18,.34)", 0]] as const) { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 20 * size, y - 4 + a + o); g.lineTo(x - 6 * size, y + a * 0.5 + o); g.lineTo(x + 5 * size, y - 5 + o); g.lineTo(x + 20 * size, y + 2 - a + o); g.moveTo(x - 6 * size, y + a * 0.5 + o); g.lineTo(x - 2 * size, y + 8 + o); g.stroke(); } }
    }
  }
  /** Cracks and ledges in the cliff. The land is painted over their upper ends. */
  private cracks(g: CanvasRenderingContext2D, rim: Ground["rim"]) {
    for (const { x, y, d } of rim) if (d < 0.2) { const h = CLIFF * (0.35 + d * 3), k = (d * 50) % 1; g.strokeStyle = "rgba(38,16,24,.34)"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + 3 - k * 6, y + h * 0.5); g.lineTo(x + k * 5 - 2, y + h); g.stroke(); g.strokeStyle = "rgba(255,232,196,.22)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 2.6, y + 4); g.lineTo(x + 5.6 - k * 6, y + h * 0.5); g.stroke(); }
  }
  /** Grass that hangs over the edge of the land. */
  private fringe(g: CanvasRenderingContext2D, rim: Ground["rim"]) {
    for (const [c, o] of [["#2a1a12", 0], [this.t.floor2, 1]] as const) { g.fillStyle = c; g.beginPath(); for (const { x, y, d } of rim) { if (d > 0.86) continue; const w = o ? 4 : 5.2, h = 4 + d * 6 + (o ? 0 : 2.2); g.moveTo(x - w, y - 3); g.lineTo(x + w, y - 3); g.lineTo(x + (d - 0.4) * 5, y + h); g.closePath(); } g.fill(); }
  }
  private paving(g: CanvasRenderingContext2D, tiles: [number, number, Tile][], quad: (x: number, y: number, i?: number) => void) {
    const t = this.t, stone = mix(t.path, t.rock, 0.45);
    for (const [x, y] of tiles) if (this.paved(x, y)) {
      quad(x, y, -0.02); g.fillStyle = mix(stone, "#2a1a12", 0.32); g.fill();
      const d = this.dice(x, y, 3), two = d < 0.45; for (const k of two ? [0, 1] : [0]) { const a = two ? 0.5 : 1, u = d < 0.22, x1 = x + (two && !u ? k * a : 0) + 0.04, y1 = y + (two && u ? k * a : 0) + 0.04, x2 = x1 + (two && !u ? a : 1) - 0.08, y2 = y1 + (two && u ? a : 1) - 0.08; g.beginPath(); g.moveTo(sx(x1, y1), sy(x1, y1)); g.lineTo(sx(x2, y1), sy(x2, y1)); g.lineTo(sx(x2, y2), sy(x2, y2)); g.lineTo(sx(x1, y2), sy(x1, y2)); g.closePath(); g.fillStyle = mix(stone, this.dice(x, y, k + 7) < 0.5 ? "#fff4d8" : t.floor2, this.dice(x, y, k + 9) * 0.35); g.fill(); g.strokeStyle = "rgba(255,255,240,.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx(x1, y2), sy(x1, y2) - 1); g.lineTo(sx(x1, y1), sy(x1, y1) + 1); g.lineTo(sx(x2, y1), sy(x2, y1) + 1); g.stroke(); }
      if (d > 0.86) { g.strokeStyle = "rgba(42,26,18,.4)"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx(x + 0.2, y + 0.5), sy(x + 0.2, y + 0.5)); g.lineTo(sx(x + 0.5, y + 0.4), sy(x + 0.5, y + 0.4)); g.lineTo(sx(x + 0.7, y + 0.75), sy(x + 0.7, y + 0.75)); g.stroke(); }
    }
  }
  private fields(g: CanvasRenderingContext2D, tiles: [number, number, Tile][], quad: (x: number, y: number, i?: number) => void) {
    const soil = mix(this.t.cliff, this.t.floor2, 0.35);
    for (const [x, y, tile] of tiles) if (tile === 7) { quad(x, y, -0.02); g.fillStyle = soil; g.fill(); for (const f of [0.25, 0.75]) { g.strokeStyle = mix(soil, "#2a1a12", 0.35); g.lineWidth = 6; g.beginPath(); g.moveTo(sx(x, y + f), sy(x, y + f)); g.lineTo(sx(x + 1, y + f), sy(x + 1, y + f)); g.stroke(); g.strokeStyle = "rgba(255,240,200,.2)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx(x, y + f - 0.14), sy(x, y + f - 0.14)); g.lineTo(sx(x + 1, y + f - 0.14), sy(x + 1, y + f - 0.14)); g.stroke(); } }
  }
  /** Planks with a rope on both sides, hanging free above the depth or the water. */
  private bridges(g: CanvasRenderingContext2D, tiles: [number, number, Tile][], quad: (x: number, y: number, i?: number) => void) {
    const m = this.map, over = (x: number, y: number) => bridge(tileAt(m, x, y)), line = (x1: number, y1: number, x2: number, y2: number, up: number) => { g.beginPath(); g.moveTo(sx(x1, y1), sy(x1, y1) - up); g.lineTo(sx(x2, y2), sy(x2, y2) - up); g.stroke(); };
    const list = tiles.filter(t => bridge(t[2])); if (!list.length) return;
    g.save(); g.translate(0, this.around === "water" ? 13 : 34); g.fillStyle = "rgba(20,14,30,.28)"; for (const [x, y] of list) { quad(x, y); g.fill(); } g.restore();
    for (const [x, y] of list) { g.strokeStyle = "#2a1a12"; g.lineWidth = 8; quad(x, y); g.stroke(); g.save(); g.translate(0, 9); quad(x, y); g.fillStyle = "#5b3820"; g.fill(); g.stroke(); g.restore(); }
    for (const [x, y, tile] of list) {
      quad(x, y, -0.01); g.fillStyle = "#3b2415"; g.fill();
      for (let i = 0; i < 3; i++) { const a = i / 3 + 0.02, b = (i + 1) / 3 - 0.02, long = tile === 5, d = this.dice(x + i, y, 4) * 0.05, pts = long ? [[x + a, y - d], [x + b, y - d], [x + b, y + 1 + d], [x + a, y + 1 + d]] : [[x - d, y + a], [x + 1 + d, y + a], [x + 1 + d, y + b], [x - d, y + b]]; g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(sx(px!, py!), sy(px!, py!)) : g.moveTo(sx(px!, py!), sy(px!, py!)))); g.closePath(); g.fillStyle = ["#c08a50", "#b07a42", "#cc9a5f"][Math.floor(this.dice(x + i, y, 6) * 3)]!; g.fill(); }
    }
    for (const [x, y, tile] of list) for (const [open, x1, y1, x2, y2] of tile === 5 ? ([[!over(x, y - 1), x, y, x + 1, y], [!over(x, y + 1), x, y + 1, x + 1, y + 1]] as const) : ([[!over(x - 1, y), x, y, x, y + 1], [!over(x + 1, y), x + 1, y, x + 1, y + 1]] as const)) {
      if (!open || walkable(tileAt(m, tile === 5 ? x : x + (x1 === x ? -1 : 1), tile === 5 ? y + (y1 === y ? -1 : 1) : y))) continue;
      g.strokeStyle = "#2a1a12"; g.lineWidth = 9; line(x1, y1, x1, y1, 0); g.beginPath(); g.moveTo(sx(x1, y1), sy(x1, y1)); g.lineTo(sx(x1, y1), sy(x1, y1) - 24); g.stroke(); g.lineWidth = 6; line(x1, y1, x2, y2, 20); g.strokeStyle = "#a9713f"; g.lineWidth = 4; g.beginPath(); g.moveTo(sx(x1, y1), sy(x1, y1)); g.lineTo(sx(x1, y1), sy(x1, y1) - 24); g.stroke(); g.strokeStyle = "#e6cf9c"; g.lineWidth = 2.6; line(x1, y1, x2, y2, 20);
    }
  }
  /** Walls of stone behind the floor of a building. */
  private walls(g: CanvasRenderingContext2D, tiles: [number, number, Tile][]) {
    const m = this.map, t = this.t, none = (x: number, y: number) => !tileAt(m, x, y);
    for (const [x, y, tile] of tiles) {
      if (!tile || bridge(tile)) continue;
      for (const [dx, dy, x1, y1, x2, y2, c, dark] of [[-1, 0, x, y + 1, x, y, t.cliff, 0], [0, -1, x, y, x + 1, y, t.cliffShade, 1]] as const) {
        if (!none(x + dx, y + dy)) continue; const h = none(x + dx * 2, y + dy * 2) ? WALL : 30, ax = sx(x1, y1), ay = sy(x1, y1), bx = sx(x2, y2), by = sy(x2, y2);
        g.fillStyle = g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(bx, by - h); g.lineTo(ax, ay - h); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = "rgba(30,16,30,.3)"; g.lineWidth = 2.4; const rows = Math.round(h / 16); for (let i = 1; i < rows; i++) { g.beginPath(); g.moveTo(ax, ay - (h * i) / rows); g.lineTo(bx, by - (h * i) / rows); g.stroke(); }
        for (let i = 0; i < rows; i++) for (const f of [0.25, 0.75]) { const k = f + (i % 2 ? 0.25 : 0); if (k > 0.99) continue; g.beginPath(); g.moveTo(ax + (bx - ax) * k, ay + (by - ay) * k - (h * i) / rows); g.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k - (h * (i + 1)) / rows); g.stroke(); }
        // the shade at the foot, and a bright rim on top
        g.fillStyle = "rgba(20,10,30,.26)"; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(bx, by - 13); g.lineTo(ax, ay - 13); g.closePath(); g.fill();
        g.strokeStyle = "#2a1a12"; g.lineWidth = 13; g.beginPath(); g.moveTo(ax, ay - h); g.lineTo(bx, by - h); g.stroke(); g.strokeStyle = mix(t.rock, "#fff4d8", dark ? 0.1 : 0.35); g.lineWidth = 7; g.beginPath(); g.moveTo(ax, ay - h); g.lineTo(bx, by - h); g.stroke();
      }
    }
  }
}
/** Two colours mixed: part 0 is only the first. */
export function mix(a: string, b: string, part: number): string { const n = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map(i => Math.round(n(a, i) * (1 - part) + n(b, i) * part).toString(16).padStart(2, "0")).join("")}`; }
