import { T } from "../lang";
import type { Profile } from "../core/profile";
import { isFriend, toggleFriend } from "../core/friends";
import { newHero } from "../core/hero";
import { dressed } from "../core/look";
import { heroById } from "../content/heroes";
import { placeName } from "../content/deep";
import { AGAIN, BEAT, INVITE, LIVE, LOOK, PING, type FromLobby, type OnlineList, type Other, type Presence, type ToLobby } from "../net/online";
import { ALONE } from "../platform/account";
import { play } from "../platform/sound";
import { heroView } from "../render/rig";
import { esc, icon } from "./dom";

/** Milliseconds between two looks at the clock; the longest pause before connecting again. */
const TICK = 2000, SLOW = 60_000;
export interface Invitation { from: string; code: string; until: number }
/** The line to the server that tells who is online, and brings invitations. Only a page that is on the screen counts as online. */
export class Online {
  private found: OnlineList | null = null; private socket: WebSocket | null = null; private open = false; private tries = 0; private next = 0; private failed = false; private stopped = ALONE;
  private told = ""; private asked = -Infinity; private pinged = 0; private heard = 0; /** When a player was invited from here. */ private sent = new Map<string, number>(); private box: HTMLElement | null = null;
  /** The newest invitation that waits for an answer. */ invitation: Invitation | null = null;
  /** The list or its number changed. */ onChange = () => {}; onNews: (text: string) => void = () => {}; /** The list is on the screen. */ looking = () => false; /** The own friends changed. */ onFriends = () => {};
  /** Asks someone into the party, and makes one first when there is none. */ onInvite: (name: string) => void = () => {}; /** Who is in the own party, and whether there is no place left. */ mates: () => { names: string[]; full: boolean } = () => ({ names: [], full: false });
  /** me: what to tell, or null before the first journey. */
  constructor(private profile: () => Profile, private me: () => Presence | null) {
    if (ALONE) return; setInterval(() => this.tick(), TICK); const now = () => { this.next = 0; this.tick(); };
    document.addEventListener("visibilitychange", now); addEventListener("pageshow", now); addEventListener("online", now); addEventListener("pagehide", () => this.drop());
  }
  /** Is there a server that knows? */ get on() { return !ALONE; }
  get count() { return this.found?.n ?? 0; }
  stop() { this.stopped = true; this.drop(); }
  /** Asks at once, as when the list opens. */
  now() { this.asked = -Infinity; this.tick(); }
  private say(m: ToLobby) { if (this.open) this.socket!.send(JSON.stringify(m)); }
  private drop() { const w = this.socket; this.socket = null; this.open = false; try { w?.close(1000, "bye"); } catch { /* already gone */ } }
  private tick() {
    if (this.invitation && Date.now() > this.invitation.until) this.invitation = null;
    if (this.stopped || document.hidden) return; const me = this.me(), t = performance.now(); if (!me) return;
    if (!this.socket) { if (t >= this.next) this.connect(); return; } if (!this.open) return;
    // the page may have slept, so silence only counts after a ping of this page
    if (this.pinged > this.heard && t - this.pinged > PING / 2) { this.broke(); return; }
    if (t - this.pinged > PING) { this.pinged = t; this.socket.send("ping"); }
    const word: ToLobby = this.profile().seen ? { k: "here", me } : { k: "hidden" }, text = JSON.stringify(word); if (text !== this.told) { this.told = text; this.say(word); }
    if (t - this.asked >= (this.looking() ? LOOK : BEAT)) { this.asked = t; this.say({ k: "list", friends: this.profile().friends }); }
  }
  private connect() {
    const url = new URL("api/online", location.href); url.protocol = url.protocol === "https:" ? "wss:" : "ws:"; const w = (this.socket = new WebSocket(url)), late = setTimeout(() => { if (w === this.socket && !this.open) this.broke(); }, 8000);
    w.onopen = () => { clearTimeout(late); if (w !== this.socket) return; this.open = true; this.told = ""; this.asked = -Infinity; this.pinged = this.heard = performance.now(); this.tick(); };
    w.onmessage = e => { if (w !== this.socket) return; this.heard = performance.now(); if (e.data === "pong") return; this.tries = 0; let m: FromLobby; try { m = JSON.parse(e.data as string); } catch { return; } this.take(m); };
    w.onclose = () => { clearTimeout(late); if (w === this.socket) this.broke(); };
  }
  /** After an update of the game everyone comes back at the same time, so the pause has some chance in it. */
  private broke() {
    this.drop(); this.tries++; this.next = performance.now() + Math.min(SLOW, 1000 * 2 ** this.tries) * (0.5 + Math.random() / 2);
    if (this.tries > 1 && (!this.found || performance.now() - this.heard > LIVE) && !this.failed) { this.found = null; this.failed = true; this.onChange(); }
  }
  private take(m: FromLobby) {
    if (m.k === "list") { const same = !this.failed && JSON.stringify(this.found) === JSON.stringify({ n: m.n, list: m.list }); this.found = { n: m.n, list: m.list }; this.failed = false; if (!same) this.onChange(); }
    if (m.k === "invite" && !this.mates().names.includes(m.from)) { this.invitation = { from: m.from, code: m.code, until: Date.now() + INVITE }; play("open"); }
    if (m.k === "sent") { if (!m.ok) { this.sent.delete(m.to); this.onChange(); } this.onNews(m.ok ? `${m.to} got your invitation` : `${m.to} cannot be invited right now`); }
  }

