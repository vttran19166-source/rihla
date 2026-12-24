/** The Carrot Chieftain and the pits. His skin is too hard for weapons. He asks in Arabic where a thing is; whoever answers right, "in the pit", is followed, and has to lead him over the pit where that thing lies. A wrong sentence makes him stronger. */
import { LURE } from "../content/balance";
import { ELSEWHERE, HE, PIT, SAYS, SHE, THINGS } from "../content/lure";
import { bossMove } from "./leaders";
import { calm } from "./tricks";
import type { FoeState, Game, Word } from "./game";
import { walkable, tileAt, type Spot } from "./map";
import { shuffle } from "./rng";
import { byNeed, met, TAUGHT, wordOf } from "./words";

export interface Pit extends Spot { /** The thing in it. */ ar: string; /** He broke it: closed until the next question. */ shut: boolean }
/** What everybody sees. */
export interface Lure { pits: Pit[]; /** The pit with the thing he asks for. */ item: number; options: string[]; /** Answers that were wrong, one bit for each. */ out: number; phase: "talk" | "follow" | "stuck"; /** He waits for an answer now. */ open: boolean; /** Who answered: he runs after this player. */ by: number; /** How many mistakes still make him stronger. */ might: number; round: number }
/** What only the rules need. */
interface Own { ear: number; moves: number; left: number; fades: number; /** The pit he already stood on. */ over: number; slip: boolean }
const OWN = new WeakMap<Lure, Own>();
export const LURED = "boss2";
/** A thing with "the" in front of it; sun letters are said twice. */
export function the(ar: string): string { const sun = /^[تثدذرزسشصضطظلن]/.test(ar); return sun ? `ال${ar[0]}\u0651${ar.slice(1)}`.normalize("NFC") : `الْ${ar}`; }
export const isShe = (ar: string) => THINGS[ar] === true;
export const questionOf = (l: Lure) => `أَيْنَ ${the(l.pits[l.item]!.ar)}؟`;
/** The right answer: the first questions want only the place, later ones also "he" or "she". */
const answerOf = (l: Pick<Lure, "pits" | "item" | "round">) => (l.round ? `${isShe(l.pits[l.item]!.ar) ? SHE : HE} ${PIT.ar}` : PIT.ar);
export const isRight = (l: Lure, n: number) => l.options[n] === answerOf(l);
/** What an answer means, to learn from. */
export function meaningOf(ar: string): string { const place = [PIT, ...ELSEWHERE.flat()].find(p => ar.endsWith(p.ar))?.en ?? ""; return ar.startsWith(HE) ? `It (he) is ${place}` : ar.startsWith(SHE) ? `It (she) is ${place}` : place[0]!.toUpperCase() + place.slice(1); }
/** Why an answer was wrong, in one line. */
export function whyNot(l: Lure, n: number): string {
  const said = l.options[n]!, ar = l.pits[l.item]!.ar; if (!said.endsWith(PIT.ar)) return `That means "${meaningOf(said).toLowerCase()}".`;
  return isShe(ar) ? `<bdi lang="ar">${ar}</bdi> is a "she" in Arabic: <bdi lang="ar">${SHE}</bdi>` : `<bdi lang="ar">${ar}</bdi> is a "he" in Arabic: <bdi lang="ar">${HE}</bdi>`;
}

