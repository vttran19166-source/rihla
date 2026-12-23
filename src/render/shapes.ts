import type { Theme } from "../content/acts";
import { BASES, RARITIES } from "../content/items";
import { lookOf, type Item } from "../core/items";

/** Things of the world and equipment, drawn in code: thick dark outline, flat colours, two or three shades. */
type G = CanvasRenderingContext2D;
export interface Drawing { canvas: HTMLCanvasElement; ax: number; ay: number; scale: number }
const INK = "#2a1a12";
/** A canvas whose middle bottom is the point 0,0; y goes up as a negative number. */
export function drawing(w: number, h: number, below: number, paint: (g: G) => void, scale = 1.6): Drawing {
  const canvas = document.createElement("canvas"); canvas.width = Math.ceil(w * scale); canvas.height = Math.ceil((h + below) * scale);
  const g = canvas.getContext("2d")!; g.scale(scale, scale); g.translate(w / 2, h); g.lineJoin = g.lineCap = "round"; paint(g);
  return { canvas, ax: 0.5, ay: h / (h + below), scale };
}
const shape = (g: G, d: string, fill: string, line = 5, ink = INK) => { const p = new Path2D(d); if (line) { g.strokeStyle = ink; g.lineWidth = line; g.stroke(p); } g.fillStyle = fill; g.fill(p); };
const mark = (g: G, d: string, color: string, width: number) => { g.strokeStyle = color; g.lineWidth = width; g.stroke(new Path2D(d)); };

