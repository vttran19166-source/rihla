/**
 * Leaders who can only be hurt after a trick in Arabic. Weapons hardly get through; a right sentence opens the way, and then every hit counts more for some seconds. A wrong one makes the leader stronger for a while. Four kinds:
 * crash: the Citrus Bandit King wants everything. He points at a thing; whoever says what it is makes him charge at it, head first.
 * pit: the Carrot Chieftain asks where a thing is, follows whoever answers "in the pit", and has to be led over the pit where it lies.
 * camel: the Pepper General is too hot to touch. A camel with water comes when it is called, and pours when it is told to. It is a he or a she.
 * gate: the Eggplant Overlord. One of the painted gates holds back water; whoever names it opens it, is followed, and has to lead him into the stream.
 */
import { theThing } from "../lang/nouns";
import { LURE } from "../content/balance";
import { CAMEL, COLOURS, CRASH, DOOR, ELSEWHERE, FALLS, HE, LURES, ORDERS, PIT, SAYS, SHE, THINGS, THIS, type LureKind } from "../content/lure";
import { bossMove } from "./leaders";
import { calm } from "./tricks";
import type { FoeState, Game, Word } from "./game";
import { walkable, tileAt, type Spot } from "./map";
import { shuffle } from "./rng";
import { byNeed, met, TAUGHT, wordOf } from "./words";

