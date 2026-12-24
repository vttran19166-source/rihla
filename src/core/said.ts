import type { Word } from "./game";
import { TAUGHT } from "./words";

/** Arabic without vowel marks, and with one shape for letters that are often mixed up in writing. */
export const plain = (s: string) => s.normalize("NFC").replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى|ئ/g, "ي").replace(/ؤ/g, "و").replace(/ة/g, "ه").replace(/ء/g, "");
/** Browsers write numbers as digits. */
const NUMBERS = ["صفر", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة"];
const digits = (s: string) => s.replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/\d+/g, n => ` ${NUMBERS[Number(n)] ?? ""} `);
/** The words of a text, each without the article. */
const tokens = (s: string) => plain(digits(s)).split(/[^\u0621-\u064a]+/).filter(Boolean).map(t => (t.length > 3 ? t.replace(/^ال/, "") : t));
const key = (s: string) => tokens(s).join("");
/** How many letters have to be changed, added or left out. */
export function apart(a: string, b: string): number { let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const next = [i]; for (let k = 1; k <= b.length; k++) next.push(Math.min(row[k]! + 1, next[k - 1]! + 1, row[k - 1]! + Number(a[i - 1] !== b[k - 1]))); row = next; } return row[b.length]!; }
const slack = (n: number) => (n >= 9 ? 2 : n >= 4 ? 1 : 0);
let keys: Set<string> | null = null;
/** Whether one of the things that were understood is this word. A letter may differ in longer words, unless that makes another word of the game. */
export function said(heard: readonly string[], w: Word): boolean {
  const want = key(w.ar), long = want.length; keys ??= new Set(TAUGHT.map(x => key(x.ar)));
  return heard.some(t => { const parts = tokens(t); for (let i = 0; i < parts.length; i++) for (let k = i + 1; k <= Math.min(parts.length, i + 6); k++) { const got = parts.slice(i, k).join(""); if (got === want || (!keys!.has(got) && apart(got, want) <= slack(long))) return true; } return false; });
}
/** Which of a few sentences was said, or -1. Only the words that the others do not have decide, so "I want a sword", "a sword" and a small mishearing all work. */
export function saidWhich(heard: readonly string[], sentences: readonly string[]): number {
  const all = sentences.map(tokens), own = all.map((l, i) => l.filter(t => !all.some((o, k) => k !== i && o.includes(t))));
  for (const text of heard) {
    const got = tokens(text), part = own.map((l, i) => { const list = l.length ? l : all[i]!; return list.filter(t => got.some(g => g === t || (!all.some(o => o.includes(g)) && apart(g, t) <= slack(t.length)))).length / list.length; });
    const best = Math.max(...part); if (best >= 0.5 && part.filter(n => n === best).length === 1) return part.indexOf(best);
  }
  return -1;
}
