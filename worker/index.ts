import { DurableObject } from "cloudflare:workers";
import { accountId, nameFault, SAVE_MAX, type Fault, type MyAccount } from "../src/net/account";
import { cleanName, newCode, PROTOCOL, readCode } from "../src/net/protocol";
import { Room, type Seat } from "../src/net/room";
import { boardKind, boardsNow, readDeed } from "../src/net/board";
import { readWord, type Word } from "../src/net/online";
import { Account } from "./account";
import { Board } from "./board";
import { Online } from "./online";
export { Account, Board, Online };

interface Env { ASSETS: Fetcher; PARTY: DurableObjectNamespace<Party>; ACCOUNT: DurableObjectNamespace<Account>; ONLINE: DurableObjectNamespace<Online>; BOARD: DurableObjectNamespace<Board>; /** Few tries a minute for each address. */ DOOR: RateLimit }
/** Milliseconds between two updates to the players. */
const TICK = 33;

/** Only the Worker sets this header, after checking the account. */
const NAME = "x-rihla-name";

/** Milliseconds: a party that everyone fell out of can be joined again this long; between two notes of who is in it. */
const KEEP = 2 * 3_600_000, NOTE = 5000;

/** One party of up to six players. While nobody is connected it stands still. Who was in it and on which map is kept, so that it outlives an update of the game. */
export class Party extends DurableObject<Env> {
  private room: Room | null = null; private timer: ReturnType<typeof setInterval> | null = null; private last = 0; private noted = 0;
  constructor(ctx: DurableObjectState, env: Env) { super(ctx, env); void ctx.blockConcurrencyWhile(async () => { const text = await ctx.storage.get<string>("room"); if (text) this.room = Room.load(text); }); }
  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url), code = readCode(url.pathname.split("/").pop()), name = decodeURIComponent(request.headers.get(NAME) ?? "");
    if (!code || !name || request.headers.get("Upgrade") !== "websocket") return new Response("Not found", { status: 404 });
    const { 0: client, 1: server } = new WebSocketPair(); server.accept();
    const send = (text: string) => { try { server.send(text); } catch { /* already gone */ } }, close = () => { try { server.close(1000, "bye"); } catch { /* already gone */ } };
    if (!this.room && !url.searchParams.has("open")) { send('{"k":"no","why":"none"}'); close(); return new Response(null, { status: 101, webSocket: client }); }
    let room: Room | null = null, seat: Seat | null = null;
    const late = setTimeout(() => { if (!seat) close(); }, 5000);
    server.addEventListener("message", e => {
      try {
        if (seat) { room!.receive(seat, e.data); return; }
        room = this.room ??= new Room(code); seat = room.join(e.data, send, close, name); if (seat) this.run(); else { close(); this.rest(); }
      } catch (error) { console.error(error); close(); }
    });
    const end = (e: Event) => { clearTimeout(late); if (seat && room) { if ((e as CloseEvent).reason === "bye" && seat.close === close) room.leave(seat); else room.drop(seat, close); } close(); this.rest(); };
    server.addEventListener("close", end); server.addEventListener("error", end);
    return new Response(null, { status: 101, webSocket: client });
  }
  private run() {
    if (this.timer !== null) return; this.last = Date.now();
    this.timer = setInterval(() => {
      const now = Date.now(), dt = (now - this.last) / 1000; this.last = now;
      try { this.room!.tick(dt); if (this.room!.unsaved && now - this.noted > NOTE) this.note(); } catch (error) { console.error(error); }
      this.rest();
    }, TICK);
  }
  /** Nobody is connected: everything stands still. When the last one left on purpose, the party is over. */
  private rest() {
    if (!this.room?.empty) return; if (this.timer !== null) { clearInterval(this.timer); this.timer = null; }
    if (this.room.seats.length) { if (this.room.unsaved) this.note(); } else { this.room = null; void this.ctx.storage.deleteAll(); void this.ctx.storage.deleteAlarm(); }
  }
  private note() { this.room!.unsaved = false; this.noted = Date.now(); void this.ctx.storage.put("room", this.room!.keep()); void this.ctx.storage.setAlarm(Date.now() + KEEP); }
  override async alarm() { if (this.room && !this.room.empty) { this.note(); return; } this.room = null; await this.ctx.storage.deleteAll(); }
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

