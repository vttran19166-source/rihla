import type { HeroId } from "../content/heroes";
import { STYLES } from "../content/styles";
import { weaponById, type WeaponId } from "../content/weapons";
import ART from "../content/art.json";
import { artUrl } from "./art";
import { BOW_PULL, BUILD, GRIP, partOf, type PartId } from "./armor";
import type { Look, Piece } from "../core/look";

/** The body of a hero: joints, and how they move. A figure is about 190 units tall, stands on 0,0 and looks to the right. */
export interface Move { moving: boolean; phase: number; /** 0 to 1 before the hit, 0 to 1 after it. */ wind: number; strike: number; /** Every second swing comes from below. */ up: boolean; spin: boolean; /** For those with bow and daggers: the bow is in the hands. */ bow: boolean }
export const still = (phase = 0): Move => ({ moving: false, phase, wind: 0, strike: 0, up: false, spin: false, bow: false });
export interface Placed { id: PartId | "head"; x: number; y: number; r: number }
export const HEIGHT = 185;
const HEAD = 0.72, UPPER = 25, FORE = 25, THIGH = 27, SHIN = 24, HIP = 56;
type P = { x: number; y: number };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k, ease = (k: number) => 1 - (1 - k) ** 3, soft = (k: number) => k * k * (3 - 2 * k);
/** How far a part that hangs down is turned to point from a to b. */
const hang = (a: P, b: P) => Math.atan2(-(b.x - a.x), b.y - a.y);
/** The place of the elbow or knee between two ends. */
function joint(a: P, b: P, l1: number, l2: number, way: number): { mid: P; end: P } {
  const dx = b.x - a.x, dy = b.y - a.y, d0 = Math.hypot(dx, dy) || 0.01, d = Math.min(d0, l1 + l2 - 0.5), ux = dx / d0, uy = dy / d0, along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), out = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * way;
  return { mid: { x: a.x + ux * along - uy * out, y: a.y + uy * along + ux * out }, end: { x: a.x + ux * d, y: a.y + uy * d } };
}
/** All layers from back to front, with place and turn. */
export function placeParts(hero: HeroId, m: Move, arm0: WeaponId): Placed[] {
  const hold0 = weaponById(arm0).pose, b = BUILD[hero], out: Placed[] = [], put = (id: Placed["id"], p: P, r = 0) => out.push({ id, x: p.x, y: p.y, r }), walk = m.moving, s = Math.sin(m.phase), c = Math.cos(m.phase), acting = m.wind > 0 || m.strike > 0 || m.spin;
  const w = soft(m.wind), k = ease(m.strike), breath = walk ? 0 : Math.sin(m.phase * 0.9) * 1.1, bob = walk ? Math.abs(c) * 4 : breath * 0.5;
  const lean = (walk ? 0.1 : 0) + (m.strike > 0 ? lerp(-0.14, 0.2, k) : -0.14 * w) + (m.spin ? 0.08 : 0), hip: P = { x: (m.strike > 0 ? 7 * k : -5 * w), y: -HIP - bob + (acting ? 4 : 0) };
  const on = (x: number, y: number): P => ({ x: hip.x + x * Math.cos(lean) - y * Math.sin(lean), y: hip.y + x * Math.sin(lean) + y * Math.cos(lean) });
  const stride = (p: number, x: number): { p: P; r: number } => walk ? { p: { x: x * 0.3 + Math.cos(p) * 19, y: -9 - Math.max(0, Math.sin(p)) * 13 }, r: Math.sin(p) > 0 ? 0.35 * Math.cos(p + 2.4) : -0.12 * Math.cos(p) } : { p: { x: acting ? x * (1.55 + 0.35 * k) + (x > 0 ? 6 * k : 0) : x, y: -9 }, r: 0 };
  const nearShoulder = on(-29 * b.wide, -45 - breath), farShoulder = on(24 * b.wide, -46 - breath);

  // where the hands and the weapon are
  let near: P, far: P, turn: number, drawn = false;
  let second: Placed | null = null; const shooting = hold0 === "bow" || (arm0 === "daggers" && m.bow);
  if (shooting) {
    const aim = Math.max(w, m.strike > 0 ? 1 - Math.max(0, m.strike - 0.5) * 2 : 0); drawn = m.wind > 0.25 && m.strike === 0; turn = lerp(0.42, 0, aim) + (walk ? s * 0.05 : 0);
    const f = joint(farShoulder, { x: lerp(farShoulder.x + 26, farShoulder.x + 50, aim), y: lerp(farShoulder.y + 38, farShoulder.y + 4, aim) + (walk ? s * 2 : breath) }, UPPER, FORE, -1).end; far = f;
    near = drawn ? { x: f.x - 2 - BOW_PULL * lerp(0.4, 1, w), y: f.y } : m.strike > 0 ? { x: nearShoulder.x - 14 * (1 - m.strike), y: lerp(nearShoulder.y - 2, nearShoulder.y + 42, soft(m.strike)) } : { x: nearShoulder.x + (walk ? -c * 15 : -5), y: nearShoulder.y + 43 };
  } else if (hold0 === "heavy") {
    const rest = { x: -30, y: -66 + breath, a: -0.5 + (walk ? s * 0.06 : 0) }, back = m.up ? { x: -14, y: -58, a: -2.5 } : { x: -6, y: -112, a: -1.25 }, hit = m.up ? { x: 24, y: -92, a: 0.75 } : { x: 26, y: -62, a: 2.05 };
    const at = m.spin ? { x: 26, y: -74, a: 1.5 } : m.strike > 0 ? { x: lerp(back.x, hit.x, k), y: lerp(back.y, hit.y, k) - Math.sin(k * Math.PI) * 14, a: lerp(back.a, hit.a, k) } : { x: lerp(rest.x, back.x, w), y: lerp(rest.y, back.y, w), a: lerp(rest.a, back.a, w) };
    near = joint(nearShoulder, { x: at.x + hip.x, y: at.y }, UPPER, FORE, 1).end; turn = at.a; const hold = m.spin || m.strike > 0 ? 1 : w; far = { x: lerp(farShoulder.x + 5 + (walk ? c * 15 : 0), near.x + Math.sin(turn) * GRIP, hold), y: lerp(farShoulder.y + 42, near.y - Math.cos(turn) * GRIP, hold) };
  } else if (hold0 === "spear") {
    const rest = { x: -27 + (walk ? -c * 7 : 0) - (arm0 === "crook" ? 9 : 0), y: -66 + breath, a: (arm0 === "crook" ? -0.32 : 0.1) + (walk ? c * 0.1 : 0) }, back = m.up ? { x: -24, y: -96, a: 1.75 } : { x: -36, y: -76, a: 1.5 }, hit = m.up ? { x: 24, y: -80, a: 1.8 } : { x: 28, y: -72, a: 1.56 };
    // the crook goes out and hooks back in
    const k = arm0 === "crook" ? Math.sin(Math.min(1, m.strike * 1.25) * Math.PI * 0.8) : ease(m.strike), at = m.strike > 0 ? { x: lerp(back.x, hit.x, k), y: lerp(back.y, hit.y, k), a: lerp(back.a, hit.a, k) } : { x: lerp(rest.x, back.x, w), y: lerp(rest.y, back.y, w), a: lerp(rest.a, back.a, w) };
    near = joint(nearShoulder, { x: at.x + hip.x, y: at.y }, UPPER, FORE, 1).end; turn = at.a; const hold = m.strike > 0 ? 1 : w; far = { x: lerp(farShoulder.x + 6 + (walk ? c * 15 : 0), near.x + Math.sin(turn) * 24, hold), y: lerp(farShoulder.y + 41, near.y - Math.cos(turn) * 24, hold) };
  } else if (hold0 === "double") {
    // half a turn looks the same again, so every attack is half a turn
    const rest = { x: 4 + (walk ? -c * 5 : 0), y: -64 + breath, a: 0.95 + (walk ? c * 0.1 : 0) }, back = { x: -8, y: -76, a: 0.35 }, hit = { x: 16, y: -72, a: 0.95 + Math.PI };
    const at = m.spin ? { x: 14, y: -74, a: 1.5 } : m.strike > 0 ? { x: lerp(back.x, hit.x, k), y: lerp(back.y, hit.y, k), a: lerp(back.a, hit.a, k) } : { x: lerp(rest.x, back.x, w), y: lerp(rest.y, back.y, w), a: lerp(rest.a, back.a, w) };
    near = joint(nearShoulder, { x: at.x + hip.x - 6, y: at.y }, UPPER, FORE, 1).end; turn = at.a; far = { x: near.x + 13, y: near.y - 4 };
  } else if (hold0 === "throw") {
    const rest = { x: -25 + (walk ? -c * 9 : 0), y: -60 + breath, a: 0.75 + (walk ? c * 0.1 : 0) }, back = { x: -40, y: -118, a: 1.35 }, hit = { x: 34, y: -92, a: 1.9 };
    const at = m.strike > 0 ? { x: lerp(back.x, hit.x, k), y: lerp(back.y, hit.y, k), a: lerp(back.a, hit.a, k) } : { x: lerp(rest.x, back.x, w), y: lerp(rest.y, back.y, w), a: lerp(rest.a, back.a, w) };
    near = joint(nearShoulder, { x: at.x + hip.x, y: at.y }, UPPER, FORE, 1).end; turn = at.a; far = acting ? { x: farShoulder.x + lerp(38, 8, m.strike > 0 ? k : 1 - w), y: farShoulder.y + lerp(6, 30, m.strike > 0 ? k : 1 - w) } : { x: farShoulder.x + 6 + (walk ? c * 16 : 0), y: farShoulder.y + 41 };
  } else if (hold0 === "pipe") {
    // both hands hold the pipe at the mouth; a puff throws the head of it up a little
    const rest = { x: 2 + (walk ? -c * 4 : 0), y: -62 + breath, a: 0.75 + (walk ? c * 0.06 : 0) }, back = { x: 14, y: -104, a: Math.PI / 2 }, hit = { x: 10, y: -106, a: Math.PI / 2 - 0.1 };
    const at = m.strike > 0 ? { x: lerp(hit.x, back.x, k), y: lerp(hit.y, back.y, k), a: lerp(hit.a, back.a, k) } : { x: lerp(rest.x, back.x, w), y: lerp(rest.y, back.y, w), a: lerp(rest.a, back.a, w) };
    near = joint(nearShoulder, { x: at.x + hip.x, y: at.y }, UPPER, FORE, 1).end; turn = at.a; far = { x: near.x + Math.sin(turn) * 24, y: near.y - Math.cos(turn) * 24 };
  } else if (hold0 === "chain") {
    const rest = { x: -26 + (walk ? -c * 8 : 0), y: -62 + breath, a: 0.55 }, back = { x: -18, y: -118, a: -0.7 }, hit = { x: 28, y: -72, a: 1.75 };
    const at = m.spin ? { x: 24, y: -84, a: 1.4 } : m.strike > 0 ? { x: lerp(back.x, hit.x, k), y: lerp(back.y, hit.y, k), a: lerp(back.a, hit.a, k) } : { x: lerp(rest.x, back.x, w), y: lerp(rest.y, back.y, w), a: lerp(rest.a, back.a, w) };
    near = joint(nearShoulder, { x: at.x + hip.x, y: at.y }, UPPER, FORE, 1).end; turn = at.a; far = acting ? { x: farShoulder.x + lerp(26, 6, k), y: farShoulder.y + 18 } : { x: farShoulder.x + 6 + (walk ? c * 16 : 0), y: farShoulder.y + 41 };
  } else if (hold0 === "dual") {
    const low = { x: -26 + (walk ? -c * 11 : 0), y: -58 + breath, a: 2.3 + (walk ? c * 0.2 : 0) }, back = { x: -34, y: -92, a: 0.4 }, hit = { x: 30, y: -70, a: 1.75 }, go = m.up ? 0 : 1;
    const nearAt = m.strike > 0 ? (go ? { x: lerp(back.x, hit.x, k), y: lerp(back.y, hit.y, k), a: lerp(back.a, hit.a, k) } : { x: lerp(low.x, -34, k), y: -66, a: 2.1 }) : { x: lerp(low.x, go ? back.x : -34, w), y: lerp(low.y, go ? back.y : -66, w), a: lerp(low.a, go ? back.a : 2.1, w) };
    near = joint(nearShoulder, { x: nearAt.x + hip.x, y: nearAt.y }, UPPER, FORE, 1).end; turn = nearAt.a;
    const fx = go ? lerp(14, 6, k) : m.strike > 0 ? lerp(4, 44, k) : 14 - 10 * w, fy = go || !(m.strike > 0) ? 18 : lerp(8, 10, k); far = acting ? { x: farShoulder.x + fx, y: farShoulder.y + fy } : { x: farShoulder.x + 9 + (walk ? c * 15 : 0), y: farShoulder.y + 39 };
    second = { id: "dagger2", x: far.x, y: far.y, r: acting ? 1.6 : 2.2 };
  } else {
    const rest = { x: -25 + (walk ? -c * 9 : 0), y: -57 + breath + (walk ? Math.abs(s) * -2 : 0), a: 2.15 + (walk ? c * 0.16 : breath * 0.02) }, back = m.up ? { x: -36, y: -56, a: 3.5 } : { x: -34, y: -122, a: -1 }, hit = m.up ? { x: 22, y: -116, a: 0.55 } : { x: 26, y: -68, a: 2.2 }, from = m.up ? rest.a : rest.a - Math.PI * 2;
    const at = m.spin ? { x: 26, y: -78, a: 1.55 } : m.strike > 0 ? { x: lerp(back.x, hit.x, k), y: lerp(back.y, hit.y, k), a: lerp(back.a, hit.a, k) } : m.wind > 0 ? { x: lerp(rest.x, back.x, w), y: lerp(rest.y, back.y, w), a: lerp(from, back.a, w) } : rest;
    near = joint(nearShoulder, { x: at.x + hip.x, y: at.y }, UPPER, FORE, 1).end; turn = at.a; far = acting ? { x: farShoulder.x + lerp(20, 4, k), y: farShoulder.y + 20 } : { x: farShoulder.x + 6 + (walk ? c * 16 : 0), y: farShoulder.y + 41 };
  }
  const arm = (side: "far" | "near", from: P, to: P, way: number) => { const j = joint(from, to, UPPER, FORE, way); put(`${side}Upper`, from, hang(from, j.mid)); put(`${side}Fore`, j.mid, hang(j.mid, j.end)); };
  const leg = (side: "far" | "near", x: number, p: number) => { const h = on(x, -1), f = stride(p, x), j = joint(h, f.p, THIGH, SHIN, -1); put(`${side}Thigh`, h, hang(h, j.mid)); put(`${side}Shin`, j.mid, hang(j.mid, j.end)); put(`${side}Foot`, j.end, f.r); };
  put("cloak", on(-5, -47), 0.13 + (walk ? 0.34 + s * 0.07 : breath * 0.02) + 0.22 * w - (m.strike > 0 ? 0.1 * (1 - k) - 0.3 * k : 0));
  const farInFront = hold0 !== "sword" && hold0 !== "chain" && acting, nearPadAt = { x: nearShoulder.x + 3 * b.wide, y: nearShoulder.y + 1 }, farPadAt = { x: farShoulder.x - 2 * b.wide, y: farShoulder.y + 1 };
  if (hold0 === "throw" && arm0 !== "disc") put("spare", on(-8, -34), -0.45 + lean); if (arm0 === "sheath") put("spare", on(-6, -8), 1 + lean); if (arm0 === "daggers" && !shooting) put("weapon", on(-10, -34), -0.6 + lean); if (!farInFront) { arm("far", farShoulder, far, -1); if (arm0 === "mace" || arm0 === "buckler" || arm0 === "tower" || arm0 === "cape") put("shield", { x: far.x, y: far.y + 2 }, 0); if (second) out.push(second); put("farPad", farPadAt, hang(farShoulder, far) * 0.35); }
  const bowId = drawn ? "weaponDrawn" : "weapon"; if (shooting && !farInFront) put(bowId, far, turn);
  leg("far", 10 * b.wide, m.phase + Math.PI); leg("near", -9 * b.wide, m.phase); put("skirt", on(0, 0), lean * 0.3 + (walk ? c * 0.05 : 0)); put("torso", on(0, 0), lean); put("belt", on(0, -1), lean);
  const neck = on(5, -52 - breath), tilt = lean * 0.35 + (walk ? s * 0.03 : 0); if ((hold0 === "heavy" || hold0 === "spear") && !acting) put("weapon", near, turn); put("head", neck, tilt); put("helmet", neck, tilt); if ((hold0 === "heavy" || hold0 === "spear") && acting) put("weapon", near, turn);
  if (farInFront) { if (shooting) put(bowId, far, turn); if (second) out.push(second); arm("far", farShoulder, far, -1); put("farPad", farPadAt, hang(farShoulder, far) * 0.35); } arm("near", nearShoulder, near, 1); put("nearPad", nearPadAt, hang(nearShoulder, near) * 0.3);
  // a raised weapon passes in front of the head, a resting one behind it
  const front = (id: PartId, x: number, y: number, r: number) => out.splice(out.findIndex(p => p.id === "nearUpper"), 0, { id, x, y, r });
  if (hold0 === "pipe") front("weapon", near.x, near.y, turn);
  if (hold0 === "double") front("weapon", near.x + 6, near.y - 2, turn);
  // the javelin has left the hand for the rest of the throw
  if (hold0 === "throw" && !(m.strike > 0.12 && m.strike < 0.95)) front("weapon", near.x, near.y, turn);
  if (hold0 === "chain") {
    // the ball hangs from the handle, circles overhead before the throw, and is away while the throw lasts
    const tip = { x: near.x + Math.sin(turn) * 34, y: near.y - Math.cos(turn) * 34 };
    if (m.spin || !(m.strike > 0 && m.strike < 0.95)) front("ball", tip.x, tip.y, m.spin ? -1.6 : m.wind > 0 && m.strike === 0 ? w * Math.PI * 2.5 : walk ? c * 0.3 : Math.sin(m.phase * 0.9) * 0.06);
    front("weapon", near.x, near.y, turn);
  }
  if (hold0 === "sword") out.splice(out.findIndex(p => p.id === "nearUpper"), 0, { id: "weapon", x: near.x, y: near.y, r: turn });
  if (second) out.splice(out.findIndex(p => p.id === "nearUpper"), 0, { id: "dagger", x: near.x, y: near.y, r: turn });
  return out;
}
/** Where the chin of each head sits in its original picture. */
const CHIN: Record<HeroId, P> = { wanderer: { x: 254, y: 108 }, archer: { x: 268, y: 122 }, breaker: { x: 337, y: 122 }, guide: { x: 258, y: 131 }, assassin: { x: 271, y: 116 } };
/** Some heads were drawn smaller than the others. */
const SIZE: Partial<Record<HeroId, number>> = { guide: 1.3, assassin: 0.95 };
const headScale = (h: HeroId) => HEAD * (SIZE[h] ?? 1);
const art = ART as Record<string, { w: number; h: number; ax: number; ay: number }>;
/** Whether a helmet closes the whole face, so hair and beard stay tucked inside it. */
export const closedHelm = (p?: Piece) => !!p && (p.garb === "ironcrown" || (!p.garb && p.named !== "u-watch" && (STYLES[p.style]?.helm === "great" || STYLES[p.style]?.helm === "visor")));
export const hoodHelm = (p?: Piece) => !!p && (p.garb === "orchardcowl" || (!p.garb && STYLES[p.style]?.helm === "hood"));
/** The head picture, relative to the neck. Under a helmet the part above the brow is left out; cut is that part, in pixels of the picture. */
export const headBox = (h: HeroId, helmet: boolean) => { const z = headScale(h), a = art[`head-${h}`]!, cut = helmet ? Math.max(0, BUILD[h].brow.y - 4 - a.ay) : 0; return { x: (a.ax - CHIN[h].x) * z, y: (a.ay + cut - CHIN[h].y) * z, w: a.w * z, h: (a.h - cut) * z, cut, pw: a.w, ph: Math.max(1, a.h - cut) }; };
/** Draws the visible part of a head, trimming wide upper hair/hood corners right around the brow so they never poke outside an open helmet dome. */
export function drawHeadCanvas(h: HeroId, helmet?: Piece): HTMLCanvasElement | null {
  if (closedHelm(helmet)) return null;
  const b = headBox(h, !!helmet), c = document.createElement("canvas"); c.width = b.pw; c.height = b.ph;
  const g = c.getContext("2d")!;
  if (helmet) {
    const a = art[`head-${h}`]!, brow = BUILD[h].brow, cx = brow.x - a.ax;
    g.save(); g.beginPath();
    if (h === "assassin") { const top = hoodHelm(helmet) ? 9 : 0; g.moveTo(cx - 38, top); g.lineTo(cx + 25, top + 3); g.lineTo(cx + 28, b.ph); g.lineTo(cx - 42, b.ph); g.closePath(); }
    else if (h === "archer") { const bot = Math.min(b.ph, 46); g.moveTo(cx - 36, 0); g.lineTo(cx + 35, 0); g.lineTo(cx + 37, bot); g.lineTo(cx - 39, bot); g.closePath(); }
    else if (h === "guide") { g.moveTo(cx - 34, 0); g.lineTo(cx + 33, 0); g.lineTo(cx + 38, b.ph); g.lineTo(cx - 42, b.ph); g.closePath(); }
    else { const half = brow.w * 0.46, band = Math.min(b.ph, 16); g.rect(cx - half, 0, half * 2, band); g.rect(0, band, b.pw, Math.max(0, b.ph - band)); }
    g.clip(); g.drawImage(headImage(h), 0, b.cut, b.pw, b.ph, 0, 0, b.pw, b.ph); g.restore();
  } else g.drawImage(headImage(h), 0, b.cut, b.pw, b.ph, 0, 0, b.pw, b.ph);
  return c;
}
export const helmetAt = (h: HeroId): P => { const z = headScale(h); return { x: (BUILD[h].brow.x - CHIN[h].x) * z, y: (BUILD[h].brow.y - CHIN[h].y) * z }; };

