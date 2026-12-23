import type { HeroId } from "../content/heroes";
import { SLOTS, type Slot } from "../content/items";
import { DYES } from "../content/styles";
import type { HeroSave } from "./hero";
import type { WeaponId } from "../content/weapons";
import { armOf } from "./hero";
import { styleOf } from "./items";

/** What a hero looks like: the picture of every piece, apart from what it does. */
export interface Piece { style: number; rarity: number; dye: string | null }
export interface Look { hero: HeroId; /** The type of weapon. */ arm: WeaponId; pieces: Partial<Record<Slot, Piece>> }
export function dressed(h: HeroSave): Look {
  const pieces: Look["pieces"] = {};
  for (const s of SLOTS) {
    const item = h.worn[s], style = h.look[s] ?? (item ? styleOf(item) : -1);
    if (style >= 0) pieces[s] = { style, rarity: item?.rarity ?? 1, dye: DYES[h.dye[s] ?? 0]!.color };
  }
  return { hero: h.id, arm: armOf(h).id, pieces };
}
