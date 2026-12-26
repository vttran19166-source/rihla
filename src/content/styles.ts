/** Eight families of armor. A style decides the shape and colour of a piece, and wearing several of one style gives a bonus. */
import { T } from "../lang";
export type Helm = "cap" | "cone" | "scarf" | "plume" | "great" | "hood" | "crest" | "visor";
export type Chest = "coat" | "lamellar" | "mail" | "mirror" | "plate" | "scale";
export type Pad = "leather" | "lames" | "drape" | "round" | "heavy";
export type Leg = "cloth" | "mail" | "plates" | "heavy";
export type Bonus = Partial<Record<"power" | "crit" | "critPower" | "haste" | "speed" | "vigor" | "skill" | "fortune" | "healthPart" | "armorPart", number>>;
export interface Style { name: string; metal: string; cloth: string; accent: string; helm: Helm; chest: Chest; pad: Pad; leg: Leg; plated: boolean; set: [Bonus, Bonus, Bonus] }
/** Never reorder: saved items point to a style by number. */
export const STYLES: Style[] = [
  { name: T("Traveler//style"), metal: "#b0733f", cloth: "#dcb878", accent: "#c8553a", helm: "cap", chest: "coat", pad: "leather", leg: "cloth", plated: false, set: [{ fortune: 12 }, { speed: 6 }, { fortune: 20, power: 10 }] },
  { name: "Oasis Guard", metal: "#e0a044", cloth: "#1f8f8a", accent: "#e7dcc0", helm: "cone", chest: "lamellar", pad: "lames", leg: "plates", plated: true, set: [{ healthPart: 6 }, { armorPart: 12 }, { healthPart: 12, power: 6 }] },
  { name: "Dune Rider", metal: "#b9b2a4", cloth: "#e58a35", accent: "#7a3f22", helm: "scarf", chest: "mail", pad: "drape", leg: "mail", plated: false, set: [{ haste: 5 }, { speed: 5, vigor: 10 }, { haste: 12, crit: 4 }] },
  { name: "Mirror Knight", metal: "#d5dfe4", cloth: "#c33a34", accent: "#e9b949", helm: "plume", chest: "mirror", pad: "round", leg: "plates", plated: true, set: [{ armorPart: 10 }, { crit: 5 }, { armorPart: 18, critPower: 25 }] },
  { name: "Canyon", metal: "#c9523a", cloth: "#4a3430", accent: "#e8a13c", helm: "great", chest: "plate", pad: "heavy", leg: "heavy", plated: true, set: [{ power: 5 }, { healthPart: 8 }, { power: 14 }] },
  { name: "Storm Scout", metal: "#4d86bb", cloth: "#2c4460", accent: "#ffd84a", helm: "hood", chest: "scale", pad: "lames", leg: "cloth", plated: false, set: [{ crit: 4 }, { critPower: 20 }, { crit: 7, haste: 6 }] },
  { name: "Thunder", metal: "#93b6cb", cloth: "#e8c02f", accent: "#31597a", helm: "crest", chest: "plate", pad: "round", leg: "heavy", plated: true, set: [{ skill: 8 }, { vigor: 18 }, { skill: 18, power: 5 }] },
  { name: "Citadel", metal: "#64579a", cloth: "#2d2650", accent: "#f0b63c", helm: "visor", chest: "lamellar", pad: "heavy", leg: "heavy", plated: true, set: [{ skill: 6, healthPart: 4 }, { power: 7 }, { power: 10, skill: 12 }] },
];
/** What a bonus says in the windows. */
export const BONUS_TEXT: Record<keyof Bonus, string> = { power: T("damage"), crit: "critical hits", critPower: "critical damage", haste: "attack speed", speed: "walking speed", vigor: "stamina recovery", skill: "skill damage", fortune: "gold and loot", healthPart: T("health"), armorPart: T("armor") };
export const bonusText = (b: Bonus) => (Object.keys(b) as (keyof Bonus)[]).map(k => `+${b[k]}% ${BONUS_TEXT[k]}`).join(", ");
export const SET_STEPS = [2, 4, 6] as const;
/** What can be found in each region; Oasis Guard joins the first region when played harder, and from Hard on everything is everywhere. */
export const REGION_STYLES = [[0], [1, 2, 3], [3, 4, 2], [5, 6, 4], [7, 6, 5]];
/** Colours of the dyer. The first one keeps the colour of the piece. */
export const DYES: { name: string; color: string | null }[] = [
  { name: "Own colour", color: null }, { name: "Chalk", color: "#eee6d4" }, { name: "Iron", color: "#8d969c" }, { name: "Coal", color: "#46434a" }, { name: "Sand", color: "#e2bd7c" }, { name: "Copper", color: "#c9743a" }, { name: "Brick", color: "#c4402f" }, { name: "Rose", color: "#e0788c" },
  { name: "Saffron", color: "#f4b62c" }, { name: "Palm", color: "#5c9e42" }, { name: "Olive", color: "#7d8440" }, { name: "Teal", color: "#219a92" }, { name: "Sky", color: "#5fb0dd" }, { name: "Indigo", color: "#3f55a5" }, { name: "Plum", color: "#80489a" }, { name: "Coffee", color: "#6e4630" },
];
