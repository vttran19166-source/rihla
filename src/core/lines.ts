import { ARABIC, STEP_FROM, STEPS, type AgainKind, type LineKind, type Step } from "../content/arabic";
import { STAGES } from "../content/acts";
import { SCENES, type StoryScene } from "../content/story";
import { OTHER_FORMS, STORY_LIST } from "../content/storywords";
import type { Word } from "./game";
import type { Profile } from "./profile";
import { shuffle, type Rng } from "./rng";
import { isDue, KEYS, knows, lettersOf, met, sameLetter, speaks, STORY_WORDS, withoutMarks, WORDS } from "./words";
export { KEYS, sameLetter, withoutMarks } from "./words";

/** The Arabic of the story: how much help a scene gives, what it asks, and which words it brings back. */

/** From so many right answers on a word can be read without its vowel marks. */
export const MARKS_OFF = 3;
/** A line on the last step: only words that the player knows well lose their vowel marks. Whoever speaks Arabic reads without any. */
export const fewerMarks = (p: Profile, ar: string) => (speaks(p) ? withoutMarks(ar) : ar.split(" ").map((t, i) => { const f = find(t, i); return f && knows(p, f.word) >= MARKS_OFF ? withoutMarks(t) : t; }).join(" "));
/** How far this scene is on the way from English to Arabic, as a place in STEPS. The last one is only for whoever speaks Arabic. */
export function stepOf(p: Profile, s: StoryScene): number {
  const map = STAGES.findIndex(x => x.id === s.map), road = STEP_FROM.filter(n => map >= n).length - 1;
  return Math.min(STEPS.length - (speaks(p) ? 1 : 2), road + ARABIC[p.arabic ?? 0]!.ahead);
}
/** Which lines have English, and which the pronunciation: with less help it stays at the longest ones. */
export function helpOf(s: StoryScene, step: Step): { english: boolean; sound: boolean }[] {
  const long = s.lines.map((l, i) => ({ i, n: l[1].length })).sort((a, b) => b.n - a.n || a.i - b.i).map(x => x.i), n = s.lines.length;
  return s.lines.map((_, i) => ({ english: long.indexOf(i) < Math.round(step.english * n), sound: long.indexOf(i) < Math.round(step.sound * n) }));
}

/* ---------- the words of a line ---------- */
/** A word of the game inside a line. at: its place in the line. front: "and", "the"; core: what has to be written; end: signs. */
export interface Found { word: Word; at: number; front: string; core: string; end: string }
const FORMS = new Map<string, Word>();
const add = (form: string, w: Word) => { const k = withoutMarks(form); if (!k.includes(" ") && !FORMS.has(k)) FORMS.set(k, w); };
STORY_LIST.forEach(([ar, , , ...forms], i) => { for (const f of [ar, ...forms]) add(f, STORY_WORDS[i]!); });
for (const w of WORDS) for (const f of [w.ar, ...(OTHER_FORMS[w.ar] ?? [])]) add(f, w);
/** Looks like a word of the game without its marks, but means something else there: "from", not "who"; "what time", not "how many". */
const OTHERS = /^(مِنَ?|كَمِ)$/;
const FRONT = /^(?:وَ)?(?:بِ|لِ)?(?:الْ|ال|لْ|ل(?=.\u0651))?/;
const SIGNS = /[،؟.!:]+$/;
function find(token: string, at: number): Found | null {
  const end = SIGNS.exec(token)?.[0] ?? "", text = token.slice(0, token.length - end.length); if (OTHERS.test(text)) return null;
  // as little as possible is taken off the front: "now" begins with the article
  for (const front of ["", "وَ", FRONT.exec(text)![0]]) { if (!text.startsWith(front)) continue; const core = text.slice(front.length), k = withoutMarks(core), word = FORMS.get(k) ?? (/اً?$/.test(k) && /\u064b/.test(core) ? FORMS.get(k.slice(0, -1)) : undefined); if (word) return { word, at, front, core, end }; }
  return null;
}
export const wordsIn = (ar: string): Found[] => ar.split(" ").map(find).filter((x): x is Found => !!x);
const LINES = new Map(SCENES.map(s => [s.id, s.lines.map(l => wordsIn(l[1]))]));
/** How often the story says a word: what comes back often is worth learning first. */
export const timesSaid = (w: Word) => { let n = 0; for (const l of LINES.values()) for (const f of l.flat()) if (f.word === w) n++; return n; };
const OFTEN = new Map([...new Set([...LINES.values()].flat(2).map(f => f.word))].map(w => [w, timesSaid(w)]));

