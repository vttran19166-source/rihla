import type { GarbId } from "../content/classarmor";
import type { HeroId } from "../content/heroes";
import type { Piece } from "../core/look";
import { BUILD, dot, flat, INK, line, mix, SKIN, SKIN2, type PartId } from "./armor";
import { drawing, type Drawing } from "./shapes";

/** Bespoke 3/4 artwork for all 25 class-specific, map-themed armors.
 *  Designed directly around the 5 hero silhouettes and Rihla's warm storybook world:
 *  crisp #2a1a12 outlines, clean readable shapes, smooth cel-shaded volume, and snug 3/4 anatomical fit.
 *  Content rules: no eyes or eye-like pairs of dots, no horns, no crosses, no faces or letters. */
type G = CanvasRenderingContext2D;

interface Palette {
  /** Primary plate, leather or outer cloth. */ m: string; md: string; mdd: string; ml: string;
  /** Secondary cloth, lining or wrap. */ c: string; cd: string; cl: string;
  /** Regional accent & trim. */ a: string; ad: string; t: string; td: string; tl: string;
}

const BASE_PALETTE: Record<GarbId, [m: string, c: string, a: string]> = {
  // Swordsman — warm desert cloth, burnished bronze, storm-slate steel
  reedwind: ["#5c8244", "#d8c498", "#3e592c"],
  mirage: ["#e6cfa3", "#386b78", "#c99b52"],
  cliffdancer: ["#a85638", "#4a332a", "#d98c4e"],
  galescale: ["#536b7d", "#2c3d4f", "#8ccce0"],
  crescentcourt: ["#46425e", "#6b3346", "#e6b85c"],
  // Archer — agile ranger leathers, warm ochre, weathered bronze & dark slate
  palmdraw: ["#875e38", "#587a3d", "#c7ab76"],
  dunewind: ["#cf984c", "#593c2d", "#347d7d"],
  cliffsight: ["#944a35", "#3d363b", "#d4884e"],
  stormdraw: ["#3c4e66", "#273342", "#82c8eb"],
  watchwall: ["#484466", "#2d2a42", "#deb654"],
  // Heavy Swordsman — tough forged dark iron, weathered bronze, hardwood & quarry plate
  milltimber: ["#6e4c30", "#4b505c", "#8f98a3"],
  sandcrusher: ["#636875", "#4a3b2c", "#c99b56"],
  quarrybastion: ["#525763", "#8f4632", "#d4884a"],
  basaltwall: ["#464e5c", "#2d333d", "#7c90a6"],
  ironcrown: ["#434654", "#2a2c38", "#d6a84f"],
  // Support — approachable meadow green, warm linen, weathered brass & twilight navy
  healercoat: ["#39805b", "#ebe0c5", "#b0763a"],
  signalsash: ["#cf933c", "#2d706e", "#ebdbb7"],
  gorgemender: ["#9e5538", "#e3d4b4", "#458777"],
  beaconhelm: ["#52687a", "#335466", "#e0b354"],
  sovereigncloak: ["#38345e", "#266358", "#e6bc5c"],
  // Assassin — sleek stealth olive, charcoal leather, slate iron & deep twilight crimson
  orchardcowl: ["#3c5237", "#282b36", "#7a944e"],
  dunestalker: ["#4a413b", "#b88a52", "#8f3830"],
  echoridge: ["#453b40", "#8f4130", "#cc7748"],
  rainneedle: ["#384557", "#242c38", "#80c2e0"],
  nightveil: ["#2c2840", "#5e253a", "#a695c9"],
};

const TRIM = ["#967d5e", "#c79a4e", "#e3b552", "#ecc25e", "#f2cb68"];

function paletteOf(id: GarbId, p: Piece): Palette {
  const [m0, c, a] = BASE_PALETTE[id], m = p.dye ?? m0, t = TRIM[p.rarity] ?? TRIM[1]!;
  return {
    m,
    md: mix(m, "#18101e", 0.3),
    mdd: mix(m, "#120b18", 0.5),
    ml: mix(m, "#fff8eb", 0.36),
    c,
    cd: mix(c, "#18101e", 0.3),
    cl: mix(c, "#fff8eb", 0.28),
    a,
    ad: mix(a, "#18101e", 0.3),
    t,
    td: mix(t, "#2a160d", 0.34),
    tl: mix(t, "#ffffff", 0.42),
  };
}

/** Smooth 3-stop top-left to bottom-right cel-shaded gradient matching Rihla's character and raider sprites. */
function grad(g: G, x0: number, y0: number, x1: number, y1: number, hi: string, mid: string, lo: string): CanvasGradient {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, hi);
  gr.addColorStop(0.52, mid);
  gr.addColorStop(1, lo);
  return gr;
}

/** Closed shape with crisp #2a1a12 ink outline and gradient fill. */
function painted(g: G, d: string, fill: string | CanvasGradient, inside?: () => void, lw = 5.6) {
  const p = new Path2D(d);
  g.lineJoin = "round";
  g.lineCap = "round";
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.stroke(p);
  g.fillStyle = fill;
  g.fill(p);
  if (inside) {
    g.save();
    g.clip(p);
    inside();
    g.restore();
  }
}

/** Overlapping scale rows clipped inside a shape. */
function scales(g: G, y0: number, y1: number, step: number, w: number, stroke: string, scallop: number, lw = 2.2) {
  for (let y = y0, n = 0; y < y1; y += step, n++) {
    let d = "";
    for (let x = -w - (n % 2 ? scallop / 2 : 0); x < w; x += scallop) {
      d += `M${x} ${y} Q${x + scallop / 2} ${y + step * 0.88} ${x + scallop} ${y}`;
    }
    line(g, d, stroke, lw);
  }
}

/** Calibrated per-hero helmet scale so every open/closed helm wraps the actual head sprite cleanly. */
function helmScale(h: HeroId): number {
  switch (h) {
    case "wanderer": return 0.63;
    case "archer": return 0.61;
    case "breaker": return 0.68;
    case "guide": return 0.66;
    case "assassin": return 0.65;
  }
}

