import type { Ail } from "../content/ails";
import { markUrl } from "../render/marks";
import { T } from "../lang";
import { placeName } from "../content/deep";
import { PARTY } from "../content/balance";
import type { Profile } from "../core/profile";
import { Link } from "../net/link";
import { TIMES } from "../net/room";
import { cleanName, CODE_LENGTH, NAME_MAX, readCode, type Member, type ToClient } from "../net/protocol";
import { account, ALONE } from "../platform/account";
import { forget, recall, remember } from "../platform/device";
import { play } from "../platform/sound";
import { heroView } from "../render/rig";
import { Scene } from "../render/scene";
import { esc } from "./dom";
import type { Online } from "./online";
import { tabs } from "./parts";

const NO: Record<Extract<ToClient, { k: "no" }>["why"], string> = { full: `This party already has ${PARTY.max} players.`, none: "There is no party with this code. Check the letters, or start a new one.", old: "There is a newer version of the game. Load the page again, then go back to your party.", idle: "You were away for ten minutes, so the party went on without you.", busy: "The party is busy. Try again in a moment.", moved: "You went on with this party in another window." };
/** Milliseconds: the way back to the last party is offered this long; not twice in this time does the page load itself again. */
const LAST = 2 * 3_600_000, AGAIN = 60_000;
/** Playing together: starting and joining a party, and who is in it. */
export class Party {
  link: Link | null = null; id = 0; members: Member[] = []; /** Is there a server behind this page? */ ready = false; note = ""; code = ""; /** What a friend suggested, until the host decides. */ wish: (Extract<ToClient, { k: "wish" }> & { until: number }) | null = null;
  onMap: (m: Extract<ToClient, { k: "map" }>) => void = () => {}; onMessage: (m: ToClient) => void = () => {}; onChange = () => {}; onEnd: (why: string) => void = () => {}; /** Someone came, left, or is the host now. */ onNews: (text: string, good: boolean) => void = () => {}; /** The page is older than the server. */ onOld: () => void = () => {};
  /** The list of who is online is open instead of the party. */ listing = false; /** Who gets an invitation as soon as there is a party. */ private guests: string[] = [];
  constructor(private profile: () => Profile, readonly online: Online) {}
  /** The code in a link that a friend sent. */
  static invited() { return readCode(new URLSearchParams(location.search).get("party")); }
  /** Remembers that the page loads itself for a new version. False when it just did, so it never goes round in circles. */
  static renew() { try { if (Date.now() - Number(sessionStorage.getItem("rihla-renew") ?? 0) < AGAIN) return false; sessionStorage.setItem("rihla-renew", String(Date.now())); return true; } catch { return false; } }
  /** The page was loaded again for a new version a moment ago. */
  static renewed() { try { return Date.now() - Number(sessionStorage.getItem("rihla-renew") ?? 0) < AGAIN; } catch { return false; } }
  /** The party this device was in a while ago. */
  get last() { try { const x = JSON.parse(recall("party") || "null") as { code: string; t: number } | null; return x && Date.now() - x.t < LAST ? readCode(x.code) : null; } catch { return null; } }
  private mark() { remember("party", JSON.stringify({ code: this.code, t: Date.now() })); }
  /** This player chooses the next map. Alone everyone does. */
  get hosting() { return !this.link || !this.members.length || !!this.members.find(m => m.id === this.id)?.host; }
  get host() { return this.members.find(m => m.host)?.name ?? "The host"; }
  /** A place in words. */
  static place(stage: number | null, stars = 0) { return `${stage === null ? "the camp" : placeName(stage)}${stars ? ` ${T("with {0} ★", stars)}` : ""}`; }
  async look() { try { const r = await fetch("api/party", { signal: AbortSignal.timeout(5000) }); this.ready = r.ok && !!((await r.json()) as { rihla?: number }).rihla; } catch { this.ready = false; } this.onChange(); }
  get name() { return ALONE ? cleanName(recall("name")) : account.name; }
  nameOf(id: number) { return this.members.find(m => m.id === id)?.name ?? "A friend"; }
  get url() { const u = new URL(location.href); u.search = ""; u.hash = ""; u.searchParams.set("party", this.code); return u.href; }

