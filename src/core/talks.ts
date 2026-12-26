import { BALANCE } from "../content/balance";
import type { Slot } from "../content/items";
import { STOCK_MAX } from "../content/supplies";
import { PEOPLE, TALK, TALK_FROM, TALK_STEPS, TALKS, type Gift, type PersonId, type Reply, type Talk, type TalkStep, type Turn } from "../content/talks";
import { gainXp, xpNeeded } from "./hero";
import { makeItem, type Item } from "./items";
import { heroOf, nextStage, type Profile } from "./profile";
import { shuffle, type Rng } from "./rng";
import { lives, receive } from "./village";
import { answered, meet, wordOf } from "./words";

/** The smith, the trader and the cook are always there; the others come to live in the camp. */
export const isThere = (p: Profile, who: PersonId) => who === "smith" || who === "trader" || who === "cook" || lives(p, who);
/** This person has something to ask, and something to give for it: once after every beaten map. */
export const wantsTalk = (p: Profile, who: PersonId) => isThere(p, who) && !p.village.spoke.includes(who);
export const timesHeld = (p: Profile, t: Talk) => p.talks[t.id] ?? 0;
const beaten = (p: Profile) => Object.values(p.cleared).filter(Boolean).length;
/** How hard the conversations are now: by what the player said about their Arabic, and by the maps that were beaten. */
export const talkStep = (p: Profile): TalkStep => { const n = beaten(p); return TALK_STEPS[TALK_FROM[p.arabic ?? 0]!.filter(x => x <= n).length - 1]!; };
/** The words that an answer is put together from again: its own, and some of the answers that did not fit. */
export function buildFrom(turn: Turn, r: Reply, rng: Rng): { parts: string[]; tiles: string[] } {
  const cut = (s: string) => s.split(" ").map(t => t.replace(/[،؟.!:]+$/, "")), parts = cut(r.ar), own = new Set(parts), others = [...new Set(turn.replies.filter(x => x !== r).flatMap(x => cut(x.ar)))].filter(t => !own.has(t));
  return { parts, tiles: shuffle([...parts, ...shuffle(others, rng).slice(0, 3)], rng) };
}
/** What is talked about next: what was held least, in the order of the list. */
export function nextTalk(p: Profile, who: PersonId): Talk { const step = talkStep(p); return TALKS.filter(t => t.who === who && t.from <= beaten(p) && (t.hard ? step.hard : step.easy)).reduce((a, b) => (timesHeld(p, b) < timesHeld(p, a) ? b : a)); }

/** The answer was given. It counts for its word only when others would not have fitted, at the first go, and without the English. */
export function replied(p: Profile, turn: Turn, r: Reply, clean: boolean) {
  const w = r.fits && r.word ? wordOf(r.word) : undefined; if (!w) return;
  if (clean && turn.replies.some(x => !x.fits)) answered(p, w, true); else meet(p, w);
}

export interface Got { gift: Gift; n: number; /** fix: there was something to repair; otherwise n is scrap. */ slot?: Slot; done?: boolean; item?: Item; /** Levels that were gained. */ up?: number }
/** The conversation is over. Gives what it brought, or null when this person already gave something since the last beaten map. */
export function endTalk(p: Profile, t: Talk, gift: Gift, rng: Rng): Got | null {
  p.talks[t.id] = Math.min(9999, timesHeld(p, t) + 1); if (!wantsTalk(p, t.who)) return null; p.village.spoke.push(t.who); const h = heroOf(p);
  if ("fix" in gift) { const i = h.worn[gift.fix]; if (i?.wear) { delete i.wear; return { gift, n: 0, slot: gift.fix, done: true, item: i }; } p.scrap += TALK.scrap; return { gift, n: TALK.scrap, slot: gift.fix }; }
  if ("item" in gift) { const level = Math.max(1, Math.min(h.level, nextStage(p).level + BALANCE.tierLevels[p.tier]!)), item = makeItem(level, h.id, rng, { slot: gift.item, least: 1 }); if (item.rarity >= 3) item.sealed = true; receive(p, item); return { gift, n: 1, item }; }
  if ("stock" in gift) { p.stock[gift.stock] = Math.min(STOCK_MAX, p.stock[gift.stock] + 1); return { gift, n: 1 }; }
  if (gift.kind === "xp") { const n = h.level >= BALANCE.levelMax ? 0 : Math.round(xpNeeded(h.level) * TALK.xp); return { gift, n, up: n ? gainXp(h, n) : 0 }; }
  const n = gift.kind === "gold" ? TALK.gold + TALK.goldPerLevel * h.level : TALK[gift.kind]; p[gift.kind] += n; return { gift, n };
}

/* ---------- saves ---------- */
export const readTalks = (raw: unknown): Record<string, number> => { const r = (typeof raw === "object" && raw ? raw : {}) as Record<string, unknown>; return Object.fromEntries(TALKS.flatMap(({ id }) => { const n = r[id]; return typeof n === "number" && n >= 1 ? [[id, Math.min(9999, Math.floor(n))]] : []; })); };
export const readSpoke = (raw: unknown): PersonId[] => PEOPLE.map(x => x.id).filter(id => Array.isArray(raw) && raw.includes(id));
