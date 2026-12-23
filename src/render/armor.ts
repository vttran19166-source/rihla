import type { HeroId } from "../content/heroes";
import { BASES, type Slot } from "../content/items";
import type { Look, Piece } from "../core/look";
import { styleOf, type Item } from "../core/items";
import { STYLES, type Style } from "../content/styles";
import { drawing, type Drawing } from "./shapes";

/** Every piece of armor and every weapon as its own layer, in the drawn style of the game: thick dark outline, flat colours, two or three shades.
 *  Each layer is drawn around the joint it turns on (0,0): arms, legs and cloaks hang down from it, weapons and bodies stand up from it. */
type G = CanvasRenderingContext2D;
const INK = "#2a1a12", SKIN = "#efa77c", SKIN2 = "#d48459";
/** Clothes without armor, after the original pictures of the heroes. wide: shoulders; thick: arms and legs. */
export const BUILD: Record<HeroId, { wide: number; thick: number; coat: string; under: string; trim: string; sleeves: boolean; boot: string; brow: { x: number; y: number; w: number } }> = {
  wanderer: { wide: 1, thick: 1, coat: "#c9821f", under: "#8a4a24", trim: "#f5b83a", sleeves: true, boot: "#5a3020", brow: { x: 250, y: 68, w: 94 } },
  archer: { wide: 0.86, thick: 0.84, coat: "#565162", under: "#403c4c", trim: "#ffe226", sleeves: false, boot: "#3a3644", brow: { x: 272, y: 96, w: 118 } },
  breaker: { wide: 1.24, thick: 1.26, coat: "#4b5262", under: "#4a322c", trim: "#c9372c", sleeves: false, boot: "#332a2c", brow: { x: 335, y: 95, w: 92 } },
};
const TRIM = ["#8b7355", "#c79a4a", "#f2c14b", "#f6cf5e", "#ffd76a"], GEM = [null, null, null, "#b75cf0", "#ff8a24"];
function mix(a: string, b: string, k: number) { const n = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map(i => Math.round(n(a, i) * (1 - k) + n(b, i) * k).toString(16).padStart(2, "0")).join("")}`; }
interface Paint { m: string; md: string; ml: string; c: string; cd: string; a: string; t: string; td: string; gem: string | null; s: Style }
function paintOf(p: Piece): Paint {
  const s = STYLES[p.style]!, m = p.dye ?? s.metal, soft = s.helm === "scarf" || s.helm === "cap" ? 0.3 : 0.36, t = TRIM[p.rarity]!;
  return { m, md: mix(m, "#1c0f1e", soft), ml: mix(m, "#ffffff", 0.5), c: s.cloth, cd: mix(s.cloth, "#1c0f1e", 0.32), a: s.accent, t, td: mix(t, "#3a1a10", 0.35), gem: GEM[p.rarity] ?? null, s };
}
const path = (d: string) => new Path2D(d);
/** A closed shape with outline; inside() paints shade and details that stay within it. */
function body(g: G, d: string, fill: string, inside?: () => void, line = 6) { const p = path(d); g.strokeStyle = INK; g.lineWidth = line; g.stroke(p); g.fillStyle = fill; g.fill(p); if (inside) { g.save(); g.clip(p); inside(); g.restore(); } }
const flat = (g: G, d: string, fill: string) => { g.fillStyle = fill; g.fill(path(d)); };
const line = (g: G, d: string, color: string, width: number) => { g.strokeStyle = color; g.lineWidth = width; g.stroke(path(d)); };
const dot = (g: G, x: number, y: number, r: number, fill: string, ink = 3) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (ink) { g.strokeStyle = INK; g.lineWidth = ink * 2; g.stroke(); } g.fillStyle = fill; g.fill(); };
const gem = (g: G, p: Paint, x: number, y: number, r = 4) => { if (!p.gem) return; dot(g, x, y, r, p.gem, 2); dot(g, x - r * 0.3, y - r * 0.35, r * 0.35, "#ffffff", 0); };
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
        else line(g, "M-10 -52 Q2 -44 16 -52", mix(b.coat, "#ffffff", 0.25), 3);
      });
      return;
    }
    const k = p.s.chest;
    if (k === "coat") body(g, d, p.m, () => { flat(g, side, p.md); flat(g, "M-4 -60 Q-10 -30 -8 10 L16 10 Q12 -30 18 -60 Z", p.c); flat(g, "M8 -60 L8 10 L16 10 Q12 -30 18 -60 Z", p.cd); line(g, "M-4 -60 Q-10 -30 -8 10 M18 -60 Q12 -30 16 10", INK, 2.6); line(g, `M${-w} -42 L2 -8`, p.a, 6); for (const y of [-38, -26, -14]) dot(g, -11, y, 2, p.t, 1); });
    if (k === "mail") body(g, d, p.m, () => { flat(g, side, p.md); rows(g, -52, 6, 7, 40, mix(p.md, INK, 0.25), 8, 2); flat(g, `M${-w - 4} -52 L${-w + 12} -58 L${v + 4} -10 L${v + 4} 4 Z`, p.c); line(g, `M${-w - 4} -50 L${v + 4} 5 M${-w + 12} -59 L${v + 4} -10`, INK, 2.6); line(g, `M${-w + 4} -53 L${v} -5`, p.cd, 3); });
    if (k === "lamellar") body(g, d, p.m, () => { flat(g, side, p.md); for (const y of [-40, -28, -16, -4]) { line(g, `M-50 ${y} Q0 ${y + 6} 50 ${y}`, INK, 3); for (let x = -36; x < 40; x += 9) line(g, `M${x} ${y + 1} L${x} ${y + 11}`, mix(p.md, INK, 0.3), 2.2); line(g, `M-50 ${y + 5} Q0 ${y + 11} 50 ${y + 5}`, p.a, 1.8); } });
    if (k === "scale") body(g, d, p.m, () => { flat(g, side, p.md); rows(g, -50, 6, 9, 40, INK, 12, 2.4); rows(g, -53, 6, 9, 0, p.ml, 12, 2); line(g, `M${-w} -50 Q0 -36 ${w} -50`, p.c, 9); });
    if (k === "mirror") { body(g, d, p.c, () => { flat(g, side, p.cd); rows(g, -50, 6, 7, 40, p.cd, 8, 2); line(g, `M${-w} -50 L-8 -34 M${w} -50 L16 -34 M${-v} -4 L-8 -18 M${v} -4 L16 -18`, INK, 9); line(g, `M${-w} -50 L-8 -34 M${w} -50 L16 -34 M${-v} -4 L-8 -18 M${v} -4 L16 -18`, p.t, 4); }); dot(g, 4, -26, 17 * Math.min(1.1, b.wide), p.m, 3); g.save(); g.beginPath(); g.arc(4, -26, 17 * Math.min(1.1, b.wide), 0, 7); g.clip(); flat(g, "M10 -50 Q14 -26 -4 -6 L40 0 L40 -50 Z", p.md); g.restore(); g.beginPath(); g.arc(4, -26, 11, 0, 7); g.strokeStyle = p.t; g.lineWidth = 3; g.stroke(); line(g, "M-6 -34 Q-2 -39 4 -39", "#ffffff", 3); }
    if (k === "plate") body(g, d, p.m, () => { flat(g, side, p.md); flat(g, `M${-w + 4} -48 Q-8 -50 -6 -30 Q-16 -24 ${-w + 6} -30 Z`, p.ml); line(g, `M4 -58 L5 -20 M${-w} -22 Q5 -10 ${w} -22 M-50 -10 Q5 0 50 -10`, INK, 3); line(g, `M${-w} -51 Q4 -40 ${w} -51`, p.t, 5); if (p.s.helm === "crest") line(g, "M-9 -36 L4 -27 L17 -36", p.c, 5); });
    if (k !== "mail") line(g, `M${-w * 0.55} -52 Q2 -44 ${w * 0.55} -52`, p.t, 4.5);
    if (k !== "mirror") gem(g, p, 4, -40, 4.5); else gem(g, p, 4, -26, 5);
  }, 2);
}
/** What hangs below the belt. */
function skirt(h: HeroId, p: Paint | null): Drawing {
  const b = BUILD[h], v = 23 * b.wide, w = 29 * b.wide;
  return drawing(110, 14, 44, g => {
    if (!p) { const hem = h === "archer" ? `M${-v} -4 L${v} -4 L${w + 2} 18 L${w - 6} 12 L${w - 12} 22 L4 14 L-2 24 L-10 14 L${-w + 8} 22 L${-w + 4} 13 L${-w - 2} 19 Z` : `M${-v} -4 L${v} -4 L${w + 1} 25 Q0 32 ${-w - 1} 25 Z`; body(g, hem, h === "breaker" ? b.under : b.coat, () => { flat(g, "M10 -10 L16 40 L60 40 L60 -10 Z", mix(h === "breaker" ? b.under : b.coat, "#1c0f1e", 0.28)); if (h === "archer") line(g, hem, b.trim, 9); if (h === "wanderer") { flat(g, "M-7 -10 L-12 40 L22 40 L17 -10 Z", b.trim); flat(g, "M3 -10 L1 40 L11 40 L9 -10 Z", b.under); line(g, "M-7 -8 L-11 32 M17 -8 L21 32", INK, 2.5); } }); return; }
    const k = p.s.chest;
    if (k === "coat" || k === "mail") body(g, `M${-v} -4 L${v} -4 L${w + 5} 27 Q0 36 ${-w - 5} 27 Z`, k === "coat" ? p.m : p.c, () => { flat(g, "M12 -10 L18 44 L60 44 L60 -10 Z", k === "coat" ? p.md : p.cd); line(g, `M-60 26 Q0 35 60 26`, k === "coat" ? p.a : p.t, 5); line(g, "M2 -4 L1 40", INK, 3); });
    else { for (const [x0, x1, s] of [[-w - 3, -8, 0], [w + 3, 10, 1], [-11, 13, 2]] as const) body(g, `M${x0 * 0.8} -4 L${x1} -4 L${x1 * 1.05} 20 L${(x0 + x1) / 2} 27 L${x0} 20 Z`, s === 2 ? p.c : p.m, () => { if (s === 1) flat(g, "M0 -10 L60 -10 L60 40 L0 40 Z", p.md); if (s === 2) { line(g, `M${x0 * 1.05} 16 L${(x0 + x1) / 2} 23 L${x1 * 1.05} 16`, p.t, 4); } else line(g, `M${x0} 9 L${x1} 9`, INK, 2.6); }, 5); }
  }, 2);
}
function belt(h: HeroId, p: Paint | null): Drawing {
  const b = BUILD[h], v = 24.5 * b.wide;
  return drawing(100, 16, 30, g => {
    const c = p ? p.m : h === "breaker" ? b.trim : h === "archer" ? b.trim : b.under;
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
  const t = 10 * (0.6 + 0.4 * BUILD[h].thick), c = p ? (p.s.leg === "mail" ? p.m : p.c) : h === "wanderer" ? "#e8d6ae" : h === "archer" ? "#403c4c" : "#4a322c", d = mix(c, "#1c0f1e", 0.32);
  return drawing(56, 14, 48, g => {
    body(g, `M${-t} -4 L${t} -4 L${t * 0.86} 28 Q0 ${30 + t * 0.7} ${-t * 0.86} 28 Z`, back ? d : c, () => { if (!back) flat(g, `M${t * 0.3} -20 L30 -20 L30 50 L${t * 0.15} 50 Z`, d); if (p?.s.leg === "mail") rows(g, -4, 40, 7, 16, INK, 7, 1.8); });
    if (!p) return; const m = back ? p.md : p.m;
    if (p.s.leg === "plates" || p.s.leg === "heavy") body(g, `M${-t - 2} 2 L${t + 2} 2 L${t} 20 Q0 26 ${-t} 20 Z`, m, () => { if (!back) flat(g, "M3 -10 L30 -10 L30 40 L2 40 Z", p.md); line(g, "M-20 4 L20 4", p.t, 3.500); if (p.s.leg === "heavy") line(g, "M-20 13 L20 13", INK, 2.6); }, 5);
  }, 2);
}
function shin(h: HeroId, legs: Paint | null, boots: Paint | null, back: boolean, only?: "legs" | "boots"): Drawing {
  const b = BUILD[h], t = 8.6 * (0.6 + 0.4 * b.thick), c = legs ? (legs.s.leg === "mail" ? legs.m : legs.c) : h === "wanderer" ? "#e8d6ae" : h === "archer" ? "#403c4c" : "#4a322c", bc = boots ? boots.m : b.boot, dark = (x: string) => mix(x, "#1c0f1e", 0.32);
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
  const b = BUILD[h].brow, z = (b.w * 0.72) / 100, q = h === "archer" ? 0.66 : 0.8;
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
function blade(p: Paint | null, n: number): Drawing {
  const q = p ?? { m: "#e9dcc0", md: "#bfa67e", ml: "#ffffff", t: "#f2b43a", td: "#b9781f", gem: null, a: "#8a4a24", c: "#8a4a24", cd: "#5a2f18", s: STYLES[0]! }, wide = [9, 11, 9, 10, 15, 8, 12, 14][n]!, curve = [16, 12, 24, 20, 14, 10, 6, 22][n]!, len = [72, 74, 76, 80, 78, 78, 82, 86][n]!;
  return drawing(100, 100, 26, g => {
    const tip = -len - 6, notch = n === 4 || n === 7 ? `L${wide + curve * 0.45 - 6} ${-len * 0.74} ` : "";
    body(g, `M${-wide * 0.42} -4 Q${-wide * 0.6 - curve * 0.2} ${-len * 0.5} ${curve * 0.9} ${tip} Q${curve * 0.9 + wide * 0.5} ${-len * 0.82} ${wide * 0.62 + curve * 0.4} ${-len * 0.7} ${notch}Q${wide * 0.75} ${-len * 0.35} ${wide * 0.5} -4 Z`, q.m, () => { line(g, `M${wide * 0.6} 0 Q${wide * 0.9} ${-len * 0.4} ${curve * 0.9 + wide * 0.4} ${tip}`, q.md, wide * 0.75); line(g, `M${-wide * 0.2} -10 Q${-wide * 0.3 - curve * 0.1} ${-len * 0.45} ${curve * 0.5} ${-len * 0.86}`, q.ml, 2.8); if (n === 3 || n === 6) line(g, `M1 -8 L3 ${-len * 0.6}`, q.t, 2.6); });
    body(g, "M-3.500 0 L3.500 0 L4 17 L-4 17 Z", q.a, () => line(g, "M-6 6 L6 4 M-6 12 L6 10", q.cd, 2.300), 5);
    body(g, n % 3 === 0 ? "M-14 -5 Q0 1 14 -5 L15 2 Q0 7 -15 2 Z" : n % 3 === 1 ? "M-15 -7 L-9 -4 L9 -4 L15 1 L9 4 L-9 4 Z" : "M-12 -4 L12 -4 Q18 -4 16 3 L-12 4 Q-18 2 -12 -4 Z", q.t, () => flat(g, "M2 -10 L20 -10 L20 10 L2 10 Z", q.td), 5); dot(g, 0, 19, 4, q.t, 2.5); gem(g, q, 0, 0, 4);
  }, 2);
}
/** The bow bends to the right; drawn is how far the string is pulled to the left. */
export const BOW_PULL = 30;
function bow(p: Paint | null, n: number, drawn: boolean): Drawing {
  const q = p ?? { m: "#ffe226", md: "#c9a10e", ml: "#fffbd0", t: "#565162", td: "#3a3644", gem: null, a: "#403c4c", c: "#403c4c", cd: "#2b2836", s: STYLES[0]! }, r = [40, 42, 40, 44, 46, 46, 46, 50][n]!, e = drawn ? -10 : -6, y = drawn ? r - 4 : r;
  return drawing(110, 66, 66, g => {
    line(g, `M${e} ${-y} L${drawn ? -BOW_PULL : e} 0 L${e} ${y}`, INK, 4); line(g, `M${e} ${-y} L${drawn ? -BOW_PULL : e} 0 L${e} ${y}`, "#fff6dc", 1.800);
    const zig = !p || n === 5 || n === 6, d = zig ? `M${e} ${-y} L${e + 12} ${-y * 0.62} L${e + 4} ${-y * 0.5} L4 -10 L4 10 L${e + 4} ${y * 0.5} L${e + 12} ${y * 0.62} L${e} ${y}` : n % 2 ? `M${e - 5} ${-y - 3} Q${e + 4} ${-y} ${e + 8} ${-y * 0.66} Q12 ${-y * 0.42} 4 -9 L4 9 Q12 ${y * 0.42} ${e + 8} ${y * 0.66} Q${e + 4} ${y} ${e - 5} ${y + 3}` : `M${e} ${-y} Q14 ${-y * 0.55} 4 0 Q14 ${y * 0.55} ${e} ${y}`, th = n === 4 || n === 7 ? 9 : 7;
    line(g, d, INK, th + 6); line(g, d, q.m, th); g.save(); g.translate(1.6, 0); line(g, d, q.md, th * 0.35); g.restore(); g.save(); g.translate(-1.800, 0); line(g, d, q.ml, 1.800); g.restore();
    if (n === 4 || n === 7 || n === 3) for (const s of [-1, 1]) body(g, `M${e + 6} ${s * y * 0.74} L${e + 20} ${s * y * 0.66} L${e + 11} ${s * y * 0.46} Z`, q.t, undefined, 4);
    body(g, "M-1 -10 L8.500 -10 L8.500 10 L-1 10 Z", q.t, () => line(g, "M-4 -4 L12 -4 M-4 4 L12 4", q.td, 2.400), 4.500); gem(g, q, 4, -15, 3.600);
    if (drawn) { line(g, `M${-BOW_PULL} 0 L30 0`, INK, 7); line(g, `M${-BOW_PULL} 0 L30 0`, "#fff3b0", 3); body(g, "M26 -7 L42 0 L26 7 Z", "#ffffff", undefined, 4); }
  }, 2);
}
export const GRIP = 26;
function hammer(p: Paint | null, n: number): Drawing {
  const q = p ?? { m: "#6b6875", md: "#47434f", ml: "#a5a2b0", t: "#b98a55", td: "#7d5630", gem: null, a: "#8f5f3a", c: "#8a4a24", cd: "#5a3a22", s: STYLES[0]! }, w = [25, 26, 24, 28, 32, 25, 30, 33][n]!, k = [15, 16, 14, 17, 20, 15, 18, 21][n]!;
  return drawing(110, 104, 26, g => {
    body(g, "M-4 -62 L4 -62 L4.500 20 L-4.500 20 Z", q.a, () => { line(g, "M3 -70 L3 30", q.cd, 3); for (const y of [2, 8, 14, -22, -28]) line(g, `M-8 ${y} L8 ${y - 3}`, q.t, 2.600); }, 5.500); dot(g, 0, 20, 5, q.t, 2.600);
    const y = -66, d = n === 0 ? `M${-w} ${y - k * 0.7} Q0 ${y - k * 1.25} ${w} ${y - k * 0.7} L${w} ${y + k * 0.7} Q0 ${y + k * 1.2} ${-w} ${y + k * 0.7} Z` : n === 5 || n === 2 ? `M${-w} ${y - k} L${w * 0.5} ${y - k * 0.8} L${w * 1.15} ${y} L${w * 0.5} ${y + k * 0.8} L${-w} ${y + k} Z` : `M${-w} ${y - k} L${-w * 0.55} ${y - k} L${-w * 0.45} ${y - k * 0.72} L${w * 0.45} ${y - k * 0.72} L${w * 0.55} ${y - k} L${w} ${y - k} L${w} ${y + k} L${w * 0.55} ${y + k} L${w * 0.45} ${y + k * 0.72} L${-w * 0.45} ${y + k * 0.72} L${-w * 0.55} ${y + k} L${-w} ${y + k} Z`;
    body(g, d, q.m, () => { flat(g, `M-60 ${y + 3} L60 ${y + 1} L60 0 L-60 0 Z`, q.md); line(g, `M${-w + 6} ${y - k * 0.55} L${-w * 0.3} ${y - k * 0.6}`, q.ml, 4); if (!p) line(g, `M${-w * 0.8} ${y + 6} L${-w * 0.4} ${y - 2} L${-w * 0.2} ${y + 8} M${w * 0.3} ${y - 8} L${w * 0.55} ${y + 3} L${w * 0.9} ${y - 1}`, "#ff8a24", 3); });
    if (p) body(g, `M-9 ${y - k - 2} L9 ${y - k - 2} L9 ${y + k + 2} L-9 ${y + k + 2} Z`, q.t, () => flat(g, "M1 -120 L30 -120 L30 0 L1 0 Z", q.td), 4.500); if (n === 4 || n === 7) for (const s of [-1, 1]) body(g, `M${s * w} ${y - 7} L${s * (w + 11)} ${y} L${s * w} ${y + 7} Z`, q.t, undefined, 4); gem(g, q, 0, y, 6);
  }, 2);
}

/** Weapons are steel with a touch of the colour of their style, so they stand out against the armor. A dye colours them fully. */
const steel = (p: Paint | null, k: number): Paint | null => { if (!p || p.m !== p.s.metal) return p; const m = mix(p.m, "#e8f0f2", k); return { ...p, m, md: mix(m, "#2a2038", 0.34), ml: "#ffffff" }; };
export type PartId = "cloak" | "farUpper" | "farFore" | "farPad" | "farThigh" | "farShin" | "farFoot" | "nearThigh" | "nearShin" | "nearFoot" | "skirt" | "torso" | "belt" | "helmet" | "weapon" | "weaponDrawn" | "nearUpper" | "nearFore" | "nearPad";
const cache = new Map<string, Drawing | null>();
const key = (p?: Piece) => (p ? `${p.style}.${p.rarity}.${p.dye ?? ""}` : "-");
/** One layer of a hero in this look, or null when there is nothing to draw. Every layer is drawn once and kept. */
export function partOf(look: Look, id: PartId): Drawing | null {
  const s = look.pieces, h = look.hero, needs: Slot[] = { cloak: ["cloak"], torso: ["armor"], skirt: ["armor"], belt: ["belt"], helmet: ["helmet"], weapon: ["weapon"], weaponDrawn: ["weapon"], farUpper: ["armor"], nearUpper: ["armor"], farFore: ["gloves"], nearFore: ["gloves"], farPad: ["shoulders"], nearPad: ["shoulders"], farThigh: ["legs"], nearThigh: ["legs"], farShin: ["legs", "boots"], nearShin: ["legs", "boots"], farFoot: ["boots"], nearFoot: ["boots"] }[id] as Slot[];
  const k = `${h}/${id}/${needs.map(n => key(s[n])).join("/")}`;
  if (cache.has(k)) return cache.get(k)!;
  const P = (n: Slot) => (s[n] ? paintOf(s[n]!) : null), back = id.startsWith("far"), w = s.weapon?.style ?? 0;
  const make = (): Drawing | null => {
    switch (id) {
      case "cloak": return s.cloak ? cloak(h, P("cloak")!, !!s.cloak.dye) : null; case "torso": return torso(h, P("armor")); case "skirt": return skirt(h, P("armor")); case "belt": return belt(h, P("belt")); case "helmet": return s.helmet ? helmet(h, P("helmet")!) : null;
      case "farUpper": case "nearUpper": return upperArm(h, P("armor"), back); case "farFore": case "nearFore": return foreArm(h, P("gloves"), back); case "farPad": case "nearPad": return s.shoulders ? shoulder(h, P("shoulders")!, back) : null;
      case "farThigh": case "nearThigh": return thigh(h, P("legs"), back); case "farShin": case "nearShin": return shin(h, P("legs"), P("boots"), back); case "farFoot": case "nearFoot": return foot(h, P("boots"), back);
      case "weapon": return h === "wanderer" ? blade(steel(P("weapon"), 0.62), w) : h === "archer" ? bow(P("weapon"), w, false) : hammer(steel(P("weapon"), 0.3), w); case "weaponDrawn": return h === "archer" ? bow(P("weapon"), w, true) : null;
    }
  };
  const d = make(); cache.set(k, d); return d;
}

/** The picture of one item, made of the same layers that the hero wears. 100 by 100, the origin in the middle at the bottom. */
export function iconOf(base: number, p: Piece): Drawing {
  const b = BASES[base]!, a = paintOf(p), h: HeroId = b.hero ?? "wanderer", parts: [Drawing, number, number, number?][] = [], n = p.style;
  switch (b.slot) {
    case "weapon": parts.push(h === "wanderer" ? [blade(steel(a, 0.62), n), 0, 0, 0.7] : h === "archer" ? [bow(a, n, false), 0, 0, 0.35] : [hammer(steel(a, 0.3), n), 0, 0, 0.6]); break;
    case "helmet": parts.push([helmet(h, a), 0, 0]); break; case "armor": parts.push([skirt(h, a), 0, 0], [torso(h, a), 0, 0]); break; case "belt": parts.push([belt(h, a), 0, 0]); break; case "cloak": parts.push([cloak(h, a, !!p.dye), 0, 0]); break;
    case "shoulders": parts.push([shoulder(h, a, true), 30, -4], [shoulder(h, a, false), -8, 0]); break; case "gloves": parts.push([foreArm(h, a, true), 24, -3, -0.2], [foreArm(h, a, false), 0, 0, 0.12]); break;
    case "legs": for (const [back, x] of [[true, 13], [false, -9]] as const) parts.push([shin(h, a, null, back, "legs"), x, 25], [thigh(h, a, back), x, 0]); break;
    case "boots": for (const [back, x] of [[true, 20], [false, -9]] as const) parts.push([shin(h, null, a, back, "boots"), x, 0], [foot(h, a, back), x, 24]); break;
  }
  const big = document.createElement("canvas"); big.width = big.height = 480; const g = big.getContext("2d", { willReadFrequently: true })!; g.translate(240, 240);
  for (const [d, x, y, r] of parts) { g.save(); g.translate(x * d.scale, y * d.scale); g.rotate(r ?? 0); g.drawImage(d.canvas, -d.canvas.width * d.ax, -d.canvas.height * d.ay); g.restore(); }
  const px = g.getImageData(0, 0, 480, 480).data; let x0 = 480, y0 = 480, x1 = 0, y1 = 0;
  for (let y = 0; y < 480; y += 2) for (let x = 0; x < 480; x += 2) if (px[(y * 480 + x) * 4 + 3]! > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 4, t = y1 - y0 + 4, k = Math.min(94 / w, 94 / t, 1.15);
  return drawing(100, 100, 0, c => { c.imageSmoothingQuality = "high"; c.drawImage(big, x0 - 2, y0 - 2, w, t, (-w * k) / 2, -50 - (t * k) / 2, w * k, t * k); });
}
const icons = new Map<string, Drawing>(), urls = new Map<string, string>();
export function drawIcon(base: number, p: Piece): Drawing { const k = `${base}/${key(p)}`; if (!icons.has(k)) icons.set(k, iconOf(base, p)); return icons.get(k)!; }
export function iconUrl(base: number, p: Piece): string { const k = `${base}/${key(p)}`; if (!urls.has(k)) urls.set(k, drawIcon(base, p).canvas.toDataURL()); return urls.get(k)!; }
export const pieceOf = (i: Item): Piece => ({ style: styleOf(i), rarity: i.rarity, dye: null });
export const itemUrl = (i: Item) => iconUrl(i.base, pieceOf(i));
