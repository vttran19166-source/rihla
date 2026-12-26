import type { HeroId } from "../content/heroes";
import { BASES, type PowerId, type Slot } from "../content/items";
import type { Look, Piece } from "../core/look";
import { garbOf, namedOf, styleOf, type Item } from "../core/items";
import { STYLES, type Style } from "../content/styles";
import type { WeaponId } from "../content/weapons";
import { classPartOf } from "./classart";
import { hasPicture, pictureLayer, tieOf, type Tone } from "./itemart";
import { forged, TINTS } from "./forge";
import { drawing, type Drawing } from "./shapes";

/** Every piece of armor and every weapon as its own layer, in the drawn style of the game: thick dark outline, flat colours, two or three shades.
 *  Each layer is drawn around the joint it turns on (0,0): arms, legs and cloaks hang down from it, weapons and bodies stand up from it. */
type G = CanvasRenderingContext2D;
export const INK = "#2a1a12", SKIN = "#efa77c", SKIN2 = "#d48459";
/** Clothes without armor, after the original pictures of the heroes. wide: shoulders; thick: arms and legs. */
export const BUILD: Record<HeroId, { wide: number; thick: number; coat: string; under: string; trim: string; sleeves: boolean; boot: string; brow: { x: number; y: number; w: number } }> = {
  wanderer: { wide: 1, thick: 1, coat: "#c9821f", under: "#8a4a24", trim: "#f5b83a", sleeves: true, boot: "#5a3020", brow: { x: 252, y: 68, w: 92 } },
  archer: { wide: 0.86, thick: 0.84, coat: "#565162", under: "#403c4c", trim: "#ffe226", sleeves: false, boot: "#3a3644", brow: { x: 269, y: 86, w: 86 } },
  breaker: { wide: 1.24, thick: 1.26, coat: "#4b5262", under: "#4a322c", trim: "#c9372c", sleeves: false, boot: "#332a2c", brow: { x: 336, y: 84, w: 98 } },
  guide: { wide: 1.06, thick: 1.04, coat: "#2f8f6b", under: "#e8d6ae", trim: "#f0e2bd", sleeves: true, boot: "#6a4326", brow: { x: 259, y: 101, w: 72 } },
  assassin: { wide: 0.9, thick: 0.88, coat: "#3b3f52", under: "#2a2c3a", trim: "#c8372f", sleeves: true, boot: "#26222c", brow: { x: 270, y: 76, w: 90 } },
};
const TRIM = ["#8b7355", "#c79a4a", "#f2c14b", "#f6cf5e", "#ffd76a"], GEM = [null, null, null, "#b75cf0", "#ff8a24"];
export function mix(a: string, b: string, k: number) { const n = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map(i => Math.round(n(a, i) * (1 - k) + n(b, i) * k).toString(16).padStart(2, "0")).join("")}`; }
export interface Paint { m: string; md: string; ml: string; c: string; cd: string; a: string; t: string; td: string; gem: string | null; s: Style; /** A named item, drawn in code with a form of its own. */ own?: PowerId }
function paintOf(p: Piece): Paint {
  const s = STYLES[p.style]!, tint = p.named && TINTS[p.named], m = p.dye ?? (tint ? tint[0] : s.metal), cloth = tint ? tint[1] : s.cloth, soft = s.helm === "scarf" || s.helm === "cap" ? 0.3 : 0.36, t = TRIM[p.rarity]!;
  return { m, md: mix(m, "#1c0f1e", soft), ml: mix(m, "#ffffff", 0.5), c: cloth, cd: mix(cloth, "#1c0f1e", 0.32), a: tint ? tint[2] : s.accent, t, td: mix(t, "#3a1a10", 0.35), gem: GEM[p.rarity] ?? null, s, ...(p.named ? { own: p.named } : {}) };
}
const path = (d: string) => new Path2D(d);
/** A closed shape with outline; inside() paints shade and details that stay within it. */
export function body(g: G, d: string, fill: string, inside?: () => void, line = 6) { const p = path(d); g.strokeStyle = INK; g.lineWidth = line; g.stroke(p); g.fillStyle = fill; g.fill(p); if (inside) { g.save(); g.clip(p); inside(); g.restore(); } }
export const flat = (g: G, d: string, fill: string) => { g.fillStyle = fill; g.fill(path(d)); };
export const line = (g: G, d: string, color: string, width: number) => { g.strokeStyle = color; g.lineWidth = width; g.stroke(path(d)); };
export const dot = (g: G, x: number, y: number, r: number, fill: string, ink = 3) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (ink) { g.strokeStyle = INK; g.lineWidth = ink * 2; g.stroke(); } g.fillStyle = fill; g.fill(); };
export const gem = (g: G, p: Paint, x: number, y: number, r = 4) => { if (!p.gem) return; dot(g, x, y, r, p.gem, 2); dot(g, x - r * 0.3, y - r * 0.35, r * 0.35, "#ffffff", 0); };
const rows = (g: G, y0: number, y1: number, step: number, w: number, color: string, scallop: number, width = 2.6) => { for (let y = y0, n = 0; y < y1; y += step, n++) { let d = ""; for (let x = -w - (n % 2 ? scallop / 2 : 0); x < w; x += scallop) d += `M${x} ${y} Q${x + scallop / 2} ${y + step * 0.95} ${x + scallop} ${y}`; line(g, d, color, width); } };

/* ---------- body ---------- */
function torso(h: HeroId, p: Paint | null): Drawing {
  const b = BUILD[h], w = 30 * b.wide, v = 23 * b.wide, d = `M${-w} -50 Q${-w * 0.55} -59 0 -58 Q${w * 0.55} -59 ${w} -50 Q${w + 1} -24 ${v} 0 Q0 7 ${-v} 0 Q${-w - 1} -24 ${-w} -50 Z`;
  const side = `M${w * 0.35} -60 Q${w * 0.7} -25 ${v * 0.3} 10 L60 10 L60 -60 Z`;
  return drawing(120, 74, 14, g => {
    if (!p) {
      body(g, d, b.coat, () => {
        flat(g, side, mix(b.coat, "#1c0f1e", 0.28));
        if (h === "wanderer") { flat(g, "M-3 -60 L-8 10 L18 10 L15 -60 Z", b.trim); flat(g, "M4 -60 L3 10 L9 10 L9 -60 Z", b.under); line(g, "M-5 -60 L-9 10 M16 -60 L19 10", INK, 2.5); }
        else if (h === "breaker") { rows(g, -44, 4, 12, 40, mix(b.coat, "#0a0a14", 0.5), 16, 3); flat(g, "M-13 -60 Q4 -30 20 -60 Z", SKIN); line(g, "M-13 -60 Q4 -30 20 -60", INK, 4); }
        else if (h === "guide") { flat(g, `M${-w - 4} -52 L${-w + 9} -58 L${v + 4} -12 L${v + 4} 2 Z`, b.trim); line(g, `M${-w - 4} -50 L${v + 4} 4 M${-w + 9} -59 L${v + 4} -12`, INK, 2.6); line(g, "M-8 -54 Q3 -44 16 -54", b.under, 5); }
        else if (h === "assassin") { line(g, "M4 -60 L5 10", INK, 3); flat(g, `M${-w - 4} -60 L${w + 4} -60 L${w + 4} -48 Q4 -34 ${-w - 4} -47 Z`, b.trim); line(g, `M${-w - 4} -46 Q4 -33 ${w + 4} -47`, INK, 3.5); }
        else line(g, "M-10 -52 Q2 -44 16 -52", mix(b.coat, "#ffffff", 0.25), 3);
      });
      return;
    }
    const k = p.s.chest;
    if (k === "coat") body(g, d, p.m, () => { flat(g, side, p.md); flat(g, "M-4 -60 Q-10 -30 -8 10 L16 10 Q12 -30 18 -60 Z", p.c); flat(g, "M8 -60 L8 10 L16 10 Q12 -30 18 -60 Z", p.cd); line(g, "M-4 -60 Q-10 -30 -8 10 M18 -60 Q12 -30 16 10", INK, 2.6); line(g, `M${-w} -42 L2 -8`, p.a, 6); for (const y of [-38, -26, -14]) dot(g, -11, y, 2, p.t, 1); });
    if (k === "mail") body(g, d, p.m, () => { flat(g, side, p.md); rows(g, -52, 6, 7, 40, mix(p.md, INK, 0.25), 8, 2); flat(g, `M${-w - 4} -52 L${-w + 12} -58 L${v + 4} -10 L${v + 4} 4 Z`, p.c); line(g, `M${-w - 4} -50 L${v + 4} 5 M${-w + 12} -59 L${v + 4} -10`, INK, 2.6); line(g, `M${-w + 4} -53 L${v} -5`, p.cd, 3); });
    if (k === "lamellar") body(g, d, p.m, () => { flat(g, side, p.md); for (const y of [-40, -28, -16, -4]) { line(g, `M-50 ${y} Q0 ${y + 6} 50 ${y}`, INK, 3); for (let x = -36; x < 40; x += 9) line(g, `M${x} ${y + 1} L${x} ${y + 11}`, mix(p.md, INK, 0.3), 2.2); line(g, `M-50 ${y + 5} Q0 ${y + 11} 50 ${y + 5}`, p.a, 1.8); } });
    if (k === "scale") body(g, d, p.m, () => { flat(g, side, p.md); rows(g, -50, 6, 9, 40, INK, 12, 2.4); rows(g, -53, 6, 9, 0, p.ml, 12, 2); line(g, `M${-w} -50 Q0 -36 ${w} -50`, p.c, 9); });
    if (k === "mirror") { body(g, d, p.c, () => { flat(g, side, p.cd); rows(g, -50, 6, 7, 40, p.cd, 8, 2); }); dot(g, 4, -26, 17 * Math.min(1.1, b.wide), p.m, 3); g.save(); g.beginPath(); g.arc(4, -26, 17 * Math.min(1.1, b.wide), 0, 7); g.clip(); flat(g, "M10 -50 Q14 -26 -4 -6 L40 0 L40 -50 Z", p.md); g.restore(); g.beginPath(); g.arc(4, -26, 11, 0, 7); g.strokeStyle = p.t; g.lineWidth = 3; g.stroke(); line(g, "M-6 -34 Q-2 -39 4 -39", "#ffffff", 3); }
    if (k === "plate") body(g, d, p.m, () => { flat(g, side, p.md); flat(g, `M${-w + 4} -48 Q-8 -50 -6 -30 Q-16 -24 ${-w + 6} -30 Z`, p.ml); line(g, `M4 -58 L5 -20 M${-w} -22 Q5 -10 ${w} -22 M-50 -10 Q5 0 50 -10`, INK, 3); line(g, `M${-w} -51 Q4 -40 ${w} -51`, p.t, 5); if (p.s.helm === "crest") line(g, "M-9 -36 L4 -27 L17 -36", p.c, 5); });
    if (k !== "mail") line(g, `M${-w * 0.55} -52 Q2 -44 ${w * 0.55} -52`, p.t, 4.5);
    if (k !== "mirror") gem(g, p, 4, -40, 4.5); else gem(g, p, 4, -26, 5);
  }, 2);
}
/** What hangs below the belt. */
function skirt(h: HeroId, p: Paint | null): Drawing {
  const b = BUILD[h], v = 23 * b.wide, w = 29 * b.wide;
  return drawing(110, 14, 44, g => {
    if (!p) { const hem = h === "archer" || h === "assassin" ? `M${-v} -4 L${v} -4 L${w + 2} 18 L${w - 6} 12 L${w - 12} 22 L4 14 L-2 24 L-10 14 L${-w + 8} 22 L${-w + 4} 13 L${-w - 2} 19 Z` : `M${-v} -4 L${v} -4 L${w + 1} 25 Q0 32 ${-w - 1} 25 Z`; body(g, hem, h === "breaker" ? b.under : b.coat, () => { flat(g, "M10 -10 L16 40 L60 40 L60 -10 Z", mix(h === "breaker" ? b.under : b.coat, "#1c0f1e", 0.28)); if (h === "archer") line(g, hem, b.trim, 9); if (h === "guide") line(g, "M-60 23 Q0 30 60 23", b.trim, 5); if (h === "wanderer") { flat(g, "M-7 -10 L-12 40 L22 40 L17 -10 Z", b.trim); flat(g, "M3 -10 L1 40 L11 40 L9 -10 Z", b.under); line(g, "M-7 -8 L-11 32 M17 -8 L21 32", INK, 2.5); } }); return; }
    const k = p.s.chest;
    if (k === "coat" || k === "mail") body(g, `M${-v} -4 L${v} -4 L${w + 5} 27 Q0 36 ${-w - 5} 27 Z`, k === "coat" ? p.m : p.c, () => { flat(g, "M12 -10 L18 44 L60 44 L60 -10 Z", k === "coat" ? p.md : p.cd); line(g, `M-60 26 Q0 35 60 26`, k === "coat" ? p.a : p.t, 5); line(g, "M2 -4 L1 40", INK, 3); });
    else { for (const [x0, x1, s] of [[-w - 3, -8, 0], [w + 3, 10, 1], [-11, 13, 2]] as const) body(g, `M${x0 * 0.8} -4 L${x1} -4 L${x1 * 1.05} 20 L${(x0 + x1) / 2} 27 L${x0} 20 Z`, s === 2 ? p.c : p.m, () => { if (s === 1) flat(g, "M0 -10 L60 -10 L60 40 L0 40 Z", p.md); if (s === 2) { line(g, `M${x0 * 1.05} 16 L${(x0 + x1) / 2} 23 L${x1 * 1.05} 16`, p.t, 4); } else line(g, `M${x0} 9 L${x1} 9`, INK, 2.6); }, 5); }
  }, 2);
}
function belt(h: HeroId, p: Paint | null): Drawing {
  const b = BUILD[h], v = 24.5 * b.wide;
  return drawing(100, 16, 30, g => {
    const c = p ? p.m : h === "wanderer" ? b.under : h === "guide" ? "#8a5a34" : b.trim;
    body(g, `M${-v} -7 Q0 0 ${v} -7 L${v} 3 Q0 11 ${-v} 3 Z`, c, () => flat(g, "M8 -12 L60 -12 L60 20 L8 20 Z", p ? p.md : mix(c, "#1c0f1e", 0.28)), 5);
    if (!p) { if (h === "breaker") dot(g, 4, 1, 5.5, "#f2c14b", 2.5); return; }
    if (p.s.pad === "drape" || p.s.helm === "cap") body(g, `M${-v + 6} 2 L${-v + 14} 3 L${-v + 11} 24 L${-v + 1} 22 Z`, p.c, undefined, 4); else body(g, `M${-v + 2} 2 h11 v12 h-11 Z`, p.md, () => line(g, `M${-v} 6 h16`, p.t, 2.5), 4);
    body(g, "M-5 -6 L13 -6 L15 1 L13 9 L-5 9 L-7 1 Z", p.t, () => flat(g, "M5 -10 L20 -10 L20 14 L5 14 Z", p.td), 4); if (p.gem) gem(g, p, 4, 1.5, 4); else dot(g, 4, 1.5, 2.6, p.md, 1);
  }, 2);
}
/* ---------- arms ---------- */
function upperArm(h: HeroId, p: Paint | null, back: boolean): Drawing {
  const t = 8.5 * BUILD[h].thick, b = BUILD[h], cloth = p ? (p.s.chest === "mail" ? p.m : p.c) : b.sleeves ? b.coat : null, fill = cloth ?? SKIN, dark = cloth ? mix(cloth, "#1c0f1e", 0.32) : SKIN2;
  return drawing(50, 14, 40, g => { body(g, `M${-t} -4 Q0 ${-t - 3} ${t} -4 L${t * 0.92} 25 Q0 ${25 + t} ${-t * 0.92} 25 Z`, back ? dark : fill, () => { if (!back) flat(g, `M${t * 0.25} -20 L30 -20 L30 44 L${t * 0.1} 44 Z`, dark); if (p?.s.chest === "mail") rows(g, -4, 32, 7, 16, INK, 7, 1.7); if (!p && h === "archer") { flat(g, "M-20 -20 L20 -20 L20 7 L-20 11 Z", back ? b.under : b.coat); line(g, "M-20 11 L20 7", INK, 4); } }); }, 2);
}
function foreArm(h: HeroId, p: Paint | null, back: boolean): Drawing {
  const b = BUILD[h], t = 7.6 * b.thick, hand = 8 * Math.max(0.95, b.thick);
  return drawing(56, 16, 46, g => {
    const sleeve = b.sleeves ? b.coat : SKIN, sd = b.sleeves ? mix(b.coat, "#1c0f1e", 0.3) : SKIN2;
    if (!p) { body(g, `M${-t} -3 Q0 ${-t - 2} ${t} -3 L${t * 0.9} 20 L${-t * 0.9} 20 Z`, back ? sd : sleeve, () => { if (!back) flat(g, `M${t * 0.2} -20 L30 -20 L30 40 L0 40 Z`, sd); if (h === "archer") { flat(g, "M-20 10 L20 10 L20 19 L-20 19 Z", b.trim); line(g, "M-20 10 L20 10", INK, 3); } if (h === "breaker") { flat(g, "M-20 4 L20 4 L20 30 L-20 30 Z", "#5d5a66"); line(g, "M-20 4 L20 4 M-6 6 L0 13 L-3 20", INK, 3); } }); dot(g, 0, 25, hand, h === "breaker" ? "#6b6875" : back ? SKIN2 : SKIN, 3); if (!back) line(g, `M-4 27 L-3 32 M1.500 28 L2 32.500`, h === "breaker" ? INK : SKIN2, 2.4); return; }
    body(g, `M${-t * 0.85} -3 Q0 ${-t - 1} ${t * 0.85} -3 L${t * 0.8} 12 L${-t * 0.8} 12 Z`, back ? p.cd : p.c);
    dot(g, 0, 25, hand + 0.6, back ? p.md : p.s.plated ? p.m : mix(p.m, "#1c0f1e", 0.15), 3); if (!back) line(g, "M-5 26 L-4 32.500 M0 27 L0 33.500 M5 26 L4.500 32", INK, 2.3);
    if (p.s.plated) { body(g, `M${-t - 4} 1 L${t + 4} 1 L${t + 0.5} 20 Q0 24 ${-t - 0.5} 20 Z`, back ? p.md : p.m, () => { if (!back) flat(g, "M2 -10 L30 -10 L30 40 L1 40 Z", p.md); line(g, `M${-t + 1} 6 L${-t + 2} 15`, p.ml, 3); line(g, "M-20 3 L20 3", p.t, 4); if (p.s.leg === "heavy") line(g, "M-20 12 L20 12", INK, 2.6); }, 5); gem(g, p, 0, 11, 3.4); }
    else body(g, `M${-t - 1} 4 L${t + 1} 4 L${t} 20 L${-t} 20 Z`, back ? p.md : p.m, () => { if (!back) flat(g, "M2 -10 L30 -10 L30 40 L1 40 Z", p.md); line(g, "M-20 8 L20 12 M-20 15 L20 18", p.a, 2.6); }, 5);
  }, 2);
}
function shoulder(h: HeroId, p: Paint, back: boolean): Drawing {
  const z = 0.75 + 0.3 * BUILD[h].thick, m = back ? p.md : p.m, l = back ? p.m : p.ml;
  return drawing(74, 34, 40, g => {
    g.scale(z, z); const k = p.s.pad, shade = () => { if (!back) flat(g, "M6 -40 Q14 0 4 40 L50 40 L50 -40 Z", p.md); };
    if (k === "leather") body(g, "M-15 6 Q-18 -15 0 -16 Q16 -15 15 6 Q0 13 -15 6 Z", m, () => { shade(); line(g, "M-20 5 Q0 12 20 5", p.a, 3.5); for (const x of [-9, 0, 9]) dot(g, x, 0, 1.6, p.t, 0.8); });
    if (k === "drape") body(g, "M-18 -8 Q0 -22 17 -9 L20 14 Q10 10 6 18 Q-2 11 -8 19 Q-13 11 -21 15 Z", back ? p.cd : p.c, () => { if (!back) flat(g, "M6 -40 L4 40 L50 40 L50 -40 Z", p.cd); line(g, "M-10 -10 Q-10 2 -13 12 M2 -12 Q3 0 0 12", INK, 2.3); });
    if (k === "lames") for (const [y, w] of [[13, 13], [5, 15], [-4, 16]] as const) body(g, `M${-w} ${y - 8} Q0 ${y - 17} ${w} ${y - 8} L${w - 1} ${y + 3} Q0 ${y + 10} ${-w + 1} ${y + 3} Z`, m, () => { shade(); line(g, `M-20 ${y + 1} Q0 ${y + 8} 20 ${y + 1}`, y < 0 ? p.t : p.a, 2.6); }, 4.500);
    if (k === "round") { body(g, "M-17 4 Q-19 -18 0 -19 Q18 -18 17 4 Q14 15 0 16 Q-14 15 -17 4 Z", m, () => { shade(); line(g, "M-10 -6 Q-8 -13 0 -14", l, 4); }); dot(g, 0, -1, 6, p.t, 2); dot(g, 0, -1, 3, p.gem ?? p.td, 0); }
    if (k === "heavy") { body(g, "M-13 10 L13 10 L11 22 Q0 27 -11 22 Z", m, shade, 5); body(g, "M-20 8 Q-24 -20 0 -23 Q22 -21 19 8 Q0 17 -20 8 Z", m, () => { shade(); line(g, "M-13 -6 Q-11 -16 -2 -17", l, 4.500); line(g, "M-26 6 Q0 15 24 6", p.t, 5); }); body(g, "M-10 -19 L2 -31 L9 -19 Q0 -13 -10 -19 Z", p.t, () => flat(g, "M1 -40 L1 0 L20 0 L20 -40 Z", p.td), 4.500); gem(g, p, -1, -4, 4.500); }
  }, 2);
}
/* ---------- legs ---------- */
function thigh(h: HeroId, p: Paint | null, back: boolean): Drawing {
  const b0 = BUILD[h], t = 10 * (0.6 + 0.4 * b0.thick), c = p ? (p.s.leg === "mail" ? p.m : p.c) : h === "wanderer" || h === "guide" ? "#e8d6ae" : h === "archer" || h === "assassin" ? b0.under : "#4a322c", d = mix(c, "#1c0f1e", 0.32);
  return drawing(56, 14, 48, g => {
    body(g, `M${-t} -4 L${t} -4 L${t * 0.86} 28 Q0 ${30 + t * 0.7} ${-t * 0.86} 28 Z`, back ? d : c, () => { if (!back) flat(g, `M${t * 0.3} -20 L30 -20 L30 50 L${t * 0.15} 50 Z`, d); if (p?.s.leg === "mail") rows(g, -4, 40, 7, 16, INK, 7, 1.8); });
    if (!p) return; const m = back ? p.md : p.m;
    if (p.s.leg === "plates" || p.s.leg === "heavy") body(g, `M${-t - 2} 2 L${t + 2} 2 L${t} 20 Q0 26 ${-t} 20 Z`, m, () => { if (!back) flat(g, "M3 -10 L30 -10 L30 40 L2 40 Z", p.md); line(g, "M-20 4 L20 4", p.t, 3.500); if (p.s.leg === "heavy") line(g, "M-20 13 L20 13", INK, 2.6); }, 5);
  }, 2);
}
function shin(h: HeroId, legs: Paint | null, boots: Paint | null, back: boolean, only?: "legs" | "boots"): Drawing {
  const b = BUILD[h], t = 8.6 * (0.6 + 0.4 * b.thick), c = legs ? (legs.s.leg === "mail" ? legs.m : legs.c) : h === "wanderer" || h === "guide" ? "#e8d6ae" : h === "archer" || h === "assassin" ? b.under : "#4a322c", bc = boots ? boots.m : b.boot, dark = (x: string) => mix(x, "#1c0f1e", 0.32);
  return drawing(56, 22, 40, g => {
    if (only !== "boots") body(g, `M${-t} -2 L${t} -2 L${t * 0.9} 24 L${-t * 0.9} 24 Z`, back ? dark(c) : c);
    if (only !== "legs") body(g, `M${-t - 1} 7 L${t + 1} 7 L${t} 25 L${-t} 25 Z`, back ? dark(bc) : bc, () => { if (!back) flat(g, "M3 -10 L30 -10 L30 40 L2 40 Z", dark(bc)); if (boots) { line(g, "M-20 8.500 L20 8.500", boots.t, 4); if (!boots.s.plated) line(g, "M-20 15 L20 19 M-20 22 L20 25", boots.a, 2.300); else if (!back) line(g, `M${-t + 3} 13 L${-t + 3} 21`, boots.ml, 3); } }, 5);
    if (!legs) return; const m = back ? legs.md : legs.m, big = legs.s.leg === "heavy" ? 1.2 : legs.s.leg === "plates" ? 1 : 0.85; if (legs.s.leg === "mail") return;
    g.save(); g.scale(big, big); body(g, "M-10 -4 Q0 -13 10 -4 Q11 5 0 9 Q-11 5 -10 -4 Z", m, () => { if (!back) flat(g, "M3 -20 L30 -20 L30 20 L2 20 Z", legs.md); }, 5); if (legs.s.leg === "heavy") body(g, "M-4 -6 L1 -14 L5 -6 L1 2 Z", legs.t, undefined, 3.500); else dot(g, 0, -2, 2.600, legs.t, 1.500); g.restore();
  }, 2);
}
function foot(h: HeroId, p: Paint | null, back: boolean): Drawing {
  const t = 8.6 * (0.6 + 0.4 * BUILD[h].thick), c = p ? p.m : BUILD[h].boot, d = mix(c, "#1c0f1e", 0.32);
  return drawing(64, 14, 18, g => { body(g, p?.s.plated ? `M${-t - 1} -5 L${t} -6 L${t + 12} 1 L${t + 14} 8 L${-t - 2} 8 Z` : `M${-t - 1} -4 Q0 -9 ${t} -4 Q${t + 13} -1 ${t + 12} 8 L${-t - 2} 8 Z`, back ? d : c, () => { flat(g, "M-40 4 L40 4 L40 20 L-40 20 Z", mix(c, "#1c0f1e", 0.45)); if (p) { line(g, `M${t} -9 L${t + 3} 5`, p.t, 3); if (!back && p.s.plated) line(g, `M${-t + 3} -1 L3 -1`, p.ml, 3); } }); }, 2);
}
/* ---------- cloak ---------- */
function cloak(h: HeroId, p: Paint, dyed: boolean): Drawing {
  const w = 24 * BUILD[h].wide, c = dyed ? p.m : p.c, d = mix(c, "#1c0f1e", 0.32), n = STYLES.indexOf(p.s);
  const hem = n === 0 || n === 2 ? `L${w * 0.5} 74 L${w * 0.1} 67 L${-w * 0.35} 78 L${-w * 0.75} 68 L${-w * 1.35} 76` : n === 5 ? `L${w * 0.3} 62 L${-w * 0.4} 88 L${-w * 1.3} 66` : `Q${-w * 0.2} 88 ${-w * 1.45} 78`;
  return drawing(130, 14, 100, g => {
    body(g, `M${-w * 0.8} -4 Q0 -10 ${w * 0.8} -4 L${w * 0.95} 72 ${hem} Q${-w * 1.5} 40 ${-w * 0.8} -4 Z`, c, () => {
      flat(g, `M${w * 0.1} -10 Q${w * 0.4} 40 ${w * 0.1} 100 L80 100 L80 -10 Z`, d); line(g, `M${-w * 0.55} 10 Q${-w * 0.8} 45 ${-w * 0.75} 90 M${-w * 0.1} 14 Q${-w * 0.2} 50 ${-w * 0.15} 90`, d, 4);
      if (p.s.plated) { line(g, `M${w * 1.2} 70 Q${-w * 0.2} 86 ${-w * 1.7} 75`, INK, 11); line(g, `M${w * 1.2} 71 Q${-w * 0.2} 87 ${-w * 1.7} 76`, p.t, 6); }
      if (n === 3 || n === 7) for (const y of [34, 54]) flat(g, `M${-w * 0.42} ${y - 8} L${-w * 0.2} ${y} L${-w * 0.42} ${y + 8} L${-w * 0.64} ${y} Z`, p.t);
      if (n === 1 || n === 6) line(g, `M-70 58 Q-8 72 50 58`, p.a, 5);
    });
  }, 2);
}
/* ---------- helmets: drawn around the middle of the brow, 100 wide ---------- */
function helmet(h: HeroId, p: Paint): Drawing {
  const b = BUILD[h].brow, z = (b.w * (h === "guide" ? 0.936 : h === "assassin" ? 0.684 : 0.72)) / 100, q = h === "archer" || h === "assassin" ? 0.66 : 0.8;
  return drawing(250 * z + 10, 140 * z + 10, 90 * z + 10, g => {
    g.scale(z, z); const w = 6 / z / 1.05, k = p.s.helm, top = -66 * q, ink = (d: string, f: string, i?: () => void, l = w) => body(g, d, f, i, l), dome = (y = 4) => `M-54 ${y} Q-58 ${top * 0.7} -22 ${top - 4} Q0 ${top - 12} 22 ${top - 4} Q58 ${top * 0.7} 54 ${y - 4} Q0 ${y + 12} -54 ${y} Z`, shade = () => { flat(g, `M14 ${top - 40} Q34 ${top * 0.5} 22 60 L90 60 L90 ${top - 40} Z`, p.md); line(g, `M-38 ${top * 0.45} Q-32 ${top * 0.8} -14 ${top * 0.9}`, p.ml, 9); };
    const band = (c = p.t) => { ink("M-57 -4 Q0 10 57 -8 L57 8 Q0 26 -57 12 Z", c, () => flat(g, "M16 -30 L90 -30 L90 40 L12 40 Z", c === p.t ? p.td : p.cd)); };
    if (k === "cap") { ink("M-54 4 Q-66 34 -52 52 Q-40 44 -30 48 L-26 6 Z", p.c, () => line(g, "M-46 14 Q-50 34 -44 46", p.cd, 6)); ink(dome(), p.m, () => { shade(); line(g, `M0 ${top - 14} Q8 ${top * 0.4} 4 20 M-34 ${top * 0.92} Q-22 ${top * 0.4} -28 20`, p.md, 4); }); band(p.c); dot(g, 20, 5, 7, p.t, 3); gem(g, p, 20, 5, 6); }
    if (k === "cone") { ink("M-54 0 L-60 56 Q-44 64 -30 56 L-24 2 Z", p.a === "#e7dcc0" ? "#b9b2a4" : p.a, () => { for (let y = 8; y < 60; y += 10) line(g, `M-70 ${y} q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0`, "#6e675c", 3); }); ink(`M-54 4 Q-56 ${top * 0.62} -14 ${top - 8} L0 ${top - 34} L14 ${top - 8} Q56 ${top * 0.62} 54 0 Q0 16 -54 4 Z`, p.m, () => { shade(); line(g, `M-22 ${top} Q-34 ${top * 0.4} -30 10 M22 ${top} Q34 ${top * 0.4} 30 10`, p.md, 4); }); band(); ink("M14 -6 L30 -7 L27 30 L17 30 Z", p.t, undefined, w * 0.8); dot(g, 0, top - 36, 5, p.t, 3); gem(g, p, -8, 6, 7); }
    if (k === "scarf") { ink("M-50 2 Q-84 24 -92 60 Q-74 54 -66 62 Q-52 44 -34 40 Z", p.c, () => line(g, "M-50 18 Q-68 34 -78 54", p.cd, 6)); ink(dome(), p.m, () => { shade(); for (let y = top; y < 0; y += 11) line(g, `M-60 ${y} q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0`, p.md, 3); }); ink("M-58 -14 Q0 -2 58 -20 L58 10 Q0 28 -58 14 Z", p.c, () => { flat(g, "M16 -40 L90 -40 L90 40 L12 40 Z", p.cd); line(g, "M-60 2 Q0 14 60 -4", p.cd, 5); }); ink("M-58 -10 Q-44 -20 -32 -6 Q-30 14 -44 20 Q-58 14 -58 -10 Z", p.c, undefined, w * 0.8); gem(g, p, 16, 2, 7); }
    if (k === "plume") { ink(`M-4 ${top - 6} Q-26 ${top - 54} -72 ${top - 34} Q-56 ${top - 24} -64 ${top - 4} Q-44 ${top - 16} -18 ${top + 6} Z`, p.c, () => line(g, `M-8 ${top - 6} Q-30 ${top - 36} -60 ${top - 26}`, p.cd, 7)); ink("M-52 0 L-56 40 Q-40 58 -26 44 L-24 2 Z", p.m, () => line(g, "M-60 38 Q-40 50 -20 38", p.t, 5)); ink(dome(), p.m, () => { shade(); line(g, `M4 ${top - 14} Q12 ${top * 0.4} 8 20`, p.t, 7); }); band(); dot(g, 0, top - 8, 7, p.t, 3); gem(g, p, 8, 6, 7); }
    if (k === "great") { ink(`M-54 8 Q-60 ${top * 0.8} -26 ${top - 4} L26 ${top - 4} Q58 ${top * 0.8} 55 4 L52 50 Q14 70 -46 54 Z`, p.m, () => { shade(); flat(g, "M22 30 L70 30 L70 90 L8 90 Z", p.md); line(g, "M-70 -15 Q6 2 70 -18", p.t, 11); line(g, `M-60 ${top + 9} Q4 ${top + 20} 60 ${top + 7}`, p.md, 5); for (const x of [-40, -20, 24, 42]) dot(g, x, -8 - Math.abs(x) * 0.06, 2.6, p.td, 0); }); ink("M-14 6 Q20 14 52 2 L51 18 Q18 29 -12 21 Z", "#1a1014", undefined, w * 0.7); for (const [x, y] of [[-2, 36], [22, 38], [40, 33]] as const) dot(g, x, y, 3.4, "#1a1014", 0); gem(g, p, 4, -8, 7); }
    if (k === "hood") { ink(`M-60 40 Q-72 ${top * 0.6} -26 ${top - 8} Q-8 ${top - 22} 14 ${top - 10} Q58 ${top * 0.72} 56 -2 Q8 -14 -26 8 Q-34 34 -28 52 Q-46 54 -60 40 Z`, p.m, () => { flat(g, `M-20 ${top - 40} Q-52 ${top * 0.3} -44 70 L-90 70 L-90 ${top - 40} Z`, p.md); line(g, `M10 ${top * 0.85} Q34 ${top * 0.6} 38 ${top * 0.35}`, p.ml, 8); }); line(g, "M57 -1 Q8 -14 -26 9 Q-34 34 -28 52", INK, w * 1.6); line(g, "M55 -2 Q8 -13 -26 9 Q-33 34 -28 50", p.t, w * 0.8); gem(g, p, 16, -10, 7); }
    if (k === "crest") { ink(`M34 ${top + 6} Q20 ${top - 44} -30 ${top - 40} Q-66 ${top - 24} -70 14 Q-54 -2 -46 ${top * 0.4} Z`, p.c, () => { for (const x of [-50, -32, -12, 8]) line(g, `M${x} ${top - 60} L${x * 0.5 - 14} ${top + 40}`, p.cd, 4); }); ink("M-54 0 L-54 42 Q-38 56 -22 40 L-22 2 Z", p.m, () => line(g, "M-60 38 Q-38 50 -18 34", p.t, 5)); ink(dome(), p.m, shade); band(); ink("M56 -9 L70 8 L50 14 Z", p.t, undefined, w * 0.8); gem(g, p, 4, 6, 7); }
    if (k === "visor") { ink(`M-6 ${top - 20} Q-14 ${top - 62} -60 ${top - 60} Q-46 ${top - 44} -58 ${top - 26} Q-38 ${top - 34} -14 ${top - 2} Z`, p.a, () => line(g, `M-10 ${top - 16} Q-22 ${top - 44} -48 ${top - 52}`, p.td, 6)); ink(`M-54 10 Q-58 ${top * 0.7} -16 ${top - 6} L-2 ${top - 26} L14 ${top - 6} Q56 ${top * 0.7} 55 4 L48 46 Q20 62 -44 52 Z`, p.m, () => { shade(); line(g, "M-46 60 Q-28 30 -34 0", p.md, 5); }); ink("M-30 -8 Q14 0 58 -14 L66 8 L46 50 Q18 58 -18 42 Z", p.m, () => { flat(g, "M24 -30 L90 -30 L90 80 L16 80 Z", p.md); line(g, "M-40 -5 Q14 5 70 -12", p.t, 7); line(g, "M-6 32 L-2 44 M12 34 L15 48 M30 34 L32 46", INK, 5); }, w * 0.9); ink("M-14 9 Q20 15 58 4 L56 14 Q20 25 -12 19 Z", "#140d1c", undefined, w * 0.5); gem(g, p, -36, -4, 7); }
  }, 2);
}
/* ---------- weapons ---------- */
function blade(p: Paint | null, n: number, size = 1): Drawing {
  const q = p ?? { m: "#e9dcc0", md: "#bfa67e", ml: "#ffffff", t: "#f2b43a", td: "#b9781f", gem: null, a: "#8a4a24", c: "#8a4a24", cd: "#5a2f18", s: STYLES[0]! }, wide = [9, 11, 9, 10, 15, 8, 12, 14][n]!, curve = [16, 12, 24, 20, 14, 10, 6, 22][n]!, len = [72, 74, 76, 80, 78, 78, 82, 86][n]!;
  return drawing(100, 100, 26, g => {
    g.scale(size, size); const tip = -len - 6, notch = n === 4 || n === 7 ? `L${wide + curve * 0.45 - 6} ${-len * 0.74} ` : "";
    body(g, `M${-wide * 0.42} -4 Q${-wide * 0.6 - curve * 0.2} ${-len * 0.5} ${curve * 0.9} ${tip} Q${curve * 0.9 + wide * 0.5} ${-len * 0.82} ${wide * 0.62 + curve * 0.4} ${-len * 0.7} ${notch}Q${wide * 0.75} ${-len * 0.35} ${wide * 0.5} -4 Z`, q.m, () => { line(g, `M${wide * 0.6} 0 Q${wide * 0.9} ${-len * 0.4} ${curve * 0.9 + wide * 0.4} ${tip}`, q.md, wide * 0.75); line(g, `M${-wide * 0.2} -10 Q${-wide * 0.3 - curve * 0.1} ${-len * 0.45} ${curve * 0.5} ${-len * 0.86}`, q.ml, 2.8); if (n === 3 || n === 6) line(g, `M1 -8 L3 ${-len * 0.6}`, q.t, 2.6); });
    body(g, "M-3.500 0 L3.500 0 L4 17 L-4 17 Z", q.a, () => line(g, "M-6 6 L6 4 M-6 12 L6 10", q.cd, 2.300), 5);
    body(g, n % 2 ? "M-16 8 L-6 -7 L6 -7 L16 8 L6 3 L-6 3 Z" : "M-15 7 Q-10 -7 0 -7 Q10 -7 15 7 Q7 1 0 2 Q-7 1 -15 7 Z", q.t, () => flat(g, "M2 -10 L20 -10 L20 10 L2 10 Z", q.td), 5); dot(g, 0, 19, 4, q.t, 2.5); gem(g, q, 0, 0, 4);
  }, 2);
}
/** The bow bends to the right; drawn is how far the string is pulled to the left. */
export const BOW_PULL = 30;
export function bow(p: Paint | null, n: number, drawn: boolean, size = 1): Drawing {
  const q = p ?? { m: "#ffe226", md: "#c9a10e", ml: "#fffbd0", t: "#565162", td: "#3a3644", gem: null, a: "#403c4c", c: "#403c4c", cd: "#2b2836", s: STYLES[0]! }, r = [40, 42, 40, 44, 46, 46, 46, 50][n]! * size, e = drawn ? -10 : -6, y = drawn ? r - 4 : r;
  return drawing(110, 66, 66, g => {
    line(g, `M${e} ${-y} L${drawn ? -BOW_PULL : e} 0 L${e} ${y}`, INK, 4); line(g, `M${e} ${-y} L${drawn ? -BOW_PULL : e} 0 L${e} ${y}`, "#fff6dc", 1.800);
    const zig = !p || n === 5 || n === 6, d = zig ? `M${e} ${-y} L${e + 12} ${-y * 0.62} L${e + 4} ${-y * 0.5} L4 -10 L4 10 L${e + 4} ${y * 0.5} L${e + 12} ${y * 0.62} L${e} ${y}` : n % 2 ? `M${e - 5} ${-y - 3} Q${e + 4} ${-y} ${e + 8} ${-y * 0.66} Q12 ${-y * 0.42} 4 -9 L4 9 Q12 ${y * 0.42} ${e + 8} ${y * 0.66} Q${e + 4} ${y} ${e - 5} ${y + 3}` : `M${e} ${-y} Q14 ${-y * 0.55} 4 0 Q14 ${y * 0.55} ${e} ${y}`, th = n === 4 || n === 7 ? 9 : 7;
    line(g, d, INK, th + 6); line(g, d, q.m, th); g.save(); g.translate(1.6, 0); line(g, d, q.md, th * 0.35); g.restore(); g.save(); g.translate(-1.800, 0); line(g, d, q.ml, 1.800); g.restore();
    if (n === 4 || n === 7 || n === 3) for (const s of [-1, 1]) body(g, `M${e + 6} ${s * y * 0.74} L${e + 20} ${s * y * 0.66} L${e + 11} ${s * y * 0.46} Z`, q.t, undefined, 4);
    body(g, "M-1 -10 L8.500 -10 L8.500 10 L-1 10 Z", q.t, () => line(g, "M-4 -4 L12 -4 M-4 4 L12 4", q.td, 2.400), 4.500); gem(g, q, 4, -15, 3.600);
    if (drawn) { line(g, `M${-BOW_PULL} 0 L30 0`, INK, 7); line(g, `M${-BOW_PULL} 0 L30 0`, "#fff3b0", 3); body(g, "M26 -7 L42 0 L26 7 Z", "#ffffff", undefined, 4); }
  }, 2);
}
export const GRIP = -17;
/** A function with a name, because forge.ts needs it while this file is still loading. */
export function PLAIN(m: string, md: string, a: string, t = "#b98a55"): Paint { return { m, md, ml: "#ffffff", t, td: "#7d5630", gem: null, a, c: "#8a4a24", cd: "#5a3a22", s: STYLES[0]! }; }
/** A sword as long as its owner, for two hands. The guard slopes down like a roof, so the sword never looks like a cross. */
function greatsword(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#c9c6c0", "#8f8b88", "#8f5f3a"), w = [11, 12, 10, 12, 16, 11, 14, 17][n]!, len = [96, 98, 104, 104, 100, 106, 106, 112][n]!;
  return drawing(100, 124, 34, g => {
    body(g, "M-4 0 L4 0 L4.500 26 L-4.500 26 Z", q.a, () => line(g, "M-8 6 L8 3 M-8 13 L8 10 M-8 20 L8 17", q.cd, 2.600), 5); dot(g, 0, 28, 5, q.t, 2.600);
    const tip = n === 4 || n === 7 ? `L${-w} ${-len + 16} L${-w * 0.2} ${-len} L${w} ${-len + 4}` : n === 5 || n === 6 ? `L${-w * 1.25} ${-len + 26} L0 ${-len} L${w * 1.25} ${-len + 26}` : `L${-w} ${-len + 20} Q${-w * 0.5} ${-len + 5} 0 ${-len} Q${w * 0.5} ${-len + 5} ${w} ${-len + 20}`;
    body(g, `M${-w * 0.8} -4 ${tip} L${w * 0.8} -4 Z`, q.m, () => { flat(g, `M0 0 L0 ${-len - 4} L40 ${-len - 4} L40 0 Z`, q.md); line(g, `M0 -8 L0 ${-len * 0.74}`, n === 3 || n === 6 ? q.t : mix(q.md, INK, 0.25), 3.4); line(g, `M${-w * 0.55} -12 L${-w * 0.6} ${-len * 0.7}`, q.ml, 2.6); if (n === 4) line(g, `M-20 -26 L20 -30 M-20 -40 L20 -44`, INK, 2.4); });
    body(g, "M-17 6 L-6 -9 L6 -9 L17 6 L6 1 L-6 1 Z", q.t, () => flat(g, "M1 -20 L30 -20 L30 20 L1 20 Z", q.td), 5); gem(g, q, 0, -4, 4);
  }, 2);
}
/** Held in the middle; the point is up. */
function spear(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#d5d2c9", "#96918c", "#a5713f", "#e2bd7c"), w = [8, 10, 8, 11, 13, 9, 10, 13][n]!, l = [24, 28, 32, 28, 32, 30, 34, 36][n]!;
  return drawing(80, 128, 54, g => {
    body(g, "M-3 50 L-3 -78 L3 -78 L3 50 Z", q.a, () => { line(g, "M2 60 L2 -90", q.cd, 2.4); for (const y of [4, 10, 16]) line(g, `M-6 ${y} L6 ${y - 3}`, q.t, 2.600); }, 5);
    if (n % 2 || n === 6) body(g, "M-2 -70 L-26 -62 L-17 -54 L-28 -45 L-2 -48 Z", q.c, () => line(g, "M-2 -52 L-30 -47", q.cd, 5), 4);
    body(g, `M0 ${-78 - l} Q${w * 1.2} ${-78 - l * 0.45} ${w} -80 L4 -72 L-4 -72 L${-w} -80 Q${-w * 1.2} ${-78 - l * 0.45} 0 ${-78 - l} Z`, q.m, () => { flat(g, "M0 -140 L30 -140 L30 -60 L0 -60 Z", q.md); line(g, `M${-w * 0.45} -84 L${-w * 0.35} ${-78 - l * 0.5}`, q.ml, 2.4); });
    body(g, "M-5 -74 L5 -74 L4.500 -64 L-4.500 -64 Z", q.t, undefined, 4); gem(g, q, 0, -69, 3.6);
  }, 2);
}
/** A straight sword: longer than the curved one, with a guard that slopes down like a roof. */
function longsword(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#d5d2c9", "#96918c", "#8f5f3a"), w = [6.5, 7, 6.5, 7.5, 9.5, 6.5, 8, 9][n]!, l = [92, 94, 98, 98, 96, 100, 100, 104][n]!;
  return drawing(70, 116, 28, g => {
    body(g, `M${-w} -4 L${-w * 0.8} ${-l + 14} L0 ${-l} L${w * 0.8} ${-l + 14} L${w} -4 Z`, q.m, () => { flat(g, "M0 -130 L30 -130 L30 0 L0 0 Z", q.md); line(g, `M${-w * 0.45} -10 L${-w * 0.4} ${-l * 0.8}`, q.ml, 2.4); if (n === 3 || n === 6) line(g, `M0 -8 L0 ${-l * 0.55}`, q.t, 2.6); });
    body(g, "M-3.200 0 L3.200 0 L3.600 18 L-3.600 18 Z", q.a, () => line(g, "M-6 6 L6 4 M-6 12 L6 10", q.cd, 2.300), 5); body(g, "M-14 6 L-5 -8 L5 -8 L14 6 L5 1 L-5 1 Z", q.t, () => flat(g, "M1 -20 L30 -20 L30 20 L1 20 Z", q.td), 4.500); dot(g, 0, 20, 4, q.t, 2.400); gem(g, q, 0, -3, 3.400);
  }, 2);
}
function dagger(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#d8d4d8", "#918c98", "#5a2f2a", "#c8372f"), w = [6.5, 7.5, 6, 7, 9, 6, 7.5, 9][n]!, l = [38, 40, 42, 42, 42, 44, 44, 46][n]!, c = [6, 4, 10, 5, 3, 8, 2, 11][n]!;
  return drawing(56, 58, 22, g => {
    body(g, `M${-w * 0.7} -3 Q${-w - c * 0.4} ${-l * 0.55} ${c} ${-l} Q${w * 1.3 + c * 0.3} ${-l * 0.6} ${w * 0.7} -3 Z`, q.m, () => { line(g, `M${w * 0.7} 0 Q${w * 1.1} ${-l * 0.5} ${c + 2} ${-l}`, q.md, w * 0.9); line(g, `M${-w * 0.2} -8 L${c * 0.2} ${-l * 0.62}`, q.ml, 2.2); }, 5.5);
    body(g, "M-2.800 0 L2.800 0 L3.200 13 L-3.200 13 Z", q.a, undefined, 4.500); body(g, "M-10 6 L-4 -5 L4 -5 L10 6 L4 2 L-4 2 Z", q.t, undefined, 4); dot(g, 0, 14, 3, q.t, 2);
  }, 2);
}

function hammer(p: Paint | null, n: number): Drawing {
  const q = p ?? { m: "#6b6875", md: "#47434f", ml: "#a5a2b0", t: "#b98a55", td: "#7d5630", gem: null, a: "#8f5f3a", c: "#8a4a24", cd: "#5a3a22", s: STYLES[0]! }, w = [25, 26, 24, 28, 32, 25, 30, 33][n]!, k = [15, 16, 14, 17, 20, 15, 18, 21][n]!;
  return drawing(110, 104, 26, g => {
    body(g, "M-4 -62 L4 -62 L4.500 20 L-4.500 20 Z", q.a, () => { line(g, "M3 -70 L3 30", q.cd, 3); for (const y of [2, 8, 14, -22, -28]) line(g, `M-8 ${y} L8 ${y - 3}`, q.t, 2.600); }, 5.500); dot(g, 0, 20, 5, q.t, 2.600);
    const y = -66, d = n === 0 ? `M${-w} ${y - k * 0.7} Q0 ${y - k * 1.25} ${w} ${y - k * 0.7} L${w} ${y + k * 0.7} Q0 ${y + k * 1.2} ${-w} ${y + k * 0.7} Z` : n === 5 || n === 2 ? `M${-w} ${y - k} L${w * 0.5} ${y - k * 0.8} L${w * 1.15} ${y} L${w * 0.5} ${y + k * 0.8} L${-w} ${y + k} Z` : `M${-w} ${y - k} L${-w * 0.55} ${y - k} L${-w * 0.45} ${y - k * 0.72} L${w * 0.45} ${y - k * 0.72} L${w * 0.55} ${y - k} L${w} ${y - k} L${w} ${y + k} L${w * 0.55} ${y + k} L${w * 0.45} ${y + k * 0.72} L${-w * 0.45} ${y + k * 0.72} L${-w * 0.55} ${y + k} L${-w} ${y + k} Z`;
    body(g, d, q.m, () => { flat(g, `M-60 ${y + 3} L60 ${y + 1} L60 0 L-60 0 Z`, q.md); line(g, `M${-w + 6} ${y - k * 0.55} L${-w * 0.3} ${y - k * 0.6}`, q.ml, 4); if (!p) line(g, `M${-w * 0.8} ${y + 6} L${-w * 0.4} ${y - 2} L${-w * 0.2} ${y + 8} M${w * 0.3} ${y - 8} L${w * 0.55} ${y + 3} L${w * 0.9} ${y - 1}`, "#ff8a24", 3); });
    if (p) body(g, `M-9 ${y - k - 2} L9 ${y - k - 2} L9 ${y + k + 2} L-9 ${y + k + 2} Z`, q.t, () => flat(g, "M1 -120 L30 -120 L30 0 L1 0 Z", q.td), 4.500); if (n === 4 || n === 7) for (const s of [-1, 1]) body(g, `M${s * w} ${y - 7} L${s * (w + 11)} ${y} L${s * w} ${y + 7} Z`, q.t, undefined, 4); gem(g, q, 0, y, 6);
  }, 2);
}

/** Two broad blades on one shaft end, drawn as one shape, so the axe keeps its own outline. */
function axe(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#c9c6c0", "#8f8b88", "#8f5f3a"), w = [26, 27, 30, 28, 32, 28, 31, 35][n]!, h = [20, 22, 26, 23, 24, 24, 26, 29][n]!, both = n === 3 || n === 6 || n === 7;
  return drawing(120, 112, 26, g => {
    body(g, "M-4 -80 L4 -80 L4.500 20 L-4.500 20 Z", q.a, () => { line(g, "M3 -90 L3 30", q.cd, 3); for (const y of [2, 8, 14, -24, -30]) line(g, `M-8 ${y} L8 ${y - 3}`, q.t, 2.600); }, 5.500); dot(g, 0, 20, 5, q.t, 2.600);
    for (const s of both ? [-1, 1] : [1]) body(g, `M0 -76 L${s * w * 0.5} ${-72 - h * 0.6} Q${s * w * 1.25} -66 ${s * w * 0.62} ${-60 + h} Q${s * w * 0.4} -56 0 -54 Z`, q.m, () => { flat(g, `M-60 -64 L60 -62 L60 0 L-60 0 Z`, q.md); line(g, `M${s * w * 0.5} ${-70 - h * 0.6} Q${s * w * 1.12} -66 ${s * w * 0.62} ${-62 + h}`, q.ml, 4); });
    if (!both) body(g, "M0 -74 L-13 -70 L-13 -60 L0 -56 Z", q.m, undefined, 5); body(g, "M-7 -80 L7 -80 L7 -51 L-7 -51 Z", q.t, () => flat(g, "M1 -120 L30 -120 L30 0 L1 0 Z", q.td), 4.500); gem(g, q, 0, -66, 4.500);
  }, 2);
}
function mace(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#a5713f", "#7a4c2a", "#8f5f3a"), r = [12, 13, 12, 14, 16, 13, 15, 17][n]!;
  return drawing(70, 84, 24, g => {
    body(g, "M-3.500 -46 L3.500 -46 L4 17 L-4 17 Z", q.a, () => { line(g, "M3 -60 L3 30", q.cd, 2.6); for (const y of [3, 9]) line(g, `M-6 ${y + 1} L6 ${y - 1}`, q.t, 2.400); }, 5); dot(g, 0, 18, 4, q.t, 2.400);
    if (n) for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.5, c = Math.cos(a), z = Math.sin(a); body(g, `M${c * r * 0.6 - z * 5} ${-54 + z * r * 0.6 + c * 5} L${c * (r + 7)} ${-54 + z * (r + 7)} L${c * r * 0.6 + z * 5} ${-54 + z * r * 0.6 - c * 5} Z`, q.t, undefined, 4); }
    body(g, n ? `M${-r} -54 Q${-r} ${-54 - r} 0 ${-54 - r} Q${r} ${-54 - r} ${r} -54 Q${r} ${-54 + r} 0 ${-54 + r} Q${-r} ${-54 + r} ${-r} -54 Z` : "M-8 -34 Q-16 -58 -9 -70 Q0 -78 10 -69 Q15 -56 7 -34 Z", q.m, () => { flat(g, "M3 -100 L40 -100 L40 0 L0 0 Z", q.md); line(g, `M${-r * 0.5} -60 Q${-r * 0.4} ${-52 - r * 0.8} 0 ${-51 - r * 0.8}`, q.ml, 3); }); gem(g, q, 0, -54, 4.500);
  }, 2);
}
function shield(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#b98a55", "#8a6238", "#8f5f3a", "#8d969c"), r = [22, 24, 22, 25, 27, 23, 26, 28][n]!;
  return drawing(80, 40, 40, g => { dot(g, 0, 0, r, q.t, 3.5); dot(g, 0, 0, r - 5, q.m, 1.5); g.save(); g.beginPath(); g.arc(0, 0, r - 5, 0, 7); g.clip(); flat(g, "M5 -40 Q12 0 2 40 L40 40 L40 -40 Z", q.md); if (n % 2) line(g, `M${-r} -9 Q0 2 ${r} -9 M${-r} 7 Q0 18 ${r} 7`, q.c, 5); g.restore(); dot(g, 0, 0, 7, q.t, 2.5); dot(g, -1.500, -2, 2.200, "#ffffff", 0); gem(g, q, 0, 0, 4); }, 2);
}
/** A staff with a pouch on two cords at the top. */
function slingstaff(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#8f5f3a", "#6e4630", "#a5713f", "#e2bd7c"), l = [84, 86, 88, 90, 90, 92, 92, 96][n]!;
  return drawing(90, 118, 54, g => {
    for (const w of [6, 2.4]) line(g, `M0 ${-l + 2} Q18 ${-l - 6} 25 ${-l + 24} M0 ${-l + 8} Q8 ${-l + 14} 14 ${-l + 26}`, w > 3 ? INK : "#e8d6ae", w); body(g, `M8 ${-l + 24} Q20 ${-l + 18} 32 ${-l + 24} Q30 ${-l + 38} 20 ${-l + 38} Q9 ${-l + 37} 8 ${-l + 24} Z`, q.c, undefined, 4.500); dot(g, 20, -l + 23, 7, "#a39a8e", 2.500);
    body(g, `M-3.500 50 L-3.500 ${-l} L3.500 ${-l} L3.500 50 Z`, q.m, () => { line(g, "M2.500 60 L2.500 -110", q.md, 2.600); for (const y of [4, 10, 16, -40, -46]) line(g, `M-6 ${y} L6 ${y - 3}`, q.t, 2.600); }, 5); body(g, `M-6 ${-l - 4} L6 ${-l - 4} L5 ${-l + 10} L-5 ${-l + 10} Z`, q.t, () => flat(g, "M1 -130 L20 -130 L20 0 L1 0 Z", q.td), 4); gem(g, q, 0, -l + 3, 3.500);
  }, 2);
}
/** Lies flat in the hand and points to the right. */
function crossbow(p: Paint | null, n: number, drawn: boolean): Drawing {
  const q = p ?? PLAIN("#a5713f", "#7a4c2a", "#8f5f3a"), r = [27, 28, 27, 31, 32, 29, 32, 35][n]!, x = 26, pull = drawn ? -12 : 14;
  return drawing(120, 50, 50, g => {
    line(g, `M${x - 8} ${-r} L${pull} -2 L${x - 8} ${r}`, INK, 4); line(g, `M${x - 8} ${-r} L${pull} -2 L${x - 8} ${r}`, "#fff6dc", 1.800);
    const limb = `M${x - 8} ${-r} Q${x + 10} ${-r * 0.5} ${x + 4} 0 Q${x + 10} ${r * 0.5} ${x - 8} ${r}`; line(g, limb, INK, n === 4 || n === 7 ? 15 : 13); line(g, limb, q.m, n === 4 || n === 7 ? 9 : 7); line(g, limb, q.ml, 1.600);
    body(g, "M-34 -5 L30 -5 L30 4 L-14 5 Q-24 6 -34 13 Z", q.a, () => { line(g, "M-40 4 L40 4", q.cd, 3.500); }, 5); body(g, "M-6 4 L2 4 L0 14 L-7 14 Z", q.t, undefined, 4); body(g, "M17 -7 L25 -7 L25 6 L17 6 Z", q.t, undefined, 4); gem(g, q, -20, 1, 3.500);
    if (drawn) { line(g, `M${pull} -7 L38 -7`, INK, 6); line(g, `M${pull} -7 L38 -7`, "#fff3b0", 2.6); body(g, "M36 -12 L48 -7 L36 -2 Z", "#ffffff", undefined, 3.500); }
  }, 2);
}
function ringblade(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#d8d4d8", "#918c98", "#5a2f2a", "#c8372f"), r = [22, 23, 23, 24, 25, 24, 25, 27][n]!;
  return drawing(80, 80, 18, g => {
    g.translate(0, -r); if (n === 4 || n === 7 || n === 2) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a); body(g, `M${c * r - z * 5} ${z * r + c * 5} L${c * (r + 11) - z * 4} ${z * (r + 11) + c * 4} L${c * r + z * 5} ${z * r - c * 5} Z`, q.m, undefined, 4); }
    const ring = (c: string, w: number, d = 0) => { g.beginPath(); g.arc(0, 0, r + d, 0, 7); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }; ring(INK, 15); ring(q.m, 9); ring(q.md, 3, -3); g.beginPath(); g.arc(0, 0, r + 2, 3.4, 5.2); g.strokeStyle = q.ml; g.lineWidth = 2.400; g.stroke(); line(g, `M-9 ${r - 1} Q0 ${r + 3} 9 ${r - 1}`, INK, 14); line(g, `M-8 ${r - 1} Q0 ${r + 3} 8 ${r - 1}`, q.t, 8); gem(g, q, 0, -r, 3.600);
  }, 2);
}

/** Held in the middle, a blade at each end; both bend the same way round, like a wheel. */
function doubleblade(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#d5d2c9", "#96918c", "#8f5f3a"), w = [9, 10, 8.5, 10, 13, 9, 10.5, 13][n]!, l = [50, 52, 54, 54, 54, 56, 56, 60][n]!, notch = n === 5 || n === 6;
  return drawing(90, 104, 104, g => {
    for (const s of [1, -1]) {
      g.save(); g.rotate(s > 0 ? 0 : Math.PI); const gold = q.own && s < 0, m = gold ? "#f2c14b" : q.m, md = gold ? "#b9822a" : q.md;
      body(g, `M${-w * 0.7} -28 Q${-w * 1.1} ${-30 - l * 0.55} ${w * 1.1} ${-32 - l} Q${w * 1.7} ${-30 - l * 0.45} ${notch ? `${w * 0.7} ${-28 - l * 0.4} L${w * 1.35} ${-28 - l * 0.3} L` : ""}${w * 0.75} -28 Z`, m, () => { line(g, `M${w * 0.9} -24 Q${w * 1.7} ${-30 - l * 0.45} ${w * 1.2} ${-34 - l}`, md, w * 0.95); line(g, `M${-w * 0.3} -34 Q${-w * 0.6} ${-30 - l * 0.5} ${w * 0.5} ${-24 - l}`, q.ml, 2.4); if (n === 3 || n === 6) line(g, `M0 -32 L${w * 0.1} ${-30 - l * 0.5}`, q.t, 2.6); });
      body(g, "M-11 -20 L-5 -31 L5 -31 L11 -20 L4 -24 L-4 -24 Z", q.t, () => flat(g, "M1 -40 L30 -40 L30 0 L1 0 Z", q.td), 4.5); g.restore();
    }
    body(g, "M-3.600 -25 L3.600 -25 L3.600 25 L-3.600 25 Z", q.a, () => { line(g, "M2.600 -30 L2.600 30", q.cd, 2.4); for (const y of [-14, -7, 0, 7, 14]) line(g, `M-6 ${y + 1.5} L6 ${y - 1.5}`, q.t, 2.2); }, 5); gem(g, q, 0, -26, 3.400); gem(g, q, 0, 26, 3.400);
  }, 2);
}
/** Held in the middle and thrown: short, with a barbed head and a tuft at the end. */
function javelin(p: Paint | null, n: number, count = 1): Drawing {
  const q = p ?? PLAIN("#d5d2c9", "#96918c", "#a5713f", "#e2bd7c"), w = [7, 8, 7, 8.5, 10.5, 7.5, 8.5, 10][n]!, l = [20, 22, 24, 23, 25, 25, 26, 28][n]!, tuft = q.own ? "#8fbf4e" : q.c;
  return drawing(70, 84, 56, g => { for (let i = 0; i < count; i++) {
    g.save(); if (count > 1) { g.translate((i - (count - 1) / 2) * 9, Math.abs(i - 1) * 5); g.rotate((i - (count - 1) / 2) * 0.13); }
    body(g, "M-1 30 L-9 38 L-8 52 L0 46 L8 52 L9 38 L1 30 Z", tuft, () => flat(g, "M1 20 L20 20 L20 60 L1 60 Z", q.own ? "#5f8a34" : q.cd), 4.5);
    body(g, "M-2.600 46 L-2.600 -48 L2.600 -48 L2.600 46 Z", q.a, () => { line(g, "M2 50 L2 -60", q.cd, 2); for (const y of [-6, 0, 6]) line(g, `M-6 ${y + 1.5} L6 ${y - 1.5}`, q.t, 2.4); }, 4.5);
    body(g, `M0 ${-48 - l} L${w} -44 L${w * 0.35} -49 L0 -44 L${-w * 0.35} -49 L${-w} -44 Z`, q.m, () => { flat(g, "M0 -90 L30 -90 L30 -30 L0 -30 Z", q.md); line(g, `M${-w * 0.4} -50 L-1 ${-44 - l * 0.7}`, q.ml, 2); }, 4.5); gem(g, q, 0, -42, 3); g.restore();
  } }, 2);
}
/** The handle of the chain ball, with the first link. */
function chainhandle(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#6b6875", "#47434f", "#8f5f3a");
  return drawing(50, 48, 26, g => { body(g, "M-4 -34 L4 -34 L4.500 18 L-4.500 18 Z", q.a, () => { line(g, "M3 -40 L3 30", q.cd, 3); for (const y of [2, 8, 14]) line(g, `M-8 ${y} L8 ${y - 3}`, q.t, 2.6); }, 5.5); body(g, "M-7 -38 L7 -38 L6 -26 L-6 -26 Z", q.t, () => flat(g, "M1 -50 L20 -50 L20 0 L1 0 Z", q.td), 4.5); dot(g, 0, 19, 4.5 + (n === 4 || n === 7 ? 1 : 0), q.t, 2.6); gem(g, q, 0, -32, 3.200); }, 2);
}
/** The chain with the ball at its end; hangs down from the top of the handle. */
function chainball(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#6b6875", "#47434f", "#8f5f3a"), r = [15, 16, 15, 17, 20, 16, 18, 20][n]!, y = 34 + r;
  return drawing(80, 8, 84, g => {
    for (const [i, c] of [0, 9, 18, 27].entries()) { g.beginPath(); g.ellipse(0, c + 3, i % 2 ? 2.2 : 4.4, 6, 0, 0, 7); g.strokeStyle = INK; g.lineWidth = 6.5; g.stroke(); g.strokeStyle = "#c9ced4"; g.lineWidth = 2.6; g.stroke(); }
    if (!q.own) for (let i = 0; i < (n ? 8 : 6); i++) { const a = (i / (n ? 8 : 6)) * Math.PI * 2 + 0.35, c = Math.cos(a), z = Math.sin(a), o = r + (n === 5 || n === 6 ? 11 : 8); body(g, `M${c * r * 0.7 - z * 5.5} ${y + z * r * 0.7 + c * 5.5} L${c * o} ${y + z * o} L${c * r * 0.7 + z * 5.5} ${y + z * r * 0.7 - c * 5.5} Z`, q.t, undefined, 4); }
    const d = q.own ? `M${-r - 3} ${y - 3} L${-r * 0.7} ${y - r} L${r * 0.1} ${y - r - 3} L${r * 0.8} ${y - r * 0.75} L${r + 4} ${y + 2} L${r * 0.6} ${y + r} L${-r * 0.3} ${y + r + 3} L${-r * 0.95} ${y + r * 0.6} Z` : `M${-r} ${y} Q${-r} ${y - r} 0 ${y - r} Q${r} ${y - r} ${r} ${y} Q${r} ${y + r} 0 ${y + r} Q${-r} ${y + r} ${-r} ${y} Z`;
    body(g, d, q.own ? "#a08b76" : q.m, () => { flat(g, `M${r * 0.2} ${y - 40} Q${r * 0.7} ${y} ${-r * 0.4} ${y + 40} L60 ${y + 40} L60 ${y - 40} Z`, q.own ? "#6e5a4c" : q.md); line(g, `M${-r * 0.6} ${y - r * 0.1} Q${-r * 0.5} ${y - r * 0.65} ${r * 0.05} ${y - r * 0.7}`, q.ml, 3.4); if (q.own) line(g, `M${-r * 0.5} ${y + r * 0.9} L${-r * 0.1} ${y + r * 0.2} L${-r * 0.45} ${y - r * 0.2} M${-r * 0.1} ${y + r * 0.2} L${r * 0.5} ${y - r * 0.1} L${r * 0.4} ${y - r * 0.7}`, "#ff9a3c", 3); else if (n % 2) line(g, `M${-r - 4} ${y + 5} Q0 ${y + 12} ${r + 4} ${y + 5}`, q.t, 4); }); gem(g, q, 0, y, 5);
  }, 2);
}
/** A shepherd's staff: tall, with a wide hook that is open to the front. */
function crook(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#a5713f", "#7a4c2a", "#8f5f3a", "#e2bd7c"), l = [74, 76, 78, 80, 80, 82, 82, 86][n]!, r = [15, 16, 17, 17, 18, 17, 18, 20][n]!, th = n === 4 || n === 7 ? 9 : 7.5;
  return drawing(100, 124, 54, g => {
    const hook = `M0 50 L0 ${-l + r} Q0 ${-l - r * 0.75} ${r} ${-l - r * 0.75} Q${r * 2.1} ${-l - r * 0.75} ${r * 2.1} ${-l + r * 0.35} Q${r * 2.05} ${-l + r * 1.15} ${r * 1.35} ${-l + r * 1.1}`;
    line(g, hook, INK, th + 6); line(g, hook, q.own ? "#e9b44a" : q.m, th); g.save(); g.translate(1.6, 1); line(g, hook, q.own ? "#a8742a" : q.md, th * 0.32); g.restore(); g.save(); g.translate(-1.6, -1.4); line(g, hook, q.ml, 1.6); g.restore();
    dot(g, r * 1.35, -l + r * 1.1, 4.5, q.t, 2.8); for (const y of [4, 11, 18]) { line(g, `M-4 ${y + 1.5} L4 ${y - 1.5}`, INK, 5.5); line(g, `M-4 ${y + 1.5} L4 ${y - 1.5}`, q.t, 2.6); }
    body(g, `M-6 ${-l + r + 2} L6 ${-l + r + 2} L5 ${-l + r + 14} L-5 ${-l + r + 14} Z`, q.t, () => flat(g, "M1 -130 L20 -130 L20 0 L1 0 Z", q.td), 4); body(g, `M-2 ${-l + r + 14} L-15 ${-l + r + 22} L-9 ${-l + r + 28} L-13 ${-l + r + 38} L0 ${-l + r + 27} Z`, q.own ? "#c8372f" : q.c, undefined, 4); if (q.own) body(g, `M2 ${-l + r + 14} L14 ${-l + r + 24} L8 ${-l + r + 29} L10 ${-l + r + 37} L0 ${-l + r + 27} Z`, "#2f8f6b", undefined, 4); gem(g, q, 0, -l + r + 8, 3.400);
    body(g, "M-5 42 L5 42 L3 53 L-3 53 Z", q.t, undefined, 4);
  }, 2);
}
/** A harvest sickle: a narrow blade in more than half a circle. */
function sickle(p: Paint | null, n: number): Drawing {
  const q = p ?? PLAIN("#d5d2c9", "#96918c", "#8f5f3a"), r = [21, 22, 23, 23, 24, 23, 24, 26][n]!, w = [7, 8, 7, 8, 10, 7, 8, 10][n]!, y = -12 - r;
  return drawing(90, 76, 22, g => {
    const at = (a: number, d: number) => `${(Math.cos(a) * d + r * 0.45).toFixed(1)} ${(y + Math.sin(a) * d).toFixed(1)}`, a0 = 2.35, a1 = 6.35, N = 16; let out = "", inn = "";
    for (let i = 0; i <= N; i++) { const k = i / N, a = a0 + (a1 - a0) * k; out += `${i ? "L" : "M"}${at(a, r + 2)}`; const j = 1 - k, tooth = (q.own || n === 4 || n === 7) && i % 2 && i < N ? 3 : 0; inn += `L${at(a0 + (a1 - a0) * j, r + 2 - w * (0.35 + Math.sin(Math.min(1, j * 1.02) * Math.PI) * 1.05) * (j > 0.98 ? 0 : 1) - tooth)}`; }
    body(g, `${out}${inn}Z`, q.own ? "#f2c14b" : q.m, () => { g.beginPath(); g.arc(r * 0.45, y, r - w * 0.8, 0, 7); g.strokeStyle = q.own ? "#fff3cf" : q.ml; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(r * 0.45, y, r + 2, 0, 7); g.strokeStyle = q.own ? "#b9822a" : q.md; g.lineWidth = 4.5; g.stroke(); }, 5.5);
    body(g, "M-3.200 -12 L3.200 -12 L3.600 13 L-3.600 13 Z", q.a, () => line(g, "M-6 -2 L6 -4 M-6 4 L6 2", q.cd, 2.300), 5); body(g, "M-6 -17 L6 -17 L5 -8 L-5 -8 Z", q.t, () => flat(g, "M1 -30 L20 -30 L20 0 L1 0 Z", q.td), 4); dot(g, 0, 14, 3.4, q.t, 2.2); gem(g, q, 0, -12, 3);
  }, 2);
}

/** Named weapons of the ordinary types that have no picture from the Art Lab: each has an outline of its own. */
function ownWeapon(q: Paint, drawn: boolean): Drawing | null {
  switch (q.own) {
    // a very broad, pale blade that widens to the tip, with a blue guard
    case "u-champion": return drawing(110, 124, 36, g => {
      body(g, "M-4.500 0 L4.500 0 L5 26 L-5 26 Z", "#6b4128", () => line(g, "M-8 7 L8 4 M-8 14 L8 11 M-8 21 L8 18", "#432616", 2.6), 5); dot(g, 0, 29, 6.5, "#3f97d8", 2.6);
      body(g, "M-12 -6 L-13 -30 L-19 -34 L-19 -42 L-14 -46 L-19 -98 L-5 -116 L19 -102 L15 -46 L20 -42 L20 -34 L14 -30 L12 -6 Z", "#eef3f6", () => { flat(g, "M2 0 L2 -120 L40 -120 L40 0 Z", "#b4c3cf"); line(g, "M1 -12 L0 -96", "#8294a4", 3.6); line(g, "M-9 -50 L-13 -94", "#ffffff", 3.4); });
      body(g, "M-24 8 L-20 -3 L-7 -12 L7 -12 L20 -3 L24 8 L9 2 L-9 2 Z", "#3f97d8", () => { flat(g, "M1 -20 L30 -20 L30 20 L1 20 Z", "#27659c"); line(g, "M-19 1 L-7 -8", "#a9dcff", 2.4); }, 5); gem(g, q, 0, -5, 4.5);
    }, 2);
    // violet, bent in steps, with grey bands
    case "u-evening": return drawing(110, 66, 66, g => {
      const e = drawn ? -10 : -6, y = drawn ? 36 : 40, to = drawn ? -BOW_PULL : e, d = `M${e - 4} ${-y - 2} L${e + 9} ${-y + 1} L${e + 16} ${-y * 0.62} L${e + 14} ${-y * 0.34} L4 -9 L4 9 L${e + 14} ${y * 0.34} L${e + 16} ${y * 0.62} L${e + 9} ${y - 1} L${e - 4} ${y + 2}`, s = `M${e} ${-y} L${to} 0 L${e} ${y}`;
      line(g, s, INK, 4); line(g, s, "#fff6dc", 1.8); line(g, d, INK, 15); line(g, d, "#6d3fd4", 9); g.save(); g.translate(2, 0); line(g, d, "#47248f", 3); g.restore(); g.save(); g.translate(-2, 0); line(g, d, "#b99aff", 2); g.restore();
      for (const k of [-1, 1]) { line(g, `M${e + 11} ${k * y * 0.5} L${e + 20} ${k * y * 0.46}`, INK, 12); line(g, `M${e + 11} ${k * y * 0.5} L${e + 20} ${k * y * 0.46}`, "#c7c4d2", 7); }
      body(g, "M-1 -10 L8.500 -10 L8.500 10 L-1 10 Z", "#8d8a9c", () => line(g, "M-4 -4 L12 -4 M-4 4 L12 4", "#5d5a6c", 2.4), 4.5); gem(g, q, 4, -15, 3.6);
      if (drawn) { line(g, `M${-BOW_PULL} 0 L30 0`, INK, 7); line(g, `M${-BOW_PULL} 0 L30 0`, "#e0d0ff", 3); body(g, "M26 -7 L42 0 L26 7 Z", "#ffffff", undefined, 4); }
    }, 2);
    // three pale leaves like a reed, on a dark blue shaft with a turquoise sleeve
    case "u-valley": return drawing(90, 132, 54, g => {
      body(g, "M-3.500 50 L-3.500 -78 L3.500 -78 L3.500 50 Z", "#2c4a86", () => { line(g, "M2.500 60 L2.500 -90", "#1b2f5c", 2.6); for (const y of [4, 11, 18]) line(g, `M-6 ${y} L6 ${y - 3}`, q.t, 2.6); }, 5.5); body(g, "M-5 48 L5 48 L4 54 L-4 54 Z", "#cfd6dc", undefined, 4);
      for (const s of [-1, 1]) body(g, `M${s * 2} -70 Q${s * 9} -98 ${s * 25} -103 Q${s * 23} -80 ${s * 3} -64 Z`, "#dfe8ec", () => line(g, `M${s * 5} -68 Q${s * 13} -88 ${s * 23} -98`, "#93a5b3", 3.4), 5);
      body(g, "M0 -126 Q13 -102 7 -74 L-7 -74 Q-13 -102 0 -126 Z", "#f2f7f9", () => { flat(g, "M0 -140 L30 -140 L30 -60 L0 -60 Z", "#aebfca"); line(g, "M-4 -82 Q-7 -100 -1 -114", "#ffffff", 2.4); }, 5);
      body(g, "M-6 -76 L6 -76 L5 -44 L-5 -44 Z", "#2fb3a6", () => { flat(g, "M1 -90 L20 -90 L20 -30 L1 -30 Z", "#1e7f78"); line(g, "M-8 -66 L8 -69 M-8 -54 L8 -57", "#bff3e8", 2.4); }, 5); gem(g, q, 0, -61, 3.6);
    }, 2);
    // a heavy violet block with blue edges and a cut stone in the middle
    case "u-eddy": return drawing(120, 112, 28, g => {
      body(g, "M-4.500 -62 L4.500 -62 L5 20 L-5 20 Z", "#7a2f8f", () => { line(g, "M3 -70 L3 30", "#4e1c60", 3); for (const y of [2, 8, 14, -22, -29, -36]) line(g, `M-8 ${y} L8 ${y - 3}`, "#c06ad6", 2.6); }, 5.5); body(g, "M-7 17 L7 17 L6 27 L-6 27 Z", "#6f7fd0", undefined, 4.5);
      body(g, "M-37 -92 L-31 -98 L31 -98 L37 -92 L37 -48 L31 -42 L-31 -42 L-37 -48 Z", "#6b2a80", () => { flat(g, "M-60 -66 L60 -69 L60 0 L-60 0 Z", "#4a1a5c"); flat(g, "M-60 -120 L-25 -120 L-25 0 L-60 0 Z M25 -120 L60 -120 L60 0 L25 0 Z", "#5d6cc4"); flat(g, "M-60 -66 L-25 -67 L-25 0 L-60 0 Z M25 -68 L60 -69 L60 0 L25 0 Z", "#3f4b96"); line(g, "M-25 -120 L-25 0 M25 -120 L25 0", INK, 3.4); line(g, "M-33 -88 L-33 -72 M-20 -92 L18 -92", "#c9a4ec", 3); });
      body(g, "M0 -87 L15 -70 L0 -53 L-15 -70 Z", "#c77af0", () => { flat(g, "M0 -90 L30 -90 L30 -40 L0 -40 Z", "#9448c4"); flat(g, "M0 -78 L6 -70 L0 -62 L-6 -70 Z", "#ffffff"); }, 5);
    }, 2);
    // dark iron limbs with three light blue strings
    case "u-strings": return drawing(124, 54, 54, g => {
      const x = 26, r = 34, pull = drawn ? -12 : 14; for (const [k, c] of [[0, "#8fdcff"], [7, "#5fb8ea"], [14, "#c8f0ff"]] as const) { const s = `M${x - 8 + k * 0.4} ${-r + k} L${pull + k * 0.7} -2 L${x - 8 + k * 0.4} ${r - k}`; line(g, s, INK, 4); line(g, s, c, 2); }
      const limb = `M${x - 14} ${-r - 2} L${x - 2} ${-r} L${x + 8} ${-r * 0.55} L${x + 5} 0 L${x + 8} ${r * 0.55} L${x - 2} ${r} L${x - 14} ${r + 2}`; line(g, limb, INK, 15); line(g, limb, "#5a6470", 9); line(g, limb, "#a9b6c2", 2);
      body(g, "M-34 -6 L30 -6 L30 5 L-14 6 Q-24 7 -34 14 Z", "#3d444e", () => { line(g, "M-40 5 L40 5", "#272c34", 3.5); line(g, "M-28 -3 L24 -3", "#7d8a97", 2); }, 5); body(g, "M-6 5 L2 5 L0 15 L-7 15 Z", q.t, undefined, 4); body(g, "M16 -9 L26 -9 L26 8 L16 8 Z", "#7d8a97", undefined, 4); gem(g, q, -20, 1, 3.5);
      if (drawn) for (const y of [-13, -7, -1]) { line(g, `M${pull} ${y} L38 ${y}`, INK, 5.5); line(g, `M${pull} ${y} L38 ${y}`, "#d8f4ff", 2.4); body(g, `M36 ${y - 4} L47 ${y} L36 ${y + 4} Z`, "#ffffff", undefined, 3); }
    }, 2);
    // warm wood, with limbs that end in green wings
    case "u-wings": return drawing(124, 58, 58, g => {
      const x = 24, r = 28, pull = drawn ? -12 : 12; line(g, `M${x - 8} ${-r} L${pull} -2 L${x - 8} ${r}`, INK, 4); line(g, `M${x - 8} ${-r} L${pull} -2 L${x - 8} ${r}`, "#fff6dc", 1.8);
      for (const s of [-1, 1]) body(g, `M${x + 2} ${s * (r - 13)} Q${x + 24} ${s * (r - 6)} ${x + 20} ${s * (r + 12)} Q${x + 8} ${s * (r + 14)} ${x + 2} ${s * (r + 6)} Q${x - 8} ${s * (r + 20)} ${x - 22} ${s * (r + 13)} Q${x - 20} ${s * (r - 4)} ${x + 2} ${s * (r - 13)} Z`, "#2f9f7b", () => { line(g, `M${x + 2} ${s * (r - 10)} L${x + 14} ${s * (r + 6)} M${x} ${s * (r - 8)} L${x - 13} ${s * (r + 8)}`, "#1c6a54", 3); dot(g, x + 11, s * (r - 1), 2.6, "#c4f0d2", 0); }, 5);
      const limb = `M${x - 6} ${-r + 2} Q${x + 10} ${-r * 0.5} ${x + 4} 0 Q${x + 10} ${r * 0.5} ${x - 6} ${r - 2}`; line(g, limb, INK, 14); line(g, limb, "#b4712f", 8); line(g, limb, "#e9b06a", 1.8);
      body(g, "M-34 -5 L30 -5 L30 4 L-14 5 Q-24 6 -34 13 Z", "#9b9ea4", () => { line(g, "M-40 4 L40 4", "#686c74", 3.5); flat(g, "M-40 -10 L-18 -10 L-18 20 L-40 20 Z", "#b4712f"); }, 5); body(g, "M-6 4 L2 4 L0 14 L-7 14 Z", q.t, undefined, 4); body(g, "M17 -7 L25 -7 L25 6 L17 6 Z", q.t, undefined, 4); gem(g, q, -10, 0, 3.4);
      if (drawn) { line(g, `M${pull} -7 L38 -7`, INK, 6); line(g, `M${pull} -7 L38 -7`, "#fff3b0", 2.6); body(g, "M36 -12 L48 -7 L36 -2 Z", "#ffffff", undefined, 3.5); }
    }, 2);
    default: return null;
  }
}

/** Weapons are steel with a touch of the colour of their style, so they stand out against the armor. A dye colours them fully. */
const steel = (p: Paint | null, k: number): Paint | null => { if (!p || p.m !== p.s.metal) return p; const m = mix(p.m, "#e8f0f2", k); return { ...p, m, md: mix(m, "#2a2038", 0.34), ml: "#ffffff" }; };
export type PartId = "cloak" | "farUpper" | "farFore" | "farPad" | "farThigh" | "farShin" | "farFoot" | "nearThigh" | "nearShin" | "nearFoot" | "skirt" | "torso" | "belt" | "helmet" | "weapon" | "weaponDrawn" | "dagger" | "dagger2" | "shield" | "ball" | "spare" | "nearUpper" | "nearFore" | "nearPad";
const cache = new Map<string, Drawing | null>();
const key = (p?: Piece) => (p ? `${p.garb ?? p.named ?? p.style}.${p.rarity}.${p.dye ?? ""}` : "-");
/** The picture of a weapon in the hand; drawn is a bow that is pulled. */
const weaponOf = (t: WeaponId, p: Paint | null, n: number, drawn = false): Drawing => { const own = p?.own && ownWeapon(p, drawn); if (own) return own; const made = forged(t, p && (["millstone", "jars", "waterpole", "repeater", "fan", "greatbow", "cord", "skybow", "pillar", "blowpipe", "gust", "lantern"].includes(t) ? p : steel(p, t === "fists" || t === "ram" ? 0.3 : 0.55)), n, "weapon", drawn); if (made) return made; switch (t) {
  case "curved": return blade(steel(p, 0.62), n); case "long": return longsword(steel(p, 0.6), n); case "twin": return blade(steel(p, 0.62), n);
  case "great": return greatsword(steel(p, 0.5), n); case "maul": return hammer(steel(p, 0.3), n); case "axe": return axe(steel(p, 0.5), n);
  case "spear": return spear(steel(p, 0.55), n); case "mace": return mace(steel(p, 0.4), n); case "sling": return slingstaff(p, n);
  case "double": return doubleblade(steel(p, 0.6), n); case "javelin": return javelin(steel(p, 0.55), n); case "flail": return chainhandle(steel(p, 0.3), n); case "crook": return crook(p, n); case "sickles": return sickle(steel(p, 0.6), n);
  case "crossbow": return crossbow(p, n, drawn); case "ring": return ringblade(steel(p, 0.55), n); case "knives": return dagger(steel(p, 0.55), n); default: return bow(p, n, drawn, t === "shortbow" ? 0.76 : 1);
} };
/* ---------- pictures from the Art Lab, in place of the drawn layers ---------- */
const tone = (p: Piece, dark = false): Tone => ({ dye: p.dye, golden: p.style < 2 && !p.named, plain: p.rarity === 0, dark });
/** The picture of a piece: the one of the named item when there is one, else the one of its style. second: for things of two kinds, as a mace and its shield. */
const nameOfPicture = (set: string, p: Piece, second = false): string | null => { const own = p.named ? `${p.named}${second ? "2" : ""}` : "", n = own && hasPicture(own) ? own : `${set}_${p.style}`; return hasPicture(n) ? n : null; };
/** Types without a set here have no pictures yet and are always drawn in code. */
const WEAPON_SET: Partial<Record<WeaponId, string>> = { curved: "curved", long: "long", twin: "curved", great: "great", maul: "maul", axe: "axe", spear: "spear", mace: "mace", sling: "sling", bow: "bow", shortbow: "bow", daggers: "bow", crossbow: "crossbow", knives: "dagger", ring: "ring" };
/** A bow keeps its string in code, so that it can be pulled. */
function strung(name: string, p: Piece, drawn: boolean, size: number, cross: boolean): Drawing {
  const d = pictureLayer(name, tone(p)), at = tieOf(name), pull = cross ? (drawn ? -12 : 14) : drawn ? -BOW_PULL / size : at.x, y = at.y, mid = cross ? -2 : 0;
  return drawing(130 * size, 70 * size, 70 * size, g => {
    g.scale(size, size); const s = `M${at.x} ${-y} L${pull} ${mid} L${at.x} ${y}`; line(g, s, INK, 4); line(g, s, "#fff6dc", 1.800);
    g.imageSmoothingQuality = "high"; g.drawImage(d.canvas, (-d.canvas.width * d.ax) / d.scale, (-d.canvas.height * d.ay) / d.scale, d.canvas.width / d.scale, d.canvas.height / d.scale);
    if (!drawn) return;
    if (cross) { line(g, `M${pull} -7 L38 -7`, INK, 6); line(g, `M${pull} -7 L38 -7`, "#fff3b0", 2.6); body(g, "M36 -12 L48 -7 L36 -2 Z", "#ffffff", undefined, 3.500); }
    else { line(g, `M${pull} 0 L30 0`, INK, 7); line(g, `M${pull} 0 L30 0`, "#fff3b0", 3); body(g, "M26 -7 L42 0 L26 7 Z", "#ffffff", undefined, 4); }
  }, 2.4);
}
function pictured(look: Look, id: PartId): Drawing | null {
  const s = look.pieces, b = BUILD[look.hero], w: Piece = s.weapon ?? { style: 0, rarity: 1, dye: null }, dark = id.startsWith("far"), arm = look.arm;
  // a named weapon without a picture is drawn in code, so it never looks like an ordinary one
  if ((id.startsWith("weapon") || id.startsWith("dagger") || id === "shield") && w.named && !hasPicture(w.named)) return null;
  if ((id.startsWith("dagger") || id === "shield") && !(arm in WEAPON_SET)) return null;
  const show = (set: string, p: Piece | undefined, wide = 1, tall = 1, cut?: Parameters<typeof pictureLayer>[4], second = false) => { const n = p && nameOfPicture(set, p, second); return n ? pictureLayer(n, tone(p, dark), wide, tall, cut) : null; };
  switch (id) {
    case "weapon": case "weaponDrawn": { const set = WEAPON_SET[arm], n = set && nameOfPicture(set, w); return !n ? null : set === "bow" || set === "crossbow" ? strung(n, w, id === "weaponDrawn", arm === "shortbow" ? 0.8 : 1, set === "crossbow") : pictureLayer(n, tone(w)); }
    case "dagger": case "dagger2": return arm === "twin" ? show("curved", w, 0.8, 0.8) : arm === "ring" && id === "dagger2" ? show("ring", w) : show("dagger", w, 1, 1, undefined, arm === "daggers");
    case "shield": return show("shield", w, 1, 1, undefined, true);
    case "helmet": { const z = (b.brow.w * (look.hero === "guide" ? 0.936 : look.hero === "assassin" ? 0.684 : 0.72)) / 67.68; return show("helmet", s.helmet, z, z); }
    case "torso": return show("torso", s.armor, b.wide, 1, { to: 5 }); case "skirt": return show("torso", s.armor, b.wide, 1, { from: -4 });
    case "belt": return show("belt", s.belt, b.wide); case "cloak": return show("cloak", s.cloak, b.wide);
    case "farPad": case "nearPad": { const z = (0.75 + 0.3 * b.thick) / 1.05; return show("shoulder", s.shoulders, z, z, id === "farPad" ? { flip: true } : undefined); }
    case "farFore": case "nearFore": return show("glove", s.gloves, b.thick);
    default: return null;
  }
}
/** One layer of a hero in this look, or null when there is nothing to draw. Every layer is drawn once and kept. */
export function partOf(look: Look, id: PartId): Drawing | null {
  const s = look.pieces, h = look.hero, needs: Slot[] = { cloak: ["cloak"], torso: ["armor"], skirt: ["armor"], belt: ["belt"], helmet: ["helmet"], weapon: ["weapon"], weaponDrawn: ["weapon"], dagger: ["weapon"], dagger2: ["weapon"], shield: ["weapon"], ball: ["weapon"], spare: ["weapon"], farUpper: ["armor"], nearUpper: ["armor"], farFore: ["gloves"], nearFore: ["gloves"], farPad: ["shoulders"], nearPad: ["shoulders"], farThigh: ["legs"], nearThigh: ["legs"], farShin: ["legs", "boots"], nearShin: ["legs", "boots"], farFoot: ["boots"], nearFoot: ["boots"] }[id] as Slot[];
  const k = `${h}/${needs[0] === "weapon" ? look.arm : ""}/${id}/${needs.map(n => key(s[n])).join("/")}`;
  if (cache.has(k)) return cache.get(k)!;
  const P = (n: Slot) => (s[n] ? paintOf(s[n]!) : null), back = id.startsWith("far"), w = s.weapon?.style ?? 0;
  const make = (): Drawing | null => {
    switch (id) {
      case "cloak": return s.cloak ? cloak(h, P("cloak")!, !!s.cloak.dye) : null; case "torso": return torso(h, P("armor")); case "skirt": return skirt(h, P("armor")); case "belt": return belt(h, P("belt")); case "helmet": return s.helmet ? helmet(h, P("helmet")!) : null;
      case "farUpper": case "nearUpper": return upperArm(h, P("armor"), back); case "farFore": case "nearFore": return foreArm(h, P("gloves"), back); case "farPad": case "nearPad": return s.shoulders ? shoulder(h, P("shoulders")!, back) : null;
      case "farThigh": case "nearThigh": return thigh(h, P("legs"), back); case "farShin": case "nearShin": return shin(h, P("legs"), P("boots"), back); case "farFoot": case "nearFoot": return foot(h, P("boots"), back);
      case "weapon": return weaponOf(look.arm, P("weapon"), w); case "weaponDrawn": return weaponOf(look.arm, P("weapon"), w, true); case "ball": return forged(look.arm, steel(P("weapon"), 0.55), w, "ball") ?? chainball(steel(P("weapon"), 0.3), w); case "spare": return forged(look.arm, P("weapon"), w, "spare") ?? javelin(steel(P("weapon"), 0.55), w, 3);
      case "dagger": case "dagger2": return look.arm === "sickles" || look.arm === "fists" || look.arm === "claws" ? weaponOf(look.arm, P("weapon"), w) : look.arm === "ring" && id === "dagger2" ? weaponOf("ring", P("weapon"), w) : look.arm === "twin" ? blade(steel(P("weapon"), 0.62), w, 0.8) : dagger(steel(P("weapon"), 0.55), w); case "shield": return forged(look.arm, look.arm === "buckler" ? steel(P("weapon"), 0.5) : P("weapon"), w, "shield") ?? shield(steel(P("weapon"), 0.2), w);
    }
  };
  const d = classPartOf(h, s, id) ?? pictured(look, id) ?? make(); cache.set(k, d); return d;
}

/** The picture of one item, made of the same layers that the hero wears. 100 by 100, the origin in the middle at the bottom. */
export function iconOf(base: number, p: Piece): Drawing {
  const b = BASES[base]!, piece: Piece = b.garb ? { ...p, garb: b.garb } : p, a = paintOf(piece), h: HeroId = b.hero ?? "wanderer", parts: [Drawing | null, number, number, number?][] = [], t = b.type ?? "curved";
  const get = (id: PartId, arm: WeaponId = t) => partOf({ hero: h, arm, pieces: { [b.slot]: piece } }, id), whole = !b.garb && (b.slot === "legs" || b.slot === "boots") ? nameOfPicture(b.slot, piece) : null;
  switch (b.slot) {
    case "weapon": {
      if (t === "twin") parts.push([get("weapon"), 6, 0, -0.55], [get("weapon"), -6, 0, 0.55]); else if (t === "knives") for (const r of [-0.6, 0, 0.6]) parts.push([get("dagger"), r * 18, 0, r]);
      else if (t === "sickles" || t === "fists" || t === "claws") parts.push([get("dagger"), 20, 8, 0.35], [get("dagger"), -22, 0, -0.1]); else if (t === "flail" || t === "dart" || t === "hook") parts.push([get("ball"), 20, -24, -0.55], [get("weapon"), 0, 0, 0.7]); else if (t === "javelin") parts.push([get("spare"), 0, 0, 0.7]);
      else if (t === "tower") parts.push([get("weapon"), 14, -20, 0.6], [get("shield"), 0, 0]);
      else if (t === "jars" || t === "millstone" || t === "traps") parts.push([get("spare"), 26, 4], [get("weapon"), 0, 0]);
      else if (t === "sheath") parts.push([get("spare"), 20, 0, 0.7], [get("weapon"), 0, 0, 0.7]);
      else parts.push([get("weapon"), 0, 0, { bow: 0.35, shortbow: 0.35, daggers: -0.3, crossbow: -0.6, ring: 0, greatbow: 0.35, cord: 0.35, repeater: -0.6, fan: -0.6, skybow: 0.35, gust: 0, disc: 0, forge: 0.7 }[t as string] ?? 0.7]);
      if (t === "daggers") parts.push([get("dagger"), -4, 26, 0.9], [get("dagger"), 22, 30, -0.6]); if (t === "mace" || t === "buckler" || t === "cape") parts.push([get("shield"), 6, 6]); break;
    }
    case "helmet": parts.push([get("helmet"), 0, 0]); break; case "armor": parts.push([get("skirt"), 0, 0], [get("torso"), 0, 0]); break; case "belt": parts.push([get("belt"), 0, 0]); break; case "cloak": parts.push([get("cloak"), 0, 0]); break;
    case "shoulders": parts.push([get("farPad"), 30, -4], [get("nearPad"), -8, 0]); break; case "gloves": parts.push([get("farFore"), 24, -3, -0.2], [get("nearFore"), 0, 0, 0.12]); break;
    case "legs": if (whole) parts.push([pictureLayer(whole, tone(p)), 0, 0]); else for (const [back, x] of [[true, 13], [false, -9]] as const) parts.push([shin(h, a, null, back, "legs"), x, 25], [thigh(h, a, back), x, 0]); break;
    case "boots": if (whole) parts.push([pictureLayer(whole, tone(p)), 0, 0]); else for (const [back, x] of [[true, 20], [false, -9]] as const) parts.push([shin(h, null, a, back, "boots"), x, 0], [foot(h, a, back), x, 24]); break;
  }
  // three pixels a unit, then cut to what is there
  const N = 720, big = document.createElement("canvas"); big.width = big.height = N; const g = big.getContext("2d", { willReadFrequently: true })!; g.imageSmoothingQuality = "high"; g.translate(N / 2, N / 2); g.scale(3, 3);
  for (const [d, x, y, r] of parts) { if (!d) continue; g.save(); g.translate(x, y); g.rotate(r ?? 0); g.scale(1 / d.scale, 1 / d.scale); g.drawImage(d.canvas, -d.canvas.width * d.ax, -d.canvas.height * d.ay); g.restore(); }
  const px = g.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y += 3) for (let x = 0; x < N; x += 3) if (px[(y * N + x) * 4 + 3]! > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 6, v = y1 - y0 + 6, k = Math.min(94 / w, 94 / v, 0.8);
  return drawing(100, 100, 0, c => { c.imageSmoothingQuality = "high"; c.drawImage(big, x0 - 3, y0 - 3, w, v, (-w * k) / 2, -50 - (v * k) / 2, w * k, v * k); }, 2);
}
const icons = new Map<string, Drawing>(), urls = new Map<string, string>();
export function drawIcon(base: number, p: Piece): Drawing { const k = `${base}/${key(p)}`; if (!icons.has(k)) icons.set(k, iconOf(base, p)); return icons.get(k)!; }
export function iconUrl(base: number, p: Piece): string { const k = `${base}/${key(p)}`; if (!urls.has(k)) urls.set(k, drawIcon(base, p).canvas.toDataURL()); return urls.get(k)!; }
export const pieceOf = (i: Item): Piece => { const named = namedOf(i), garb = !i.sealed ? garbOf(i) : undefined; return { style: styleOf(i), rarity: i.rarity, dye: null, ...(named ? { named } : {}), ...(garb ? { garb } : {}) }; };
export const itemUrl = (i: Item) => iconUrl(i.base, pieceOf(i));
