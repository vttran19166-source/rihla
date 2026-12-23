import { DurableObject } from "cloudflare:workers";
import { accountId, nameFault, SAVE_MAX, type Fault, type MyAccount } from "../src/net/account";
import { cleanName, newCode, PROTOCOL, readCode } from "../src/net/protocol";
import { Room, type Seat } from "../src/net/room";
import { Account } from "./account";
export { Account };

interface Env { ASSETS: Fetcher; PARTY: DurableObjectNamespace<Party>; ACCOUNT: DurableObjectNamespace<Account>; /** Few tries a minute for each address. */ DOOR: RateLimit }
/** Milliseconds between two updates to the players. */
const TICK = 33;

/** Only the Worker sets this header, after checking the account. */
const NAME = "x-rihla-name";

/** One party of up to six players. It lives as long as someone is connected; nothing is stored. */
export class Party extends DurableObject<Env> {
  private room: Room | null = null; private timer: ReturnType<typeof setInterval> | null = null; private last = 0; private quiet = 0;
  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url), code = readCode(url.pathname.split("/").pop()), name = decodeURIComponent(request.headers.get(NAME) ?? "");
    if (!code || !name || request.headers.get("Upgrade") !== "websocket") return new Response("Not found", { status: 404 });
    const { 0: client, 1: server } = new WebSocketPair(); server.accept();
    const send = (text: string) => { try { server.send(text); } catch { /* already gone */ } }, close = () => { try { server.close(1000, "bye"); } catch { /* already gone */ } };
    if (!this.room && !url.searchParams.has("open")) { send('{"k":"no","why":"none"}'); close(); return new Response(null, { status: 101, webSocket: client }); }
    const room = (this.room ??= new Room(code)); let seat: Seat | null = null; this.run();
    const late = setTimeout(() => { if (!seat) close(); }, 5000);
    server.addEventListener("message", e => {
      try { if (seat) room.receive(seat, e.data); else if (!(seat = room.join(e.data, send, close, name))) close(); } catch (error) { console.error(error); close(); }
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

const json = (x: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(x, { status, headers: { "cache-control": "no-store", ...headers } });
const fault = (why: Fault) => json({ why }, { taken: 409, wrong: 403, wait: 429, bad: 400, out: 401, gone: 200 }[why]);
const COOKIE = "rihla";
const cookie = (url: URL, value: string, age: number) => ({ "set-cookie": `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${age}${url.protocol === "https:" ? "; Secure" : ""}` });
/** The account of a request: the cookie holds the name and a secret token. */
function visitor(request: Request, env: Env) {
  const raw = new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`).exec(request.headers.get("Cookie") ?? "")?.[1], dot = raw?.lastIndexOf(".") ?? -1; if (!raw || dot < 1) return null;
  let id: string; try { id = accountId(decodeURIComponent(raw.slice(0, dot))); } catch { return null; }
  return id ? { id, token: raw.slice(dot + 1), account: accountOf(env, id) } : null;
}
const accountOf = (env: Env, id: string) => env.ACCOUNT.get(env.ACCOUNT.idFromName(id));

async function accounts(path: string, request: Request, env: Env, url: URL): Promise<Response> {
  const v = visitor(request, env);
  if (path === "save" && request.method === "GET") {
    const x = await v?.account.load(v.token); if (!v || !x) return fault("out");
    return json({ id: v.id, ...x } satisfies MyAccount, 200, cookie(url, `${encodeURIComponent(v.id)}.${v.token}`, 180 * 86_400));
  }
  if (path === "save" && request.method === "PUT") {
    if (!v) return fault("out"); if (Number(request.headers.get("content-length")) > SAVE_MAX * 3) return fault("bad"); const rev = Number(url.searchParams.get("rev"));
    const x = await v.account.write(v.token, rev, (url.searchParams.get("by") ?? "").slice(0, 40), await request.text()); return typeof x === "string" ? fault(x) : json(x, x.ok ? 200 : 409);
  }
  if (request.method !== "POST") return new Response("Not found", { status: 404 });
  if (path === "leave") { await v?.account.leave(v.token); return json({}, 200, cookie(url, "", 0)); }
  if (!["create", "enter", "recover", "remove"].includes(path)) return new Response("Not found", { status: 404 });
  if (!(await env.DOOR.limit({ key: request.headers.get("cf-connecting-ip") ?? "local" })).success) return fault("wait");
  const body = await request.text(); if (body.length > 2000) return fault("bad"); let b: { name?: unknown; password?: unknown; code?: unknown } | null; try { b = JSON.parse(body); } catch { return fault("bad"); }
  const name = typeof b?.name === "string" ? b.name : "", password = typeof b?.password === "string" ? b.password : "", code = typeof b?.code === "string" ? b.code : "", id = accountId(name);
  if (path === "remove") { if (!v) return fault("out"); const x = await v.account.remove(v.token, password); return x === "gone" ? json({}, 200, cookie(url, "", 0)) : fault(x); }
  if (path === "create" && nameFault(name)) return fault("bad"); if (!id) return fault("wrong");
  const a = accountOf(env, id), x = path === "create" ? await a.create(cleanName(name), password) : path === "enter" ? await a.enter(password) : await a.recover(code, password);
  return typeof x === "string" ? fault(x) : json({ name: x.name, code: x.code }, 200, cookie(url, `${encodeURIComponent(id)}.${x.token}`, 180 * 86_400));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url); if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    // only the own page may change anything or open a connection
    const origin = request.headers.get("Origin"), socket = request.headers.get("Upgrade") === "websocket"; if ((request.method !== "GET" || socket) && origin !== url.origin) return new Response("Not found", { status: 404 });
    if (url.pathname.startsWith("/api/account/")) return accounts(url.pathname.slice(13), request, env, url);
    if (url.pathname === "/api/party" && request.method === "GET") return json({ rihla: PROTOCOL });
    const room = url.pathname.startsWith("/api/room/") && socket ? readCode(url.pathname.slice(10)) : null; if (!room && !(url.pathname === "/api/party" && request.method === "POST")) return new Response("Not found", { status: 404 });
    // playing together needs an account
    const v = visitor(request, env), name = await v?.account.who(v.token); if (!name) return fault("out");
    if (!room) return json({ code: newCode(() => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32) });
    const inside = new Request(request); inside.headers.set(NAME, encodeURIComponent(name)); inside.headers.delete("Cookie"); return env.PARTY.get(env.PARTY.idFromName(room)).fetch(inside);
  },
} satisfies ExportedHandler<Env>;
