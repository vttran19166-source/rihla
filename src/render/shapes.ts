import type { WareId } from "../content/wayfarers";
import type { Theme } from "../content/acts";
import { RARITIES } from "../content/items";

/** Things of the world and equipment, drawn in code: thick dark outline, flat colours, two or three shades. */
export type G = CanvasRenderingContext2D;
export interface Drawing { canvas: HTMLCanvasElement; ax: number; ay: number; scale: number }
export const INK = "#2a1a12";
/** A canvas whose middle bottom is the point 0,0; y goes up as a negative number. */
export function drawing(w: number, h: number, below: number, paint: (g: G) => void, scale = 1.6, lit = false): Drawing {
  const canvas = document.createElement("canvas"); canvas.width = Math.ceil(w * scale); canvas.height = Math.ceil((h + below) * scale);
  const g = canvas.getContext("2d")!; g.scale(scale, scale); g.translate(w / 2, h); g.lineJoin = g.lineCap = "round"; paint(g);
  if (lit) {
    // light from the top left, shade at the foot and on the right: gives every flat shape some body
    g.globalCompositeOperation = "source-atop"; const a = g.createLinearGradient(-w * 0.35, -h, w * 0.4, below); a.addColorStop(0, "rgba(255,246,214,.34)"); a.addColorStop(0.42, "rgba(255,240,200,0)"); a.addColorStop(0.62, "rgba(30,18,60,0)"); a.addColorStop(1, "rgba(30,18,60,.34)"); g.fillStyle = a; g.fillRect(-w, -h - 10, w * 2, h + below + 20);
    const b = g.createLinearGradient(0, -34, 0, below); b.addColorStop(0, "rgba(30,18,60,0)"); b.addColorStop(1, "rgba(30,18,60,.3)"); g.fillStyle = b; g.fillRect(-w, -34, w * 2, 34 + below); g.globalCompositeOperation = "source-over";
  }
  return { canvas, ax: 0.5, ay: h / (h + below), scale };
}
/** The same, with light and shade: for everything that stands in the world. */
export const world = (w: number, h: number, below: number, paint: (g: G) => void) => drawing(w, h, below, paint, 1.6, true);
export const shape = (g: G, d: string, fill: string, line = 5, ink = INK) => { const p = new Path2D(d); if (line) { g.strokeStyle = ink; g.lineWidth = line; g.stroke(p); } g.fillStyle = fill; g.fill(p); };
export const mark = (g: G, d: string, color: string, width: number) => { g.strokeStyle = color; g.lineWidth = width; g.stroke(new Path2D(d)); };

