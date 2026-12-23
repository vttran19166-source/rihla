import { DurableObject } from "cloudflare:workers";
import { newCode, PROTOCOL, readCode } from "../src/net/protocol";
import { Room, type Seat } from "../src/net/room";

interface Env { ASSETS: Fetcher; PARTY: DurableObjectNamespace<Party> }
/** Milliseconds between two updates to the players. */
const TICK = 33;

/** One party of up to six players. It lives as long as someone is connected; nothing is stored. */
export class Party extends DurableObject<Env> {
  private room: Room | null = null; private timer: ReturnType<typeof setInterval> | null = null; private last = 0; private quiet = 0;
  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url), code = readCode(url.pathname.split("/").pop());
    if (!code || request.headers.get("Upgrade") !== "websocket") return new Response("Not found", { status: 404 });
    const { 0: client, 1: server } = new WebSocketPair(); server.accept();
    const send = (text: string) => { try { server.send(text); } catch { /* already gone */ } }, close = () => { try { server.close(1000, "bye"); } catch { /* already gone */ } };
    if (!this.room && !url.searchParams.has("open")) { send('{"k":"no","why":"none"}'); close(); return new Response(null, { status: 101, webSocket: client }); }
    const room = (this.room ??= new Room(code)); let seat: Seat | null = null; this.run();
    const late = setTimeout(() => { if (!seat) close(); }, 5000);
    server.addEventListener("message", e => {
      try { if (seat) room.receive(seat, e.data); else if (!(seat = room.join(e.data, send, close))) close(); } catch (error) { console.error(error); close(); }
    });
    const end = (e: Event) => { clearTimeout(late); if (seat) { if ((e as CloseEvent).reason === "bye" && seat.close === close) room.leave(seat); else room.drop(seat, close); } close(); };
    server.addEventListener("close", end); server.addEventListener("error", end);
    return new Response(null, { status: 101, webSocket: client });
  }
  private run() {
    this.quiet = 0; if (this.timer !== null) return; this.last = Date.now();
    this.timer = setInterval(() => {
      const now = Date.now(), dt = (now - this.last) / 1000; this.last = now;
      // nobody left: the party is over, and the object can sleep
      if (this.room!.empty && (this.quiet += dt) > 45) { clearInterval(this.timer!); this.timer = null; this.room = null; return; } if (!this.room!.empty) this.quiet = 0;
      try { this.room!.tick(dt); } catch (error) { console.error(error); }
    }, TICK);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/party" && request.method === "POST") return Response.json({ code: newCode(() => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32) }, { headers: { "cache-control": "no-store" } });
    if (url.pathname === "/api/party" && request.method === "GET") return Response.json({ rihla: PROTOCOL }, { headers: { "cache-control": "no-store" } });
    if (url.pathname.startsWith("/api/room/")) {
      const code = readCode(url.pathname.slice(10)), origin = request.headers.get("Origin");
      if (!code || (origin && new URL(origin).host !== url.host)) return new Response("Not found", { status: 404 });
      return env.PARTY.get(env.PARTY.idFromName(code)).fetch(request);
    }
    if (url.pathname.startsWith("/api/")) return new Response("Not found", { status: 404 });
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
