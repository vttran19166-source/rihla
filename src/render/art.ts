import { Rectangle, Texture } from "pixi.js";
import ART from "../content/art.json";

export interface Sheet { frames: Texture[]; ax: number; ay: number; tall: number }
const info = ART as Record<string, { n: number; w: number; h: number; ax: number; ay: number; tall: number }>, sheets = new Map<string, Promise<Sheet>>(), ready = new Map<string, Sheet>();
/** A build in one file may bring its pictures along in window.PICTURES. */
export const artUrl = (key: string) => (window as { PICTURES?: Record<string, string> }).PICTURES?.[key] ?? `./art/${key}.webp`;
export function loadSheet(key: string): Promise<Sheet> {
  if (!sheets.has(key)) sheets.set(key, (async () => {
    const image = new Image(); image.src = artUrl(key); await image.decode();
    const a = info[key]!, all = Texture.from(image), s: Sheet = { frames: Array.from({ length: a.n }, (_, i) => new Texture({ source: all.source, frame: new Rectangle(i * a.w, 0, a.w, a.h) })), ax: a.ax, ay: a.ay, tall: a.tall };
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