export function drawTree(t: Theme, look: number): Drawing {
  return world(150, 170, 14, g => {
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
  return world(110, 90, 14, g => {
    const d = ["M-40 6 Q-48 -22 -26 -44 Q-4 -66 20 -52 Q44 -36 42 4 Q0 18 -40 6 Z", "M-34 6 L-30 -34 L-8 -70 L14 -60 L18 -36 L36 -28 L38 4 Q0 16 -34 6 Z", "M-44 4 Q-44 -26 -20 -30 Q-10 -56 14 -46 Q26 -42 28 -24 Q46 -20 44 4 Q0 18 -44 4 Z"][look % 3]!;
    shape(g, d, t.rock, 9); g.save(); g.clip(new Path2D(d)); shape(g, "M50 -70 L18 -60 Q8 -20 -14 -4 L-50 0 L-50 20 L50 20 Z", t.rockShade, 0); mark(g, "M-22 -34 Q-14 -44 -4 -46", "rgba(255,255,255,.55)", 6); g.restore();
  });
}
export const drawBush = (t: Theme) => world(90, 60, 10, g => { const d = "M-32 4 Q-44 -14 -26 -22 Q-22 -42 -2 -36 Q18 -46 24 -24 Q42 -16 32 4 Q0 12 -32 4 Z"; shape(g, d, t.leaf, 8); g.save(); g.clip(new Path2D(d)); shape(g, "M-40 -4 Q-10 -12 4 -20 Q22 -22 44 -20 L44 14 L-40 14 Z", t.leafShade, 0); g.restore(); });
export const drawStump = () => world(70, 50, 12, g => { shape(g, "M-22 6 L-18 -26 L18 -26 L22 6 Q0 14 -22 6 Z", "#8f5f3a", 8); g.beginPath(); g.ellipse(0, -26, 18, 9, 0, 0, 7); g.fillStyle = "#dcae74"; g.strokeStyle = INK; g.lineWidth = 4; g.fill(); g.stroke(); mark(g, "M-8 -26 Q0 -31 8 -26", "#a97a48", 3); });
export const drawLamp = () => world(60, 130, 10, g => { shape(g, "M-5 4 L-4 -78 L4 -78 L5 4 Z", "#6b4a33", 8); shape(g, "M-14 -78 L14 -78 L18 -108 L-18 -108 Z", "#ffd76a", 8); shape(g, "M-22 -108 L0 -124 L22 -108 Z", "#d2622d", 7); mark(g, "M0 -80 L0 -106", INK, 3); });
export const drawJar = () => world(56, 60, 8, g => { const d = "M-9 -44 L-10 -36 Q-26 -24 -19 -4 Q-14 5 0 5 Q14 5 19 -4 Q26 -24 10 -36 L9 -44 Z"; shape(g, d, "#d67a43", 8); g.save(); g.clip(new Path2D(d)); shape(g, "M4 -50 Q8 -20 -4 8 L30 8 L30 -50 Z", "#ac5528", 0); mark(g, "M-26 -20 Q0 -13 26 -20", "#f6dfa9", 5); g.restore(); shape(g, "M-13 -50 L13 -50 L12 -43 L-12 -43 Z", "#e99a5f", 5); });
/** A keg of hot pepper: a red band with a pepper on it, and a fuse of rope. */
export const drawKeg = () => world(64, 84, 14, g => { const d = "M-18 0 Q-26 -23 -18 -46 L18 -46 Q26 -23 18 0 Q0 11 -18 0 Z"; shape(g, d, "#c2452f", 8); shape(g, "M5 5 Q10 -23 5 -46 L18 -46 Q26 -23 18 0 Q12 4 5 5 Z", "#8f2c20", 0); mark(g, "M-21 -9 Q0 1 21 -9 M-21 -36 Q0 -27 21 -36", "#4d4a4c", 5); shape(g, "M-9 -24 Q-6 -10 9 -11 Q2 -17 1 -27 Q-5 -31 -9 -24 Z", "#ffd35c", 3); mark(g, "M-4 -28 L-2 -33", "#6fb544", 4); g.beginPath(); g.ellipse(0, -46, 18, 8, 0, 0, 7); g.fillStyle = "#e0694a"; g.strokeStyle = INK; g.lineWidth = 4; g.fill(); g.stroke(); mark(g, "M0 -47 Q8 -58 2 -66", INK, 8); mark(g, "M0 -47 Q8 -58 2 -66", "#e8d3a0", 4); });
/** Gadgets that stand on the ground: a kettle over a small fire, a red flag, and a catapult whose arm is drawn apart so that it can swing. */
export const drawKettle = () => world(110, 104, 14, g => {
  mark(g, "M-36 2 L0 -92 L36 2", INK, 12); mark(g, "M-36 2 L0 -92 L36 2", "#a5713f", 6); mark(g, "M0 -90 L0 -58", INK, 5);
  shape(g, "M-20 4 Q-24 -12 -10 -22 Q-6 -10 0 -26 Q8 -12 12 -20 Q24 -10 18 4 Z", "#ff7a2c", 5); shape(g, "M-9 3 Q-10 -8 0 -15 Q10 -6 8 3 Z", "#ffd35c", 0);
  shape(g, "M-30 -50 Q-34 -16 0 -14 Q34 -16 30 -50 Z", "#55606e", 8); shape(g, "M8 -15 Q34 -18 30 -50 L16 -50 Q20 -28 8 -15 Z", "#3a4350", 0);
  g.beginPath(); g.ellipse(0, -50, 31, 9, 0, 0, 7); g.fillStyle = "#e0a92e"; g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.fill(); mark(g, "M-12 -51 L-6 -50 M6 -53 L12 -51 M-2 -48 L3 -48", "#6fb544", 4);
});
export const drawFlag = () => world(120, 146, 12, g => {
  mark(g, "M-28 2 L-28 -134", INK, 13); mark(g, "M-28 2 L-28 -134", "#a5713f", 6);
  shape(g, "M-26 -132 Q4 -146 24 -130 Q38 -120 54 -126 L46 -98 L54 -70 Q34 -62 18 -74 Q0 -86 -26 -74 Z", "#d23a30", 8); shape(g, "M18 -74 Q0 -86 -26 -74 L-26 -90 Q2 -100 20 -88 Q34 -80 48 -84 L54 -70 Q34 -62 18 -74 Z", "#9c241f", 0);
  mark(g, "M-20 -108 Q6 -120 24 -107 Q36 -99 46 -103", "#ffd35c", 6); shape(g, "M-42 4 Q-40 -12 -26 -11 Q-12 -12 -12 4 Z", "#a08a70", 5);
});
export const drawCatapult = () => world(120, 84, 14, g => {
  shape(g, "M-46 -16 L46 -16 L46 -4 L-46 -4 Z", "#b8703a", 7); shape(g, "M-26 -14 L-6 -64 L6 -64 L26 -14 L12 -14 L0 -46 L-12 -14 Z", "#a5713f", 7); mark(g, "M-16 -28 L16 -28", "#e8d3a0", 5);
  for (const x of [-34, 34]) { g.beginPath(); g.arc(x, -4, 13, 0, 7); g.fillStyle = "#8a4d24"; g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fill(); g.beginPath(); g.arc(x, -4, 4, 0, 7); g.fillStyle = "#ffd35c"; g.fill(); }
});
/** Its middle bottom is the axle. */
export const drawArm = () => world(60, 84, 34, g => { mark(g, "M0 22 L0 -62", INK, 14); mark(g, "M0 22 L0 -62", "#d29a58", 7); shape(g, "M-13 14 L13 14 L11 32 L-11 32 Z", "#77747f", 6); shape(g, "M-18 -70 Q0 -46 18 -70 L14 -56 Q0 -40 -14 -56 Z", "#8a4d24", 6); });
/** A full sack on the back of a raider that runs away. */
export const drawSack = () => world(76, 76, 10, g => { shape(g, "M-10 -44 Q-34 -34 -30 -10 Q-26 6 0 6 Q28 6 30 -12 Q32 -34 10 -44 Z", "#c99a55", 8); shape(g, "M8 -44 Q32 -34 30 -12 Q28 6 6 6 Q22 -16 8 -44 Z", "#9c7038", 0); shape(g, "M-10 -44 Q-18 -56 -12 -60 Q0 -54 12 -60 Q18 -56 10 -44 Z", "#d9ae6a", 5); mark(g, "M-11 -44 L11 -44", "#7a4a24", 6); g.beginPath(); g.arc(-3, -18, 9, 0, 7); g.fillStyle = "#ffd35c"; g.strokeStyle = INK; g.lineWidth = 3.5; g.fill(); g.stroke(); });
export function drawChest(open: boolean, word: boolean): Drawing {
  const wood = word ? "#2c9a94" : "#b8703a", shade = word ? "#1d716d" : "#8a4d24";
  return world(110, 100, 12, g => {
    if (open) shape(g, "M-38 -34 L-34 -72 Q0 -86 34 -72 L38 -34 Z", shade, 9);
    shape(g, "M-38 4 L-40 -36 L40 -36 L38 4 Q0 12 -38 4 Z", wood, 9); shape(g, "M10 9 L12 -36 L40 -36 L38 4 Z", shade, 0);
    if (open) shape(g, "M-36 -36 Q-20 -52 -4 -44 Q12 -56 36 -36 Z", "#ffd34f", 5); else { shape(g, "M-42 -34 Q-42 -66 0 -68 Q42 -66 42 -34 Z", wood, 9); mark(g, "M-28 -40 Q-28 -58 -8 -60", "rgba(255,255,255,.45)", 5); }
    mark(g, "M-26 6 L-27 -34 M26 6 L27 -34", "#f2c14b", 7); shape(g, "M-9 -42 L9 -42 L9 -24 L0 -16 L-9 -24 Z", "#ffd34f", 5);
    if (word && !open) { g.fillStyle = "#fff3cf"; g.font = "800 30px 'Noto Naskh Arabic', serif"; g.textAlign = "center"; g.strokeStyle = INK; g.lineWidth = 5; g.strokeText("ض", 0, -70); g.fillText("ض", 0, -70); }
  });
}
/** One of the three chests of the treasure keeper, closed or open and empty: the find lies in front of it. */
export const drawPick = (wood: string, shade: string, open: boolean) => world(110, 100, 12, g => {
  if (open) shape(g, "M-38 -34 L-34 -72 Q0 -86 34 -72 L38 -34 Z", shade, 9);
  shape(g, "M-38 4 L-40 -36 L40 -36 L38 4 Q0 12 -38 4 Z", wood, 9); shape(g, "M10 9 L12 -36 L40 -36 L38 4 Z", shade, 0);
  if (open) shape(g, "M-35 -36 Q0 -50 35 -36 Q0 -28 -35 -36 Z", "#4b3222", 5); else { shape(g, "M-42 -34 Q-42 -66 0 -68 Q42 -66 42 -34 Z", wood, 9); mark(g, "M-28 -40 Q-28 -58 -8 -60", "rgba(255,255,255,.55)", 5); }
  mark(g, "M-26 6 L-27 -34 M26 6 L27 -34", "#f2c14b", 7); if (!open) shape(g, "M-9 -42 L9 -42 L9 -24 L0 -16 L-9 -24 Z", "#ffd34f", 5);
});
/** What a lost traveler can ask for: a skin with water, the key of a house, or a loaf of bread. */
export const drawWare = (id: WareId) => world(96, 92, 14, g => {
  g.beginPath(); g.ellipse(0, 0, 38, 13, 0, 0, 7); g.fillStyle = "rgba(255,246,214,.55)"; g.fill();
  if (id === "water") { shape(g, "M-12 -62 L-14 -50 Q-36 -40 -32 -16 Q-28 4 0 4 Q28 4 32 -16 Q36 -40 14 -50 L12 -62 Z", "#a8703a", 8); shape(g, "M-13 -76 L13 -76 L12 -60 L-12 -60 Z", "#f3e3bd", 6); shape(g, "M0 -40 Q15 -22 13 -14 Q10 -4 0 -4 Q-10 -4 -13 -14 Q-15 -22 0 -40 Z", "#46b8d6", 5); mark(g, "M-6 -16 Q-6 -10 -1 -9", "#d6f6ff", 4); }
  else if (id === "key") { const ring = (w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(-18, -30, 14, 0, 7); g.stroke(); }; ring(19, INK); mark(g, "M-4 -26 L34 -14 M22 -17 L18 -4 M34 -14 L30 -2", INK, 17); ring(9, "#c98a4a"); mark(g, "M-4 -26 L34 -14 M22 -17 L18 -4 M34 -14 L30 -2", "#c98a4a", 8); shape(g, "M-34 -50 L-20 -64 L-6 -50 L-6 -36 L-34 -36 Z", "#f3e3bd", 5); shape(g, "M-24 -36 L-24 -46 L-16 -46 L-16 -36 Z", "#8a4a26", 0); }
  else { shape(g, "M-36 -14 Q-38 -44 0 -46 Q38 -44 36 -14 Q34 4 0 4 Q-34 4 -36 -14 Z", "#dc9a4c", 8); mark(g, "M-18 -36 L-10 -22 M-2 -40 L6 -24 M14 -37 L22 -22", "#8f5320", 6); mark(g, "M-28 -20 Q-28 -34 -20 -36", "rgba(255,240,200,.7)", 4); }
});
/** The same as a small picture in a line of text. */
export const wareUrl = (() => { const made = new Map<WareId, string>(); return (id: WareId) => { if (!made.has(id)) made.set(id, drawWare(id).canvas.toDataURL()); return made.get(id)!; }; })();
export const drawCage = (front: boolean) => world(130, 150, 14, g => {
  if (!front) { shape(g, "M-52 0 Q0 -26 52 0 Q0 26 -52 0 Z", "#8a5a34", 8); return; }
  for (const x of [-46, -24, 0, 24, 46]) { const y = Math.sqrt(Math.max(0, 1 - (x / 52) ** 2)) * 13; mark(g, `M${x} ${y} L${x} ${y - 118}`, INK, 13); mark(g, `M${x} ${y} L${x} ${y - 118}`, "#c08a4c", 6); }
  shape(g, "M-56 -112 Q0 -92 56 -112 L48 -128 Q0 -144 -48 -128 Z", "#a26a38", 8); mark(g, "M-52 -46 Q0 -26 52 -46", INK, 11); mark(g, "M-52 -46 Q0 -26 52 -46", "#a26a38", 5);
});
export const drawWell = (used: boolean) => world(130, 150, 20, g => {
  mark(g, "M-38 -14 L-38 -96 M38 -14 L38 -96", INK, 15); mark(g, "M-38 -14 L-38 -96 M38 -14 L38 -96", "#8f5f3a", 7); shape(g, "M-58 -92 L0 -132 L58 -92 Q0 -80 -58 -92 Z", "#d2622d", 9); mark(g, "M-20 -98 L-6 -118 M14 -97 L8 -118", "#9c4119", 4);
  shape(g, "M-48 -26 L-46 2 Q0 24 46 2 L48 -26 Z", "#cdbb9d", 9); mark(g, "M-44 -10 Q0 10 44 -10 M-16 2 L-16 13 M18 3 L18 13", "#988666", 4); g.beginPath(); g.ellipse(0, -27, 47, 17, 0, 0, 7); g.fillStyle = "#e6d8bd"; g.strokeStyle = INK; g.lineWidth = 5; g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -26, 34, 11, 0, 0, 7); g.fillStyle = used ? "#6e5a44" : "#46b8d6"; g.fill(); g.stroke(); if (!used) mark(g, "M-18 -28 Q-6 -33 6 -30", "#d6f6ff", 4);
});
/** A key that stands upright on a cloth, so it can be seen from far. */
export const drawKey = (gold: boolean) => world(90, 96, 16, g => {
  const c = gold ? "#ffcf3f" : "#b9c6cf", d = gold ? "#c98a1c" : "#7a8894"; g.beginPath(); g.ellipse(0, 0, 36, 13, 0, 0, 7); g.fillStyle = "rgba(255,226,130,.5)"; g.fill();
  const ring = (w: number, color: string) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(0, -66, 14, 0, 7); g.stroke(); };
  ring(18, INK); mark(g, "M0 -52 L0 -6 M0 -10 L16 -10 M0 -24 L13 -24", INK, 17); ring(9, c); mark(g, "M0 -52 L0 -6 M0 -10 L16 -10 M0 -24 L13 -24", c, 8); mark(g, "M3 -50 L3 -8", d, 3); mark(g, "M-9 -73 Q-5 -79 3 -79", "rgba(255,255,255,.8)", 3.5);
});
/** A door between two stone posts across a corridor. wide: tiles that it closes. alongX: the way through runs along x. */
export const drawDoor = (gold: boolean | "keeper", alongX: boolean, wide: number, open: boolean) => world(wide * 52 + 130, wide * 26 + 150, wide * 26 + 46, g => {
  const half = wide / 2, H = 84, ask = gold === "keeper", c = ask ? "#2fc0b6" : gold ? "#ffcf3f" : "#8d99a5", at = (s: number, d: number, up: number) => (alongX ? P(d, s, up) : P(s, d, up)), post = (s: number) => { block(g, 0.2, 0.2, H + 16, "#b9a88c", "#8c7b63", "#dccdb0", 0, alongX ? 0 : s, alongX ? s : 0); block(g, 0.26, 0.26, 10, "#cbbb9e", "#9d8b70", "#eadcc0", H + 16, alongX ? 0 : s, alongX ? s : 0); };
  const leaf = (p: (k: number, up: number) => string, planks: number) => {
    const line = (k1: number, u1: number, k2: number, u2: number) => `M${p(k1, u1)} L${p(k2, u2)}`; shape(g, `M${p(0, 0)} L${p(1, 0)} L${p(1, H)} L${p(0, H)} Z`, ask ? "#a8703a" : gold ? "#9a5a2a" : "#7d5233", 8);
    for (let i = 1; i < planks; i++) mark(g, line(i / planks, 2, i / planks, H - 2), "rgba(42,20,12,.5)", 3); for (const u of [18, H - 20]) { mark(g, line(0, u, 1, u), INK, 12); mark(g, line(0, u, 1, u), c, 7); }
  };
  post(-half - 0.05);
  if (open) leaf((k, up) => at(-half + 0.1, -k * 1.1, up), 3);
  else { leaf((k, up) => at(-half + k * wide, 0, up), wide * 3); const [x, y] = at(0, 0, H * 0.48).split(" ").map(Number) as [number, number]; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fill(); if (ask) { g.fillStyle = INK; g.font = "800 26px 'Noto Naskh Arabic', serif"; g.textAlign = "center"; g.fillText("؟", x, y + 9); } else shape(g, `M${x} ${y - 8} a5 5 0 0 1 3 9 l2 8 l-10 0 l2 -8 a5 5 0 0 1 3 -9 Z`, INK, 0); }
  post(half + 0.05);
});
/** A wooden road sign with a letter on it. */
export const drawSign = (used: boolean, letter = "ك") => world(130, 140, 14, g => {
  shape(g, "M-7 6 L-7 -104 L7 -104 L7 6 Q0 10 -7 6 Z", "#8f5f3a", 7); shape(g, "M-50 -98 L34 -98 L56 -70 L34 -42 L-50 -42 Z", used ? "#b98c5a" : "#d99b52", 9); mark(g, "M-40 -88 L30 -88 M-40 -52 L30 -52", used ? "#97703f" : "#b37c3d", 4);
  g.fillStyle = used ? "#6b4a2b" : "#fff3cf"; g.strokeStyle = INK; g.lineWidth = 6; g.font = "800 40px 'Noto Naskh Arabic', serif"; g.textAlign = "center"; if (!used) g.strokeText(letter, -4, -58); g.fillText(letter, -4, -58);
});
/** A pit in the ground: covered with thin sticks, open with somebody in it, or broken and of no use. */
export const drawPit = (state: "set" | "open" | "shut") => drawing(170, 60, 60, g => {
  const oval = (rx: number, ry: number, y: number, fill: string, line = 0) => { g.beginPath(); g.ellipse(0, y, rx, ry, 0, 0, 7); g.fillStyle = fill; if (line) { g.strokeStyle = INK; g.lineWidth = line; g.stroke(); } g.fill(); };
  oval(76, 40, 0, "#a8623c", 7); if (state === "shut") { oval(60, 30, 0, "#7d452b"); oval(50, 23, 3, "#8f5233"); mark(g, "M-42 -8 L-12 6 M-20 14 L16 2 M10 -14 L38 -4 M22 14 L46 6", "#c79a5f", 6); return; }
  oval(64, 32, 0, "#2c1812"); oval(54, 24, 5, "#160c0a"); if (state === "open") { mark(g, "M-66 -16 L-46 -4 M50 -20 L66 -8 M-60 18 L-44 8 M46 10 L62 20", "#c79a5f", 6); return; }
  for (const w of [10, 5]) mark(g, "M-62 -10 L56 -20 M-68 6 L68 -2 M-54 20 L60 16 M-40 -28 L-28 28 M-8 -33 L2 33 M26 -30 L36 26", w === 10 ? INK : "#c79a5f", w);
  for (const [x, y] of [[-44, 2], [14, 8], [42, -10], [-14, -14]] as const) shape(g, `M${x - 11} ${y} Q${x} ${y - 10} ${x + 11} ${y} Q${x} ${y + 9} ${x - 11} ${y} Z`, "#7fa04a", 4);
});
/** The board next to a pit. The picture of what lies in the pit comes on top. */
export const drawBoard = () => world(100, 130, 12, g => { shape(g, "M-6 6 L-6 -50 L6 -50 L6 6 Q0 9 -6 6 Z", "#8f5f3a", 7); shape(g, "M-38 -112 Q0 -118 38 -112 L38 -44 Q0 -40 -38 -44 Z", "#fff0cd", 9); });
/** Something for the Citrus Bandit King to run into. */
export function drawCrash(ar: string): Drawing {
  if (ar === "بَاب") return drawGate("#b8703a", false, false); 
  if (ar === "خَيْمَة") return world(210, 170, 26, g => { shape(g, "M-86 6 L-4 -128 L4 -128 L86 6 Q0 26 -86 6 Z", "#e9d3a4", 9); shape(g, "M4 -128 L86 6 Q60 14 40 15 Z", "#c4a56d", 0); shape(g, "M-20 -100 L-54 12 L-30 14 L-8 -122 Z M20 -100 L56 11 L34 15 L8 -122 Z", "#c8452f", 0); shape(g, "M0 -84 L-28 15 Q0 18 28 15 Z", "#4b2f1e", 6); mark(g, "M0 -128 L0 -152", INK, 12); mark(g, "M0 -128 L0 -152", "#8f5f3a", 5); mark(g, "M-86 6 L-100 14 M86 6 L100 14", "#8f5f3a", 7); });
  if (ar === "حَجَر") return world(150, 130, 24, g => { const d = "M-58 8 Q-68 -30 -42 -66 Q-10 -98 28 -78 Q62 -54 58 6 Q0 26 -58 8 Z"; shape(g, d, "#b3a690", 9); g.save(); g.clip(new Path2D(d)); shape(g, "M70 -104 L30 -84 Q14 -30 -18 -6 L-70 2 L-70 30 L70 30 Z", "#8b7e69", 0); g.restore(); mark(g, "M-34 -48 Q-24 -64 -8 -68", "rgba(255,255,255,.6)", 7); mark(g, "M10 -50 L20 -34 L14 -20", "#6b5f4d", 5); });
  return world(190, 190, 20, g => { shape(g, "M-15 6 L-11 -66 L13 -66 L17 6 Q0 14 -15 6 Z", "#8f5f3a", 9); mark(g, "M-3 -8 L-2 -56", "#6d4426", 4); shape(g, "M-20 -56 Q-78 -52 -74 -98 Q-78 -138 -36 -142 Q-14 -176 22 -154 Q66 -158 68 -112 Q84 -66 30 -58 Q4 -42 -20 -56 Z", "#6fae3a", 9); shape(g, "M30 -58 Q84 -66 68 -112 Q62 -84 24 -80 Q-14 -72 -48 -66 Q-34 -52 -20 -56 Q4 -42 30 -58 Z", "#4f8a2c", 0); mark(g, "M-50 -110 Q-46 -124 -30 -124 M0 -138 Q12 -144 24 -136", "rgba(255,255,255,.5)", 6); });
}
/** A painted way for water: a single door with a round top, or a wide gate with two leaves. Open, the water comes out below. */
export const drawGate = (paint: string, wide: boolean, open: boolean) => world(210, 190, 24, g => {
  const w = wide ? 62 : 38, top = wide ? -104 : -98, leaf = wide ? `M${-w} 4 L${-w} ${top} L${w} ${top} L${w} 4 Z` : `M${-w} 4 L${-w} ${top + 16} Q0 ${top - 38} ${w} ${top + 16} L${w} 4 Z`;
  shape(g, wide ? `M${-w - 20} 8 L${-w - 20} -134 L${w + 20} -134 L${w + 20} 8 Z` : `M${-w - 20} 8 L${-w - 20} -92 Q0 -168 ${w + 20} -92 L${w + 20} 8 Z`, "#cbb894", 9); mark(g, `M${-w - 18} -40 L${-w - 3} -40 M${w + 3} -40 L${w + 18} -40 M${-w - 18} -76 L${-w - 3} -76 M${w + 3} -76 L${w + 18} -76`, "#94825f", 4);
  if (wide) for (const x of [-w - 10, w + 10]) shape(g, `M${x - 14} -132 L${x - 14} -150 L${x + 14} -150 L${x + 14} -132 Z`, "#e4d6ba", 6);
  shape(g, leaf, open ? "#1f86ad" : paint, 7); if (open) { mark(g, `M${-w * 0.5} ${top + 24} L${-w * 0.5} 0 M0 ${top + 14} L0 2 M${w * 0.5} ${top + 24} L${w * 0.5} 0`, "#8fe0ff", 8); return; }
  mark(g, wide ? `M0 2 L0 ${top + 2} M${-w} -22 L${w} -22 M${-w} -82 L${w} -82` : `M-13 2 L-13 ${top - 2} M13 2 L13 ${top - 2}`, "rgba(42,26,18,.45)", 4); for (const x of wide ? [-10, 10] : [24]) { g.beginPath(); g.arc(x, -50, 6, 0, 7); g.fillStyle = "#ffd35c"; g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fill(); }
});
/** The water on the back of the camel. */
export const drawJug = () => world(70, 70, 10, g => { shape(g, "M-12 -46 L12 -46 L10 -36 Q28 -26 24 -6 Q18 6 0 6 Q-18 6 -24 -6 Q-28 -26 -10 -36 Z", "#4aa8d8", 7); mark(g, "M-14 -20 Q-14 -28 -6 -32", "rgba(255,255,255,.8)", 5); shape(g, "M-14 -52 L14 -52 L14 -44 L-14 -44 Z", "#d9ae6a", 5); });
export const drawExit = (open: boolean) => world(190, 190, 18, g => {
  if (open) { shape(g, "M-44 2 L-44 -92 Q0 -142 44 -92 L44 2 Q0 12 -44 2 Z", "#ffe9a6", 6); shape(g, "M-26 4 L-26 -82 Q0 -112 26 -82 L26 4 Q0 9 -26 4 Z", "#fffbe6", 0); }
  else { shape(g, "M-44 2 L-44 -92 Q0 -142 44 -92 L44 2 Q0 12 -44 2 Z", "#7d5130", 6); mark(g, "M-22 4 L-22 -112 M0 6 L0 -120 M22 4 L22 -112 M-42 -60 L42 -60 M-42 -24 L42 -24", "#4f301b", 5); }
  shape(g, "M-78 6 L-74 -112 Q-60 -170 0 -174 Q60 -170 74 -112 L78 6 L44 6 L44 -88 Q0 -138 -44 -88 L-44 6 Z", "#d9a35c", 9); shape(g, "M58 6 L56 -108 Q48 -146 0 -160 L0 -174 Q60 -170 74 -112 L78 6 Z", "#b37c3d", 0);
  mark(g, "M-72 -40 L-46 -40 M46 -40 L74 -40 M-72 -84 L-46 -84 M46 -84 L72 -84 M-30 -160 L-24 -122 M30 -160 L24 -122", "#85562c", 4); shape(g, "M0 -186 L12 -168 L0 -150 L-12 -168 Z", "#2c9a94", 5);
});
export const drawPotion = () => drawing(44, 50, 6, g => { shape(g, "M-6 -38 L-6 -28 Q-18 -20 -14 -4 Q-10 3 0 3 Q10 3 14 -4 Q18 -20 6 -28 L6 -38 Z", "#e23f3f", 7); shape(g, "M-8 -44 L8 -44 L7 -36 L-7 -36 Z", "#c99a5b", 5); mark(g, "M-7 -16 Q-8 -10 -5 -6", "#ffb3a8", 4); });
export const drawCoins = () => drawing(50, 40, 8, g => { for (const [x, y] of [[-9, -4], [9, -5], [0, -13]] as const) { g.beginPath(); g.ellipse(x, y, 11, 8, 0, 0, 7); g.fillStyle = "#ffcf3f"; g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fill(); g.beginPath(); g.ellipse(x, y - 1, 5, 3, 0, 0, 7); g.fillStyle = "#e09a1e"; g.fill(); } });

