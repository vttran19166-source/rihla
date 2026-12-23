import { PARTY } from "../content/balance";
import type { Profile } from "../core/profile";
import { Link } from "../net/link";
import { cleanName, CODE_LENGTH, NAME_MAX, readCode, type Member, type ToClient } from "../net/protocol";
import { account, ALONE } from "../platform/account";
import { recall, remember } from "../platform/device";
import { play } from "../platform/sound";
import { heroView } from "../render/rig";
import { Scene } from "../render/scene";
import { esc } from "./dom";

const NO: Record<Extract<ToClient, { k: "no" }>["why"], string> = { full: `This party already has ${PARTY.max} players.`, none: "There is no party with this code. Check the letters, or start a new one.", old: "There is a newer version of the game. Load the page again to play together.", idle: "You were away for ten minutes, so the party went on without you.", busy: "The party is busy. Try again in a moment." };
/** Playing together: starting and joining a party, and who is in it. */
export class Party {
  link: Link | null = null; id = 0; members: Member[] = []; /** Is there a server behind this page? */ ready = false; note = ""; private code = "";
  onMap: (m: Extract<ToClient, { k: "map" }>) => void = () => {}; onMessage: (m: ToClient) => void = () => {}; onChange = () => {}; onEnd: (why: string) => void = () => {};
  constructor(private profile: () => Profile) {}
  /** The code in a link that a friend sent. */
  static invited() { return readCode(new URLSearchParams(location.search).get("party")); }
  async look() { try { const r = await fetch("api/party", { signal: AbortSignal.timeout(5000) }); this.ready = r.ok && !!((await r.json()) as { rihla?: number }).rihla; } catch { this.ready = false; } this.onChange(); }
  get name() { return ALONE ? cleanName(recall("name")) : account.name; }
  nameOf(id: number) { return this.members.find(m => m.id === id)?.name ?? "A friend"; }
  get url() { const u = new URL(location.href); u.search = ""; u.hash = ""; u.searchParams.set("party", this.code); return u.href; }

  async begin() {
    this.note = "Making a party…"; this.onChange();
    try { const r = await fetch("api/party", { method: "POST", signal: AbortSignal.timeout(8000) }), code = readCode(((await r.json()) as { code: string }).code); if (!code) throw 0; this.join(code, true); }
    catch { this.note = "The server did not answer. Try again in a moment."; this.onChange(); }
  }
  join(code: string, create = false) {
    this.link?.stop(); this.code = code; this.members = []; this.note = "Connecting…";
    const l = (this.link = new Link(code, this.name || "Traveler", this.profile, create));
    l.onMessage = m => {
      if (l !== this.link) return;
      if (m.k === "welcome") { this.id = m.id; this.note = ""; history.replaceState(null, "", this.url); }
      if (m.k === "party") { const before = this.members; this.members = m.members; for (const x of m.members) if (x.id !== this.id && x.here && before.length && !before.some(b => b.id === x.id && b.here)) play("open"); }
      if (m.k === "no") { this.end(NO[m.why]); return; }
      if (m.k === "map") this.onMap(m); else this.onMessage(m); if (m.k !== "s") this.onChange();
    };
    l.onState = s => { if (l !== this.link) return; if (s === "again") this.note = "The connection broke. Trying again…"; if (s === "closed") { this.end("The connection could not be made. Check your internet and try again."); return; } this.onChange(); }; this.onChange();
  }
  leave() { this.end(""); }
  private end(why: string) { const l = this.link; this.link = null; this.members = []; this.note = why; l?.stop(); history.replaceState(null, "", location.pathname); this.onEnd(why); this.onChange(); }

  /* ---------- the window ---------- */
  view(): string {
    const name = !ALONE ? `<p>Friends see you as <b>${esc(this.name)}</b>.</p>` : `<label class="field"><span>Your name, as friends see it</span><input id="pname" maxlength="${NAME_MAX}" value="${esc(this.name)}" placeholder="Traveler" autocomplete="off" spellcheck="false"></label>`, note = this.note ? `<p class="hint" role="status">${esc(this.note)}</p>` : "";
    if (!this.link) return `<p class="lead">Play the journey with up to ${PARTY.max} people. Everyone keeps their own hero and finds their own loot.</p>${note}${name}<div class="stack"><button class="main" data-begin>Start a party</button></div><h3>Or join a friend</h3><div class="row join"><input id="pcode" maxlength="${CODE_LENGTH + 2}" placeholder="Code" aria-label="Code of the party" autocomplete="off" autocapitalize="characters" spellcheck="false"><button data-join>Join</button></div>
      <h3>How it works</h3><p>More players meet tougher raiders, and each brings fewer companions. Knocked out? A friend who stands next to you for ${PARTY.helpTime} seconds helps you up. Friends of a lower level are lifted to the level of the map.</p><p>Chests and the next map wait until everyone has answered their words. To give something away, drag it out of your bag: it lies on the ground, and whoever walks over it takes it.</p>`;
    return `<p class="lead">Send this code or the link to your friends.</p><p class="code" aria-label="Code">${this.code}</p>${note}<div class="row"><button class="main" data-copy>Copy link</button><button data-exit>Leave party</button></div><h3>${this.members.length} of ${PARTY.max} players</h3><div class="mates">${this.members.map(m => `<div style="--c:${Scene.colorOf(m.id)}" class="${m.here ? "" : "gone"}">${heroView(m.look, 100, 104)}<b>${esc(m.name)}${m.id === this.id ? " (you)" : ""}</b><span>${m.here ? `Level ${m.level}` : "Connecting…"}</span></div>`).join("")}</div><p class="small">Anyone can choose the next map at the gate in the camp. The others get a few seconds to say wait.</p>`;
  }
  wire(root: HTMLElement) {
    const on = (sel: string, run: (b: HTMLElement) => void) => root.querySelectorAll<HTMLElement>(sel).forEach(b => (b.onclick = () => run(b))), name = root.querySelector<HTMLInputElement>("#pname"), code = root.querySelector<HTMLInputElement>("#pcode");
    const keep = () => { if (name) remember("name", cleanName(name.value)); }, go = () => { keep(); const c = readCode(code!.value); if (!c) { play("no"); this.note = `A code has ${CODE_LENGTH} letters and digits.`; this.onChange(); return; } play("click"); this.join(c); };
    if (name) name.onchange = keep; if (code) code.onkeydown = e => { if (e.key === "Enter") go(); };
    on("[data-begin]", () => { keep(); play("click"); void this.begin(); }); on("[data-join]", go); on("[data-exit]", () => { play("click"); this.leave(); });
    on("[data-copy]", b => { const done = (ok: boolean) => { b.textContent = ok ? "Copied" : this.url; }; navigator.clipboard ? navigator.clipboard.writeText(this.url).then(() => done(true), () => done(false)) : done(false); play("pick"); });
  }
}
/** The friends in the corner of the screen: name, health, and who is down. */
export function paintMates(box: HTMLElement, list: { id: number; name: string; part: number; down: number; away: boolean }[]) {
  const key = list.map(m => m.id + m.name).join("|"); if (box.dataset.key !== key) { box.dataset.key = key; box.innerHTML = list.map(m => `<div style="--c:${Scene.colorOf(m.id)}"><b>${esc(m.name)}</b><i class="bar"><u></u></i></div>`).join(""); }
  list.forEach((m, i) => { const e = box.children[i] as HTMLElement; e.className = m.away ? "gone" : m.down ? "down" : ""; (e.querySelector("u") as HTMLElement).style.width = `${100 * Math.max(0, Math.min(1, m.part))}%`; });
}
