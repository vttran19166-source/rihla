import engine from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import type { FromListener, ToListener } from "./listener.worker";

/* The listener of the game: a small speech recognition that is loaded once and then works on the device, in every browser. tools/build-page.mjs leaves this file out. */
const VOICE = "voice/1";
/** What has to be loaded the first time, in megabytes, for the player. */
export const LISTENER_MB = 25;
export const canLoad = () => typeof WebAssembly === "object" && typeof Worker === "function" && typeof DecompressionStream === "function";
let worker: Worker | null = null, loading: Promise<void> | null = null, done = false, part = 0, count = 0; const waiting = new Map<number, (texts: string[]) => void>(), bars = new Set<(part: number) => void>();
let fail: (why: string) => void = () => {};
/** Loads it, or gives what is loaded already. on: how far it is, 0 to 1. */
export function prepare(on?: (part: number) => void): Promise<void> {
  if (on && !done) { bars.add(on); on(part); }
  return (loading ??= new Promise<void>((ok, no) => {
    const w = (worker = new Worker(new URL("./listener.worker.ts", import.meta.url), { type: "module" })), at = (f: string) => new URL(f, document.baseURI).href;
    // the next try begins anew
    fail = why => { w.terminate(); worker = null; loading = null; done = false; part = 0; bars.clear(); for (const f of waiting.values()) f([]); waiting.clear(); no(new Error(why)); };
    w.onerror = e => fail(e.message || "worker"); w.onmessage = (e: MessageEvent<FromListener>) => {
      const m = e.data; if (m.k === "part") { part = m.part; for (const f of bars) f(part); } else if (m.k === "ready") { done = true; bars.clear(); ok(); } else if (m.k === "failed") fail(m.why); else { waiting.get(m.id)?.(m.texts); waiting.delete(m.id); }
    };
    w.postMessage({ k: "load", files: { sound: at(`${VOICE}/sound.onnx.gz`), words: at(`${VOICE}/words.onnx.gz`), list: at(`${VOICE}/words.txt.gz`), engine: at(engine) } } satisfies ToListener);
  }));
}
/** What was probably said, the best first; nothing when it was no speech. */
export async function understand(sound: Float32Array, hints: readonly string[], missed = 0): Promise<string[]> {
  await prepare(); return new Promise(ok => { const id = ++count; waiting.set(id, ok); worker!.postMessage({ k: "hear", id, sound, hints: [...hints], missed } satisfies ToListener, [sound.buffer]); });
}
