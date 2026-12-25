import { stageAt } from "../content/deep";
import { BALANCE } from "../content/balance";
import { HEROES, type HeroId } from "../content/heroes";
import { FRIENDS_MAX } from "../core/friends";
import { accountId } from "./account";
import { cleanName, readCode } from "./protocol";

/* Who has the game open right now, and invitations. The rules that the page and the server share. */
/** Milliseconds: a page says "ping" this often; without one a player counts as gone after this long; the page asks for the list this often, and more often with the list open; an invitation can be answered this long. */
export const PING = 25_000, LIVE = 90_000, BEAT = 60_000, LOOK = 15_000, INVITE = 60_000;
/** Milliseconds: the same friend can be invited again; who said no hears nothing more from that player. */
export const AGAIN = 30_000, MUTE = 15 * 60_000;
/** Most names in one answer; most open pages of one account; how many others a page remembers for AGAIN and MUTE. */
export const SHOWN = 50, PAGES = 4, NOTES = 20;

/** The stage of a player on a map outside the story, like the dungeon of the day. */
export const ASIDE = -1;
/** What a page tells about its player. stage: the map, ASIDE, or null in the camp. */
export interface Presence { hero: HeroId; level: number; stage: number | null; /** Plays with friends. */ party: boolean }
export interface Other extends Presence { name: string }
/** All the others who are online: how many, and the first of them, friends before the rest. */
export interface OnlineList { n: number; list: Other[] }
export type ToLobby = { k: "here"; me: Presence } | /** Only looks, and is not on the list. */ { k: "hidden" } | { k: "list"; friends: string[] } | { k: "invite"; to: string; code: string } | /** No to an invitation. */ { k: "no"; to: string };
export type FromLobby = ({ k: "list" } & OnlineList) | { k: "invite"; from: string; code: string } | /** Did the invitation arrive? */ { k: "sent"; to: string; ok: boolean };

const text = (x: unknown) => (typeof x === "string" ? cleanName(x) : "");
/** Nothing that comes in is trusted: anything odd becomes null. */
export function readLobby(raw: unknown): ToLobby | null {
  if (typeof raw !== "string" || raw.length > 4000) return null; let m: Record<string, unknown> | null; try { m = JSON.parse(raw); } catch { return null; }
  switch (m?.k) {
    case "hidden": return { k: "hidden" };
    case "here": {
      const me = m.me as Record<string, unknown> | null, whole = (x: unknown): x is number => Number.isInteger(x); if (!me || typeof me !== "object") return null;
      const hero = HEROES.find(h => h.id === me.hero)?.id; if (!hero || !whole(me.level) || (me.stage !== null && me.stage !== ASIDE && !(whole(me.stage) && stageAt(me.stage)))) return null;
      return { k: "here", me: { hero, level: Math.max(1, Math.min(BALANCE.levelMax, me.level)), stage: me.stage as number | null, party: me.party === true } };
    }
    case "list": return { k: "list", friends: (Array.isArray(m.friends) ? m.friends : []).slice(0, FRIENDS_MAX).map(text).filter(Boolean) };
    case "invite": { const to = text(m.to), code = readCode(m.code); return to && code ? { k: "invite", to, code } : null; }
    case "no": { const to = text(m.to); return to ? { k: "no", to } : null; }
    default: return null;
  }
}

/** One open page, as the server knows it. me: null while hidden or before the first word. t: the last sign of life. */
export interface Guest { id: string; name: string; me: Presence | null; t: number; /** Whom this player invited, and to whom they said no, with the time. */ asked: Record<string, number>; muted: Record<string, number> }
export const newGuest = (name: string, now: number): Guest => ({ id: accountId(name), name, me: null, t: now, asked: {}, muted: {} });
export const alive = (g: Guest, now: number) => now - g.t < LIVE;
/** The others who can be seen, each account once. */
export function othersOf(all: Guest[], id: string, friends: string[], now: number): OnlineList {
  const best = new Map<string, Guest>(); for (const g of all) if (g.id !== id && g.me && alive(g, now) && !((best.get(g.id)?.t ?? -1) > g.t)) best.set(g.id, g);
  const near = new Set(friends.map(accountId)), list = [...best.values()].sort((a, b) => Number(near.has(b.id)) - Number(near.has(a.id)) || (a.name < b.name ? -1 : 1));
  return { n: list.length, list: list.slice(0, SHOWN).map(g => ({ name: g.name, ...g.me! })) };
}
const note = (notes: Record<string, number>, id: string, now: number) => Object.fromEntries([[id, now] as const, ...Object.entries(notes).filter(([k]) => k !== id)].slice(0, NOTES));
/** The pages that an invitation goes to, none when it may not be sent. Who hides, or said no a moment ago, is not disturbed, and the sender is not told why. */
export function inviteTo(all: Guest[], from: Guest, to: string, now: number): Guest[] {
  const id = accountId(to), pages = all.filter(g => g.id === id && g.me && alive(g, now)); if (id === from.id || !pages.length || now - (from.asked[id] ?? -AGAIN) < AGAIN) return [];
  from.asked = note(from.asked, id, now); return pages.some(g => now - (g.muted[from.id] ?? -MUTE) < MUTE) ? [] : pages;
}
export const sayNo = (g: Guest, to: string, now: number) => { g.muted = note(g.muted, accountId(to), now); };
