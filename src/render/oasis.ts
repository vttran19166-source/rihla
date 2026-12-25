import { ACTS, type Theme } from "../content/acts";
import type { BuildId } from "../content/oasis";
import { block, drawing, drawPlace, INK, mark, P, shape, world, type Drawing, type G } from "./shapes";
import { drawTree } from "./scenery";

/** The oasis next to the camp: dry ground, the pool and six buildings that grow with their level. */
const MUD = ["#e2b987", "#b98a5a", "#edcfa0"] as const, LIME = ["#f3e2c0", "#c9ab80", "#fbf1d9"] as const, WOOD = "#a5713f", TEAL = "#2c9a94", RED = "#c4402f", GOLD = "#ffd35c";
const xy = (x: number, y: number, up = 0) => P(x, y, up).split(" ").map(Number) as [number, number];
/** Puts another drawing on this one: x and y in tiles. */
const stamp = (g: G, d: Drawing, x: number, y: number, size = 1, up = 0) => { const [a, b] = xy(x, y, up), k = size / d.scale; g.drawImage(d.canvas, a - d.canvas.width * k * d.ax, b - d.canvas.height * k * d.ay, d.canvas.width * k, d.canvas.height * k); };
const dot = (g: G, x: number, y: number, r: number, fill: string, line = 4) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; if (line) { g.strokeStyle = INK; g.lineWidth = line; g.stroke(); } g.fill(); };
const oval = (g: G, x: number, y: number, rx: number, ry: number, fill: string, line = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; if (line) { g.strokeStyle = INK; g.lineWidth = line; g.stroke(); } g.fill(); };
/** A house of clay with a flat roof and its edge. hx, hy: half its size; from: the height it stands on. */
function house(g: G, hx: number, hy: number, h: number, c: readonly [string, string, string], x = 0, y = 0, from = 0) {
  block(g, hx, hy, h, c[0], c[1], c[2], from, x, y); const top = from + h, i = 0.14;
  shape(g, `M${P(x - hx + i, y + hy - i, top)} L${P(x + hx - i, y + hy - i, top)} L${P(x + hx - i, y - hy + i, top)} L${P(x - hx + i, y - hy + i, top)} Z`, c[1], 2.5);
  // the ends of the beams
  for (let k = 0; k < 4; k++) { const f = -0.75 + k * 0.5; dot(g, ...xy(x + hx * f, y + hy, top - 13), 3.4, WOOD, 2.5); dot(g, ...xy(x + hx, y + hy * f, top - 13), 3.4, WOOD, 2.5); }
}
/** Openings on the left wall (y = +hy) and on the right one (x = +hx). a and b: from and to along the wall. */
const left = (g: G, y: number, a: number, b: number, low: number, high: number, fill: string, bow = 14) => shape(g, `M${P(a, y, low)} L${P(b, y, low)} L${P(b, y, high)} Q${P((a + b) / 2, y, high + bow * 1.6)} ${P(a, y, high)} Z`, fill, 5);
const right = (g: G, x: number, a: number, b: number, low: number, high: number, fill: string, bow = 14) => shape(g, `M${P(x, a, low)} L${P(x, b, low)} L${P(x, b, high)} Q${P(x, (a + b) / 2, high + bow * 1.6)} ${P(x, a, high)} Z`, fill, 5);
/** Striped cloth over the left wall. */
function awning(g: G, y: number, a: number, b: number, up: number, out: number, color: string) {
  for (const s of [a, b]) { mark(g, `M${P(s, y + out)} L${P(s, y + out, up - 20)}`, INK, 10); mark(g, `M${P(s, y + out)} L${P(s, y + out, up - 20)}`, WOOD, 5); }
  const at = (k: number) => a + (b - a) * k, strip = (k1: number, k2: number, c: string, line: number) => shape(g, `M${P(at(k1), y, up)} L${P(at(k2), y, up)} L${P(at(k2), y + out + 0.06, up - 18)} L${P(at(k1), y + out + 0.06, up - 18)} Z`, c, line);
  strip(0, 1, color, 7); for (let k = 0; k < 5; k += 2) strip(k / 5 + 0.2 * 0, k / 5 + 0.2, k % 2 ? color : "#f6ead0", 0); 
}
const dome = (g: G, x: number, y: number, from: number, r: number, c: string, d: string) => { const [a, b] = xy(x, y, from); shape(g, `M${a - r} ${b} Q${a - r} ${b - r * 1.05} ${a} ${b - r * 1.12} Q${a + r} ${b - r * 1.05} ${a + r} ${b} Q${a} ${b + r * 0.5} ${a - r} ${b} Z`, c, 7); shape(g, `M${a + r * 0.2} ${b + r * 0.23} Q${a + r * 0.62} ${b - r * 0.5} ${a + r * 0.1} ${b - r * 1.12} Q${a + r} ${b - r * 1.05} ${a + r} ${b} Q${a + r * 0.6} ${b + r * 0.2} ${a + r * 0.2} ${b + r * 0.23} Z`, d, 0); };
/** Pegs, ropes and some wood: here something can be built. */
function site(g: G, t: Theme) {
  shape(g, `M${P(-1.3, 1.3)} L${P(1.3, 1.3)} L${P(1.3, -1.3)} L${P(-1.3, -1.3)} Z`, "rgba(120,78,42,.28)", 0);
  const peg = (x: number, y: number) => { mark(g, `M${P(x, y)} L${P(x, y, 20)}`, INK, 11); mark(g, `M${P(x, y)} L${P(x, y, 20)}`, "#c48a50", 5); }, rope = (d: string) => { mark(g, d, INK, 5); mark(g, d, "#f0dcae", 2.4); };
  peg(-1.3, -1.3); rope(`M${P(-1.3, 1.3, 15)} L${P(-1.3, -1.3, 15)} L${P(1.3, -1.3, 15)}`); stamp(g, drawPlace("log", t, 0), -0.2, -0.2, 0.9); stamp(g, drawPlace("log", t, 0), 0.25, 0.15, 0.9); peg(1.3, -1.3); peg(-1.3, 1.3); rope(`M${P(1.3, -1.3, 15)} L${P(1.3, 1.3, 15)} L${P(-1.3, 1.3, 15)}`); peg(1.3, 1.3);
}
const loaf = (g: G, x: number, y: number, k = 1) => { oval(g, x, y, 9 * k, 6 * k, "#d9964a", 3.5); mark(g, `M${x - 4 * k} ${y - 2} l${3 * k} ${3 * k} M${x + 1 * k} ${y - 3} l${3 * k} ${3 * k}`, "#8a5224", 2); };
const book = (g: G, x: number, y: number, k = 1) => { shape(g, `M${x} ${y} Q${x - 12 * k} ${y - 8 * k} ${x - 24 * k} ${y - 3 * k} L${x - 24 * k} ${y - 24 * k} Q${x - 12 * k} ${y - 29 * k} ${x} ${y - 21 * k} Q${x + 12 * k} ${y - 29 * k} ${x + 24 * k} ${y - 24 * k} L${x + 24 * k} ${y - 3 * k} Q${x + 12 * k} ${y - 8 * k} ${x} ${y} Z`, "#fff6dc", 5); mark(g, `M${x} ${y - 1} L${x} ${y - 21 * k}`, INK, 3); for (const s of [-1, 1]) mark(g, `M${x + s * 6 * k} ${y - 17 * k} l${s * 12 * k} ${-3 * k} M${x + s * 6 * k} ${y - 11 * k} l${s * 12 * k} ${-3 * k}`, "#a98a5c", 2.4); };

