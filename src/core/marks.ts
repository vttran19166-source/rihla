import type { WeaponId } from "../content/weapons";
import type { Area, FoeState } from "./game";

/** What slows a raider, when that can be seen: a rope around its feet, sand and smoke, or something sharp in its way. Every slowed raider turns blue, whatever the reason. The rules treat all of them the same. */
export const SLOWS = ["", "rope", "sand", "pin"] as const;
export type SlowBy = (typeof SLOWS)[number];
export const slowOfArm = (arm: WeaponId): SlowBy => (arm === "knives" ? "pin" : arm === "dart" || arm === "net" ? "rope" : "");
export const slowOfArea = (look: Area["look"]): SlowBy => (look === "rain" ? "pin" : look === "bees" ? "" : look === "net" ? "rope" : "sand");

/** Everything the weapons left on a raider, as one number: friends in a party see the same. */
export const packMarks = (f: FoeState) => Number(f.burnTime > 0) | (f.slow > 0 ? SLOWS.indexOf(f.slowBy) << 1 : 0) | (f.cutTime > 0 ? f.cuts << 4 : 0) | (f.crackTime > 0 ? f.crack << 7 : 0) | (Number(f.tied > 0) << 9) | (Number(f.soft > 0) << 10) | (Number(f.nailed > 0) << 11) | (f.pins << 12) | ((f.weakTime > 0 ? f.weak : 0) << 15);
/** The other way round, for the copy of the game that only shows it: the seconds are not known there. */
export function readMarks(f: FoeState, n: number) {
  f.burnTime = n & 1; f.slowBy = SLOWS[(n >> 1) & 7] ?? ""; f.cuts = (n >> 4) & 7; f.cutTime = f.cuts ? 1 : 0; f.crack = (n >> 7) & 3; f.crackTime = f.crack ? 1 : 0; f.tied = (n >> 9) & 1; f.soft = (n >> 10) & 1; f.nailed = (n >> 11) & 1; f.pins = (n >> 12) & 7; f.weak = (n >> 15) & 7; f.weakTime = f.weak ? 1 : 0;
}