/* ---------- HELMETS (5: mirage, cliffsight, ironcrown, beaconhelm, orchardcowl) ---------- */
function classHelmet(h: HeroId, id: GarbId, q: Palette): Drawing | null {
  const z = helmScale(h), lw = 5.6 / z;
  const ink = (g: G, d: string, f: string | CanvasGradient, fn?: () => void, w = lw) => painted(g, d, f, fn, w);

  switch (id) {
    case "mirage":
      // Swordsman (Dunes): Modeled directly on Swordsman's natural headwrap silhouette — tapered organic turban folds
      // with an asymmetric crossover wrap at the brow, desert-teal inner band, and flowing wind-scarf behind the neck.
      return drawing(240 * z + 14, 134 * z + 14, 92 * z + 14, g => {
        g.scale(z, z);
        // Flowing wind-scarf tail behind the left shoulder
        ink(g, "M-42 6 Q-74 20 -86 50 Q-68 46 -60 56 Q-43 40 -28 28 Z", grad(g, -84, 10, -32, 54, q.cl, q.c, q.cd), () => {
          line(g, "M-44 15 Q-64 28 -74 46", q.cd, 3.5);
          line(g, "M-80 46 Q-66 43 -60 51", q.t, 2.8);
        });
        // Nape cloth tuck behind the ear & grey hair
        ink(g, "M-51 3 Q-55 22 -43 35 Q-32 35 -27 20 L-27 2 Z", q.md);
        //Snug desert-teal brow liner gripping the forehead
        ink(g, "M-49 3 Q10 14 50 1 L48 11 Q10 21 -48 13 Z", grad(g, -42, 2, 46, 16, q.cl, q.c, q.cd), () => {
          line(g, "M-46 10 Q10 19 47 8", q.t, 2.6);
        }, lw * 0.9);
        // Organic tapered turban wrap (narrower temples -51..+50, gently domed asymmetrical crown -52, crossover diagonal folds)
        ink(g, "M-51 7 Q-53 -24 -34 -42 Q-6 -55 24 -45 Q51 -32 50 4 Q24 10 4 11 Q-26 12 -51 7 Z", grad(g, -42, -50, 44, 14, q.ml, q.m, q.md), () => {
          flat(g, "M18 -54 Q34 -18 24 20 L68 20 L68 -54 Z", q.md);
          // Asymmetric crossover turban folds like Base Swordsman's iconic turban
          line(g, "M-48 -14 Q-8 -2 44 -24", q.md, 3.8);
          line(g, "M-42 5 Q10 -6 48 -8", q.md, 4);
          line(g, "M-12 10 Q20 2 48 -16", q.md, 3.4);
          line(g, "M-34 -31 Q-10 -44 16 -38", q.ml, 5.5);
          line(g, "M-38 -7 Q-8 1 20 -9", q.ml, 3.6);
        });
      }, 2, true);

    case "cliffsight":
      // Archer (Canyon): Sleek, agile falcon-ridge ranger helm — compact skull width (-50..+49), contoured leather-and-bronze
      // cheek guard framing Archer's grin, angled 3/4 brow-visor, and swept hawk feather behind.
      return drawing(240 * z + 14, 136 * z + 14, 92 * z + 14, g => {
        g.scale(z, z);
        // Dynamic swept canyon-hawk feather tucked smoothly along the back crown
        ink(g, "M-18 -28 Q-54 -44 -82 -26 Q-66 -15 -74 -4 Q-49 -10 -26 -2 Z", grad(g, -80, -36, -24, -4, q.tl, q.a, q.md), () => {
          line(g, "M-24 -20 Q-52 -31 -74 -22", q.tl, 3);
        }, lw * 0.88);
        // Contoured dark-leather & bronze cheek/ear guard hugging the left side of Archer's head
        ink(g, "M-50 2 L-52 29 Q-40 39 -26 31 L-23 5 Z", grad(g, -50, 4, -25, 36, q.cl, q.c, q.cd), () => {
          line(g, "M-49 23 Q-39 31 -25 25", q.t, 3);
        });
        // Far-side temple guard wrapping the right cheek edge
        ink(g, "M37 0 L48 3 L45 19 L35 15 Z", q.cd, undefined, lw * 0.85);
        // Compact, slightly peaked falcon-ridge bronze bowl (-50..+49, crown peak at -51)
        ink(g, "M-50 5 Q-52 -26 -26 -42 Q2 -53 26 -41 Q50 -26 49 2 Q8 13 -50 5 Z", grad(g, -40, -48, 44, 12, q.ml, q.m, q.md), () => {
          flat(g, "M16 -52 Q32 -16 22 20 L65 20 L65 -52 Z", q.md);
          line(g, "M-34 -26 Q-16 -41 2 -42", q.ml, 5.8);
          // Raised forged bronze falcon ridge curving down to the brow point
          line(g, "M3 -49 Q14 -24 14 9", q.t, 4.4);
        });
        // Sharp 3/4 falcon-beak sun visor dipping slightly at the center-right brow
        ink(g, "M-48 3 Q4 11 16 14 Q38 10 56 0 L51 10 Q34 19 16 21 Q2 17 -46 11 Z", grad(g, -38, 2, 50, 18, q.tl, q.t, q.td), () => {
          line(g, "M-36 6 Q14 15 50 4", "#fff5d6", 2.4);
        }, lw * 0.9);
      }, 2, true);

    case "ironcrown":
      // Heavy Swordsman (Citadel): Tough, menacing dark-forged-iron siege knight helm (matching Rihla's heavy armored warriors) —
      // solid gunmetal dome, subtle low 3-point gold-edged crown crest, recessed wide dark visor box, and faceted cheek-guards.
      return drawing(244 * z + 14, 144 * z + 14, 96 * z + 14, g => {
        g.scale(z, z);
        // Subtle, tough 3-point forged crown crest seated cleanly at the very top of the iron dome
        ink(g, "M-28 -39 L-22 -52 L-9 -44 L4 -55 L16 -44 L28 -51 L31 -38 Z", grad(g, -24, -54, 28, -38, q.tl, q.t, q.td), undefined, lw * 0.85);
        // Compact, heavy forged dark-iron dome & jaw shell (-51..+51)
        ink(g, "M-51 10 Q-53 -27 -29 -42 Q0 -50 29 -42 Q53 -27 51 8 L46 49 Q15 64 -43 50 Z", grad(g, -44, -46, 46, 54, q.ml, q.m, q.mdd), () => {
          flat(g, "M16 -50 Q30 -10 20 66 L70 66 L70 -50 Z", q.md);
          line(g, "M-38 -23 Q-27 -38 -6 -42", q.ml, 6);
          line(g, "M4 -47 Q13 -24 13 4", mix(q.md, INK, 0.35), 3);
        });
        // Heavy riveted lower cheek-plates & chin guard
        ink(g, "M-45 17 L-10 21 L15 25 L49 16 L45 49 Q15 63 -42 50 Z", grad(g, -40, 17, 45, 54, q.m, q.md, q.mdd), () => {
          flat(g, "M15 15 L60 15 L60 66 L14 66 Z", q.mdd);
          line(g, "M15 25 L14 57", INK, 3.2);
          line(g, "M-35 23 L-8 26", q.ml, 2.8);
          for (const x of [24, 33, 41]) line(g, `M${x} 31 L${x - 1.5} 43`, INK, 3.5);
          line(g, "M-42 47 Q15 60 45 46", q.t, 4.4);
        }, lw * 0.92);
        // Menacing recessed dark iron visor window framed by a beveled steel rim (just like the tough armored raiders!)
        ink(g, "M-16 3 Q16 10 49 2 L48 19 Q16 27 -14 19 Z", "#161320", () => {
          line(g, "M-10 9 Q16 15 43 8", "#3a384d", 3);
        }, lw * 0.88);
        // Forged brow reinforcement ridge above the visor
        line(g, "M-48 0 Q14 10 50 -1", q.t, 3.6);
      }, 2, true);

    case "beaconhelm":
      // Support (Storm Plains): Compact, well-fitted storm-steel watchman kettle-cap with angled 3/4 rain-brim,
      // warm leather-and-brass hatband, and quilted ear-liner framing Support's brown hair and beard naturally.
      return drawing(240 * z + 14, 136 * z + 14, 92 * z + 14, g => {
        g.scale(z, z);
        // Warm storm-cloth ear/nape liner tucking Support's left hair cleanly
        ink(g, "M-50 4 Q-55 24 -44 37 Q-32 39 -24 29 L-22 4 Z", grad(g, -52, 6, -24, 37, q.cl, q.c, q.cd), () => {
          line(g, "M-42 12 Q-43 24 -38 33", q.cd, 3.2);
        });
        // Far-side temple strap
        ink(g, "M36 2 L46 4 L43 18 L34 15 Z", q.cd, undefined, lw * 0.82);
        // Subtle low brass rib crest along the top seam
        ink(g, "M-20 -38 Q2 -51 22 -37 L18 -29 Q2 -40 -16 -30 Z", grad(g, -18, -49, 20, -30, q.tl, q.t, q.td), undefined, lw * 0.82);
        // Compact rounded kettle crown (-49..+48) tailored to Support's head width
        ink(g, "M-49 5 Q-51 -24 -26 -38 Q0 -46 26 -38 Q50 -24 48 3 Q8 13 -49 5 Z", grad(g, -40, -42, 42, 12, q.ml, q.m, q.md), () => {
          flat(g, "M16 -45 Q30 -14 22 20 L65 20 L65 -45 Z", q.md);
          line(g, "M-34 -22 Q-18 -36 2 -36", q.ml, 5.6);
          // Warm brass hatband right above the brim
          line(g, "M-49 2 Q8 11 48 0", q.t, 4.4);
        });
        // Clean, sleek 3/4 angled kettle brim (-57..+57)
        ink(g, "M-57 6 Q8 17 57 2 Q40 14 6 16 Q-36 16 -57 6 Z", grad(g, -48, 2, 50, 16, q.ml, q.m, q.md), () => {
          line(g, "M-52 7 Q8 16 52 3", q.t, 2.8);
        }, lw * 0.9);
      }, 2, true);

    case "orchardcowl":
      // Assassin (Oasis): Sleek, sharp peaked ranger/assassin hood (modeled on Base Archer's awesome hood geometry!) —
      // narrow athletic width (-47..+49), crisp backward-swept peak, and deep V-arch face cutout hiding the flat hair bar!
      return drawing(240 * z + 14, 138 * z + 14, 94 * z + 14, g => {
        g.scale(z, z);
        // Deep dark hood interior behind the right brow/temple so zero gaps ever appear
        ink(g, "M12 -4 L49 8 L42 36 L14 28 Z", "#1b1d26", undefined, lw * 0.85);
        // Sleek tapered hood silhouette rising from the shoulders into a sharp swept-back peak (-16, -53)
        ink(g, "M-48 36 Q-62 28 -68 16 Q-56 8 -50 -6 Q-47 -32 -18 -52 Q12 -46 32 -30 Q47 -16 51 11 Q26 2 4 8 Q-15 15 -22 44 Q-37 44 -48 36 Z", grad(g, -42, -50, 44, 42, q.ml, q.m, q.mdd), () => {
          // Hood fold & back shadow plane
          flat(g, "M-20 -54 Q-42 -12 -36 52 L-80 52 L-80 -54 Z", q.md);
          line(g, "M-32 -22 Q-10 -28 20 -14", q.md, 3.8);
          line(g, "M-16 -46 Q8 -40 30 -24", q.ml, 5.2);
          // Fine olive seam trim tracing the V-arch hood opening
          line(g, "M48 9 Q25 0 3 6 Q-18 14 -25 42", q.a, 3);
        });
        // Crisp ink outline framing the shadowed V-arch brow opening
        line(g, "M50 11 Q26 2 4 8 Q-15 15 -22 43", INK, lw * 1.05);
      }, 2, true);

    default:
      return null;
  }
}

