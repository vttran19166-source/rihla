import { cleanName, NAME_MAX } from "./protocol";

/* What the browser and the server both know about accounts. */
export const NAME_MIN = 3, PASSWORD_MIN = 8, PASSWORD_MAX = 100, SAVE_MAX = 400_000;
/** The same name in capitals or other letter forms is the same account. */
export const accountId = (name: unknown) => cleanName(typeof name === "string" ? name.normalize("NFKC") : "").toLowerCase();
/** What is wrong with a new name, or null. Nothing is changed silently, because the player has to type it again. */
export function nameFault(name: string): string | null {
  const n = name.trim();
  if ([...n].length < NAME_MIN || n.length > NAME_MAX) return `A name has ${NAME_MIN} to ${NAME_MAX} letters.`;
  return cleanName(n) === n.normalize("NFC") && accountId(n).length >= NAME_MIN ? null : "A name has only letters, digits and single spaces.";
}
export const passwordFault = (p: unknown): string | null => (typeof p !== "string" || p.length < PASSWORD_MIN ? `A password has at least ${PASSWORD_MIN} characters.` : p.length > PASSWORD_MAX ? "This password is too long." : null);
/** The code for a forgotten password, as it was written down: spaces, dashes and small letters do not matter. */
export const readRecovery = (x: unknown) => (typeof x === "string" ? x : "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 40);

/** The save on the server. rev goes up with every write; by is the page that wrote it. */
export interface CloudSave { rev: number; by: string; save: string | null }
export interface MyAccount extends CloudSave { id: string; name: string }
export type Fault = "taken" | "wrong" | "wait" | "bad" | "out" | "gone";
/** What this device remembers of the last exchange with the server. dirty: there is progress here that was not sent. */
export interface Sync { rev: number; by: string; dirty: boolean }
export type Pick = { use: "cloud" | "cache" | "loose" | "new"; /** The player has to choose between the save on the server and this one. */ ask?: "cache" | "loose" };
/**
 * Which save counts when an account opens. Progress is never thrown away without asking.
 * cache: this account on this device. loose: a save from before accounts. fresh: the player has just signed in.
 */
export function pickSave(cloud: CloudSave, cache: string | null, sync: Sync | null, loose: string | null, fresh: boolean): Pick {
  if (cloud.save === null) return { use: cache ? "cache" : loose ? "loose" : "new" };
  if (cache && sync?.dirty && cache !== cloud.save) return cloud.rev === sync.rev || cloud.by === sync.by ? { use: "cache" } : { use: "cloud", ask: "cache" };
  return loose && fresh ? { use: "cloud", ask: "loose" } : { use: "cloud" };
}
