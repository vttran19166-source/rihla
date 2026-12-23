import { PROTOCOL, slim, type ToClient, type ToServer } from "./protocol";
import type { Profile } from "../core/profile";

export type LinkState = "joining" | "open" | "again" | "closed";
/** The connection to a party. It comes back by itself when it breaks, on the same place. */
export class Link {
  private socket: WebSocket | null = null; private key = ""; private tries = 0; private timer = 0; private pinger = 0; private stopped = false; private opened = false; lag = 0.05; state: LinkState = "joining";
  onMessage: (m: ToClient) => void = () => {}; onState: (s: LinkState) => void = () => {};
  constructor(readonly code: string, private name: string, private profile: () => Profile, private create: boolean) { try { this.key = sessionStorage.getItem(`rihla-seat-${code}`) ?? ""; } catch { /* no storage: a new place every time */ } this.connect(); }
  private set(s: LinkState) { if (this.state !== s) { this.state = s; this.onState(s); } }
  private connect() {
    const url = new URL(`/api/room/${this.code}`, location.href); url.protocol = url.protocol === "https:" ? "wss:" : "ws:"; if (this.create || this.opened) url.searchParams.set("open", "1");
    const w = (this.socket = new WebSocket(url)), late = setTimeout(() => w.close(), 8000);
    w.onopen = () => { clearTimeout(late); this.send({ k: "hello", v: PROTOCOL, name: this.name, key: this.key, me: slim(this.profile()) }); };
    w.onmessage = e => {
      let m: ToClient; try { m = JSON.parse(e.data as string); } catch { return; }
      if (m.k === "welcome") { this.key = m.key; try { sessionStorage.setItem(`rihla-seat-${this.code}`, m.key); } catch { /* fine */ } this.tries = 0; this.opened = true; this.set("open"); clearInterval(this.pinger); this.pinger = window.setInterval(() => this.send({ k: "ping", c: Math.round(performance.now()) }), 3000); this.send({ k: "ping", c: Math.round(performance.now()) }); }
      if (m.k === "pong") { this.lag += ((performance.now() - m.c) / 1000 - this.lag) * 0.4; return; }
      if (m.k === "no") this.stop();
      this.onMessage(m);
    };
    w.onclose = () => { clearTimeout(late); clearInterval(this.pinger); if (this.stopped || w !== this.socket) return; if (++this.tries > 8) { this.stopped = true; this.set("closed"); return; } this.set(this.opened ? "again" : "joining"); this.timer = window.setTimeout(() => this.connect(), Math.min(5000, 400 * 1.7 ** this.tries)); };
  }
  send(m: ToServer) { if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(m)); }
  gear() { this.send({ k: "gear", me: slim(this.profile()) }); }
  /** The page comes back from the background: do not wait for the next try. */
  hurry() { if (this.state === "again") { clearTimeout(this.timer); this.tries = 0; this.connect(); } }
  stop() { this.stopped = true; clearTimeout(this.timer); clearInterval(this.pinger); this.socket?.close(1000, "bye"); }
}