const online = (env: Env, id: string, name: string, w: Word) => env.ONLINE.get(env.ONLINE.idFromName("all")).hear(id, name, w);
const boardOf = (env: Env, id: string) => env.BOARD.get(env.BOARD.idFromName(id));
/** A list of records: GET reads it, POST also notes what the player reached. The name comes from the account, never from the page. */
async function boards(id: string, request: Request, env: Env): Promise<Response> {
  const now = Date.now(), kind = boardKind(id, now), post = request.method === "POST"; if (!kind || (!post && request.method !== "GET")) return json({ why: "gone", now }, 404);
  const text = post ? await request.text() : "", deed = post && text.length < 300 ? readDeed(text, kind) : null; if (post && !deed) return fault("bad"); if (post && !kind.open) return json({ why: "gone", now }, 404);
  const v = visitor(request, env), name = await v?.account.who(v.token); return v && name ? json(await boardOf(env, id).look(v.id, name, deed, kind)) : fault("out");
}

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
  if (path === "leave") { if (v && (await v.account.who(v.token)) !== null) { await online(env, v.id, "", { say: "bye" }).catch(() => { /* gone by itself soon */ }); await v.account.leave(v.token); } return json({}, 200, cookie(url, "", 0)); }
  if (!["create", "enter", "recover", "remove", "rewind"].includes(path)) return new Response("Not found", { status: 404 });
  if (path !== "rewind" && !(await env.DOOR.limit({ key: request.headers.get("cf-connecting-ip") ?? "local" })).success) return fault("wait");
  const body = await request.text(); if (body.length > 2000) return fault("bad"); let b: { name?: unknown; password?: unknown; code?: unknown; to?: unknown } | null; try { b = JSON.parse(body); } catch { return fault("bad"); }
  const name = typeof b?.name === "string" ? b.name : "", password = typeof b?.password === "string" ? b.password : "", code = typeof b?.code === "string" ? b.code : "", id = accountId(name);
  if (path === "remove") {
    if (!v) return fault("out"); const x = await v.account.remove(v.token, password); if (x !== "gone") return fault(x);
    await Promise.all([online(env, v.id, "", { say: "bye" }).catch(() => { /* gone by itself soon */ }), ...boardsNow(Date.now()).map(b => boardOf(env, b).forget(v.id).catch(() => { /* a list of a day ends by itself */ }))]); return json({}, 200, cookie(url, "", 0));
  }
  if (path === "rewind") {
    if (!v) return fault("out"); const to = b?.to; if (typeof to !== "number" && typeof to !== "string") return fault("bad"); const x = await v.account.rewind(v.token, password, to); if (typeof x === "string") return fault(x); if ("refused" in x) return json({ why: "bad", refused: x.refused }, 400);
    // stopping the object always throws here; the next request finds the old state
    try { await v.account.restart(); } catch { /* as meant */ } return json(x);
  }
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
    if (url.pathname.startsWith("/api/board/")) return boards(url.pathname.slice(11), request, env);
    if (url.pathname === "/api/party" && request.method === "GET") return json({ rihla: PROTOCOL });
    // who else is online: only for those who are signed in
    if (url.pathname === "/api/online" && request.method === "POST") {
      const text = await request.text(), w = text.length > 500 ? null : readWord(text); if (!w) return fault("bad");
      const v = visitor(request, env), name = await v?.account.who(v.token); return v && name ? json(await online(env, v.id, name, w)) : fault("out");
    }
    const room = url.pathname.startsWith("/api/room/") && socket ? readCode(url.pathname.slice(10)) : null; if (!room && !(url.pathname === "/api/party" && request.method === "POST")) return new Response("Not found", { status: 404 });
    // playing together needs an account
    const v = visitor(request, env), name = await v?.account.who(v.token); if (!name) return fault("out");
    if (!room) return json({ code: newCode(() => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32) });
    const inside = new Request(request); inside.headers.set(NAME, encodeURIComponent(name)); inside.headers.delete("Cookie"); return env.PARTY.get(env.PARTY.idFromName(room)).fetch(inside);
  },
} satisfies ExportedHandler<Env>;
