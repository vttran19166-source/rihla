import type { Theme, WildKind } from "../content/acts";
import { mix } from "./ground";
import { block, drawPlace, INK, mark, P, shape, world, type Drawing, type G } from "./shapes";

/** What grows and stands in the regions. Which map has which of these is in content/acts.ts (Theme.wild and Mood.wild). */
type Paint = (t: Theme) => Drawing;

/** A closed form with its dark side, and whatever lies on it cut to its outline. */
function form(g: G, d: string, fill: string, shade = "", dark = "", on?: () => void, line = 9) {
  shape(g, d, fill, line); g.save(); g.clip(new Path2D(d)); if (shade) shape(g, shade, dark, 0); on?.(); g.restore();
}
const dot = (g: G, x: number, y: number, rx: number, ry: number, fill: string, line = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (line) { g.strokeStyle = INK; g.lineWidth = line; g.stroke(); } g.fillStyle = fill; g.fill(); };
/** A line with an outline: stems, twigs, poles. */
const stick = (g: G, d: string, color: string, width: number, line = 6) => { mark(g, d, INK, width + line); mark(g, d, color, width); };
/** Round clumps of leaves that are one form: first every outline, then the leaves, each with light on top. */
function clumps(g: G, list: readonly (readonly [x: number, y: number, r: number])[], leaf: string, shade: string, flat = 0.82) {
  for (const [x, y, r] of list) dot(g, x, y, r + 4, r * flat + 4, INK); for (const [x, y, r] of list) dot(g, x, y, r, r * flat, shade);
  for (const [x, y, r] of list) dot(g, x - r * 0.12, y - r * 0.14, r * 0.84, r * flat * 0.8, leaf); for (const [x, y, r] of list) mark(g, `M${x - r * 0.55} ${y - r * 0.3} Q${x - r * 0.3} ${y - r * 0.66} ${x + r * 0.1} ${y - r * 0.62}`, "rgba(255,255,220,.38)", 4);
}
/** Leaves or blades that leave one point: angle in degrees from straight up, length, half width. */
function blades(g: G, list: readonly (readonly [deg: number, long: number, wide: number])[], leaf: string, shade: string, x = 0, y = 2, line = 6) {
  const d = list.map(([deg, long, wide]) => { const a = (deg * Math.PI) / 180, s = Math.sin(a), c = -Math.cos(a), at = (k: number, o: number) => `${(x + s * long * k - c * o).toFixed(1)} ${(y + c * long * k + s * o + Math.abs(s) * long * k * k * 0.18).toFixed(1)}`; return [`M${at(0, -wide * 0.5)} Q${at(0.5, -wide * 1.5)} ${at(1, 0)} Q${at(0.5, wide * 1.5)} ${at(0, wide * 0.5)} Z`, `M${at(0.12, 0)} Q${at(0.5, 0)} ${at(0.86, 0)}`] as const; });
  for (const [out] of d) shape(g, out, leaf, line); for (const [out, vein] of d) { shape(g, out, leaf, 0); mark(g, vein, shade, 2.6); }
}
const blooms = (g: G, spots: readonly (readonly [number, number])[], color: string, r = 4) => { for (const [x, y] of spots) { dot(g, x, y, r + 2, r + 2, "rgba(42,26,18,.55)"); dot(g, x, y, r, r, color); dot(g, x - 1, y - 1, r * 0.35, r * 0.35, "rgba(255,255,255,.8)"); } };
/** A round post: from the foot up to h, with a foot stone. */
function column(g: G, h: number, r: number, stone: string, shade: string, foot: string, top?: string) {
  shape(g, "M-26 4 L0 17 L26 4 L26 -8 L0 -20 L-26 -8 Z", foot, 7); form(g, `M${-r} -4 L${-r + 1} ${-h} ${top ?? `L${r - 1} ${-h}`} L${r} -4 Q0 6 ${-r} -4 Z`, stone, `M4 4 L5 ${-h - 20} L${r + 4} ${-h - 20} L${r + 4} 4 Z`, shade, () => mark(g, `M${-r * 0.5} -8 L${-r * 0.45} ${-h + 8}`, "rgba(255,255,255,.35)", 4), 8);
}
const MOSS = "#7fae4a", WOOD = "#8f5f3a", BONE = "#e6d3ae";

