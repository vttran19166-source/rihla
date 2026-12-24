import { STAGES } from "../content/acts";
import { BALANCE } from "../content/balance";
import { gainXp, xpNeeded } from "./hero";
import type { GameEvent } from "./game";
import { heroOf, type Profile } from "./profile";
import type { Rng } from "./rng";

/** Work on the notice board: something to do on maps that were already beaten, for good pay. Three hang there at a time. */
export type BountyKind = "raiders" | "strong" | "chests" | "again" | "words";
export interface Bounty { kind: BountyKind; have: number; need: number; /** Only for "again": the map. */ stage?: string; level: number }
export const BOUNTIES = 3;
export const BOUNTY_KINDS: Record<BountyKind, { ar: string; text: (b: Bounty) => string }> = {
  raiders: { ar: "اِهْزِمِ اللُّصُوص", text: b => `Defeat ${b.need} raiders` },
  strong: { ar: "اِهْزِمِ الْأَقْوِيَاء", text: b => `Defeat ${b.need} captains or raiders with a name` },
  chests: { ar: "اِفْتَحِ الصَّنَادِيق", text: b => `Open ${b.need} chests` },
  again: { ar: "عُدْ إِلَى الْمَكَان", text: b => `Beat ${STAGES.find(s => s.id === b.stage)?.name ?? "a map"} again` },
  words: { ar: "تَعَلَّمِ الْكَلِمَات", text: b => `Answer ${b.need} Arabic words right` },
};
const KINDS = Object.keys(BOUNTY_KINDS) as BountyKind[];
function make(p: Profile, rng: Rng): Bounty {
  const beaten = STAGES.filter(s => p.cleared[s.id]), kinds = KINDS.filter(k => !p.bounties.some(b => b.kind === k) && (k !== "again" || beaten.length)), kind = kinds[Math.floor(rng() * kinds.length)]!, level = heroOf(p).level;
  const need = { raiders: 60 + 10 * Math.floor(rng() * 4), strong: 5 + Math.floor(rng() * 4), chests: 4 + Math.floor(rng() * 3), again: 1, words: 10 + Math.floor(rng() * 6) }[kind];
  // one of the last maps, so the work is worth something
  return { kind, have: 0, need, level, ...(kind === "again" ? { stage: beaten[Math.max(0, beaten.length - 1 - Math.floor(rng() * 4))]!.id } : {}) };
}
/** Hangs up new work where there is room. */
export function fillBoard(p: Profile, rng: Rng) { while (p.bounties.length < BOUNTIES) p.bounties.push(make(p, rng)); }
export const bountyDone = (b: Bounty) => b.have >= b.need;
/** Pay: a good part of a level, gold and herbs. */
export const bountyPay = (b: Bounty) => ({ xp: Math.round(xpNeeded(b.level) * (b.kind === "words" ? 0.18 : 0.28)), gold: Math.round(40 + b.level * 14), herbs: 10 + Math.floor(b.level / 5) });
/** Takes the pay of finished work. Gives how many levels were gained, or -1. */
export function claim(p: Profile, at: number, rng: Rng): number {
  const b = p.bounties[at]; if (!b || !bountyDone(b)) return -1;
  const pay = bountyPay(b); p.bounties.splice(at, 1); p.gold += pay.gold; p.herbs += pay.herbs; const up = gainXp(heroOf(p), pay.xp); fillBoard(p, rng); return up;
}
const count = (p: Profile, kind: BountyKind, n = 1) => { for (const b of p.bounties) if (b.kind === kind) b.have = Math.min(b.need, b.have + n); };
export const countWord = (p: Profile) => count(p, "words");
/** Everything that happened on a map passes here once: work on the board, and practice with skills. me: the number of this player. */
export function track(p: Profile, e: GameEvent, stage: string | null, me = 1) {
  if (!stage) return;
  if (e.k === "defeat") { count(p, "raiders"); if (e.big) count(p, "strong"); }
  else if (e.k === "open" && (e.type === "chest" || e.type === "wordchest" || e.type === "pick")) count(p, "chests");
  else if (e.k === "finish") { for (const b of p.bounties) if (b.kind === "again" && b.stage === stage) b.have = 1; }
  else if (e.k === "cast" && e.p === me && e.skill.cost) { const h = heroOf(p); h.practice[e.skill.id] = Math.min(BALANCE.practice.at(-1)!, (h.practice[e.skill.id] ?? 0) + 1); }
}
