import { ACTS, STAGES, type Stage } from "../content/acts";
import { BALANCE } from "../content/balance";
import { BOON, boonById, BOONS, DEEP, type BoonId } from "../content/deep";
import type { HeroId } from "../content/heroes";
import { SUPPLY } from "../content/supplies";
import type { Game } from "./game";
import type { Sheet } from "./hero";
import type { Player } from "./player";
import { heroOf, type Profile } from "./profile";
import { shuffle, type Rng } from "./rng";

/** The stairs are open. */
export const deepOpen = (p: Profile) => (p.cleared[DEEP.after] ?? 0) > 0;
/** The deepest floor this hero has beaten, 0 for none. Every class has a record of its own. */
export const deepest = (p: Profile, id: HeroId = heroOf(p).id) => p.deep[id] ?? 0;
/** Floors where this hero can start: the first one, and the one below every leader that was beaten here with this hero or on the journey. */
export function startsOf(p: Profile): number[] {
  if (!deepOpen(p)) return []; let parts = Math.floor(deepest(p) / DEEP.part);
  ACTS.forEach((_, act) => { const beaten = p.cleared[STAGES[act * 6 + 5]!.id] ?? 0; if (beaten) parts = Math.max(parts, (beaten - 1) * ACTS.length + act + 1); });
  return Array.from({ length: Math.min(parts, Math.floor(DEEP.most / DEEP.part) - 1) + 1 }, (_, i) => i * DEEP.part + 1);
}
/** This map is the next floor below the one that was just beaten. */
export const isBelow = (from: Stage | null | undefined, beaten: boolean, to: Stage | null | undefined) => !!from?.floor && beaten && to?.floor === from.floor + 1;
export const goesDown = (from: Game | null, to: Stage | null) => !!from && isBelow(from.stage, from.finished && !from.lost, to);
/** Keeps the record. In a party a floor counts for whoever is not far below its level. Gives whether it is a new one. */
export function noteFloor(p: Profile, floor: number, shared: boolean): boolean {
  const h = heroOf(p); if (floor <= deepest(p) || (shared && h.level < Math.min(BALANCE.levelMax, floor - DEEP.below))) return false; p.deep[h.id] = floor; return true;
}
/** Two or three things to choose from: something that helps now, and things that last. The last one is for whoever answers a word. */
export function boonsFor(rng: Rng): BoonId[] { const now = shuffle(BOONS.filter(b => b.now), rng)[0]!, last = shuffle(BOONS.filter(b => !b.now), rng).slice(0, 2); return [now, ...last].map(b => b.id); }
export const readBoons = (x: unknown): BoonId[] => (Array.isArray(x) ? x : []).filter((b): b is BoonId => typeof b === "string" && !!boonById(b) && !boonById(b)!.now).slice(-DEEP.carry);
/** With this one too: the oldest makes room. */
export const withBoon = (have: readonly BoonId[], id: BoonId) => (boonById(id)!.now ? [...have] : [...have, id].slice(-DEEP.carry));

/** What the things from the stairs do for the hero. */
export function strengthen(s: Sheet, boons: readonly BoonId[]) {
  for (const b of boons) switch (b) {
    case "power": s.damage *= 1 + BOON.power; break;
    case "armor": s.reduction = 1 - (1 - s.reduction) * (1 - BOON.armor); break;
    case "heart": s.health = Math.round(s.health * (1 + BOON.heart)); break;
    case "speed": s.speed += BOON.speed; s.haste += BOON.haste; break;
    case "breath": s.vigor += BOON.breath; break;
    case "aim": s.crit = Math.min(90, s.crit + BOON.aim); break;
    case "craft": s.skill += BOON.craft; break;
    case "rest": s.onDefeat += BOON.rest; break;
  }
}
/** Everyone walks down the stairs: health, potions and what was used stay as they were, with a short rest on the way. */
export function comeAlong(from: Game, to: Game) {
  for (const p of to.players) {
    const was = from.playerOf(p.id); if (!was) continue; const a = was.hero, h = p.hero, part = was.sheet.health ? Math.max(0, a.health) / was.sheet.health : 1;
    p.boons = was.pick ? withBoon(was.boons, was.pick) : [...was.boons]; p.measure(to.shared ? to.level : 0);
    h.health = Math.max(1, Math.round(p.sheet.health * Math.min(1, part + DEEP.rest + (was.pick === "bread" ? BOON.bread : 0))));
    h.belt = [...a.belt]; h.free = [...a.free]; h.quiver = [...a.quiver]; h.toolWaits = [...a.toolWaits]; h.waits = [...a.waits]; h.potions = a.potions;
    const more = Math.max(0, Math.min(SUPPLY.health.carry + p.more - h.potions, DEEP.flasks + (was.pick === "flask" ? BOON.flask : 0))); h.potions += more; h.free[0]! += more;
    p.callWait = was.callWait;
  }
}
/** Chooses a thing on the stairs; it can be changed until everyone goes on. */
export function choose(p: Player, id: string): boolean { const b = boonById(id); if (!b) return false; p.pick = b.id; return true; }
