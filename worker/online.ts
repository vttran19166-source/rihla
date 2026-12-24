import { DurableObject } from "cloudflare:workers";
import { Lobby, type OnlineList, type Word } from "../src/net/online";

/** One object for the whole game: who is online. It is written down, because the object sleeps between two words. */
export class Online extends DurableObject {
  private lobby: Lobby;
  constructor(ctx: DurableObjectState, env: unknown) { super(ctx, env as never); this.lobby = new Lobby(ctx.storage.kv.get("all")); }
  hear(id: string, name: string, w: Word): OnlineList { const now = Date.now(); if (this.lobby.hear(id, name, w, now)) this.ctx.storage.kv.put("all", this.lobby.kept); return this.lobby.others(id, now); }
}
