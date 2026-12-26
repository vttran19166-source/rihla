import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { FRIENDS_MAX, isFriend, readFriends, toggleFriend } from "../src/core/friends";
import { newProfile, readProfile } from "../src/core/profile";
import { AGAIN, ASIDE, inviteTo, LIVE, MUTE, newGuest, NOTES, othersOf, readLobby, sayNo, SHOWN, type Guest, type Presence } from "../src/net/online";

const me = (x: Partial<Presence> = {}): Presence => ({ hero: "archer", level: 3, stage: null, party: false, ...x });
const guest = (name: string, t = 0, x: Partial<Presence> | null = {}): Guest => ({ ...newGuest(name, t), me: x && me(x) });
const names = (all: Guest[], id: string, now = 1, friends: string[] = []) => othersOf(all, id, friends, now).list.map(p => p.name);

describe("who is online", () => {
  it("shows the others, not oneself", () => {
    const all = [guest("Ali"), guest("Yusuf", 0, { stage: 2, level: 9 })];
    expect(names(all, "ali")).toEqual(["Yusuf"]); expect(othersOf(all, "yusuf", [], 1)).toEqual({ n: 1, list: [{ name: "Ali", ...me() }] }); expect(othersOf(all, "sara", [], 1).n).toBe(2);
  });
  it("a silent page is gone, and one who hides is not shown", () => { const all = [guest("Ali"), guest("Sara", 0, null)]; expect(names(all, "x", LIVE - 1)).toEqual(["Ali"]); expect(names(all, "x", LIVE)).toEqual([]); });
  it("shows an account with two pages once, as the newest page says", () => { const all = [guest("Ali", 5, { level: 8 }), guest("Ali", 2, { level: 7 })]; expect(othersOf(all, "x", [], 6)).toEqual({ n: 1, list: [{ name: "Ali", ...me({ level: 8 }) }] }); });
  it("friends come first, also when there are too many names", () => {
    const all = Array.from({ length: SHOWN + 20 }, (_, i) => guest(`P${100 + i}`)); all.push(guest("Zaynab")); const o = othersOf(all, "x", ["zaynab"], 1); expect(o.n).toBe(SHOWN + 21); expect(o.list).toHaveLength(SHOWN); expect(o.list[0]!.name).toBe("Zaynab");
  });
  it("trusts nothing that comes in", () => {
    const say = (x: object) => readLobby(JSON.stringify({ k: "here", me: { ...me(), ...x } }));
    expect(say({ name: "Someone else" })).toEqual({ k: "here", me: me() }); expect(say({ stage: STAGES.length - 1 })).toBeTruthy(); expect(say({ stage: ASIDE })).toBeTruthy(); expect(say({ level: 1e9 })).not.toEqual({ k: "here", me: me({ level: 1e9 }) });
    for (const bad of [{ hero: "<b>" }, { level: "9" }, { level: 1.5 }, { stage: STAGES.length }, { stage: -2 }, { stage: "0" }]) expect(say(bad)).toBeNull();
    for (const t of ["", "null", "5", "[]", '{"k":"here"}', '{"k":"x"}', '{"k":"invite","to":"Ali"}', '{"k":"invite","to":"","code":"BCDFG"}', '{"k":"no"}', 5, `{"k":"hidden","x":"${"x".repeat(5000)}"}`]) expect(readLobby(t)).toBeNull();
    expect(readLobby('{"k":"invite","to":"<Ali>","code":"bcdfg"}')).toEqual({ k: "invite", to: "Ali", code: "BCDFG" }); expect(readLobby('{"k":"list","friends":[5,"Ali",null]}')).toEqual({ k: "list", friends: ["Ali"] }); expect(readLobby('{"k":"list"}')).toEqual({ k: "list", friends: [] });
  });
});
describe("invitations", () => {
  it("reach every open page of the player, not oneself and nobody who is away or hides", () => {
    const ali = guest("Ali"), all = [ali, guest("Sara"), guest("Sara", 1), guest("Omar", 0, null)]; expect(inviteTo(all, ali, "SARA", 2)).toHaveLength(2); expect(inviteTo(all, ali, "Omar", 2)).toEqual([]); expect(inviteTo(all, ali, "Ali", 2)).toEqual([]); expect(inviteTo(all, ali, "Nobody", 2)).toEqual([]); expect(inviteTo([ali, guest("Huda")], ali, "Huda", LIVE)).toEqual([]);
  });
  it("cannot be sent again and again", () => { const ali = guest("Ali"), all = [ali, guest("Sara")]; expect(inviteTo(all, ali, "Sara", 0)).toHaveLength(1); expect(inviteTo(all, ali, "Sara", AGAIN - 1)).toEqual([]); expect(inviteTo(all, ali, "Sara", AGAIN)).toHaveLength(1); });
  it("stay away for a while from who said no", () => { const ali = guest("Ali"), sara = guest("Sara"); sayNo(sara, "Ali", 0); sara.t = ali.t = MUTE; expect(inviteTo([sara], ali, "Sara", MUTE - 1)).toEqual([]); expect(inviteTo([sara], ali, "Sara", MUTE + AGAIN)).toHaveLength(1); });
  it("the notes stay small", () => { const g = guest("Ali"); for (let i = 0; i < 99; i++) sayNo(g, `P${i}`, i); expect(Object.keys(g.muted)).toHaveLength(NOTES); expect(g.muted.p98).toBe(98); });
});
describe("friends", () => {
  it("are added and taken off, whatever the capitals", () => { const p = newProfile(); expect(toggleFriend(p, "Ali")).toBe(true); expect(isFriend(p.friends, "ALI")).toBe(true); toggleFriend(p, "ali"); expect(p.friends).toEqual([]); });
  it("have a limit", () => { const p = newProfile(); for (let i = 0; i < FRIENDS_MAX; i++) toggleFriend(p, `P${i}`); expect(toggleFriend(p, "Ali")).toBe(false); expect(p.friends).toHaveLength(FRIENDS_MAX); });
  it("are read from any save", () => { expect(readFriends(["Ali", "ali", 5, "<b>", "", " ", "يوسف", "x".repeat(15)])).toEqual(["Ali", "يوسف"]); expect(readProfile({ ...newProfile(), friends: undefined, seen: undefined })).toMatchObject({ friends: [], seen: true }); expect(readProfile({ ...newProfile(), friends: ["Ali"], seen: false })).toMatchObject({ friends: ["Ali"], seen: false }); });
});