/* ---------- questions ---------- */
export interface LineAsk { kind: LineKind; line: number; /** gap, type */ found?: Found; /** mean: English. gap: Arabic. The right one is `answer`. */ options: string[]; answer: string }
export interface AgainAsk { kind: AgainKind; word: Word; options: Word[] }
/** The parts of a line that are put in order, without the signs. */
export const tilesOf = (ar: string) => ar.split(" ").map(t => t.replace(SIGNS, ""));
/** Said in almost every scene, and soon boring to answer. */
const PLAIN = new Set(["لَا", "أَنَا"]);
/** How much a word wants to be asked now: due or shaky ones first, then new ones that the story says often. */
const want = (p: Profile, w: Word) => (PLAIN.has(w.ar) ? 5 : isDue(p, w) ? 100 : met(p, w) ? 60 - 8 * Math.min(5, knows(p, w)) : Math.min(50, 6 * (OFTEN.get(w) ?? 0)));
/** Sounds that non-native ears often mix up: keeping a letter's contrast twin on a small keyboard makes typing train real listening. */
const CONTRAST_TWIN: Record<string, string> = { ط: "ت", ت: "ط", ص: "س", س: "ص", ض: "د", د: "ض", ظ: "ذ", ذ: "ظ", ق: "ك", ك: "ق", ح: "ه", ه: "ح", ع: "أ", أ: "ع", خ: "غ", غ: "خ" };
/** The keys that are shown: all of them, or the letters of the word with contrast twins and a few others. */
export function keysFor(text: string, many: number, rng: Rng): string[] {
  if (!many) return KEYS;
  const need = KEYS.filter(k => lettersOf(text).some(l => withoutMarks(l) === k || (!KEYS.includes(withoutMarks(l)) && sameLetter(l, k))));
  const twins = shuffle(need.flatMap(k => { const t = CONTRAST_TWIN[k]; return t && !need.includes(t) && KEYS.includes(t) ? [t] : []; }), rng).slice(0, Math.max(0, many - need.length));
  const rest = shuffle(KEYS.filter(k => !need.includes(k) && !twins.includes(k)), rng).slice(0, Math.max(0, many - need.length - twins.length));
  return KEYS.filter(k => need.includes(k) || twins.includes(k) || rest.includes(k));
}

/** Other lines that could be meant: about as long, with some of the same words, and from another scene. */
function otherLines(s: StoryScene, i: number, rng: Rng): string[] {
  const [, ar, en] = s.lines[i]!, mine = new Set(LINES.get(s.id)![i]!.map(f => f.word)), all = SCENES.filter(x => x !== s).flatMap(x => x.lines.map((l, k) => ({ en: l[2], ar: l[1], n: LINES.get(x.id)![k]!.filter(f => mine.has(f.word)).length * 4 - Math.abs(l[2].length - en.length) / 4 })));
  const good = shuffle(all, rng).sort((a, b) => b.n - a.n).filter((x, k, l) => x.en !== en && x.ar !== ar && !s.lines.some(l => l[2] === x.en) && l.findIndex(y => y.en === x.en) === k); return shuffle(good.slice(0, 6), rng).slice(0, 2).map(x => x.en);
}
const words = [...OFTEN.keys()];
const differs = (a: Word, b: Word) => a.en !== b.en && a.pic !== b.pic && a.ar !== b.ar;
/** Other words of the story, the ones that were met first, so that what looks new gives nothing away. */
function otherWords(p: Profile, w: Word, not: readonly Word[], rng: Rng): Word[] { return shuffle(words, rng).sort((a, b) => Number(met(p, b)) - Number(met(p, a))).filter((o, i, all) => differs(o, w) && !not.includes(o) && all.findIndex(x => !differs(x, o)) === i).slice(0, 3); }