/* ---------- Green Oasis: round, green, whitewashed ---------- */
const LIME = "#efe2c4", LIME_DARK = "#cbb68d";
const PALM_LEAVES = ["M11 -104 Q-30 -142 -64 -98 Q-28 -112 8 -96 Z", "M11 -104 Q48 -146 72 -104 Q42 -116 12 -96 Z", "M10 -106 Q-22 -170 -46 -138 Q-16 -134 6 -100 Z", "M12 -106 Q34 -172 58 -144 Q36 -138 16 -100 Z", "M9 -103 Q-34 -104 -48 -62 Q-22 -88 10 -94 Z", "M12 -103 Q54 -106 60 -66 Q38 -90 12 -94 Z"];
const palm = (dates: boolean): Paint => t => world(150, 170, 14, g => {
  shape(g, "M-9 4 Q-4 -50 6 -104 L17 -102 Q9 -48 12 4 Z", "#b57b43", 9); mark(g, "M-6 -14 L11 -18 M-3 -38 L11 -42 M1 -62 L13 -66 M4 -84 L15 -87", "#85552b", 4);
  for (const d of PALM_LEAVES) shape(g, d, t.leaf, 9); for (const d of PALM_LEAVES) shape(g, d, t.leaf, 0); mark(g, "M8 -103 Q-28 -124 -52 -103 M14 -103 Q44 -126 62 -106 M9 -100 Q-24 -98 -40 -74 M15 -100 Q44 -98 52 -78", t.leafShade, 4);
  if (dates) for (const [x, y] of [[4, -93], [13, -91], [21, -95]] as const) dot(g, x, y, 6, 6, "#c2612c", 4);
});
/** A round tree with fruit, or with none. */
const orchard = (fruit: string): Paint => t => world(150, 160, 14, g => {
  shape(g, "M-12 5 Q-5 -26 -9 -58 L10 -58 Q6 -26 13 5 Q0 11 -12 5 Z", WOOD, 9); mark(g, "M-3 -4 Q1 -26 -2 -46", "#63402a", 4);
  clumps(g, [[-34, -74, 28], [34, -76, 28], [0, -66, 30], [-18, -108, 30], [22, -108, 28], [2, -122, 24]], t.leaf, t.leafShade, 0.86); if (fruit) for (const [x, y] of [[-40, -66], [-12, -82], [20, -70], [40, -84], [-22, -112], [12, -108]] as const) { dot(g, x, y, 7, 7, fruit, 4); dot(g, x - 2, y - 2, 2, 2, "rgba(255,255,255,.7)"); }
});
const mossStone: Paint = t => world(110, 90, 14, g => {
  const d = "M-42 5 Q-50 -26 -24 -42 Q4 -60 28 -44 Q48 -30 43 4 Q0 18 -42 5 Z"; form(g, d, t.rock, "M52 -52 L22 -44 Q14 -14 -14 0 L-50 4 L-50 20 L52 20 Z", t.rockShade, () => { shape(g, "M-56 -20 Q-40 -26 -30 -20 Q-20 -12 -8 -24 Q4 -32 14 -22 Q24 -14 34 -24 Q46 -30 56 -26 L50 -70 L-50 -70 Z", MOSS, 0); mark(g, "M-28 -32 Q-14 -46 6 -44", "rgba(255,255,220,.5)", 5); });
});
const pebbles: Paint = t => world(120, 70, 16, g => {
  form(g, "M-4 -2 Q-8 -36 18 -40 Q46 -40 48 -6 Q24 8 -4 -2 Z", t.rock, "M56 -44 L36 -38 Q36 -16 4 -4 L4 12 L56 12 Z", t.rockShade, () => mark(g, "M10 -26 Q14 -33 22 -33", "rgba(255,255,255,.6)", 5));
  form(g, "M-48 6 Q-52 -22 -26 -26 Q2 -26 2 6 Q-22 16 -48 6 Z", mix(t.rock, "#fff4d8", 0.3), "M6 -30 L-8 -22 Q-10 -6 -40 6 L-40 18 L8 18 Z", t.rock, () => mark(g, "M-38 -12 Q-34 -19 -27 -19", "rgba(255,255,255,.7)", 5)); blades(g, [[-24, 24, 3], [4, 30, 3.4], [30, 22, 3]], t.grass, t.leafShade, 10, 9, 5);
});
const flatStone: Paint = t => world(120, 70, 16, g => {
  form(g, "M-48 5 Q-52 -14 -34 -18 L34 -20 Q52 -12 46 4 Q0 18 -48 5 Z", t.rockShade, "", "", () => mark(g, "M-48 -4 Q0 6 50 -6", "rgba(42,26,18,.3)", 4)); form(g, "M-34 -16 Q-38 -36 -18 -40 L22 -38 Q38 -30 32 -16 Q0 -6 -34 -16 Z", t.rock, "M46 -44 L18 -38 Q16 -18 -20 -12 L46 -4 Z", mix(t.rock, t.rockShade, 0.6), () => mark(g, "M-24 -30 Q-18 -35 -6 -35", "rgba(255,255,255,.55)", 5));
  blades(g, [[-52, 22, 4], [-22, 28, 4], [14, 26, 4], [46, 20, 4]], t.leaf, t.leafShade, -34, 8, 5);
});
const berryBush: Paint = t => world(100, 70, 12, g => { clumps(g, [[-24, -12, 20], [24, -12, 20], [0, -8, 22], [-10, -32, 19], [13, -30, 18]], t.leaf, t.leafShade); blooms(g, [[-28, -14], [-8, -34], [10, -12], [28, -18], [16, -36], [-10, -8]], "#e8505a", 4.4); });
const fanPalm: Paint = t => world(110, 80, 12, g => { blades(g, [[-82, 44, 6], [82, 44, 6], [-56, 52, 7], [56, 52, 7], [-28, 58, 7], [28, 58, 7], [0, 62, 7]], t.leaf, t.leafShade); dot(g, 0, 0, 8, 6, "#a8703a", 5); });
const blossomBush: Paint = t => world(100, 70, 12, g => { clumps(g, [[-20, -14, 24], [22, -14, 22], [2, -30, 22]], mix(t.leaf, "#d8e86a", 0.25), t.leaf); blooms(g, [[-30, -18], [-14, -26], [2, -42], [18, -30], [30, -14], [6, -14], [-12, -6]], "#fff6ff", 4.6); });
const palmStump: Paint = () => world(70, 54, 12, g => { form(g, "M-20 6 Q-15 -12 -17 -30 L17 -30 Q15 -12 20 6 Q0 14 -20 6 Z", "#b57b43", "M4 14 L4 -34 L24 -34 L24 14 Z", "#93602f", () => mark(g, "M-22 -18 L-8 -8 L4 -18 L16 -8 L26 -18 M-22 -2 L-8 8 L4 -2 L16 8 L26 -2", "#7a4a24", 4), 8); dot(g, 0, -30, 17, 8, "#e3bd84", 4); mark(g, "M-7 -30 Q0 -34 7 -30", "#a97a48", 3); });
const limeColumn = (h: number, whole: boolean, vine: boolean): Paint => t => world(90, 150, 22, g => {
  column(g, h, 16, LIME, LIME_DARK, t.rock, whole ? undefined : `L-4 ${-h - 9} L3 ${-h + 7} L15 ${-h + 3}`); if (whole) { shape(g, `M-24 ${-h} L24 ${-h} L18 ${-h - 9} L-18 ${-h - 9} Z`, LIME, 7); shape(g, `M-22 ${-h - 9} L22 ${-h - 9} L22 ${-h - 17} L-22 ${-h - 17} Z`, "#2c9a94", 6); }
  if (vine) { mark(g, `M-17 0 Q14 -14 15 -28 Q-18 -38 -15 -54 Q6 -62 14 ${-h + 16}`, INK, 7); mark(g, `M-17 0 Q14 -14 15 -28 Q-18 -38 -15 -54 Q6 -62 14 ${-h + 16}`, t.leafShade, 3.5); for (const [x, y] of [[-6, -6], [14, -20], [2, -36], [-15, -46], [4, -60], [-16, -8]] as const) dot(g, x, y, 6.5, 5, t.leaf, 3.5); }
});
const oasisLamp: Paint = () => world(60, 130, 10, g => { shape(g, "M-5 4 L-4 -78 L4 -78 L5 4 Z", "#6b4a33", 8); shape(g, "M-14 -78 L14 -78 L18 -108 L-18 -108 Z", "#ffd76a", 8); shape(g, "M-22 -108 L0 -124 L22 -108 Z", "#d2622d", 7); mark(g, "M0 -80 L0 -106", INK, 3); });
/* Reed Marsh */
const willow: Paint = t => world(170, 170, 14, g => {
  shape(g, "M-13 5 Q-3 -30 -13 -74 L10 -76 Q7 -30 14 5 Q0 11 -13 5 Z", "#7a5a40", 9); clumps(g, [[-36, -100, 28], [36, -100, 28], [0, -118, 34], [0, -92, 30]], t.leaf, t.leafShade, 0.78);
  const d = "M-58 -96 Q-68 -60 -58 -34 M-42 -86 Q-48 -52 -42 -22 M-24 -80 Q-26 -56 -24 -38 M26 -80 Q28 -56 24 -34 M44 -86 Q50 -50 42 -24 M58 -96 Q68 -62 60 -38"; mark(g, d, INK, 13); mark(g, d, t.leaf, 7); mark(g, d, "rgba(255,255,220,.22)", 2);
});
const lilyStone: Paint = t => world(120, 70, 16, g => { form(g, "M-40 4 Q-44 -20 -20 -30 Q6 -40 26 -26 Q42 -16 38 4 Q0 14 -40 4 Z", mix(t.rock, "#5f7f6a", 0.4), "M50 -40 L20 -26 Q10 -8 -20 2 L-20 20 L50 20 Z", mix(t.rockShade, "#3f5f50", 0.45), () => mark(g, "M-26 -16 Q-18 -25 -6 -26", "rgba(255,255,255,.5)", 5)); for (const [x, y] of [[-30, 7], [24, 9]] as const) { dot(g, x, y, 15, 7, t.leaf, 5); mark(g, `M${x} ${y} L${x + 12} ${y - 5}`, INK, 2.5); } blooms(g, [[-32, 1]], "#ffb3d0", 5.5); });