  async begin() {
    this.note = "Making a party…"; this.onChange();
    try { const r = await fetch("api/party", { method: "POST", signal: AbortSignal.timeout(8000) }), code = readCode(((await r.json()) as { code: string }).code); if (!code) throw 0; this.join(code, true); }
    catch { this.guests = []; this.note = "The server did not answer. Try again in a moment."; this.onChange(); }
  }
  join(code: string, create = false) {
    this.link?.stop(); this.code = code; this.id = 0; this.members = []; this.wish = null; this.note = "Connecting…";
    const l = (this.link = new Link(code, this.name || "Traveler", this.profile, create));
    l.onMessage = m => {
      if (l !== this.link) return;
      if (m.k === "welcome") { this.id = m.id; this.note = ""; this.mark(); history.replaceState(null, "", this.url); for (const n of this.guests.splice(0)) this.online.invite(n, this.code); }
      if (m.k === "party") { const before = this.members; this.members = m.members; if (before.length) this.compare(before, m.members); }
      if (m.k === "wish") this.wish = { ...m, until: Date.now() + 40_000 }; if (m.k === "travel" || m.k === "stay" || m.k === "map") this.wish = null;
      if (m.k === "no") { if (m.why === "none") forget("party"); if (m.why === "old" && Party.renew()) { this.onOld(); return; } this.end(NO[m.why]); return; }
      if (m.k === "map") this.onMap(m); else this.onMessage(m); if (m.k !== "s") this.onChange();
    };
    l.onState = s => { if (l !== this.link) return; if (s === "again") this.note = "The connection broke. Trying again…"; if (s === "open") this.note = ""; if (s === "closed") { this.end("The connection could not be made. Check your internet and try again."); return; } this.onChange(); }; this.onChange();
  }
  /** Tells what changed among the friends. */
  private compare(before: Member[], now: Member[]) {
    for (const x of now) { if (x.id === this.id) continue; const b = before.find(b => b.id === x.id); if (!b && x.here) { play("open"); this.onNews(`${x.name} joined`, true); } else if (b && !b.here && x.here) { play("open"); this.onNews(`${x.name} is back`, true); } else if (b?.here && !x.here) this.onNews(`${x.name} is away`, false); }
    for (const b of before) if (b.id !== this.id && !now.some(x => x.id === b.id)) this.onNews(`${b.name} left`, false);
    const was = before.find(b => b.host)?.id, is = now.find(x => x.host); if (is && is.id !== was) this.onNews(is.id === this.id ? "You are the host now. You choose the next map." : `${is.name} is the host now`, true);
  }
  /** Asks someone who is online into this party, or into a new one. */
  invite(name: string) { if (this.link && this.id) { this.online.invite(name, this.code); return; } this.guests.push(name); if (!this.link && this.guests.length === 1) void this.begin(); }
  leave() { this.end(""); }
  private end(why: string) { const l = this.link; if (l && this.members.length) this.mark(); this.link = null; this.id = 0; this.guests = []; this.members = []; this.wish = null; this.note = why; l?.stop(); history.replaceState(null, "", location.pathname); this.onEnd(why); this.onChange(); }

