import type { Theme } from "../content/acts";
import { tileAt, type GameMap } from "../core/map";
import { seeded } from "../core/rng";
import { sx, sy } from "./iso";

type Point = [number, number];
/** The border around all tiles that pass the test, as closed lines. */
function outlines(map: GameMap, inside: (t: number) => boolean): Point[][] {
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
function pathOf(loops: Point[][]): Path2D {
  const path = new Path2D();
  for (const loop of loops) { smooth(loop, 3).forEach(([x, y], i) => (i ? path.lineTo(sx(x, y), sy(x, y)) : path.moveTo(sx(x, y), sy(x, y)))); path.closePath(); }
  return path;
}

export const CHUNK = 512;
const CLIFF = 46;
/** Draws any part of the land on a canvas. The scene asks for the parts around the hero. */
export class Ground {
  private land: Path2D; private road: Path2D; private water: Path2D; private marks: { x: number; y: number; kind: number; size: number }[] = [];
  constructor(map: GameMap, private t: Theme) {
    this.land = pathOf(outlines(map, x => x !== 0)); this.road = pathOf(outlines(map, x => x === 2)); this.water = pathOf(outlines(map, x => x === 3));
    const rng = seeded(map.width * 31 + map.height);
    for (let y = 1; y < map.height - 1; y++) for (let x = 1; x < map.width - 1; x++) {
      const tile = tileAt(map, x, y);
      if (tile === 1 || tile === 4) { if (rng() < 0.55) this.marks.push({ x: sx(x + rng(), y + rng()), y: sy(x + 0.5, y + 0.5), kind: rng() < 0.3 ? 0 : rng() < 0.62 ? 1 : 2, size: 0.7 + rng() * 0.7 }); }
      else if (tile === 2 && rng() < 0.4) this.marks.push({ x: sx(x + rng(), y + rng()), y: sy(x + 0.5, y + 0.5), kind: 3, size: 0.6 + rng() * 0.6 });
      else if (tile === 0 && rng() < 0.1) this.marks.push({ x: sx(x, y), y: sy(x, y), kind: 4, size: 0.8 + rng() });
    }
  }
  draw(cx: number, cy: number, scale: number): HTMLCanvasElement {
    const c = document.createElement("canvas"), g = c.getContext("2d")!, t = this.t, x0 = cx * CHUNK, y0 = cy * CHUNK;
    c.width = c.height = Math.ceil(CHUNK * scale); g.scale(scale, scale); g.translate(-x0, -y0); g.lineJoin = "round"; g.lineCap = "round";
    g.fillStyle = t.deep; g.fillRect(x0, y0, CHUNK, CHUNK);
    const near = this.marks.filter(m => m.x > x0 - 70 && m.x < x0 + CHUNK + 70 && m.y > y0 - 70 && m.y < y0 + CHUNK + 70);
    g.strokeStyle = t.deep2; g.lineWidth = 7;
    for (const m of near) if (m.kind === 4) { g.beginPath(); g.moveTo(m.x - 46 * m.size, m.y); g.quadraticCurveTo(m.x, m.y - 18 * m.size, m.x + 46 * m.size, m.y); g.stroke(); }
    // the cliff below the land: a dark foot, the wall, and stripes of rock
    const at = (dy: number, draw: () => void) => { g.save(); g.translate(0, dy); draw(); g.restore(); };
    at(CLIFF + 14, () => { g.fillStyle = t.deep2; g.fill(this.land); });
    at(CLIFF, () => { g.strokeStyle = t.edge; g.lineWidth = 9; g.stroke(this.land); g.fillStyle = t.cliffShade; g.fill(this.land); });
    for (let d = CLIFF - 6; d >= 0; d -= 5) at(d, () => { g.fillStyle = d > CLIFF * 0.55 ? t.cliffShade : t.cliff; g.fill(this.land); g.strokeStyle = g.fillStyle; g.lineWidth = 4; g.stroke(this.land); });
    at(CLIFF * 0.52, () => { g.strokeStyle = t.cliffShade; g.lineWidth = 3; g.stroke(this.land); });
    g.strokeStyle = t.edge; g.lineWidth = 9; g.stroke(this.land); g.fillStyle = t.floor; g.fill(this.land);
    g.save(); g.clip(this.land);
    g.strokeStyle = t.floor2; g.lineWidth = 26; g.stroke(this.land);
    for (const m of near) if (m.kind === 0) { g.fillStyle = t.floor2; g.beginPath(); g.ellipse(m.x, m.y, 40 * m.size, 17 * m.size, 0, 0, 7); g.fill(); }
    g.strokeStyle = t.floor2; g.lineWidth = 12; g.stroke(this.road); g.fillStyle = t.path; g.fill(this.road);
    g.strokeStyle = t.edge; g.lineWidth = 13; g.stroke(this.water); g.strokeStyle = t.cliff; g.lineWidth = 6; g.stroke(this.water); g.fillStyle = t.water; g.fill(this.water);
    g.save(); g.clip(this.water); at(-7, () => { g.strokeStyle = t.waterLight; g.lineWidth = 5; g.stroke(this.water); }); g.restore();
    for (const m of near) {
      if (m.kind === 1) { g.strokeStyle = t.grass; g.lineWidth = 3.4; g.beginPath(); for (const [dx, h] of [[-7, 8], [0, 13], [7, 9]] as const) { g.moveTo(m.x + dx * 0.55 * m.size, m.y); g.lineTo(m.x + dx * m.size, m.y - h * m.size); } g.stroke(); }
      if (m.kind === 2) { g.fillStyle = t.rock; g.beginPath(); g.ellipse(m.x, m.y, 6 * m.size, 4 * m.size, 0, 0, 7); g.fill(); }
      if (m.kind === 3) { g.fillStyle = t.floor2; g.beginPath(); g.ellipse(m.x, m.y, 9 * m.size, 4 * m.size, 0, 0, 7); g.fill(); }
    }
    g.restore();
    return c;
  }
}