export function drawTree(t: Theme, look: number): Drawing {
  return drawing(150, 170, 14, g => {
    if (t.tree === "palm") {
      shape(g, "M-9 4 Q-4 -50 6 -104 L17 -102 Q9 -48 12 4 Z", "#b57b43", 9); mark(g, "M-6 -14 L11 -18 M-3 -38 L11 -42 M1 -62 L13 -66 M4 -84 L15 -87", "#85552b", 4);
      const leaf = ["M11 -104 Q-30 -142 -64 -98 Q-28 -112 8 -96 Z", "M11 -104 Q48 -146 72 -104 Q42 -116 12 -96 Z", "M10 -106 Q-22 -170 -46 -138 Q-16 -134 6 -100 Z", "M12 -106 Q34 -172 58 -144 Q36 -138 16 -100 Z", "M9 -103 Q-34 -104 -48 -62 Q-22 -88 10 -94 Z", "M12 -103 Q54 -106 60 -66 Q38 -90 12 -94 Z"];
      for (const d of leaf) shape(g, d, t.leaf, 9); for (const d of leaf) shape(g, d, t.leaf, 0); mark(g, "M8 -103 Q-28 -124 -52 -103 M14 -103 Q44 -126 62 -106 M9 -100 Q-24 -98 -40 -74 M15 -100 Q44 -98 52 -78", t.leafShade, 4);
      if (look % 2) { for (const [x, y] of [[4, -93], [13, -91], [21, -95]] as const) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = "#c2612c"; g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fill(); } }
    } else if (t.tree === "cactus") {
      shape(g, "M-14 4 L-14 -88 Q0 -112 14 -88 L14 4 Z", t.leaf, 9); shape(g, "M-14 -34 L-34 -34 Q-44 -36 -44 -48 L-44 -70 Q-36 -82 -27 -70 L-27 -52 L-14 -52 Z", t.leaf, 9); shape(g, "M14 -46 L32 -46 Q42 -48 42 -60 L42 -80 Q34 -92 25 -80 L25 -64 L14 -64 Z", t.leaf, 9);
      shape(g, "M-14 4 L-14 -88 Q0 -112 14 -88 L14 4 Z", t.leaf, 0); mark(g, "M-5 -6 L-5 -88 M6 -2 L6 -90 M-36 -44 L-36 -68 M34 -56 L34 -78", t.leafShade, 4); if (look % 2) shape(g, "M-8 -103 L0 -116 L8 -103 Z", "#ef6f7d", 5);
    } else if (t.tree === "pine") {
      shape(g, "M-8 4 L-6 -30 L6 -30 L8 4 Z", "#7a5136", 9); const tiers = ["M-44 -22 L0 -84 L44 -22 Q0 -8 -44 -22 Z", "M-36 -56 L0 -114 L36 -56 Q0 -42 -36 -56 Z", "M-26 -90 L0 -148 L26 -90 Q0 -78 -26 -90 Z"];
      for (const d of tiers) { shape(g, d, t.leaf, 9); shape(g, d.replace(/L0 -(\d+) L/, "Q-6 -20 6 -14 L"), t.leaf, 0); } mark(g, "M8 -20 Q26 -20 34 -26 M8 -54 Q22 -54 28 -59 M6 -89 Q15 -89 20 -93", t.leafShade, 6);
    } else { shape(g, "M-10 4 Q-6 -34 -8 -58 L-40 -92 L-34 -98 L-6 -76 L-2 -118 L6 -118 L6 -78 L36 -110 L42 -104 L10 -58 Q8 -30 12 4 Z", "#8a5a3c", 9); mark(g, "M4 -4 Q2 -34 3 -56 M6 -60 L30 -92", "#63402a", 4); }
  });
}
export function drawRock(t: Theme, look: number): Drawing {
  return drawing(110, 90, 14, g => {
    const d = ["M-40 6 Q-48 -22 -26 -44 Q-4 -66 20 -52 Q44 -36 42 4 Q0 18 -40 6 Z", "M-34 6 L-30 -34 L-8 -70 L14 -60 L18 -36 L36 -28 L38 4 Q0 16 -34 6 Z", "M-44 4 Q-44 -26 -20 -30 Q-10 -56 14 -46 Q26 -42 28 -24 Q46 -20 44 4 Q0 18 -44 4 Z"][look % 3]!;
    shape(g, d, t.rock, 9); g.save(); g.clip(new Path2D(d)); shape(g, "M50 -70 L18 -60 Q8 -20 -14 -4 L-50 0 L-50 20 L50 20 Z", t.rockShade, 0); mark(g, "M-22 -34 Q-14 -44 -4 -46", "rgba(255,255,255,.55)", 6); g.restore();
  });
}
export const drawBush = (t: Theme) => drawing(90, 60, 10, g => { const d = "M-32 4 Q-44 -14 -26 -22 Q-22 -42 -2 -36 Q18 -46 24 -24 Q42 -16 32 4 Q0 12 -32 4 Z"; shape(g, d, t.leaf, 8); g.save(); g.clip(new Path2D(d)); shape(g, "M-40 -4 Q-10 -12 4 -20 Q22 -22 44 -20 L44 14 L-40 14 Z", t.leafShade, 0); g.restore(); });
export const drawStump = () => drawing(70, 50, 12, g => { shape(g, "M-22 6 L-18 -26 L18 -26 L22 6 Q0 14 -22 6 Z", "#8f5f3a", 8); g.beginPath(); g.ellipse(0, -26, 18, 9, 0, 0, 7); g.fillStyle = "#dcae74"; g.strokeStyle = INK; g.lineWidth = 4; g.fill(); g.stroke(); mark(g, "M-8 -26 Q0 -31 8 -26", "#a97a48", 3); });
export const drawLamp = () => drawing(60, 130, 10, g => { shape(g, "M-5 4 L-4 -78 L4 -78 L5 4 Z", "#6b4a33", 8); shape(g, "M-14 -78 L14 -78 L18 -108 L-18 -108 Z", "#ffd76a", 8); shape(g, "M-22 -108 L0 -124 L22 -108 Z", "#d2622d", 7); mark(g, "M0 -80 L0 -106", INK, 3); });
export const drawJar = () => drawing(56, 60, 8, g => { const d = "M-9 -44 L-10 -36 Q-26 -24 -19 -4 Q-14 5 0 5 Q14 5 19 -4 Q26 -24 10 -36 L9 -44 Z"; shape(g, d, "#d67a43", 8); g.save(); g.clip(new Path2D(d)); shape(g, "M4 -50 Q8 -20 -4 8 L30 8 L30 -50 Z", "#ac5528", 0); mark(g, "M-26 -20 Q0 -13 26 -20", "#f6dfa9", 5); g.restore(); shape(g, "M-13 -50 L13 -50 L12 -43 L-12 -43 Z", "#e99a5f", 5); });
export function drawChest(open: boolean, word: boolean): Drawing {
  const wood = word ? "#2c9a94" : "#b8703a", shade = word ? "#1d716d" : "#8a4d24";
  return drawing(110, 100, 12, g => {
    if (open) shape(g, "M-38 -34 L-34 -72 Q0 -86 34 -72 L38 -34 Z", shade, 9);
    shape(g, "M-38 4 L-40 -36 L40 -36 L38 4 Q0 12 -38 4 Z", wood, 9); shape(g, "M10 9 L12 -36 L40 -36 L38 4 Z", shade, 0);
    if (open) shape(g, "M-36 -36 Q-20 -52 -4 -44 Q12 -56 36 -36 Z", "#ffd34f", 5); else { shape(g, "M-42 -34 Q-42 -66 0 -68 Q42 -66 42 -34 Z", wood, 9); mark(g, "M-28 -40 Q-28 -58 -8 -60", "rgba(255,255,255,.45)", 5); }
    mark(g, "M-26 6 L-27 -34 M26 6 L27 -34", "#f2c14b", 7); shape(g, "M-9 -42 L9 -42 L9 -24 L0 -16 L-9 -24 Z", "#ffd34f", 5);
    if (word && !open) { g.fillStyle = "#fff3cf"; g.font = "800 30px 'Noto Naskh Arabic', serif"; g.textAlign = "center"; g.strokeStyle = INK; g.lineWidth = 5; g.strokeText("ض", 0, -70); g.fillText("ض", 0, -70); }
  });
}
export const drawCage = (front: boolean) => drawing(130, 150, 14, g => {
  if (!front) { shape(g, "M-52 0 Q0 -26 52 0 Q0 26 -52 0 Z", "#8a5a34", 8); return; }
  for (const x of [-46, -24, 0, 24, 46]) { const y = Math.sqrt(Math.max(0, 1 - (x / 52) ** 2)) * 13; mark(g, `M${x} ${y} L${x} ${y - 118}`, INK, 13); mark(g, `M${x} ${y} L${x} ${y - 118}`, "#c08a4c", 6); }
  shape(g, "M-56 -112 Q0 -92 56 -112 L48 -128 Q0 -144 -48 -128 Z", "#a26a38", 8); mark(g, "M-52 -46 Q0 -26 52 -46", INK, 11); mark(g, "M-52 -46 Q0 -26 52 -46", "#a26a38", 5);
});
export const drawWell = (used: boolean) => drawing(130, 150, 20, g => {
  mark(g, "M-38 -14 L-38 -96 M38 -14 L38 -96", INK, 15); mark(g, "M-38 -14 L-38 -96 M38 -14 L38 -96", "#8f5f3a", 7); shape(g, "M-58 -92 L0 -132 L58 -92 Q0 -80 -58 -92 Z", "#d2622d", 9); mark(g, "M-20 -98 L-6 -118 M14 -97 L8 -118", "#9c4119", 4);
  shape(g, "M-48 -26 L-46 2 Q0 24 46 2 L48 -26 Z", "#cdbb9d", 9); mark(g, "M-44 -10 Q0 10 44 -10 M-16 2 L-16 13 M18 3 L18 13", "#988666", 4); g.beginPath(); g.ellipse(0, -27, 47, 17, 0, 0, 7); g.fillStyle = "#e6d8bd"; g.strokeStyle = INK; g.lineWidth = 5; g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -26, 34, 11, 0, 0, 7); g.fillStyle = used ? "#6e5a44" : "#46b8d6"; g.fill(); g.stroke(); if (!used) mark(g, "M-18 -28 Q-6 -33 6 -30", "#d6f6ff", 4);
});
export const drawExit = (open: boolean) => drawing(190, 190, 18, g => {
  if (open) { shape(g, "M-44 2 L-44 -92 Q0 -142 44 -92 L44 2 Q0 12 -44 2 Z", "#ffe9a6", 6); shape(g, "M-26 4 L-26 -82 Q0 -112 26 -82 L26 4 Q0 9 -26 4 Z", "#fffbe6", 0); }
  else { shape(g, "M-44 2 L-44 -92 Q0 -142 44 -92 L44 2 Q0 12 -44 2 Z", "#7d5130", 6); mark(g, "M-22 4 L-22 -112 M0 6 L0 -120 M22 4 L22 -112 M-42 -60 L42 -60 M-42 -24 L42 -24", "#4f301b", 5); }
  shape(g, "M-78 6 L-74 -112 Q-60 -170 0 -174 Q60 -170 74 -112 L78 6 L44 6 L44 -88 Q0 -138 -44 -88 L-44 6 Z", "#d9a35c", 9); shape(g, "M58 6 L56 -108 Q48 -146 0 -160 L0 -174 Q60 -170 74 -112 L78 6 Z", "#b37c3d", 0);
  mark(g, "M-72 -40 L-46 -40 M46 -40 L74 -40 M-72 -84 L-46 -84 M46 -84 L72 -84 M-30 -160 L-24 -122 M30 -160 L24 -122", "#85562c", 4); shape(g, "M0 -186 L12 -168 L0 -150 L-12 -168 Z", "#2c9a94", 5);
});
export const drawPotion = () => drawing(44, 50, 6, g => { shape(g, "M-6 -38 L-6 -28 Q-18 -20 -14 -4 Q-10 3 0 3 Q10 3 14 -4 Q18 -20 6 -28 L6 -38 Z", "#e23f3f", 7); shape(g, "M-8 -44 L8 -44 L7 -36 L-7 -36 Z", "#c99a5b", 5); mark(g, "M-7 -16 Q-8 -10 -5 -6", "#ffb3a8", 4); });
export const drawCoins = () => drawing(50, 40, 8, g => { for (const [x, y] of [[-9, -4], [9, -5], [0, -13]] as const) { g.beginPath(); g.ellipse(x, y, 11, 8, 0, 0, 7); g.fillStyle = "#ffcf3f"; g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fill(); g.beginPath(); g.ellipse(x, y - 1, 5, 3, 0, 0, 7); g.fillStyle = "#e09a1e"; g.fill(); } });