/* ---------- Sea of Dunes: carved by wind, half under sand ---------- */
/** Sand that has blown against the foot of something. */
const drift = (g: G, t: Theme, d: string) => { shape(g, d, t.floor2, 6, mix(t.cliffShade, INK, 0.3)); g.save(); g.clip(new Path2D(d)); mark(g, d, "rgba(255,250,220,.55)", 5); g.restore(); };
const bands = (g: G, ys: readonly number[], color: string, w = 4) => { for (const y of ys) mark(g, `M-60 ${y + 3} Q-20 ${y - 4} 10 ${y + 2} T60 ${y - 2}`, color, w); };
const acacia: Paint = t => world(180, 150, 14, g => {
  shape(g, "M-9 5 Q-2 -26 -8 -44 L-40 -82 L-32 -88 L-2 -60 L4 -92 L13 -92 L9 -58 L36 -86 L43 -79 L10 -40 Q6 -22 12 5 Q0 10 -9 5 Z", "#8d6238", 9); mark(g, "M2 -4 Q4 -24 1 -40", "#63402a", 4);
  const top = "M-76 -84 Q-84 -98 -62 -104 Q-50 -122 -22 -118 Q4 -132 30 -118 Q56 -122 64 -104 Q84 -98 76 -84 Q40 -74 0 -80 Q-40 -72 -76 -84 Z"; form(g, top, t.leaf, "M-90 -88 Q-30 -88 0 -94 Q50 -92 90 -98 L90 -66 L-90 -66 Z", t.leafShade, () => mark(g, "M-54 -102 Q-40 -112 -20 -110 M4 -118 Q20 -120 34 -111", "rgba(255,255,210,.45)", 5));
});
const saguaro = (flower: boolean): Paint => t => world(150, 170, 14, g => {
  const body = "M-14 4 L-14 -88 Q0 -112 14 -88 L14 4 Z"; shape(g, body, t.leaf, 9); shape(g, "M-14 -34 L-34 -34 Q-44 -36 -44 -48 L-44 -70 Q-36 -82 -27 -70 L-27 -52 L-14 -52 Z", t.leaf, 9); shape(g, "M14 -46 L32 -46 Q42 -48 42 -60 L42 -80 Q34 -92 25 -80 L25 -64 L14 -64 Z", t.leaf, 9);
  shape(g, body, t.leaf, 0); mark(g, "M-5 -6 L-5 -88 M6 -2 L6 -90 M-36 -44 L-36 -68 M34 -56 L34 -78", t.leafShade, 4); if (flower) shape(g, "M-8 -103 L0 -116 L8 -103 Z", "#ef6f7d", 5); drift(g, t, "M-34 8 Q-12 -8 6 -2 Q22 -2 34 8 Q0 16 -34 8 Z");
});
const pricklyPear: Paint = t => world(130, 120, 14, g => {
  const pads = [[0, -22, 20, 27, 0], [-26, -48, 16, 22, -0.5], [24, -52, 17, 23, 0.45], [-2, -70, 16, 22, 0.05], [44, -80, 12, 16, 0.6]] as const;
  for (const [x, y, rx, ry, a] of pads) { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); g.fillStyle = t.leaf; g.fill(); g.beginPath(); g.ellipse(x + rx * 0.28, y + 2, rx * 0.62, ry * 0.86, a, 0, 7); g.fillStyle = t.leafShade; g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1; for (const [i, j] of [[-0.35, -0.4], [0.3, -0.3], [-0.3, 0.25], [0.3, 0.4]] as const) mark(g, `M${x + i * rx} ${y + j * ry} l3 -4`, "#f6f0c8", 2.4); }
  blooms(g, [[-36, -68], [-24, -72], [-8, -92], [4, -94], [48, -98]], "#ef5f78", 5); drift(g, t, "M-38 8 Q-14 -8 4 -3 Q24 -4 38 8 Q0 17 -38 8 Z");
});
const mushroomRock: Paint = t => world(130, 100, 16, g => {
  form(g, "M-24 6 Q-10 -16 -18 -34 L20 -34 Q12 -16 28 6 Q0 14 -24 6 Z", t.rockShade, "", "", () => bands(g, [-20, -6], "rgba(255,226,170,.35)")); form(g, "M-46 -36 Q-52 -58 -26 -68 Q6 -82 34 -68 Q54 -56 46 -38 Q0 -22 -46 -36 Z", t.rock, "M60 -80 L30 -68 Q26 -44 -24 -34 L-24 -20 L60 -20 Z", t.rockShade, () => { bands(g, [-46, -57], "rgba(255,232,180,.42)"); mark(g, "M-32 -58 Q-20 -68 0 -70", "rgba(255,255,255,.5)", 5); }); drift(g, t, "M-42 9 Q-20 -6 0 0 Q22 -4 44 8 Q0 20 -42 9 Z");
});
const driftRock: Paint = t => world(130, 90, 18, g => {
  form(g, "M-38 6 L-34 -30 Q-24 -60 2 -58 L26 -44 Q38 -20 42 6 Q0 16 -38 6 Z", t.rock, "M56 -62 L8 -56 Q2 -22 -20 10 L56 20 Z", t.rockShade, () => { bands(g, [-44, -30, -16], "rgba(255,232,180,.4)"); mark(g, "M-26 -36 Q-20 -48 -8 -51", "rgba(255,255,255,.5)", 5); }); drift(g, t, "M-24 11 Q6 -8 22 -26 Q38 -16 56 6 Q18 22 -24 11 Z");
});
const archRock: Paint = t => world(140, 100, 16, g => {
  const d = "M-52 6 Q-56 -40 -30 -62 Q2 -82 34 -62 Q56 -42 50 6 L20 8 Q24 -26 2 -34 Q-20 -28 -18 8 Z"; form(g, d, t.rock, "M64 -76 L30 -62 Q38 -30 32 20 L64 20 Z M-18 12 Q-22 -26 2 -34 Q24 -28 20 10 L12 10 Q12 -20 0 -26 Q-12 -20 -10 12 Z", t.rockShade, () => { bands(g, [-52, -38, -20], "rgba(255,232,180,.4)"); mark(g, "M-36 -46 Q-24 -60 -4 -64", "rgba(255,255,255,.5)", 5); }); drift(g, t, "M-60 9 Q-38 -4 -14 4 Q-34 16 -60 9 Z");
});
const strawTuft: Paint = () => world(100, 70, 12, g => blades(g, [[-66, 40, 2.6], [66, 40, 2.6], [-44, 48, 2.8], [44, 46, 2.8], [-24, 54, 3], [26, 54, 3], [-8, 58, 3], [10, 48, 3]], "#e2b84e", "#a97a2c", 0, 3, 5));
const aloe: Paint = t => world(100, 74, 12, g => { blades(g, [[-78, 38, 7], [78, 38, 7], [-48, 44, 8], [48, 44, 8], [-18, 46, 8], [20, 46, 8]], mix(t.leaf, "#9fd6c0", 0.4), t.leafShade); stick(g, "M0 -14 L2 -52", "#c98a4b", 3); shape(g, "M-5 -46 Q2 -72 9 -46 Q2 -40 -5 -46 Z", "#ef7a3c", 5); });
const tumbleweed: Paint = () => world(90, 66, 12, g => { dot(g, 0, -20, 30, 26, "#c79a58", 8); mark(g, "M-26 -26 Q0 -52 24 -26 M-28 -14 Q0 -34 28 -12 M-20 0 Q4 -20 26 -6 M-12 -42 Q-22 -16 -6 4 M8 -45 Q22 -18 10 4 M-24 -32 Q8 -20 16 2 M22 -36 Q-8 -24 -18 0", "#7e5526", 3.4); mark(g, "M-18 -32 Q-10 -41 2 -42", "rgba(255,246,210,.7)", 4); });
const bleached: Paint = () => world(90, 80, 12, g => { shape(g, "M-14 6 Q-6 -14 -10 -30 L-28 -46 L-22 -52 L-4 -40 L2 -62 L11 -60 L8 -34 L26 -44 L30 -37 L9 -20 Q10 -6 16 6 Q0 12 -14 6 Z", BONE, 8); mark(g, "M3 0 Q4 -16 2 -30 M8 -32 L24 -40", "#b39a6e", 3.5); });
const sandColumn = (h: number, whole: boolean): Paint => t => world(100, 140, 22, g => {
  column(g, h, 18, t.rock, t.rockShade, t.rockShade, whole ? undefined : `Q-6 ${-h - 12} 0 ${-h + 2} L17 ${-h + 13}`); g.save(); for (let y = -22; y > -h + 6; y -= 22) { mark(g, `M-17 ${y} Q0 ${y + 7} 17 ${y}`, INK, 4); mark(g, `M-16 ${y + 3} Q0 ${y + 10} 16 ${y + 3}`, "rgba(255,240,196,.5)", 2.5); } g.restore();
  if (whole) { shape(g, `M-19 ${-h} Q-30 ${-h - 10} -25 ${-h - 18} L25 ${-h - 18} Q30 ${-h - 10} 19 ${-h} Q0 ${-h + 6} -19 ${-h} Z`, mix(t.rock, "#fff0cc", 0.35), 7); } drift(g, t, "M-42 12 Q-22 -14 -4 -6 Q12 -26 24 -12 Q34 -2 42 10 Q0 24 -42 12 Z");
});
const fallenDrums: Paint = t => world(130, 84, 20, g => { const drum = (x: number, y: number, r: number) => { form(g, `M${x - r - 12} ${y - r} L${x + 8} ${y - r - 6} L${x + 8} ${y + r - 6} L${x - r - 12} ${y + r} Z`, t.rockShade); dot(g, x + 8, y - 6, r * 0.62, r, t.rock, 6); dot(g, x + 8, y - 6, r * 0.3, r * 0.5, mix(t.rock, t.rockShade, 0.5)); }; drum(24, -16, 19); column(g, 48, 18, t.rock, t.rockShade, t.rockShade, "L-4 -58 L4 -44 L17 -50"); mark(g, "M-17 -24 Q0 -17 17 -24", INK, 4); drum(-32, 0, 14); drift(g, t, "M-60 14 Q-30 0 0 8 Q30 -2 58 6 Q10 26 -60 14 Z"); });
/** A brass lantern that hangs from a bent pole. */
const duneLamp: Paint = () => world(80, 140, 10, g => { stick(g, "M-12 4 L-12 -104 Q-10 -124 14 -120 L16 -108", "#7a5a34", 7, 7); shape(g, "M4 -100 L28 -100 L32 -84 L16 -62 L0 -84 Z", "#ffd76a", 7); mark(g, "M16 -100 L16 -66 M1 -84 L31 -84", "#a8701e", 3); shape(g, "M2 -100 L16 -112 L30 -100 Z", "#e0a030", 5); });
const cactusBloom: Paint = t => world(70, 46, 10, g => { for (const [x, y, r] of [[-15, 1, 10], [13, 2, 11], [-1, -6, 9]] as const) { dot(g, x, y - r * 0.8, r, r, t.leaf, 5); mark(g, `M${x - r * 0.4} ${y - r * 1.4} L${x - r * 0.4} ${y - 3} M${x + r * 0.4} ${y - r * 1.4} L${x + r * 0.4} ${y - 3}`, t.leafShade, 2.4); blooms(g, [[x, y - r * 1.8]], "#ff8fb0", 4); } });