/** A pit, a thing to crash into, or a gate. */
export interface Pit extends Spot { /** The thing in it, the thing itself, or the colour of the gate. */ ar: string; /** Used just now: not asked for in the next question. */ shut: boolean }
/** What everybody sees. */
export interface Lure { kind: LureKind; pits: Pit[]; /** The one that this question is about. */ item: number; /** The camel is a she, or the gates are called by the word that is a she. */ she: boolean; /** The camel: 0 it has to be called, 1 it has to pour. */ part: number; /** Where the camel is. It goes to friends apart from the rest. */ pal: Spot | null; options: string[]; /** Answers that were wrong, one bit for each. */ out: number; phase: "talk" | "follow" | "stuck"; /** He waits for an answer now. */ open: boolean; /** Who answered: he runs after this player. */ by: number; /** How many mistakes still make him stronger. */ might: number; round: number }
/** What only the rules need. */
interface Own { ear: number; moves: number; left: number; fades: number; /** The pit he already stood on. */ over: number; slip: boolean; /** Where the camel waits. */ home: Spot }
const OWN = new WeakMap<Lure, Own>();
/** The leader of this fight, while he is awake. */
const leaderOf = (g: Game) => g.foes.find(f => f.boss && !f.gone && f.state !== "sleep");
/** He sits in the pit, is dizzy, wet or cold: now he can be hurt. */
export const isSoft = (g: Game, f: FoeState) => !!f.boss && g.lure?.phase === "stuck";
/** A thing with "the" in front of it; sun letters are said twice. */
export function the(ar: string): string { const sun = /^[تثدذرزسشصضطظلن]/.test(ar); return sun ? `ال${ar[0]}\u0651${ar.slice(1)}`.normalize("NFC") : `الْ${ar}`; }
export const isShe = (ar: string) => THINGS[ar] === true || !!CRASH[ar]?.she;
const sex = (she: boolean) => (she ? "she" : "he") as "he" | "she", colour = (ar: string, she: boolean) => `${DOOR[sex(she)]} ${the(she ? COLOURS[ar]!.she : ar)}`;
export function questionOf(l: Lure): string {
  switch (l.kind) { case "pit": return `أَيْنَ ${the(l.pits[l.item]!.ar)}؟`; case "crash": return "مَا هَذَا؟"; case "camel": return `يَا ${CAMEL[sex(l.she)]}!`; case "gate": return l.she ? "أَيَّ بَوَّابَةٍ أَفْتَح؟" : "أَيَّ بَابٍ أَفْتَح؟"; }
}
/** The question in English, or what has to be done. */
export function taskOf(l: Lure): string {
  switch (l.kind) { case "pit": return `Where is ${theThing(l.pits[l.item]!.ar, wordOf(l.pits[l.item]!.ar)?.en ?? "")}?`; case "crash": return "What is this?"; case "camel": return l.part ? "Tell the camel to pour the water" : "Call the camel to you"; case "gate": return l.she ? "Which gate do I open?" : "Which door do I open?"; }
}
/** The right answer: the first questions are easy, later ones also want the word that fits a "he" or a "she". */
function answerOf(l: Lure): string {
  const ar = l.pits[l.item]?.ar ?? "";
  switch (l.kind) { case "pit": return l.round ? `${isShe(ar) ? SHE : HE} ${PIT.ar}` : PIT.ar; case "crash": return `${THIS[sex(isShe(ar))]} ${ar}`; case "camel": return ORDERS[l.part]![0]![sex(l.she)]; case "gate": return l.round ? colour(ar, l.she) : the(ar); }
}
/** The answers to choose from. */
function optionsOf(g: Game, l: Lure): string[] {
  const ar = l.pits[l.item]?.ar ?? "", mix = <T>(list: readonly T[]) => shuffle([...list], g.words), both = [false, true];
  switch (l.kind) {
    case "pit": { const near = mix<{ ar: string }>(ELSEWHERE[l.round > 2 ? 1 : 0]), places = [PIT.ar, near[0]!.ar]; return mix(l.round ? places.flatMap(p => [`${HE} ${p}`, `${SHE} ${p}`]) : [...places, near[1]!.ar]); }
    case "crash": { const others = mix(Object.keys(CRASH).filter(o => o !== ar)), say = (o: string, she = isShe(o)) => `${THIS[sex(she)]} ${o}`; return mix(l.round ? [ar, others.find(o => isShe(o) !== isShe(ar))!].flatMap(o => both.map(she => say(o, she))) : [ar, ...others.slice(0, 2)].map(o => say(o))); }
    case "camel": { const [good, ...bad] = ORDERS[l.part]!, others = mix(bad); return mix(l.round ? [good!, others[0]!].flatMap(o => [o.he, o.she]) : [good!, ...others.slice(0, 2)].map(o => o[sex(l.she)])); }
    case "gate": { const others = mix(l.pits.map(p => p.ar).filter(o => o !== ar)), bad = (o: string) => `${DOOR[sex(l.she)]} ${the(l.she ? o : COLOURS[o]!.she)}`; return mix(l.round ? [ar, others[0]!].flatMap(o => [colour(o, l.she), bad(o)]) : [ar, ...others.slice(0, 2)].map(the)); }
  }
}
export const isRight = (l: Lure, n: number) => l.options[n] === answerOf(l);
/** What an answer means, to learn from. */
export function meaningOf(ar: string): string {
  const order = ORDERS.flat().find(o => o.he === ar || o.she === ar); if (order) return order.he === ar ? `${order.en} (to him)` : `${order.en} (to her)`;
  const thing = Object.keys(CRASH).find(o => ar === `${THIS.he} ${o}` || ar === `${THIS.she} ${o}`); if (thing) return `This is ${CRASH[thing]!.en}`;
  const door = Object.entries(COLOURS).find(([he, c]) => ar.endsWith(the(he)) || ar.endsWith(the(c.she))); if (door) return ar.startsWith(DOOR.she) ? `The ${door[1].en} gate` : `The ${door[1].en} door`;
  const place = [PIT, ...ELSEWHERE.flat()].find(p => ar.endsWith(p.ar))?.en ?? ""; return ar.startsWith(HE) ? `It (he) is ${place}` : ar.startsWith(SHE) ? `It (she) is ${place}` : place[0]!.toUpperCase() + place.slice(1);
}
/** Why an answer was wrong, in one line: another meaning, or the right word for a "he" or a "she". */
export function whyNot(l: Lure, n: number): string {
  const said = l.options[n]!, ar = l.pits[l.item]?.ar ?? "", bdi = (s: string) => `<bdi lang="ar">${s}</bdi>`, kind = (word: string, she: boolean, fits: string) => (she ? `${bdi(word)} is a "she" in Arabic: ${bdi(fits)}` : `${bdi(word)} is a "he" in Arabic: ${bdi(fits)}`), means = `That means "${meaningOf(said).replace(/ ?[(（].*/, "").toLowerCase()}".`;
  switch (l.kind) {
    case "pit": return said.endsWith(PIT.ar) ? kind(ar, isShe(ar), isShe(ar) ? SHE : HE) : means;
    case "crash": return said.endsWith(ar) ? kind(ar, isShe(ar), THIS[sex(isShe(ar))]) : means;
    case "camel": { const o = ORDERS[l.part]![0]!; return said === o.he || said === o.she ? kind(CAMEL[sex(l.she)], l.she, o[sex(l.she)]) : means; }
    case "gate": { const c = COLOURS[ar]!; return said.endsWith(the(ar)) || said.endsWith(the(c.she)) ? kind(l.she ? "بَوَّابَة" : "بَاب", l.she, l.she ? c.she : ar) : means; }
  }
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
/** A new question. */
function ask(g: Game, l: Lure) {
  if (l.kind === "pit") { const now = things(g, l.round, l.pits.map(p => p.ar)); l.pits.forEach((p, i) => { p.ar = now[i]!.ar; }); }
  if (l.kind === "camel" || l.kind === "gate") l.she = l.round > 0 && g.words() < 0.6; l.part = 0; const open = l.pits.flatMap((p, i) => (p.shut ? [] : [i])); l.item = open[Math.floor(g.words() * open.length)] ?? 0; l.out = 0; l.options = optionsOf(g, l);
}
export function startLure(g: Game): Lure | null {
  const kind = LURES[g.foes.find(f => f.boss)?.boss!.id ?? ""]; if (!g.stage || g.stage.goal !== "boss" || !g.players.length || !kind) return null;
  const spots = pitsOf(g), names = kind === "crash" ? Object.keys(CRASH) : kind === "gate" ? shuffle(Object.keys(COLOURS), g.words) : []; if (spots.length < 2) return null; const home = spots[0]!;
  const l: Lure = { kind, pits: kind === "camel" ? [] : spots.map((p, i) => ({ ...p, ar: names[i] ?? "", shut: false })), item: 0, she: false, part: 0, pal: kind === "camel" ? { ...home } : null, options: [], out: 0, phase: "talk", open: false, by: 0, might: 0, round: 0 }; OWN.set(l, { ear: 0, moves: LURE.soon, left: 0, fades: 0, over: -1, slip: false, home }); ask(g, l); return l;
}

const pitAt = (l: Lure, at: Spot, r: number) => l.pits.findIndex(p => !p.shut && Math.hypot(p.x - at.x, p.y - at.y) < r);
const say = (g: Game, f: FoeState, what: "ask" | "wrong" | "follow" | "fall" | "not" | "lost" | "out", text = "") => g.emit({ k: "lure", what, x: f.x, y: f.y, text });
function mightTo(l: Lure, f: FoeState, n: number) { f.damage *= (1 + n * LURE.might) / (1 + l.might * LURE.might); l.might = n; }
function mistake(l: Lure, f: FoeState) { mightTo(l, f, Math.min(LURE.most, l.might + 1)); const o = OWN.get(l)!; o.fades = LURE.fades; o.slip = true; }
/** How much of a hit gets through. */
export const throughSkin = (g: Game, f: FoeState) => (g.lure && f.boss ? (g.lure.phase === "stuck" ? LURE.soft : LURE.hard) : 1);
/** Whom he runs after, or 0. */
export const followed = (g: Game, f: FoeState) => (g.lure?.phase === "follow" && f.boss && (g.lure.kind === "pit" || g.lure.kind === "gate") ? g.lure.by : 0);
/** Where the water of a gate runs: from the gate almost to the middle of the room. */
export function streamOf(g: Pick<Game, "map">, p: Spot): Spot { const { arena } = g.map, d = Math.hypot(arena.x - p.x, arena.y - p.y) || 1, k = Math.max(0, d - 0.9) / d; return { x: p.x + (arena.x - p.x) * k, y: p.y + (arena.y - p.y) * k }; }
function inStream(g: Game, p: Spot, at: Spot) { const e = streamOf(g, p), dx = e.x - p.x, dy = e.y - p.y, k = Math.max(0, Math.min(1, ((at.x - p.x) * dx + (at.y - p.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p.x + dx * k - at.x, p.y + dy * k - at.y) < LURE.stream; }

/** A player answers him. */
export function reply(g: Game, n: number): boolean {
  const l = g.lure, f = leaderOf(g), h = g.hero; if (!l || !f || l.phase !== "talk" || !l.open || h.dead || !l.options[n] || l.out & (1 << n)) return false;
  const o = OWN.get(l)!, right = isRight(l, n); l.open = false; g.emit({ k: "told", x: h.x, y: h.y, n, text: l.options[n]!, right });
  if (!right) { l.out |= 1 << n; mistake(l, f); o.moves = LURE.soon; f.state = "walk"; f.t = 0; say(g, f, "wrong", SAYS.wrong); return false; }
  l.by = g.me.id; f.state = "walk"; f.t = 0; if (l.kind === "camel" && l.part) { soften(g, l, f); return true; }
  l.phase = "follow"; o.left = l.kind === "crash" ? LURE.aim : LURE.follow; o.over = l.kind === "pit" ? pitAt(l, f, 1.3) : -1;
  if (l.kind === "crash") { const to = l.pits[l.item]!; f.angle = Math.atan2(to.y - f.y, to.x - f.x); g.warn(f, { shape: "line", r: Math.hypot(to.x - f.x, to.y - f.y), width: 1.8, wait: LURE.aim, damage: f.damage * LURE.crash, push: 1 }); }
  say(g, f, "follow", l.kind === "camel" ? "" : l.kind === "crash" ? SAYS.mine : SAYS.follow); return true;
}

/** Every step of the leader before anything else he does. True: he is busy with it. */
export function stepLure(g: Game, f: FoeState, dt: number, h: Spot, far: number): boolean {
  // the shining skin of the Eggplant Overlord ends in time, also while he asks or follows
  if (f.boss?.id === "boss4" && f.bare && (f.cool -= dt) <= 0) f.bare = false;
  const l = g.lure; if (!l || !f.boss) return false; const o = OWN.get(l)!; if (l.pal) walkCamel(g, l, o, dt);
  if (l.might && (o.fades -= dt) <= 0) { mightTo(l, f, l.might - 1); o.fades = LURE.fades; }
  if (l.phase === "stuck") {
    if (l.kind === "pit") { const p = l.pits[l.item]!; f.x = p.x; f.y = p.y; } f.pushX = f.pushY = 0; f.hidden = false; f.state = "rest"; f.act = ""; if ((o.left -= dt) > 0) return true;
    // up again: whoever still stands there is hit, and the next question is about something else
    if (l.kind === "pit") f.bare = false; f.t = 1.5; g.addArea({ ...calm, shape: "circle", x: f.x, y: f.y, r: 2.8, wait: 1, damage: f.damage * 1.1, push: 1.2, from: f.id });
    l.pits.forEach((q, i) => { q.shut = i === l.item; }); l.round++; ask(g, l); l.phase = "talk"; l.by = 0; o.moves = LURE.moves; o.slip = false; say(g, f, "out", SAYS.again); return true;
  }
  if (l.phase === "follow" && l.kind === "crash") {
    // he looks at nothing but the thing: first the line on the ground, then through everything that stands in the way
    const to = l.pits[l.item]!, dx = to.x - f.x, dy = to.y - f.y, d = Math.hypot(dx, dy) || 1; f.pushX = f.pushY = 0; f.act = ""; f.angle = Math.atan2(dy, dx); if (Math.abs(dx - dy) > 0.15) f.face = dx > dy ? 1 : -1;
    if ((o.left -= dt) > 0) { f.state = "wind"; f.t = o.left; return true; } f.state = "dash"; f.t = 0.2; f.moving = true; const v = Math.min(LURE.rush * dt, Math.max(0, d - 0.75)); f.x += (dx / d) * v; f.y += (dy / d) * v; if (d - v < 0.8) soften(g, l, f); return true;
  }
  // whoever called the camel is gone: it has to be called again
  if (l.kind === "camel" && l.part && l.phase === "talk") { const p = g.playerOf(l.by); if (!p || p.away || p.hero.dead) { l.part = l.by = 0; l.open = false; l.out = 0; l.options = optionsOf(g, l); } }
  // the camel is here: now it has to be told what to do
  if (l.kind === "camel" && l.phase === "follow" && Math.hypot(l.pal!.x - f.x, l.pal!.y - f.y) < LURE.pour) { l.phase = "talk"; l.part = 1; l.out = 0; l.options = optionsOf(g, l); o.moves = 0; }
  // what he has begun he finishes, and it is shown on the ground
  if (f.state === "wind" || f.state === "dash" || f.hidden) return false;
  if (l.phase === "follow") {
    const who = g.playerOf(l.by); if (!who || who.away || who.hero.dead || (o.left -= dt) <= 0) { l.phase = "talk"; l.by = 0; o.moves = LURE.soon; say(g, f, "lost"); return false; }
    if (l.kind === "camel") return false;
    if (l.kind === "gate" && inStream(g, l.pits[l.item]!, f)) { soften(g, l, f); return true; }
    if (o.over >= 0 && Math.hypot(l.pits[o.over]!.x - f.x, l.pits[o.over]!.y - f.y) > 1.3) o.over = -1;
    const at = l.kind === "pit" ? pitAt(l, f, LURE.pit) : -1; if (at >= 0 && at !== o.over) { o.over = at; step(g, l, f, at); return true; }
    if (f.state === "rest") { if (f.t > 0) return true; f.state = "walk"; }
    if (far < LURE.near && f.t <= 0) { bossMove(g, f, Math.atan2(h.y - f.y, h.x - f.x), far, "slam"); return true; }
    const side = h.x - f.x - h.y + f.y; if (Math.abs(side) > 0.15) f.face = side > 0 ? 1 : -1;
    if (far > 1) g.chase(f, dt, ((LURE.speed / f.speed) * (1 + l.might * LURE.haste)), far, h); return true;
  }
  if (l.open) { if ((o.ear -= dt) > 0) { const side = h.x - f.x - h.y + f.y; if (Math.abs(side) > 0.15) f.face = side > 0 ? 1 : -1; f.state = "rest"; f.t = 0; return true; } l.open = false; o.moves = LURE.moves; f.state = "walk"; return false; }
  if (o.moves <= 0 && f.t <= 0 && far < 9) { l.open = true; o.ear = LURE.ask; say(g, f, "ask", l.kind === "camel" ? SAYS.hot : questionOf(l)); return true; }
  return false;
}
/** He attacks; after a few times he asks again. */
export function countMove(g: Game, f: FoeState) { if (g.lure && f.boss) OWN.get(g.lure)!.moves--; }
/** He stands on a pit. */
function step(g: Game, l: Lure, f: FoeState, at: number) {
  if (at === l.item) { soften(g, l, f); return; } const o = OWN.get(l)!; mistake(l, f); l.phase = "talk"; l.by = 0; o.moves = LURE.soon; f.t = 0.4; f.state = "rest"; say(g, f, "not", isShe(l.pits[l.item]!.ar) ? SAYS.notShe : SAYS.notHe);
}
/** The trick worked: for some seconds he can be hurt. */
function soften(g: Game, l: Lure, f: FoeState) {
  // only what was understood at once counts for the word
  const o = OWN.get(l)!; if (!o.slip) g.emit({ k: "learn", ar: l.kind === "camel" ? "صُبَّ" : l.pits[l.item]!.ar });
  mightTo(l, f, 0); if (l.kind === "pit") { const p = l.pits[l.item]!; f.x = p.x; f.y = p.y; f.bare = true; } f.state = "rest"; f.moving = false; l.phase = "stuck"; l.open = false; o.left = LURE.stuck;
  g.emit({ k: "ground", x: f.x, y: f.y, r: 2, by: "hero" }); say(g, f, "fall", FALLS[l.kind].ar);
}
/** The camel follows whoever called it, and goes home after it has poured. */
function walkCamel(g: Game, l: Lure, o: Own, dt: number) {
  const by = l.by ? g.playerOf(l.by) : undefined, to = by && !by.away && l.phase !== "stuck" ? by.hero : o.home, near = to === o.home ? 0.1 : 1.5, p = l.pal!, dx = to.x - p.x, dy = to.y - p.y, d = Math.hypot(dx, dy); if (d <= near) return;
  const v = Math.min(d - near, LURE.walk * dt); p.x += (dx / d) * v; p.y += (dy / d) * v;
}
