import { DurableObject } from "cloudflare:workers";
import { Records, type BoardAnswer, type BoardKind, type Deed } from "../src/net/board";

/** One list of records, found by its name. A list that ends, such as that of a day, deletes itself. */
export class Board extends DurableObject {
  private records: Records;
  constructor(ctx: DurableObjectState, env: unknown) { super(ctx, env as never); this.records = new Records(ctx.storage.kv.get("all")); }
  /** Reads the list for a player, after noting what this player reached. */
  async look(id: string, name: string, deed: Deed | null, kind: BoardKind): Promise<BoardAnswer> {
    const now = Date.now(); if (deed && this.records.hear(id, name, deed, kind.best, now)) { this.ctx.storage.kv.put("all", this.records.kept); if (kind.until && (await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(kind.until); }
    return this.records.show(id, kind.best, now);
  }
  forget(id: string) { if (this.records.forget(id)) this.ctx.storage.kv.put("all", this.records.kept); }
  override async alarm() { this.records = new Records(); await this.ctx.storage.deleteAll(); }
}
