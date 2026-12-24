import { newProfile, readProfile, type Profile } from "../core/profile";
import { pickSave, type Fault, type MyAccount, type Sync } from "../net/account";
import { findBest, type Moment } from "../net/history";
import { forget, recall, remember } from "./device";

/** Pages without a server behind them (npm run dev, tools/build-page.mjs) cannot have accounts: there the save stays on the device. */
export const ALONE: boolean = import.meta.env.DEV || !!import.meta.env.VITE_ALONE;
/** The save from before accounts; also the only one of a page without a server. */
const LOOSE = "save";
const UPLOAD = 30_000, FIRST = 3_000, KEEPALIVE_MAX = 60_000;
export type Answer = { ok: true; name: string; code?: string } | { ok: false; why: Fault | "net" };
export type Opened = { state: "in"; ask?: { from: "cache" | "loose"; here: Profile; cloud: Profile } } | { state: "out" } | { state: "net" };

const read = (text: string | null): Profile => { try { return readProfile(JSON.parse(text ?? "null")); } catch { return newProfile(); } };
const progress = (text: string) => { const p = read(text); return !!p.hero; };

/** Signing in, and keeping the save on this device and on the server the same. The device always has a copy, so a bad connection never costs progress. */
class Account {
  name = ""; private id = ""; private rev = 0; private by = ""; private readonly page = crypto.getRandomValues(new Uint32Array(3)).join("-");
  private text = ""; private dirty = false; private sending: Promise<void> | null = null; private timer = 0; private lastSent = 0; private stopped = false; private moved = false;
  /** Until the game has taken its journey, it holds an empty one that must never be kept: the page can be hidden while the player still chooses. */
  private taken = false;
  /** The game cannot go on: another device wrote a newer save, or this one was signed out. */
  onStop: (why: "newer" | "out") => void = () => {};
  private get cacheKey() { return `save-${this.id}`; } private get syncKey() { return `sync-${this.id}`; }

  /* ---------- the save ---------- */
  load(): Profile { this.taken = true; return read(ALONE ? recall(LOOSE) || null : this.text || null); }
  store(p: Profile) {
    if (!this.taken) return; const text = JSON.stringify(p); if (ALONE) { remember(LOOSE, text); return; } if (!this.id || text === this.text) return;
    this.set(text, true); this.plan();
  }
  /** Sends what is new at once. True when the server has everything. */
  async flush(leaving = false): Promise<boolean> { if (ALONE) return true; await this.sending; if (this.dirty && !this.stopped) await this.send(leaving); return !this.dirty; }

  private set(text: string, dirty: boolean) { this.text = text; this.dirty = dirty; remember(this.cacheKey, text); this.note(); }
  private note() { remember(this.syncKey, JSON.stringify({ rev: this.rev, by: this.by, dirty: this.dirty } satisfies Sync)); }
  private plan() { if (this.timer || this.sending || this.stopped || !this.dirty) return; this.timer = window.setTimeout(() => { this.timer = 0; void this.send(); }, Math.max(FIRST, this.lastSent + UPLOAD - Date.now())); }
  private send(leaving = false): Promise<void> {
    clearTimeout(this.timer); this.timer = 0; if (this.sending) return this.sending;
    return (this.sending = this.put(leaving).finally(() => { this.sending = null; this.plan(); }));
  }
  private async put(leaving: boolean, again = true): Promise<void> {
    const text = this.text; this.by = this.page; this.lastSent = Date.now(); this.note(); let r: Response, a: { ok: boolean; rev: number; by: string };
    try { r = await fetch(`api/account/save?rev=${this.rev}&by=${this.page}`, { method: "PUT", body: text, keepalive: leaving && new Blob([text]).size < KEEPALIVE_MAX, signal: AbortSignal.timeout(15_000) }); if (r.status === 401) return this.stop("out"); if (!r.ok && r.status !== 409) return; a = await r.json(); } catch { return; }
    if (a.ok) { this.rev = a.rev; this.dirty = this.text !== text; this.note(); if (this.moved) { this.moved = false; forget(LOOSE); } return; }
    // the answer to an earlier try got lost, but it did arrive
    if (a.by === this.page && again) { this.rev = a.rev; return this.put(leaving, false); }
    this.stop("newer");
  }
  private stop(why: "newer" | "out") { if (this.stopped) return; this.stopped = true; this.onStop(why); }

