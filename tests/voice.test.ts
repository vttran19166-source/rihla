import { nextVoice } from "../src/platform/device";
import { describe, expect, it } from "vitest";
import { CALL } from "../src/content/calls";
import { callAllies, callChoice, isCall } from "../src/core/calls";
import { noInput } from "../src/core/game";
import { gather } from "../src/core/allies";
import { seeded } from "../src/core/rng";
import { apart, plain, said } from "../src/core/said";
import { aloud, questionFor, WORDS } from "../src/core/words";
import { offReason } from "../src/platform/voice";
import { empty, player } from "./helpers";

const word = (en: string) => WORDS.find(w => w.en === en)!;
describe("words said aloud", () => {
  it("vowel marks, hamza and the article make no difference", () => { expect(plain("أَرْبَعَة")).toBe("اربعه"); expect(said(["ماء"], word("water"))).toBe(true); expect(said(["الماء"], word("water"))).toBe(true); expect(said(["ما هذا", "هذا ماء"], word("water"))).toBe(true); });
  it("every word of the game is understood when it is written without marks", () => { for (const w of WORDS) expect(said([w.ar.replace(/\p{M}/gu, "")], w), w.en).toBe(true); });
  it("no word of the game passes for another", () => { const wrong: string[] = []; for (const a of WORDS) for (const b of WORDS) if (a.en !== b.en && !a.ar.includes(" ") && plain(a.ar) !== plain(b.ar) && said([a.ar], b)) wrong.push(`${a.en} for ${b.en}`); expect(wrong).toEqual([]); });
  it("numbers may come as digits, and something else is refused", () => { expect(said(["4"], word("four"))).toBe(true); expect(said(["٤"], word("four"))).toBe(true); expect(said(["5"], word("four"))).toBe(false); expect(said(["", "hello"], word("water"))).toBe(false); expect(apart("abc", "abd")).toBe(1); });
  it("a word that is known well is asked without showing it", () => { const p = player(), w = word("water"), q = () => aloud(p, questionFor(p, w, seeded(1))); expect(q().help).toBe(true); p.words[w.ar] = 5; expect(q().help).toBe(false); expect(q().instead).not.toBe("say"); });
});
describe("when speaking does not work", () => {
  it("only a refused microphone is blamed on the permission", () => { expect(offReason("not-allowed")).toContain("Allow it"); expect(offReason("audio-capture")).toContain("No microphone"); for (const e of ["network", "service-not-allowed", "language-not-supported"]) expect(offReason(e), e).toContain("not the problem"); });
});
describe("calling the companions", () => {
  it("knows the call in all its forms, and no other command", () => { for (const t of ["تعال", "تَعَالَ", "يا جمل تعال", "تعالى", "تعالوا"]) expect(isCall([t]), t).toBe(true); expect(isCall(["قف", "اذهب", "come"])).toBe(false); const c = callChoice(seeded(2)); expect(c).toHaveLength(3); expect(c).toContain(CALL.ar); });
  it("they run to the hero, get up, and need a while before the next call", () => {
    const g = empty(0); gather(g); expect(g.allies.length).toBeGreaterThan(0); const a = g.allies[0]!, h = g.hero; a.down = 10; a.health = 0; const input = { ...noInput(), unit: 3 }; g.step(1 / 60, input); for (let i = 0; i < 20; i++) g.step(1 / 60, noInput()); expect(a.down).toBeLessThanOrEqual(0); expect(a.health).toBeGreaterThan(0);
    expect(callAllies(g)).toBe(false); g.me.callWait = 0; const at = { x: h.x, y: h.y }; g.go(at, 4, 0, 0.25); g.go(at, 0, 4, 0.25); a.x = at.x; a.y = at.y; const far = Math.hypot(a.x - h.x, a.y - h.y); expect(callAllies(g)).toBe(true); for (let i = 0; i < 90; i++) g.step(1 / 60, noInput()); expect(Math.hypot(a.x - h.x, a.y - h.y)).toBeLessThan(Math.min(2.2, far)); expect(g.me.callWait).toBeGreaterThan(10);
  });
  it("nothing happens in camp or while the hero is down", () => { const g = empty(0); gather(g); g.hero.dead = true; expect(callAllies(g)).toBe(false); });
  it("the Arabic voices of a device take turns", () => {
    const v = (lang: string, voiceURI: string, localService = true) => ({ lang, voiceURI, localService }), all = [v("en-US", "e"), v("ar-SA", "a"), v("ar-EG", "b"), v("ar-AE", "net", false)];
    for (const r of [0, 0.5, 0.99]) { expect(nextVoice(all, "a", () => r)!.voiceURI).toBe("b"); expect(["a", "b"]).toContain(nextVoice(all, "", () => r)!.voiceURI); } expect(nextVoice([v("ar-SA", "a")], "a")!.voiceURI).toBe("a"); expect(nextVoice([v("en-US", "e")], "")).toBeUndefined(); expect(nextVoice([], "")).toBeUndefined();
  });
});
