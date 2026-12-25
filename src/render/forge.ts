import type { WeaponId } from "../content/weapons";
import { bow, body, BOW_PULL, dot, flat, gem, INK, line, mix, PLAIN, type Paint } from "./armor";
import { drawing, type Drawing } from "./shapes";

/** The weapons that belong to one region, drawn in code until the Art Lab has pictures of them (docs/ART_GUIDE.md). Like in armor.ts: the origin is the hand, blades stand up from it.
 *  part: the weapon itself, what the other hand holds, what hangs from it on a rope, or what is carried on the back. */
export type ForgePart = "weapon" | "shield" | "ball" | "spare";
type G = CanvasRenderingContext2D;
const STEEL = PLAIN("#d5d2c9", "#96918c", "#8f5f3a"), WOOD = PLAIN("#a5713f", "#7a4c2a", "#8f5f3a", "#8d969c"), STONE = PLAIN("#a39a8e", "#746b62", "#8f5f3a"), CLAY = PLAIN("#c9713f", "#8f4a28", "#8f5f3a", "#e2bd7c");
const shade = (g: G, color: string, y0 = -160, y1 = 90) => flat(g, `M0 ${y0} L60 ${y0} L60 ${y1} L0 ${y1} Z`, color);
/** Grip, pommel and a guard that slopes down like a roof. */
function hilt(g: G, q: Paint, long = 17, wide = 14) {
  body(g, `M-3.200 0 L3.200 0 L3.600 ${long} L-3.600 ${long} Z`, q.a, () => { for (let y = 5; y < long; y += 6) line(g, `M-6 ${y + 1} L6 ${y - 1}`, q.cd, 2.3); }, 5);
  body(g, `M${-wide} 6 L-5 -8 L5 -8 L${wide} 6 L5 1 L-5 1 Z`, q.t, () => flat(g, "M1 -20 L30 -20 L30 20 L1 20 Z", q.td), 4.5); dot(g, 0, long + 2, 4, q.t, 2.4); gem(g, q, 0, -3, 3.4);
}
/** A pole with two bands, from y0 (top) to y1. */
const pole = (g: G, q: Paint, y0: number, y1: number, w = 3.2) => body(g, `M${-w} ${y1} L${-w} ${y0} L${w} ${y0} L${w} ${y1} Z`, q.a, () => { line(g, `M${w - 1} ${y1} L${w - 1} ${y0}`, q.cd, 2.4); for (const y of [4, 11]) line(g, `M-8 ${y} L8 ${y - 3}`, q.t, 2.6); }, 5);
const bolt = (g: G, x0: number, y0: number, x1: number, y1: number) => { const a = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(a), s = Math.sin(a), at = (d: number, w: number) => `${x1 + c * d - s * w} ${y1 + s * d + c * w}`; line(g, `M${x0} ${y0} L${x1} ${y1}`, INK, 6); line(g, `M${x0} ${y0} L${x1} ${y1}`, "#fff3b0", 2.6); body(g, `M${at(-2, -5)} L${at(9, 0)} L${at(-2, 5)} Z`, "#ffffff", undefined, 3.5); };