/* ---------- CHESTS, SKIRTS & SLEEVES (5: galescale, stormdraw, quarrybastion, healercoat, dunestalker) ---------- */
function classTorso(h: HeroId, id: GarbId, q: Palette): Drawing | null {
  const b = BUILD[h], w = 30 * b.wide, v = 23 * b.wide;
  const d = `M${-w} -50 Q${-w * 0.55} -59 0 -58 Q${w * 0.55} -59 ${w} -50 Q${w + 1} -24 ${v} 0 Q0 7 ${-v} 0 Q${-w - 1} -24 ${-w} -50 Z`;
  const side = `M${w * 0.34} -62 Q${w * 0.68} -25 ${v * 0.3} 12 L64 12 L64 -62 Z`;

  switch (id) {
    case "galescale":
      // Swordsman (Storm Plains): Clean heroic storm-steel scale vest over a deep navy tunic with a crisp leather baldric
      return drawing(124, 76, 16, g => {
        painted(g, d, grad(g, -w, -56, w, 4, q.ml, q.m, q.md), () => {
          flat(g, side, q.md);
          scales(g, -47, 3, 9, 40, INK, 11.5, 2.2);
          scales(g, -49, 1, 9, 2, q.ml, 11.5, 1.8);
          // Tailored dark storm-cloth collar & side gussets
          flat(g, `M${-w - 4} -60 L${w + 4} -60 L${w + 4} -47 Q4 -38 ${-w - 4} -47 Z`, q.c);
          line(g, `M${-w - 2} -47 Q4 -38 ${w + 2} -47`, INK, 3.2);
          line(g, `M${-w * 0.6} -53 Q4 -45 ${w * 0.6} -53`, q.t, 4.2);
          // Clean single diagonal sword-baldric (no neon gem!)
          flat(g, `M${-w} -51 L${-w + 10} -56 L${v + 3} -8 L${v + 3} 3 Z`, q.c);
          line(g, `M${-w} -50 L${v + 3} 3 M${-w + 10} -56 L${v + 3} -8`, INK, 2.5);
          line(g, `M${-w + 5} -53 L${v + 2} -3`, q.t, 2.2);
        });
      }, 2, true);

    case "stormdraw":
      // Archer (Storm Plains): Agile tailored slate-navy archer jerkin with a smooth leather-and-steel bowstring chest guard
      return drawing(124, 76, 16, g => {
        painted(g, d, grad(g, -w, -56, w, 4, q.cl, q.c, q.cd), () => {
          flat(g, side, q.cd);
          // Subtle fitted brigandine ribs on the left flank
          for (const y of [-38, -26, -14]) {
            line(g, `M${-w - 2} ${y} Q-6 ${y + 4} 4 ${y}`, INK, 2.6);
            line(g, `M${-w + 4} ${y - 2} L-4 ${y}`, q.ml, 1.8);
          }
          // Smooth archer's chest-guard on the 3/4 front-right so the bowstring clears cleanly
          painted(g, `M3 -55 Q${w * 0.6} -57 ${w + 2} -48 Q${w + 2} -22 ${v} -1 L3 -5 Q-1 -28 3 -55 Z`, grad(g, 0, -54, w, 0, q.ml, q.m, q.md), () => {
            flat(g, side, q.md);
            line(g, "M8 -47 Q7 -27 8 -11", q.ml, 2.8);
          }, 4.2);
          // Single diagonal quiver strap with warm brass buckle
          line(g, `M${-w + 4} -52 L${v - 2} -3`, INK, 6.8);
          line(g, `M${-w + 4} -52 L${v - 2} -3`, q.t, 3.4);
          line(g, `M${-w * 0.54} -53 Q4 -46 ${w * 0.54} -53`, q.t, 3.6);
        });
      }, 2, true);

    case "quarrybastion":
      // Heavy Swordsman (Canyon): Tough forged dark-iron & canyon-bronze breastplate with bold warrior bevels
      return drawing(128, 78, 16, g => {
        painted(g, d, grad(g, -w, -56, w, 6, q.ml, q.m, q.md), () => {
          flat(g, side, q.md);
          // Bright upper-left chest plate highlight
          flat(g, `M${-w + 5} -49 Q-5 -51 -3 -35 Q-16 -32 ${-w + 6} -36 Z`, q.ml);
          // Heavy riveted dark-iron abdominal plackart overlapping the bronze chest
          painted(g, `M${-w * 0.78} -31 L4 -39 L${w * 0.82} -31 L${v * 0.92} 4 L${-v * 0.88} 4 Z`, grad(g, -w * 0.7, -38, w * 0.8, 6, q.cl, q.c, q.cd), () => {
            flat(g, side, q.cd);
            line(g, "M4 -37 L5 4", INK, 3);
            line(g, `M${-w * 0.54} -28 L0 -34`, q.cl, 2.8);
          }, 4.6);
          line(g, `M${-v} -11 Q4 -4 ${v} -11`, q.t, 3.8);
        });
        // Solid forged collar rim sitting cleanly below the chin
        painted(g, `M${-w * 0.64} -52 Q4 -43 ${w * 0.64} -52 L${w * 0.54} -58 Q4 -50 ${-w * 0.54} -58 Z`, grad(g, -18, -58, 22, -44, q.tl, q.t, q.td), undefined, 4.2);
      }, 2, true);

    case "healercoat":
      // Support (Oasis): Clean, handsome oasis-green & cream linen traveler's coat — a natural upgrade of Support's base outfit
      return drawing(124, 76, 16, g => {
        painted(g, d, grad(g, -w, -56, w, 4, q.ml, q.m, q.md), () => {
          flat(g, side, q.md);
          // Warm cream linen inner front overlap panel
          flat(g, "M-5 -60 Q-10 -28 -8 10 L17 10 Q14 -28 19 -60 Z", q.c);
          flat(g, "M9 -60 L9 10 L17 10 Q14 -28 19 -60 Z", q.cd);
          line(g, "M-5 -60 Q-10 -28 -8 10 M19 -60 Q14 -28 17 10", INK, 2.8);
          // Clean warm leather satchel strap across the chest
          line(g, `M${-w + 3} -49 L${v - 2} -5`, INK, 7.2);
          line(g, `M${-w + 3} -49 L${v - 2} -5`, q.a, 3.8);
          // Soft cream shawl collar
          line(g, `M${-w * 0.55} -53 Q4 -45 ${w * 0.55} -53`, q.c, 4.6);
        });
      }, 2, true);

    case "dunestalker":
      // Assassin (Dunes): Sleek dark charcoal-leather stealth vest with a desert-tan neck-wrap & neat throwing knives
      return drawing(124, 76, 16, g => {
        painted(g, d, grad(g, -w, -56, w, 4, q.ml, q.m, q.mdd), () => {
          flat(g, side, q.md);
          // Fitted stealth leather ribs along the lower torso
          for (const y of [-26, -15]) line(g, `M${-w - 2} ${y} Q4 ${y + 5} ${w + 2} ${y}`, INK, 2.6);
          // Warm desert-tan scarf yoke tucked neatly around the shoulders
          flat(g, `M${-w - 4} -60 L${w + 4} -60 L${w + 4} -44 Q4 -32 ${-w - 4} -44 Z`, q.c);
          flat(g, side, "rgba(20,12,24,0.22)");
          line(g, `M${-w - 4} -44 Q4 -32 ${w + 4} -44`, INK, 3.4);
          line(g, `M${-w - 2} -46 Q4 -34 ${w + 2} -46`, q.a, 2.4);
          // Diagonal leather bandolier with 2 sleek parallel throwing-knife hilts (clean, uncluttered, no crosses)
          line(g, `M${-w + 3} -46 L${v} -3`, INK, 7.2);
          line(g, `M${-w + 3} -46 L${v} -3`, q.cd, 3.6);
          for (const [kx, ky] of [[-10, -30], [2, -19]] as const) {
            line(g, `M${kx - 2} ${ky + 4} L${kx + 5} ${ky - 8}`, INK, 5.6);
            line(g, `M${kx - 2} ${ky + 4} L${kx + 1.5} ${ky - 2}`, q.c, 2.8);
            line(g, `M${kx + 1.5} ${ky - 2} L${kx + 5} ${ky - 8}`, "#dfe6ed", 2.6);
          }
        });
      }, 2, true);

    default:
      return null;
  }
}