const DRAW: Record<BuildId, (g: G, n: number, t: Theme) => void> = {
  spring(g, n, t) {
    if (n > 1) shape(g, `M${P(-1.35, 1.35)} L${P(1.35, 1.35)} L${P(1.35, -1.35)} L${P(-1.35, -1.35)} Z`, "#dccfae", 6);
    if (n > 1) mark(g, `M${P(-0.45, 1.35)} L${P(-0.45, -1.35)} M${P(0.45, 1.35)} L${P(0.45, -1.35)} M${P(-1.35, 0.45)} L${P(1.35, 0.45)} M${P(-1.35, -0.45)} L${P(1.35, -0.45)}`, "rgba(120,96,60,.4)", 3);
    if (n > 2) { const c = (w: number, color: string) => mark(g, `M${P(0, -0.2)} L${P(-1.5, -0.2)}`, color, w); c(30, INK); c(23, "#cdbb9d"); c(13, "#46b8d6"); }
    // the ring, and the posts behind and in front of the water
    const post = (s: number) => { mark(g, `M${s * 46} -20 L${s * 46} -112`, INK, 17); mark(g, `M${s * 46} -20 L${s * 46} -112`, "#8f5f3a", 9); };
    shape(g, "M-62 -30 L-58 6 Q0 36 58 6 L62 -30 Z", "#cdbb9d", 9); shape(g, "M14 24 Q44 18 58 6 L62 -30 L18 -14 Z", "#a8967a", 0); mark(g, "M-58 -12 Q0 18 58 -12 M-26 14 L-26 0 M4 20 L4 4 M34 13 L34 0 M-42 -4 L-42 -20 M-12 3 L-12 -12 M20 3 L20 -12", "#857355", 4);
    oval(g, 0, -31, 61, 24, "#e6d8bd", 6); oval(g, 0, -30, 45, 16, "#2f8fb0", 5); mark(g, "M-26 -32 Q-10 -39 8 -35", "#c5f1fb", 4); post(-1); post(1);
    mark(g, "M-52 -92 L52 -92", INK, 15); mark(g, "M-52 -92 L52 -92", "#b8804a", 8); mark(g, "M4 -90 L4 -56", INK, 6); mark(g, "M4 -90 L4 -56", "#f0dcae", 3); shape(g, "M-9 -58 L17 -58 L13 -36 L-5 -36 Z", "#a86a38", 6); mark(g, "M-8 -50 L16 -50", "#4d4a4c", 4);
    if (n > 1) { shape(g, "M-76 -106 L0 -152 L76 -106 Q0 -88 -76 -106 Z", "#d2622d", 9); shape(g, "M10 -146 L0 -152 L76 -106 Q50 -99 26 -97 Z", "#a8481b", 0); mark(g, "M-34 -102 L-12 -138 M-2 -97 L-2 -144 M34 -101 L14 -138", "#8d3a14", 4); stamp(g, drawJar1(), 1.05, 0.75, 1.05); stamp(g, drawJar1(), 0.75, 1.1, 0.8); }
    if (n > 2) { stamp(g, drawPlace("flowers", t, 0), -0.9, 1.1); stamp(g, drawPlace("flowers", t, 1), 1.2, -0.9); stamp(g, drawPlace("reeds", t, 0), -1.15, 0.3, 0.85); }
  },
  orchard(g, n, t) {
    shape(g, `M${P(-1.4, 1.4)} L${P(1.4, 1.4)} L${P(1.4, -1.4)} L${P(-1.4, -1.4)} Z`, "#9a6a3a", 6); for (const k of [-1, -0.33, 0.33, 1]) mark(g, `M${P(-1.25, k)} L${P(1.25, k)}`, "#7a4f28", 9);
    const palm = drawTree(t, 1), bush = drawPlace("hedge", t, 1), spots = [[-0.9, -0.9], [0.85, -0.85], [-0.85, 0.85], [0, 0], [0.9, 0.9]] as const;
    spots.forEach(([x, y], i) => {
      const big = n === 1 ? 0 : n === 2 ? (i < 2 ? 0.66 : 0) : i < 3 ? 0.8 : 0; if (big) stamp(g, palm, x, y, big);
      else if (n > 1 && i > 2) stamp(g, n > 2 || i === 3 ? bush : drawPlace("crop", t, 0), x, y, 0.75); else { const [a, b] = xy(x, y); mark(g, `M${a} ${b} L${a} ${b - 26}`, INK, 8); mark(g, `M${a} ${b} L${a} ${b - 26}`, t.leafShade, 4); shape(g, `M${a} ${b - 18} q-22 -4 -20 -22 q20 0 20 22 Z M${a} ${b - 20} q22 -6 20 -24 q-20 0 -20 24 Z`, t.leaf, 4.5); }
    });
    if (n > 1) stamp(g, drawPlace("flowers", t, 1), 0.1, 1.1); if (n > 2) { const [a, b] = xy(0.45, 1.35); shape(g, `M${a - 20} ${b - 16} L${a - 14} ${b + 6} L${a + 14} ${b + 6} L${a + 20} ${b - 16} Z`, "#c99a55", 6); for (const [i, k] of [[-10, 0], [0, -4], [10, 0], [-5, -8], [6, -9]] as const) dot(g, a + i, b - 18 + k, 5.5, "#b5541f", 3); stamp(g, drawPlace("flowers", t, 0), -0.4, 0.45); }
  },
  bakery(g, n, t) {
    const oven = (x: number, y: number, k: number) => { dome(g, x, y, 0, 44 * k, "#d98a58", "#ab5f35"); const [a, b] = xy(x, y); shape(g, `M${a - 17 * k} ${b + 14 * k} L${a - 17 * k} ${b - 6 * k} Q${a} ${b - 28 * k} ${a + 13 * k} ${b - 4 * k} L${a + 13 * k} ${b + 18 * k} Z`, "#3a1f14", 5); shape(g, `M${a - 11 * k} ${b + 14 * k} Q${a - 12 * k} ${b - 2} ${a - 2} ${b - 12 * k} Q${a + 9 * k} ${b} ${a + 8 * k} ${b + 15 * k} Z`, "#ff8a2c", 0); shape(g, `M${a - 6 * k} ${b + 14 * k} Q${a - 5 * k} ${b + 3} ${a - 1} ${b - 3 * k} Q${a + 5 * k} ${b + 4} ${a + 4 * k} ${b + 14 * k} Z`, GOLD, 0); };
    if (n === 1) { oven(-0.25, -0.35, 1.25); block(g, 0.55, 0.28, 24, "#b57a42", "#8a5730", "#d6a064", 0, 0.1, 1); for (const [k, m] of [[-0.35, 1], [-0.02, 0.95], [0.3, 1.02]] as const) loaf(g, ...xy(k, m, 28)); stamp(g, drawPlace("log", t, 0), 1.05, -0.7, 0.8); return; }
    const h = 82; house(g, 1.05, 0.95, h, MUD, -0.2, -0.35); left(g, 0.6, -0.95, -0.4, 0, 44, "#5b3a24"); left(g, 0.6, -0.15, 0.6, 26, 48, "#3a1f14", 8); for (const k of [-0.02, 0.22, 0.46]) loaf(g, ...xy(k, 0.6, 32), 0.85); right(g, 0.85, 0.1, -0.35, 30, 50, "#3e6f86");
    const [a, b] = xy(0.35, -0.85, h); shape(g, `M${a - 11} ${b + 6} L${a - 9} ${b - 34} L${a + 9} ${b - 34} L${a + 11} ${b + 6} Z`, "#c9764a", 6); for (const [i, k, r] of [[4, -50, 9], [14, -68, 12], [6, -90, 9]] as const) dot(g, a + i, b + k, r, "rgba(255,250,240,.75)", 0);
    if (n > 2) { dome(g, -0.55, -0.5, h, 40, "#f0d9ae", "#cda56f"); awning(g, 0.6, -0.28, 0.82, 72, 0.6, RED); }
    oven(1.15, 0.75, 0.72); block(g, 0.42, 0.2, 22, "#b57a42", "#8a5730", "#d6a064", 0, 0.25, 1.28); for (const k of [0, 0.26, 0.5]) loaf(g, ...xy(k, 1.27, 26), 0.8); if (n > 2) stamp(g, drawPlace("barrel", t, 0), -1.05, 1.05, 0.85);
  },
  guests(g, n, t) {
    if (n === 1) { house(g, 1, 0.9, 74, LIME, 0, -0.2); left(g, 0.7, -0.3, 0.25, 0, 42, "#8a4d24"); left(g, 0.7, 0.5, 0.8, 26, 44, "#3e6f86", 8); right(g, 1, 0.2, -0.3, 28, 46, "#3e6f86", 8); stamp(g, drawPlace("barrel", t, 0), 1.1, 0.95, 0.8); return; }
    house(g, 0.95, 0.85, 84, LIME, -0.35, -0.45); if (n > 2) { house(g, 0.72, 0.62, 58, LIME, -0.5, -0.6, 84); left(g, 0.02, -0.75, -0.3, 96, 114, "#3e6f86", 10); right(g, 0.22, -0.4, -0.8, 98, 116, "#3e6f86", 10); }
    house(g, 0.7, 0.95, 62, MUD, 0.75, 0.05); left(g, 0.4, -1.1, -0.65, 28, 50, "#3e6f86", 8); left(g, 1, 0.4, 0.95, 0, 40, "#8a4d24"); right(g, 1.45, 0.55, 0.15, 26, 42, "#3e6f86", 8); right(g, 1.45, -0.25, -0.62, 26, 42, "#3e6f86", 8);
    // a carpet that hangs out of the window, lamps, and a bench
    const [a, b] = xy(-0.55, 0.4, 24); shape(g, `M${a - 13} ${b - 4} L${a + 13} ${b + 9} L${a + 13} ${b + 34} L${a - 13} ${b + 21} Z`, RED, 5); mark(g, `M${a - 13} ${b + 5} L${a + 13} ${b + 18} M${a - 13} ${b + 13} L${a + 13} ${b + 26}`, GOLD, 3);
    if (n > 2) { awning(g, 1, 0.22, 1.18, 60, 0.42, TEAL); mark(g, `M${P(-0.5, -0.6, 142)} L${P(-0.5, -0.6, 186)}`, INK, 9); mark(g, `M${P(-0.5, -0.6, 142)} L${P(-0.5, -0.6, 186)}`, WOOD, 4); const [x, y] = xy(-0.5, -0.6, 186); shape(g, `M${x + 2} ${y} L${x + 40} ${y + 9} L${x + 2} ${y + 24} Z`, RED, 5); }
    stamp(g, drawPlace("flowers", t, 0), -0.55, 1.1); block(g, 0.42, 0.14, 13, "#b57a42", "#8a5730", "#d6a064", 0, -0.7, 1.05);
  },
  shop(g, n, t) {
    if (n === 1) { stamp(g, drawPlace("stall", t, 1), 0, 0, 1.15); return; }
    if (n > 2) { house(g, 1.05, 0.7, 78, LIME, 0, -0.55); right(g, 1.05, -0.3, -0.75, 28, 48, "#3e6f86", 8); left(g, 0.15, -0.9, -0.45, 0, 44, "#5b3a24"); awning(g, 0.15, -0.35, 1, 72, 0.75, TEAL); block(g, 0.55, 0.2, 24, "#b57a42", "#8a5730", "#d6a064", 0, 0.35, 0.72); }
    else { stamp(g, drawPlace("stall", t, 1), -0.15, -0.35, 1.3); }
    if (n > 2) ["#ff9a2b", "#e8332e", "#6fae3a", "#ff9a2b", "#8a4fa0"].forEach((c, i) => dot(g, ...xy(-0.08 + i * 0.21, 0.72, 30), 7.5, c, 3.5));
    stamp(g, drawPlace("crate", t, 1), 1.15, 0.65, 0.9); stamp(g, drawPlace("barrel", t, 0), 0.95, 1.2, 0.8);
    // sacks, and the scales
    for (const [x, y, c] of [[-0.75, 1.05, "#d9ae6a"], [-0.35, 1.25, "#c99a55"]] as const) { const [a, b] = xy(x, y); shape(g, `M${a - 17} ${b + 4} Q${a - 22} ${b - 22} ${a - 11} ${b - 28} L${a + 11} ${b - 28} Q${a + 22} ${b - 22} ${a + 17} ${b + 4} Q${a} ${b + 10} ${a - 17} ${b + 4} Z`, c, 6); oval(g, a, b - 28, 11, 5, x < -0.5 ? "#ffe08a" : "#e8433f", 3.5); }
    if (n > 2) { const [a, b] = xy(0, -0.55, 78); mark(g, `M${a} ${b} L${a} ${b - 46} M${a - 26} ${b - 40} L${a + 26} ${b - 40}`, INK, 11); mark(g, `M${a} ${b} L${a} ${b - 46} M${a - 26} ${b - 40} L${a + 26} ${b - 40}`, GOLD, 5); for (const s of [-26, 26]) shape(g, `M${a + s - 14} ${b - 24} Q${a + s} ${b - 6} ${a + s + 14} ${b - 24} Z`, GOLD, 5); }
  },
  library(g, n, t) {
    const shelf = (y: number, a: number, b: number, low: number) => { left(g, y, a, b, low, low + 34, "#4a2d1c", 4); const [x1, y1] = xy(a, y, low + 3), [x2, y2] = xy(b, y, low + 3), k = Math.floor((x2 - x1) / 7); for (let i = 1; i < k; i++) { const x = x1 + i * 7, z = y1 + ((y2 - y1) * i) / k; mark(g, `M${x} ${z - 2} L${x} ${z - 18 - (i % 3) * 4}`, [RED, TEAL, GOLD, "#5f73c2"][i % 4]!, 5); } };
    if (n === 1) { house(g, 0.95, 0.8, 70, MUD, 0, -0.2); left(g, 0.6, -0.8, -0.3, 0, 42, "#5b3a24"); shelf(0.6, -0.05, 0.8, 16); right(g, 0.95, 0.1, -0.35, 28, 46, "#3e6f86", 8); book(g, ...xy(0, -0.2, 78), 1); return; }
    house(g, 1.15, 0.95, 92, LIME, -0.05, -0.35); const band = (up: number) => { mark(g, `M${P(-1.2, 0.6, up)} L${P(1.1, 0.6, up)} L${P(1.1, -1.3, up)}`, INK, 13); mark(g, `M${P(-1.2, 0.6, up)} L${P(1.1, 0.6, up)} L${P(1.1, -1.3, up)}`, TEAL, 8); }; band(66);
    left(g, 0.6, -0.35, 0.3, 0, 44, "#5b3a24", 20); shelf(0.6, 0.45, 1, 14); shelf(0.6, -1.05, -0.5, 14); right(g, 1.1, 0.3, -0.1, 22, 42, "#3e6f86", 10); right(g, 1.1, -0.5, -0.9, 22, 42, "#3e6f86", 10);
    if (n > 2) { house(g, 0.72, 0.58, 46, LIME, -0.15, -0.45, 92); for (const k of [-0.62, -0.2, 0.22]) left(g, 0.13, k, k + 0.26, 104, 120, "#3e6f86", 8); right(g, 0.57, -0.25, -0.6, 104, 120, "#3e6f86", 8); book(g, ...xy(-0.15, -0.45, 146), 1.35); block(g, 0.5, 0.16, 13, "#b57a42", "#8a5730", "#d6a064", 0, 0.75, 1.2); stamp(g, drawPlace("flowers", t, 0), -0.9, 1.15); stamp(g, drawPlace("flowers", t, 2), 1.3, 0.75); }
    else book(g, ...xy(-0.05, -0.35, 100), 1.2);
  },
};
const drawJar1 = () => world(56, 60, 8, g => { shape(g, "M-9 -44 L-10 -36 Q-26 -24 -19 -4 Q-14 5 0 5 Q14 5 19 -4 Q26 -24 10 -36 L9 -44 Z", "#5fa8c4", 8); mark(g, "M-21 -20 Q0 -12 21 -20", "#f6dfa9", 5); shape(g, "M-13 -50 L13 -50 L12 -43 L-12 -43 Z", "#8cc8dc", 5); });
/** One building at one level; 0 is the place where it will stand. */
export const drawBuilding = (id: BuildId, n: number, t: Theme): Drawing => world(336, 250, 100, g => (n ? DRAW[id](g, n, t) : site(g, t)));