  /* ---------- invitations ---------- */
  invite(name: string, code: string) { if (this.open) this.say({ k: "invite", to: name, code }); else { this.sent.delete(name); this.onNews("There is no connection right now. Try again in a moment."); this.onChange(); } }
  /** The invitation on top of the screen. free: nothing else asks for an answer. */
  show(root: HTMLElement, free: boolean, leaves: boolean, join: (code: string) => void) {
    const v = free ? this.invitation : null, key = v ? `${v.from}|${v.code}|${leaves}` : ""; this.box ??= root.appendChild(Object.assign(document.createElement("div"), { className: "invited", hidden: true })); const b = this.box; if ((b.dataset.key ?? "") === key) return; b.dataset.key = key; b.hidden = !v; if (!v) { b.innerHTML = ""; return; }
    b.setAttribute("role", "status"); b.innerHTML = `<span><b>${esc(v.from)}</b> invites you to a party${leaves ? "<small>You leave this map and keep your loot.</small>" : ""}</span><button class="main" data-yes>Join</button><button data-no>No</button>`;
    b.querySelector<HTMLElement>("[data-yes]")!.onclick = () => { play("click"); this.invitation = null; join(v.code); }; b.querySelector<HTMLElement>("[data-no]")!.onclick = () => { play("click"); this.invitation = null; this.say({ k: "no", to: v.from }); };
  }

  /* ---------- the window ---------- */
  private row(name: string, o: Other | null, mates: { names: string[]; full: boolean }) {
    const friend = isFriend(this.profile().friends, name), n = esc(name), waits = performance.now() - (this.sent.get(name) ?? -AGAIN) < AGAIN;
    const act = !o ? "" : mates.names.includes(name) ? "<em>In your party</em>" : `<button data-invite="${n}" ${waits || mates.full ? "disabled" : ""} aria-label="Invite ${n}">${waits ? "Invited" : "Invite"}</button>`;
    return `<li class="${o ? "" : "off"}">${o ? heroView(dressed(newHero(o.hero)), 48, 48, "face") : `<i>${icon("party")}</i>`}<div><b>${n}</b><span>${o ? `${heroById(o.hero).name}, level ${o.level}` : "Not online"}</span>${o ? `<span>${o.stage === null ? "In the camp" : placeName(o.stage)}${o.party && !mates.names.includes(name) ? ` · ${T("party")}` : ""}</span>` : ""}</div>${act}<button class="star" data-friend="${n}" aria-pressed="${friend}" aria-label="${n} is a friend">${icon("star")}</button></li>`;
  }
  /** The part that changes while the window is open. */
  list(): string {
    const f = this.found; if (!f) return `<p class="hint" role="status">${this.failed ? "The server did not answer. Trying again…" : "Looking who is online…"}</p>`;
    const mine = this.profile().friends, mates = this.mates(), near = f.list.filter(o => isFriend(mine, o.name)), rest = f.list.filter(o => !near.includes(o)), names = near.map(o => o.name), away = mine.filter(n => !isFriend(names, n)).sort(), me = this.me();
    const part = (title: string, rows: string[]) => (rows.length ? `<h3>${title}</h3><ul class="folk">${rows.join("")}</ul>` : "");
    return `${!f.n ? '<p class="hint" role="status">Nobody else is online right now.</p>' : me && me.stage !== null && !me.party ? '<p class="small">Inviting someone starts a party and takes you back to camp. You keep your loot.</p>' : ""}${mates.full ? '<p class="small">Your party is full.</p>' : ""}${part("Friends", [...near.map(o => this.row(o.name, o, mates)), ...away.map(n => this.row(n, null, mates))])}${part(mine.length ? "Other players" : "Online now", rest.map(o => this.row(o.name, o, mates)))}${f.n > f.list.length ? `<p class="small">And ${f.n - f.list.length} more.</p>` : ""}${f.n && !mine.length ? '<p class="small">Tap a star to keep someone as a friend.</p>' : ""}`;
  }
  view(): string { return `<div data-list>${this.list()}</div><button class="switch" data-seen role="switch" aria-checked="${this.profile().seen}"><span>Others can see that I am online</span><i></i></button>`; }
  /** The list is written anew all the time, so the box around it listens. */
  wire(root: HTMLElement) {
    const box = root.querySelector<HTMLElement>("[data-list]"); if (!box) return;
    box.onclick = e => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b || b.disabled) return; const { friend, invite } = b.dataset;
      if (friend) { const ok = toggleFriend(this.profile(), friend); play(ok ? "pick" : "no"); if (ok) this.onFriends(); else this.onNews("Your list of friends is full."); this.now(); }
      if (invite) { play("click"); this.sent.set(invite, performance.now()); setTimeout(() => this.onChange(), AGAIN + 50); this.onInvite(invite); } this.onChange();
    };
  }
}
