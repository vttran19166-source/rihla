import type { Profile } from "./profile";

/** Every map can be tried this often on one day, won or lost, on all difficulties together. */
export const PLAYS = 5;
/** day: the number of the day where the player is. */
export const playsLeft = (p: Profile, stage: string, day: number) => Math.max(0, PLAYS - (p.plays.day === day ? p.plays.n[stage] ?? 0 : 0));
/** Counts a try when a map begins. */
export function countPlay(p: Profile, stage: string, day: number) { if (p.plays.day !== day) p.plays = { day, n: {} }; p.plays.n[stage] = Math.min(PLAYS, (p.plays.n[stage] ?? 0) + 1); }
export const DAY_MS = 86_400_000;
/** The number of the day at a moment, for a clock that is offset minutes behind UTC (Date.getTimezoneOffset). */
export const dayOf = (ms: number, offset: number) => Math.floor((ms - offset * 60_000) / DAY_MS);
/** The number of the day in UTC: it changes for everyone at the same moment. */
export const dayAt = (ms: number) => dayOf(ms, 0);
