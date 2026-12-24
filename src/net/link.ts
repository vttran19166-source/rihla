import { PROTOCOL, slim, type ToClient, type ToServer } from "./protocol";
import type { Profile } from "../core/profile";

export type LinkState = "joining" | "open" | "again" | "closed";
/** Milliseconds: between two pings; without a word from the server the connection counts as broken; the same right after the page comes back; how long it tries, for the first time and later. */
const BEAT = 3000, DEAF = 7000, WAKE = 2500, FIRST = 20_000, LATER = 180_000;
/** The connection to a party. It comes back by itself when it breaks, on the same place. */
export class Link {
  private socket: WebSocket | null = null; private key = ""; private tries = 0; private timer = 0; private pinger = 0; private waker = 0; private stopped = false; private opened = false; private paused = false; private heard = 0; private beat = 0; private since = performance.now(); private touched = false; private got = -1; lag = 0.05; state: LinkState = "joining";
  onMessage: (m: ToClient) => void = () => {}; onState: (s: LinkState) => void = () => {};
  constructor(readonly code: string, private name: string, private profile: () => Profile, private create: boolean) {
    try { this.key = sessionStorage.getItem(`rihla-seat-${code}`) ?? ""; } catch { /* no storage: a new place every time */ }
    addEventListener("pointerdown", this.touch, true); addEventListener("keydown", this.touch, true); addEventListener("online", this.hurry); this.connect();
  }
  private touch = () => { this.touched = true; };
  private set(s: LinkState) { if (this.state !== s) { this.state = s; this.onState(s); } }
  private ping() { this.send({ k: "ping", c: Math.round(performance.now()), a: this.touched, got: this.got }); this.touched = false; }
  private connect() {
    clearTimeout(this.timer); const url = new URL(`/api/room/${this.code}`, location.href); url.protocol = url.protocol === "https:" ? "wss:" : "ws:"; if (this.create || this.opened) url.searchParams.set("open", "1");
    const w = (this.socket = new WebSocket(url)), late = setTimeout(() => this.broke(w), 8000);
    w.onopen = () => { if (w === this.socket) this.send({ k: "hello", v: PROTOCOL, name: this.name, key: this.key, got: this.got, me: slim(this.profile()) }); };
    w.onmessage = e => {
      if (w !== this.socket) return; this.heard = performance.now();
      let m: ToClient; try { m = JSON.parse(e.data as string); } catch { return; }
      if (m.k === "welcome") { clearTimeout(late); this.key = m.key; try { sessionStorage.setItem(`rihla-seat-${this.code}`, m.key); } catch { /* fine */ } this.tries = 0; this.opened = true; if (this.got < 0) this.got = 0; this.set("open"); clearInterval(this.pinger); this.beat = this.heard; this.pinger = window.setInterval(() => this.check(w), BEAT); this.ping(); }
      if (m.k === "s" && m.o.n) this.got = m.o.n;
      if (m.k === "pong") { this.lag += ((performance.now() - m.c) / 1000 - this.lag) * 0.4; return; }
      if (m.k === "no") this.stop();
      this.onMessage(m);
    };
    w.onclose = () => { clearTimeout(late); this.broke(w); };
  }
  /** Some phones never say that a connection is gone, so silence counts too. When this page itself stood still, it waits one more time. */
  private check(w: WebSocket) { const now = performance.now(), slept = now - this.beat > BEAT * 1.6; this.beat = now; if (!slept && now - this.heard > DEAF) { this.broke(w); return; } this.ping(); }
  private broke(w: WebSocket) {
    if (this.stopped || w !== this.socket) return; this.drop();
    if (this.state === "open") this.since = performance.now(); if (performance.now() - this.since > (this.opened ? LATER : FIRST)) { this.stop(); this.set("closed"); return; }
    this.tries++; this.set(this.opened ? "again" : "joining"); this.timer = window.setTimeout(() => this.connect(), Math.min(5000, 300 * 1.7 ** this.tries));
  }
  private drop(why = "later") { const w = this.socket; this.socket = null; clearInterval(this.pinger); clearTimeout(this.waker); clearTimeout(this.timer); try { w?.close(1000, why); } catch { /* already gone */ } }
  send(m: ToServer) { if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(m)); }
  gear() { this.send({ k: "gear", me: slim(this.profile()) }); }
  /** The page is in the background: friends go on without this hero, and the place stays free. */
  pause() { if (this.stopped || this.paused || !this.opened) return; this.paused = true; this.drop(); this.set("again"); }
  /** The page or the internet is back: do not wait for the next try, and find out at once whether the connection still lives. */
  hurry = () => {
    if (this.stopped) return; if (this.paused || this.state !== "open") { if (this.state === "joining" && this.socket) return; this.paused = false; this.since = performance.now(); this.tries = 0; this.drop(); this.connect(); return; }
    const w = this.socket!, asked = performance.now(); this.ping(); clearTimeout(this.waker); this.waker = window.setTimeout(() => { if (this.heard < asked) this.broke(w); }, WAKE);
  };
  stop() { if (this.stopped) return; this.stopped = true; this.drop("bye"); removeEventListener("pointerdown", this.touch, true); removeEventListener("keydown", this.touch, true); removeEventListener("online", this.hurry); }
}