function classSkirt(h: HeroId, id: GarbId, q: Palette): Drawing | null {
  const b = BUILD[h], v = 23 * b.wide, w = 28.5 * b.wide;
  switch (id) {
    case "galescale":
      return drawing(114, 14, 44, g => {
        painted(g, `M${-v} -4 L${v} -4 L${w + 2} 22 L5 15 L-4 22 L${-w - 2} 21 Z`, q.c, () => {
          flat(g, "M10 -10 L60 -10 L60 40 L10 40 Z", q.cd);
          line(g, `M${-w} 18 L-4 19 L5 12 L${w} 19`, q.t, 3);
        }, 4.8);
        for (const [x0, x1, dark] of [[-w - 1, -6, false], [7, w + 1, true]] as const) {
          painted(g, `M${x0 * 0.84} -4 L${x1 * 0.86} -4 L${x1} 16 Q${(x0 + x1) / 2} 21 ${x0} 16 Z`, dark ? q.md : grad(g, x0, -4, x1, 18, q.ml, q.m, q.md), () => {
            scales(g, 0, 16, 7, 34, INK, 9, 1.9);
            line(g, `M${x0} 14 Q${(x0 + x1) / 2} 19 ${x1} 14`, q.t, 2.8);
          }, 4.6);
        }
      }, 2, true);

    case "stormdraw":
      return drawing(114, 14, 44, g => {
        painted(g, `M${-v} -4 L${v} -4 L${w + 3} 22 L9 12 L1 12 L${-w - 3} 22 Z`, grad(g, -w, -4, w, 24, q.cl, q.c, q.cd), () => {
          flat(g, "M10 -10 L60 -10 L60 40 L10 40 Z", q.cd);
          line(g, `M${-w - 1} 19 L0 10 M10 10 L${w + 1} 19`, q.t, 3.4);
        }, 4.8);
      }, 2, true);

    case "quarrybastion":
      return drawing(118, 14, 46, g => {
        for (const [x0, x1, mid] of [[-w - 3, -8, 0], [9, w + 3, 1], [-9, 11, 2]] as const) {
          const fill = mid === 2 ? grad(g, x0, -4, x1, 26, q.cl, q.c, q.cd) : mid === 1 ? q.md : grad(g, x0, -4, x1, 24, q.ml, q.m, q.md);
          painted(g, `M${x0 * 0.84} -4 L${x1 * 0.86} -4 L${x1} 20 L${(x0 + x1) / 2} 26 L${x0} 20 Z`, fill, () => {
            line(g, `M${x0} 8 L${x1} 8`, INK, 2.6);
            line(g, `M${x0} 17 L${(x0 + x1) / 2} 22 L${x1} 17`, q.t, 3.2);
          }, 4.8);
        }
      }, 2, true);

    case "healercoat":
      return drawing(114, 14, 46, g => {
        painted(g, `M${-v} -4 L${v} -4 L${w + 4} 25 Q0 33 ${-w - 4} 25 Z`, grad(g, -w, -4, w, 30, q.ml, q.m, q.md), () => {
          flat(g, "M12 -10 L18 44 L60 44 L60 -10 Z", q.md);
          flat(g, "M-7 -6 L15 -6 L17 34 L-10 34 Z", q.c);
          flat(g, "M8 -6 L15 -6 L17 34 L9 34 Z", q.cd);
          line(g, "M-7 -6 L-10 34 M15 -6 L17 34", INK, 2.6);
          line(g, "M-58 23 Q0 31 58 23", q.a, 3.8);
        }, 4.8);
      }, 2, true);

    case "dunestalker":
      return drawing(114, 14, 44, g => {
        painted(g, `M${-v} -4 L${v} -4 L${w + 2} 22 L${w - 10} 14 L4 23 L-5 13 L${-w + 8} 23 L${-w - 2} 17 Z`, grad(g, -w, -4, w, 24, q.ml, q.m, q.mdd), () => {
          flat(g, "M10 -10 L60 -10 L60 40 L10 40 Z", q.md);
          line(g, `M${-w} 14 L-5 10 L4 19 L${w - 9} 11 L${w} 18`, q.c, 3.2);
        }, 4.8);
      }, 2, true);

    default:
      return null;
  }
}

