import { ACTS, STAGES, type Goal, type Layout, type Stage } from "./acts";
import type { TwistId } from "./twists";

/** The endless dungeon: floors without an end, each one harder than the one before. Floor 12 has raiders of level 12, whoever plays, so depths can be compared.
 *  Five floors look like one region and end with its leader; after the fifth region it begins again, always harder. */
export const DEEP = {
  name: "Endless dungeon", ar: "الْقَبْوُ الْعَمِيق",
  /** A floor counts as a map with this number and more, everywhere a map is told by its number. */ at: 1000, most: 999,
  /** The map that has to be beaten before the stairs open. */ after: "oasis-3",
  /** Floors from one leader to the next, which is also where one can start again. */ part: 5,
  /** On the stairs: part of the health that comes back, and health potions. */ rest: 0.3, flasks: 1,
  /** So many lasting things are carried; a new one takes the place of the oldest. */ carry: 6,
  /** How much a beaten floor wears the equipment, compared with a map. */ wear: 0.25,
  /** With friends a floor counts for whoever is at most so many levels below it. */ below: 5,
  /** With friends: seconds the stairs wait for whoever has not chosen. */ wait: 45,
} as const;
/** The id under which tries of a day are counted. */
export const DEEP_ID = "deep";

/** What each of five floors is about, how the ways run, and how many rooms it has. */
const PLAN: { goal: Goal; layout: Layout; size: number }[] = [
  { goal: "road", layout: "cross", size: 8 }, { goal: "hunt", layout: "ring", size: 9 }, { goal: "waves", layout: "arena", size: 5 }, { goal: "road", layout: "maze", size: 10 }, { goal: "boss", layout: "road", size: 6 },
];
/** Below the ground there are walls all around and little light. */
const LIGHT = ["#c3cfa8", "#e0b98a", "#d99a80", "#93abc0", "#8f8fd0"];
/** What makes a floor harder besides its level. It follows from the number, so it is the same for everyone. */
const HARDER: TwistId[] = ["fast", "crowd", "named", "tough", "traps", "fierce"];
export function floorTwists(floor: number): TwistId[] {
  if (floor < 7 || floor % DEEP.part === 0) return []; const n = floor % DEEP.part, k = Math.floor(floor / DEEP.part);
  const first = n === 2 || n === 4 || floor > 25 ? [HARDER[(k * 2 + n) % HARDER.length]!] : [], more = floor > 40 ? [HARDER[(k * 2 + n + 3) % HARDER.length]!] : [];
  return [...first, ...more];
}
const made = new Map<number, Stage>();
/** One floor as a map. Its raiders, land and weapons are those of a map of the story. */
export function floorStage(floor: number): Stage {
  let s = made.get(floor); if (s) return s;
  const n = (floor - 1) % DEEP.part, act = Math.floor((floor - 1) / DEEP.part) % ACTS.length, plan = PLAN[n]!;
  // the map of that region with the same goal; which of several changes from round to round
  const alike = STAGES.filter(x => x.act === act && x.goal === plan.goal), from = alike[(Math.floor(floor / 25) + (n === 3 ? 1 : 0)) % alike.length]!;
  s = { ...from, ...plan, id: `${DEEP_ID}-${floor}`, index: DEEP.at + floor, level: floor, name: `Floor ${floor}`, ar: floorArabic(floor), floor, place: Math.min(from.level, floor),
    mood: { ...from.mood, around: "walls", bridges: 0, weather: from.mood.weather === "rain" || from.mood.weather === "leaves" ? "mist" : from.mood.weather, light: LIGHT[act] } };
  made.set(floor, s); return s;
}
/** A map of the story or a floor, by its number. */
export const stageAt = (n: number): Stage | undefined => (n > DEEP.at && n <= DEEP.at + DEEP.most ? floorStage(n - DEEP.at) : STAGES[n]);
/** How a map is called when friends talk about it. */
export const placeName = (n: number) => { const s = stageAt(n); return s?.floor ? `${DEEP.name}, floor ${s.floor}` : s?.name ?? "a map"; };
export const stageById = (id: string | null): Stage | undefined => { const m = /^deep-(\d{1,3})$/.exec(id ?? ""); return m && Number(m[1]) ? floorStage(Number(m[1])) : STAGES.find(s => s.id === id); };