/** Four pits around the middle of the last room, where nothing else stands. */
export function pitsOf(g: Game): Spot[] {
  const m = g.map, { arena } = m, free = (x: number, y: number) => [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].every(([a, b]) => { const t = tileAt(m, x + a!, y + b!); return walkable(t) && t !== 5 && t !== 8; }) && m.things.every(t => Math.hypot(t.x - x, t.y - y) > 1.7) && m.props.every(p => Math.hypot(p.x - x, p.y - y) > (p.solid ? 1.5 : 1.1)), out: Spot[] = [];
  for (let i = 0; i < 4; i++) search: for (const r of [4.3, 3.9, 4.7, 3.5, 5.1]) for (const turn of [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6]) { const a = Math.PI / 4 + (i * Math.PI) / 2 + turn, x = arena.x + Math.cos(a) * r, y = arena.y + Math.sin(a) * r; if (free(x, y) && out.every(o => Math.hypot(o.x - x, o.y - y) > 3.2)) { out.push({ x, y }); break search; } }
  return out;
}
/** Things the player has met, the ones that need it most first; whoever knows few gets the next ones of the journey. */
function things(g: Game, round: number, not: readonly string[]): Word[] {
  const up = g.players.filter(p => !p.away), p = (up[round % Math.max(1, up.length)] ?? g.me).profile, all = TAUGHT.filter(w => w.ar in THINGS && !not.includes(w.ar)), old = byNeed(p, all.filter(w => met(p, w)), g.words);
  return [...shuffle(old.slice(0, 10), g.words), ...old.slice(10), ...all.filter(w => !met(p, w))];
}
/** A new question: other things in the pits, and other answers. */
function ask(g: Game, l: Lure) {
  const now = things(g, l.round, l.pits.map(p => p.ar)); l.pits.forEach((p, i) => { p.ar = now[i]!.ar; });
  const open = l.pits.flatMap((p, i) => (p.shut ? [] : [i])); l.item = open[Math.floor(g.words() * open.length)]!; l.out = 0;
  const near = shuffle<{ ar: string }>(ELSEWHERE[l.round > 2 ? 1 : 0], g.words), places = [PIT.ar, near[0]!.ar]; l.options = shuffle(l.round ? places.flatMap(p => [`${HE} ${p}`, `${SHE} ${p}`]) : [...places, near[1]!.ar], g.words);
}
export function startLure(g: Game): Lure | null {
  if (!g.stage || g.stage.goal !== "boss" || !g.players.length || !g.foes.some(f => f.boss?.id === LURED)) return null;
  const pits = pitsOf(g); if (pits.length < 2) return null;
  const l: Lure = { pits: pits.map(p => ({ ...p, ar: "", shut: false })), item: 0, options: [], out: 0, phase: "talk", open: false, by: 0, might: 0, round: 0 }; OWN.set(l, { ear: 0, moves: LURE.soon, left: 0, fades: 0, over: -1, slip: false }); ask(g, l); return l;
}

const pitAt = (l: Lure, at: Spot, r: number) => l.pits.findIndex(p => !p.shut && Math.hypot(p.x - at.x, p.y - at.y) < r);
const say = (g: Game, f: FoeState, what: "ask" | "wrong" | "follow" | "fall" | "not" | "lost" | "out", text = "") => g.emit({ k: "lure", what, x: f.x, y: f.y, text });
function mightTo(l: Lure, f: FoeState, n: number) { f.damage *= (1 + n * LURE.might) / (1 + l.might * LURE.might); l.might = n; }
function mistake(l: Lure, f: FoeState) { mightTo(l, f, Math.min(LURE.most, l.might + 1)); const o = OWN.get(l)!; o.fades = LURE.fades; o.slip = true; }
/** How much of a hit gets through. */
export const throughSkin = (g: Game, f: FoeState) => (g.lure && f.boss?.id === LURED ? (f.bare ? LURE.soft : LURE.hard) : 1);
/** Whom he runs after, or 0. */
export const followed = (g: Game, f: FoeState) => (g.lure?.phase === "follow" && f.boss?.id === LURED ? g.lure.by : 0);

/** A player answers him. */
export function reply(g: Game, n: number): boolean {
  const l = g.lure, f = g.foes.find(f => f.boss?.id === LURED && !f.gone && f.state !== "sleep"), h = g.hero; if (!l || !f || l.phase !== "talk" || !l.open || h.dead || !l.options[n] || l.out & (1 << n)) return false;
  const o = OWN.get(l)!, right = isRight(l, n); l.open = false; g.emit({ k: "told", x: h.x, y: h.y, n, text: l.options[n]!, right });
  if (!right) { l.out |= 1 << n; mistake(l, f); o.moves = LURE.soon; f.state = "walk"; f.t = 0; say(g, f, "wrong", SAYS.wrong); return false; }
  l.phase = "follow"; l.by = g.me.id; o.left = LURE.follow; o.over = pitAt(l, f, 1.3); f.state = "walk"; f.t = 0; say(g, f, "follow", SAYS.follow); return true;
}

