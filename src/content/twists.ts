/** Map challenges: what a player can make harder before a map that was already beaten. Every star gives better loot. Never change an id. */
export type TwistId = "fast" | "tough" | "fierce" | "crowd" | "named" | "traps" | "dry" | "tired" | "alone";
export interface Twist { id: TwistId; name: string; ar: string; info: string; stars: number }
export const TWISTS: Twist[] = [
  { id: "fast", name: "Faster raiders", ar: "سُرْعَة", info: "Raiders move and strike 20% faster", stars: 2 },
  { id: "tough", name: "Tougher raiders", ar: "صَلَابَة", info: "Raiders have half as much health again", stars: 2 },
  { id: "fierce", name: "Fierce raiders", ar: "قُوَّة", info: "Raiders hit half as hard again", stars: 2 },
  { id: "crowd", name: "Bigger groups", ar: "كَثْرَة", info: "A third more raiders", stars: 2 },
  { id: "named", name: "Known raiders", ar: "أَسْمَاء", info: "Many more raiders with a name and a trick", stars: 1 },
  { id: "traps", name: "Quick traps", ar: "فِخَاخ", info: "Traps go off twice as often", stars: 1 },
  { id: "dry", name: "No free potions", ar: "عَطَش", info: "You only have what the cook made for you", stars: 1 },
  { id: "tired", name: "Heavy legs", ar: "تَعَب", info: "Stamina comes back half as fast", stars: 1 },
  { id: "alone", name: "On your own", ar: "وَحْدَة", info: "Your companions stay in the camp", stars: 1 },
];
export const starsOf = (ids: Iterable<string>) => { const s = new Set(ids); return TWISTS.reduce((n, t) => n + (s.has(t.id) ? t.stars : 0), 0); };
/** What every star adds. */
export const STAR = { fortune: 5, gold: 0.12, xp: 0.08 } as const;
/** The first time a map is beaten with this many stars, a gadget is certain. */
export const STAR_STEPS = [3, 6, 9, 12];
export const readTwists = (x: unknown): TwistId[] => (Array.isArray(x) ? TWISTS.filter(t => x.includes(t.id)).map(t => t.id) : []);
