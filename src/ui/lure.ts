import type { Game } from "../core/game";
import { meaningOf, questionOf, whyNot, type Lure } from "../core/lure";
import { saidWhich } from "../core/said";
import { pronounce } from "../core/script";
import { wordOf } from "../core/words";
import { play } from "../platform/sound";
import { listen, stopListening, voiceOn, warmEars } from "../platform/voice";
import { LURE } from "../content/balance";
import { esc, icon } from "./dom";

/** The question of the leader and the answers, below his health. It never stops the fight. */
export class LureBox {
  private key = ""; private why = ""; private helped = -1; private listening = false; private left = 0; private was = false;
  constructor(private box: HTMLElement, private game: Game) { box.onpointerdown = e => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (b && !b.disabled) this.press(b); }; box.onclick = e => { if (!e.detail) { const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (b && !b.disabled) this.press(b); } }; }
  private press(b: HTMLButtonElement) { if (b.dataset.tell) this.tell(Number(b.dataset.tell)); else if (b.dataset.mic !== undefined) this.hear(); }
  private tell(n: number) { this.still(); this.game.sayTo(n); }
  private still() { if (this.listening) { stopListening(); this.listening = false; this.key = ""; } }
  /** Someone answered wrong: what it means, and the right form. */
  slip(n: number) { const l = this.game.lure; if (!l) return; this.why = whyNot(l, n); this.helped = l.round; this.key = ""; }
  private hear() {
    if (this.listening) { this.still(); return; } const l = this.game.lure; if (!l?.open) return; const open = l.options.map((ar, n) => ({ ar, n })).filter(o => !(l.out & (1 << o.n))); let got = -1; this.listening = true; this.key = "";
    listen(all => (got = saidWhich(all, open.map(o => o.ar))) >= 0, how => { this.listening = false; this.key = ""; if (how === "yes") this.game.sayTo(open[got]!.n); else play("no"); }, open.map(o => o.ar));
  }
  /** How long there still is to answer, for the line below the question. */
  step(dt: number) {
    const g = this.game, l = g.lure, f = g.foes.find(f => f.boss && !f.gone && f.state !== "sleep"); if (!l || !f || g.hero.dead) { this.still(); if (this.key !== "off") { this.key = "off"; this.box.hidden = true; } return; }
    if (l.open && !this.was) warmEars(); if (l.open && !this.was) this.left = LURE.ask; this.was = l.open; if (l.open) this.left = Math.max(0, this.left - dt); else this.still();
    if (l.round !== this.helped && this.why) this.why = "";
    const key = `${l.phase} ${l.open} ${l.item} ${l.round} ${l.out} ${l.by} ${l.might} ${this.listening} ${this.why}`; if (key !== this.key) { this.key = key; const html = this.html(l); this.box.hidden = !html; this.box.innerHTML = html; this.box.classList.toggle("open", l.open); }
    const u = this.box.querySelector<HTMLElement>(".wait"); if (u) u.style.width = `${(100 * this.left) / LURE.ask}%`;
  }
  private html(l: Lure): string {
    const g = this.game, ask = questionOf(l), item = l.pits[l.item]!.ar, easy = !l.round || !!this.why, en = wordOf(item)?.en ?? "", why = this.why ? `<p class="why">${this.why}</p>` : "";
    if (l.phase === "stuck") return `<p class="now">He is stuck! Hit him now!</p>`;
    if (l.phase === "follow") return l.by === g.me.id ? `<p class="now">He follows you! Lead him to <bdi lang="ar">${ask.slice(ask.indexOf(" ") + 1, -1)}</bdi></p>` : `<p class="now">He follows ${esc(g.playerOf(l.by)?.name ?? "a friend")}</p>`;
    if (!l.open) return why;
    return `<div class="q">${voiceOn() ? `<button class="mic${this.listening ? " listening" : ""}" data-mic aria-label="${this.listening ? "Listening" : "Say it aloud"}">${icon("mic")}</button>` : ""}<p class="ar" lang="ar">${ask}</p></div>${easy ? `<p class="tr">${pronounce(ask)}${l.round && !this.why ? "" : ` · Where is the ${en}?`}</p>` : ""}${why}<i class="line"><u class="wait"></u></i>
      <div class="answers">${l.options.map((o, n) => { const off = !!(l.out & (1 << n)); return `<button data-tell="${n}" ${off ? "disabled" : ""}><bdi lang="ar">${o}</bdi>${!l.round || off ? `<small>${off ? meaningOf(o) : pronounce(o)}</small>` : ""}</button>`; }).join("")}</div>`;
  }
}