function classUpperArm(h: HeroId, id: GarbId, q: Palette, back: boolean): Drawing | null {
  if (!["galescale", "stormdraw", "quarrybastion", "healercoat", "dunestalker"].includes(id)) return null;
  const t = 8.5 * BUILD[h].thick;
  const base = id === "healercoat" || id === "quarrybastion" ? q.m : q.c;
  const hi = mix(base, "#fff8eb", 0.24), dark = mix(base, "#160d1c", 0.32);
  return drawing(50, 14, 40, g => {
    painted(g, `M${-t} -4 Q0 ${-t - 3} ${t} -4 L${t * 0.92} 25 Q0 ${25 + t} ${-t * 0.92} 25 Z`, back ? dark : grad(g, -t, -6, t, 26, hi, base, dark), () => {
      if (!back) flat(g, `M${t * 0.28} -20 L30 -20 L30 44 L${t * 0.12} 44 Z`, dark);
      if (id === "galescale") scales(g, -2, 24, 7.5, 16, INK, 8, 1.7);
      else if (id === "quarrybastion") line(g, "M-18 9 L18 9 M-18 17 L18 17", q.t, 2.8);
      else if (id === "healercoat") line(g, "M-18 18 L18 18", q.c, 3.8);
      else line(g, "M-18 15 L18 17", q.t, 2.6);
    });
  }, 2, true);
}

/* ---------- SHOULDERS (5: crescentcourt, watchwall, milltimber, signalsash, echoridge) ----------
 * Angled outward along the 3/4 deltoid-to-arm slope (collarbone at (+13, -10) sloping down-outward to (-19, +16))
 * so pauldrons wrap the shoulder joint like real fitted armor, clear the chin/beard, and have zero eye-like dots! */