/* ---------- Red Canyon: layers, edges, thorns ---------- */
const deadTree = (leaves: boolean): Paint => t => world(150, 170, 14, g => {
  shape(g, "M-12 5 Q-5 -34 -9 -58 L-44 -92 L-52 -118 L-44 -121 L-35 -99 L-7 -78 L-4 -124 L5 -126 L7 -80 L32 -104 L36 -128 L44 -127 L42 -100 L11 -58 Q8 -30 14 5 Q0 11 -12 5 Z", "#8a5a3c", 9); mark(g, "M4 -4 Q2 -34 3 -56 M7 -62 L36 -94 M1 -80 L1 -114", "#63402a", 4);
  if (leaves) for (const [x, y, r] of [[-50, -122, 17], [-28, -100, 13], [2, -132, 18], [40, -130, 18], [26, -104, 13]] as const) clumps(g, [[x, y, r]], t.leaf, t.leafShade, 0.7);
});
const juniper: Paint = t => world(150, 150, 14, g => { shape(g, "M-14 5 Q6 -18 -12 -38 Q-22 -56 -4 -80 L6 -76 Q-6 -56 8 -42 Q22 -24 14 5 Q0 11 -14 5 Z", "#a0583a", 9); mark(g, "M2 0 Q12 -22 -2 -38 Q-10 -52 -2 -68", "#6e3626", 4); clumps(g, [[-36, -72, 22], [30, -58, 20], [0, -92, 28], [-24, -104, 20], [26, -104, 20]], t.leaf, t.leafShade, 0.66); });
/** Flat layers of rock, one on the other. */
const mesa: Paint = t => world(130, 100, 16, g => {
  const layer = (x: number, y: number, w: number, h: number, c: string) => form(g, `M${x - w} ${y} L${x - w + 5} ${y - h} L${x + w - 9} ${y - h - 2} L${x + w} ${y - 3} L${x + w - 12} ${y + 7} L${x - w + 14} ${y + 9} Z`, c, `M${x + w * 0.25} ${y - h - 12} L${x + w * 0.12} ${y + 14} L${x + w + 9} ${y + 14} L${x + w + 9} ${y - h - 12} Z`, mix(c, "#4a1a1c", 0.32), () => mark(g, `M${x - w + 7} ${y - h + 4} L${x + w * 0.2} ${y - h + 3}`, "rgba(255,226,190,.55)", 4), 8);
  layer(0, 2, 50, 20, t.rock); layer(-5, -20, 40, 17, mix(t.rock, "#f0b27e", 0.45)); layer(5, -38, 32, 18, t.rock); layer(-2, -58, 22, 13, mix(t.rock, "#f0b27e", 0.45));
});
/** Three stones that wind and water have left on top of each other. */
const balanced: Paint = t => world(110, 110, 16, g => {
  const stone = (d: string, c: string, shade: string, light: string) => form(g, d, c, shade, mix(c, "#4a1a1c", 0.35), () => mark(g, light, "rgba(255,226,190,.55)", 5)); stone("M-40 6 L-34 -18 L-8 -28 L26 -24 L42 4 Q0 18 -40 6 Z", t.rock, "M50 -34 L10 -26 L2 20 L50 20 Z", "M-28 -14 L-10 -21"); stone("M-22 -26 L-26 -44 L2 -54 L24 -44 L18 -26 L0 -20 Z", mix(t.rock, "#f0b27e", 0.45), "M34 -56 L6 -50 L2 -16 L34 -16 Z", "M-19 -41 L-2 -47"); stone("M-36 -50 L-28 -74 L10 -82 L38 -66 L32 -50 L0 -44 Z", t.rock, "M48 -86 L14 -78 L6 -40 L48 -40 Z", "M-24 -68 L4 -75");
});
const shards: Paint = t => world(130, 110, 16, g => {
  const s = (d: string, dark: string) => form(g, d, t.rock, dark, t.rockShade, undefined, 8); s("M12 4 L22 -52 L38 -60 L50 -4 L34 8 Z", "M38 -66 L32 14 L56 14 L56 -66 Z"); s("M-26 6 L-16 -66 L4 -84 L20 -58 L24 8 L0 14 Z", "M4 -90 L2 20 L34 20 L34 -90 Z"); s("M-50 6 L-42 -30 L-28 -40 L-14 -22 L-8 10 L-30 14 Z", "M-28 -46 L-28 20 L0 20 L0 -46 Z"); mark(g, "M-10 -58 L-14 -20 M28 -44 L24 -16 M-38 -24 L-41 -4", "rgba(255,226,190,.5)", 4.5);
});
const cutStone: Paint = t => world(150, 110, 34, g => { const c = mix(t.rock, "#f0b27e", 0.4); block(g, 0.46, 0.36, 30, t.rock, t.rockShade, c); block(g, 0.3, 0.32, 26, t.rock, t.rockShade, c, 30, -0.08, -0.02); for (const [x, u] of [[-0.3, 0], [0, 0], [0.28, 0]] as const) mark(g, `M${P(x, 0.36, u + 24)} L${P(x, 0.36, u + 13)}`, INK, 4); mark(g, `M${P(-0.44, 0.36, 27)} L${P(0.42, 0.36, 27)}`, "rgba(255,236,204,.5)", 3); });
const thornBush: Paint = t => world(110, 74, 12, g => {
  const d = "M0 4 Q-8 -16 -36 -28 M-14 -14 Q-20 -30 -16 -46 M0 4 Q2 -26 -2 -54 M0 -22 Q12 -34 16 -50 M0 4 Q14 -16 40 -26 M18 -14 Q30 -34 32 -44 M-22 -20 L-40 -14 M24 -18 L42 -10"; stick(g, d, "#8a4a34", 4.5, 6); mark(g, "M-28 -24 l-2 -9 M-16 -34 l-8 -4 M-1 -40 l-8 -4 M9 -32 l9 0 M30 -22 l3 -9 M27 -34 l8 -3", INK, 3.4); for (const [x, y] of [[-37, -30], [-16, -48], [-2, -56], [16, -52], [33, -46], [41, -27], [-41, -13]] as const) dot(g, x, y, 6, 4.4, t.leaf, 4);
});
const sage: Paint = t => world(100, 64, 12, g => { const leaf = mix(t.leaf, "#c9d0b4", 0.5); blades(g, [[-74, 34, 6], [74, 34, 6], [-52, 40, 6], [52, 40, 6], [-30, 46, 6], [30, 46, 6], [-10, 50, 6], [12, 48, 6]], leaf, t.leaf); blooms(g, [[-26, -40], [-8, -50], [12, -48], [28, -38]], "#b77fd0", 4); });
const emberGrass: Paint = () => world(100, 74, 12, g => { blades(g, [[-58, 42, 3], [58, 42, 3], [-34, 50, 3.2], [34, 50, 3.2], [-12, 58, 3.4], [12, 58, 3.4], [0, 48, 3]], "#d8602f", "#8f3420", 0, 3, 5); });
const splinter: Paint = () => world(70, 64, 12, g => { form(g, "M-20 6 L-15 -24 L-10 -40 L-4 -28 L2 -50 L8 -26 L14 -34 L16 -18 L22 6 Q0 14 -20 6 Z", "#8a5a3c", "M4 14 L4 -56 L28 -56 L28 14 Z", "#6a4029", undefined, 8); mark(g, "M-9 -4 L-8 -26 M10 0 L9 -16", "#4d2c1c", 3.4); });
/** Rough square blocks set on each other, seen over the corner. */
const blockPillar = (n: number): Paint => t => world(100, 150, 26, g => { const c = mix(t.rock, "#f0b27e", 0.4); block(g, 0.34, 0.34, 10, t.rockShade, mix(t.rockShade, INK, 0.25), t.rock); let u = 10; for (let i = 0; i < n; i++) { const w = i % 2 ? 0.2 : 0.24, h = [30, 24, 28, 20][i % 4]!; block(g, w, w, h, i % 2 ? c : t.rock, t.rockShade, c, u, (i % 3 - 1) * 0.02); u += h; } if (n > 3) block(g, 0.31, 0.31, 11, c, t.rockShade, mix(c, "#fff0cc", 0.3), u); else { mark(g, `M${P(-0.1, 0.22, u - 4)} L${P(0.02, 0.22, u - 20)} L${P(-0.04, 0.22, u - 32)}`, INK, 3.4); } });
/** A pillar of red rock that is held together with beams and rope, as in a mine. */
const bracedPillar: Paint = t => world(110, 140, 24, g => { form(g, "M-26 8 L-17 -44 L-22 -102 L4 -112 L22 -100 L17 -44 L28 6 Q0 18 -26 8 Z", t.rock, "M4 24 L2 -44 L6 -120 L34 -120 L34 24 Z", t.rockShade, () => mark(g, "M-22 -78 L30 -84 M-20 -30 L30 -24", "rgba(255,226,190,.35)", 5)); stick(g, "M-38 8 L-30 -96 M38 6 L30 -98", "#a5713f", 7); stick(g, "M-40 -84 L38 -88", "#c48a50", 8); mark(g, "M-36 -92 L-26 -78 M-26 -92 L-36 -78 M26 -96 L37 -81 M37 -96 L26 -81", "#f0dcae", 3.4); });
/** A miner's lantern that hangs between three legs. A lamp and never an open fire: the treasure keeper asks for both. */
const canyonLamp: Paint = () => world(90, 130, 12, g => { stick(g, "M-28 5 L0 -106 M28 5 L0 -106 M0 -106 L0 -88", "#7a4a34", 6); shape(g, "M-13 -78 L13 -78 L15 -46 L-15 -46 Z", "#ffd76a", 7); mark(g, "M-5 -76 L-6 -48 M5 -76 L6 -48", "#55484a", 3); shape(g, "M-17 -78 L-6 -90 L6 -90 L17 -78 Z", "#6b5a5a", 6); shape(g, "M-18 -48 L18 -48 L16 -39 L-16 -39 Z", "#6b5a5a", 6); });
const dryBloom: Paint = () => world(60, 44, 10, g => { for (const [x, y, k] of [[-14, 0, -5], [1, 4, 1], [14, -1, 6]] as const) { mark(g, `M${x} ${y} Q${x} ${y - 10} ${x + k} ${y - 22}`, "#8a4a34", 3.5); shape(g, `M${x + k - 6} ${y - 21} Q${x + k} ${y - 34} ${x + k + 6} ${y - 21} Q${x + k} ${y - 16} ${x + k - 6} ${y - 21} Z`, "#ffb03a", 3.5); } });