/** The pool, from cracked mud (0) to full to the edge (5). It lies flat on the ground. */
export const drawPool = (n: number, t: Theme): Drawing => drawing(500, 140, 140, g => {
  const ring = (k: number, wob = 1) => { let d = ""; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = k * (1 + wob * (0.035 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 5))); d += `${i ? "L" : "M"}${(Math.cos(a) * 218 * r).toFixed(1)} ${(Math.sin(a) * 109 * r).toFixed(1)} `; } return `${d}Z`; };
  shape(g, ring(1), n > 3 ? "#d8c08a" : "#c99a5e", 6); shape(g, ring(0.9), "#a9763f", 0); shape(g, ring(0.78), "#8f6034", 0);
  if (n < 3) mark(g, "M-120 -20 L-70 -34 L-40 -10 L10 -26 M-70 -34 L-62 -66 M-40 -10 L-58 26 L-110 34 M-58 26 L-20 58 M40 20 L90 6 L140 22 M90 6 L78 -40 L30 -62 M40 20 L30 62 L70 74", "#6d4423", 4);
  const full = [0, 0.3, 0.52, 0.72, 0.86, 0.93][n]!; if (full) {
    shape(g, ring(full + 0.03), "#7d5630", 0); shape(g, ring(full), "#2f9dbf", 4); shape(g, ring(full * 0.82), "#3cb2d2", 0); shape(g, ring(full * 0.5), "#58c6e0", 0);
    mark(g, `M${-110 * full} ${-20 * full} q${22 * full} -10 ${46 * full} 0 M${30 * full} ${34 * full} q${24 * full} -10 ${50 * full} 0 M${-20 * full} ${-52 * full} q${18 * full} -8 ${38 * full} 0`, "#d6f6ff", 4);
  }
  if (n > 2) for (const [x, y, k] of [[-96, 26, 1], [84, -34, 0.9], [-70, 44, 0.7], ...(n > 3 ? [[110, 26, 1], [-10, -60, 0.8]] : [])] as [number, number, number][]) { shape(g, `M${x} ${y} L${x + 20 * k} ${y - 5 * k} A${21 * k} ${11 * k} 0 1 1 ${x + 14 * k} ${y - 9 * k} Z`, t.leaf, 3.5); if (k > 0.85 && n > 3) { for (const s of [-6, 0, 6]) shape(g, `M${x - 5} ${y - 4} q${s} -14 ${s} -16 q6 6 ${8 - s} 16 Z`, "#ffb3c8", 2.5); } }
  if (n > 2) for (const [x, y] of [[-206, -8], [196, 34], [-120, -86], [150, -74], [60, 100], [-150, 74]] as const) shape(g, `M${x - 15} ${y + 5} Q${x - 17} ${y - 11} ${x} ${y - 12} Q${x + 17} ${y - 10} ${x + 15} ${y + 5} Q${x} ${y + 10} ${x - 15} ${y + 5} Z`, t.rock, 5);
}, 1.3);
/** Dry sand around the pool, which gives way to the green land with every level. */
export const drawDry = (): Drawing => drawing(1560, 400, 400, g => {
  g.save(); g.scale(1, 0.5); const s = g.createRadialGradient(0, 0, 100, 0, 0, 770); s.addColorStop(0, "rgba(222,184,118,1)"); s.addColorStop(0.82, "rgba(222,184,118,.96)"); s.addColorStop(1, "rgba(222,184,118,0)"); g.fillStyle = s; g.beginPath(); g.arc(0, 0, 770, 0, 7); g.fill(); g.restore();
  // cracks that run through the ground
  let q = 5; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const a = rnd() * 6.283, r = 260 + rnd() * 430; let x = Math.cos(a) * r, y = Math.sin(a) * r * 0.5, d = `M${x.toFixed(0)} ${y.toFixed(0)}`, w = rnd() * 6.283; for (let k = 0; k < 4; k++) { w += (rnd() - 0.5) * 1.8; x += Math.cos(w) * 22; y += Math.sin(w) * 11; d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; } mark(g, d, "rgba(150,104,56,.5)", 3); }
}, 0.7);
/** A pile of wood on a map. */
export const drawPile = () => world(110, 70, 18, g => {
  const log = (x: number, y: number) => { shape(g, `M${x - 26} ${y - 9} L${x + 22} ${y - 25} Q${x + 36} ${y - 20} ${x + 33} ${y - 5} L${x - 17} ${y + 11} Z`, "#a5713f", 7); mark(g, `M${x - 8} ${y - 4} L${x + 20} ${y - 13}`, "#7a4f28", 3); oval(g, x - 23, y + 1, 11, 12, "#e8c08a", 4.5); oval(g, x - 23, y + 1, 5, 5.5, "#c08f55"); };
  log(12, 4); log(-12, 8); log(2, -16); 
});
export const drawWood = () => world(60, 44, 10, g => { shape(g, "M-20 -4 L12 -18 Q22 -14 20 -3 L-13 11 Z", "#a5713f", 6); oval(g, -17, 3, 7, 8, "#e8c08a", 4); });
export const drawSeeds = () => world(50, 44, 10, g => { for (const [x, y, r] of [[-9, 0, -0.5], [8, 2, 0.5], [0, -12, 0]] as const) { g.save(); g.translate(x, y); g.rotate(r); shape(g, "M0 -11 Q9 -2 6 6 Q0 10 -6 6 Q-9 -2 0 -11 Z", "#ffe08a", 5); mark(g, "M-1 -4 L-1 3", "#c98a1c", 2.5); g.restore(); } });
export const drawDrop = () => world(44, 54, 10, g => { shape(g, "M0 -36 Q18 -12 15 -1 Q11 9 0 9 Q-11 9 -15 -1 Q-18 -12 0 -36 Z", "#46b8d6", 6); mark(g, "M-7 -3 Q-7 -11 -3 -17", "#d6f6ff", 4); });

const urls = new Map<string, string>();
/** The picture of a building for the windows. */
export function buildingUrl(id: BuildId, n: number): string { const k = `${id}${n}`; let u = urls.get(k); if (!u) urls.set(k, (u = drawBuilding(id, n, ACTS[0]!.theme).canvas.toDataURL())); return u; }
/** How much of that picture is empty above the building: 0 to 1. */
export function emptyTop(id: BuildId, n: number): number {
  const { canvas } = drawBuilding(id, n, ACTS[0]!.theme), px = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data, i = px.findIndex((v, k) => k % 4 === 3 && v > 0);
  return i < 0 ? 0 : Math.floor(i / 4 / canvas.width) / canvas.height;
}