function classShoulder(h: HeroId, id: GarbId, q: Palette, back: boolean): Drawing | null {
  const z = 0.74 + 0.26 * BUILD[h].thick;
  const fill = (g: G, y0 = -12, y1 = 22) => (back ? q.md : grad(g, -18, y0, 16, y1, q.ml, q.m, q.md));
  const shade = (g: G) => { if (!back) flat(g, "M5 -30 Q12 4 4 34 L44 34 L44 -30 Z", q.md); };

  switch (id) {
    case "crescentcourt":
      // Swordsman (Citadel): Articulated 2-lame dark-steel pauldron tilted cleanly down-outward along the upper arm
      return drawing(78, 26, 46, g => {
        g.scale(z, z);
        if (back) g.scale(-0.92, 0.94);
        // Lower outer arm lame
        painted(g, "M-17 11 Q-3 2 11 7 L10 19 Q-4 24 -16 19 Z", fill(g, 3, 23), () => {
          shade(g);
          line(g, "M-18 17 Q-4 22 12 17", q.t, 2.6);
        }, 4.5);
        // Upper deltoid plate angled from inner collarbone (+13, -10) down-outward to (-19, +10)
        painted(g, "M-19 7 Q-19 -9 -2 -13 Q13 -14 14 -3 L13 7 Q-3 14 -19 7 Z", fill(g, -13, 13), () => {
          shade(g);
          line(g, "M-13 -3 Q-4 -9 5 -9", back ? q.m : q.ml, 2.8);
          line(g, "M-20 5 Q-3 12 15 5", q.t, 3);
        }, 4.6);
      }, 2, true);

    case "watchwall":
      // Archer (Citadel): Angled asymmetric bowyer guard — high outer guard on bow arm, low streamlined cap on draw arm
      return drawing(78, 26, 46, g => {
        g.scale(z, z);
        if (back) {
          g.scale(-0.95, 0.95);
          painted(g, "M-18 14 Q-20 -11 0 -15 Q16 -13 14 10 Q-2 19 -18 14 Z", q.md, () => {
            line(g, "M-19 2 L0 -5 L16 0", q.t, 3.2);
            line(g, "M-19 11 Q-2 17 16 8", q.t, 3.6);
          }, 4.6);
        } else {
          painted(g, "M-16 10 Q-17 -8 -1 -11 Q13 -11 13 6 Q-2 14 -16 10 Z", fill(g, -11, 14), () => {
            shade(g);
            line(g, "M-11 -2 Q-4 -7 4 -7", q.ml, 2.8);
            line(g, "M-17 7 L-1 11 L15 4", q.t, 3.2);
          }, 4.5);
        }
      }, 2, true);

    case "milltimber":
      // Heavy Swordsman (Oasis): Chunky sloped hardwood & forged-iron warrior pauldrons hugging his broad deltoids
      return drawing(80, 26, 46, g => {
        g.scale(z, z);
        if (back) g.scale(-0.92, 0.94);
        // Lower iron cuff lame
        painted(g, "M-16 12 L12 9 L11 20 Q-3 25 -15 20 Z", back ? q.cd : q.c, undefined, 4.5);
        // Main sloped timber-and-iron pauldron
        painted(g, "M-20 12 Q-21 -10 -2 -14 Q16 -14 16 8 Q-2 18 -20 12 Z", fill(g, -14, 18), () => {
          shade(g);
          line(g, "M-7 -10 L-8 14 M5 -11 L6 13", mix(q.md, INK, 0.32), 2.2);
          line(g, "M-21 -2 Q-2 -9 18 -4 M-21 9 Q-2 16 18 6", q.a, 4.4);
          line(g, "M-14 -5 Q-4 -10 6 -9", back ? q.m : q.ml, 2.5);
        }, 4.8);
      }, 2, true);

    case "signalsash":
      // Support (Dunes): Sloped saffron-and-teal layered traveler shoulder mantle draping naturally down the upper arm
      return drawing(78, 26, 46, g => {
        g.scale(z, z);
        if (back) g.scale(-0.92, 0.94);
        painted(g, "M-18 1 Q-2 -12 14 -4 L16 15 Q7 13 2 19 Q-5 14 -11 20 L-19 16 Z", back ? q.cd : grad(g, -18, -6, 16, 19, q.cl, q.c, q.cd), () => {
          if (!back) flat(g, "M5 -24 L4 28 L40 28 L40 -24 Z", q.cd);
          line(g, "M-20 13 Q-2 18 18 12", q.t, 2.8);
        }, 4.5);
        painted(g, "M-17 5 Q-17 -10 -1 -12 Q14 -12 14 2 Q-2 10 -17 5 Z", fill(g, -12, 10), () => {
          shade(g);
          line(g, "M-18 3 Q-2 8 15 0", q.t, 3);
        }, 4.5);
      }, 2, true);

    case "echoridge":
      // Assassin (Canyon): Sharp swept dark-iron & russet-leather stealth shoulder blades angled along the deltoid
      return drawing(78, 26, 46, g => {
        g.scale(z, z);
        if (back) g.scale(-0.92, 0.94);
        painted(g, "M-19 11 L-21 -3 L-3 -13 L14 -8 L14 8 Q-2 16 -19 11 Z", fill(g, -13, 15), () => {
          shade(g);
          if (!back) flat(g, "M-19 -2 L-3 -11 L5 -8 L-11 4 Z", q.ml);
          line(g, "M-20 8 Q-2 14 16 6", q.c, 3.6);
        }, 4.6);
      }, 2, true);

    default:
      return null;
  }
}

/* ---------- GLOVES / VAMBRACES (5: cliffdancer, palmdraw, sandcrusher, gorgemender, rainneedle) ---------- */
function classForeArm(h: HeroId, id: GarbId, q: Palette, back: boolean): Drawing | null {
  if (!["cliffdancer", "palmdraw", "sandcrusher", "gorgemender", "rainneedle"].includes(id)) return null;
  const b = BUILD[h], t = 7.6 * b.thick, hand = 8 * Math.max(0.95, b.thick);
  const mFill = (g: G) => (back ? q.md : grad(g, -t - 4, 0, t + 4, 20, q.ml, q.m, q.md));
  const cFill = (g: G) => (back ? q.cd : grad(g, -t - 2, -2, t + 2, 20, q.cl, q.c, q.cd));

  return drawing(58, 16, 46, g => {
    // Upper sleeve cuff near elbow
    painted(g, `M${-t * 0.88} -3 Q0 ${-t - 1} ${t * 0.88} -3 L${t * 0.82} 11 L${-t * 0.82} 11 Z`, cFill(g), undefined, 4.6);

    // Hand at (0, 25): Archer & Support keep nimble fingerless grip; melee classes wear fitted gauntlets
    const bareFingers = id === "palmdraw" || id === "gorgemender";
    dot(g, 0, 25, hand + (id === "sandcrusher" ? 1.2 : 0.4), bareFingers ? (back ? SKIN2 : SKIN) : back ? q.md : q.m, 2.8);
    if (bareFingers) {
      line(g, `M${-hand} 22 Q0 26 ${hand} 22`, back ? q.md : q.m, 4.2);
      if (!back) line(g, "M-4 27 L-3 32 M1.5 28 L2 32.5", SKIN2, 2.2);
    } else if (!back) {
      line(g, "M-4.5 26 L-3.8 32 M0 27 L0 33 M4.5 26 L4 31.5", INK, 2.2);
    }

    if (id === "cliffdancer") {
      // Swordsman (Canyon): Sculpted canyon-bronze duelist vambrace with a clean outer parrying ridge (no center dot!)
      painted(g, `M${-t - 4.5} 1 L${t + 2.5} 2 L${t + 1} 20 Q0 23.5 ${-t - 1} 20 L${-t - 5} 9 Z`, mFill(g), () => {
        if (!back) flat(g, "M2 -10 L28 -10 L28 38 L1 38 Z", q.md);
        line(g, `M${-t - 1.5} 4 L${-t - 0.5} 16`, back ? q.m : q.ml, 2.8);
        line(g, "M-18 3.5 L18 4.5 M-18 18 L18 18", q.t, 3);
      }, 4.6);
    } else if (id === "palmdraw") {
      // Archer (Oasis): Fitted date-leather archer bracer with crisp green lacing
      painted(g, `M${-t - 1.5} 3 L${t + 1.5} 3 L${t + 0.5} 20 L${-t - 0.5} 20 Z`, mFill(g), () => {
        if (!back) flat(g, "M2 -10 L28 -10 L28 38 L1 38 Z", q.md);
        line(g, "M-15 8 L15 10.5 M-15 14 L15 16.5", q.c, 2.6);
        line(g, `M${-t + 1.5} 5 L${-t + 1.5} 18`, back ? q.m : q.ml, 2.2);
      }, 4.6);
    } else if (id === "sandcrusher") {
      // Heavy Swordsman (Dunes): Heavy faceted bronze-and-iron gauntlets
      painted(g, `M${-t - 4.5} 0 L${t + 4.5} 0 L${t + 2.5} 21 Q0 25.5 ${-t - 2.5} 21 Z`, mFill(g), () => {
        if (!back) flat(g, "M2 -10 L30 -10 L30 38 L1 38 Z", q.md);
        line(g, "M-20 11 L20 11", INK, 2.8);
        line(g, "M-20 3.5 L20 3.5", q.t, 3.4);
        line(g, `M${-t - 1} 6 L${-t} 18`, back ? q.m : q.ml, 3.2);
      }, 5);
    } else if (id === "gorgemender") {
      // Support (Canyon): Clean leather-and-linen bracers bound with teal cord
      painted(g, `M${-t - 2} 2 L${t + 2} 2 L${t + 0.5} 20 L${-t - 0.5} 20 Z`, cFill(g), () => {
        if (!back) flat(g, "M2 -10 L28 -10 L28 38 L1 38 Z", q.cd);
        line(g, "M-18 5 L18 5 M-18 17.5 L18 17.5", q.m, 3.2);
        line(g, "M-18 11 L18 11", q.a, 3);
      }, 4.6);
    } else if (id === "rainneedle") {
      // Assassin (Storm Plains): Sleek dark storm-steel stealth vambraces with silver wrist-darts
      painted(g, `M${-t - 2.5} 1 L${t + 2.5} 1 L${t + 0.5} 20 Q0 23 ${-t - 0.5} 20 Z`, mFill(g), () => {
        if (!back) flat(g, "M2 -10 L28 -10 L28 38 L1 38 Z", q.md);
        line(g, "M-18 11 L18 11", q.cd, 3.2);
        for (const x of [-3.5, 0, 3.5]) line(g, `M${x} 5 L${x} 17`, back ? mix(q.a, q.md, 0.45) : q.a, 2);
      }, 4.6);
    }
  }, 2, true);
}