/* ---------- Storm Plains: slate, moss, everything bent by the wind ---------- */
const pine: Paint = t => world(150, 170, 14, g => {
  shape(g, "M-8 4 L-6 -30 L6 -30 L8 4 Z", "#7a5136", 9); for (const d of ["M-44 -22 L0 -84 L44 -22 Q0 -8 -44 -22 Z", "M-36 -56 L0 -114 L36 -56 Q0 -42 -36 -56 Z", "M-26 -90 L0 -148 L26 -90 Q0 -78 -26 -90 Z"]) shape(g, d, t.leaf, 9); mark(g, "M8 -20 Q26 -20 34 -26 M8 -54 Q22 -54 28 -59 M6 -89 Q15 -89 20 -93", t.leafShade, 6); mark(g, "M-30 -28 L-14 -50 M-24 -61 L-12 -80 M-16 -94 L-6 -112", "rgba(230,255,230,.3)", 5);
});
const windPine: Paint = t => world(180, 150, 14, g => {
  shape(g, "M-22 5 Q-12 -40 14 -84 Q24 -100 40 -108 L42 -100 Q28 -88 22 -74 Q4 -40 -2 5 Q-12 10 -22 5 Z", "#7a5136", 9); mark(g, "M-10 -4 Q-2 -40 18 -76", "#543521", 4);
  for (const [x, y, w] of [[26, -48, 34], [40, -78, 38], [44, -108, 34]] as const) form(g, `M${x - w * 0.8} ${y} Q${x - w * 0.5} ${y - 22} ${x} ${y - 20} Q${x + w * 0.6} ${y - 20} ${x + w} ${y - 8} Q${x + w * 0.4} ${y + 8} ${x - w * 0.8} ${y} Z`, t.leaf, `M${x - w} ${y - 4} Q${x} ${y - 4} ${x + w * 1.2} ${y - 12} L${x + w} ${y + 14} L${x - w} ${y + 14} Z`, t.leafShade, () => mark(g, `M${x - w * 0.4} ${y - 12} Q${x} ${y - 17} ${x + w * 0.4} ${y - 14}`, "rgba(230,255,230,.4)", 4));
});
const birch: Paint = t => world(140, 170, 14, g => { shape(g, "M-9 5 Q-4 -50 0 -104 L9 -104 Q6 -48 10 5 Q0 10 -9 5 Z", "#dfe3dc", 9); mark(g, "M-6 -14 L1 -15 M2 -34 L8 -35 M-3 -52 L3 -53 M3 -72 L8 -73 M-7 -2 L-1 -2", "#4d4a4c", 4); clumps(g, [[-24, -84, 22], [26, -86, 21], [2, -98, 26], [-16, -120, 21], [18, -122, 20], [4, -138, 17]], mix(t.leaf, "#b9c65a", 0.35), t.leaf, 0.9); });
const lichen = (g: G, spots: readonly (readonly [number, number, number])[], color = "#8fb27a") => { for (const [x, y, r] of spots) dot(g, x, y, r, r * 0.6, color); };
const slates: Paint = t => world(130, 110, 16, g => {
  const s = (d: string, dark: string, on?: () => void) => form(g, d, t.rock, dark, t.rockShade, on, 8); s("M-4 4 L10 -78 L30 -84 L44 -70 L34 8 Z", "M26 -90 L18 16 L54 16 L54 -90 Z", () => mark(g, "M8 -50 L16 -74", "rgba(255,255,255,.55)", 5)); s("M-30 8 L-26 -52 L-6 -60 L10 -48 L14 10 L-6 14 Z", "M-4 -66 L-4 20 L24 20 L24 -66 Z", () => { mark(g, "M-20 -44 L-22 -16", "rgba(255,255,255,.55)", 5); shape(g, "M-36 0 Q-20 -12 -8 -2 Q6 -10 20 0 L20 20 L-36 20 Z", MOSS, 0); }); s("M-52 8 L-42 -22 L-24 -26 L-16 10 L-34 14 Z", "M-28 -32 L-32 20 L-8 20 L-8 -32 Z");
});
const mossBoulder: Paint = t => world(120, 90, 16, g => { form(g, "M-46 5 Q-52 -20 -34 -38 L-10 -54 L22 -50 L44 -28 Q50 -8 44 5 Q0 19 -46 5 Z", t.rock, "M60 -56 L22 -50 L10 -20 L-22 0 L-22 20 L60 20 Z", t.rockShade, () => { mark(g, "M-34 -24 L-10 -44", "rgba(255,255,255,.55)", 6); lichen(g, [[-26, -8, 12], [-10, 2, 14], [24, -30, 11], [12, -40, 9], [30, 0, 12]]); lichen(g, [[-4, -26, 6], [34, -14, 5]], "#d9c46a"); }); });
const layeredSlate: Paint = t => world(130, 80, 16, g => { for (const [x, y, w, h] of [[2, 4, 50, 15], [-6, -12, 42, 14], [8, -27, 34, 13], [-4, -41, 22, 11]] as const) form(g, `M${x - w} ${y} L${x - w + 9} ${y - h} L${x + w - 3} ${y - h + 2} L${x + w} ${y + 1} L${x} ${y + 8} Z`, t.rock, `M${x - w} ${y - h * 0.4} L${x + w + 9} ${y - h * 0.35} L${x + w + 9} ${y + 12} L${x - w} ${y + 12} Z`, t.rockShade, () => mark(g, `M${x - w + 12} ${y - h + 3} L${x + w * 0.4} ${y - h + 4}`, "rgba(255,255,255,.5)", 3.5), 7); lichen(g, [[-30, -1, 10], [26, -26, 8]]); });
const fern: Paint = t => world(110, 74, 12, g => { blades(g, [[-78, 46, 7], [78, 46, 7], [-50, 52, 7], [50, 52, 7], [-22, 56, 7], [24, 56, 7]], mix(t.leaf, "#8fcf6a", 0.3), t.leafShade); for (const deg of [-50, -22, 24, 50]) { const a = (deg * Math.PI) / 180; for (const k of [0.4, 0.6, 0.78]) { const x = Math.sin(a) * 52 * k, y = 2 - Math.cos(a) * 52 * k + Math.abs(Math.sin(a)) * 52 * k * k * 0.18; mark(g, `M${x - 5} ${y - 3} L${x} ${y} L${x + 5} ${y - 3}`, t.leafShade, 2.2); } } });
const heather: Paint = t => world(110, 64, 12, g => { clumps(g, [[-26, -10, 20], [24, -10, 20], [0, -20, 24]], mix(t.leaf, "#6b5a86", 0.4), t.leafShade, 0.7); for (const [x, h] of [[-38, 14], [-30, 24], [-20, 28], [-9, 36], [2, 40], [12, 35], [22, 28], [32, 22], [39, 13]] as const) { mark(g, `M${x} ${-h + 4} L${x + 3} ${-h - 11}`, INK, 8.5); mark(g, `M${x} ${-h + 4} L${x + 3} ${-h - 11}`, h % 3 ? "#c27fd6" : "#e2a9ec", 5); } });
/** Low and long, pressed down by the wind. */
const windBush: Paint = t => world(120, 60, 12, g => { form(g, "M-36 5 Q-38 -14 -18 -22 Q0 -40 24 -34 Q46 -38 54 -28 Q42 -24 46 -16 Q54 -12 44 -4 Q40 8 0 9 Q-24 11 -36 5 Z", t.leaf, "M-44 0 Q-6 -6 10 -16 Q34 -20 60 -20 L60 16 L-44 16 Z", t.leafShade, () => mark(g, "M-22 -14 Q-4 -30 20 -28", "rgba(230,255,230,.4)", 5), 8); });
const mossStump: Paint = () => world(80, 56, 12, g => { form(g, "M-24 6 L-19 -26 L19 -26 L24 6 Q0 14 -24 6 Z", "#6f5544", "M4 16 L4 -30 L28 -30 L28 16 Z", "#523c30", () => shape(g, "M-30 -20 Q-16 -10 -8 -18 Q-2 -2 6 -16 Q16 -8 30 -20 L30 -40 L-30 -40 Z", MOSS, 0), 8); dot(g, 0, -26, 19, 9, "#a98d6c", 4); for (const [x, y, r] of [[25, -2, 8], [33, 4, 6]] as const) { stick(g, `M${x} ${y + 5} L${x} ${y - 5}`, "#f0e6d0", 4, 4); shape(g, `M${x - r} ${y - 5} Q${x} ${y - 19} ${x + r} ${y - 5} Z`, "#d9803a", 4); } });
/** Six-sided columns of dark stone, as they stand at the coast. */
const basalt = (list: readonly (readonly [x: number, y: number, h: number])[]): Paint => t => world(110, 150, 20, g => { for (const [x, y, h] of list) { const r = 14, d = `M${x - r} ${y - 3} L${x - r} ${y - h} L${x - r / 2} ${y - h - 6} L${x + r / 2} ${y - h - 6} L${x + r} ${y - h} L${x + r} ${y - 3} L${x + r / 2} ${y + 4} L${x - r / 2} ${y + 4} Z`; form(g, d, t.rock, `M${x + r / 2} ${y - h - 12} L${x + r / 2} ${y + 8} L${x + r + 6} ${y + 8} L${x + r + 6} ${y - h - 12} Z M${x - r - 6} ${y} L${x - r / 2} ${y + 8} L${x - r / 2} ${y - h + 4} L${x - r - 6} ${y - h} Z`, t.rockShade, () => { mark(g, `M${x - 3} ${y - h * 0.4} L${x + 5} ${y - h * 0.42}`, "rgba(42,26,18,.4)", 3); lichen(g, [[x, y - 2, 12]], MOSS); }, 7); shape(g, `M${x - r} ${y - h} L${x - r / 2} ${y - h - 6} L${x + r / 2} ${y - h - 6} L${x + r} ${y - h} L${x + r / 2} ${y - h + 6} L${x - r / 2} ${y - h + 6} Z`, mix(t.rock, "#ffffff", 0.35), 0); } });
/** A small glass lantern under a little roof, on a stout post. */
const stormLamp: Paint = () => world(80, 130, 10, g => { shape(g, "M-8 5 L-7 -64 L7 -64 L8 5 Z", "#6a5648", 8); mark(g, "M-3 -4 L-3 -58", "#8d7767", 3); shape(g, "M-13 -66 L13 -66 L13 -96 L-13 -96 Z", "#ffe9a0", 7); mark(g, "M0 -66 L0 -96", INK, 3); shape(g, "M-29 -94 L0 -120 L29 -94 Q0 -88 -29 -94 Z", "#5b6f7c", 8); mark(g, "M-16 -101 L-2 -113", "rgba(255,255,255,.45)", 4); });
const bluebells: Paint = t => world(60, 48, 10, g => { for (const [x, y, k] of [[-15, 0, -5], [0, 5, 2], [14, -1, 6]] as const) { mark(g, `M${x} ${y} Q${x} ${y - 14} ${x + k} ${y - 24}`, t.leafShade, 3.5); for (const [i, j] of [[-5, -18], [5, -22], [0, -28]] as const) shape(g, `M${x + k * 0.8 + i - 4} ${y + j + 5} Q${x + k * 0.8 + i} ${y + j - 7} ${x + k * 0.8 + i + 4} ${y + j + 5} Z`, "#7fa8f2", 2.6); } });

