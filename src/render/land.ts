import type { Around, Theme } from "../content/acts";
import type { GameMap } from "../core/map";
import { Ground } from "./ground";
import LandWorker from "./land.worker?worker&inline";

type Tiles = Pick<GameMap, "width" | "height" | "tiles">;
export type LandOrder = { k: "map"; run: number; map: Tiles; theme: Theme; around: Around } | { k: "part"; run: number; x: number; y: number; scale: number };
type Picture = HTMLCanvasElement | OffscreenCanvas | ImageBitmap;

let worker: Worker | null | undefined, runs = 0;
/** One for the whole game. null: this browser cannot draw beside the game. */
function helper(): Worker | null {
  if (worker !== undefined) return worker;
  try { worker = typeof OffscreenCanvas === "undefined" || !new OffscreenCanvas(1, 1).getContext("2d") ? null : new LandWorker(); } catch { worker = null; }
  return worker;
}
/** The land of one map in parts. They are drawn in a worker; without one, or when it is late, here. */
export class Land {
  private ground: Ground; private run = ++runs; private asked = new Map<string, number>(); private came: { x: number; y: number; picture: ImageBitmap }[] = [];
  constructor(map: GameMap, theme: Theme, around: Around | undefined) {
    this.ground = new Ground(map, theme, around); const w = helper(); if (!w) return;
    w.onmessage = (e: MessageEvent<{ run: number; x: number; y: number; picture: ImageBitmap }>) => { const m = e.data; if (m.run !== this.run || !this.asked.delete(`${m.x},${m.y}`)) m.picture.close(); else this.came.push(m); };
    w.onerror = () => { worker = null; this.asked.clear(); };
    this.send({ k: "map", run: this.run, map: { width: map.width, height: map.height, tiles: map.tiles }, theme, around: around ?? "cliff" });
  }
  private send(m: LandOrder) { worker?.postMessage(m); }
  /** Asks for a part that will be needed soon. False: it has to be drawn here. */
  ask(x: number, y: number, scale: number): boolean {
    if (!worker) return false; const k = `${x},${y}`; if (this.asked.has(k)) return true; if (this.asked.size > 3) return true;
    this.asked.set(k, scale); this.send({ k: "part", run: this.run, x, y, scale }); return true;
  }
  /** One part that is ready. */
  take() { return this.came.shift(); }
  /** Draws a part now. */
  draw(x: number, y: number, scale: number): Picture { this.asked.delete(`${x},${y}`); return this.ground.draw(x, y, scale); }
}
