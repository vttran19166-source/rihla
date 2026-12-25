import { describe, expect, it } from "vitest";
import { actionsOf, bind, canBind, keyMap, keyName, noBinds, readBinds, type WalkMode } from "../src/core/keys";
import { newProfile, readProfile } from "../src/core/profile";

const MODES: WalkMode[] = ["click", "keys"];
const single = (mode: WalkMode, b = noBinds()) => { const all = Object.values(keyMap(mode, b)).flat(); expect(new Set(all).size).toBe(all.length); };
describe("keys", () => {
  it("every action has its own key in both ways to walk", () => { for (const m of MODES) { single(m); const map = keyMap(m, noBinds()); for (const a of actionsOf(m)) { expect(map[a.id as "bag"][0]).toBe(a[m][0]); expect(a[m].every(canBind)).toBe(true); } } expect(keyMap("click", noBinds()).bag).toEqual(["KeyI", "KeyB"]); });
  it("a taken key changes places with the old one", () => { const b = noBinds(); expect(bind("click", b, "bag", "KeyQ")).toBe("skill0"); const m = keyMap("click", b); expect(m.bag[0]).toBe("KeyQ"); expect(m.skill0[0]).toBe("KeyI"); single("click", b); expect(b.keys).toEqual({}); expect(bind("click", b, "bag", "KeyI")).toBe("skill0"); expect(b.click).toEqual({}); });
  it("a second key gives way to a chosen one", () => { const b = noBinds(); expect(bind("click", b, "potion", "Digit1")).toBe(null); const m = keyMap("click", b); expect(m.potion[0]).toBe("Digit1"); expect(m.skill0).toEqual(["KeyQ"]); single("click", b); });
  it("choosing the same key again changes nothing", () => { const b = noBinds(); expect(bind("keys", b, "use", "KeyE")).toBe(null); expect(b).toEqual(noBinds()); });
  it("no action ever loses its key, whatever is pressed", () => { for (const m of MODES) { const b = noBinds(), acts = actionsOf(m), codes = acts.flatMap(a => a[m]).concat("KeyC", "Comma", "Digit0"); let q = 7; for (let i = 0; i < 400; i++) { q = (q * 16807) % 2147483647; bind(m, b, acts[q % acts.length]!.id as "bag", codes[(q >> 8) % codes.length]!); single(m, b); const map = keyMap(m, b); for (const a of acts) expect(map[a.id as "bag"].length).toBeGreaterThan(0); } } });
  it("keeps the chosen keys in a save and refuses nonsense", () => {
    const p = newProfile(); bind("click", p.binds, "bag", "Comma"); expect(readProfile(JSON.parse(JSON.stringify(p))).binds).toEqual({ click: { bag: "Comma" }, keys: {} });
    expect(readProfile({ version: 1 }).binds).toEqual(noBinds()); expect(readBinds({ click: { bag: "Escape", skills: 4, nothing: "KeyC" }, keys: "x" })).toEqual(noBinds()); expect(readBinds(null)).toEqual(noBinds());
  });
  it("writes keys as they are on the keyboard", () => { expect(["KeyQ", "Digit4", "Space", "ShiftLeft", "Comma", "Numpad3", undefined].map(keyName)).toEqual(["Q", "4", "Space", "Shift", ",", "Num 3", "–"]); });
});