const heads = new Map<HeroId, HTMLImageElement>();
export async function loadHeads() { await Promise.all((Object.keys(BUILD) as HeroId[]).map(async h => { const i = new Image(); i.src = artUrl(`head-${h}`); await i.decode(); heads.set(h, i); })); }
export const headImage = (h: HeroId) => heads.get(h)!;
/** A canvas in a window that shows a hero; showHeroes() keeps it moving. part "face" shows only the head. */
export const heroView = (look: Look, w: number, h: number, part: "body" | "face" = "body", act = false) => `<canvas class="heroview ${part}" data-look='${JSON.stringify(look)}' data-part="${part}" ${act ? "data-act" : ""} width="${w * 2}" height="${h * 2}" style="width:${w}px;height:${h}px" aria-hidden="true"></canvas>`;
const seen = new WeakMap<HTMLCanvasElement, string>();
export function showHeroes(root: ParentNode, time: number) {
  for (const c of root.querySelectorAll<HTMLCanvasElement>("canvas[data-look]")) {
    const text = c.dataset.look!, face = c.dataset.part === "face"; if (face && seen.get(c) === text) continue; seen.set(c, text);
    const g = c.getContext("2d")!, look = JSON.parse(text) as Look; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high";
    if (face) { const k = c.width / (look.pieces.helmet ? 142 : 116); g.translate(c.width * 0.47, c.height * 0.5 + (look.pieces.helmet ? 150 : 140) * k); paintHero(g, look, still(), k); continue; }
    const act = c.dataset.act, m = still(time * 2.4);
    if (act === "walk") { m.moving = true; m.phase = time * 9; } else if (act === "attack") { const t = (time * 1.1) % 2, q = t % 1; m.up = t > 1 && weaponById(look.arm).pose !== "bow"; m.bow = look.arm === "daggers" && (time * 0.55) % 2 > 1; m.wind = Math.min(1, q / 0.35); m.strike = q > 0.35 ? Math.min(1, (q - 0.35) / 0.4) : 0; if (q > 0.86) m.wind = m.strike = 0; }
    const k = Math.min(c.height / (look.pieces.helmet ? 236 : 188), c.width / (act === undefined ? 138 : 185)); g.translate(c.width * (act === undefined ? 0.5 : 0.46), c.height - (c.height - (look.pieces.helmet ? 225 : 175) * k) / 2 - 2 * k); paintHero(g, look, m, k);
  }
}
/** Paints a hero on a canvas: 0,0 is the ground between the feet. Windows and pictures use this; the world uses scene.ts. */
export function paintHero(g: CanvasRenderingContext2D, look: Look, move: Move, scale: number) {
  for (const p of placeParts(look.hero, move, look.arm)) {
    const d = p.id === "head" ? null : partOf(look, p.id); if (p.id !== "head" && !d) continue;
    g.save(); g.scale(scale, scale); g.translate(p.x, p.y); g.rotate(p.r);
    if (!d) { const hc = drawHeadCanvas(look.hero, look.pieces.helmet); if (hc) { const b = headBox(look.hero, !!look.pieces.helmet); g.drawImage(hc, 0, 0, b.pw, b.ph, b.x, b.y, b.w, b.h); } }
    else { if (p.id === "helmet") { const at = helmetAt(look.hero); g.translate(at.x, at.y); } g.scale(1 / d.scale, 1 / d.scale); g.drawImage(d.canvas, -d.canvas.width * d.ax, -d.canvas.height * d.ay); }
    g.restore();
  }
}
