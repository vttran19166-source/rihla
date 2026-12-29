import { readFileSync, statSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { Ear, EAR, RATE, Slower } from "../src/core/ear";
import { atSpeed, foils, hearing, HEARING, onceOnly, SPEEDS, type Next } from "../src/core/hearing";
import { Pieces } from "../src/core/pieces";
import { seeded } from "../src/core/rng";
import { plain } from "../src/core/said";
import { WORDS } from "../src/core/words";
import { deafError, offReason } from "../src/platform/voice";

const tone = (seconds: number, loud: number, rng = seeded(4)) => Float32Array.from({ length: seconds * RATE }, () => (rng() - 0.5) * 2 * loud);
const join = (...x: Float32Array[]) => { const all = new Float32Array(x.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of x) { all.set(p, at); at += p.length; } return all; };
const run = (ear: Ear, x: Float32Array) => { let how = "wait"; for (let i = 0; i < x.length && how !== "end" && how !== "quiet"; i += 128) how = ear.add(x.subarray(i, i + 128)); return how; };
describe("finding a word in the sound", () => {
  it("a word ends after a moment of quiet, and only the word is kept", () => { const ear = new Ear(); expect(run(ear, join(tone(1, 0.001), tone(0.6, 0.2), tone(2, 0.001)))).toBe("end"); const got = ear.take().length / RATE; expect(got).toBeGreaterThan(0.6); expect(got).toBeLessThan(0.6 + 2 * EAR.edge + 0.1); });
  it("it also works in a loud room and for a quiet voice", () => { const loud = new Ear(); expect(run(loud, join(tone(1, 0.02), tone(0.6, 0.3), tone(2, 0.02)))).toBe("end"); expect(loud.take().length / RATE).toBeLessThan(1.4); const soft = new Ear(); expect(run(soft, join(tone(1, 0.0005), tone(0.6, 0.02), tone(2, 0.0005)))).toBe("end"); expect(Math.max(...soft.take())).toBeCloseTo(0.7, 1); });
  it("in a room that is louder than ever the end is still found, and noise alone is no word", () => { const ear = new Ear(); expect(run(ear, join(tone(1.2, 0.15), tone(0.6, 0.6), tone(3, 0.15)))).toBe("end"); const got = ear.take().length / RATE; expect(got).toBeGreaterThan(0.6); expect(got).toBeLessThan(1.4); expect(run(new Ear(), tone(8, 0.2))).toBe("quiet"); });
  it("a click before the word is left out", () => { const ear = new Ear(); expect(run(ear, join(tone(0.5, 0.001), tone(0.04, 0.6), tone(1.2, 0.001), tone(0.6, 0.1), tone(2, 0.001)))).toBe("end"); expect(ear.take().length / RATE).toBeLessThan(1.4); });
  it("someone may speak at once", () => { expect(run(new Ear(), join(tone(0.5, 0.2), tone(1.5, 0.001)))).toBe("end"); });
  it("nothing said, or only a click, is no word", () => { expect(run(new Ear(), tone(8, 0.001))).toBe("quiet"); expect(run(new Ear(), join(tone(1, 0.001), tone(0.04, 0.4), tone(7, 0.001)))).toBe("quiet"); expect(new Ear().take()).toHaveLength(0); });
  it("nobody speaks for ever", () => { expect(run(new Ear(), join(tone(0.5, 0.001), tone(9, 0.2)))).toBe("end"); });
  it("every microphone gives the same length", () => { for (const from of [16_000, 44_100, 48_000]) { const s = new Slower(from); let n = 0; for (let i = 0; i < from; i += 128) n += s.add(new Float32Array(Math.min(128, from - i)).fill(0.5)).length; expect(Math.abs(n - RATE)).toBeLessThan(3); } });
});
const FILES = "public/voice/1/", list = gunzipSync(readFileSync(`${FILES}words.txt.gz`)).toString().split("\n"), pieces = new Pieces(list);
describe("the listener that comes with the game", () => {
  it("every word of the game can be written with its pieces and read again", () => { expect(list).toHaveLength(12_288); for (const w of WORDS) { const bare = w.ar.replace(/\p{M}/gu, ""); expect(pieces.text(pieces.ids(bare)), w.en).toBe(bare); } expect(pieces.text(pieces.ids("پO"))).toBe("پO"); });
  it("its files are small enough for the server, and the bar knows how large they are", () => { const code = readFileSync("src/platform/listener.worker.ts", "utf8").replace(/_/g, ""); for (const f of ["sound.onnx.gz", "words.onnx.gz", "words.txt.gz"]) { const n = statSync(FILES + f).size; expect(n, f).toBeLessThan(25 * 1024 * 1024); expect(code, f).toContain(String(n)); } const engine = statSync("node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm").size; expect(engine).toBeLessThan(25 * 1024 * 1024); expect(code).toContain(String(engine)); });
  it("what repeats itself is written once", () => { expect(onceOnly("باب باب باب")).toBe("باب"); expect(onceOnly("كم ثمنها؟ كم ثمنها؟")).toBe("كم ثمنها؟"); expect(onceOnly("أريد خبز خبز خبز")).toBe("أريد خبز"); expect(onceOnly("أين الباب")).toBe("أين الباب"); });
  it("a word is compared with others that sound alike", () => { const f = foils(["قَلْب"]); expect(f).toHaveLength(HEARING.alike + HEARING.others); expect(new Set(f).size).toBe(f.length); expect(f.map(plain)).not.toContain("قلب"); expect(foils(["a", "b"])).toEqual([]); });
  // a model that hears one text: its pieces are likely, and all others are not
  const hears = (text: string, sure = 12): Next => async ids => { const size = list.length, want = [1, ...pieces.ids(text), 2], rows = new Float32Array(ids.length * size); ids.forEach((_, i) => { rows[i * size + (want[i + 1] ?? 2)] = sure; }); return { rows, size }; }, nothing: Next = async ids => { const size = list.length, rows = new Float32Array(ids.length * size); ids.forEach((_, i) => { rows[i * size + 2] = 9; }); return { rows, size }; };
  const ask = (next: Next, ...hints: string[]) => hearing(next, nothing, new Map(), pieces, hints);
  it("the word that the game waits for comes first, and another one does not pass", async () => { expect((await ask(hears("مفتاح"), "مِفْتَاح"))[0]).toBe("مفتاح"); expect(await ask(hears("مدرسة"), "مِفْتَاح")).toEqual(["مدرسة"]); });
  it("a word that was hidden is found at another speed", async () => { const more = [async () => hears("مفتاح", 40), async () => hears("مفتاح", 40)]; expect(await ask(hears("مفتوح", 3), "مِفْتَاح")).toEqual(["مفتوح"]); expect((await hearing(hears("مفتوح", 3), nothing, new Map(), pieces, ["مِفْتَاح"], more))[0]).toBe("مِفْتَاح"); expect(await hearing(hears("مدرسة"), nothing, new Map(), pieces, ["مِفْتَاح"], [async () => hears("مدرسة"), async () => hears("مدرسة")], 3)).toEqual(["مدرسة"]); });
  it("it never writes other letters than Arabic ones", async () => { for (const t of ["On", "We", "W"]) for (const id of pieces.ids(t).filter(i => list[i] !== "▁")) expect(pieces.foreign(id), t).toBe(true); for (const w of WORDS) expect(pieces.ids(w.ar.replace(/\p{M}/gu, "")).some(id => pieces.foreign(id)), w.en).toBe(false); for (const t of await ask(hears("On We W"), "جَزِيرَة")) expect(t).not.toMatch(/[A-Za-z]/); });
  it("another speed makes the sound longer or shorter", () => { const x = tone(1, 0.2); for (const v of SPEEDS) expect(atSpeed(x, v).length).toBe(Math.floor(RATE / v)); });
  it("of a few sentences the right one is found", async () => { expect((await ask(hears("أريد خبز"), "أَيْنَ الْبَاب؟", "أُرِيدُ خُبْز", "شُكْرًا"))[0]).toBe("أُرِيدُ خُبْز"); });
  it("noise is nothing at all", async () => { expect(await ask(nothing, "بَاب")).toEqual([]); expect(await ask(nothing, "بَاب", "مَاء")).toEqual([]); });
});
describe("when a browser cannot listen", () => {
  it("only the microphone itself keeps the game from listening on its own", () => { for (const e of ["network", "service-not-allowed", "language-not-supported"]) expect(deafError(e), e).toBe(true); for (const e of ["not-allowed", "audio-capture"]) expect(deafError(e), e).toBe(false); });
  it("each error says what to do", () => { expect(offReason("NotAllowedError")).toContain("Allow it"); expect(offReason("NotFoundError")).toContain("No microphone"); expect(offReason("NotReadableError")).toContain("something else"); expect(offReason("load")).toContain("connection"); });
});
