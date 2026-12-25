import { meaning } from "../lang";
import WORDS_JSON from "../content/words.json";
import PHRASES_JSON from "../content/phrases.json";
import { ORDER } from "../content/order";
import { STORY_LIST } from "../content/storywords";
import { OASIS_LIST } from "../content/oasis";
import type { Word } from "./game";
import type { Profile } from "./profile";
import { shuffle, type Rng } from "./rng";
import { countWord } from "./bounties";
import { pronounce } from "./script";

/** With what it means in the language of the player. */
const inWords = (w: Word): Word => ({ ...w, en: meaning(w.ar, w.en) });
/** All words of the list. The order in which they are taught is in content/order.ts. */
export const WORDS = (WORDS_JSON as Word[]).map(inWords);
/** Two or three words together, taught after the first few maps. */
export const PHRASES = (PHRASES_JSON as Word[]).map(inWords);
/** Words that only the story teaches (core/lines.ts); then they come back everywhere like the others. */
export const STORY_WORDS: Word[] = STORY_LIST.map(([ar, en, pic]) => ({ ar, tr: pronounce(ar), en: meaning(ar, en), pic }));
/** Words that only the oasis next to the camp teaches, one building after the other (core/oasis.ts). */
export const OASIS_WORDS: Word[] = OASIS_LIST.map(([ar, en, pic]) => ({ ar, tr: pronounce(ar), en: meaning(ar, en), pic }));
/** Single words, the ones to learn first in front. */
export const TAUGHT: Word[] = ORDER.map(ar => [...WORDS, ...STORY_WORDS].find(w => w.ar === ar)!);
/** Everything that can be learned, phrases too. */
export const ALL: Word[] = [...WORDS, ...PHRASES, ...STORY_WORDS, ...OASIS_WORDS];
export const isPhrase = (w: Word) => PHRASES.includes(w);
export const wordOf = (ar: string) => ALL.find(w => w.ar === ar);
/** New words on a map, and older ones that the gate asks as well. */
export const LESSON = 4, REVIEW = 3, LESSON_MAX = 14;
/** From this many words on, every map also teaches a phrase. */
export const PHRASE_FROM = 12;
/** So many words that are due make room for one more old word in place of a new one: whoever is behind first keeps what they have. One new word always stays. */
export const DUE_FOR_ONE = 8;
export const freshFor = (p: Profile, n = LESSON) => Math.max(1, n - Math.floor(dueWords(p).length / DUE_FOR_ONE));
/** Right answers in a row that open a sealed find, by rarity. */
export const sealOf = (rarity: number) => (rarity >= 4 ? 3 : 2);

/** A word is met first (0), and then every right answer counts one. */
export const met = (p: Profile, w: Word) => p.words[w.ar] !== undefined;
export const knows = (p: Profile, w: Word) => p.words[w.ar] ?? 0;
/** How hard a word can be asked: how well it is known, and what the player said about their Arabic at the start. */
export const skillOf = (p: Profile, w: Word) => knows(p, w) + (p.arabic ?? 0);
export const metWords = (p: Profile) => ALL.filter(w => met(p, w));
/** Days until a word comes back: each right answer on time moves it one step on, a mistake brings it back to the start. */
export const GAPS = [0, 1, 3, 7, 14, 30, 60] as const;
/** The word should come back today. A date further away than its step allows comes from a clock that was wrong, and counts as today. */
export function isDue(p: Profile, w: Word) { const r = p.review[w.ar]; return !!r && (r[0] <= p.today || r[0] - p.today > GAPS[r[1]]!); }
/** Days until the word comes back; 0 is today, null when it has no date yet. */
export const backIn = (p: Profile, w: Word) => { const r = p.review[w.ar]; return r ? (isDue(p, w) ? 0 : r[0] - p.today) : null; };
export const dueWords = (p: Profile) => ALL.filter(w => isDue(p, w));
/** How much a word needs an answer: the more of its time is over, the nearer it is to being forgotten. Words without a date, also all of a save from before 0.17, come in between, the weakest first. Below 0: not yet. */
function need(p: Profile, w: Word) {
  const r = p.review[w.ar]; if (!r) return 1.5 - 0.25 * Math.min(4, knows(p, w));
  return isDue(p, w) ? (Math.max(0, p.today - r[0]) + 1) / Math.max(0.5, GAPS[r[1]]!) : p.today - r[0];
}
/** The same words, the ones that most need an answer first. */
export function byNeed(p: Profile, words: readonly Word[], rng: Rng): Word[] { const n = new Map(words.map(w => [w, need(p, w)])); return shuffle(words, rng).sort((a, b) => n.get(b)! - n.get(a)!); }
/** One word to ask now: one that is due, or else one of those that need it most. */
export function pickWord(p: Profile, words: readonly Word[], rng: Rng): Word { const all = byNeed(p, words, rng), due = all.filter(w => isDue(p, w)), from = due.length ? due : all; return from[Math.floor(rng() * Math.min(12, from.length))]!; }
/** The words that a map teaches: the next new ones, and the ones that need it most when many are due or all have been met. */
export const lessonOf = (p: Profile, n = LESSON, rng: Rng = Math.random) => { const room = freshFor(p, n), fresh = TAUGHT.filter(w => !met(p, w)).slice(0, room), phrase = room === n && metWords(p).length >= PHRASE_FROM ? PHRASES.find(w => !met(p, w)) : undefined; return [...fresh, ...(phrase ? [phrase] : []), ...(fresh.length < n ? byNeed(p, metWords(p), rng).slice(0, n - fresh.length) : [])]; };
export function meet(p: Profile, w: Word) { p.words[w.ar] ??= 0; }
/** Counts an answer and sets the day when the word comes back. An early right answer leaves the day as it is, so a word cannot be pushed away by asking it often. */
export function noteAnswer(p: Profile, w: Word, right: boolean) {
  const n = (p.words[w.ar] = Math.max(0, knows(p, w) + (right ? 1 : -1))), r = p.review[w.ar]; if (right && r && !isDue(p, w)) return;
  // a word that was known before it had a date does not start all over
  const step = !right ? 0 : r ? Math.min(GAPS.length - 1, r[1] + 1) : Math.min(3, n); p.review[w.ar] = [p.today + GAPS[step]!, step];
}
/** Remembers an answer that the player gave outside of the rules of a map. */
export function answered(p: Profile, w: Word, right: boolean) { noteAnswer(p, w, right); if (right) { p.lesson = p.lesson.filter(a => a !== w.ar); countWord(p); } }
/** An answer in the first lesson of a word. After the first right answer it stays in the lesson: it is asked once more after the other words, and then the other way round. */
export function answeredNew(p: Profile, w: Word, right: boolean) { const waits = p.lesson.includes(w.ar); answered(p, w, right); if (right && waits) p.lesson.push(w.ar); }
/** After a map: its words and a few older ones that are due have to be answered before a new map opens. */
export function setLesson(p: Profile, words: Word[], rng: Rng) {
  for (const w of words) meet(p, w);
  const old = byNeed(p, metWords(p).filter(w => !words.includes(w) && !p.lesson.includes(w.ar)), rng).slice(0, REVIEW);
  p.lesson = [...new Set([...p.lesson, ...words.map(w => w.ar), ...old.map(w => w.ar)])].slice(-LESSON_MAX);
}
/** Words for a sealed find: the ones that need it most, never the same twice. */
export function sealWords(p: Profile, n: number, rng: Rng): Word[] { const all = metWords(p), pool = all.length >= n ? all : [...all, ...WORDS.filter(w => !met(p, w)).slice(0, n - all.length)]; return shuffle(byNeed(p, pool, rng).slice(0, n), rng); }

