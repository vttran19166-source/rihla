import WORDS_JSON from "../content/words.json";
import PHRASES_JSON from "../content/phrases.json";
import type { Word } from "./game";
import type { Profile } from "./profile";
import { shuffle, type Rng } from "./rng";
import { countWord } from "./bounties";

/** All words, in the order they are taught: short and useful ones first. */
export const WORDS = WORDS_JSON as Word[];
/** Two or three words together, taught after the first few maps. */
export const PHRASES = PHRASES_JSON as Word[];
const ALL = [...WORDS, ...PHRASES];
export const isPhrase = (w: Word) => PHRASES.includes(w);
export const wordOf = (ar: string) => ALL.find(w => w.ar === ar);
/** New words on a map, and older ones that the gate asks as well. */
export const LESSON = 4, REVIEW = 3, LESSON_MAX = 14;
/** From this many words on, every map also teaches a phrase. */
export const PHRASE_FROM = 12;
/** Right answers in a row that open a sealed find, by rarity. */
export const sealOf = (rarity: number) => (rarity >= 4 ? 3 : 2);

/** A word is met first (0), and then every right answer counts one. */
export const met = (p: Profile, w: Word) => p.words[w.ar] !== undefined;
export const knows = (p: Profile, w: Word) => p.words[w.ar] ?? 0;
export const metWords = (p: Profile) => ALL.filter(w => met(p, w));
/** The words that a map teaches: the next new ones, and the weakest when all have been met. */
export const lessonOf = (p: Profile, n = LESSON) => { const fresh = WORDS.filter(w => !met(p, w)).slice(0, n), phrase = metWords(p).length >= PHRASE_FROM ? PHRASES.find(w => !met(p, w)) : undefined; return [...fresh, ...(phrase ? [phrase] : []), ...(fresh.length < n ? metWords(p).sort((a, b) => knows(p, a) - knows(p, b)).slice(0, n - fresh.length) : [])]; };
export function meet(p: Profile, w: Word) { p.words[w.ar] ??= 0; }
/** Remembers an answer. A mistake makes the word come back sooner. */
export function answered(p: Profile, w: Word, right: boolean) { p.words[w.ar] = Math.max(0, knows(p, w) + (right ? 1 : -1)); if (right) { p.lesson = p.lesson.filter(a => a !== w.ar); countWord(p); } }
/** After a map: its words and a few weak older ones have to be answered before a new map opens. */
export function setLesson(p: Profile, words: Word[], rng: Rng) {
  for (const w of words) meet(p, w);
  const old = shuffle(metWords(p).filter(w => !words.includes(w) && !p.lesson.includes(w.ar)), rng).sort((a, b) => Math.min(4, knows(p, a)) - Math.min(4, knows(p, b))).slice(0, REVIEW);
  p.lesson = [...new Set([...p.lesson, ...words.map(w => w.ar), ...old.map(w => w.ar)])].slice(-LESSON_MAX);
}
/** Words for a sealed find: weak ones first, never the same twice. */
export function sealWords(p: Profile, n: number, rng: Rng): Word[] { const all = metWords(p), pool = all.length >= n ? all : [...all, ...WORDS.filter(w => !met(p, w)).slice(0, n - all.length)]; return shuffle(pool, rng).sort((a, b) => Math.min(3, knows(p, a)) - Math.min(3, knows(p, b))).slice(0, Math.max(n, Math.min(pool.length, n * 3))).sort(() => rng() - 0.5).slice(0, n); }

/** mean: Arabic, choose the picture. read: Arabic, choose the English, without a picture. write: picture, choose the Arabic. hear: only the sound. spell: put the letters in order, or the words of a phrase. */
/** say: picture and meaning, said aloud. */
export type Ask = "say" | "mean" | "read" | "write" | "hear" | "spell";
export interface Question { ask: Ask; word: Word; options: Word[]; letters: string[]; /** How many of the letters are needed; later there are some too many. */ need: number; /** say: the Arabic is shown too; and how it is asked when speaking does not work. */ help?: boolean; instead?: Ask }
/** The same question, to be answered aloud. A word that is known well is asked without showing it. */
export const aloud = (p: Profile, q: Question): Question => ({ ...q, ask: "say", help: knows(p, q.word) < 3, instead: q.ask === "say" ? "write" : q.ask });
/** Letters with the vowel marks that belong to them. */
export const lettersOf = (ar: string) => ar.match(/\p{L}\p{M}*/gu) ?? [];
/** What has to be put in order: the letters of a word, or the words of a phrase. */
export const partsOf = (w: Word) => (isPhrase(w) ? w.ar.split(" ") : lettersOf(w.ar));
export const joined = (w: Word, parts: string[]) => parts.join(isPhrase(w) ? " " : "");
/** How many letters two words share: what looks alike is harder to tell apart. */
const known = new Map<string, Set<string>>(), bare = (ar: string) => { let s = known.get(ar); if (!s) known.set(ar, (s = new Set(ar.replace(/\p{M}/gu, "").replace(/^ال/, "")))); return s; };
const likeness = (a: Word, b: Word) => { const x = bare(a.ar), y = bare(b.ar); let n = 0; for (const c of x) if (y.has(c)) n++; return n / Math.max(x.size, y.size); };
/** The better a word is known, the harder it is asked. */
export function questionFor(p: Profile, word: Word, rng: Rng, sound = false): Question {
  const n = knows(p, word), phrase = isPhrase(word), parts = partsOf(word), spell = phrase || (!word.ar.includes(" ") && parts.length >= 3 && parts.length <= 7);
  const hear: Ask[] = sound ? ["hear"] : [], kinds: Ask[] = n < 1 ? ["mean"] : n < 2 ? ["write", ...(phrase ? (["spell"] as Ask[]) : [])] : n < 3 ? [...hear, "read", "write"] : [...(spell ? (["spell", "spell"] as Ask[]) : []), "read", "write", ...hear], ask = kinds[Math.floor(rng() * kinds.length)]!;
  // wrong answers come from words that were met, so guessing by what looks new does not work; for a word that is known well they look alike
  const pool = phrase ? PHRASES : WORDS, like = n >= 2 && (ask === "write" || ask === "read" || ask === "hear") ? 0.9 : 0;
  const others = shuffle(pool, rng).sort((a, b) => Number(met(p, b)) - Number(met(p, a)) + like * 3 * (likeness(word, b) - likeness(word, a))).filter((o, i, all) => o.en !== word.en && o.pic !== word.pic && all.findIndex(x => x.en === o.en || x.pic === o.pic) === i).slice(0, like ? 4 : 8);
  // a few letters or words too many
  const extra = ask !== "spell" ? [] : phrase ? shuffle(pool.filter(o => o !== word).flatMap(partsOf).filter(x => !parts.includes(x)), rng).slice(0, 2) : n >= 4 ? shuffle(others.flatMap(partsOf).filter(x => !parts.includes(x)), rng).slice(0, 2) : [];
  return { ask, word, options: shuffle([word, ...shuffle(others, rng).slice(0, 3)], rng), letters: ask === "spell" ? mixed([...parts, ...extra], rng) : [], need: parts.length };
}
function mixed(l: string[], rng: Rng) { let m = l; for (let i = 0; i < 6 && m.join() === l.join(); i++) m = shuffle(l, rng); return m; }
