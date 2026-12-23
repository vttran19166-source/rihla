import { BALANCE } from "../content/balance";
import { heroById, HEROES, LEADER, STURDY, type HeroId } from "../content/heroes";
import { armOf, newHero, sheetOf } from "./hero";

export type StrengthId = "health" | "armor" | "strength" | "speed" | "range" | "vigor" | "companions";
export const STRENGTHS: { id: StrengthId; name: string }[] = [
  { id: "health", name: "Health" }, { id: "armor", name: "Armor" }, { id: "strength", name: "Strength" }, { id: "speed", name: "Speed" }, { id: "range", name: "Range" }, { id: "vigor", name: "Vigor" }, { id: "companions", name: "Companions" },
];
/** The lowest class still shows a bit of bar. */
const LEAST = 0.25;
const middle = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;

/** What a new hero of this class really has, in the units of the game. */
export function measured(id: HeroId): Record<StrengthId, number> {
  const c = heroById(id), h = newHero(id), s = sheetOf(h), arm = armOf(h), far = { ...c.basic, ...arm.basic }, ways = arm.near ? [far, { ...c.basic, ...arm.near }] : [far];
  return {
    health: s.health,
    // how many times a hit can be taken compared with no armor
    armor: 1 / ((1 - s.reduction) * (id === "breaker" ? STURDY : 1)),
    strength: s.damage * middle(ways.map(w => w.mult)), speed: c.speed, range: Math.max(...ways.map(w => w.range ?? 0)),
    // vigor in a second of hitting
    vigor: BALANCE.vigorPerSecond + BALANCE.vigorPerHit * middle(ways.map(w => 1 / (w.wind + w.rest))),
    companions: id === "guide" ? LEADER : 1,
  };
}
const ALL = Object.fromEntries(HEROES.map(h => [h.id, measured(h.id)])) as Record<HeroId, Record<StrengthId, number>>;
/** Each strength between LEAST and 1, compared with the other classes. */
export function strengthsOf(id: HeroId): Record<StrengthId, number> {
  return Object.fromEntries(STRENGTHS.map(({ id: k }) => { const all = HEROES.map(h => ALL[h.id][k]), low = Math.min(...all), high = Math.max(...all); return [k, high === low ? 0.5 : LEAST + (1 - LEAST) * ((ALL[id][k] - low) / (high - low))]; })) as Record<StrengthId, number>;
}
