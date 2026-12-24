import { DurableObject } from "cloudflare:workers";
import { passwordFault, readRecovery, SAVE_MAX, type CloudSave } from "../src/net/account";

interface Secret { salt: string; hash: string }
interface Owner { name: string; password: Secret; recovery: Secret; made: number }
/** Hash of the token, and when it was last used. */
type Sessions = Record<string, number>;
interface Tries { n: number; since: number }
type Entry = { token: string; name: string; code?: string };

const DAY = 86_400_000, SESSION_DAYS = 180, SESSIONS_MAX = 10, TRIES_MAX = 10, TRIES_TIME = 15 * 60_000;
/** How far an account can go back, and how long after it was made at the earliest: before that there was no account to sign in to. */
const BACK_DAYS = 29, MADE_TIME = 60_000;
/** Workers allow 100,000 rounds in one call, so the work is done in several calls in a row. */
const CALLS = 6, ROUNDS = 100_000;
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map(x => x.toString(16).padStart(2, "0")).join("");
const bytes = (h: string) => Uint8Array.from(h.match(/../g) ?? [], x => parseInt(x, 16));
const text = (s: string) => new TextEncoder().encode(s);
const random = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
const quick = async (s: string) => hex(await crypto.subtle.digest("SHA-256", text(s)));
async function slow(secret: string, salt: string): Promise<string> {
  let out: Uint8Array<ArrayBuffer> = text(secret.normalize("NFKC"));
  for (let i = 0; i < CALLS; i++) out = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bytes(salt), iterations: ROUNDS }, await crypto.subtle.importKey("raw", out, "PBKDF2", false, ["deriveBits"]), 256));
  return hex(out);
}
const lock = async (secret: string): Promise<Secret> => { const salt = random(16); return { salt, hash: await slow(secret, salt) }; };
const fits = async (secret: string, s: Secret) => crypto.subtle.timingSafeEqual(bytes(await slow(secret, s.salt)), bytes(s.hash));
/** 15 letters and digits that are hard to mix up. */
const newRecovery = () => { const L = "BCDFGHJKLMNPQRSTVWXZ2345679"; return Array.from(crypto.getRandomValues(new Uint32Array(15)), (n, i) => (i && i % 5 === 0 ? "-" : "") + L[n % L.length]).join(""); };

/** One account: who owns it, where it is signed in, and its save. The object is found by the name. Passwords are only kept as a hash. */
export class Account extends DurableObject {
  private get kv() { return this.ctx.storage.kv; }
  private get owner() { return this.kv.get<Owner>("owner"); }

  async create(name: string, password: string): Promise<Entry | "taken" | "bad"> {
    if (passwordFault(password)) return "bad"; if (this.owner) return "taken";
    const code = newRecovery(), owner: Owner = { name, password: await lock(password), recovery: await lock(readRecovery(code)), made: Date.now() }, session = await this.session();
    // someone else may have taken the name during the hashing; from here on nothing waits
    if (this.owner) return "taken";
    this.kv.put("owner", owner); this.kv.put("sessions", { [session.hash]: Date.now() } satisfies Sessions); return { token: session.token, name, code };
  }
  async enter(password: string): Promise<Entry | "wrong" | "wait"> {
    const o = this.owner; if (!o) return "wrong"; if (!this.mayTry("password")) return "wait";
    if (!(await fits(password, o.password))) return "wrong";
    const s = await this.session(); if (this.owner?.password.hash !== o.password.hash) return "wrong";
    this.kv.delete("tries-password"); this.keep(s.hash); return { token: s.token, name: o.name };
  }
  /** Forgotten password: the written code gives a new one. Every device is signed out, and the code is replaced. */
  async recover(given: string, password: string): Promise<Entry | "wrong" | "wait" | "bad"> {
    if (passwordFault(password)) return "bad"; const o = this.owner; if (!o) return "wrong"; if (!this.mayTry("recovery")) return "wait";
    if (!(await fits(readRecovery(given), o.recovery))) return "wrong";
    const code = newRecovery(), next = { password: await lock(password), recovery: await lock(readRecovery(code)) }, s = await this.session(), now = this.owner;
    if (now?.recovery.hash !== o.recovery.hash) return "wrong";
    this.kv.put("owner", { ...now, ...next }); this.kv.put("sessions", { [s.hash]: Date.now() } satisfies Sessions); this.kv.delete("tries-password"); this.kv.delete("tries-recovery");
    return { token: s.token, name: o.name, code };
  }
  async who(token: string): Promise<string | null> {
    const hash = await quick(token), all = this.sessions, used = all[hash]; if (used === undefined || !this.owner) return null;
    if (Date.now() - used > DAY) { all[hash] = Date.now(); this.kv.put("sessions", all); } return this.owner.name;
  }
  async load(token: string): Promise<(CloudSave & { name: string }) | null> { const name = await this.who(token); return name === null ? null : { name, ...this.cloud }; }
  /** Writes only when the page knew the newest save, so two devices never overwrite each other unseen. */
  async write(token: string, rev: number, by: string, save: string): Promise<{ ok: boolean; rev: number; by: string } | "out" | "bad"> {
    if ((await this.who(token)) === null) return "out";
    if (save.length > SAVE_MAX) return "bad"; try { const x: unknown = JSON.parse(save); if (typeof x !== "object" || !x || Array.isArray(x)) return "bad"; } catch { return "bad"; }
    const now = this.cloud; if (now.rev !== rev) return { ok: false, rev: now.rev, by: now.by };
    this.kv.put("save", { rev: rev + 1, by, save } satisfies CloudSave); return { ok: true, rev: rev + 1, by };
  }
  async leave(token: string) { const all = this.sessions; delete all[await quick(token)]; if (this.owner) this.kv.put("sessions", all); }
  async remove(token: string, password: string): Promise<"gone" | "out" | "wrong" | "wait"> {
    if ((await this.who(token)) === null) return "out"; if (!this.mayTry("password")) return "wait";
    const o = this.owner; if (!o) return "out"; if (!(await fits(password, o.password))) return "wrong"; await this.ctx.storage.deleteAll(); return "gone";
  }