/** Words of other scenes that do not belong in this line. */
function strays(s: StoryScene, ar: string, n: number, rng: Rng): string[] { const own = new Set(tilesOf(ar).map(withoutMarks)); return n ? [...new Set(shuffle(SCENES.filter(x => x !== s).flatMap(x => x.lines.flatMap(l => tilesOf(l[1]))), rng))].filter(t => !own.has(withoutMarks(t)) && t.length > 3).slice(0, n) : []; }
/** What is asked during a scene: at most one thing about a line. */
export function askLines(p: Profile, s: StoryScene, rng: Rng): LineAsk[] {
  const map = SCENES.indexOf(s), step = STEPS[stepOf(p, s)]!, found = LINES.get(s.id)!, out: LineAsk[] = [], free = (i: number) => !out.some(a => a.line === i), used = new Set<Word>();
  const put = (kind: LineKind): boolean => {
    if (kind === "gap" || kind === "type") {
      // a word stands in only one place of the line, otherwise the rest gives it away
      const l = found.flatMap((fs, line) => fs.map(f => ({ line, f }))).filter(({ line, f }) => { const n = lettersOf(f.core).length; return free(line) && !used.has(f.word) && found[line]!.filter(x => x.word === f.word).length === 1 && s.lines[line]![1].includes(" ") && (kind === "gap" || (n >= 3 && n <= 8)); });
      const best = shuffle(l, rng).sort((a, b) => want(p, b.f.word) - want(p, a.f.word))[0]; if (!best) return false; const { f, line } = best; used.add(f.word);
      out.push({ kind, line, found: f, answer: f.word.ar, options: kind === "gap" ? shuffle([f.word, ...otherWords(p, f.word, found[line]!.map(x => x.word), rng)].map(w => w.ar), rng) : [] }); return true;
    }
    const l = s.lines.map((x, i) => ({ i, n: tilesOf(x[1]).length })).filter(x => free(x.i) && (kind === "mean" || (x.n >= 3 && x.n <= 7 && new Set(tilesOf(s.lines[x.i]![1])).size > 2))); if (!l.length) return false;
    const line = l[Math.floor(rng() * l.length)]!.i, [, ar, en] = s.lines[line]!; out.push(kind === "mean" ? { kind, line, answer: en, options: shuffle([en, ...otherLines(s, line, rng)], rng) } : { kind, line, answer: tilesOf(ar).join(" "), options: shuffle([...tilesOf(ar), ...strays(s, ar, step.strays, rng)], rng) }); return true;
  };
  for (const kind of step.asks[map % 2]!) for (const k of [kind, "gap", "order", "mean"] as const) if (put(k)) break;
  return out.sort((a, b) => a.line - b.line);
}
export function askWord(p: Profile, word: Word, kind: AgainKind, rng: Rng): AgainAsk { return { kind, word, options: kind === "type" ? [] : shuffle([word, ...otherWords(p, word, [], rng)], rng) }; }
/** Words from scenes before this one, the shakiest first. They come back at the end of the scene. */
export function againWords(p: Profile, s: StoryScene, not: readonly Word[], rng: Rng): Word[] {
  const past = SCENES.slice(0, SCENES.indexOf(s)).filter(x => p.story.includes(x.id)).flatMap(x => LINES.get(x.id)!.flat().map(f => f.word));
  return shuffle([...new Set(past)].filter(w => !not.includes(w)), rng).sort((a, b) => want(p, b) - want(p, a)).slice(0, STEPS[stepOf(p, s)]!.again);
}
/** While a scene is only watched, two of its words are kept for the gate and the school all the same. */
export const quietWords = (p: Profile, s: StoryScene) => [...new Set(LINES.get(s.id)!.flat().map(f => f.word))].filter(w => !met(p, w)).sort((a, b) => OFTEN.get(b)! - OFTEN.get(a)!).slice(0, 2);