const jar = (g: G, q: Paint, r: number, y: number) => {
  body(g, `M${-r * 0.45} ${y - r * 1.05} L${r * 0.45} ${y - r * 1.05} Q${r * 1.25} ${y - r * 0.6} ${r} ${y + r * 0.25} Q${r * 0.7} ${y + r} 0 ${y + r} Q${-r * 0.7} ${y + r} ${-r} ${y + r * 0.25} Q${-r * 1.25} ${y - r * 0.6} ${-r * 0.45} ${y - r * 1.05} Z`, q.m, () => { shade(g, q.md); line(g, `M${-r * 1.3} ${y} Q0 ${y + r * 0.4} ${r * 1.3} ${y}`, q.t, 4); line(g, `M${-r * 0.6} ${y - r * 0.5} Q${-r * 0.85} ${y - r * 0.1} ${-r * 0.6} ${y + r * 0.3}`, q.ml, 2.6); }, 5);
};
const millstone = (g: G, q: Paint, r: number, y: number) => {
  dot(g, 0, y, r, q.m, 3); g.save(); g.beginPath(); g.arc(0, y, r, 0, 7); g.clip(); flat(g, `M${r * 0.3} ${y - r} Q${r * 0.6} ${y} ${-r * 0.2} ${y + r} L${r} ${y + r} L${r} ${y - r} Z`, q.md);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; line(g, `M${Math.cos(a) * r * 0.42} ${y + Math.sin(a) * r * 0.42} L${Math.cos(a + 0.3) * r * 0.92} ${y + Math.sin(a + 0.3) * r * 0.92}`, mix(q.md, INK, 0.35), 2.4); } g.restore(); dot(g, 0, y, r * 0.27, q.t, 2.4); dot(g, 0, y, r * 0.12, INK, 0);
};
/** A trap that stands open: a ring seen from the side, with teeth that point up, and a plate in the middle. */
const snap = (g: G, q: Paint, r: number, y: number) => {
  const flatten = 0.5, ring = (from: number, to: number) => { for (const [w, c] of [[11, INK], [5.5, q.m]] as const) { g.beginPath(); g.ellipse(0, y, r, r * flatten, 0, from, to); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } };
  const teeth = (from: number, to: number) => { for (let i = 0; i <= 4; i++) { const a = from + ((i + 0.5) / 5) * (to - from), x = Math.cos(a) * r, v = y + Math.sin(a) * r * flatten; body(g, `M${x - 4.5} ${v} L${x * 0.9} ${v - 14} L${x + 4.5} ${v} Z`, q.ml, undefined, 3.4); } };
  teeth(Math.PI, Math.PI * 2); ring(Math.PI, Math.PI * 2); g.beginPath(); g.ellipse(0, y, 7, 4.5, 0, 0, 7); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = q.c; g.fill(); teeth(Math.PI, 0); ring(0, Math.PI);
  for (const x of [-r, r]) { line(g, `M${x - 4} ${y} L${x + 4} ${y}`, INK, 13); line(g, `M${x - 3} ${y} L${x + 3} ${y}`, q.t, 7); }
};
/** Crossbows that lie flat in the hand and point to the right: with a box of bolts on top, or with five bolts side by side. */
function crossbows(q: Paint, drawn: boolean, fan: boolean): Drawing {
  const x = fan ? 18 : 26, r = fan ? 38 : 27, pull = drawn ? -12 : 12;
  return drawing(130, 56, 56, g => {
    line(g, `M${x - 8} ${-r} L${pull} -2 L${x - 8} ${r}`, INK, 4); line(g, `M${x - 8} ${-r} L${pull} -2 L${x - 8} ${r}`, "#fff6dc", 1.8);
    const limb = fan ? `M${x - 10} ${-r} Q${x + 16} ${-r * 0.45} ${x + 4} 0 Q${x + 16} ${r * 0.45} ${x - 10} ${r}` : `M${x - 8} ${-r} Q${x + 10} ${-r * 0.5} ${x + 4} 0 Q${x + 10} ${r * 0.5} ${x - 8} ${r}`; line(g, limb, INK, 14); line(g, limb, q.m, 8); line(g, limb, q.ml, 1.8);
    if (fan) for (const a of drawn ? [-0.5, -0.25, 0, 0.25, 0.5] : [-0.5, 0.5]) bolt(g, 6, -2 + a * 16, 40 * Math.cos(a), -2 + 46 * Math.sin(a));
    body(g, fan ? "M-34 -6 L16 -6 L34 -15 L34 13 L16 5 L-14 6 Q-24 7 -34 14 Z" : "M-34 -5 L30 -5 L30 5 L-14 6 Q-24 7 -34 14 Z", q.a, () => line(g, "M-40 5 L40 5", q.cd, 3.5), 5); body(g, "M-6 5 L2 5 L0 15 L-7 15 Z", q.t, undefined, 4);
    if (!fan) { body(g, "M-14 -30 L14 -30 L16 -5 L-12 -5 Z", q.m, () => { shade(g, q.md); for (const y of [-24, -18, -12]) line(g, `M-16 ${y} L18 ${y}`, q.cd, 2.4); }, 5); body(g, "M-17 -35 L17 -35 L17 -28 L-17 -28 Z", q.t, undefined, 4); if (drawn) bolt(g, 14, -2, 38, -2); }
    gem(g, q, -22, 1, 3.5);
  }, 2);
}
/** Bows of their own: as tall as a man, or wound with cord. */
function bows(q: Paint, drawn: boolean, cord: boolean): Drawing {
  if (!cord) return drawing(120, 86, 86, g => {
    const y = drawn ? 70 : 76, e = drawn ? -14 : -8, d = `M${e} ${-y} Q${e + 26} ${-y * 0.55} 5 -10 L5 10 Q${e + 26} ${y * 0.55} ${e} ${y}`, s = `M${e} ${-y} L${drawn ? -BOW_PULL : e} 0 L${e} ${y}`;
    line(g, s, INK, 4); line(g, s, "#fff6dc", 1.8); line(g, d, INK, 15); line(g, d, q.m, 9); g.save(); g.translate(2, 0); line(g, d, q.md, 3); g.restore(); g.save(); g.translate(-2, 0); line(g, d, q.ml, 1.8); g.restore();
    for (const k of [-1, 1]) for (const f of [0.35, 0.62]) { const px = e + (f < 0.5 ? 15 : 13.5); line(g, `M${px - 9} ${k * y * f} L${px + 9} ${k * y * (f + 0.03)}`, INK, 9); line(g, `M${px - 7} ${k * y * f} L${px + 7} ${k * y * (f + 0.03)}`, q.t, 4.5); }
    body(g, "M-2 -13 L9.500 -13 L9.500 13 L-2 13 Z", q.a, () => line(g, "M-6 -6 L14 -6 M-6 0 L14 0 M-6 6 L14 6", q.cd, 2.4), 4.5); gem(g, q, 4, -18, 3.8);
    if (drawn) bolt(g, -BOW_PULL, 0, 34, 0);
  }, 2);
  const under = bow(q, 1, drawn);
  return drawing(120, 74, 74, g => {
    g.drawImage(under.canvas, (-under.canvas.width * under.ax) / under.scale, (-under.canvas.height * under.ay) / under.scale, under.canvas.width / under.scale, under.canvas.height / under.scale);
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const y = k * (17 + i * 5); line(g, `M0 ${y - 2} L13 ${y + 2}`, INK, 6.5); line(g, `M0 ${y - 2} L13 ${y + 2}`, "#f0dcae", 3); }
    for (const [w, c] of [[7, INK], [3.4, "#f0dcae"]] as const) { line(g, "M6 14 Q20 26 12 38 Q4 48 14 56", c, w); g.beginPath(); g.ellipse(16, 30, 8, 6, 0.4, 0, 7); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  }, 2);
}