  /**
   * Puts everything in this account back to how it was: at a time, or at a mark from an earlier call. Cloudflare keeps 30 days.
   * It happens when the object starts again (restart). Gives the mark that leads back to now.
   */
  async rewind(token: string, password: string, to: number | string): Promise<{ undo: string } | { refused: string } | "out" | "wrong" | "wait" | "bad"> {
    if ((await this.who(token)) === null) return "out"; if (!this.mayTry("password")) return "wait"; const o = this.owner; if (!o) return "out"; if (!(await fits(password, o.password))) return "wrong";
    this.kv.delete("tries-password"); const now = Date.now(); if (typeof to === "number" && !(to > Math.max(o.made + MADE_TIME, now - BACK_DAYS * DAY) && to < now)) return "bad";
    // what Cloudflare says goes to the owner of the account, because its logs are not at hand
    let step = "sync"; const s = this.ctx.storage;
    try { await s.sync(); step = "now"; await s.getCurrentBookmark(); step = "find"; const mark = typeof to === "number" ? await s.getBookmarkForTime(to) : to; step = "restore"; return { undo: await s.onNextSessionRestoreBookmark(mark) }; } catch (error) { console.error(step, error); return { refused: `${step}: ${String(error).slice(0, 300)}` }; }
  }
  restart() { this.ctx.abort("rewind"); }
  /** For the search in the history: marks for these times, without going anywhere. Times without history are left out. now leads back when a search breaks off. */
  async marks(token: string, password: string, times: number[]): Promise<{ now: string; made: number; marks: { at: number; mark: string }[] } | "out" | "wrong" | "wait"> {
    if ((await this.who(token)) === null) return "out"; if (!this.mayTry("password")) return "wait"; const o = this.owner; if (!o) return "out"; if (!(await fits(password, o.password))) return "wrong";
    this.kv.delete("tries-password"); const s = this.ctx.storage; await s.sync(); const now = await s.getCurrentBookmark(), marks: { at: number; mark: string }[] = [], from = Math.max(o.made, Date.now() - BACK_DAYS * DAY);
    for (const at of times) if (at > from && at < Date.now()) try { const mark = await s.getBookmarkForTime(at); if (!marks.some(m => m.mark === mark)) marks.push({ at, mark }); } catch { /* no history there */ }
    return { now, made: o.made, marks };
  }
  /** Only for the Worker, after marks has checked the password: goes to a mark at the next start, and what the save is. */
  async jump(mark: string): Promise<string> { return this.ctx.storage.onNextSessionRestoreBookmark(mark); }
  peek(): string | null { return this.cloud.save; }

  private get cloud(): CloudSave { return this.kv.get<CloudSave>("save") ?? { rev: 0, by: "", save: null }; }
  private get sessions(): Sessions { const old = Date.now() - SESSION_DAYS * DAY; return Object.fromEntries(Object.entries(this.kv.get<Sessions>("sessions") ?? {}).filter(([, t]) => t > old)); }
  private async session() { const token = random(32); return { token, hash: await quick(token) }; }
  private keep(hash: string) { this.kv.put("sessions", Object.fromEntries([...Object.entries(this.sessions), [hash, Date.now()] as const].sort((a, b) => b[1] - a[1]).slice(0, SESSIONS_MAX))); }
  /** Counts before the check, so many tries at once count as well. */
  private mayTry(what: "password" | "recovery"): boolean {
    const now = Date.now(), t = this.kv.get<Tries>(`tries-${what}`), open = t && now - t.since < TRIES_TIME ? t : { n: 0, since: now };
    if (open.n >= TRIES_MAX) return false; this.kv.put(`tries-${what}`, { n: open.n + 1, since: open.since } satisfies Tries); return true;
  }
}