export const rarityColor = (r: number) => RARITIES[r]!.color;

/* ---------- places: ruins, camps, villages, gardens ---------- */
/** A point on the ground, in tiles from the middle, raised by up. */
export const P = (x: number, y: number, up = 0) => `${((x - y) * 52).toFixed(1)} ${((x + y) * 26 - up).toFixed(1)}`;
/** A block that stands square on the tiles: left and right side and the top. */
export function block(g: G, hx: number, hy: number, h: number, left: string, right: string, top: string, from = 0, x = 0, y = 0) {
  shape(g, `M${P(x - hx, y + hy, from)} L${P(x + hx, y + hy, from)} L${P(x + hx, y - hy, from)} L${P(x + hx, y - hy, from + h)} L${P(x - hx, y - hy, from + h)} L${P(x - hx, y + hy, from + h)} Z`, left, 8);
  shape(g, `M${P(x + hx, y + hy, from)} L${P(x + hx, y - hy, from)} L${P(x + hx, y - hy, from + h)} L${P(x + hx, y + hy, from + h)} Z`, right, 0);
  shape(g, `M${P(x - hx, y + hy, from + h)} L${P(x + hx, y + hy, from + h)} L${P(x + hx, y - hy, from + h)} L${P(x - hx, y - hy, from + h)} Z`, top, 0); mark(g, `M${P(x - hx, y + hy, from + h)} L${P(x + hx, y + hy, from + h)} L${P(x + hx, y - hy, from + h)} M${P(x + hx, y + hy, from + h)} L${P(x + hx, y + hy, from)}`, "rgba(42,26,18,.55)", 2.5);
}
/** Rows of stones on the two sides of a block. */
function stones(g: G, hx: number, hy: number, h: number, color: string, rows: number) {
  let d = ""; for (let i = 1; i < rows; i++) { const u = (h * i) / rows; d += `M${P(-hx, hy, u)} L${P(hx, hy, u)} L${P(hx, -hy, u)}`; }
  for (let i = 0; i < rows; i++) { const u = (h * i) / rows, v = (h * (i + 1)) / rows; for (let k = 1; k < 4; k++) { const f = (k - (i % 2 ? 0.5 : 0)) / 3.5; if (hx > 0.3) d += `M${P(-hx + 2 * hx * f, hy, u)} L${P(-hx + 2 * hx * f, hy, v)}`; if (hy > 0.3) d += `M${P(hx, hy - 2 * hy * f, u)} L${P(hx, hy - 2 * hy * f, v)}`; } }
  mark(g, d, color, 2.2);
}
const PLACES: Record<string, (t: Theme, look: number) => Drawing> = {
  wall: (t, look) => world(120, 130, 34, g => { const hx = look === 1 ? 0.22 : 0.5, hy = look === 1 ? 0.5 : 0.22, h = look === 2 ? 34 : 62; block(g, hx, hy, h, t.cliff, t.cliffShade, t.rock); stones(g, hx, hy, h, "rgba(42,26,18,.32)", look === 2 ? 2 : 4); if (look < 2) block(g, hx * 0.42, hy * 0.42 + 0.06, 13, t.cliff, t.cliffShade, t.rock, h, look === 1 ? 0 : -0.22, look === 1 ? -0.22 : 0); if (look === 2) shape(g, "M-34 14 L-28 2 L-14 4 L-12 16 Z", t.rock, 5); }),
  pillar: (t, look) => world(80, 140, 22, g => { const h = [96, 62, 112][look % 3]!; shape(g, "M-26 4 L0 17 L26 4 L26 -8 L0 -20 L-26 -8 Z", t.rockShade, 7); shape(g, `M-16 -4 L-15 ${-h} L15 ${look === 1 ? -h + 12 : -h} L16 -4 Q0 6 -16 -4 Z`, t.rock, 8); shape(g, `M4 1 L5 ${-h} L15 ${look === 1 ? -h + 12 : -h} L16 -4 Z`, t.rockShade, 0); mark(g, `M-8 -8 L-7 ${-h + 8}`, "rgba(255,255,255,.35)", 4); mark(g, "M-15 -36 L-4 -33 M4 -58 L15 -61", "rgba(42,26,18,.4)", 3); if (look !== 1) shape(g, `M-23 ${-h} L23 ${-h} L20 ${-h - 14} L-20 ${-h - 14} Z`, t.rock, 7); }),
  crate: (_, look) => world(80, 90, 24, g => { block(g, 0.32, 0.32, 36, "#b57a42", "#8a5730", "#d6a064"); mark(g, `M${P(-0.32, 0.32, 9)} L${P(0.32, 0.32, 9)} L${P(0.32, -0.32, 9)} M${P(-0.32, 0.32, 27)} L${P(0.32, 0.32, 27)} L${P(0.32, -0.32, 27)}`, "#6b4125", 3); if (look === 1) block(g, 0.2, 0.2, 24, "#c48a50", "#96613a", "#e2b378", 36, -0.05, -0.05); }),
  barrel: () => world(60, 70, 14, g => { const d = "M-17 0 Q-24 -22 -17 -44 L17 -44 Q24 -22 17 0 Q0 11 -17 0 Z"; shape(g, d, "#a86a38", 8); shape(g, "M5 5 Q10 -22 5 -44 L17 -44 Q24 -22 17 0 Q12 4 5 5 Z", "#7f4c26", 0); mark(g, "M-20 -10 Q0 0 20 -10 M-20 -33 Q0 -24 20 -33", "#4d4a4c", 5); g.beginPath(); g.ellipse(0, -44, 17, 8, 0, 0, 7); g.fillStyle = "#cf9457"; g.strokeStyle = INK; g.lineWidth = 4; g.fill(); g.stroke(); }),
  fence: (_, look) => world(100, 70, 30, g => { const s = look === 1 ? -1 : 1; for (const f of [-0.42, 0, 0.42]) { const x = f * 52 * s, y = f * 26; mark(g, `M${x} ${y} L${x} ${y - 36}`, INK, 13); mark(g, `M${x} ${y} L${x} ${y - 36}`, "#a9713f", 7); } for (const u of [13, 27]) { mark(g, `M${-27 * s} ${-13.5 - u} L${27 * s} ${13.5 - u}`, INK, 11); mark(g, `M${-27 * s} ${-13.5 - u} L${27 * s} ${13.5 - u}`, "#c48a50", 5); } }),
  hut: (_, look) => world(270, 230, 70, g => { block(g, 0.95, 0.95, 78, "#e2b987", "#b98a5a", "#edcfa0"); mark(g, `M${P(-0.95, 0.95, 60)} L${P(0.95, 0.95, 60)} L${P(0.95, -0.95, 60)}`, "#a3713f", 5); shape(g, `M${P(-0.25, 0.95, 0)} L${P(0.3, 0.95, 0)} L${P(0.3, 0.95, 44)} Q${P(0.02, 0.95, 66)} ${P(-0.25, 0.95, 44)} Z`, "#5b3a24", 5); shape(g, `M${P(0.95, 0.2, 30)} L${P(0.95, -0.35, 30)} L${P(0.95, -0.35, 54)} L${P(0.95, 0.2, 54)} Z`, "#3e6f86", 5); if (look % 2) { shape(g, "M-58 -78 Q-56 -148 0 -152 Q56 -148 58 -78 Q0 -52 -58 -78 Z", "#f0d9ae", 8); shape(g, "M16 -64 Q40 -110 14 -150 Q56 -142 58 -78 Q40 -68 16 -64 Z", "#cda56f", 0); } else { shape(g, `M${P(-1.15, 1.15, 74)} L${P(1.15, 1.15, 74)} L${P(1.15, -1.15, 74)} L0 -166 Z`, "#c9a24e", 8); shape(g, `M${P(1.15, 1.15, 74)} L${P(1.15, -1.15, 74)} L0 -166 Z`, "#9c7830", 0); mark(g, `M0 -160 L${P(0.3, 1.15, 78)} M0 -160 L${P(-0.5, 1.15, 78)} M0 -160 L${P(1.15, 0.2, 78)}`, "#7d5d22", 3); } }),
  tower: (t, look) => world(230, 270, 60, g => { const h = look === 1 ? 118 : 170; block(g, 0.72, 0.72, h, t.cliff, t.cliffShade, t.rock); stones(g, 0.72, 0.72, h, "rgba(42,26,18,.3)", 7); shape(g, `M${P(-0.12, 0.72, h * 0.5)} L${P(0.16, 0.72, h * 0.5)} L${P(0.16, 0.72, h * 0.5 + 30)} Q${P(0.02, 0.72, h * 0.5 + 44)} ${P(-0.12, 0.72, h * 0.5 + 30)} Z`, INK, 0); const top = [[-0.55, 0.55], [0, 0.6], [0.55, 0.55], [0.6, 0], [0.55, -0.55], [-0.55, -0.55]].filter((_, i) => look !== 1 || i % 2); for (const [x, y] of top.sort((a, b) => a[0]! + a[1]! - b[0]! - b[1]!)) block(g, 0.17, 0.17, 20, t.cliff, t.cliffShade, t.rock, h, x, y); if (look !== 1) { mark(g, `M0 ${-h} L0 ${-h - 66}`, INK, 9); mark(g, `M0 ${-h} L0 ${-h - 66}`, "#a9713f", 4); shape(g, `M2 ${-h - 66} L44 ${-h - 56} L30 ${-h - 46} L44 ${-h - 34} L2 ${-h - 32} Z`, "#c4402f", 5); } }),
  hay: () => world(90, 70, 20, g => { shape(g, "M-32 4 Q-38 -40 0 -46 Q38 -40 32 4 Q0 20 -32 4 Z", "#e6bd4c", 8); mark(g, "M-22 2 Q-24 -24 -6 -40 M-4 9 Q-6 -20 2 -42 M14 8 Q16 -18 8 -40 M26 2 Q26 -22 14 -38", "#b88a24", 3.5); mark(g, "M-30 -14 Q0 0 30 -14", "#8f5f2c", 5); }),
  reeds: (t, look) => world(60, 80, 8, g => { for (const [x, h, k] of [[-14, 46, -6], [-5, 62, -2], [5, 54, 4], [14, 40, 8]] as const) { mark(g, `M${x} 2 Q${x + k * 0.3} ${-h / 2} ${x + k} ${-h}`, INK, 7); mark(g, `M${x} 2 Q${x + k * 0.3} ${-h / 2} ${x + k} ${-h}`, t.grass, 3.4); if (look !== 2 || x > 0) { mark(g, `M${x + k} ${-h} L${x + k * 1.2} ${-h - 11}`, INK, 10); mark(g, `M${x + k} ${-h} L${x + k * 1.2} ${-h - 11}`, "#8f5a30", 5.5); } } }),
  flowers: (t, look) => world(60, 40, 10, g => { const c = ["#ffd84a", "#ff7f9c", "#ffffff"][look % 3]!; for (const [x, y] of [[-15, 0], [0, 5], [14, -2], [-4, -10]] as const) { mark(g, `M${x} ${y} L${x} ${y - 14}`, t.leafShade, 3.5); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.257) * 4.4, y - 16 + Math.sin(i * 1.257) * 3.6, 3.4, 0, 7); g.fillStyle = c; g.fill(); } g.beginPath(); g.arc(x, y - 16, 2.6, 0, 7); g.fillStyle = "#c8742a"; g.fill(); } }),
  // both lie flat: the rust-red rim and the holes say that something comes out here
  spikes: (t) => world(110, 64, 32, g => { shape(g, "M0 -26 L50 0 L0 26 L-50 0 Z", "#8d8177", 6); shape(g, "M0 -18 L36 0 L0 18 L-36 0 Z", t.cliffShade, 4); mark(g, "M0 -26 L50 0 L0 26 L-50 0 Z", "#c4502f", 3); for (const [x, y] of [[-20, 0], [0, -9], [0, 9], [20, 0], [0, 0]] as const) { g.beginPath(); g.ellipse(x, y, 6, 3.4, 0, 0, 7); g.fillStyle = INK; g.fill(); mark(g, `M${x} ${y + 1} L${x} ${y - 7}`, "#e3e7ea", 3); } }),
  vent: () => world(110, 64, 32, g => { shape(g, "M-46 0 Q-30 -25 0 -25 Q32 -25 46 0 Q32 25 0 25 Q-32 25 -46 0 Z", "#8d7466", 6); shape(g, "M-30 0 Q-18 -15 0 -15 Q20 -15 30 0 Q20 15 0 15 Q-20 15 -30 0 Z", "#ff7a2c", 5); mark(g, "M-18 -9 L-18 9 M-6 -14 L-6 14 M6 -14 L6 14 M18 -9 L18 9", INK, 5); }),
  crop: (t, look) => world(60, 60, 10, g => { for (const x of [-14, 0, 14]) { mark(g, `M${x} 3 L${x} -28`, INK, 7); mark(g, `M${x} 3 L${x} -28`, look ? "#c79a34" : t.leaf, 3.4); if (look) { mark(g, `M${x} -26 L${x + 2} -42`, INK, 11); mark(g, `M${x} -26 L${x + 2} -42`, "#f0c84e", 6.5); } else shape(g, `M${x} -18 Q${x - 14} -34 ${x - 12} -16 Z M${x} -22 Q${x + 14} -38 ${x + 12} -20 Z`, t.leaf, 3.5); } }),
  fountain: () => world(230, 130, 62, g => { g.beginPath(); g.ellipse(0, 4, 82, 42, 0, 0, 7); g.fillStyle = "#b7a68a"; g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); g.fill(); g.beginPath(); g.ellipse(0, -12, 82, 42, 0, 0, 7); g.fillStyle = "#e4d6ba"; g.lineWidth = 5; g.stroke(); g.fill(); g.beginPath(); g.ellipse(0, -11, 66, 32, 0, 0, 7); g.fillStyle = "#46b8d6"; g.stroke(); g.fill(); mark(g, "M-44 -14 Q-26 -26 -6 -24 M12 4 Q30 2 42 -8", "#c5f1fb", 4); shape(g, "M-10 -10 L-8 -54 L8 -54 L10 -10 Q0 -4 -10 -10 Z", "#d8c8a8", 6); shape(g, "M-34 -58 Q0 -38 34 -58 Q30 -72 0 -72 Q-30 -72 -34 -58 Z", "#e4d6ba", 6); mark(g, "M-2 -70 Q0 -104 -26 -62 M2 -70 Q2 -104 26 -62 M0 -72 L0 -98", "#a6e8f7", 5); }),
  cart: () => world(130, 100, 26, g => { shape(g, "M-46 -16 L-52 -52 L34 -62 L42 -24 Z", "#a86a38", 8); mark(g, "M-46 -34 L38 -44", "#7f4c26", 4); mark(g, "M40 -28 L60 -6", INK, 11); mark(g, "M40 -28 L60 -6", "#c48a50", 5); shape(g, "M-46 -54 Q-30 -84 -8 -70 Q14 -88 30 -64 Z", "#e6bd4c", 6); for (const [x, y] of [[-22, -6], [22, -12]] as const) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#8f5f3a"; g.lineWidth = 6; g.stroke(); mark(g, `M${x - 16} ${y} L${x + 16} ${y} M${x} ${y - 16} L${x} ${y + 16}`, "#8f5f3a", 4); } }),
  fire: () => world(70, 80, 18, g => { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; shape(g, `M${Math.cos(a) * 24 - 7} ${Math.sin(a) * 12 + 3} q7 -13 14 0 q-7 5 -14 0 Z`, "#9b948c", 4); } mark(g, "M-16 4 L16 -7 M-16 -7 L16 4", INK, 12); mark(g, "M-16 4 L16 -7 M-16 -7 L16 4", "#8f5f3a", 6); shape(g, "M-15 -4 Q-22 -26 -6 -38 Q-6 -26 2 -28 Q0 -44 10 -56 Q10 -38 17 -28 Q22 -12 13 -3 Q0 5 -15 -4 Z", "#ff7a2c", 6); shape(g, "M-7 -4 Q-10 -18 0 -26 Q2 -18 8 -16 Q10 -6 5 -3 Q-1 0 -7 -4 Z", "#ffe36a", 0); }),
  stall: (_, look) => world(200, 170, 56, g => { for (const [x, y] of [[-0.7, -0.6], [0.7, -0.6]] as const) { mark(g, `M${P(x, y)} L${P(x, y, 104)}`, INK, 12); mark(g, `M${P(x, y)} L${P(x, y, 104)}`, "#8f5f3a", 6); } block(g, 0.72, 0.4, 32, "#b57a42", "#8a5730", "#d6a064"); const goods = ["#ff9a2b", "#e8332e", "#6fae3a"][look % 3]!; for (let i = 0; i < 6; i++) { g.beginPath(); const [x, y] = P(-0.55 + i * 0.22, i % 2 ? 0.1 : -0.12, 36).split(" ").map(Number); g.arc(x!, y!, 8, 0, 7); g.fillStyle = goods; g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); g.fill(); } for (const [x, y] of [[-0.7, 0.55], [0.7, 0.55]] as const) { mark(g, `M${P(x, y)} L${P(x, y, 78)}`, INK, 12); mark(g, `M${P(x, y)} L${P(x, y, 78)}`, "#a9713f", 6); } const cloth = ["#c4402f", "#2c9a94", "#5f73c2"][look % 3]!; shape(g, `M${P(-0.85, -0.7, 108)} L${P(0.85, -0.7, 108)} L${P(0.85, 0.75, 76)} L${P(-0.85, 0.75, 76)} Z`, cloth, 8); for (let i = 0; i < 3; i++) { const a = -0.57 + i * 0.57; shape(g, `M${P(a, -0.7, 108)} L${P(a + 0.28, -0.7, 108)} L${P(a + 0.28, 0.75, 76)} L${P(a, 0.75, 76)} Z`, "#f6ead0", 0); } }),
  banner: (_, look) => world(80, 140, 12, g => { mark(g, "M0 2 L0 -124", INK, 12); mark(g, "M0 2 L0 -124", "#a9713f", 6); const c = ["#c4402f", "#f0a92c", "#5f4a9a"][look % 3]!; shape(g, "M4 -122 L36 -116 L36 -56 L20 -66 L4 -52 Z", c, 6); shape(g, "M4 -100 L36 -96 L36 -88 L4 -92 Z", "#f6ead0", 0); }),
  log: () => world(100, 50, 18, g => { shape(g, "M-38 -14 L30 -28 Q42 -22 38 -6 L-30 10 Q-46 4 -38 -14 Z", "#8f5f3a", 8); mark(g, "M-22 -6 L18 -14 M-14 4 L24 -4", "#6b4125", 3); g.beginPath(); g.ellipse(-34, -2, 9, 12, 0.2, 0, 7); g.fillStyle = "#dcae74"; g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fill(); }),
  hedge: (t, look) => world(110, 80, 32, g => { block(g, 0.5, 0.34, 34, t.leaf, t.leafShade, t.leaf); for (const [x, y] of [[-0.35, 0.1], [0, 0.18], [0.32, -0.05], [-0.1, -0.2]] as const) { const [a, b] = P(x, y, 36).split(" ").map(Number); g.beginPath(); g.ellipse(a!, b!, 15, 10, 0, 0, 7); g.fillStyle = t.leaf; g.fill(); mark(g, `M${a! - 8} ${b! - 3} q8 -7 16 0`, "rgba(255,255,255,.25)", 3); } if (look === 1) for (const [x, y] of [[-24, -22], [4, -8], [26, -20]] as const) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = "#ff7f9c"; g.fill(); } }),
};
export const drawHerb = () => world(60, 60, 10, g => { shape(g, "M0 6 Q-26 0 -22 -26 Q0 -22 0 6 Z", "#6fb544", 6); shape(g, "M0 6 Q26 -4 20 -32 Q-2 -24 0 6 Z", "#93d15c", 6); mark(g, "M0 8 L0 -8", "#3f7a2c", 4); });
export const drawFlask = () => world(50, 60, 10, g => { shape(g, "M-6 -38 L6 -38 L6 -26 Q18 -20 18 -6 Q18 8 0 8 Q-18 8 -18 -6 Q-18 -20 -6 -26 Z", "#2fb0a8", 6); mark(g, "M-9 -8 Q-10 -16 -4 -19", "#c8f5ee", 4); mark(g, "M-8 -40 L8 -40", "#8f5f3a", 7); });
export const drawPlace = (type: string, t: Theme, look: number): Drawing => (PLACES[type] ?? PLACES.pillar!)(t, look);
/** How wide the shadow of a thing is, in pixels; 0 for flat things. */
export const SHADOWS: Record<string, number> = { tree: 46, rock: 44, bush: 34, stump: 24, lamp: 16, pillar: 26, wall: 34, crate: 32, barrel: 22, keg: 24, fence: 26, hut: 118, tower: 92, hay: 38, cart: 52, stall: 84, banner: 14, log: 42, hedge: 40, fountain: 88, fire: 30, reeds: 20, flowers: 0, crop: 18, spring: 74, orchard: 0, bakery: 120, guests: 140, shop: 110, library: 140, house: 0, tent: 80, gate: 0, spikes: 0, vent: 0 };
