import { stageAt } from "../content/deep";
import { BALANCE } from "../content/balance";
import { HEROES, type HeroId } from "../content/heroes";

/* Who has the game open right now. The rules that the page and the server share. */
/** Milliseconds: a page tells that it is there this often; with the list open it asks this often; without a word a player counts as gone after this long. */
export const BEAT = 60_000, LOOK = 15_000, LIVE = 150_000;
/** Most names in one answer, and most players that are remembered. */
export const SHOWN = 50, KNOWN = 1000;
/** The server writes a player down again after this long, or at once when something changed. */
const STALE = 40_000;

/** The stage of a player on a map outside the story, like the dungeon of the day. */
export const ASIDE = -1;
/** What a page tells about its player. stage: the map, ASIDE, or null in the camp. */
export interface Presence { hero: HeroId; level: number; stage: number | null; /** Plays with friends. */ party: boolean }
export interface Other extends Presence { name: string }
/** All the others who are online: how many, and the first of them by name. */
export interface OnlineList { n: number; list: Other[] }
export type Word = { say: "here"; me: Presence } | /** Only looks, and is not on the list. */ { say: "hidden" } | { say: "bye" };

/** Nothing that comes in is trusted: anything odd becomes null. */
export function readWord(text: string): Word | null {
  let m: { say?: unknown; me?: Record<string, unknown> } | null; try { m = JSON.parse(text); } catch { return null; }
  if (m?.say === "hidden" || m?.say === "bye") return { say: m.say }; const me = m?.me; if (m?.say !== "here" || !me || typeof me !== "object") return null;
  const hero = HEROES.find(h => h.id === me.hero)?.id, whole = (x: unknown): x is number => Number.isInteger(x); if (!hero || !whole(me.level) || (me.stage !== null && me.stage !== ASIDE && !(whole(me.stage) && stageAt(me.stage)))) return null;
  return { say: "here", me: { hero, level: Math.max(1, Math.min(BALANCE.levelMax, me.level)), stage: me.stage as number | null, party: me.party === true } };
}

type Seen = Other & { t: number };
/** The list on the server. now is always given, so this has no clock of its own. */
export class Lobby {
  private all: Record<string, Seen>;
  constructor(kept?: Record<string, Seen>) { this.all = kept ?? {}; }
  /** What to write down. */
  get kept() { return this.all; }
  /** Notes what a player said. True when it has to be written down. */
  hear(id: string, name: string, w: Word, now: number): boolean {
    const old = this.all[id]; if (w.say !== "here") { delete this.all[id]; return !!old; }
    const same = !!old && old.name === name && old.hero === w.me.hero && old.level === w.me.level && old.stage === w.me.stage && old.party === w.me.party; if (same && now - old.t < STALE) return false;
    this.all[id] = { name, ...w.me, t: now }; this.tidy(now); return true;
  }
  private tidy(now: number) { this.all = Object.fromEntries(Object.entries(this.all).filter(([, p]) => now - p.t < LIVE).sort((a, b) => b[1].t - a[1].t).slice(0, KNOWN)); }
  others(id: string, now: number): OnlineList {
    const list = Object.entries(this.all).filter(([k, p]) => k !== id && now - p.t < LIVE).map(([, { t: _, ...p }]) => p).sort((a, b) => (a.name < b.name ? -1 : 1));
    return { n: list.length, list: list.slice(0, SHOWN) };
  }
}
