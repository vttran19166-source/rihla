import * as ort from "onnxruntime-web/wasm";
import { RATE } from "../core/ear";
import { atSpeed, hearing, SPEEDS, type Next } from "../core/hearing";
import { Pieces } from "../core/pieces";
import { seeded } from "../core/rng";

/* Understands Arabic on the device itself. The sound comes from the page and goes nowhere else. */
export type ToListener = { k: "load"; files: { sound: string; words: string; list: string; engine: string } } | { k: "hear"; id: number; sound: Float32Array; hints: string[]; missed: number };
export type FromListener = { k: "part"; part: number } | { k: "ready" } | { k: "failed"; why: string } | { k: "heard"; id: number; texts: string[] };
const page = self as unknown as { postMessage(m: FromListener): void; onmessage: ((e: MessageEvent<ToListener>) => void) | null };
const STORE = "rihla-voice";
/** Bytes of each file as they are on the server, for the bar: what is on the way may be packed smaller. */
const SIZES = { sound: 6488475, words: 12301680, list: 42261, engine: 14_848_852 } as const;
let ready: { sound: ort.InferenceSession; words: ort.InferenceSession; pieces: Pieces } | null = null;

/** Reads a file, from what this device kept or from the server. fresh: a broken copy may be in the memory of the browser. */
async function read(url: string, store: Cache | null, on: (bytes: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  const kept = await store?.match(url); let r = kept ?? (await fetch(url)); if (!r.ok) r = await fetch(url, { cache: "reload" }); if (!r.ok || (r.headers.get("content-type") ?? "").includes("text/html")) throw new Error(`${r.status} ${url}`);
  const parts: Uint8Array[] = []; let n = 0; const from = r.body!.getReader(); for (;;) { const { done, value } = await from.read(); if (done) break; parts.push(value); n += value.length; on(n); }
  const all = new Uint8Array(n); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
  if (!kept) await store?.put(url, new Response(all, { headers: { "content-type": "application/octet-stream" } })).catch(() => 0); return open(all);
}
/** The files are packed; some servers unpack them on the way. */
async function open(x: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> { return x[0] === 0x1f && x[1] === 0x8b ? new Uint8Array(await new Response(new Blob([x]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()) : x; }
async function load(files: Extract<ToListener, { k: "load" }>["files"]) {
  const store = typeof caches === "undefined" ? null : await caches.open(STORE).catch(() => null), names = ["sound", "words", "list", "engine"] as const, have = { sound: 0, words: 0, list: 0, engine: 0 }, all = names.reduce((n, k) => n + SIZES[k], 0); let told = -1;
  const [sound, words, list, engine] = await Promise.all(names.map(k => read(files[k], store, n => { have[k] = Math.min(n, SIZES[k]); const part = Math.floor((100 * names.reduce((s, k) => s + have[k], 0)) / all); if (part !== told) page.postMessage({ k: "part", part: (told = part) / 100 }); })));
  // what belongs to an older version goes
  if (store) for (const r of await store.keys()) if (!Object.values(files).includes(r.url)) await store.delete(r);
  ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmBinary = engine!.buffer; ort.env.logLevel = "error"; const start = (x: Uint8Array) => ort.InferenceSession.create(x, { executionProviders: ["wasm"] });
  ready = { sound: await start(sound!), words: await start(words!), pieces: new Pieces(new TextDecoder().decode(list!).split("\n")) };
}
const listen = async (sound: Float32Array) => { const x = new Float32Array(Math.ceil(sound.length / 80) * 80); x.set(sound); return (await ready!.sound.run({ input_values: new ort.Tensor("float32", x, [1, x.length]) })).last_hidden_state!; };
const after = (heard: ort.Tensor): Next => async ids => { const { logits } = await ready!.words.run({ input_ids: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]), encoder_hidden_states: heard }); return { rows: logits!.data as Float32Array, size: logits!.dims[2]! }; };
let noise: Next | null = null; const known = new Map<string, number>();
async function hear(sound: Float32Array, hints: string[], missed: number): Promise<string[]> {
  if (!noise) { const rng = seeded(1); noise = after(await listen(Float32Array.from({ length: RATE }, () => (rng() - 0.5) * 0.3))); }
  return hearing(after(await listen(sound)), noise, known, ready!.pieces, hints, SPEEDS.map(v => async () => after(await listen(atSpeed(sound, v)))), missed);
}
const why = (e: unknown) => (e instanceof Error ? e.message : String(e));
page.onmessage = e => {
  const m = e.data; if (m.k === "load") { load(m.files).then(() => page.postMessage({ k: "ready" }), x => page.postMessage({ k: "failed", why: why(x) })); return; }
  hear(m.sound, m.hints, m.missed).then(texts => page.postMessage({ k: "heard", id: m.id, texts }), x => page.postMessage({ k: "failed", why: why(x) }));
};
