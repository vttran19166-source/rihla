import type { Word } from "../core/game";
import type { Profile } from "../core/profile";
import { said } from "../core/said";
import { aloud, answered, answeredNew, backIn, clueOf, familyOf, isPhrase, joined, KEYS, knows, lettersOf, meet, met, partsOf, questionFor, rootOf, speaks, typedRight, withoutMarks, type Question } from "../core/words";
import { canSpeak, remember, speak } from "../platform/device";
import { LISTENER_MB } from "../platform/listener";
import { T } from "../lang";
import { listen, NO_MIC, ownEars, stopListening, useVoice, voiceNew, voiceOn, warmEars, whyOff } from "../platform/voice";
import { play } from "../platform/sound";
import { $, esc, icon } from "./dom";
import { BOARD, backText } from "./parts";
import { warmPics, wordPic } from "./wordart";

const say = (w: Word) => (canSpeak() ? `<button class="say" data-say="${w.ar}" aria-label="Listen">${icon("sound")}</button>` : "");
const TITLES: Record<Question["ask"], string> = { say: "Say it in Arabic", mean: "What does this say?", read: "What does this say?", write: "Which word is it?", hear: "Which word do you hear?", spell: "Put the letters in order, from right to left", clue: "Which word is this?", type: T("Write it in Arabic"), dictate: "Listen, and write what you hear" };
/** What a word is: its picture and meaning, or for a hard word other Arabic words. */
const about = (w: Word) => (clueOf(w) ? `<p class="explains"><bdi lang="ar">${clueOf(w)}</bdi></p>` : `${w.pic ? `<p class="pic">${wordPic(w)}</p>` : ""}<p class="en">${esc(w.en)}</p>`);
const withPic = (w: Word) => `${w.pic ? `<i>${wordPic(w)}</i>` : ""}${esc(w.en)}`;
/** One question. done: what was answered. */
const titleOf = (q: Question) => (q.ask === "spell" && isPhrase(q.word) ? "Put the words in order, from right to left" : q.ask === "spell" && q.letters.length > q.need ? "Spell it, from right to left. Some letters are too many" : TITLES[q.ask]);
export function questionView(q: Question, done: string | null = null): string {
  const { word: w, ask } = q, cls = (o: Word) => (done === null ? "" : o.ar === w.ar ? "right" : o.ar === done ? "wrong" : ""), off = done === null ? "" : "disabled", shown = (ar: string) => (q.bare ? withoutMarks(ar) : ar), typing = ask === "type" || ask === "dictate";
  if (ask === "say") return `<div class="quiz ask-say"><p class="ask">${TITLES.say}</p>${w.pic ? `<p class="pic">${wordPic(w)}</p>` : ""}<p class="en">${esc(w.en)}</p>${done !== null ? `<p class="spelled right"><bdi lang="ar">${w.ar}</bdi></p>` : `<div class="hint" ${q.help ? "" : "hidden"}><p class="big"><bdi lang="ar">${w.ar}</bdi></p><p class="tr">${w.tr}</p>${say(w)}</div><button class="speak main" data-speak>${icon("mic")}<span>Speak</span></button><p class="heard" role="status"></p><button data-instead hidden>Choose the answer instead</button>`}${done !== null ? `<p class="answer"><bdi lang="ar">${w.ar}</bdi> (${w.tr}) means <b>${esc(w.en)}</b></p>` : ""}</div>`;
  const top = ask === "mean" || ask === "read" ? `<p class="big"><bdi lang="ar">${shown(w.ar)}</bdi></p>${say(w)}` : ask === "hear" || ask === "dictate" ? `<button class="say loud" data-say="${w.ar}" aria-label="Listen again">${icon("sound")}</button>` : ask === "spell" && !w.pic ? `<p class="en">${esc(w.en)}</p>` : about(w);
  const low = typing ? `<p class="spelled ${done === null ? "" : done === w.ar ? "right" : "wrong"}"><bdi lang="ar">${done ?? ""}</bdi></p>${done === null ? `<div class="keys1" dir="rtl">${KEYS.map(k => `<button data-key="${k}" lang="ar">${k}</button>`).join("")}</div><div class="row"><button data-back disabled>Undo</button></div>` : ""}`
    : ask === "spell" ? `<p class="spelled ${done === null ? "" : done === w.ar ? "right" : "wrong"}"><bdi lang="ar">${done ?? ""}</bdi></p><div class="letters" dir="rtl">${q.letters.map((l, i) => `<button data-letter="${i}" lang="ar" ${off}>${l}</button>`).join("")}</div>${done === null ? '<div class="row"><button data-back disabled>Undo</button></div>' : ""}`
    : `<div class="options">${q.options.map(o => `<button data-answer="${o.ar}" ${off} class="${cls(o)}">${ask === "mean" ? withPic(o) : ask === "read" ? esc(o.en) : ask === "hear" ? withPic(o) : `<bdi lang="ar">${shown(o.ar)}</bdi>`}</button>`).join("")}</div>`;
  return `<div class="quiz ask-${ask === "clue" ? "write" : ask}"><p class="ask">${titleOf(q)}</p>${top}${low}${done !== null ? `<p class="answer"><bdi lang="ar">${w.ar}</bdi> (${w.tr}) means <b>${esc(w.en)}</b></p>` : ""}</div>`;
}
export function wireQuestion(root: HTMLElement, q: Question, run: (right: boolean, given: string) => void) {
  root.querySelectorAll<HTMLElement>("[data-say]").forEach(b => (b.onclick = () => speak(b.dataset.say!)));
  if (q.ask === "say") { wireSpeech(root, q, run); return; }
  root.querySelectorAll<HTMLElement>("[data-answer]").forEach(b => (b.onclick = () => run(b.dataset.answer === q.word.ar, b.dataset.answer!)));
  if (q.ask === "type" || q.ask === "dictate") { wireKeys(root, q, run); return; }
  const tiles = [...root.querySelectorAll<HTMLButtonElement>("[data-letter]")], back = root.querySelector<HTMLButtonElement>("[data-back]"), view = root.querySelector<HTMLElement>(".spelled bdi"), put: number[] = [];
  const paint = () => { view!.textContent = joined(q.word, put.map(i => q.letters[i]!)); tiles.forEach((t, i) => (t.disabled = put.includes(i))); back!.disabled = !put.length; };
  tiles.forEach((t, i) => (t.onclick = () => { play("click"); put.push(i); paint(); if (put.length === q.need) { const given = joined(q.word, put.map(i => q.letters[i]!)); run(given === joined(q.word, partsOf(q.word)), given); } })); if (back) back.onclick = () => { put.pop(); paint(); };
}
/** The keyboard on the screen, or a real one. Vowel marks come by themselves, and the word is checked when all its letters are there. */
function wireKeys(root: HTMLElement, q: Question, run: (right: boolean, given: string) => void) {
  const view = root.querySelector<HTMLElement>(".spelled bdi")!, back = root.querySelector<HTMLButtonElement>("[data-back]")!, all = lettersOf(q.word.ar), put: string[] = [];
  const paint = () => { view.innerHTML = `${put.join("")}<u>${" ـ".repeat(all.length - put.length)}</u>`; back.disabled = !put.length; }, undo = () => { put.pop(); paint(); };
  const add = (l: string) => { play("click"); put.push(l); paint(); if (put.length === all.length) { removeEventListener("keydown", key, true); const right = typedRight(q.word, put); run(right, right ? q.word.ar : put.join("")); } };
  const key = (e: KeyboardEvent) => {
    if (!view.isConnected) { removeEventListener("keydown", key, true); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "Backspace") { e.preventDefault(); e.stopPropagation(); if (put.length) undo(); return; }
    const l = /^[\u0621-\u064a]$/.test(e.key) ? e.key : BOARD[e.code]; if (l) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) add(l); }
  };
  root.querySelectorAll<HTMLElement>("[data-key]").forEach(b => (b.onclick = () => add(b.dataset.key!))); back.onclick = undo; addEventListener("keydown", key, true); paint();
}
/** Speaking is never a wrong answer: the browser may have misheard. After two times something else is offered. */
function wireSpeech(root: HTMLElement, q: Question, run: (right: boolean, given: string) => void) {
  const w = q.word, b = root.querySelector<HTMLButtonElement>("[data-speak]")!, text = root.querySelector<HTMLElement>(".heard")!, other = root.querySelector<HTMLElement>("[data-instead]")!; let misses = 0;
  const show = (on: boolean) => { b.classList.toggle("listening", on); b.querySelector("span")!.textContent = on ? "Listening" : "Speak"; };
  const choose = (note = "") => { stopListening(); q.ask = q.instead ?? "write"; b.closest(".quiz")!.outerHTML = questionView(q); if (note) root.querySelector(".quiz")!.insertAdjacentHTML("beforeend", `<p class="small" role="status">${note}</p>`); if (q.ask === "hear" || q.ask === "dictate") speak(w.ar); wireQuestion(root, q, run); };
  other.onclick = () => choose();
  b.onclick = () => {
    if (b.classList.contains("listening")) { stopListening(); show(false); return; } show(true); text.textContent = "";
    listen(all => said(all, w), (how, got) => {
      if (!b.isConnected) return; show(false); if (how === "yes") { run(true, w.ar); return; } if (how === "off") { choose(whyOff()); return; }
      misses++; play("no"); root.querySelector<HTMLElement>(".hint")!.hidden = false; other.hidden = false; text.innerHTML = how === "quiet" ? "Nothing heard. Try again, a little louder." : `Heard: <bdi lang="ar">${esc(got.slice(0, 40))}</bdi>. Try again.`;
    }, [w.ar], now => { if (b.isConnected) b.querySelector("span")!.textContent = now; }, misses);
  }; b.focus();
}
/** Before the first time: what happens with the voice. Then goes on. */
export function voiceReady(root: HTMLElement, then: () => void, lead = "Chests, quests and the gate ask you to say Arabic words aloud.") {
  if (!voiceNew()) { warmEars(); then(); return; }
  if (NO_MIC) {
    root.innerHTML = `<section class="modal"><h2>Speak Arabic</h2><p>This test page cannot use your microphone, in any browser. Here you choose the answers instead.</p><p>Speaking works in the real game.</p><div class="row"><button class="main" id="deaf">Choose answers</button></div></section>`;
    $("#deaf", root).onclick = () => { remember("deaf", "told"); play("click"); then(); }; $("#deaf", root).focus(); return;
  }
  root.innerHTML = `<section class="modal"><h2>Speak Arabic</h2><p>${lead}</p><p class="small">${ownEars() ? `This browser does not understand Arabic, so Rihla listens itself. It loads its listener once (about ${LISTENER_MB} MB). What you say stays on this device.` : "To understand you, your browser may send what you say to its maker, such as Google or Apple. Rihla does not send or keep it."} The microphone is on only after you press the button. You can change this in the menu.</p><div class="row"><button class="main" id="voice">Use my microphone</button><button id="novoice">Choose answers instead</button></div></section>`;
  for (const [id, v] of [["#voice", true], ["#novoice", false]] as const) $(id, root).onclick = () => { useVoice(v); play("click"); then(); };
}
const rootNote = (w: Word, p: Profile | null = null) => {
  const r = rootOf(w); if (!r) return "";
  const kin = familyOf(p, w).filter(k => !p || met(p, k)).map(k => `<bdi lang="ar">${k.ar}</bdi> (${esc(k.en)})`).join(", ");
  return `<p class="small">${kin ? `Root <bdi lang="ar">${r}</bdi> · Family: ${kin}` : `Root <bdi lang="ar">${r}</bdi>`}</p>`;
};
export const wordCard = (w: Word, p: Profile | null = null) => `<div class="newword">${w.pic || clueOf(w) ? `<p class="pic">${wordPic(w)}</p>` : ""}<p class="big"><bdi lang="ar">${w.ar}</bdi></p><p class="en"><b>${esc(w.en)}</b> <span>${w.tr}</span></p>${clueOf(w) ? `<p class="explains"><bdi lang="ar">${clueOf(w)}</bdi></p>` : ""}${rootNote(w, p)}</div>`;

