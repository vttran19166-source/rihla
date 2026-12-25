import { heroById, HEROES } from "../content/heroes";
import { deepest } from "../core/deep";
import type { Profile } from "../core/profile";
import { ENDLESS, type BoardAnswer, type Line } from "../net/board";
import { ALONE } from "../platform/account";
import { esc } from "./dom";

/** The list of the deepest players in the endless dungeon. The record itself is in the save, so nothing is lost when the server cannot be reached: it is sent the next time. */
export class Deepest {
  private list: BoardAnswer | null = null; private failed = false; private busy = false;
  /** Something new to show. */ onChange = () => {};
  constructor(private profile: () => Profile) {}
  private get best() { const p = this.profile(), k = HEROES.reduce((a, b) => (deepest(p, b.id) > deepest(p, a.id) ? b : a)); return { hero: k.id, level: p.heroes[k.id].level, n: deepest(p, k.id) }; }
  /** Reads the list, and tells the server about a record that it does not know. */
  async load() {
    if (ALONE || this.busy) return; this.busy = true; const mine = this.best;
    try {
      let a = await this.ask(); if (mine.n > (a.me?.n ?? 0)) a = await this.ask(mine);
      this.list = a; this.failed = false;
    } catch { this.failed = true; } this.busy = false; this.onChange();
  }
  private async ask(deed?: { hero: string; level: number; n: number }): Promise<BoardAnswer> { const r = await fetch(`api/board/${ENDLESS}`, { ...(deed && { method: "POST", body: JSON.stringify(deed) }), signal: AbortSignal.timeout(10_000) }); if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<BoardAnswer>; }
  view(): string {
    if (ALONE) return '<p class="hint">The list of the deepest players is in the live game.</p>'; const a = this.list; if (!a) return `<p class="hint">${this.failed ? "The list cannot be reached right now." : "Reading the list…"}</p>`;
    if (!a.of) return '<p class="hint">Nobody was down there yet. Be the first!</p>';
    const row = (l: Line) => `<li class="${l.place === a.me?.place ? "me" : ""}"><b>${l.place}</b><span><b>${esc(l.name)}</b><small>${heroById(l.hero).name}, level ${l.level}</small></span><strong>Floor ${l.n}</strong></li>`;
    return `<ol class="ranks">${a.top.map(row).join("")}${a.me && a.me.place > a.top.length ? row(a.me) : ""}</ol>${a.of > a.top.length ? `<p class="small">${a.of} players in all</p>` : ""}`;
  }
}