/* ---------- Night Citadel: dark cut stone, clipped green, brass ---------- */
const BRASS = "#d9a94a", EDGE = "#c9c4ea";
const cypress = (two: boolean): Paint => t => world(120, 180, 14, g => { const tree = (x: number, k: number) => { const X = (n: number) => (x + n * k).toFixed(1), Y = (n: number) => (n * k).toFixed(1); shape(g, `M${X(-6)} 4 L${X(-5)} ${Y(-24)} L${X(5)} ${Y(-24)} L${X(6)} 4 Z`, "#5b4258", 8); form(g, `M${X(0)} ${Y(-160)} Q${X(26)} ${Y(-96)} ${X(24)} ${Y(-44)} Q${X(20)} ${Y(-14)} ${X(0)} ${Y(-13)} Q${X(-20)} ${Y(-14)} ${X(-24)} ${Y(-44)} Q${X(-26)} ${Y(-96)} ${X(0)} ${Y(-160)} Z`, t.leaf, `M${X(2)} ${Y(-170)} Q${X(12)} ${Y(-80)} ${X(-4)} ${Y(-4)} L${X(40)} ${Y(-4)} L${X(40)} ${Y(-170)} Z`, t.leafShade, () => mark(g, `M${X(-14)} ${Y(-52)} Q${X(-14)} ${Y(-92)} ${X(-5)} ${Y(-122)} M${X(-4)} ${Y(-34)} Q${X(-2)} ${Y(-60)} ${X(3)} ${Y(-82)}`, "rgba(210,235,255,.32)", 4)); }; if (two) { tree(20, 0.72); tree(-18, 0.9); } else tree(0, 0.94); });
/** Clipped into two balls. No flowers on it: pairs of dots look like eyes. */
const topiary: Paint = t => world(110, 150, 14, g => { stick(g, "M0 4 L0 -104", "#5b4258", 9, 8); clumps(g, [[0, -52, 32], [0, -106, 23]], t.leaf, t.leafShade, 0.94); mark(g, "M-18 -44 l7 5 M-2 -34 l7 4 M12 -48 l7 4 M-4 -56 l7 5 M12 -66 l6 4 M-10 -98 l6 4 M4 -92 l6 4 M4 -110 l6 4", "rgba(210,235,255,.34)", 3.4); });
const darkFacet: Paint = t => world(120, 100, 16, g => { const c = mix(t.rock, "#4a4470", 0.35); form(g, "M-42 5 L-46 -22 L-22 -58 L4 -74 L30 -46 L44 -20 L40 6 L0 16 Z", c, "M4 -80 L-6 -34 L8 20 L56 20 L56 -80 Z", mix(t.rockShade, "#2a2548", 0.3), () => { shape(g, "M-46 -22 L-22 -58 L4 -74 L-6 -34 Z", mix(c, "#ffffff", 0.22), 0); shape(g, "M-6 -34 L44 -20 L30 -46 L4 -74 Z", mix(t.rockShade, "#4a4470", 0.25), 0); mark(g, "M-36 -26 L-20 -50", "rgba(230,232,255,.65)", 5); }); });
/** Part of a wall that came down. */
const fallenWall: Paint = t => world(150, 100, 34, g => { block(g, 0.34, 0.3, 26, t.rock, t.rockShade, EDGE, 0, 0.12, -0.16); block(g, 0.22, 0.24, 22, t.rock, t.rockShade, EDGE, 26, 0.1, -0.18); block(g, 0.22, 0.2, 20, mix(t.rock, t.cliff, 0.35), t.rockShade, t.rock, 0, -0.24, 0.24); block(g, 0.13, 0.13, 13, t.rock, t.rockShade, EDGE, 0, 0.36, 0.3); });
const rubble: Paint = t => world(130, 74, 18, g => { for (const [x, y, r, c] of [[-26, -10, 21, 0], [22, -12, 23, 0.3], [-2, -26, 20, 0.15], [-40, 5, 12, 0.35], [2, 4, 17, 0], [40, 5, 13, 0.2]] as const) { const k = mix(t.rock, t.cliff, c); form(g, `M${x - r} ${y + 5} L${x - r * 0.8} ${y - r * 0.7} L${x + r * 0.2} ${y - r} L${x + r} ${y - r * 0.3} L${x + r * 0.8} ${y + 8} L${x - r * 0.3} ${y + 10} Z`, k, `M${x + r * 0.2} ${y - r - 6} L${x + r * 0.05} ${y + 14} L${x + r + 6} ${y + 14} L${x + r + 6} ${y - r - 6} Z`, t.rockShade, () => mark(g, `M${x - r * 0.65} ${y - r * 0.5} L${x} ${y - r * 0.75}`, "rgba(230,232,255,.5)", 3.5), 7); } });
const boxBush: Paint = t => world(110, 74, 26, g => { block(g, 0.34, 0.34, 34, t.leaf, t.leafShade, mix(t.leaf, "#a8c8e8", 0.3)); mark(g, `M${P(-0.26, 0.34, 24)} l7 5 M${P(0, 0.34, 14)} l7 5 M${P(0.2, 0.34, 26)} l6 4 M${P(0.34, 0.12, 22)} l6 -4 M${P(0.34, -0.14, 12)} l6 -4 M${P(-0.12, -0.1, 34)} l9 1 M${P(0.12, 0.12, 34)} l9 1`, "rgba(210,235,255,.35)", 3.4); });
/** Leaves in clumps: one smooth ball on a stand would look like something of a fortune teller. */
const potBush: Paint = t => world(90, 104, 14, g => { form(g, "M-21 -24 L21 -24 L15 4 Q0 11 -15 4 Z", t.rock, "M4 -30 L2 14 L28 14 L28 -30 Z", t.rockShade, undefined, 8); shape(g, "M-25 -30 L25 -30 L24 -21 L-24 -21 Z", BRASS, 6); clumps(g, [[-16, -42, 15], [16, -42, 15], [0, -46, 17], [-9, -62, 14], [10, -62, 14], [1, -78, 11]], t.leaf, t.leafShade, 0.9); });
const nightBloom: Paint = t => world(100, 70, 12, g => { clumps(g, [[-22, -12, 20], [22, -12, 20], [0, -24, 22]], t.leafShade, mix(t.leafShade, INK, 0.3), 0.82); for (const [x, y] of [[-28, -16], [-8, -34], [14, -24], [30, -12], [-6, -10]] as const) { for (let i = 0; i < 5; i++) dot(g, x + Math.cos(i * 1.257) * 5, y + Math.sin(i * 1.257) * 4, 3.8, 3.4, "#cfe0ff"); dot(g, x, y, 2.6, 2.4, "#ffe27a"); } });
/** A short stone post with bands of brass. */
const bollard: Paint = t => world(70, 60, 12, g => form(g, "M-17 6 L-14 -34 Q0 -46 14 -34 L17 6 Q0 13 -17 6 Z", t.rock, "M4 14 L4 -48 L24 -48 L24 14 Z", t.rockShade, () => mark(g, "M-20 -26 L20 -26 M-20 -8 L20 -8", BRASS, 5), 8));
/** Square and cut to size, with a band of brass and blue tiles. */
const cutPillar = (h: number, whole: boolean): Paint => t => world(100, 160, 26, g => {
  block(g, 0.33, 0.33, 12, t.cliff, t.cliffShade, t.rock); block(g, 0.21, 0.21, h, t.rock, t.rockShade, EDGE, 12); const band = (u: number, w: number, c: string) => mark(g, `M${P(-0.21, 0.21, u)} L${P(0.21, 0.21, u)} L${P(0.21, -0.21, u)}`, c, w); band(30, 5, BRASS);
  if (whole) { band(h - 6, 13, "#3f7fc0"); band(h - 13, 3.4, BRASS); band(h + 1, 3.4, BRASS); block(g, 0.31, 0.31, 13, t.rock, t.rockShade, EDGE, 12 + h); } else { shape(g, `M${P(-0.21, 0.21, h + 12)} L${P(-0.02, 0.21, h - 4)} L${P(0.08, 0.21, h + 5)} L${P(0.21, 0.21, h - 8)} L${P(0.21, -0.21, h + 13)} L${P(-0.21, -0.21, h + 13)} Z`, EDGE, 0); block(g, 0.13, 0.13, 14, t.rock, t.rockShade, EDGE, 0, -0.2, 0.42); }
});
/** Two slim columns under one stone. */
const twinPillar: Paint = t => world(110, 150, 24, g => { block(g, 0.4, 0.26, 12, t.cliff, t.cliffShade, t.rock); for (const x of [-0.22, 0.22]) { const [a, b] = P(x, 0, 12).split(" ").map(Number) as [number, number]; form(g, `M${a - 9} ${b} L${a - 8} ${b - 82} L${a + 8} ${b - 82} L${a + 9} ${b} Q${a} ${b + 6} ${a - 9} ${b} Z`, t.rock, `M${a + 2} ${b + 10} L${a + 2} ${b - 90} L${a + 14} ${b - 90} L${a + 14} ${b + 10} Z`, t.rockShade, () => mark(g, `M${a - 12} ${b - 40} L${a + 12} ${b - 40}`, BRASS, 5), 7); } block(g, 0.4, 0.26, 14, t.rock, t.rockShade, EDGE, 92); });
/** Tall and of iron, with a lantern on each side. */
const citadelLamp: Paint = () => world(100, 150, 12, g => { shape(g, "M-14 5 L-9 -8 L9 -8 L14 5 Q0 11 -14 5 Z", "#4d4870", 7); stick(g, "M0 -4 L0 -122", "#5f5a86", 6, 7); stick(g, "M-27 -98 Q-26 -114 0 -114 Q26 -114 27 -98", "#5f5a86", 4, 6); for (const x of [-27, 27]) { shape(g, `M${x - 10} -94 L${x + 10} -94 L${x + 7} -70 L${x - 7} -70 Z`, "#ffdf80", 6); shape(g, `M${x - 13} -93 L${x} -104 L${x + 13} -93 Z`, BRASS, 5); } dot(g, 0, -124, 6, 6, BRASS, 5); });
const paleBloom: Paint = t => world(60, 44, 10, g => { for (const [x, y] of [[-15, 0], [1, 5], [14, -2], [-2, -9]] as const) { mark(g, `M${x} ${y} L${x} ${y - 13}`, t.leafShade, 3.5); shape(g, `M${x - 7} ${y - 12} L${x - 6} ${y - 22} L${x - 2} ${y - 17} L${x} ${y - 25} L${x + 2} ${y - 17} L${x + 6} ${y - 22} L${x + 7} ${y - 12} Q${x} ${y - 7} ${x - 7} ${y - 12} Z`, "#d9d2ff", 3); } });

