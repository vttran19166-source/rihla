import { BALANCE } from "../content/balance";
import { HEROES, type HeroId } from "../content/heroes";
import { dayAt, DAY_MS } from "../core/plays";

/* Lists of records that everybody shares. The rules that the page and the server share. */
/** Places in one answer, and most players that a list remembers. */
export const SHOWN = 20, KNOWN = 1000;
/** What a player reached: a time in milliseconds, for example. */
export interface Deed { hero: HeroId; level: number; n: number }
export interface Line extends Deed { name: string; place: number }
/** of: how many players are in it. now: the clock of the server, because that of a device can be wrong. */
export interface BoardAnswer { of: number; top: Line[]; me: Line | null; now: number }

/** What the server knows about a list from its name. */
export interface BoardKind { /** The lowest or the highest number is the best. */ best: "low" | "high"; /** Numbers outside of these are refused. */ least: number; most: number; /** New records still count. */ open: boolean; /** When the list is thrown away, in milliseconds; 0: never. */ until: number }
/** Milliseconds. Nobody gets through a dungeon of the day faster than this; what takes longer than the most is not a race. */
const DAILY_LEAST = 45_000, DAILY_MOST = 3 * 3_600_000, /** So long after midnight a dungeon of the day before still counts. */ DAY_LATE = 2 * 3_600_000;
/** The deepest floor of every player in the endless dungeon. Nobody gets below the most: a hero of the highest level is lost long before. */
export const ENDLESS = "endless"; const ENDLESS_MOST = 300;
/** day-20811: the times of one day. The one of yesterday can still be read, and whoever set out before midnight still counts. */
export function boardKind(id: string, now: number): BoardKind | null {
  if (id === ENDLESS) return { best: "high", least: 1, most: ENDLESS_MOST, open: true, until: 0 };
  const day = Number(/^day-(\d{5})$/.exec(id)?.[1] ?? NaN), today = dayAt(now); if (day !== today && day !== today - 1) return null;
  return { best: "low", least: DAILY_LEAST, most: DAILY_MOST, open: day === today || now - today * DAY_MS < DAY_LATE, until: (day + 3) * DAY_MS };
}
/** All lists an account can be in now: it leaves them when it is deleted. */
export const boardsNow = (now: number) => [ENDLESS, ...[dayAt(now), dayAt(now) - 1].map(d => `day-${d}`)];

/** Nothing that comes in is trusted: anything odd becomes null. */
export function readDeed(text: string, kind: BoardKind): Deed | null {
  let m: Partial<Record<keyof Deed, unknown>> | null; try { m = JSON.parse(text); } catch { return null; }
  const hero = HEROES.find(h => h.id === m?.hero)?.id, n = m?.n, level = m?.level; if (!hero || !Number.isInteger(level) || !Number.isInteger(n) || (n as number) < kind.least || (n as number) > kind.most) return null;
  return { hero, level: Math.max(1, Math.min(BALANCE.levelMax, level as number)), n: n as number };
}

export type Kept = Record<string, Deed & { name: string; /** When, in milliseconds: who was first is ahead. */ at: number }>;
/** One list on the server. now is always given, so this has no clock of its own. */
export class Records {
  constructor(private all: Kept = {}) {}
  /** What to write down. */
  get kept() { return this.all; }
  private sorted(best: BoardKind["best"]) { return Object.entries(this.all).sort(([, a], [, b]) => (best === "low" ? a.n - b.n : b.n - a.n) || a.at - b.at); }
  /** True when it is better than what this player had, so it has to be written down. */
  hear(id: string, name: string, d: Deed, best: BoardKind["best"], now: number): boolean {
    const old = this.all[id]; if (old && (best === "low" ? old.n <= d.n : old.n >= d.n)) return false;
    this.all[id] = { ...d, name, at: now }; if (Object.keys(this.all).length > KNOWN) this.all = Object.fromEntries(this.sorted(best).slice(0, KNOWN)); return true;
  }
  forget(id: string): boolean { const had = id in this.all; delete this.all[id]; return had; }
  /** The first places, and the own one. */
  show(id: string, best: BoardKind["best"], now: number): BoardAnswer {
    const list = this.sorted(best), line = (i: number): Line => { const { name, hero, level, n } = list[i]![1]; return { place: i + 1, name, hero, level, n }; }, mine = list.findIndex(([k]) => k === id);
    return { of: list.length, top: list.slice(0, SHOWN).map((_, i) => line(i)), me: mine < 0 ? null : line(mine), now };
  }
}
