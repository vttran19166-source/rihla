import { CALL, OTHER_CALLS } from "../content/calls";
import type { Game } from "./game";
import { shuffle, type Rng } from "./rng";
import { plain } from "./said";

const KNOWN = new Set(CALL.heard.map(plain));
/** Whether one of the things that were understood has the call in it. */
export const isCall = (heard: readonly string[]) => heard.some(t => plain(t).split(/[^\u0621-\u064a]+/).some(w => KNOWN.has(w) || KNOWN.has(w.replace(/^يا/, ""))));
/** The call and two other commands, in any order. */
export const callChoice = (rng: Rng): string[] => shuffle([CALL.ar, ...shuffle(OTHER_CALLS.map(o => o.ar), rng).slice(0, 2)], rng);

/** The companions let go of everything and run to the hero; whoever is knocked out gets up. */
export function callAllies(g: Game): boolean {
  const p = g.me; if (!g.stage || !p.allies.length || p.callWait > 0 || p.hero.dead) return false;
  p.call = CALL.stay; p.callWait = CALL.wait;
  for (const a of p.allies) { if (a.down > 0) a.down = Math.min(a.down, 0.1); a.foe = 0; a.rush = null; a.state = "walk"; a.t = 0; }
  g.emit({ k: "called", x: p.hero.x, y: p.hero.y }); return true;
}
