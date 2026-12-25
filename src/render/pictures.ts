import { ACTS } from "../content/acts";
import { BOSSES, FOES } from "../content/foes";
import { UNITS } from "../content/units";
import type { FoeState, Game } from "../core/game";
import { guestLevel, guestsOf } from "../core/team";

/** The picture of a raider or a leader. */
export const pictureOfFoe = (f: Pick<FoeState, "boss" | "def">) => (f.boss ? f.boss.id : f.def.art);
/** Every picture that a map can need. It follows from the map itself and not from who stands on it now: in a party the map comes without its list of raiders. */
export function picturesFor(game: Pick<Game, "stage" | "foes">): Set<string> {
  const { stage } = game, act = ACTS[stage?.act ?? 0]!, need = new Set(["trader", "hub-team", ...UNITS.map(u => u.art), ...(stage ? [] : ["cook", "hub-armory", "hub-gate"])]);
  for (const id of stage?.foes ?? act.foes) { const f = FOES[id]!; need.add(f.art); if (f.split) need.add(FOES[f.split]!.art); }
  if (stage && !stage.floor) for (const q of guestsOf(guestLevel(stage))) need.add(FOES[q.id]!.art);
  if (stage?.goal === "boss") need.add(BOSSES[act.boss]!.id);
  for (const f of game.foes) need.add(pictureOfFoe(f));
  return need;
}