export interface Lesson { title: string; lead: string; words: Word[]; /** Shown above every question; part: how much is answered. */ top?: (part: number) => string; /** Every word is said aloud, not only half of them. */ aloud?: boolean; /** All right answers have to come in a row. */ streak?: boolean; /** After every answer. */ step?: () => void; done: () => void; later: () => void }
/** Asks words until all of them are answered. A new word is shown before it is asked; and asked twice, first what it means and at the end the other way round; a mistake brings the word back at the end. */
export function runLesson(root: HTMLElement, p: Profile, l: Lesson) {
  warmPics(l.words); let left = [...l.words], good = 0; const shown = new Set<string>(); /** New words that were not yet answered right. */ const fresh = new Set(l.streak || speaks(p) ? [] : l.words.filter(w => !knows(p, w)).map(w => w.ar)), firstNew = new Set(fresh), all = l.words.length + fresh.size;
  const frame = (body: string, button = "") => { root.innerHTML = `<section class="modal lesson"><h2>${esc(l.title)}</h2><div class="dots" aria-label="${good} of ${all}">${Array.from({ length: all }, (_, i) => `<i class="${i < good ? "on" : ""}"></i>`).join("")}</div>${l.top?.(good / all) ?? ""}${body}<div class="row">${button}<button data-later>Later</button></div></section>`; $("[data-later]", root).onclick = () => { stopListening(); play("click"); l.later(); }; root.querySelectorAll<HTMLElement>("[data-say]").forEach(b => (b.onclick = () => speak(b.dataset.say!))); };
  const next = () => {
    const w = left[0]; if (!w) { l.done(); return; }
    if (!knows(p, w) && !shown.has(w.ar) && !speaks(p)) { shown.add(w.ar); meet(p, w); frame(`<p>${l.streak ? "Look at this word well" : isPhrase(w) ? "Remember this phrase" : "Remember this word"}</p>${wordCard(w, p)}${say(w)}`, '<button class="main" id="go">I know it now</button>'); speak(w.ar); $("#go", root).onclick = () => { play("click"); left.push(left.shift()!); if (left.every(x => shown.has(x.ar) || knows(p, x))) ask(); else next(); }; $("#go", root).focus(); return; }
    ask();
  };
  const ask = () => {
    const w = left[0]!, pass = !firstNew.has(w.ar) ? undefined : fresh.has(w.ar) ? "first" : "second", q0 = questionFor(p, w, Math.random, canSpeak(), pass), q = voiceOn() && (l.aloud || Math.random() < 0.5) ? aloud(p, q0) : q0; frame(`${good || shown.size ? "" : `<p>${esc(l.lead)}</p>`}${questionView(q)}`); if (q.ask === "hear" || q.ask === "dictate") speak(w.ar);
    wireQuestion(root, q, (right, given) => {
      const twice = fresh.has(w.ar); (twice ? answeredNew : answered)(p, w, right); l.step?.(); play(right ? "win" : "no"); if (q.ask !== "hear" && q.ask !== "dictate") speak(w.ar); left.shift();
      if (right) { good++; if (twice) { fresh.delete(w.ar); left.push(w); } } else if (l.streak) { good = 0; left = [...l.words].sort(() => Math.random() - 0.5); } else left.push(w);
      frame(`${questionView(q, given)}${rootNote(w, p)}${right ? `<p class="returns">${backText(backIn(p, w))}</p>` : ""}`, `<button class="main" id="go">${!right ? (l.streak ? "Start again" : "Go on") : left.length ? "Next word" : "Done"}</button>`); $("#go", root).onclick = next; $("#go", root).focus();
    });
  };
  voiceReady(root, next);
}
