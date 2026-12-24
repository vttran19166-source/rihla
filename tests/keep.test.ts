import { beforeEach, expect, it, vi } from "vitest";
import { newProfile } from "../src/core/profile";

/** The page keeps saves by itself when it is hidden, also while a question about two journeys is still open. */
const kept: Record<string, string> = {}, sent: string[] = [];
const journey = (gold: number) => JSON.stringify({ ...newProfile(), hero: "archer", gold });
beforeEach(() => {
  for (const k of Object.keys(kept)) delete kept[k]; sent.length = 0; vi.resetModules(); vi.stubEnv("DEV", false); vi.stubGlobal("window", globalThis);
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => { kept[k] = v; }, removeItem: (k: string) => { delete kept[k]; } });
  vi.stubGlobal("fetch", async (_: string, o?: RequestInit) => { if (o?.method === "PUT") { sent.push(String(o.body)); return Response.json({ ok: true, rev: 6, by: "x" }); } return Response.json({ id: "ali", name: "Ali", rev: 5, by: "phone", save: journey(5000) }); });
});
it("an empty journey is never kept while the player still chooses between two", async () => {
  kept["rihla-save-ali"] = journey(1500); kept["rihla-sync-ali"] = JSON.stringify({ rev: 3, by: "laptop", dirty: true });
  const { account } = await import("../src/platform/account"), o = await account.open(false); expect(o).toMatchObject({ state: "in", ask: { from: "cache" } });
  account.store(newProfile()); await account.flush(true); expect(sent).toEqual([]); expect(kept["rihla-save-ali"]).toBe(journey(1500));
  account.choose(true); const p = account.load(); expect(p.gold).toBe(1500); await account.flush(); p.gold = 1600; account.store(p); await account.flush(); expect(sent.map(t => JSON.parse(t).gold)).toEqual([1500, 1600]);
});
it("nothing is kept before the game has its journey, with or without a question", async () => {
  const { account } = await import("../src/platform/account"); account.store(newProfile()); expect(await account.open(false)).toEqual({ state: "in" });
  account.store(newProfile()); await account.flush(true); expect(sent).toEqual([]); expect(account.load().gold).toBe(5000);
});
it("an empty journey that an older version left here is not offered, and does not replace the one in the account", async () => {
  for (const rev of [3, 5]) { kept["rihla-save-ali"] = JSON.stringify(newProfile()); kept["rihla-sync-ali"] = JSON.stringify({ rev, by: "laptop", dirty: true }); vi.resetModules(); const { account } = await import("../src/platform/account"); expect(await account.open(false)).toEqual({ state: "in" }); expect(account.load().gold).toBe(5000); }
  await Promise.resolve(); expect(sent).toEqual([]);
});
