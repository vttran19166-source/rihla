import { GADGET_STEPS, GADGETS, TOOL_PLACES, type GadgetId } from "../content/gadgets";
import { heroOf, type Profile } from "./profile";
import type { HeroSave } from "./hero";
import type { Rng } from "./rng";

/** Level 0 (never found) to 5. */
export const gadgetLevel = (p: Profile, id: GadgetId) => GADGET_STEPS.filter(n => (p.gadgets[id] ?? 0) >= n).length;
export const gadgetPower = (level: number) => 1 + 0.2 * (level - 1);
/** How many places for gadgets this hero has. */
export const toolPlaces = (h: HeroSave) => TOOL_PLACES.filter(n => h.level >= n).length;
/** Which gadget turns up: any that is not yet at the highest level, and a new one twice as easily. Null when there is nothing left to find. */
export function pickGadget(p: Profile, rng: Rng): GadgetId | null { const list = GADGETS.filter(g => (p.gadgets[g.id] ?? 0) < GADGET_STEPS.at(-1)!); const all = list.flatMap(g => (p.gadgets[g.id] ? [g.id] : [g.id, g.id])); return all.length ? all[Math.floor(rng() * all.length)]! : null; }
/** Takes it along; a new one goes to a free place at once. */
export function addGadget(p: Profile, id: GadgetId) { p.gadgets[id] = Math.min(GADGET_STEPS.at(-1)!, (p.gadgets[id] ?? 0) + 1); const h = heroOf(p); if (!h.tools.includes(id) && h.tools.length < toolPlaces(h)) h.tools.push(id); }
/** Takes a gadget along instead of the one that was carried, or puts it away. */
export function toggleGadget(p: Profile, id: GadgetId): boolean {
  const h = heroOf(p), at = h.tools.indexOf(id); if (at >= 0) { h.tools.splice(at, 1); return true; }
  if (!gadgetLevel(p, id)) return false; h.tools = [...h.tools.slice(0, toolPlaces(h) - 1), id]; return true;
}
