import ART from "../content/items-art.json";
import type { Drawing } from "./shapes";
import { artUrl } from "./art";

/** Pictures of equipment from the Art Lab, all in one sheet. Each one is fitted to the layer that armor.ts draws in code, with the same origin:
 *  x, y, width and height in the sheet; width, height and origin in units of the figure; for bows the place where the string is tied. */
type Entry = [number, number, number, number, number, number, number, number, number?, number?];
const list = ART as unknown as Record<string, Entry>;
let sheet: HTMLImageElement | null = null, coming: Promise<void> | null = null;
/** Without the sheet everything is drawn in code, as before. */
export const loadItemArt = () => (coming ??= fetchItemArt());
async function fetchItemArt() { try { const i = new Image(); i.src = artUrl("items"); await i.decode(); sheet = i; } catch { coming = null; console.warn("The pictures of the items did not load"); } }
export const hasPicture = (name: string) => !!sheet && name in list;
export interface Tone { dye: string | null; /** A dye leaves golden trim alone, unless the piece itself is golden or the colour of sand. */ golden: boolean; /** Common pieces look worn. */ plain: boolean; /** On the far side of the body. */ dark: boolean }
/** Where the string of a bow is tied: x, and y above and below the grip. */
export const tieOf = (name: string) => { const e = list[name]!; return { x: e[8] ?? 0, y: e[9] ?? 0 }; };

/** One picture as a layer. wide and tall stretch it for the build of a hero; from and to cut out a part, in units from the origin. */
export function pictureLayer(name: string, tone: Tone, wide = 1, tall = 1, cut?: { from?: number; to?: number; left?: boolean; flip?: boolean }): Drawing {
  const [sx, sy, pw, ph, w, h, ox, oy] = list[name]!, ky = ph / h, y0 = Math.max(0, Math.round(((cut?.from ?? -999) + oy) * ky)), y1 = Math.min(ph, Math.round(((cut?.to ?? 999) + oy) * ky)), cw = cut?.left ? Math.round(pw * 0.5) : pw, ch = y1 - y0;
  const scale = Math.max(pw / (w * wide), ph / (h * tall)), canvas = document.createElement("canvas"), W = w * wide * (cw / pw), H = (ch / ky) * tall;
  canvas.width = Math.max(1, Math.round(W * scale)); canvas.height = Math.max(1, Math.round(H * scale));
  const g = canvas.getContext("2d")!; g.imageSmoothingQuality = "high";
  if (cut?.flip) { g.save(); g.translate(canvas.width, 0); g.scale(-1, 1); g.drawImage(sheet!, sx, sy + y0, cw, ch, 0, 0, canvas.width, canvas.height); g.restore(); }
  else g.drawImage(sheet!, sx, sy + y0, cw, ch, 0, 0, canvas.width, canvas.height);
  if (tone.dye || tone.plain) recolor(g, canvas, tone);
  if (tone.dark) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(28,15,30,.3)"; g.fillRect(0, 0, canvas.width, canvas.height); }
  return { canvas, ax: ((cut?.flip ? w * (cw / pw) - ox : ox) * wide) / W, ay: ((oy - y0 / ky) * tall) / H, scale };
}
function recolor(g: CanvasRenderingContext2D, c: HTMLCanvasElement, tone: Tone) {
  let data: ImageData; try { data = g.getImageData(0, 0, c.width, c.height); } catch { return; }
  const d = data.data, dye = tone.dye ? [1, 3, 5].map(i => parseInt(tone.dye!.slice(i, i + 2), 16)) : null, light = (i: number) => d[i]! * 0.3 + d[i + 1]! * 0.59 + d[i + 2]! * 0.11;
  const gold = (i: number) => { const r = d[i]!, gr = d[i + 1]!, b = d[i + 2]!; return r > 120 && r >= gr && gr > r * 0.55 && b < gr * 0.72; };
  let sum = 0, n = 0; if (dye) for (let i = 0; i < d.length; i += 16) { const l = light(i); if (d[i + 3]! > 200 && l > 55 && (tone.golden || !gold(i))) { sum += l; n++; } }
  const usual = n ? sum / n : 128;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue; const l = light(i);
    if (dye) {
      if (l < 34 || (!tone.golden && gold(i))) continue; const k = l / usual, blend = Math.min(1, (l - 34) / 24);
      for (let j = 0; j < 3; j++) { const to = k <= 1 ? dye[j]! * k : dye[j]! + (255 - dye[j]!) * Math.min(0.85, (k - 1) * 0.8); d[i + j] = d[i + j]! * (1 - blend) + to * blend; }
    } else for (let j = 0; j < 3; j++) d[i + j] = (d[i + j]! * 0.86 + l * 0.14) * 0.97;
  }
  g.putImageData(data, 0, 0);
}
