import WORDS_JSON from "../content/words.json";
import type { Word } from "./game";
import type { Profile } from "./profile";
import { shuffle, type Rng } from "./rng";

/** All words, in the order they are taught: short and useful ones first. */
export const WORDS = WORDS_JSON as Word[];
export const wordOf = (ar: string) => WORDS.find(w => w.ar === ar);
/** New words on a map, and older ones that the gate asks as well. */
export const LESSON = 3, REVIEW = 2, LESSON_MAX = 12;
/** Right answers in a row that open a sealed find, by rarity. */
export const sealOf = (rarity: number) => (rarity >= 4 ? 3 : 2);

/** A word is met first (0), and then every right answer counts one. */
export const met = (p: Profile, w: Word) => p.words[w.ar] !== undefined;
export const knows = (p: Profile, w: Word) => p.words[w.ar] ?? 0;
export const metWords = (p: Profile) => WORDS.filter(w => met(p, w));
/** The words that a map teaches: the next new ones, and the weakest when all have been met. */
export const lessonOf = (p: Profile, n = LESSON) => { const fresh = WORDS.filter(w => !met(p, w)).slice(0, n); return fresh.length === n ? fresh : [...fresh, ...metWords(p).sort((a, b) => knows(p, a) - knows(p, b)).slice(0, n - fresh.length)]; };
export function meet(p: Profile, w: Word) { p.words[w.ar] ??= 0; }
/** Remembers an answer. A mistake makes the word come back sooner. */
export function answered(p: Profile, w: Word, right: boolean) { p.words[w.ar] = Math.max(0, knows(p, w) + (right ? 1 : -1)); if (right) p.lesson = p.lesson.filter(a => a !== w.ar); }
/** After a map: its words and a few weak older ones have to be answered before a new map opens. */
export function setLesson(p: Profile, words: Word[], rng: Rng) {
  for (const w of words) meet(p, w);
  const old = shuffle(metWords(p).filter(w => !words.includes(w) && !p.lesson.includes(w.ar)), rng).sort((a, b) => Math.min(4, knows(p, a)) - Math.min(4, knows(p, b))).slice(0, REVIEW);
  p.lesson = [...new Set([...p.lesson, ...words.map(w => w.ar), ...old.map(w => w.ar)])].slice(-LESSON_MAX);
}
/** Words for a sealed find: weak ones first, never the same twice. */
export function sealWords(p: Profile, n: number, rng: Rng): Word[] { const all = metWords(p), pool = all.length >= n ? all : [...all, ...WORDS.filter(w => !met(p, w)).slice(0, n - all.length)]; return shuffle(pool, rng).sort((a, b) => Math.min(3, knows(p, a)) - Math.min(3, knows(p, b))).slice(0, Math.max(n, Math.min(pool.length, n * 3))).sort(() => rng() - 0.5).slice(0, n); }

/** mean: Arabic, choose the picture. write: picture, choose the Arabic. hear: only the sound. spell: put the letters in order. */
export type Ask = "mean" | "write" | "hear" | "spell";
export interface Question { ask: Ask; word: Word; options: Word[]; letters: string[] }
/** Letters with the vowel marks that belong to them. */
export const lettersOf = (ar: string) => ar.match(/\p{L}\p{M}*/gu) ?? [];
/** The better a word is known, the harder it is asked. */
export function questionFor(p: Profile, word: Word, rng: Rng, sound = false): Question {
  const n = knows(p, word), letters = lettersOf(word.ar), spell = !word.ar.includes(" ") && letters.length >= 3 && letters.length <= 6;
  const kinds: Ask[] = n < 1 ? ["mean"] : n < 2 ? ["write"] : n < 3 ? [sound ? "hear" : "mean", "write"] : [...(spell ? (["spell", "spell"] as Ask[]) : []), "write", ...(sound ? (["hear"] as Ask[]) : [])], ask = kinds[Math.floor(rng() * kinds.length)]!;
  // wrong answers come from words that were met, so guessing by what looks new does not work
  const others = shuffle(WORDS, rng).sort((a, b) => Number(met(p, b)) - Number(met(p, a))).filter((o, i, all) => o.en !== word.en && o.pic !== word.pic && all.findIndex(x => x.en === o.en || x.pic === o.pic) === i).slice(0, 8);
  return { ask, word, options: shuffle([word, ...shuffle(others, rng).slice(0, 3)], rng), letters: ask === "spell" ? mixed(letters, rng) : [] };
}
function mixed(l: string[], rng: Rng) { let m = l; for (let i = 0; i < 6 && m.join() === l.join(); i++) m = shuffle(l, rng); return m; }