  /* ---------- the window ---------- */
  help() { return `<p>More players meet tougher raiders, and each brings fewer companions. Knocked out? A friend who stands next to you for ${PARTY.helpTime} seconds helps you up. Friends of a lower level are lifted to the level of the map.</p><p>The host chooses the next map and can stop the countdown. Everyone else can suggest a map. When the host leaves or does not react, someone else is the host. The place of a friend who is away stays free for ${TIMES.back / 60} minutes.</p><p>Nobody waits for words: whoever has answered walks on, and whoever is still answering is safe. To give something away, drag it out of your bag: it lies on the ground, and whoever walks over it takes it.</p>${this.online.on ? "<p>Online shows everyone who has the game open. Tap a star to keep someone as a friend, and Invite to ask them into your party. You can hide yourself there; then nobody can invite you.</p>" : ""}`; }
  /** What a friend suggested, for the host, on top of a window. */
  wishView() { const w = this.wish; return w && w.until > Date.now() && this.link && this.hosting && w.by !== this.id ? `<div class="note ask wish"><span><b>${esc(this.nameOf(w.by))}</b> suggests ${Party.place(w.stage, w.stars)}</span><button class="main" data-agree>Go</button><button data-refuse>No</button></div>` : ""; }
  agree() { if (this.wish) this.link?.send({ k: "agree", n: this.wish.n }); }
  view(): string { return this.online.on ? `${tabs("data-side", [["party", "Party"], ["online", `Online${this.online.count ? ` (${this.online.count})` : ""}`]], this.listing ? "online" : "party")}${this.listing ? this.online.view() : this.table()}` : this.table(); }
  private table(): string {
    const name = !ALONE ? `<p>Friends see you as <b>${esc(this.name)}</b>.</p>` : `<label class="field"><span>Your name, as friends see it</span><input id="pname" maxlength="${NAME_MAX}" value="${esc(this.name)}" placeholder="Traveler" autocomplete="off" spellcheck="false"></label>`, note = this.note ? `<p class="hint" role="status">${esc(this.note)}</p>` : "";
    if (!this.link) return `<p class="lead">Play the journey with up to ${PARTY.max} people. Everyone keeps their own hero and finds their own loot.</p>${note}${name}<div class="stack">${this.last ? `<button class="main" data-last>Back to party ${this.last}</button>` : ""}<button class="${this.last ? "" : "main"}" data-begin>Start a party</button></div><h3>Or join a friend</h3><div class="row join"><input id="pcode" maxlength="${CODE_LENGTH + 2}" placeholder="Code" aria-label="Code of the party" autocomplete="off" autocapitalize="characters" spellcheck="false"><button data-join>Join</button></div>`;
    return `${this.wishView()}<p class="lead">Send this code or the link to your friends.</p><p class="code" aria-label="Code">${this.code}</p>${note}<div class="row wide">${"share" in navigator ? '<button class="main" data-share>Send link</button><button data-copy>Copy link</button>' : '<button class="main" data-copy>Copy link</button>'}</div><h3>${this.members.length} of ${PARTY.max} players</h3><div class="mates">${this.members.map(m => `<div style="--c:${Scene.colorOf(m.id)}" class="${m.here ? "" : "gone"}">${heroView(m.look, 100, 104)}<b>${esc(m.name)}${m.id === this.id ? ` ${T("(you)")}` : ""}</b><span>${m.here ? `Level ${m.level}` : "Away"}</span>${m.host ? "<em>Host</em>" : this.hosting && m.here ? `<button data-make="${m.id}" aria-label="Make ${esc(m.name)} the host">Make host</button>` : ""}</div>`).join("")}</div><p class="small">${this.hosting ? "You choose the next map at the gate in the camp." : `${esc(this.host)} chooses the next map. You can suggest one at the gate in the camp.`}</p><div class="row"><button data-exit>Leave party</button></div>`;
  }
  wire(root: HTMLElement) {
    const on = (sel: string, run: (b: HTMLElement) => void) => root.querySelectorAll<HTMLElement>(sel).forEach(b => (b.onclick = () => run(b))), name = root.querySelector<HTMLInputElement>("#pname"), code = root.querySelector<HTMLInputElement>("#pcode");
    const keep = () => { if (name) remember("name", cleanName(name.value)); }, go = () => { keep(); const c = readCode(code!.value); if (!c) { play("no"); this.note = `A code has ${CODE_LENGTH} letters and digits.`; this.onChange(); return; } play("click"); this.join(c); };
    on("[data-side]", b => { play("click"); this.listing = b.dataset.side === "online"; if (this.listing) this.online.now(); this.onChange(); });
    this.online.wire(root);
    if (name) name.onchange = keep; if (code) code.onkeydown = e => { if (e.key === "Enter") go(); };
    on("[data-begin]", () => { keep(); play("click"); void this.begin(); }); on("[data-join]", go); on("[data-last]", () => { const c = this.last; keep(); play("click"); if (c) this.join(c); else this.onChange(); }); on("[data-make]", b => { play("click"); this.link?.send({ k: "host", id: Number(b.dataset.make) }); });
    on("[data-share]", () => { play("click"); void navigator.share({ title: "Rihla", text: `Play Rihla with me. The code of the party is ${this.code}.`, url: this.url }).catch(() => { /* closed again */ }); }); on("[data-exit]", () => { play("click"); this.leave(); });
    on("[data-copy]", b => { const done = (ok: boolean) => { b.textContent = ok ? "Copied" : this.url; }; navigator.clipboard ? navigator.clipboard.writeText(this.url).then(() => done(true), () => done(false)) : done(false); play("pick"); });
  }
}
/** The friends in the corner of the screen: name, health, and who is down. */
/** One sign for each, and the name of it when there is only one. */
export const ailSigns = (list: Ail[]) => list.map(a => `<img src="${markUrl(`ail${a.id}`)}" alt="${a.name}">`).join("") + (list.length === 1 ? `<b style="color:${list[0]!.color}">${list[0]!.name}</b>` : "");
export function paintMates(box: HTMLElement, list: { id: number; name: string; part: number; down: number; away: boolean; ails: Ail[] }[]) {
  const key = list.map(m => m.id + m.name).join("|"); if (box.dataset.key !== key) { box.dataset.key = key; box.innerHTML = list.map(m => `<div style="--c:${Scene.colorOf(m.id)}"><b>${esc(m.name)}</b><i class="bar"><u></u></i><span class="ails" role="status"></span></div>`).join(""); }
  list.forEach((m, i) => { const e = box.children[i] as HTMLElement; e.className = m.away ? "gone" : m.down ? "down" : ""; const signs = e.querySelector<HTMLElement>(".ails")!, ill = m.away || m.down ? "" : m.ails.map(a => a.id).join(); if ((signs.dataset.ill ?? "") !== ill) { signs.dataset.ill = ill; signs.innerHTML = ill ? ailSigns(m.ails) : ""; } (e.querySelector("u") as HTMLElement).style.width = `${100 * Math.max(0, Math.min(1, m.part))}%`; });
}
