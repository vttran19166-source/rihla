import type { GarbId } from "../content/classarmor";
import type { HeroId } from "../content/heroes";
import { SLOTS, type PowerId, type Slot } from "../content/items";
import { DYES } from "../content/styles";
import type { HeroSave } from "./hero";
import type { WeaponId } from "../content/weapons";
import { armOf } from "./hero";
import { garbOf, namedOf, styleOf } from "./items";

/** What a hero looks like: the picture of every piece, apart from what it does. */
export interface Piece { style: number; rarity: number; dye: string | null; /** The named item it is, when it shows its own look. */ named?: PowerId; /** Class-specific armor, when shown as worn. */ garb?: GarbId }
export interface Look { hero: HeroId; /** The type of weapon. */ arm: WeaponId; pieces: Partial<Record<Slot, Piece>>; /** The abilities of the weapon: friends see them in a fight. */ gifts?: PowerId[] }
export function dressed(h: HeroSave): Look {
  const pieces: Look["pieces"] = {};
  for (const s of SLOTS) {
    const item = h.worn[s], style = h.look[s] ?? (item ? styleOf(item) : -1);
    if (style < 0) continue;
    const named = item && h.look[s] === undefined ? namedOf(item) : undefined, garb = item && h.look[s] === undefined ? garbOf(item) : undefined;
    pieces[s] = { style, rarity: item?.rarity ?? 1, dye: DYES[h.dye[s] ?? 0]!.color, ...(named ? { named } : {}), ...(garb ? { garb } : {}) };
  }
  const w = h.worn.weapon, gifts = w && !w.sealed ? [w.power, w.power2].filter(p => !!p) as PowerId[] : [];
  return { hero: h.id, arm: armOf(h).id, pieces, ...(gifts.length ? { gifts } : {}) };
}
