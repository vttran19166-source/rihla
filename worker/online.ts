import { DurableObject } from "cloudflare:workers";
import { alive, inviteTo, newGuest, othersOf, PAGES, readLobby, sayNo, type FromLobby, type Guest } from "../src/net/online";
import { NAME } from "./names";

/** One object for the whole game: who is online, and invitations. It sleeps between two messages; what it knows of a page is kept with the connection, and "ping" is answered without waking it. */
export class Online extends DurableObject {
  constructor(ctx: DurableObjectState, env: unknown) { super(ctx, env as never); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong")); }
  private guest(ws: WebSocket): Guest | null { const g = ws.deserializeAttachment() as Guest | null; if (!g) return null; return { ...g, t: Math.max(g.t, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0) }; }
  private all() { return this.ctx.getWebSockets().flatMap(ws => { const g = ws.readyState === WebSocket.OPEN ? this.guest(ws) : null; return g ? [{ ws, g }] : []; }); }
  override async fetch(request: Request): Promise<Response> {
    const name = decodeURIComponent(request.headers.get(NAME) ?? ""); if (!name || request.headers.get("Upgrade") !== "websocket") return new Response("Not found", { status: 404 });
    const { 0: client, 1: server } = new WebSocketPair(), now = Date.now(), g = newGuest(name, now), mine = this.all().filter(x => x.g.id === g.id).sort((a, b) => b.g.t - a.g.t);
    // who said no stays undisturbed, also after loading the page again
    if (mine[0]) { g.asked = mine[0].g.asked; g.muted = mine[0].g.muted; } for (const x of mine.slice(PAGES - 1)) this.end(x.ws);
    this.ctx.acceptWebSocket(server); server.serializeAttachment(g); return new Response(null, { status: 101, webSocket: client });
  }
  override webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    const m = readLobby(raw), me = this.guest(ws), now = Date.now(); if (!m || !me) return; me.t = now; const all = this.all();
    if (m.k === "here" || m.k === "hidden") me.me = m.k === "here" ? m.me : null;
    if (m.k === "list") { this.tell(ws, { k: "list", ...othersOf(all.map(x => x.g), me.id, m.friends, now) }); for (const x of all) if (x.ws !== ws && !alive(x.g, now)) this.end(x.ws); }
    if (m.k === "invite") { const to = inviteTo(all.map(x => x.g), me, m.to, now); for (const x of all) if (to.includes(x.g)) this.tell(x.ws, { k: "invite", from: me.name, code: m.code }); this.tell(ws, { k: "sent", to: m.to, ok: to.length > 0 }); }
    if (m.k === "no") sayNo(me, m.to, now);
    ws.serializeAttachment(me);
  }
  override webSocketClose(ws: WebSocket) { this.end(ws); }
  override webSocketError(ws: WebSocket) { this.end(ws); }
  private tell(ws: WebSocket, m: FromLobby) { try { ws.send(JSON.stringify(m)); } catch { /* already gone */ } }
  private end(ws: WebSocket) { try { ws.close(1000, "bye"); } catch { /* already gone */ } }
}