  /* ---------- the account ---------- */
  /** Was somebody signed in on this device before? */
  get known() { return !!recall("account"); }
  /** The save from before accounts, when something happened in it. */
  get loose(): Profile | null { const t = recall(LOOSE); return t && progress(t) ? read(t) : null; }
  /** Opens the account of the cookie. fresh: the player has just signed in. */
  async open(fresh: boolean): Promise<Opened> {
    let me: MyAccount;
    try { const r = await fetch("api/account/save", { signal: AbortSignal.timeout(10_000) }); if (r.status === 401) return { state: "out" }; if (!r.ok) throw 0; me = await r.json(); if (typeof me.id !== "string") throw 0; } catch { return fresh ? { state: "net" } : this.offline(); }
    this.id = me.id; this.name = me.name; remember("account", JSON.stringify({ id: me.id, name: me.name }));
    const held = recall(this.cacheKey) || null, raw = recall(LOOSE), loose = raw && progress(raw) ? raw : null,
      // an empty journey is never offered, and never replaces one in the account: before 0.26.1 a hidden page could leave one here
      cache = held && (progress(held) || !me.save || !progress(me.save)) ? held : null, pick = pickSave(me, cache, this.sync(), loose, fresh);
    this.rev = me.rev; this.by = me.by;
    if (pick.ask) { const here = pick.ask === "cache" ? cache! : loose!; this.choice = { here, cloud: me.save!, loose: pick.ask === "loose" }; return { state: "in", ask: { from: pick.ask, here: read(here), cloud: read(me.save) } }; }
    if (pick.use === "cloud") this.set(me.save!, false); else if (pick.use === "cache") { this.set(cache!, true); this.plan(); } else if (pick.use === "loose") { this.moved = true; this.set(loose!, true); void this.send(); }
    return { state: "in" };
  }
  private choice: { here: string; cloud: string; loose: boolean } | null = null;
  choose(here: boolean) { const c = this.choice!; this.choice = null; if (!here) { this.set(c.cloud, false); return; } this.moved = c.loose; this.set(c.here, true); void this.send(); }
  /** The server does not answer: whoever played here last can go on, and it is sent later. */
  private offline(): Opened {
    let a: { id: string; name: string } | null = null; try { a = JSON.parse(recall("account")); } catch { /* nobody */ } const cache = a?.id ? recall(`save-${a.id}`) : ""; if (!a || !cache) return { state: "net" };
    this.id = a.id; this.name = a.name; const s = this.sync(); this.rev = s?.rev ?? 0; this.by = s?.by ?? ""; this.text = cache; this.dirty = s?.dirty ?? false; this.plan(); return { state: "in" };
  }
  private sync(): Sync | null { try { return JSON.parse(recall(this.syncKey) || "null"); } catch { return null; } }

  private async post(path: string, body: object): Promise<Answer> {
    try { const r = await fetch(`api/account/${path}`, { method: "POST", body: JSON.stringify(body), signal: AbortSignal.timeout(20_000) }), a = await r.json(); return r.ok ? { ok: true, name: a.name, code: a.code } : { ok: false, why: a.why ?? "net" }; } catch { return { ok: false, why: "net" }; }
  }
  create(name: string, password: string) { return this.post("create", { name, password }); }
  enter(name: string, password: string) { return this.post("enter", { name, password }); }
  recover(name: string, code: string, password: string) { return this.post("recover", { name, code, password }); }
  /** Signs out on this device. The copy here only stays when the server does not have everything yet. */
  async leave(): Promise<boolean> { const all = await this.flush(), a = await this.post("leave", {}); if (!a.ok) return false; this.clear(all); /* the form opens on "Sign in" next time */ remember("account", "-"); return true; }
  async remove(password: string): Promise<Answer> { const a = await this.post("remove", { password }); if (a.ok) this.clear(true); return a; }
  /** Looks through the history for the highest level. Nothing changes: the account always comes back to now. */
  async search(password: string, step: (done: number) => void): Promise<Moment | null | Fault | "net"> {
    if (!(await this.flush()) || this.stopped) return "net"; let why: Fault | "net" = "net";
    const ask = async (times: number[]) => {
      try {
        const r = await fetch("api/account/search", { method: "POST", body: JSON.stringify({ password, times }), signal: AbortSignal.timeout(40_000) }), a = await r.json();
        // when the account could not come back, this mark leads there
        if (a.now) remember("undo", a.now); if (!r.ok) { why = a.why ?? "net"; return null; } made = a.made; return a.found as Moment[];
      } catch { return null; }
    };
    let made = 0; const now = Date.now(); if (!(await ask([]))) return why; const best = await findBest(Math.max(made, now - 29 * 86_400_000), now, ask, step); return best === "failed" ? why : best;
  }
  /** Puts the whole account back to how it was at a time (milliseconds), or to a mark that an earlier call gave. Then signs in again, because this device may not have been signed in at that time. */
  async rewind(to: number | string, password: string): Promise<{ ok: true; undo: string; save: Profile } | { ok: false; why: Fault | "net"; undo?: string }> {
    clearTimeout(this.timer); this.stopped = true; await this.sending; let undo: string;
    try { const r = await fetch("api/account/rewind", { method: "POST", body: JSON.stringify({ to, password }), signal: AbortSignal.timeout(20_000) }), a = await r.json(); if (!r.ok) { this.stopped = false; return { ok: false, why: a.why ?? "net" }; } undo = a.undo; } catch { return { ok: false, why: "net" }; }
    // the copy here is the newer journey: it must not come back over the old one
    remember("undo", undo); forget(this.cacheKey); forget(this.syncKey); const a = await this.enter(this.name, password); if (!a.ok) return { ok: false, why: a.why, undo };
    try { const r = await fetch("api/account/save", { signal: AbortSignal.timeout(10_000) }); if (!r.ok) throw 0; return { ok: true, undo, save: read((await r.json() as MyAccount).save) }; } catch { return { ok: false, why: "net", undo }; }
  }
  private clear(copy: boolean) { this.stopped = true; clearTimeout(this.timer); if (copy) { forget(this.cacheKey); forget(this.syncKey); } forget("account"); this.id = ""; }
}
export const account = new Account();