/* ---------- the number of a floor in Arabic ---------- */
const ONES = ["الْأَوَّل", "الثَّانِي", "الثَّالِث", "الرَّابِع", "الْخَامِس", "السَّادِس", "السَّابِع", "الثَّامِن", "التَّاسِع", "الْعَاشِر"];
/** With "ten" both words end in a, whatever stands before them. */
const TEENS = ["الْحَادِيَ عَشَرَ", "الثَّانِيَ عَشَرَ", "الثَّالِثَ عَشَرَ", "الرَّابِعَ عَشَرَ", "الْخَامِسَ عَشَرَ", "السَّادِسَ عَشَرَ", "السَّابِعَ عَشَرَ", "الثَّامِنَ عَشَرَ", "التَّاسِعَ عَشَرَ"];
const TENS = ["الْعِشْرُون", "الثَّلَاثُون", "الْأَرْبَعُون", "الْخَمْسُون", "السِّتُّون", "السَّبْعُون", "الثَّمَانُون", "التِّسْعُون"];
/** "The seventh floor", as it is said. From a hundred on with digits. */
export function floorArabic(n: number): string {
  const one = n % 10, ten = Math.floor(n / 10);
  if (n > 99) return `الطَّابِق ${String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[Number(d)]!)}`;
  return `الطَّابِق ${n <= 10 ? ONES[n - 1] : n < 20 ? TEENS[n - 11] : one ? `${one === 1 ? "الْحَادِي" : ONES[one - 1]} وَ${TENS[ten - 2]}` : TENS[ten - 2]}`;
}

/* ---------- what lies on the stairs ---------- */
export type BoonId = "bread" | "flask" | "power" | "armor" | "heart" | "speed" | "breath" | "aim" | "craft" | "rest";
/** now: works at once and is gone. All others last until the hero leaves the dungeon. icon: its picture in src/ui/icons.ts; what works like a talent or a gadget has the same picture. */
export interface Boon { id: BoonId; name: string; ar: string; info: string; icon: string; now?: boolean }
export const BOON = { bread: 0.6, flask: 2, power: 0.12, armor: 0.1, heart: 0.15, speed: 6, haste: 6, breath: 25, aim: 7, craft: 18, rest: 0.008 } as const;
export const BOONS: Boon[] = [
  { id: "bread", name: "Bread", ar: "خُبْز", info: `${BOON.bread * 100}% of your health back`, icon: "loaf", now: true },
  { id: "flask", name: "Potions", ar: "دَوَاء", info: `${BOON.flask} more health potions`, icon: "potion", now: true },
  { id: "power", name: "Strength", ar: "قُوَّة", info: `Hit ${BOON.power * 100}% harder`, icon: "weight" },
  { id: "armor", name: "Armor", ar: "دِرْع", info: `Hits hurt ${BOON.armor * 100}% less`, icon: "targe" },
  { id: "heart", name: "Health", ar: "صِحَّة", info: `${BOON.heart * 100}% more health`, icon: "heart" },
  { id: "speed", name: "Speed", ar: "سُرْعَة", info: `Walk and attack ${BOON.speed}% faster`, icon: "boots" },
  { id: "breath", name: "Patience", ar: "صَبْر", info: `Stamina comes back ${BOON.breath}% faster`, icon: "hourglass" },
  { id: "aim", name: "Precision", ar: "دِقَّة", info: `${BOON.aim}% more critical hits`, icon: "edge" },
  { id: "craft", name: "Skill", ar: "مَهَارَة", info: `Skills hit ${BOON.craft}% harder`, icon: "skills" },
  { id: "rest", name: "Rest", ar: "رَاحَة", info: `Every defeat heals ${BOON.rest * 100}% health`, icon: "breath" },
];
export const boonById = (id: string) => BOONS.find(b => b.id === id);
