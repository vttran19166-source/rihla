import type { Slot } from "./items";
/** Craftwork: what the smith can add to a worn item. Never change an id. */
export type CraftId = "heat" | "splinter" | "first" | "last" | "weight" | "aim" | "mend" | "mirror" | "calm" | "soles" | "breath" | "purse";
export interface Craft { id: CraftId; name: string; ar: string; kind: "attack" | "guard"; /** For each level. */ step: number; info: (v: number) => string }
export const CRAFTS: Craft[] = [
  { id: "heat", name: "Hot edge", ar: "حَرَارَة", kind: "attack", step: 10, info: v => `${v}% of your hits burn` },
  { id: "splinter", name: "Splinters", ar: "شَظَايَا", kind: "attack", step: 9, info: v => `${v}% of your hits also strike a raider nearby` },
  { id: "first", name: "First strike", ar: "الضَّرْبَةُ الْأُولَى", kind: "attack", step: 18, info: v => `+${v}% damage to raiders without a scratch` },
  { id: "last", name: "Last strike", ar: "الضَّرْبَةُ الْأَخِيرَة", kind: "attack", step: 12, info: v => `+${v}% damage to raiders below 40% health` },
  { id: "weight", name: "Heavy head", ar: "ثِقَل", kind: "attack", step: 5, info: v => `${v}% of your hits stun for a moment` },
  { id: "aim", name: "True aim", ar: "دِقَّة", kind: "attack", step: 7, info: v => `+${v}% damage to leaders, captains and raiders with a name` },
  { id: "mend", name: "Bandages", ar: "ضِمَاد", kind: "guard", step: 0.6, info: v => `Every raider you defeat gives ${v.toFixed(1)}% health` },
  { id: "mirror", name: "Hard plates", ar: "صَفَائِح", kind: "guard", step: 50, info: v => `Whoever hits you takes ${v}% of your damage` },
  { id: "calm", name: "Padding", ar: "بِطَانَة", kind: "guard", step: 6, info: v => `Below half health, hits hurt ${v}% less` },
  { id: "soles", name: "Light soles", ar: "خِفَّة", kind: "guard", step: 3, info: v => `+${v}% walking speed` },
  { id: "breath", name: "Deep breath", ar: "نَفَس", kind: "guard", step: 9, info: v => `Stamina comes back ${v}% faster` },
  { id: "purse", name: "Deep pockets", ar: "جُيُوب", kind: "guard", step: 9, info: v => `+${v}% gold` },
];
export const CRAFT = Object.fromEntries(CRAFTS.map(c => [c.id, c])) as Record<CraftId, Craft>;
/** Places on an item, by rarity. */
export const CRAFT_PLACES = [0, 1, 2, 2, 3];
export const CRAFT_LEVELS = 3;
/** The same craft on several items adds up to this many levels. */
export const CRAFT_CAP = 6;
export const ATTACK_SLOTS: Slot[] = ["weapon", "gloves", "belt"];