/** mean: Arabic, choose the picture. read: Arabic, choose the English, without a picture. write: picture, choose the Arabic. hear: only the sound. spell: put the letters in order, or the words of a phrase. */
/** say: picture and meaning, said aloud. */
export type Ask = "say" | "mean" | "read" | "write" | "hear" | "spell";
export interface Question { ask: Ask; word: Word; options: Word[]; letters: string[]; /** How many of the letters are needed; later there are some too many. */ need: number; /** say: the Arabic is shown too; and how it is asked when speaking does not work. */ help?: boolean; instead?: Ask }
/** The same question, to be answered aloud. A word that is known well is asked without showing it. */
export const aloud = (p: Profile, q: Question): Question => ({ ...q, ask: "say", help: skillOf(p, q.word) < 3, instead: q.ask === "say" ? "write" : q.ask });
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
  const n = skillOf(p, word), phrase = isPhrase(word), parts = partsOf(word), spell = phrase || (!word.ar.includes(" ") && parts.length >= 3 && parts.length <= 7);
  const hear: Ask[] = sound ? ["hear"] : [], kinds: Ask[] = n < 1 ? ["mean"] : n < 2 ? ["write", ...(phrase ? (["spell"] as Ask[]) : [])] : n < 3 ? [...hear, "read", "write"] : [...(spell ? (["spell", "spell"] as Ask[]) : []), "read", "write", ...hear], ask = kinds[Math.floor(rng() * kinds.length)]!;
  // wrong answers come from words that were met, so guessing by what looks new does not work; for a word that is known well they look alike
  const pool = phrase ? PHRASES : STORY_WORDS.includes(word) || OASIS_WORDS.includes(word) ? [...WORDS, ...STORY_WORDS, ...OASIS_WORDS] : WORDS, like = n >= 2 && (ask === "write" || ask === "read" || ask === "hear") ? 0.9 : 0;
  const others = shuffle(pool, rng).sort((a, b) => Number(met(p, b)) - Number(met(p, a)) + like * 3 * (likeness(word, b) - likeness(word, a))).filter((o, i, all) => o.en !== word.en && o.pic !== word.pic && all.findIndex(x => x.en === o.en || x.pic === o.pic) === i).slice(0, like ? 4 : 8);
  // a few letters or words too many
  const extra = ask !== "spell" ? [] : phrase ? shuffle(pool.filter(o => o !== word).flatMap(partsOf).filter(x => !parts.includes(x)), rng).slice(0, 2) : n >= 4 ? shuffle(others.flatMap(partsOf).filter(x => !parts.includes(x)), rng).slice(0, 2) : [];
  return { ask, word, options: shuffle([word, ...shuffle(others, rng).slice(0, 3)], rng), letters: ask === "spell" ? mixed([...parts, ...extra], rng) : [], need: parts.length };
}
function mixed(l: string[], rng: Rng) { let m = l; for (let i = 0; i < 6 && m.join() === l.join(); i++) m = shuffle(l, rng); return m; }
