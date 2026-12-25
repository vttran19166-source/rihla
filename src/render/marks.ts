import { Container, Rectangle, Sprite, Texture } from "pixi.js";
import type { FoeState } from "../core/game";
import type { Effects } from "./fx";
import type { Bit } from "./gifts";

/** What weapons leave on a raider, and the small bits that fly around: every shape is drawn once into one picture, so the graphics card draws all of them together. */
type G = CanvasRenderingContext2D;
const INK = "#2a1a12", SHARP = 2;
const line = (g: G, d: string, color: string, width: number) => { g.strokeStyle = color; g.lineWidth = width; g.stroke(new Path2D(d)); };
const shape = (g: G, d: string, fill: string, width = 5) => { if (width) line(g, d, INK, width); g.fillStyle = fill; g.fill(new Path2D(d)); };
const round = (g: G, x: number, y: number, rx: number, ry: number, fill: string, width = 4) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (width) { g.strokeStyle = INK; g.lineWidth = width; g.stroke(); } g.fillStyle = fill; g.fill(); };
const star = (r: number, inner: number, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? inner : r; return `${i ? "L" : "M"}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join(" ") + " Z";
export type Mark = Bit | "dizzy" | "orbit" | "flame" | "flame2" | "rope" | "cord" | "sand" | "pin" | "slash" | "prick" | "soft" | "plate" | "ailpoison" | "aildark" | "ailsticky" | "ailheld";
/** Width, height, and the picture around its middle. The bits are white, so each ability gives them its own colour. */
type Shape = [number, number, (g: G) => void];
const SHAPES: Record<Mark, Shape> = {
  dizzy: [38, 38, g => { shape(g, star(15, 7), "#ffd84a", 6); shape(g, "M-2 -9 L2 -9 L3 -3 L-5 -2 Z", "#fff6c8", 0); }],
  orbit: [120, 44, g => { g.globalAlpha = 0.75; g.beginPath(); g.ellipse(0, 0, 52, 16, 0, 0, 7); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#fff3cf"; g.lineWidth = 3; g.stroke(); }],
  flame: [48, 64, g => { shape(g, "M0 28 Q-20 26 -18 6 Q-17 -4 -9 -10 Q-9 -2 -4 -2 Q-6 -18 6 -29 Q5 -15 13 -8 Q20 -1 18 9 Q17 27 0 28 Z", "#ff7a2c", 6); shape(g, "M0 26 Q-11 24 -9 11 Q-7 4 -2 0 Q0 7 4 3 Q11 9 9 16 Q7 25 0 26 Z", "#ffd35c", 0); }],
  flame2: [48, 64, g => { shape(g, "M0 28 Q-19 26 -17 9 Q-16 0 -10 -4 Q-15 -14 -6 -24 Q-5 -12 1 -8 Q6 -14 4 -21 Q18 -10 17 7 Q18 27 0 28 Z", "#ff7a2c", 6); shape(g, "M0 26 Q-10 24 -9 13 Q-7 7 -4 6 Q-3 0 1 -2 Q9 7 9 15 Q8 25 0 26 Z", "#ffd35c", 0); }],
  rope: [104, 38, g => { for (const y of [-7, 5]) { const d = `M-44 ${y - 4} Q0 ${y + 12} 44 ${y - 4}`; line(g, d, INK, 13); line(g, d, "#d9b273", 8); g.setLineDash([3, 7]); line(g, d, "#9a7038", 8); g.setLineDash([]); } }],
  cord: [64, 14, g => { const d = "M-30 0 L30 0"; g.lineCap = "butt"; line(g, d, INK, 10); line(g, d, "#d9b273", 5); g.setLineDash([3, 6]); line(g, d, "#9a7038", 5); g.setLineDash([]); }],
  knot: [34, 34, g => { round(g, 0, 0, 9, 9, "#d9b273", 5); line(g, "M-5 -4 Q2 0 -3 6 M3 -7 Q8 0 3 7", "#9a7038", 3); }],
  sand: [112, 42, g => { shape(g, "M-48 10 Q-44 -8 -26 -4 Q-14 -18 2 -8 Q18 -20 28 -5 Q46 -8 48 10 Q0 22 -48 10 Z", "#e9b95a", 6); line(g, "M-36 6 Q-22 -4 -8 5 M4 4 Q18 -6 34 6", "#fff0c4", 4); }],
  pin: [30, 52, g => { shape(g, "M-5 -4 L5 -4 L1 23 L-1 23 Z", "#dfe6ea", 5); shape(g, "M-9 -8 L9 -8 L9 -3 L-9 -3 Z", "#8a5a3c", 4); shape(g, "M-4 -22 L4 -22 L4 -8 L-4 -8 Z", "#c8372f", 4); }],
  slash: [46, 22, g => { shape(g, "M-19 6 Q-2 -9 19 -6 Q2 2 -19 6 Z", "#fff3cf", 5); }],
  prick: [40, 20, g => { line(g, "M-14 0 L8 0", INK, 6); line(g, "M-14 0 L8 0", "#c9a06a", 2.5); shape(g, "M4 -7 L15 -5 L11 0 L15 5 L4 7 Z", "#7fc46a", 4); }],
  soft: [52, 52, g => { round(g, 0, 0, 20, 20, "#ff8fc0", 5); round(g, 0, 0, 12, 12, "#fff3f8", 0); round(g, 0, 0, 6, 6, "#e2407f", 0); }],
  plate: [46, 66, g => { const d = "M-14 -24 Q0 -32 14 -24 Q20 0 11 24 Q0 31 -11 24 Q-20 0 -14 -24 Z"; shape(g, d, "#3f9a4a", 6); g.save(); g.clip(new Path2D(d)); line(g, "M-9 -30 Q-3 -10 -9 4 Q-13 18 -8 30 M7 -30 Q2 -12 8 2 Q11 16 6 30", "#1f6a34", 5); line(g, "M-13 -20 Q-16 -4 -13 10", "#a8e08a", 4); g.restore(); }],
  // signs above a hero: each has its own colour and its own shape
  ailpoison: [52, 52, g => { round(g, 0, 0, 19, 19, "#8fd23f", 6); shape(g, "M0 -13 Q10 0 9 6 Q7 13 0 13 Q-7 13 -9 6 Q-10 0 0 -13 Z", "#2f5a14", 0); round(g, -3, 5, 2.6, 3.4, "#d8f7a0", 0); }],
  aildark: [52, 52, g => { round(g, 0, 0, 19, 19, "#8fb4e8", 6); shape(g, "M-12 1 Q-14 -7 -6 -7 Q-3 -13 4 -10 Q12 -10 12 -3 Q14 3 8 3 L-9 3 Q-12 3 -12 1 Z", "#26344f", 0); for (const x of [-6, 1, 8]) shape(g, `M${x} 5 Q${x + 3} 9 ${x} 12 Q${x - 3} 9 ${x} 5 Z`, "#f2f8ff", 0); }],
  ailsticky: [52, 52, g => { round(g, 0, 0, 19, 19, "#c98a4a", 6); shape(g, "M-13 -8 L13 -8 L13 -2 Q11 0 10 5 Q8 9 6 5 Q5 0 2 1 Q1 3 1 9 Q-2 14 -5 9 Q-5 2 -7 1 Q-9 1 -9 4 Q-11 6 -13 3 Z", "#4a230c", 0); }],
  ailheld: [52, 52, g => { round(g, 0, 0, 19, 19, "#ffdf9a", 6); for (const [w, c] of [[8, INK], [4, "#b9803a"]] as const) line(g, "M-11 9 Q-14 -10 0 -10 Q13 -10 9 2 Q4 11 -3 4 Q-7 -1 12 11", c, w); }],
  drop: [26, 32, g => { shape(g, "M0 -12 Q10 0 9 5 Q7 13 0 13 Q-7 13 -9 5 Q-10 0 0 -12 Z", "#ffffff", 5); }],
  flake: [32, 32, g => { const d = "M0 -11 L0 11 M-9.5 -5.5 L9.5 5.5 M-9.5 5.5 L9.5 -5.5"; line(g, d, "#2f5f86", 9); line(g, d, "#ffffff", 4.5); }],
  ember: [22, 28, g => { shape(g, "M0 -11 Q8 -2 7 4 Q6 10 0 10 Q-6 10 -7 4 Q-7 0 -3 -3 Q-1 -6 0 -11 Z", "#ffffff", 4); }],
  bolt: [28, 38, g => { shape(g, "M3 -15 L-8 2 L-1 2 L-4 15 L8 -3 L1 -3 Z", "#ffffff", 5); }],
  streak: [66, 14, g => { shape(g, "M-29 0 Q0 -5 29 0 Q0 5 -29 0 Z", "#ffffff", 3); }],
  leaf: [32, 22, g => { shape(g, "M-12 3 Q-3 -10 12 -4 Q4 9 -12 3 Z", "#ffffff", 5); }],
  seed: [26, 26, g => { round(g, 0, 0, 8, 6, "#ffffff", 5); }],
  shard: [28, 28, g => { shape(g, "M-9 6 L-3 -9 L9 -4 L5 8 Z", "#ffffff", 5); }],
  star: [30, 30, g => { shape(g, star(11, 5, 4), "#ffffff", 5); }],
  plus: [30, 30, g => { shape(g, "M-3.5 -10 L3.5 -10 L3.5 -3.5 L10 -3.5 L10 3.5 L3.5 3.5 L3.5 10 L-3.5 10 L-3.5 3.5 L-10 3.5 L-10 -3.5 L-3.5 -3.5 Z", "#ffffff", 5); }],
  ring: [32, 32, g => { g.beginPath(); g.arc(0, 0, 9, 0, 7); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#ffffff"; g.lineWidth = 4.5; g.stroke(); }],
  rind: [34, 24, g => { shape(g, "M-13 -5 Q0 9 13 -5 L9 -8 Q0 0 -9 -8 Z", "#ffffff", 5); }],
  wave: [40, 20, g => { const d = "M-14 2 Q-7 -8 0 1 Q7 9 14 -1"; line(g, d, INK, 9); line(g, d, "#ffffff", 4.5); }],
};

const WIDE = 512;
/** All shapes in one picture. */
export function markTextures(): { all: Record<Mark, Texture>; source: Texture } {
  const names = Object.keys(SHAPES) as Mark[], at = new Map<Mark, [number, number]>(); let x = 0, y = 0, row = 0;
  for (const n of names) { const [w, h] = SHAPES[n], pw = w * SHARP + 4, ph = h * SHARP + 4; if (x + pw > WIDE) { x = 0; y += row; row = 0; } at.set(n, [x, y]); x += pw; row = Math.max(row, ph); }
  const c = document.createElement("canvas"); c.width = WIDE; c.height = y + row; const g = c.getContext("2d")!;
  for (const n of names) { const [w, h, paint] = SHAPES[n], [px, py] = at.get(n)!; g.save(); g.translate(px + (w * SHARP) / 2, py + (h * SHARP) / 2); g.scale(SHARP, SHARP); g.lineJoin = g.lineCap = "round"; paint(g); g.restore(); }
  const source = Texture.from(c), all = {} as Record<Mark, Texture>;
  for (const n of names) { const [w, h] = SHAPES[n], [px, py] = at.get(n)!; all[n] = new Texture({ source: source.source, frame: new Rectangle(px, py, w * SHARP, h * SHARP) }); }
  return { all, source };
}

const urls = new Map<Mark, string>();
/** One shape as a picture for a window. */
export function markUrl(name: Mark) { let u = urls.get(name); if (!u) { const [w, h, paint] = SHAPES[name], c = document.createElement("canvas"); c.width = w * SHARP; c.height = h * SHARP; const g = c.getContext("2d")!; g.translate(w, h); g.scale(SHARP, SHARP); g.lineJoin = g.lineCap = "round"; paint(g); urls.set(name, (u = c.toDataURL())); } return u; }

/** Sprites that are used again in every picture: put them in order, then done() hides the rest. */
export class Pile extends Container {
  private n = 0;
  constructor(private tex: Record<Mark, Texture>) { super(); }
  put(kind: Mark, x: number, y: number, size = 1, turn = 0, alpha = 1, wide = size) { const s = (this.children[this.n++] as Sprite | undefined) ?? this.addChild(new Sprite()); s.texture = this.tex[kind]; s.anchor.set(0.5); s.position.set(x, y); s.scale.set(wide / SHARP, size / SHARP); s.rotation = turn; s.alpha = alpha; s.tint = 0xffffff; s.visible = true; return s; }
  done() { for (let i = this.n; i < this.children.length; i++) this.children[i]!.visible = false; this.visible = this.n > 0; this.n = 0; }
}

/** What a raider had in the last picture, to see what is new. */
export interface MarkState { pile: Pile; stun: number; fire: boolean; tied: boolean }
const CUTS = [[-9, 0.5, -0.5], [10, 0.38, 0.6], [2, 0.62, -0.2], [-13, 0.3, 0.4], [14, 0.56, -0.7]] as const, PINS = [[-12, 0.42, 0.5], [11, 0.52, -0.45], [-3, 0.6, 0.1], [15, 0.32, -0.8], [-17, 0.28, 0.9]] as const;
/** Draws all marks of one raider into its pile. tall: its height in pixels. still: nothing moves. bits: small bits may fly. */
export function paintMarks(m: MarkState, f: FoeState, tall: number, time: number, dt: number, fx: Effects, still: boolean, bits: boolean, juice: string) {
  const p = m.pile, k = Math.max(0.75, Math.min(2.1, tall / 92)), t = still ? 0 : time, fire = f.burnTime > 0, stun = f.stun > 0, id = f.id * 1.7;
  // from the feet up: what holds it, what is stuck in it, what burns on it, and the stars above it
  if (f.slow > 0 && f.slowBy === "rope") p.put("rope", 0, -tall * 0.12, k * 0.74);
  if (f.slow > 0 && f.slowBy === "sand") p.put("sand", Math.sin(t * 5 + id) * 2, -5 * k, k * 0.85);
  if (f.slow > 0 && f.slowBy === "pin") for (const s of [-1, 1]) p.put("pin", s * 17 * k, -10 * k, k * 0.72, s * 0.35);
  if (f.nailed > 0) for (const s of [-1, 0, 1]) p.put("pin", s * 24 * k, -(s ? 14 : 6) * k, k, s * 0.45);
  if (f.tied > 0) { p.put("rope", 0, -tall * 0.4, k * 0.8); if (!m.tied) fx.spray("knot", f.x, f.y, "#ffffff", 3, tall * 0.4); }
  for (let i = 0; i < Math.min(5, f.pins); i++) { const [x, y, r] = PINS[i]!; p.put("pin", x * k, -tall * y, k * 0.6, r + Math.PI * 0.5 * Math.sign(-r)); }
  // darts in it, and it hangs its shoulders
  if (f.weakTime > 0) for (let i = 0; i < Math.min(5, f.weak); i++) { const [x, y, r] = PINS[i]!; p.put("prick", -x * 1.2 * k, -tall * (y + 0.08), k * 0.8, -r); }
  if (f.cutTime > 0) { for (let i = 0; i < Math.min(5, f.cuts); i++) { const [x, y, r] = CUTS[i]!; p.put("slash", x * k, -tall * y, k * 0.8, r); } if (bits && Math.random() < dt * 0.5 * f.cuts) fx.spray("drop", f.x, f.y, juice, 1, tall * 0.35); }
  if (f.soft > 0) p.put("soft", 0, -tall * 0.42, k * (0.72 + Math.sin(t * 8) * 0.08));
  if (fire) {
    for (let i = 0; i < 3; i++) { const s = [-1, 1, 0][i]!, q = t * 9 + id + i * 2.1; p.put(Math.floor(q) % 2 ? "flame" : "flame2", s * 19 * k, -tall * (i === 2 ? 0.7 : 0.3), k * (0.62 + Math.sin(q * 1.7) * 0.07), Math.sin(q) * 0.1, 0.95); }
    if (!m.fire) fx.glow(f.x, f.y, "#ff8a2c", 1.1 * k, tall * 0.4, 0.3); if (bits && Math.random() < dt * 5) fx.spray("ember", f.x, f.y, "#ffb04a", 1, tall * 0.7, -190);
  }
  if (stun) {
    const y = -tall * 0.9 - 4 * k, n = 3, half: [number, number, number][] = []; p.put("orbit", 0, y, k * 0.62, 0, 1);
    for (let i = 0; i < n; i++) { const a = t * 5.2 + (i / n) * Math.PI * 2; half.push([Math.cos(a) * 32 * k, y + Math.sin(a) * 10 * k, Math.sin(a)]); }
    for (const [x, sy, d] of half.sort((a, b) => a[2] - b[2])) p.put("dizzy", x, sy, k * (0.72 + d * 0.16), Math.sin(t * 7 + x * 0.05) * 0.25);
    if (m.stun <= 0) { fx.burst(f.x, f.y, "#ffd84a", 1.7 * k, tall * 0.8); fx.spray("star", f.x, f.y, "#ffd84a", 5, tall * 0.85); }
  }
  m.stun = f.stun; m.fire = fire; m.tied = f.tied > 0; p.done();
}
export const isMarked = (f: FoeState) => f.stun > 0 || f.slow > 0 || f.burnTime > 0 || f.cutTime > 0 || f.tied > 0 || f.soft > 0 || f.nailed > 0 || f.pins > 0 || f.weakTime > 0;
