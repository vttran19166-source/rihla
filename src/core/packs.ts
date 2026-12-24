/** Who walks together: a group is put together like a team, not drawn one by one. */
import { ACTS, type Stage } from "../content/acts";
import { FOES, type Foe } from "../content/foes";
import { pick, weighted, type Rng } from "./rng";

/** How much work one raider is: groups of heavy ones are small, groups of light ones large, and both are about as hard. */
export const toll = (f: Foe) => (f.hp + f.dmg) / 2 + (f.split ? 0.18 * (f.trick === "crumble" ? 3 : 2) : 0);
/** The first two raiders of a map are the ones it is remembered by. */
const PLACE = [9, 7, 4, 3, 2.5, 2];
export const castOf = (stage: Stage) => stage.foes.map(id => FOES[id]!);
/** What an average raider costs here. It follows from the raiders of the region, so a map is not harder because of who its main raiders are. */
export function heftOf(stage: Stage, wave = 0) {
  const all = ACTS[stage.act]!.foes.map(id => FOES[id]!), who = all.slice(0, wave ? 2 + wave : 3 + stage.map), w = (f: Foe) => (wave ? 1 : f.weight);
  return who.reduce((s, f) => s + toll(f) * w(f), 0) / who.reduce((s, f) => s + w(f), 0);
}
export type Form = "mix" | "swarm" | "wall" | "brute";
const isShield = (f: Foe) => f.ai === "guard" || f.trick === "shell", isThrower = (f: Foe) => f.ai === "shoot", isBig = (f: Foe) => toll(f) >= 1.9, isLight = (f: Foe) => toll(f) <= 1.5 && f.ai !== "shoot" && !isShield(f);
/** The ways these raiders can walk together.
 *  mix: two or three kinds. swarm: many light ones of one kind. wall: shields in front, throwers behind. brute: a big one with light helpers. */
export const formsOf = (cast: Foe[]): Form[] => ["mix", ...(cast.some(isLight) ? ["swarm" as const] : []), ...(cast.some(isShield) && cast.some(isThrower) ? ["wall" as const] : []), ...(cast.some(isBig) && cast.some(isLight) ? ["brute" as const] : [])];
/** A group worth `size` average raiders. Who stands in front comes first. */
export function group(cast: Foe[], size: number, heft: number, rng: Rng, form: Form = weighted(formsOf(cast), f => ({ mix: 4, swarm: 1.5, wall: 2.5, brute: cast.slice(0, 2).some(isBig) ? 4.5 : 2 })[f], rng)): Foe[] {
  const like = (ok: (f: Foe) => boolean) => { const some = cast.filter(ok); return weighted(some.length ? some : cast, f => PLACE[Math.min(5, cast.indexOf(f))]! * (f.weight <= 3 && cast.indexOf(f) > 1 ? 0.6 : 1), rng); };
  const lead = like(form === "swarm" || form === "brute" ? isLight : form === "wall" ? isShield : () => true), other = like(form === "wall" ? isThrower : form === "swarm" ? f => f === lead : f => f !== lead && !isBig(f)), big = form === "brute" ? like(isBig) : null;
  const out: Foe[] = []; let left = size * heft;
  for (let i = 0; i < size * 2 && left > 0; i++) {
    const f = big && !i ? big : form === "wall" ? (i % 2 ? other : lead) : i % 3 === 2 ? other : lead, cost = toll(f);
    // the last one comes along as often as it fits, so on average nothing is lost
    if (i > 1 && cost > left && rng() > left / cost) break;
    out.push(f); left -= cost;
  }
  return form === "wall" ? out.sort((a, b) => Number(isThrower(a)) - Number(isThrower(b))) : out;
}
/** A light raider of this map, for the one that runs away with a sack. */
export const runner = (stage: Stage, rng: Rng) => { const all = castOf(stage), light = all.filter(f => f.weight > 3); return pick((light.length ? light : all).slice(0, 2), rng).id; };
