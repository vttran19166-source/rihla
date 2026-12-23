import { describe, expect, it } from "vitest";
import { accountId, nameFault, passwordFault, pickSave, readRecovery, type CloudSave, type Sync } from "../src/net/account";
import { newProfile } from "../src/core/profile";
import { PROTOCOL, slim, type ToClient } from "../src/net/protocol";
import { Room } from "../src/net/room";

describe("accounts", () => {
  it("capitals, spaces and letter forms do not make another account", () => { expect(accountId(" Ali  Baba ")).toBe("ali baba"); expect(accountId("ＡＬＩ")).toBe("ali"); expect(accountId("يوسف")).toBe("يوسف"); expect(accountId(5)).toBe(""); });
  it("a name is refused instead of changed", () => { for (const n of ["Ali", "يوسف", "Ali Baba 2"]) expect(nameFault(n)).toBeNull(); for (const n of ["", "ab", "a.b.c", "a  b", "<b>x</b>", "x".repeat(15), "a@b.nl"]) expect(nameFault(n)).toBeTruthy(); });
  it("passwords have a length", () => { expect(passwordFault("1234567")).toBeTruthy(); expect(passwordFault("12345678")).toBeNull(); expect(passwordFault("x".repeat(101))).toBeTruthy(); expect(passwordFault(null)).toBeTruthy(); });
  it("a recovery code may be typed loosely", () => expect(readRecovery(" bcdfg-hjklm npqrs")).toBe("BCDFGHJKLMNPQRS"));
  it("friends see the name of the account, not the one a page sends", () => {
    const p = newProfile(), out: ToClient[] = []; p.hero = "archer"; new Room("BCDFG").join(JSON.stringify({ k: "hello", v: PROTOCOL, name: "Someone else", key: "", me: slim(p) }), t => out.push(JSON.parse(t)), () => {}, "Yusuf");
    expect(out.flatMap(m => (m.k === "party" ? m.members.map(x => x.name) : []))).toContain("Yusuf");
  });
});
describe("which save counts", () => {
  const cloud: CloudSave = { rev: 4, by: "phone", save: "C" }, none: CloudSave = { rev: 0, by: "", save: null }, sync = (x: Partial<Sync>): Sync => ({ rev: 4, by: "phone", dirty: true, ...x });
  it("a new account takes the journey of the device", () => { expect(pickSave(none, null, null, "L", true)).toEqual({ use: "loose" }); expect(pickSave(none, "D", sync({}), "L", false)).toEqual({ use: "cache" }); expect(pickSave(none, null, null, null, true)).toEqual({ use: "new" }); });
  it("normally the server has the newest", () => { expect(pickSave(cloud, "D", sync({ dirty: false, rev: 2 }), null, false)).toEqual({ use: "cloud" }); expect(pickSave(cloud, null, null, null, true)).toEqual({ use: "cloud" }); });
  it("progress that was not sent goes on", () => { expect(pickSave(cloud, "D", sync({ by: "x" }), null, false)).toEqual({ use: "cache" }); expect(pickSave(cloud, "D", sync({ rev: 3 }), null, false)).toEqual({ use: "cache" }); });
  it("the player chooses when both went on", () => { expect(pickSave(cloud, "D", sync({ rev: 3, by: "x" }), null, false).ask).toBe("cache"); expect(pickSave(cloud, "C", sync({ rev: 3, by: "x" }), null, false).ask).toBeUndefined(); });
  it("an old journey on the device is offered when signing in, not at every visit", () => { expect(pickSave(cloud, null, null, "L", true).ask).toBe("loose"); expect(pickSave(cloud, null, null, "L", false).ask).toBeUndefined(); });
});