/** Every step of the leader before anything else he does. True: he is busy with it. */
export function stepLure(g: Game, f: FoeState, dt: number, h: Spot, far: number): boolean {
  const l = g.lure; if (!l || f.boss?.id !== LURED) return false; const o = OWN.get(l)!;
  if (l.might && (o.fades -= dt) <= 0) { mightTo(l, f, l.might - 1); o.fades = LURE.fades; }
  if (l.phase === "stuck") {
    const p = l.pits[l.item]!; f.x = p.x; f.y = p.y; f.pushX = f.pushY = 0; f.hidden = false; f.state = "rest"; f.act = ""; if ((o.left -= dt) > 0) return true;
    // out again: whoever still stands there is hit, and the pit is broken for one question
    f.bare = false; f.t = 1.5; g.addArea({ ...calm, shape: "circle", x: f.x, y: f.y, r: 2.8, wait: 1, damage: f.damage * 1.1, push: 1.2, from: f.id });
    l.pits.forEach((q, i) => { q.shut = i === l.item; }); l.round++; ask(g, l); l.phase = "talk"; l.by = 0; o.moves = LURE.moves; o.slip = false; say(g, f, "out", SAYS.again); return true;
  }
  // what he has begun he finishes, and it is shown on the ground
  if (f.state === "wind" || f.state === "dash" || f.hidden) return false;
  if (l.phase === "follow") {
    const who = g.playerOf(l.by); if (!who || who.away || who.hero.dead || (o.left -= dt) <= 0) { l.phase = "talk"; l.by = 0; o.moves = LURE.soon; say(g, f, "lost"); return false; }
    if (o.over >= 0 && Math.hypot(l.pits[o.over]!.x - f.x, l.pits[o.over]!.y - f.y) > 1.3) o.over = -1;
    const at = pitAt(l, f, LURE.pit); if (at >= 0 && at !== o.over) { o.over = at; step(g, l, f, at); return true; }
    if (f.state === "rest") { if (f.t > 0) return true; f.state = "walk"; }
    if (far < LURE.near && f.t <= 0) { bossMove(g, f, Math.atan2(h.y - f.y, h.x - f.x), far, "slam"); return true; }
    const side = h.x - f.x - h.y + f.y; if (Math.abs(side) > 0.15) f.face = side > 0 ? 1 : -1;
    if (far > 1) g.chase(f, dt, ((LURE.speed / f.speed) * (1 + l.might * LURE.haste)), far, h); return true;
  }
  if (l.open) { if ((o.ear -= dt) > 0) { const side = h.x - f.x - h.y + f.y; if (Math.abs(side) > 0.15) f.face = side > 0 ? 1 : -1; f.state = "rest"; f.t = 0; return true; } l.open = false; o.moves = LURE.moves; f.state = "walk"; return false; }
  if (o.moves <= 0 && f.t <= 0 && far < 9) { l.open = true; o.ear = LURE.ask; say(g, f, "ask", questionOf(l)); return true; }
  return false;
}
/** He attacks; after a few times he asks again. */
export function countMove(g: Game, f: FoeState) { if (g.lure && f.boss?.id === LURED) OWN.get(g.lure)!.moves--; }
/** He stands on a pit. */
function step(g: Game, l: Lure, f: FoeState, at: number) {
  const o = OWN.get(l)!, w = wordOf(l.pits[l.item]!.ar)!;
  if (at !== l.item) { mistake(l, f); l.phase = "talk"; l.by = 0; o.moves = LURE.soon; f.t = 0.4; f.state = "rest"; say(g, f, "not", isShe(w.ar) ? SAYS.notShe : SAYS.notHe); return; }
  // only what was understood at once counts for the word
  if (!o.slip) g.emit({ k: "learn", ar: w.ar });
  mightTo(l, f, 0); const p = l.pits[at]!; f.x = p.x; f.y = p.y; f.bare = true; f.state = "rest"; f.moving = false; l.phase = "stuck"; o.left = LURE.stuck;
  g.emit({ k: "ground", x: f.x, y: f.y, r: 2, by: "hero" }); say(g, f, "fall", SAYS.fall);
}