/** null: not one of these types, or it has no such part. */
export function forged(t: WeaponId, p: Paint | null, n: number, part: ForgePart = "weapon", drawn = false): Drawing | null {
  if (part === "shield") {
    if (t === "buckler") { const q = p ?? STEEL, r = 16 + (n % 3); return drawing(56, 28, 28, g => { dot(g, 0, 0, r, q.t, 3); dot(g, 0, 0, r - 4.5, q.m, 1.5); g.save(); g.beginPath(); g.arc(0, 0, r - 4.5, 0, 7); g.clip(); flat(g, "M4 -30 Q9 0 1 30 L30 30 L30 -30 Z", q.md); g.restore(); dot(g, 0, 0, 6.5, q.c, 2.5); gem(g, q, 0, 0, 3.6); }, 2); }
    // a cloth over the arm
    if (t === "cape") { const q = p ?? STEEL; return drawing(80, 22, 66, g => {
      body(g, "M-17 -10 Q0 -20 18 -9 Q27 14 20 36 Q26 46 17 56 Q9 48 3 58 Q-5 48 -13 55 Q-21 44 -17 32 Q-24 10 -17 -10 Z", q.c, () => { flat(g, "M5 -30 Q14 10 4 70 L50 70 L50 -30 Z", q.cd); line(g, "M-9 -8 Q-14 16 -9 46 M10 -8 Q17 18 11 44", q.cd, 2.6); line(g, "M-22 42 Q-8 36 3 45 Q14 36 26 42", q.t, 3.4); }, 5); line(g, "M-15 -10 Q0 -18 16 -9", INK, 8); line(g, "M-15 -10 Q0 -18 16 -9", q.t, 4); gem(g, q, 0, -13, 3.2);
    }, 2); }
    if (t !== "tower") return null; const q = p ?? WOOD, w = 23 + (n % 3) * 1.5;
    return drawing(74, 58, 52, g => {
      body(g, `M${-w} -44 Q0 -56 ${w} -44 L${w} 38 Q0 50 ${-w} 38 Z`, q.m, () => { flat(g, "M4 -70 Q14 0 2 70 L60 70 L60 -70 Z", q.md); flat(g, "M-9 -70 L9 -70 L9 70 L-9 70 Z", q.c); flat(g, "M3 -70 L9 -70 L9 70 L3 70 Z", q.cd); line(g, "M-9 -70 L-9 70 M9 -70 L9 70", INK, 2.6); line(g, `M${-w + 6} -36 L${-w + 6} 26`, q.ml, 3); if (q.own) for (const y of [-26, 22]) line(g, `M-40 ${y} L40 ${y} M-16 ${y} L-16 ${y + 14} M18 ${y - 14} L18 ${y}`, mix(q.md, INK, 0.4), 2.6); }, 6);
      line(g, `M${-w + 1} -40 Q0 -51 ${w - 1} -40 M${-w + 1} 34 Q0 45 ${w - 1} 34`, INK, 8); line(g, `M${-w + 1} -40 Q0 -51 ${w - 1} -40 M${-w + 1} 34 Q0 45 ${w - 1} 34`, q.t, 4.4); dot(g, 0, -3, 9, q.t, 3); gem(g, q, 0, -3, 4.5);
    }, 2);
  }
  if (part === "ball") {
    // three arms that bend back
    if (t === "hook") { const q = p ?? STEEL; return drawing(80, 6, 84, g => {
      const rope = "M0 0 Q9 12 0 24 Q-7 32 0 40"; line(g, rope, INK, 8); line(g, rope, q.own ? "#8fe0d0" : "#f0dcae", 4); dot(g, 0, 40, 4.5, q.t, 2.4);
      for (const s of [-1, 1]) { const d = `M0 66 Q${s * 6} 78 ${s * 17} 72 Q${s * 24} 66 ${s * 21} 53`; line(g, d, INK, 12); line(g, d, q.m, 6.5); body(g, `M${s * 21} 44 L${s * 28} 57 L${s * 14} 56 Z`, q.m, undefined, 4); } line(g, "M0 42 L0 74", INK, 12); line(g, "M0 42 L0 74", q.m, 6.5); line(g, "M-2 46 L-2 70", q.ml, 1.8);
    }, 2); }
    if (t !== "dart") return null; const q = p ?? STEEL;
    return drawing(50, 6, 84, g => {
      const rope = "M0 0 Q9 12 0 24 Q-7 34 0 44"; line(g, rope, INK, 7.5); line(g, rope, q.own ? "#ffd35c" : "#f0dcae", 3.6); dot(g, 0, 44, 4.5, q.t, 2.4);
      body(g, "M-4 46 L4 46 L9 56 L0 78 L-9 56 Z", q.m, () => { flat(g, "M0 40 L20 40 L20 90 L0 90 Z", q.md); line(g, "M-4 54 L-1.500 68", q.ml, 2); }, 4.5); body(g, "M-2 42 L-13 38 L-10 48 L-15 54 L-3 50 Z", q.c, undefined, 3.5); if (q.own) body(g, "M2 42 L13 38 L10 48 L15 54 L3 50 Z", q.c, undefined, 3.5);
    }, 2);
  }
  if (part === "spare") {
    if (t === "sheath") { const q = p ?? STEEL; return drawing(60, 50, 60, g => { body(g, "M-6 -36 Q-9 10 6 52 L13 49 Q3 10 7 -36 Z", q.c, () => { flat(g, "M2 -50 L30 -50 L30 60 L8 60 Z", q.cd); }, 5); body(g, "M-8 -40 L8 -40 L7.500 -30 L-8 -30 Z", q.t, undefined, 4); line(g, "M-9 -10 L8 -12", INK, 8); line(g, "M-8 -10 L7 -12", q.t, 3.6); }, 2); }
    if (t === "traps") { const q = p ?? STEEL; return drawing(70, 40, 40, g => snap(g, q, 20, 6), 2); }
    if (t === "jars") { const q = p ?? CLAY; return drawing(70, 40, 40, g => { jar(g, q, 13, -8); g.translate(10, 14); jar(g, q, 12, 0); }, 2); }
    if (t === "millstone") { const q = p ?? STONE; return drawing(70, 40, 40, g => millstone(g, q, 21, 4), 2); }
    return null;
  }
  switch (t) {
    // a thin blade in long waves
    case "ribbon": { const q = p ?? STEEL, w = [8, 9, 8, 9, 11, 8, 9, 11][n]!; return drawing(100, 122, 26, g => {
      const d = q.own ? "M0 -4 Q-26 -26 0 -48 Q26 -68 2 -88 Q-14 -102 10 -114" : "M0 -4 Q-17 -26 0 -48 Q17 -70 2 -90 Q-6 -102 6 -112"; line(g, d, INK, w + 6); line(g, d, q.m, w); g.save(); g.translate(1.8, 0); line(g, d, q.md, w * 0.35); g.restore(); g.save(); g.translate(-1.8, 0); line(g, d, q.ml, 1.8); g.restore(); hilt(g, q, 17, 12);
    }, 2); }
    // a narrow point behind a round cup
    case "needle": { const q = p ?? STEEL, l = 104 + (n % 4) * 2; return drawing(70, 120, 30, g => {
      body(g, `M-4.500 -8 L-2 ${-l + 12} L0 ${-l} L2 ${-l + 12} L4.500 -8 Z`, q.m, () => { shade(g, q.md); line(g, `M-1.500 -14 L-0.800 ${-l * 0.8}`, q.ml, 1.6); if (q.own) for (let y = -20; y > -l; y -= 16) flat(g, `M-9 ${y} L9 ${y} L9 ${y - 7} L-9 ${y - 7} Z`, "#3a3230"); }, 5); hilt(g, q, 19, 8);
      body(g, "M-15 -4 Q-14 -17 0 -18 Q14 -17 15 -4 Q0 4 -15 -4 Z", q.t, () => { shade(g, q.td); line(g, "M-9 -8 Q-6 -13 0 -14", "#ffffff", 2); }, 4.5); gem(g, q, 0, -9, 3.6);
    }, 2); }
    case "buckler": { const q = p ?? STEEL, w = [7, 8, 7, 8, 10, 7, 8.5, 10][n]!; return drawing(70, 90, 26, g => {
      body(g, `M${-w * 0.8} -4 Q${-w * 0.5} -34 ${-w * 1.2} -54 L0 -80 L${w * 1.2} -54 Q${w * 0.5} -34 ${w * 0.8} -4 Z`, q.m, () => { shade(g, q.md); line(g, "M0 -10 L0 -56", mix(q.md, INK, 0.25), 2.6); line(g, `M${-w * 0.5} -12 L${-w * 0.45} -52`, q.ml, 2.2); }); hilt(g, q, 16, 12);
    }, 2); }
    // long handle, slender blade with one edge
    case "sheath": { const q = p ?? STEEL; return drawing(80, 112, 38, g => {
      body(g, "M-5 -6 Q-6 -52 8 -98 Q13 -58 6 -6 Z", q.m, () => { line(g, "M6 0 Q12 -50 10 -100", q.md, 6); line(g, "M-2 -12 Q-2 -50 6 -82", q.ml, 2.4); if (q.own) line(g, "M1 -10 Q3 -50 8 -88", "#ffb03a", 2.6); });
      body(g, "M-3.600 -2 L3.600 -2 L4 29 L-4 29 Z", q.a, () => { for (let y = 3; y < 30; y += 7) line(g, `M-6 ${y} L6 ${y + 6} M6 ${y} L-6 ${y + 6}`, q.t, 1.8); }, 5); body(g, "M-10 -9 L10 -9 L10 -2 L-10 -2 Z", q.t, undefined, 4); dot(g, 0, 31, 4, q.t, 2.4); gem(g, q, 0, -5, 3);
    }, 2); }
    case "repeater": return crossbows(p ?? WOOD, drawn, false); case "fan": return crossbows(p ?? WOOD, drawn, true);
    case "greatbow": return bows(p ?? WOOD, drawn, false); case "cord": return bows(p ?? WOOD, drawn, true);
    // a long point on one side, a flat edge on the other
    case "pick": { const q = p ?? STEEL, k = [0, 1, 0, 2, 4, 0, 2, 4][n]!; return drawing(130, 104, 26, g => {
      pole(g, q, -78, 20, 4); dot(g, 0, 20, 5, q.t, 2.6);
      body(g, `M-4 ${-76 - k} Q34 ${-76 - k} 52 -44 Q26 -58 4 ${-56 + k} L-14 ${-56 + k} L-36 -48 L-40 -64 L-16 ${-74 - k} Z`, q.m, () => { flat(g, "M-60 -62 Q10 -68 60 -40 L60 -20 L-60 -20 Z", q.md); line(g, "M-32 -63 L-10 -70 Q22 -70 38 -56", q.ml, 3); if (q.own) line(g, "M-24 -58 L-16 -64 L-10 -58 M14 -66 L20 -58 L28 -62", "#ff9a3c", 3); });
      body(g, "M-8 -82 L8 -82 L8 -50 L-8 -50 Z", q.t, () => shade(g, q.td), 4.5); gem(g, q, 0, -66, 4.5);
    }, 2); }
    // a block of stone around the hand
    case "fists": { const q = p ?? STONE, r = [15, 16, 15, 17, 19, 15, 17, 19][n]!; return drawing(70, 40, 24, g => {
      body(g, `M${-r} 10 L${-r - 1} ${-r} L${-r * 0.6} ${-r - 9} L${r * 0.6} ${-r - 9} L${r + 1} ${-r} L${r} 10 L${r * 0.5} 16 L${-r * 0.5} 16 Z`, q.m, () => { shade(g, q.md); for (const x of [-0.42, 0, 0.42]) line(g, `M${x * r} -60 L${x * r} ${-r + 3}`, INK, 2.8); line(g, `M${-r + 4} ${-r + 2} L${-r + 4} 4`, q.ml, 3); if (q.own) line(g, `M-20 -4 L-6 -9 L2 -1 L20 -6`, "#ff9a3c", 3); }); line(g, `M${-r} 8 L${r} 8`, INK, 8); line(g, `M${-r + 1} 8 L${r - 1} 8`, q.t, 4); gem(g, q, 0, -5, 4);
    }, 2); }
    // a trunk with an iron head and bands
    case "ram": { const q = p ?? STEEL, w = [10, 11, 10, 11, 13, 10, 11, 13][n]!, bark = q.own ? "#8a4a24" : "#a5713f"; return drawing(80, 104, 56, g => {
      body(g, `M${-w} 48 L${-w} -72 L${w} -72 L${w} 48 Q0 54 ${-w} 48 Z`, bark, () => { shade(g, mix(bark, "#1c0f1e", 0.32)); for (const x of [-0.5, 0.35]) line(g, `M${x * w} 60 L${x * w} -80`, mix(bark, "#1c0f1e", 0.45), 2); }); for (const y of [-50, 20]) { line(g, `M${-w - 1} ${y} L${w + 1} ${y}`, INK, 11); line(g, `M${-w - 1} ${y} L${w + 1} ${y}`, q.t, 6); }
      body(g, `M${-w - 5} -66 L${-w - 5} -84 Q${-w} -97 0 -97 Q${w} -97 ${w + 5} -84 L${w + 5} -66 Z`, q.m, () => { shade(g, q.md); line(g, `M${-w} -72 L${-w} -84`, q.ml, 3.4); if (q.own) line(g, "M-30 -76 L30 -76", q.t, 4); }); gem(g, q, 0, -82, 5);
      for (const y of [-14, -2]) { line(g, `M${-w - 1} ${y + 2} L${w + 1} ${y - 2}`, INK, 7); line(g, `M${-w - 1} ${y + 2} L${w + 1} ${y - 2}`, "#f0dcae", 3.4); }
    }, 2); }
    case "millstone": { const q = p ?? STONE; return drawing(70, 60, 30, g => millstone(g, q, 23, -14), 2); }
    case "standard": { const q = p ?? STEEL; return drawing(130, 138, 54, g => {
      const cloth = q.own ? "#c8372f" : q.c, dark = mix(cloth, "#1c0f1e", 0.3); body(g, "M2 -104 Q22 -112 40 -102 Q50 -97 58 -102 L52 -84 L58 -64 Q46 -58 36 -64 Q20 -72 2 -64 Z", cloth, () => { flat(g, "M-4 -78 Q20 -86 38 -77 Q50 -72 62 -78 L62 -50 L-4 -50 Z", dark); line(g, "M0 -98 Q22 -106 40 -96 Q50 -91 60 -96", q.t, 3.4); dot(g, 24, -86, 6, q.own ? "#ffd35c" : "#f0e2bd", 2); }, 5);
      pole(g, q, -106, 50); body(g, "M0 -134 Q10 -120 6 -106 L-6 -106 Q-10 -120 0 -134 Z", q.m, () => shade(g, q.md), 4.5); body(g, "M-5 -110 L5 -110 L4.500 -102 L-4.500 -102 Z", q.t, undefined, 4); gem(g, q, 0, -106, 3.4);
    }, 2); }
    // held in the middle, a water jar at each end
    case "waterpole": { const q = p ?? CLAY; return drawing(80, 92, 92, g => { pole(g, q, -56, 56); for (const s of [1, -1]) { g.save(); if (s < 0) g.rotate(Math.PI); jar(g, q, 17, -66); body(g, "M-10 -88 L10 -88 L9 -82 L-9 -82 Z", "#6fdcf0", undefined, 3.5); line(g, "M-6 -52 L6 -52", INK, 8); line(g, "M-5 -52 L5 -52", q.t, 4); g.restore(); } gem(g, q, 0, -24, 3.4); }, 2); }
    case "net": { const q = p ?? STEEL; return drawing(100, 118, 54, g => {
      pole(g, q, -78, 50, 3); body(g, "M0 -112 Q10 -94 8 -80 L-8 -80 Q-10 -94 0 -112 Z", q.m, () => { shade(g, q.md); line(g, "M-3 -84 L-2 -100", q.ml, 2.2); }, 5); body(g, "M-5 -82 L5 -82 L4.500 -70 L-4.500 -70 Z", q.t, undefined, 4);
      const rope = q.own ? "#8fe0d0" : "#f0dcae", d = "M0 -58 Q34 -58 36 -30 Q36 -4 20 4 Q14 -20 0 -34 Z"; body(g, d, mix(rope, "#1c0f1e", 0.55), () => { for (let i = -3; i < 8; i++) line(g, `M${i * 9 - 10} -64 L${i * 9 + 24} 10 M${i * 9 + 24} -64 L${i * 9 - 10} 10`, rope, 2); }, 5); for (const [x, y] of [[37, -28], [30, -8], [20, 5]] as const) dot(g, x, y, 3.6, q.m, 2.2); gem(g, q, 0, -76, 3.2);
    }, 2); }
    case "tower": { const q = p ?? WOOD; return drawing(50, 54, 24, g => { body(g, "M-4 -4 L-5.500 -44 Q0 -50 5.500 -44 L4 -4 Z", q.a, () => { line(g, "M4 0 L5 -50", q.cd, 3); line(g, "M-9 -36 L9 -36 M-9 -26 L9 -26", q.t, 4); }, 5); body(g, "M-3.200 -4 L3.200 -4 L3.600 14 L-3.600 14 Z", q.cd, undefined, 5); dot(g, 0, 15, 4, q.t, 2.4); }, 2); }
    // a lamp of glass and brass that hangs from a bent pole
    case "lantern": { const q = p ?? WOOD; return drawing(110, 128, 54, g => {
      const d = "M0 -78 Q0 -112 18 -112 Q30 -111 29 -100"; pole(g, q, -80, 50); line(g, d, INK, 12); line(g, d, q.a, 6.5); body(g, "M-5 -84 L5 -84 L5 -74 L-5 -74 Z", q.t, undefined, 4);
      g.save(); g.translate(29, -98); body(g, "M-5 0 L5 0 L12 9 L-12 9 Z", q.t, () => flat(g, "M1 -5 L20 -5 L20 12 L3 12 Z", q.td), 4); body(g, "M-10 9 L10 9 L13 33 L-13 33 Z", q.own ? "#8fe6ff" : "#ffd35c", () => { flat(g, "M-3 33 Q-8 24 0 13 Q8 24 3 33 Z", "#ffffff"); line(g, "M-5 7 L-7 35 M5 7 L7 35", q.td, 2.6); }, 4); body(g, "M-14 33 L14 33 L11 40 L-11 40 Z", q.t, undefined, 4); g.restore();
    }, 2); }
    case "cape": { const q = p ?? STEEL, w = [7, 8, 7, 8, 10, 7, 8, 10][n]!; return drawing(80, 104, 26, g => {
      body(g, `M${-w * 0.7} -6 Q${-w - 4} -50 ${w * 1.6} -94 Q${w * 1.9} -50 ${w} -6 Z`, q.m, () => { line(g, `M${w} -4 Q${w * 1.9} -50 ${w * 1.7} -92`, q.md, 6); line(g, `M${-w * 0.3} -12 Q${-w * 0.7} -48 ${w * 0.8} -76`, q.ml, 2.4); }); hilt(g, q, 16, 12);
    }, 2); }
    // a long reed with bands and a mouthpiece at the hand
    case "blowpipe": { const q = p ?? WOOD; return drawing(60, 118, 24, g => {
      body(g, "M-5 14 L-4.500 -108 L4.500 -108 L5 14 Z", q.own ? q.m : "#d9b06a", () => { flat(g, "M1 -130 L20 -130 L20 30 L1 30 Z", q.own ? q.md : "#a87a3e"); line(g, "M-2.500 -100 L-2.500 4", "#fff0c4", 1.8); }, 5); for (const y of [-92, -58, -24]) { line(g, `M-6 ${y} L6 ${y}`, INK, 9.5); line(g, `M-6 ${y} L6 ${y}`, q.c, 5); }
      body(g, "M-8 12 L8 12 L10 20 L-10 20 Z", q.t, undefined, 4); body(g, "M-6 -114 L6 -114 L6 -106 L-6 -106 Z", q.t, undefined, 4); body(g, "M5 -60 Q18 -54 14 -38 Q9 -46 4 -48 Z", q.c, undefined, 3.5);
    }, 2); }
    case "hook": return forged("dart", p, n, "weapon", drawn);
    // a block of iron that glows on the side that strikes
    case "forge": { const q = p ?? STEEL, k = [0, 1, 0, 2, 5, 0, 2, 5][n]!; return drawing(120, 108, 28, g => {
      pole(g, q, -66, 20, 4); dot(g, 0, 21, 5, q.t, 2.6);
      body(g, `M-30 ${-94 - k} L26 ${-94 - k} L34 ${-88 - k} L34 ${-58 + k} L26 ${-54 + k} L-30 ${-54 + k} Z`, q.m, () => { flat(g, "M-50 -72 L50 -72 L50 -40 L-50 -40 Z", q.md); line(g, `M-24 ${-88 - k} L8 ${-88 - k}`, q.ml, 3); flat(g, "M14 -120 L60 -120 L60 -30 L14 -30 Z", "#ff7a2c"); flat(g, "M23 -120 L60 -120 L60 -30 L23 -30 Z", "#ffd35c"); }, 6);
      line(g, `M-18 ${-93 - k} L-18 ${-55 + k}`, INK, 9); line(g, `M-18 ${-92 - k} L-18 ${-56 + k}`, q.t, 4.6); gem(g, q, -2, -74, 4.5);
    }, 2); }
    // a column with grooves, held by its narrow foot
    case "pillar": { const q = p ?? STONE, w = [13, 14, 13, 14, 17, 13, 14, 17][n]!; return drawing(90, 124, 40, g => {
      body(g, `M-5 34 L-6 2 L6 2 L5 34 Z`, q.a, () => { for (let y = 6; y < 34; y += 7) line(g, `M-8 ${y + 2} L8 ${y - 2}`, q.cd, 2.6); }, 5); body(g, `M${-w} -2 L${-w + 1} -94 L${w - 1} -94 L${w} -2 Z`, q.m, () => { flat(g, "M4 -120 L40 -120 L40 20 L4 20 Z", q.md); for (const x of [-0.45, 0.05, 0.5]) line(g, `M${x * w} -90 L${x * w} -6`, mix(q.md, INK, 0.35), 2.6); if (q.own) line(g, "M-14 -30 L-4 -42 L2 -34 L16 -50", "#ff9a3c", 3); }, 6);
      for (const [y, h] of [[-108, 15], [-10, 12]] as const) body(g, `M${-w - 7} ${y} L${w + 7} ${y} L${w + 5} ${y + h} L${-w - 5} ${y + h} Z`, q.m, () => { shade(g, q.md); line(g, `M${-w - 3} ${y + 4} L-2 ${y + 4}`, q.ml, 2.6); }, 5); line(g, `M${-w} -50 L${w} -50`, INK, 9); line(g, `M${-w} -50 L${w} -50`, q.t, 4.6); gem(g, q, 0, -50, 4);
    }, 2); }
    // folds of cloth between ribs, open like half a wheel
    case "gust": { const q = p ?? STEEL, r = 74, at = (a: number, d: number) => `${Math.sin(a) * d} ${-Math.cos(a) * d}`; return drawing(170, 92, 28, g => {
      const N = 8, A = 1.05; body(g, `M${at(-A, 20)} ${Array.from({ length: N * 2 + 1 }, (_, i) => `L${at(-A + (i / (N * 2)) * A * 2, i % 2 ? r + 4 : r - 3)}`).join(" ")} L${at(A, 20)} Q0 -26 ${at(-A, 20)} Z`, q.c, () => { for (let i = 0; i < N; i++) { const a = -A + ((i + 0.5) / N) * A * 2, b = a + A / N; flat(g, `M${at(a, 10)} L${at(a, r + 12)} L${at(b, r + 12)} L${at(b, 10)} Z`, q.cd); } for (const [w, c] of [[9, q.t]] as const) { g.beginPath(); g.arc(0, 0, r - 14, -Math.PI / 2 - A, -Math.PI / 2 + A); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }, 5);
      for (let i = 0; i <= 4; i++) { const a = -A + (i / 4) * A * 2; line(g, `M0 4 L${at(a, r - 2)}`, INK, i % 4 ? 5.5 : 10); line(g, `M0 4 L${at(a, r - 2)}`, i % 4 ? q.a : q.m, i % 4 ? 2.4 : 5.5); } body(g, "M-5 0 L5 0 L4 22 L-4 22 Z", q.a, () => line(g, "M-8 8 L8 6 M-8 15 L8 13", q.cd, 2.4), 5); dot(g, 0, 0, 6.5, q.t, 2.6); gem(g, q, 0, 0, 3);
    }, 2); }
    // tips that bend far back, for shooting straight up
    case "skybow": { const q = p ?? WOOD; return drawing(120, 84, 84, g => {
      const y = drawn ? 58 : 64, e = drawn ? -18 : -10, s = `M${e} ${-y} L${drawn ? -BOW_PULL : e} 0 L${e} ${y}`, d = `M${e + 20} ${-y - 13} Q${e + 2} ${-y - 14} ${e} ${-y} Q${e - 2} ${-y * 0.72} ${14} ${-y * 0.45} Q19 -20 4 -8 L4 8 Q19 20 ${14} ${y * 0.45} Q${e - 2} ${y * 0.72} ${e} ${y} Q${e + 2} ${y + 14} ${e + 20} ${y + 13}`;
      line(g, s, INK, 4); line(g, s, "#fff6dc", 1.8); line(g, d, INK, 14); line(g, d, q.m, 8.5); g.save(); g.translate(-2, 0); line(g, d, q.ml, 1.8); g.restore();
      for (const k of [-1, 1]) { dot(g, e + 20, k * (y + 13), 5, "#e9f4fb", 2.6); line(g, `M4 ${k * 27} L24 ${k * 31}`, INK, 8.5); line(g, `M5 ${k * 27} L23 ${k * 31}`, "#6fb7e6", 4.4); } body(g, "M-3 -13 L9 -13 L9 13 L-3 13 Z", q.a, () => line(g, "M-6 -6 L14 -6 M-6 0 L14 0 M-6 6 L14 6", q.cd, 2.4), 4.5); if (drawn) bolt(g, -BOW_PULL, 0, 34, 0);
    }, 2); }
    case "traps": { const q = p ?? STEEL; return drawing(70, 60, 30, g => snap(g, q, 22, -8), 2); }
    // round, with a rim that is ground sharp and a strap in the middle
    case "disc": { const q = p ?? STEEL, r = 27 + (n % 3); return drawing(80, 70, 30, g => { dot(g, 0, -16, r, q.ml, 3.4); dot(g, 0, -16, r - 6, q.c, 2.4); g.save(); g.beginPath(); g.arc(0, -16, r - 6, 0, 7); g.clip(); flat(g, "M-7 -60 L7 -60 L7 30 L-7 30 Z", q.m); flat(g, "M8 -60 Q22 -16 6 30 L50 30 L50 -60 Z", q.cd); line(g, "M-7.500 -60 L-7.500 30 M7.500 -60 L7.500 30", INK, 2.8); g.restore(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39; dot(g, Math.cos(a) * (r - 3), -16 + Math.sin(a) * (r - 3), 2.4, q.t, 1.4); } body(g, "M0 -26 L8 -16 L0 -6 L-8 -16 Z", q.t, undefined, 4); }, 2); }
    // the rope in the hand, wound up
    case "dart": { const q = p ?? STEEL; return drawing(60, 48, 24, g => { const rope = q.own ? "#ffd35c" : "#f0dcae"; for (const [w, c] of [[8, INK], [3.8, rope]] as const) { for (const x of [-4, 3]) { g.beginPath(); g.ellipse(x, 2, 10, 14, 0.2, 0, 7); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } line(g, "M0 -10 L0 -34", c, w); } line(g, "M-9 0 L9 0", INK, 9); line(g, "M-8 0 L8 0", q.t, 4.6); gem(g, q, 0, 0, 3); }, 2); }
    // a broad point in front of the fist, held by a bar
    case "claws": { const q = p ?? STEEL, w = [10, 11, 10, 11, 14, 10, 11, 13][n]!; return drawing(60, 62, 22, g => {
      for (const x of [-1, 1]) line(g, `M${x * 9} 12 L${x * 8} -14`, INK, 8.5); for (const x of [-1, 1]) line(g, `M${x * 9} 12 L${x * 8} -14`, q.t, 4); line(g, "M-8 0 L8 0", INK, 9); line(g, "M-8 0 L8 0", q.a, 4.6);
      body(g, `M${-w} -12 L0 -54 L${w} -12 Z`, q.m, () => { shade(g, q.md); line(g, "M0 -16 L0 -44", mix(q.md, INK, 0.25), 2.4); line(g, `M${-w * 0.55} -16 L-1.500 -42`, q.ml, 2); if (q.own) line(g, "M-14 -20 L14 -26 M-10 -30 L10 -35", "#5a3a22", 3); }, 5); body(g, `M${-w - 2} -15 L${w + 2} -15 L${w} -8 L${-w} -8 Z`, q.t, undefined, 4); gem(g, q, 0, -12, 3.2);
    }, 2); }
    case "jars": { const q = p ?? CLAY; return drawing(60, 56, 26, g => { jar(g, q, 16, -10); body(g, "M-11 -32 Q0 -38 11 -32 L8 -25 L-8 -25 Z", q.own ? "#f2c14b" : "#c8372f", undefined, 4); gem(g, q, 0, -8, 4); }, 2); }
    // one edge, a straight back
    case "longknife": { const q = p ?? STEEL, w = [11, 12, 11, 12, 14, 11, 12, 14][n]!; return drawing(70, 80, 26, g => {
      body(g, `M-5 -6 L-6 -70 Q${w} -58 ${w} -30 L${w * 0.75} -6 Z`, q.m, () => { line(g, `M${w + 1} 0 Q${w + 2} -50 -4 -72`, q.md, 9); line(g, "M-2 -12 L-3 -58", q.ml, 2.6); if (q.own) line(g, "M2 -12 L1 -52", "#c8372f", 3); }); body(g, "M-3.600 -2 L3.600 -2 L5 18 L-4 18 Z", q.a, () => line(g, "M-6 5 L6 4 M-6 11 L6 10", q.cd, 2.3), 5); body(g, "M-8 -8 L11 -8 L9 0 L-6 0 Z", q.t, undefined, 4); dot(g, 0, 19, 3.6, q.t, 2.4); gem(g, q, 2, -4, 3.2);
    }, 2); }
    default: return null;
  }
}
/** Named weapons without a picture get colours of their own: the metal, the cloth and the grip. */
export const TINTS: Record<string, [string, string, string]> = {
  "u-bend": ["#5fc4d6", "#1f7f9c", "#2c4a86"], "u-hail": ["#a9d3ea", "#4d86bb", "#5a6470"], "u-miner": ["#77685e", "#c9523a", "#5a3a22"], "u-camp": ["#f2c14b", "#c8372f", "#8a4a24"], "u-kite": ["#e9574a", "#ffd35c", "#2c4460"],
  "u-bee": ["#f2c02e", "#3a3230", "#3a3230"], "u-horizon": ["#f08a4b", "#4d86bb", "#2c4460"], "u-quake": ["#8f7f86", "#7c3325", "#5a3a22"], "u-well": ["#3a9fc0", "#e8d6ae", "#6a4326"], "u-cat": ["#e6ad5c", "#8a5a34", "#8a5a34"],
  "u-opener": ["#6d7682", "#c9372c", "#8a4a24"], "u-spice": ["#e0632c", "#f2c14b", "#6a4326"], "u-fisher": ["#58b0a0", "#e8d6ae", "#2c4460"], "u-rope": ["#d9b06a", "#8a5a34", "#5a3a22"], "u-answer": ["#e3ecf6", "#3f55a5", "#2c4a86"],
  "u-flock": ["#4d5a80", "#c3a4ff", "#2d2650"], "u-word": ["#5a5566", "#c8372f", "#8a2f2a"], "u-oldmill": ["#d6bf94", "#8a5a34", "#8a5a34"], "u-dawn": ["#ffdf9a", "#c9523a", "#8a2f2a"], "u-wall": ["#c0a582", "#c33a34", "#6a4326"],
  "u-harbor": ["#3f8fae", "#ffd35c", "#2c4460"], "u-passing": ["#8f9bb5", "#3a3552", "#2d2650"], "u-noon": ["#e8b04a", "#e9574a", "#8a4a24"], "u-boat": ["#58b0a0", "#e8d6ae", "#2c4460"], "u-straw": ["#6d6a72", "#f2c14b", "#8a4a24"],
  "u-ridge": ["#8f7f86", "#7c3325", "#5a3a22"], "u-khamsin": ["#e0a04a", "#c9523a", "#8a4a24"], "u-firstrain": ["#5f95c4", "#e9f4fb", "#2c4460"], "u-fox": ["#d9702c", "#fff0d8", "#8a4a24"], "u-round": ["#4d86bb", "#ffd35c", "#2c4460"],
  "u-breeze": ["#8fd6c4", "#e58a35", "#2f8f6b"], "u-wood": ["#8fbf4e", "#8a5a34", "#6a4326"], "u-anvil": ["#5f6a78", "#ff8a2b", "#3d444e"], "u-cloud": ["#7386a6", "#e9eef4", "#3d4a66"], "u-goodbye": ["#9566b8", "#c9bfd2", "#3b3f52"], "u-pendulum": ["#e0b03c", "#5a3a22", "#6e4630"],
};
