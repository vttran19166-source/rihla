/** What a traveler takes along: made at the cook from herbs and gold, used on the road. Never change an id: saves use them. */
export type SupplyId = "health" | "stamina" | "power" | "guard";
export interface Supply { id: SupplyId; name: string; ar: string; tr: string; info: string; color: string; /** How many can be taken to one map. */ carry: number; /** Filled for nothing at the well of the camp before every map. */ free: number; herbs: number; gold: number }
export const SUPPLIES: Supply[] = [
  { id: "health", name: "Health potion", ar: "شَرَابُ الشِّفَاء", tr: "sharābu sh-shifāʾ", info: "Gives 40% of your health", color: "#e8695a", carry: 5, free: 2, herbs: 3, gold: 6 },
  { id: "stamina", name: "Stamina potion", ar: "شَرَابُ النَّشَاط", tr: "sharābu n-nashāṭ", info: "Fills 60 stamina, and it comes back twice as fast for 8 seconds", color: "#2fb0a8", carry: 4, free: 1, herbs: 3, gold: 6 },
  { id: "power", name: "Dates of strength", ar: "تَمْرُ الْقُوَّة", tr: "tamru l-quwwah", info: "You hit 30% harder for 15 seconds", color: "#c9823a", carry: 2, free: 0, herbs: 6, gold: 20 },
  { id: "guard", name: "Lentil soup", ar: "حَسَاءُ الْعَدَس", tr: "ḥasāʾu l-ʿadas", info: "Hits hurt 30% less for 15 seconds", color: "#e0a92e", carry: 2, free: 0, herbs: 6, gold: 20 },
];
export const SUPPLY = Object.fromEntries(SUPPLIES.map(s => [s.id, s])) as Record<SupplyId, Supply>;
/** Most of one kind that fits in the store of the camp. */
export const STOCK_MAX = 30;
/** Prices rise with the hero, because gold does too. */
export const supplyGold = (s: Supply, level: number) => Math.round(s.gold * (1 + level * 0.35));