/* ---------- CLOAKS (5: reedwind, dunewind, basaltwall, sovereigncloak, nightveil) ---------- */
function classCloak(h: HeroId, id: GarbId, q: Palette): Drawing | null {
  const w = 24 * BUILD[h].wide;

  switch (id) {
    case "reedwind":
      // Swordsman (Oasis): Flowing meadow-green traveler's cloak with a warm woven-tan shoulder wrap
      return drawing(136, 20, 102, g => {
        painted(g, `M${-w * 0.8} -4 Q0 -10 ${w * 0.8} -4 L${w * 0.88} 68 L${w * 0.3} 62 L${-w * 0.1} 76 L${-w * 0.55} 65 L${-w * 1.02} 79 L${-w * 1.44} 67 Q${-w * 1.46} 34 ${-w * 0.8} -4 Z`, grad(g, -w * 1.2, -6, w * 0.8, 78, q.ml, q.m, q.md), () => {
          flat(g, `M${w * 0.1} -10 Q${w * 0.38} 40 ${w * 0.1} 100 L80 100 L80 -10 Z`, q.md);
          line(g, `M${-w * 0.45} 6 Q${-w * 0.76} 42 ${-w * 0.82} 76 M${-w * 0.06} 8 Q${-w * 0.16} 44 ${-w * 0.1} 74`, q.md, 3.4);
          line(g, `M${-w * 0.28} 18 Q${-w * 0.48} 46 ${-w * 0.52} 66`, q.ml, 2.6);
        });
        painted(g, `M${-w * 0.84} -6 Q0 -13 ${w * 0.82} -6 L${w * 0.76} 10 Q-4 18 ${-w * 0.92} 9 Z`, grad(g, -w, -10, w, 14, q.cl, q.c, q.cd), () => {
          line(g, `M${-w * 0.88} 5 Q-4 13 ${w * 0.72} 6`, q.a, 2.8);
        }, 4.5);
      }, 2, true);

    case "dunewind":
      // Archer (Dunes): Warm desert-sand ranger cloak with teal border & crisp leather arrow quiver peeking behind the back shoulder
      return drawing(156, 38, 104, g => {
        g.save();
        g.translate(-w * 0.94, 6);
        g.rotate(-0.34);
        for (const [ax, ay] of [[-6.5, -29], [0, -32], [6.5, -28]] as const) {
          line(g, `M${ax} ${ay + 18} L${ax} ${ay}`, INK, 5.2);
          line(g, `M${ax} ${ay + 18} L${ax} ${ay}`, "#d8b377", 2.3);
          painted(g, `M${ax} ${ay} L${ax - 4.5} ${ay - 8.5} L${ax} ${ay - 5.5} L${ax + 4.5} ${ay - 8.5} Z`, "#fff7de", undefined, 3);
        }
        painted(g, "M-10.5 -13 L10.5 -13 L8.5 23 L-8.5 23 Z", grad(g, -10, -13, 10, 23, q.cl, q.c, q.cd), () => {
          line(g, "M-11 -8 L11 -8 M-11 8 L11 8", q.t, 3.2);
        }, 4.4);
        g.restore();

        painted(g, `M${-w * 0.82} -4 Q0 -10 ${w * 0.82} -4 L${w * 0.92} 70 L${w * 0.25} 77 L${-w * 0.55} 70 L${-w * 1.44} 82 Q${-w * 1.48} 40 ${-w * 0.82} -4 Z`, grad(g, -w * 1.2, -6, w * 0.8, 80, q.ml, q.m, q.md), () => {
          flat(g, `M${w * 0.12} -10 Q${w * 0.4} 40 ${w * 0.12} 100 L80 100 L80 -10 Z`, q.md);
          line(g, `M${-w * 0.48} 12 Q${-w * 0.82} 48 ${-w * 0.92} 82`, q.md, 3.8);
          line(g, "M-70 64 Q-10 75 55 64", q.a, 5);
          line(g, "M-70 60 Q-10 71 55 60", q.t, 2.4);
        });
        painted(g, `M${-w * 0.82} -6 Q0 -13 ${w * 0.82} -6 L${w * 0.72} 8 Q-2 15 ${-w * 0.88} 7 Z`, grad(g, -w, -10, w, 12, q.a, q.a, q.ad), undefined, 4.4);
      }, 2, true);

    case "basaltwall":
      // Heavy Swordsman (Storm Plains): Broad, rugged dark storm-slate warrior cape with iron-bound collar & notched battle hem
      return drawing(140, 20, 104, g => {
        painted(g, `M${-w * 0.86} -4 Q0 -11 ${w * 0.86} -4 L${w * 1.02} 75 L${w * 0.36} 79 L${w * 0.24} 72 L${-w * 0.34} 81 L${-w * 0.48} 73 L${-w * 1.46} 77 Q${-w * 1.48} 38 ${-w * 0.86} -4 Z`, grad(g, -w * 1.2, -6, w * 0.9, 80, q.ml, q.m, q.md), () => {
          flat(g, `M${w * 0.08} -10 Q${w * 0.36} 40 ${w * 0.08} 100 L80 100 L80 -10 Z`, q.md);
          line(g, `M${-w * 0.58} 10 L${-w * 0.92} 80 M${-w * 0.14} 12 L${-w * 0.24} 84`, q.cd, 4);
          line(g, `M${-w * 0.76} 14 L${-w * 1.14} 70`, q.ml, 2.8);
          line(g, `M${w * 1.1} 65 Q${-w * 0.2} 78 ${-w * 1.6} 67`, INK, 10);
          line(g, `M${w * 1.1} 66 Q${-w * 0.2} 79 ${-w * 1.6} 68`, q.a, 5.5);
        });
        painted(g, `M${-w * 0.86} -6 Q0 -14 ${w * 0.86} -6 L${w * 0.8} 7 Q0 14 ${-w * 0.9} 6 Z`, grad(g, -w, -12, w, 10, q.cl, q.c, q.cd), () => {
          line(g, "M-28 3 Q0 9 28 3", q.a, 2.8);
        }, 4.6);
      }, 2, true);

    case "sovereigncloak":
      // Support (Citadel): Clean, noble twilight-indigo & forest-emerald travel cloak with warm gold hem border (no loud diamond stickers!)
      return drawing(140, 20, 106, g => {
        painted(g, `M${-w * 0.85} -4 Q0 -11 ${w * 0.85} -4 L${w * 0.98} 75 Q${-w * 0.22} 90 ${-w * 1.48} 79 Q${-w * 1.48} 40 ${-w * 0.85} -4 Z`, grad(g, -w * 1.2, -6, w * 0.9, 84, q.ml, q.m, q.md), () => {
          // Forest-emerald inner lining glimpsed on the far side
          flat(g, `M${w * 0.34} -10 L80 -10 L80 100 L${w * 0.22} 100 Z`, q.c);
          flat(g, `M${w * 0.06} -10 Q${w * 0.34} 40 ${w * 0.06} 100 L${w * 0.34} 100 L${w * 0.44} -10 Z`, q.md);
          line(g, `M${-w * 0.54} 12 Q${-w * 0.8} 48 ${-w * 0.78} 86`, q.md, 3.8);
          line(g, `M${-w * 0.32} 16 Q${-w * 0.5} 48 ${-w * 0.52} 72`, q.ml, 2.6);
          // Clean warm gold hem trim
          line(g, `M${w * 1.15} 69 Q${-w * 0.22} 84 ${-w * 1.6} 73`, INK, 9.5);
          line(g, `M${w * 1.15} 70 Q${-w * 0.22} 85 ${-w * 1.6} 74`, q.t, 5);
        });
        painted(g, `M${-w * 0.86} -6 Q0 -13 ${w * 0.86} -6 L${w * 0.76} 10 Q-4 17 ${-w * 0.92} 9 Z`, grad(g, -w, -10, w, 14, q.cl, q.c, q.cd), () => {
          line(g, `M${-w * 0.88} 6 Q-4 13 ${w * 0.72} 7`, q.t, 3.2);
        }, 4.5);
      }, 2, true);

    case "nightveil":
      // Assassin (Citadel): Sleek split swallowtail stealth cloak in dark midnight-slate with deep crimson inner edge
      return drawing(140, 20, 108, g => {
        painted(g, `M${-w * 0.82} -4 Q0 -10 ${w * 0.82} -4 L${w * 0.86} 76 L${w * 0.2} 47 L${-w * 0.2} 45 L${-w * 0.88} 86 L${-w * 1.5} 69 Q${-w * 1.44} 34 ${-w * 0.82} -4 Z`, grad(g, -w * 1.2, -6, w * 0.8, 84, q.ml, q.m, q.mdd), () => {
          flat(g, `M${w * 0.08} -10 Q${w * 0.35} 38 ${w * 0.08} 96 L80 96 L80 -10 Z`, q.md);
          line(g, `M${w * 0.84} 74 L${w * 0.2} 45 L${-w * 0.2} 43 L${-w * 0.88} 84`, q.c, 5.8);
          line(g, `M${-w * 0.56} 12 Q${-w * 0.9} 44 ${-w * 0.98} 80`, q.ml, 2.6);
        });
        painted(g, `M${-w * 0.84} -6 Q0 -13 ${w * 0.84} -6 L${w * 0.68} 9 L-4 15 L${-w * 0.9} 7 Z`, grad(g, -w, -10, w, 14, q.cl, q.c, q.cd), undefined, 4.5);
      }, 2, true);

    default:
      return null;
  }
}

