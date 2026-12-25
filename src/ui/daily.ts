import { lang, T } from "../lang";
import { ACTS, GOAL_TEXT } from "../content/acts";
import { DAILY } from "../content/balance";
import { FOES } from "../content/foes";
import { heroById } from "../content/heroes";
import { TWISTS } from "../content/twists";
import { clock, dailyLeft, dailyOf, dailyStage, dailyTwists } from "../core/daily";
import { dayAt, DAY_MS } from "../core/plays";
import { heroOf, type Profile } from "../core/profile";
import type { BoardAnswer, Deed, Line } from "../net/board";
import { account, ALONE } from "../platform/account";
import { forget, recall, remember } from "../platform/device";
import { faceOf } from "../render/art";
import { esc } from "./dom";
import { coins, pips, tabs } from "./parts";

const nth = (n: number) => lang() !== "en" ? String(n) : `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
/** A time that could not be sent waits on the device, with the account it belongs to. */
const WAITING = "daytime";
interface Waiting extends Deed { day: number; who: string }
const sentence = (d: Line, of: number) => (of === 1 ? "You are the first today" : `You are ${nth(d.place)} of ${of} today`);

/** The dungeon of the day: which one it is, its window, and the list of the best times. */
export class Daily {
  /** How far the clock of this device is from that of the server. */
  private skew = 0; private lists = new Map<number, BoardAnswer>(); private failed = false; private loading = 0; private old = false;
  /** Something new to show. */ onChange = () => {};
  constructor(private profile: () => Profile) {}
  private get now() { return Date.now() + this.skew; }
  get day() { return dayAt(this.now); }
  stage(day = this.day) { return dailyStage(day, heroOf(this.profile()).level); }

  /* ---------- the list ---------- */
  private async ask(day: number, deed?: Deed): Promise<"ok" | "refused" | "net"> {
    try {
      const r = await fetch(`api/board/day-${day}`, { ...(deed && { method: "POST", body: JSON.stringify(deed) }), signal: AbortSignal.timeout(10_000) }), a = (await r.json()) as BoardAnswer; if (typeof a.now === "number") this.skew = a.now - Date.now();
      if (r.ok) { this.lists.set(day, a); return "ok"; } return r.status < 500 && r.status !== 401 ? "refused" : "net";
    } catch { return "net"; }
  }
  /** Reads the list that is shown. When the clock of the device was wrong it asks again for the right day. */
  async load() {
    if (ALONE) return; const turn = ++this.loading; await this.sendWaiting(); let day = this.shown, how = await this.ask(day); if (how === "refused" && this.shown !== day) how = await this.ask((day = this.shown));
    if (turn !== this.loading) return; this.failed = how !== "ok"; this.onChange();
  }
  private get shown() { return this.day - (this.old ? 1 : 0); }
  /** Sends a time. It stays on the device until the server has it. */
  async send(day: number, ms: number) {
    if (ALONE) return; const h = heroOf(this.profile()), was = this.waiting; if (!was || was.day !== day || was.who !== account.name || was.n > ms) remember(WAITING, JSON.stringify({ day, who: account.name, hero: h.id, level: h.level, n: ms } satisfies Waiting)); await this.sendWaiting(); this.onChange();
  }
  private get waiting(): Waiting | null { try { return JSON.parse(recall(WAITING) || "null"); } catch { return null; } }
  private async sendWaiting() { const w = this.waiting; if (!w || w.who !== account.name) return; const { day, hero, level, n } = w; if ((await this.ask(day, { hero, level, n })) !== "net" && this.waiting?.n === n) forget(WAITING); }
  /** The own place, in a sentence; "" while it is not known. */
  place(day: number) { const a = this.lists.get(day); return a?.me ? sentence(a.me, a.of) : ""; }
  unsent(day: number) { return !ALONE && this.waiting?.day === day; }
  private list(): string {
    if (ALONE) return '<p class="hint">The list of the best times is in the live game.</p>'; const a = this.lists.get(this.shown); if (!a) return `<p class="hint">${this.failed ? "The list cannot be reached right now." : "Reading the list…"}</p>`;
    if (!a.of) return `<p class="hint">${this.old ? "Nobody beat it yesterday." : "Nobody has beaten it yet. Be the first!"}</p>`;
    const row = (l: Line) => `<li class="${l.place === a.me?.place ? "me" : ""}"><b>${l.place}</b><span><b>${esc(l.name)}</b><small>${heroById(l.hero).name}, level ${l.level}</small></span><strong>${clock(l.n, true)}</strong></li>`, more = a.of - a.top.length;
    return `<ol class="ranks">${a.top.map(row).join("")}${a.me && a.me.place > a.top.length ? row(a.me) : ""}</ol>${more > 0 ? `<p class="small">${a.of} players in all</p>` : ""}`;
  }

  /* ---------- the windows ---------- */
  /** The way in, at the top of the travel window. */
  card(): string { const d = dailyOf(this.profile(), this.day), s = this.stage(); return `<button class="today" data-daily><span><b>Dungeon of the day</b><small>${d.best ? `Your best time ${clock(d.best, true)}` : "First win: one epic find"}</small></span><bdi lang="ar">${s.ar}</bdi></button>`; }
  /** alone: no friends in the party, because everyone races for themselves. */
  view(alone: boolean): string {
    const p = this.profile(), day = this.day, s = this.stage(), d = dailyOf(p, day), left = dailyLeft(p, day), end = (day + 1) * DAY_MS - this.now, hours = Math.floor(end / 3_600_000), wait = hours ? `${hours} ${T(hours === 1 ? "hour" : "hours")}` : `${Math.max(1, Math.floor(end / 60_000))} minutes`;
    return `<div class="place"><h3>${s.name} <bdi lang="ar">${s.ar}</bdi></h3><p>${ACTS[s.act]!.name} · ${GOAL_TEXT[s.goal]}</p>
      <ul class="rules">${dailyTwists(day).map(id => TWISTS.find(t => t.id === id)!).map(t => `<li><b>${t.name} <bdi lang="ar">${t.ar}</bdi></b><small>${t.info}</small></li>`).join("")}</ul>
      <div class="faces">${s.foes.map(id => `<span title="${FOES[id]!.name}">${faceOf(FOES[id]!.art, 46)}</span>`).join("")}</div>
      <p class="reward">${d.best ? `<b>Your best time ${clock(d.best, true)}</b>` : `First win today: <b>one epic find</b> ${coins("gold", DAILY.gold * heroOf(p).level)}`}</p>
      <p class="tries">${pips(left, DAILY.tries, "tries left today:" + " ")}<span>${left ? `${left} ${left === 1 ? "try" : "tries"} left` : "No tries left"} · next one in ${wait}</span></p>
      ${alone ? "" : '<p class="need">Everyone plays this one alone. Leave the party first.</p>'}<div class="row wide"><button data-totravel>Back</button><button class="main" data-race ${left && alone ? "" : "disabled"}>${d.best ? "Go faster" : "Go"}</button></div></div>
      <h3>Best times</h3>${tabs("data-old", [["", "Today"], ["1", "Yesterday"]], this.old ? "1" : "")}${this.list()}`;
  }
  open() { this.old = false; void this.load(); }
  turn(old: boolean) { this.old = old; void this.load(); }
  help() { return `<p>Every day there is one new dungeon, the same for everyone. Its raiders keep up with your hero, so you can join with any level.</p><p>The clock stops while a window is open, and while you answer questions. Your best time of ${DAILY.tries} tries counts.</p><p>There are no weapons here, because every type belongs to its own maps.</p>`; }
}
