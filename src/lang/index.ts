/**
 * The language that explains the game. Arabic stays the language that is learned.
 *
 * The code is written in plain English. While the game is built, tools/texts.ts puts a call of T around every text that the languages here (fr.json and so on) know, so nothing has to be done for a new text but translating it (npm run texts).
 * T is only written by hand for single small words, and for texts that are put together: T("time"), T("{0} {1}", style, base).
 * Nothing here knows the browser: which language it is comes from platform/language.ts, before the game is loaded. On the server and in the tests it is always English.
 */
export const LANGS = ["en", "fr", "es", "nl", "zh", "tr", "ur"] as const;
export type Lang = (typeof LANGS)[number];
/** name: as it calls itself. short: for the button that shows the meaning of the Arabic. rtl: written from right to left. */
export const LANGUAGES: Record<Lang, { name: string; short: string; tag: string; rtl?: true }> = { en: { name: "English", short: "EN", tag: "en" }, fr: { name: "Français", short: "FR", tag: "fr" }, es: { name: "Español", short: "ES", tag: "es" }, nl: { name: "Nederlands", short: "NL", tag: "nl" }, zh: { name: "中文", short: "中", tag: "zh-Hans" }, tr: { name: "Türkçe", short: "TR", tag: "tr" }, ur: { name: "اردو", short: "اردو", tag: "ur", rtl: true } };
export interface Book { /** English to this language. */ texts: Record<string, string>; /** The words to learn, by their Arabic. */ words: Record<string, string> }

let now: Lang = "en", book: Book | null = null;
export const lang = () => now;
/** For numbers and dates. */
export const locale = () => LANGUAGES[now].tag;
/** French has a space before ? ! : ; that does not end a line. */
const tied = (b: Book): Book => ({ words: b.words, texts: Object.fromEntries(Object.entries(b.texts).map(([k, v]) => [k, v.replace(/ (?=[?!:;»])|(?<=«) /g, "\u00a0")])) });
/** Between letters from right to left "+3" would be shown as "3+": a mark that cannot be seen keeps the sign in front. */
const signed = (s: string) => s.replace(/(^|[^\w\u200e])([+−×])(?=\d)/g, "$1\u200e$2");
export function useBook(l: Lang, b: Book | null) { now = l; book = l === "fr" && b ? tied(b) : b; made.clear(); patterns = null; }

type Part = string | number | { of: number; forms: string[] };
const made = new Map<string, Part[]>();
/** "{0}" is what is put in, "{0|day|days}" one of two words by the number in it. */
function partsOf(text: string): Part[] {
  let p = made.get(text); if (!p) made.set(text, (p = text.split(/(\{\d+(?:\|[^{}]*)?\})/).filter(Boolean).map(x => { const m = /^\{(\d+)(?:\|([^{}]*))?\}$/.exec(x); return !m ? x : m[2] === undefined ? Number(m[1]) : { of: Number(m[1]), forms: m[2].split("|") }; }))); return p;
}
/** One thing, or more. French counts nought as one. */
const single = (x: unknown) => { const n = Number(String(x).replace(/<[^>]*>|[^\d.,-]/g, "").replace(",", ".")); return now === "fr" ? Math.abs(n) < 2 : n === 1; };
/** Words that run together: "de le" is "du". Only needed where something was put in. */
const joined = (s: string) => (now === "fr" ? s.replace(/\b([Dd])e le (?=\p{L})/gu, "$1u ").replace(/\b([Dd])e les (?=\p{L})/gu, "$1es ").replace(/(^|[^\p{L}])([àÀ]) le (?=\p{L})/gu, (_, a: string, b: string) => `${a}${b === "à" ? "au" : "Au"} `).replace(/(^|[^\p{L}])([àÀ]) les (?=\p{L})/gu, (_, a: string, b: string) => `${a}${b === "à" ? "aux" : "Aux"} `) : now === "es" ? s.replace(/\b([Dd])e el (?=\p{L})/gu, "$1el ").replace(/\b([Aa]) el (?=\p{L})/gu, "$1l ") : s);
/** What comes after "//" only tells two equal texts apart. */
const bare = (key: string) => { const i = key.indexOf("//"); return i < 0 ? key : key.slice(0, i); };
export function T(key: string, ...put: unknown[]): string {
  const text = (book && Object.hasOwn(book.texts, key) ? book.texts[key] : undefined) ?? bare(key); if (!put.length) return now === "ur" ? signed(text) : text;
  const out = partsOf(text).map(p => (typeof p === "string" ? p : typeof p === "number" ? String(put[p] ?? "") : (p.forms[single(put[p.of]) ? 0 : 1] ?? p.forms[0]!))).join(""); return now === "ur" ? signed(out) : joined(out);
}
/** What a word to learn means. */
export const meaning = (ar: string, en: string) => book?.words[ar] ?? en;
/** "a, b and c" */
export const listed = (l: readonly string[]) => (l.length < 2 ? (l[0] ?? "") : T("{0} and {1}", l.slice(0, -1).join(T(", ")), l.at(-1)));

let patterns: [RegExp, string][] | null = null;
/** A text that the server of a party made. It only speaks English, so the sentence is looked up again here. */
export function fromServer(text: string): string {
  if (!book) return text; if (Object.hasOwn(book.texts, text)) return book.texts[text]!;
  patterns ??= Object.keys(book.texts).filter(k => k.includes("{0}") && !k.includes("//") && !k.includes("<") && /\p{L}{3}/u.test(k)).sort((a, b) => b.length - a.length).map(k => [new RegExp(`^${k.split(/\{\d+\}/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)")}$`, "u"), k]);
  for (const [r, k] of patterns) { const m = r.exec(text); if (m) return T(k, ...m.slice(1).map(fromServer)); } return text;
}
