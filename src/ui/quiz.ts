import type { Word } from "../core/game";
import type { Profile } from "../core/profile";
import { answered, isPhrase, joined, knows, meet, partsOf, questionFor, type Question } from "../core/words";
import { canSpeak, speak } from "../platform/device";
import { play } from "../platform/sound";
import { $, esc, icon } from "./dom";

const say = (w: Word) => (canSpeak() ? `<button class="say" data-say="${w.ar}" aria-label="Listen">${icon("sound")}</button>` : "");
const TITLES: Record<Question["ask"], string> = { mean: "What does this say?", read: "What does this say?", write: "Which word is it?", hear: "Which word do you hear?", spell: "Put the letters in order, from right to left" };
/** One question. done: what was answered. */
const titleOf = (q: Question) => (q.ask === "spell" && isPhrase(q.word) ? "Put the words in order, from right to left" : q.ask === "spell" && q.letters.length > q.need ? "Spell it, from right to left. Some letters are too many" : TITLES[q.ask]);
export function questionView(q: Question, done: string | null = null): string {
  const { word: w, ask } = q, cls = (o: Word) => (done === null ? "" : o.ar === w.ar ? "right" : o.ar === done ? "wrong" : ""), off = done === null ? "" : "disabled";
  const top = ask === "mean" || ask === "read" ? `<p class="big"><bdi lang="ar">${w.ar}</bdi></p>${say(w)}` : ask === "hear" ? `<button class="say loud" data-say="${w.ar}" aria-label="Listen again">${icon("sound")}</button>` : `<p class="pic">${w.pic}</p><p class="en">${esc(w.en)}</p>`;
  const low = ask === "spell" ? `<p class="spelled ${done === null ? "" : done === w.ar ? "right" : "wrong"}"><bdi lang="ar">${done ?? ""}</bdi></p><div class="letters" dir="rtl">${q.letters.map((l, i) => `<button data-letter="${i}" lang="ar" ${off}>${l}</button>`).join("")}</div>${done === null ? '<div class="row"><button data-back disabled>Undo</button></div>' : ""}`
    : `<div class="options">${q.options.map(o => `<button data-answer="${o.ar}" ${off} class="${cls(o)}">${ask === "mean" ? `<i>${o.pic}</i>${esc(o.en)}` : ask === "read" ? esc(o.en) : ask === "hear" ? `<i>${o.pic}</i>${esc(o.en)}` : `<bdi lang="ar">${o.ar}</bdi>`}</button>`).join("")}</div>`;
  return `<div class="quiz ask-${ask}"><p class="ask">${titleOf(q)}</p>${top}${low}${done !== null ? `<p class="answer"><bdi lang="ar">${w.ar}</bdi> (${w.tr}) means <b>${esc(w.en)}</b></p>` : ""}</div>`;
}
export function wireQuestion(root: HTMLElement, q: Question, run: (right: boolean, given: string) => void) {
  root.querySelectorAll<HTMLElement>("[data-say]").forEach(b => (b.onclick = () => speak(b.dataset.say!)));
  root.querySelectorAll<HTMLElement>("[data-answer]").forEach(b => (b.onclick = () => run(b.dataset.answer === q.word.ar, b.dataset.answer!)));
  const tiles = [...root.querySelectorAll<HTMLButtonElement>("[data-letter]")], back = root.querySelector<HTMLButtonElement>("[data-back]"), view = root.querySelector<HTMLElement>(".spelled bdi"), put: number[] = [];
  const paint = () => { view!.textContent = joined(q.word, put.map(i => q.letters[i]!)); tiles.forEach((t, i) => (t.disabled = put.includes(i))); back!.disabled = !put.length; };
  tiles.forEach((t, i) => (t.onclick = () => { play("click"); put.push(i); paint(); if (put.length === q.need) { const given = joined(q.word, put.map(i => q.letters[i]!)); run(given === joined(q.word, partsOf(q.word)), given); } })); if (back) back.onclick = () => { put.pop(); paint(); };
}
export const wordCard = (w: Word) => `<div class="newword"><p class="pic">${w.pic}</p><p class="big"><bdi lang="ar">${w.ar}</bdi></p><p class="en"><b>${esc(w.en)}</b> <span>${w.tr}</span></p></div>`;

export interface Lesson { title: string; lead: string; words: Word[]; /** All right answers have to come in a row. */ streak?: boolean; /** After every answer. */ step?: () => void; done: () => void; later: () => void }
/** Asks words until all of them are answered. A new word is shown before it is asked; a mistake brings the word back at the end. */
export function runLesson(root: HTMLElement, p: Profile, l: Lesson) {
  let left = [...l.words], good = 0; const shown = new Set<string>(), all = l.words.length;
  const frame = (body: string, button = "") => { root.innerHTML = `<section class="modal lesson"><h2>${esc(l.title)}</h2><div class="dots" aria-label="${good} of ${all}">${Array.from({ length: all }, (_, i) => `<i class="${i < good ? "on" : ""}"></i>`).join("")}</div>${body}<div class="row">${button}<button data-later>Later</button></div></section>`; $("[data-later]", root).onclick = () => { play("click"); l.later(); }; root.querySelectorAll<HTMLElement>("[data-say]").forEach(b => (b.onclick = () => speak(b.dataset.say!))); };
  const next = () => {
    const w = left[0]; if (!w) { l.done(); return; }
    if (!knows(p, w) && !shown.has(w.ar)) { shown.add(w.ar); meet(p, w); frame(`<p>${l.streak ? "Look at this word well" : isPhrase(w) ? "Remember this phrase" : "Remember this word"}</p>${wordCard(w)}${say(w)}`, '<button class="main" id="go">I know it now</button>'); speak(w.ar); $("#go", root).onclick = () => { play("click"); left.push(left.shift()!); if (left.every(x => shown.has(x.ar) || knows(p, x))) ask(); else next(); }; $("#go", root).focus(); return; }
    ask();
  };
  const ask = () => {
    const w = left[0]!, q = questionFor(p, w, Math.random, canSpeak()); frame(`${good || shown.size ? "" : `<p>${esc(l.lead)}</p>`}${questionView(q)}`); if (q.ask === "hear") speak(w.ar);
    wireQuestion(root, q, (right, given) => {
      answered(p, w, right); l.step?.(); play(right ? "win" : "no"); if (q.ask !== "hear") speak(w.ar); left.shift();
      if (right) good++; else if (l.streak) { good = 0; left = [...l.words].sort(() => Math.random() - 0.5); } else left.push(w);
      frame(questionView(q, given), `<button class="main" id="go">${!right ? (l.streak ? "Start again" : "Go on") : left.length ? "Next word" : "Done"}</button>`); $("#go", root).onclick = next; $("#go", root).focus();
    });
  };
  next();
}