/** Draws a class-armor layer if the worn piece in that slot has `garb`, else null so standard rendering takes over. */
export function classPartOf(h: HeroId, pieces: Partial<Record<string, Piece>>, id: PartId): Drawing | null {
  const back = id.startsWith("far");
  switch (id) {
    case "helmet": { const p = pieces.helmet; return p?.garb ? classHelmet(h, p.garb, paletteOf(p.garb, p)) : null; }
    case "torso": { const p = pieces.armor; return p?.garb ? classTorso(h, p.garb, paletteOf(p.garb, p)) : null; }
    case "skirt": { const p = pieces.armor; return p?.garb ? classSkirt(h, p.garb, paletteOf(p.garb, p)) : null; }
    case "farUpper": case "nearUpper": { const p = pieces.armor; return p?.garb ? classUpperArm(h, p.garb, paletteOf(p.garb, p), back) : null; }
    case "farPad": case "nearPad": { const p = pieces.shoulders; return p?.garb ? classShoulder(h, p.garb, paletteOf(p.garb, p), back) : null; }
    case "farFore": case "nearFore": { const p = pieces.gloves; return p?.garb ? classForeArm(h, p.garb, paletteOf(p.garb, p), back) : null; }
    case "cloak": { const p = pieces.cloak; return p?.garb ? classCloak(h, p.garb, paletteOf(p.garb, p)) : null; }
    default: return null;
  }
}
