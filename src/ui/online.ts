import type { Profile } from "../core/profile";
import { newHero } from "../core/hero";
import { dressed } from "../core/look";
import { heroById } from "../content/heroes";
import { STAGES } from "../content/acts";
import { BEAT, LIVE, LOOK, type OnlineList, type Other, type Presence, type Word } from "../net/online";
import { ALONE } from "../platform/account";
import { heroView } from "../render/rig";
import { esc } from "./dom";

/** Milliseconds between two looks at the clock, and the least time between two words to the server. */
const TICK = 3000, GAP = 9000;
/** Tells the server that this player is here, and knows who else is. Only a page that is on the screen counts. */
export class Online {
  private found: OnlineList | null = null; private failed = false; private asked = -Infinity; private heard = 0; private told = ""; private busy = false; private stopped = ALONE;
  /** Somebody came or went. */ onChange = () => {}; /** The list is on the screen. */ looking = () => false;
  /** me: what to tell, or null before the first journey. */
  constructor(private profile: () => Profile, private me: () => Presence | null) {
    if (ALONE) return; setInterval(() => this.tick(), TICK);
    document.addEventListener("visibilitychange", () => this.tick()); addEventListener("pageshow", () => this.tick());
    addEventListener("pagehide", () => { if (!this.stopped && this.told) { navigator.sendBeacon("api/online", JSON.stringify({ say: "bye" } satisfies Word)); this.asked = -Infinity; } });
  }
  /** Is there a server that knows? */ get on() { return !ALONE; }
  get count() { return this.found?.n ?? 0; }
  stop() { this.stopped = true; }
  /** Asks at once, as when the list opens. */
  now() { this.asked = -Infinity; this.tick(); }
  private word(): Word | null { const me = this.me(); return !me ? null : this.profile().seen ? { say: "here", me } : { say: "hidden" }; }
  private tick() {
    if (this.stopped || this.busy || document.hidden) return; const w = this.word(); if (!w) return;
    const text = JSON.stringify(w), wait = performance.now() - this.asked; if (wait >= (text !== this.told ? GAP : this.looking() ? LOOK : BEAT)) void this.ask(text);
  }
  private async ask(text: string) {
    this.busy = true; this.asked = performance.now(); const was = JSON.stringify([this.found, this.failed]);
    try {
      const r = await fetch("api/online", { method: "POST", body: text, signal: AbortSignal.timeout(8000) }); if (r.status === 401) this.stopped = true; if (!r.ok) throw 0;
      this.found = (await r.json()) as OnlineList; this.failed = false; this.told = text; this.heard = performance.now();
    } catch { if (!this.found || performance.now() - this.heard > LIVE) { this.found = null; this.failed = true; } }
    this.busy = false; if (JSON.stringify([this.found, this.failed]) !== was) this.onChange();
  }

  /* ---------- the window ---------- */
  private static row(o: Other) { return `<li>${heroView(dressed(newHero(o.hero)), 48, 48, "face")}<div><b>${esc(o.name)}</b><span>${heroById(o.hero).name}, level ${o.level}</span></div><span>${o.stage === null ? "In the camp" : STAGES[o.stage]?.name ?? "On a map"}${o.party ? "<em>In a party</em>" : ""}</span></li>`; }
  /** The part that changes while the window is open. */
  list(): string {
    const f = this.found; if (!f) return `<p class="hint" role="status">${this.failed ? "The server did not answer. Trying again…" : "Looking who is online…"}</p>`;
    if (!f.n) return '<p class="hint" role="status">Nobody else is online right now.</p>';
    return `<ul class="folk">${f.list.map(Online.row).join("")}</ul>${f.n > f.list.length ? `<p class="small">And ${f.n - f.list.length} more.</p>` : ""}`;
  }
  view(): string { return `<div class="here" data-list>${this.list()}</div><button class="switch" data-seen role="switch" aria-checked="${this.profile().seen}"><span>Others can see that I am online</span><i></i></button>`; }
}
