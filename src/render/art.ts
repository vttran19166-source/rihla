import { Rectangle, Texture } from "pixi.js";
import ART from "../content/art.json";

export interface Sheet { frames: Texture[]; /** The same in blue, for raiders that are slowed. Nobody else has them. */ blue: Texture[]; ax: number; ay: number; tall: number; /** How far the head is from the feet, in pixels of the picture: a weapon in the hand moves the body aside. */ head: number }
/** The whole picture in blue, with its own light and dark. Laying blue light over it is not enough: an orange would turn green. */
function bluer(image: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = image.naturalWidth; c.height = image.naturalHeight; const g = c.getContext("2d")!; g.drawImage(image, 0, 0);
  g.globalCompositeOperation = "color"; g.globalAlpha = 0.88; g.fillStyle = "#2f86f0"; g.fillRect(0, 0, c.width, c.height);
  // a little lighter as well, or a slowed blueberry would look like any other
  g.globalCompositeOperation = "screen"; g.globalAlpha = 0.42; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "destination-in"; g.globalAlpha = 1; g.drawImage(image, 0, 0); return c;
}
/** Where the middle of the upper part is, from 0 to 1. Looked up once, on a small copy. */
function headOf(image: HTMLImageElement, w: number, h: number): number {
  const n = 48, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(image, 0, 0, w, h, 0, 0, n, n); const d = g.getImageData(0, 2, n, 14).data; let sum = 0, at = 0;
  for (let i = 3; i < d.length; i += 4) { const a = d[i]!; sum += a; at += a * (((i >> 2) % n) + 0.5); } return sum ? at / sum / n : 0.5;
}
const info = ART as Record<string, { n: number; w: number; h: number; ax: number; ay: number; tall: number }>, sheets = new Map<string, Promise<Sheet>>(), ready = new Map<string, Sheet>();
/** A build in one file may bring its pictures along in window.PICTURES. */
export const artUrl = (key: string) => (window as { PICTURES?: Record<string, string> }).PICTURES?.[key] ?? `./art/${key}.webp`;
export function loadSheet(key: string): Promise<Sheet> {
  if (!sheets.has(key)) sheets.set(key, (async () => {
    const image = new Image(); image.src = artUrl(key); await image.decode();
    const a = info[key]!, all = Texture.from(image), cut = (t: Texture) => Array.from({ length: a.n }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * a.w, 0, a.w, a.h) })), blue = /^(foe|boss)/.test(key) ? Texture.from(bluer(image)) : null; if (blue) blue.source.autoGenerateMipmaps = true;
    const s: Sheet = { frames: cut(all), blue: blue ? cut(blue) : [], ax: a.ax, ay: a.ay, tall: a.tall, head: (headOf(image, a.w, a.h) - a.ax) * a.w };
    all.source.autoGenerateMipmaps = true;
    ready.set(key, s); return s;
  })());
  return sheets.get(key)!;
}
/** The first pose as a piece of HTML, so tall. */
export function pictureOf(key: string, tall: number) { const a = info[key]!, k = tall / a.h; return `<i class="art" style="width:${Math.round(a.w * k)}px;height:${tall}px;background-image:url('${artUrl(key)}');background-size:auto ${tall}px"></i>`; }
/** Only the head, in a round frame of this size. */
export function faceOf(key: string, size: number) { const a = info[key]!, tall = size * 1.7, k = tall / a.h; return `<i class="art" style="width:${size}px;height:${size}px;background-image:url('${artUrl(key)}');background-size:auto ${tall}px;background-position:${Math.round(size / 2 - (a.ax * a.w) * k)}px 1px"></i>`; }
/** Undefined until loadSheet is done: what a map needs is in render/pictures.ts. */
export const sheet = (key: string): Sheet => ready.get(key)!;
