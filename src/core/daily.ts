import { ACTS, STAGES, type Goal, type Layout, type Stage, type Weather } from "../content/acts";
import { DAILY } from "../content/balance";
import { FOES } from "../content/foes";
import { TWISTS, type TwistId } from "../content/twists";
import type { Profile } from "./profile";
import { pick, seeded, shuffle } from "./rng";

/* The dungeon of the day: everything about it follows from the number of the day (dayAt in plays.ts), so it is the same for everyone without asking a server. */
/** Its place in the row of maps: far outside the story. */
export const DAILY_INDEX = 900;
const DAYS: [string, string][] = [["Sunday", "يَوْمُ الْأَحَد"], ["Monday", "يَوْمُ الِاثْنَيْن"], ["Tuesday", "يَوْمُ الثُّلَاثَاء"], ["Wednesday", "يَوْمُ الْأَرْبِعَاء"], ["Thursday", "يَوْمُ الْخَمِيس"], ["Friday", "يَوْمُ الْجُمُعَة"], ["Saturday", "يَوْمُ السَّبْت"]];
const GOALS: Goal[] = ["road", "rescue", "hunt"], LAYOUTS: Layout[] = ["maze", "cross", "ring", "road"], WEATHER: Weather[] = ["leaves", "sand", "rain", "mist", "dust", "embers"];

/** The map of a day for a hero of this level. Its raiders keep up with the hero, so everyone can take part; all else is equal. */
export function dailyStage(day: number, level: number): Stage {
  // region and goal go round, so two days in a row never have the same
  const rng = seeded(day * 7907 + 5), act = (day * 2 + Math.floor(day / ACTS.length)) % ACTS.length, goal = GOALS[(day + Math.floor(day / 15)) % GOALS.length]!, a = ACTS[act]!, [name, ar] = DAYS[(day + 4) % 7]!;
  // two raiders are at home here, the others come from anywhere
  const home = shuffle(a.foes, rng).slice(0, 2), foes = [...home, ...shuffle(Object.values(FOES).filter(f => f.weight && !home.includes(f.id)), rng).slice(0, 3).map(f => f.id)];
  const plan = pick(a.maps, rng), mood = { ...plan, weather: pick(WEATHER, rng) };
  return { id: "daily", index: DAILY_INDEX, act, map: 5, level: DAILY.level(level), name: `${name}'s dungeon`, ar, goal, layout: pick(LAYOUTS, rng), size: DAILY.rooms, mood, foes, daily: day };
}
/** Not for a race: what the cook made would decide it, or a fight takes twice as long for some. */
const UNFIT: TwistId[] = ["dry", "named"];
/** What makes the fight different on that day: together at most three stars, because from four on a challenge is meant for stronger heroes. */
export function dailyTwists(day: number): TwistId[] {
  const rng = seeded(day * 6151 + 3), [a, b] = [2, 1].map(n => pick(TWISTS.filter(t => t.stars === n && !UNFIT.includes(t.id)), rng)); return [a!.id, b!.id];
}
export const dailySeed = (day: number) => day * 31 + 11;

/** What the player did in the dungeon of one day. best: milliseconds, 0 until it was beaten. */
export interface DailySave { day: number; best: number; n: number }
export const noDaily = (): DailySave => ({ day: 0, best: 0, n: 0 });
export const dailyOf = (p: Profile, day: number): DailySave => (p.daily.day === day ? p.daily : { day, best: 0, n: 0 });
export const dailyOpen = (p: Profile) => STAGES.filter(s => p.cleared[s.id]).length >= DAILY.after;
export const dailyLeft = (p: Profile, day: number) => Math.max(0, DAILY.tries - dailyOf(p, day).n);
/** Counts a try when the dungeon begins. */
export function countDaily(p: Profile, day: number) { const d = dailyOf(p, day); p.daily = { ...d, n: d.n + 1 }; }
/** Notes a time. first: this day was not beaten before, so its reward is due. best: it is the fastest of this player. */
export function beatDaily(p: Profile, day: number, ms: number): { first: boolean; best: boolean } {
  const d = dailyOf(p, day), first = !d.best, best = first || ms < d.best; p.daily = { ...d, best: best ? ms : d.best }; return { first, best };
}
/** A time as minutes and seconds; fine: with tenths, for a race. */
export const clock = (ms: number, fine = false) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}${fine ? `.${Math.floor((ms % 1000) / 100)}` : ""}`; };
