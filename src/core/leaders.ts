/** The moves of the five leaders. Each fights like the fruit or vegetable it is; the order of its moves is in content/foes.ts. */
import { ACTS } from "../content/acts";
import { MOVES, type BossMove } from "../content/foes";
import { BODY, type FoeState, type Game } from "./game";
import { calm, hotSpot, puddle, wayAhead } from "./tricks";

const TAU = Math.PI * 2;
const WAIT: Partial<Record<BossMove, number>> = { cone: 0.75, slam: 0.95, charge: 0.8, quake: 0.9, summon: 0.8, leap: 0.95, rings: 0.8, lanes: 1.05 };
const juicy = (f: FoeState) => f.boss!.id === "boss0" || f.boss!.id === "boss1";

/** Chooses the next move and shows on the ground what is coming. */
export function bossMove(g: Game, f: FoeState, angle: number, far: number, only?: BossMove) {
  const h = g.hero; let move = only ?? f.boss!.moves[f.step++ % f.boss!.moves.length]!;
  if (move === "cone" && far > 4.2) move = "charge";
  if (move === "summon" && g.foes.filter(o => o.state !== "sleep").length > 12) move = "slam";
  const own = MOVES[move]; f.move = move; f.state = "wind"; f.angle = angle; f.n = 0; f.act = ""; f.t = own?.wait ?? WAIT[move]!; if (own) g.emit({ k: "ability", x: f.x, y: f.y, name: own.name, foe: f.id });
  const spot = (x: number, y: number, r: number, wait: number, k: number, look: "warn" | "rock" | "fruit" | "sprout" = "warn") => g.addArea({ ...calm, shape: "circle", x, y, r, wait, damage: f.damage * k, look });
  const line = (x: number, y: number, a: number, r: number, width: number, wait: number, k: number) => g.warn(f, { shape: "line", x, y, angle: a, r, width, wait, damage: f.damage * k });
  switch (move) {
    case "leap": f.leapX = h.x; f.leapY = h.y; g.warn(f, { shape: "circle", x: h.x, y: h.y, r: 2.5, damage: f.damage * 1.3, push: 1.2 }); break;
    case "lanes": for (let i = f.angry ? -3 : -2; i <= (f.angry ? 3 : 2); i++) line(f.x - Math.sin(angle) * i * 2.1, f.y + Math.cos(angle) * i * 2.1, angle, 11, 1.15, f.t + Math.abs(i % 2) * 0.45, 0.95); break;
    case "cone": g.warn(f, { shape: "cone", r: 3.7, width: 0.85, push: 1 }); break;
    case "slam": g.warn(f, { shape: "circle", r: 3.1, damage: f.damage * 1.4, push: 1 }); break;
    case "charge": g.warn(f, { shape: "line", r: 8, width: 1.7, damage: 0 }); break;
    // falls where the hero is and around it, one after the other
    case "quake": case "embers": for (let i = 0, n = (f.angry ? 9 : 6) + (g.crowd - 1) * 2; i < n; i++) { const up = g.standing(), o = up.length > 1 ? up[i % up.length]!.hero : h, a = g.rng() * TAU, d = i >= up.length ? 1 + g.rng() * 3.2 : 0; spot(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, move === "quake" ? 1.35 : 1.1, 0.8 + Math.floor(i / up.length) * 0.22, move === "quake" ? 1.1 : 0.8, move === "quake" ? "rock" : "warn"); if (move === "embers") hotSpot(g, g.areas.at(-1)!, f.damage * 0.3, 0.9, 2.8, g.areas.at(-1)!.wait); } break;
    // melon
    case "spit": g.warn(f, { shape: "cone", r: 7, width: 0.85, damage: 0 }); break;
    case "roll": g.warn(f, { shape: "line", r: wayAhead(g, f, angle, 12), width: 1.8, damage: 0 }); break;
    // orange: every second slice first, then the others
    case "slices": for (let i = 0; i < 8; i++) g.warn(f, { shape: "cone", angle: angle + (i / 8) * TAU, r: 6, width: TAU / 16 - 0.03, wait: f.t + (i % 2) * 0.75, damage: f.damage * 1.05 }); break;
    case "squirt": for (let i = f.angry ? -2 : -1; i <= (f.angry ? 2 : 1); i++) line(f.x, f.y, angle + i * 0.42, 8, 0.95, f.t, 0.9); break;
    case "peel": g.warn(f, { shape: "cone", r: 6, width: 0.8, damage: 0 }); break;
    // carrot: into the ground like a root; tricks.ts brings it up again
    case "burrow": f.hidden = true; f.state = "walk"; f.act = "burrow"; f.n = 2.2; g.emit({ k: "ground", x: f.x, y: f.y, r: 1.6, by: "foe" }); break;
    case "rows": for (let i = f.angry ? -2 : -1; i <= (f.angry ? 2 : 1); i++) for (let j = 1; j <= 7; j++) { const x = f.x + Math.cos(angle) * j * 1.25 - Math.sin(angle) * i * 2.3, y = f.y + Math.sin(angle) * j * 1.25 + Math.cos(angle) * i * 2.3; spot(x, y, 0.78, 0.7 + j * 0.13, 0.95, "sprout"); } break;
    // pepper
    case "breath": g.warn(f, { shape: "cone", r: 5.4, width: 0.6, damage: f.damage * 1.1 }); break;
    // eggplant
    case "vines": for (let i = -2; i <= 2; i++) { line(h.x - Math.sin(angle) * i * 2.2 - Math.cos(angle) * 6, h.y + Math.cos(angle) * i * 2.2 - Math.sin(angle) * 6, angle, 12, 0.95, f.t, 0.85); line(h.x + Math.cos(angle) * i * 2.2 + Math.sin(angle) * 6, h.y + Math.sin(angle) * i * 2.2 - Math.cos(angle) * 6, angle + Math.PI / 2, 12, 0.95, f.t + 0.8, 0.8); } break;
    case "fruit": for (let i = 0; i < 8; i++) spot(h.x + Math.cos((i / 8) * TAU) * 2.7, h.y + Math.sin((i / 8) * TAU) * 2.7, 1.05, 0.9 + i * 0.05, 0.95, "fruit"); spot(h.x, h.y, 1.7, 1.75, 1.1, "fruit"); break;
    case "swell": g.warn(f, { shape: "circle", r: 3, damage: f.damage * 1.2, push: 0.8 }); g.warn(f, { shape: "ring", r: 6, width: 2.8, wait: f.t + 0.8, damage: f.damage * 1.2 }); break;
    default: break;
  }
}
/** The warning is over. */
export function bossStrike(g: Game, f: FoeState) {
  const h = g.hero, at = Math.atan2(h.y - f.y, h.x - f.x), rest = () => { f.state = "rest"; f.t = g.bossRest(f); f.act = ""; };
  switch (f.move) {
    case "charge": f.state = "dash"; f.t = 8 / 11; f.hitHero = false; f.act = ""; return;
    case "roll": f.state = "dash"; f.act = "roll"; f.t = f.angry ? 3.2 : 2.4; f.hitHero = false; return;
    // jumps to the place it looked at; whoever stayed there is hit
    case "leap": { const dx = f.leapX - f.x, dy = f.leapY - f.y, n = Math.hypot(dx, dy) || 1, d = Math.max(0, n - 0.4); g.go(f, (dx / n) * d, (dy / n) * d, BODY); if (juicy(f)) for (let i = 0; i < 4; i++) puddle(g, f.x + Math.cos((i / 4) * TAU) * 2, f.y + Math.sin((i / 4) * TAU) * 2); break; }
    case "slam": if (juicy(f)) for (let i = 0; i < 3; i++) puddle(g, f.x + Math.cos((i / 3) * TAU + at) * 2.4, f.y + Math.sin((i / 3) * TAU + at) * 2.4); break;
    case "burrow": f.hidden = false; g.addArea({ ...calm, shape: "ring", x: f.x, y: f.y, r: 4.6, width: 1.7, wait: 0.7, damage: f.damage * 0.9, from: f.id }); break;
    // seeds from one side to the other: walk with them or go through between
    case "spit": { const n = f.angry ? 15 : 11, k = f.n / (n - 1) - 0.5, way = f.step % 2 ? 1 : -1; g.shoot(f.x, f.y, f.angle + k * way * 1.6, 6.4, 9, 0.2, f.damage * 0.5, "foe", "seed"); if (++f.n < n) { f.state = "wind"; f.t = 0.1; return; } break; }
    case "peel": for (let i = 0, n = f.angry ? 7 : 5; i < n; i++) g.shoot(f.x, f.y, f.angle + (i - (n - 1) / 2) * 0.33, 6.5, 8, 0.28, f.damage * 0.7, "foe", "peel").back = true; break;
    case "squirt": for (let i = f.angry ? -2 : -1; i <= (f.angry ? 2 : 1); i++) for (const d of [2.6, 4.6, 6.6]) puddle(g, f.x + Math.cos(f.angle + i * 0.42) * d, f.y + Math.sin(f.angle + i * 0.42) * d, 0.95); break;
    case "breath": for (const [d, a] of [[1.6, 0], [3, -0.3], [3, 0.3], [4.5, -0.42], [4.5, 0], [4.5, 0.42]] as const) hotSpot(g, { x: f.x + Math.cos(f.angle + a) * d, y: f.y + Math.sin(f.angle + a) * d }, f.damage * 0.3, 0.95, 3.4); break;
    case "rings": for (let k = 0; k < (f.angry ? 3 : 2); k++) for (let i = 0; i < 14; i++) g.shoot(f.x, f.y, ((i + k / 2) / 14) * TAU + at, 5.4 - k * 1.3, 9, 0.24, f.damage * 0.7, "foe", "seed"); break;
    case "gloss": f.bare = true; f.run = 0; f.cool = 3.6; break;
    case "summon": { const kinds = ACTS[g.stage!.act]!.foes; for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, s = { x: f.x, y: f.y }; g.go(s, Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0.3); g.addFoe({ ...s, foe: kinds[i % 2]!, pack: f.pack }, true); } break; }
    default: break;
  }
  rest();
}
