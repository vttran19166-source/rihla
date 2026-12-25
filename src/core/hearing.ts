import { apart, plain } from "./said";
import { TAUGHT } from "./words";

/* Decides what was said, for the small listener that runs on the device (platform/listener.ts). Alone it often writes a word a little wrong. But the game always knows what it is waiting for, so it asks: how well does this word fit the sound, better than it fits mere noise, and better than other words? The numbers were found with recordings of real people, see docs/ARCHITECTURE.md. */
export const HEARING = { /** All as natural logarithms. How much worse than its own best guess a word may fit. */ slack: 8, /** How much better than noise it has to fit. */ gain: 3, /** How much of "fits noise too" is taken off, for one word and for a choice of sentences: the model likes short and common words whatever it hears. */ word: 0.5, choice: 1, /** The model would rather write nothing at all. */ nothing: 1, /** Other words that must not fit better: those most alike, and some that are not. */ alike: 5, others: 4, /** The most pieces it writes down. */ most: 24 } as const;
/** What the model gives: how likely each piece comes next, after these ones. */
export type Next = (ids: readonly number[]) => Promise<{ /** Pieces the model knows. */ size: number; /** A row of numbers for each piece that was given. */ rows: Float32Array }>;
export interface Speller { ids(text: string): number[]; text(ids: readonly number[]): string }
const START = 1, END = 2;

/** What repeats itself is written once: with short sounds the model goes round in circles. */
export function onceOnly(text: string): string {
  const w = text.split(/\s+/).filter(Boolean), out: string[] = [], same = (a: string, b: string) => (plain(a) || a) === (plain(b) || b);
  for (const x of w) { out.push(x); for (let n = 1; n <= out.length / 2; n++) if (out.slice(-n).every((y, i) => same(y, out[out.length - 2 * n + i]!))) { out.splice(-n); break; } } return out.join(" ");
}
/** Words of the game that the player could have said instead: the most alike, and a few of any kind. */
export function foils(hints: readonly string[]): string[] {
  const mine = new Set(hints.map(plain)), want = plain(hints[0] ?? ""), all = [...new Map(TAUGHT.map(w => [plain(w.ar), w.ar])).entries()].filter(([k]) => !mine.has(k)); if (hints.length > 1) return [];
  const near = all.map(([k, ar]) => ({ ar, d: apart(k, want) / Math.max(k.length, want.length) })).sort((a, b) => a.d - b.d), step = Math.floor((near.length - HEARING.alike) / HEARING.others);
  return [...near.slice(0, HEARING.alike), ...Array.from({ length: HEARING.others }, (_, i) => near[HEARING.alike + i * step + (want.length % step)]!)].map(x => x.ar);
}
/** The number in a row, as a logarithm of how likely it is. */
function chance(rows: Float32Array, size: number, row: number, id: number): number { let top = -Infinity, sum = 0; const from = row * size; for (let i = 0; i < size; i++) top = Math.max(top, rows[from + i]!); for (let i = 0; i < size; i++) sum += Math.exp(rows[from + i]! - top); return rows[from + id]! - top - Math.log(sum); }
/** The things that were probably said, the best first; nothing for noise. hints: what the game waits for; one of them comes first when it fits. noise: the model with noise in its ears, and known: how well words fit that, kept from one time to the next. */
export async function hearing(next: Next, noise: Next, known: Map<string, number>, speller: Speller, hints: readonly string[]): Promise<string[]> {
  const fit = async (model: Next, text: string) => { const ids = speller.ids(text); if (!ids.length) return -Infinity; const { rows, size } = await model([START, ...ids.slice(0, -1)]); return ids.reduce((n, id, i) => n + chance(rows, size, i, id), 0); };
  const ids = [START]; let nothing = false; for (let n = 0; n < HEARING.most; n++) {
    const { rows, size } = await next(ids), from = (ids.length - 1) * size; let best = END + 1; for (let i = best + 1; i < size; i++) if (rows[from + i]! > rows[from + best]!) best = i; const end = rows[from + END]! - rows[from + best]!;
    // the first piece is always written: for a short word the model often wants to end at once
    if (!n) nothing = end > HEARING.nothing; else if (end >= 0) break; ids.push(best); const w = speller.text(ids.slice(1)).split(" "); if (onceOnly(w.slice(0, -1).join(" ")).split(" ").length < w.length - 1) break;
  }
  const text = onceOnly(speller.text(ids.slice(1))), own = text && !nothing ? [text] : []; if (!hints.length || (hints.length === 1 && own.length && plain(text) === plain(hints[0]!))) return own;
  // with and without the signs on alif, because the model writes both
  const most = async (model: Next, ar: string) => { const bare = ar.replace(/[\u064b-\u065f\u0670]/g, "").replace(/ٱ/g, "ا").replace(/[.!؟?،,]/g, "").trim(); let n = -Infinity; for (const f of new Set([bare, bare.replace(/[أإ]/g, "ا")])) n = Math.max(n, await fit(model, f)); return n; };
  const part = hints.length > 1 ? HEARING.choice : HEARING.word, rate = async (ar: string) => { const n = await most(next, ar), any = known.get(ar) ?? (await most(noise, ar)); known.set(ar, any); return { ar, n, gain: n - any, worth: n - part * any }; };
  let top = await rate(hints[0]!); for (const ar of hints.slice(1)) { const x = await rate(ar); if (x.worth > top.worth) top = x; }
  if (top.gain < HEARING.gain || (hints.length === 1 && top.n < (await fit(next, text)) - HEARING.slack)) return own; for (const ar of foils(hints)) if ((await rate(ar)).worth > top.worth) return own;
  return [top.ar, ...own];
}