const METAL: [string, string, string][] = [["#c9a27a", "#8f6a48", "#f0dcc0"], ["#e0a044", "#a9691f", "#ffe0a0"], ["#d8604a", "#9a3527", "#ffb9a4"], ["#7fb6d6", "#4a7fa3", "#dff4ff"], ["#8d7fd0", "#5a4d9a", "#dcd4ff"]];
/** A picture of a piece of equipment: 100 by 100, the origin in the middle at the bottom. */
export function drawItem(item: Item): Drawing {
  const [m, d, l] = METAL[lookOf(item)]!, base = BASES[item.base]!, glow = item.rarity === 4 ? "#ffb13d" : l;
  return drawing(100, 100, 0, g => {
    g.translate(0, -50);
    if (base.hero === "wanderer") { g.rotate(0.7); shape(g, "M-7 14 Q-18 -20 6 -46 Q18 -40 10 14 Z", m, 7); mark(g, "M-3 8 Q-9 -16 6 -38", glow, 4); shape(g, "M-16 13 L18 13 L18 21 L-16 21 Z", "#f2c14b", 6); shape(g, "M-4 21 L6 21 L5 40 L-3 40 Z", "#7a4a2b", 6); }
    else if (base.hero === "archer") { mark(g, "M-24 -36 L-24 36", "#f6ecd2", 3); mark(g, "M-24 -38 Q-10 -30 6 -20 Q26 0 6 20 Q-10 30 -24 38", INK, 16); mark(g, "M-24 -38 Q-10 -30 6 -20 Q26 0 6 20 Q-10 30 -24 38", m, 9); mark(g, "M-12 -30 Q12 -18 15 -2", glow, 3); mark(g, "M13 -8 L13 8", d, 11); }
    else if (base.hero === "breaker") { g.rotate(0.6); mark(g, "M0 -12 L0 42", INK, 14); mark(g, "M0 -12 L0 42", "#9a6536", 7); shape(g, "M-30 -38 L30 -38 L34 -8 L-34 -8 Z", m, 7); shape(g, "M8 -38 L30 -38 L34 -8 L10 -8 Z", d, 0); mark(g, "M-22 -31 L-2 -31", glow, 4); }
    else if (base.slot === "helmet") { shape(g, "M-32 16 Q-34 -34 0 -36 Q34 -34 32 16 L16 16 L16 -2 L-16 -2 L-16 16 Z", m, 7); shape(g, "M6 -34 Q34 -30 32 16 L16 16 L16 -2 L8 -2 Z", d, 0); shape(g, "M-34 -8 L34 -8 L34 2 L-34 2 Z", "#f2c14b", 5); mark(g, "M-22 -14 Q-18 -26 -6 -28", glow, 4); }
    else if (base.slot === "armor") { shape(g, "M-18 -36 Q0 -24 18 -36 L38 -24 L30 -6 L24 -8 L26 36 L-26 36 L-24 -8 L-30 -6 L-38 -24 Z", m, 7); shape(g, "M6 -30 L18 -36 L38 -24 L30 -6 L24 -8 L26 36 L6 36 Z", d, 0); mark(g, "M-22 14 L22 14", "#f2c14b", 6); mark(g, "M-16 -20 L-16 4", glow, 4); }
    else if (base.slot === "gloves") for (const s of [-1, 1]) { g.save(); g.translate(s * 17, 4); g.scale(s, 1); shape(g, "M-12 26 L-12 -8 Q-12 -28 2 -28 Q14 -28 13 -8 L20 -10 Q22 2 12 8 L11 26 Z", m, 7); shape(g, "M-13 14 L12 14 L12 27 L-13 27 Z", d, 5); mark(g, "M-5 -14 L-5 -2", glow, 4); g.restore(); }
    else if (base.slot === "belt") { shape(g, "M-42 -12 Q0 4 42 -12 L42 10 Q0 26 -42 10 Z", m, 7); mark(g, "M-36 4 Q0 18 36 4", d, 4); shape(g, "M-13 -14 L13 -14 L13 22 L-13 22 Z", "#f2c14b", 6); shape(g, "M-5 -6 L5 -6 L5 13 L-5 13 Z", d, 3); }
    else for (const x of [-20, 18]) shape(g, `M${x - 11} -30 L${x + 9} -30 L${x + 9} 6 L${x + 22} 14 L${x + 22} 26 L${x - 12} 26 Z`, x < 0 ? d : m, 7);
    if (base.slot === "boots") { mark(g, "M8 -20 L26 -20", "#f2c14b", 6); mark(g, "M12 -8 L12 10", glow, 4); }
  });
}
const urls = new Map<string, string>();
export function itemUrl(item: Item): string {
  const key = `${item.base}-${lookOf(item)}-${item.rarity === 4}`;
  if (!urls.has(key)) urls.set(key, drawItem(item).canvas.toDataURL());
  return urls.get(key)!;
}
export const rarityColor = (r: number) => RARITIES[r]!.color;