const PAINT = {
  palm: palm(false), datePalm: palm(true), olive: orchard(""), orange: orchard("#ff9a2b"), willow, mossStone, pebbles, flatStone, lilyStone, berryBush, fanPalm, blossomBush, palmStump, limeColumn: limeColumn(98, true, false), limeBroken: limeColumn(62, false, true), limeVine: limeColumn(108, true, true), oasisLamp, meadow: ((t: Theme) => drawPlace("flowers", t, 0)) as Paint, meadowRed: ((t: Theme) => drawPlace("flowers", t, 1)) as Paint, meadowWhite: ((t: Theme) => drawPlace("flowers", t, 2)) as Paint,
  acacia, saguaro: saguaro(false), saguaroBloom: saguaro(true), pricklyPear, mushroomRock, driftRock, archRock, strawTuft, aloe, tumbleweed, bleached, sandColumn: sandColumn(92, true), sandBroken: sandColumn(56, false), fallenDrums, duneLamp, cactusBloom,
  deadTree: deadTree(false), thornTree: deadTree(true), juniper, mesa, balanced, shards, cutStone, thornBush, sage, emberGrass, splinter, blockPillar: blockPillar(4), blockBroken: blockPillar(2), bracedPillar, canyonLamp, dryBloom,
  pine, windPine, birch, slates, mossBoulder, layeredSlate, fern, heather, windBush, mossStump, basalt: basalt([[14, -8, 74], [-15, -4, 98], [2, 6, 54]]), basaltLow: basalt([[14, -8, 40], [-15, -4, 56], [2, 6, 26]]), basaltTall: basalt([[-12, -8, 70], [15, -4, 108], [0, 6, 82]]), stormLamp, bluebells,
  cypress: cypress(false), cypressPair: cypress(true), topiary, darkFacet, fallenWall, rubble, boxBush, potBush, nightBloom, bollard, cutPillar: cutPillar(88, true), cutBroken: cutPillar(48, false), twinPillar, citadelLamp, paleBloom,
} satisfies Record<string, Paint>;
export type WildId = keyof typeof PAINT;
export const WILD = Object.keys(PAINT) as WildId[];
const wildOf = (t: Theme, kind: string): string[] | undefined => t.wild[kind as WildKind];
/** The name of what stands there: its picture is made once for each name. */
export const lookOf = (t: Theme, kind: string, look: number) => { const list = wildOf(t, kind); return list ? (list[look % list.length] as WildId) : null; };
/** Anything that stands on a map: in the way of its region, or the same everywhere. */
export function drawProp(kind: string, t: Theme, look: number): Drawing { const id = lookOf(t, kind, look); return id ? PAINT[id](t) : drawPlace(kind, t, look); }
export const drawTree = (t: Theme, look: number) => drawProp("tree", t, look);
