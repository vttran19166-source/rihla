import { lang, LANGUAGES } from "../lang";
import { STEPS, type Step } from "../content/arabic";
import { STAGES } from "../content/acts";
import { picture } from "../content/pictures";
import { actorOf, type StoryScene } from "../content/story";
import type { Word } from "../core/game";
import { againWords, askLines, askWord, fewerMarks, helpOf, keysFor, quietWords, sameLetter, stepOf, tilesOf, withoutMarks, type AgainAsk, type LineAsk } from "../core/lines";
import type { Look } from "../core/look";
import type { Profile } from "../core/profile";
import { pronounce } from "../core/script";
import { answered, lettersOf, meet, STORY_WORDS } from "../core/words";
import { canSpeak, recall, remember, speak } from "../platform/device";
import { hearing, play } from "../platform/sound";
import { Stage } from "../render/stage";
import { $, icon } from "./dom";

export interface FilmOptions { look: Look; shake: boolean; /** Whose Arabic is asked; answers are counted here. */ profile: Profile; /** Shown under the words: with friends the map goes on. */ note?: string }
type How = "done" | "skip" | "cut";
/** Where each letter is on an Arabic keyboard, for whoever has a real one with other letters on it. */
const BOARD: Record<string, string> = { KeyQ: "ض", KeyW: "ص", KeyE: "ث", KeyR: "ق", KeyT: "ف", KeyY: "غ", KeyU: "ع", KeyI: "ه", KeyO: "خ", KeyP: "ح", BracketLeft: "ج", BracketRight: "د", KeyA: "ش", KeyS: "س", KeyD: "ي", KeyF: "ب", KeyG: "ل", KeyH: "ا", KeyJ: "ت", KeyK: "ن", KeyL: "م", Semicolon: "ك", Quote: "ط", KeyZ: "ئ", KeyX: "ء", KeyC: "ؤ", KeyV: "ر", KeyN: "ى", KeyM: "ة", Comma: "و", Period: "ز", Slash: "ظ", Backquote: "ذ" };
/** So many wrong tries still count as right; after so many the right key lights up. */
const SLIPS = 1, SHOW = 2;
/** Plays one scene of the story on the whole screen, line by line in Arabic, and asks about it. "cut": something else needed the screen. */
export class Film {
  private alive = true; private at = -1; private stage: Stage; private last = 0; private end: (how: How) => void = () => {}; private since = 0; readonly over = new Promise<How>(r => { this.end = r; });
  private step: Step; private easy: boolean; private asks: LineAsk[]; private again: Word[] = []; private helps: ReturnType<typeof helpOf>; private results: boolean[] = []; private asked: { word: Word; right: boolean }[] = []; private total: number;
  /** Questions about words from before begin after the last line. */ private ending = false;
  /** What a tap does: the next line, or nothing while a question waits. */ private go: (() => void) | null = () => this.next(); private press: ((letter: string) => void) | null = null;
  constructor(private root: HTMLElement, private scene: StoryScene, private o: FilmOptions) {
    const s = STAGES.find(x => x.id === scene.map)!, n = stepOf(o.profile, scene); this.step = STEPS[n]!; this.easy = n < 2; this.helps = helpOf(scene, this.step); this.asks = askLines(o.profile, scene, Math.random);
    this.again = againWords(o.profile, scene, this.asks.flatMap(a => (a.found ? [a.found.word] : [])), Math.random); this.total = this.asks.length + this.again.length;
    root.innerHTML = `<section class="film" role="dialog" aria-label="${scene.title}"><canvas></canvas><header><p><b>${scene.title}</b><span>${scene.id === "start" ? "Rihla" : s.name} <bdi lang="ar">${scene.id === "start" ? "رِحْلَة" : s.ar}</bdi></span></p><div class="tally" role="img"></div><button id="help" aria-pressed="false" aria-label="Show English">${LANGUAGES[lang()].short}</button><button id="skip">Skip</button></header><div class="speech" aria-live="polite"></div></section>`; this.tally();
    this.stage = new Stage($<HTMLCanvasElement>("canvas", root), scene, o.look); this.stage.hideFalling(); this.stage.shakes = o.shake; this.stage.onSound = play;
    $("#skip", root).onclick = e => { e.stopPropagation(); play("click"); this.finish("skip"); };
    $("#help", root).onclick = e => { e.stopPropagation(); play("click"); const on = $("#help", root).getAttribute("aria-pressed") !== "true"; this.help(on); if (this.easy) remember("story-help", on ? "yes" : "no"); };
    $(".film", root).onclick = e => { if ((e.target as HTMLElement).closest("[data-again]")) this.hear(true); else this.tap(); };
    addEventListener("keydown", this.key, true); void this.stage.load().then(() => { if (!this.alive) return; this.tap(); this.last = performance.now(); requestAnimationFrame(this.frame); });
  }
  /** Shows or hides English and the pronunciation of what is on the screen. "EN" always helps, also when the scene gives none by itself; only a question about the English hides the button. */
  private help(english: boolean, sound = english, button = true) { const f = $(".film", this.root).classList, b = $("#help", this.root); f.toggle("noen", !english); f.toggle("notr", !sound); b.setAttribute("aria-pressed", String(english)); b.hidden = !button; }
  private plain(at: number) { const h = this.helps[at]!, off = this.easy && recall("story-help") === "no"; this.help(h.english && !off, h.sound && !off); }
  private tally() { const box = $(".tally", this.root); box.hidden = !this.total; box.setAttribute("aria-label", `${this.results.length} of ${this.total} questions answered`); box.innerHTML = Array.from({ length: this.total }, (_, i) => `<i class="${this.results[i] === undefined ? "" : this.results[i] ? "good" : "bad"}"></i>`).join(""); }
  private key = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; e.stopPropagation(); if (e.code === "Escape") { e.preventDefault(); this.finish("skip"); return; }
    if (this.press) { const l = /^[\u0621-\u064a]$/.test(e.key) ? e.key : BOARD[e.code]; if (l) { e.preventDefault(); if (!e.repeat) this.press(l); } return; }
    if ((e.code === "Space" || e.code === "Enter" || e.code === "ArrowRight") && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); if (!e.repeat) this.tap(); }
  };
  private frame = (now: number) => { if (!this.alive) return; const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.stage.frame(dt); requestAnimationFrame(this.frame); };
  private said = ""; private hear(asked = false) { if (this.said && (asked || hearing())) speak(this.said); }
  /** Two quick taps do not jump over a line. */
  private tap() { const now = performance.now(); if (!this.go || now - this.since < 250) return; this.since = now; this.go(); }
  private text(ar: string) { return this.step.marks ? ar : fewerMarks(this.o.profile, ar); }
  private by(who: string) { const a = who ? actorOf(who) : null; return a ? `<p class="by"><bdi lang="ar">${this.text(a.ar)}</bdi> ${this.step.english ? a.name : ""}</p>` : ""; }
  /** The bubble. With a button it waits for a tap, without one for an answer. */
  private show(body: string, o: { who?: string; button?: string; go?: () => void; cls?: string; said?: string; note?: string }) {
    this.go = o.go ?? null; this.press = null; this.said = o.said ?? ""; const talks = o.who !== undefined && !o.who ? "tells" : "";
    $(".speech", this.root).innerHTML = `<div class="${talks} ${o.cls ?? ""}">${o.who ? this.by(o.who) : ""}${body}<p class="foot">${canSpeak() && this.said ? `<button data-again aria-label="Hear it again">${icon("sound")}</button>` : ""}<span>${o.note ?? this.o.note ?? ""}</span><i>${this.ending ? "" : `${this.at + 1} / ${this.scene.lines.length}`}</i>${o.button ? `<button class="main">${o.button}</button>` : ""}</p></div>`;
  }
  private line(ar: string, en: string) { return `<p class="ar" lang="ar">${this.text(ar)}</p><p class="tr">${pronounce(ar)}</p><p class="en">${en}</p>`; }

  private next() {
    const l = this.scene.lines[++this.at]; if (!l) { this.ending = true; this.back(); return; }
    const [who, ar, en, acts] = l, ask = this.asks.find(a => a.line === this.at); this.stage.say(who, acts);
    this.plain(this.at);
    if (ask && (ask.kind === "mean" || ask.kind === "gap")) { this.choose(ask); return; }
    this.show(this.line(ar, en), { who, said: ar, button: ask ? "My turn" : this.at + 1 < this.scene.lines.length || this.total ? "Next" : "Go on", go: () => (ask ? this.build(ask) : this.next()) }); this.hear();
  }
  /** Counts an answer, and shows what is right. */
  private done(right: boolean, word: Word | undefined, body: string, o: { who?: string; said: string; go: () => void }) {
    this.results.push(right); this.tally(); play(right ? "win" : "no");
    if (word) { answered(this.o.profile, word, right); this.asked = [...this.asked.filter(a => a.word !== word), { word, right }]; }
    // after a mistake the English and the pronunciation are always there; after a right answer as much as the line has
    if (!right) this.help(true); else if (this.ending) this.help(this.step.english > 0, this.step.sound > 0); else this.plain(this.at);
    this.show(`<p class="verdict ${right ? "good" : "bad"}">${right ? '<bdi lang="ar">أَحْسَنْتَ!</bdi> Right' : "Not quite. Look again:"}</p>${body}`, { ...o, button: "Next", cls: "reveal1" }); this.hear();
  }
  private solved(a: LineAsk, right: boolean) {
    const [who, ar, en] = this.scene.lines[a.line]!, parts = ar.split(" "), f = a.found; if (f) parts[f.at] = `${f.front}<mark>${f.core}</mark>${f.end}`;
    this.done(right, f?.word, this.line(parts.join(" "), en).replace(/<p class="tr">.*?<\/p>/, `<p class="tr">${pronounce(ar)}</p>`), { who, said: ar, go: () => this.next() });
  }
  /** The missing word: its picture, and English as long as the scene still has some. Other words than things are hard to draw, so they keep it. */
  private clue(w: Word) { return `<p class="clue"><i>${picture(w.pic)}</i>${this.step.english || STORY_WORDS.includes(w) ? `<span>${w.en}</span>` : `<span class="en">${w.en}</span>`}</p>`; }
  private holed(a: LineAsk, hole: string) { const f = a.found!; return `<p class="ar" lang="ar">${this.scene.lines[a.line]![1].split(" ").map((t, i) => (i === f.at ? `${this.text(f.front)}${hole}${f.end}` : this.text(t))).join(" ")}</p>`; }
  /** mean: what does it say? gap: which word is missing? */
  private choose(a: LineAsk) {
    const [who, ar] = this.scene.lines[a.line]!, mean = a.kind === "mean"; if (mean) this.help(false, this.helps[a.line]!.sound, false);
    this.show(`${mean ? `<p class="ar" lang="ar">${this.text(ar)}</p><p class="tr">${pronounce(ar)}</p><p class="ask">What does it mean?</p>` : `${this.holed(a, '<b class="hole">؟</b>')}${this.clue(a.found!.word)}<p class="ask">Which word is missing?</p>`}<div class="picks1 ${mean ? "long" : ""}">${a.options.map((o, i) => `<button data-pick="${i}">${mean ? o : `<bdi lang="ar">${/* marks on only some of the answers would give something away */ this.o.profile.arabic === 3 ? this.text(o) : o}</bdi>`}</button>`).join("")}</div>`, { who, said: mean ? ar : "" }); if (mean) this.hear();
    this.picks(i => this.solved(a, a.options[i] === a.answer));
  }
  private picks(then: (i: number) => void) { this.root.querySelectorAll<HTMLElement>("[data-pick]").forEach(b => (b.onclick = e => { e.stopPropagation(); this.since = performance.now(); then(Number(b.dataset.pick)); })); }
  /** order: put the line in order. type: write the word. Both go piece by piece, and a wrong piece is not taken. */
  private build(a: LineAsk) {
    const [who, ar, en] = this.scene.lines[a.line]!; this.plain(a.line);
    if (a.kind === "type") { this.type(a.found!.core, a.found!.word, hole => `${this.holed(a, hole)}${this.clue(a.found!.word)}<p class="ask">Write the missing word</p>`, right => this.solved(a, right), who); return; }
    const parts = tilesOf(ar); this.show(`<p class="ask">Put it in order again, from right to left</p><p class="ar built" lang="ar"></p><p class="en">${en}</p><div class="tiles1" dir="rtl">${a.options.map((t, i) => `<button data-pick="${i}" lang="ar">${this.text(t)}</button>`).join("")}</div>`, { who });
    let at = 0, slips = 0, here = 0; const box = $(".built", this.root), tiles = [...this.root.querySelectorAll<HTMLButtonElement>("[data-pick]")];
    this.picks(i => {
      if (a.options[i] !== parts[at]) { slips++; here++; play("no"); this.no(tiles[i]!); if (here >= SHOW) tiles.find((t, k) => !t.disabled && a.options[k] === parts[at])?.classList.add("lit"); return; }
      play("click"); tiles.forEach(t => t.classList.remove("lit")); tiles[i]!.disabled = true; at++; here = 0; box.textContent = this.text(parts.slice(0, at).join(" ")); if (at === parts.length) this.solved(a, slips <= SLIPS);
    });
  }
  private no(b: HTMLElement) { b.classList.remove("nope"); void b.offsetWidth; b.classList.add("nope"); }
  /** The keyboard. Vowel marks come by themselves. */
  private type(core: string, word: Word, body: (hole: string) => string, then: (right: boolean) => void, who?: string) {
    const letters = lettersOf(core), keys = keysFor(core, this.step.keys, Math.random); let at = 0, slips = 0, here = 0;
    this.show(`${body('<b class="hole typed"></b>')}<div class="keys1" dir="rtl">${keys.map(k => `<button data-key="${k}" lang="ar">${k}</button>`).join("")}<button data-tip>Help</button></div>`, { who, cls: "typing" });
    const hole = $(".typed", this.root), paint = () => { hole.innerHTML = `${this.text(letters.slice(0, at).join(""))}<u>${"ـ ".repeat(letters.length - at).trim()}</u>`; }, key = (l: string) => this.root.querySelector<HTMLElement>(`[data-key="${l}"]`) ?? [...this.root.querySelectorAll<HTMLElement>("[data-key]")].find(b => sameLetter(b.dataset.key!, l)); paint();
    const on = () => { at++; here = 0; this.root.querySelectorAll(".lit").forEach(b => b.classList.remove("lit")); paint(); if (at === letters.length) { this.press = null; this.since = performance.now(); then(slips <= SLIPS); } };
    this.press = l => { if (sameLetter(l, letters[at]!)) { play("click"); on(); return; } slips++; here++; play("no"); const b = key(l); if (b) this.no(b); if (here >= SHOW) key(withoutMarks(letters[at]!))?.classList.add("lit"); };
    this.root.querySelectorAll<HTMLElement>("[data-key]").forEach(b => (b.onclick = e => { e.stopPropagation(); this.press?.(b.dataset.key!); })); $("[data-tip]", this.root).onclick = e => { e.stopPropagation(); slips += SLIPS + 1; play("click"); on(); }; meet(this.o.profile, word);
  }
  /** After the last line: words from earlier scenes, and once more what went wrong in this one. */
  private back() {
    this.help(true, true, false);
    const w = this.again.shift(); if (w) { this.remind(w, "Do you remember?"); return; }
    const missed = this.asked.find(a => !a.right && !this.twice.has(a.word)); if (missed) { this.twice.add(missed.word); this.total++; this.tally(); this.remind(missed.word, "Once more"); return; }
    if (this.asked.length) this.sum(); else this.finish("done");
  }
  private twice = new Set<Word>();
  private remind(w: Word, title: string) {
    const a: AgainAsk = askWord(this.o.profile, w, this.step.how, Math.random), then = (right: boolean) => this.done(right, w, `<p class="ar" lang="ar">${w.ar}</p><p class="tr">${w.tr}</p><p class="clue"><i>${picture(w.pic)}</i><span>${w.en}</span></p>`, { said: w.ar, go: () => this.back() });
    const clue = `<p class="clue large"><i>${picture(w.pic)}</i><span>${w.en}</span></p>`;
    if (a.kind === "type") { this.type(w.ar.replace(/^الْ/, ""), w, hole => `<p class="ask">${title}</p>${clue}<p class="ar" lang="ar">${/^الْ/.test(w.ar) ? this.text("الْ") : ""}${hole}</p>`, then); return; }
    const pick = a.kind === "pick"; this.show(`<p class="ask">${title}</p>${pick ? `<p class="ar" lang="ar">${w.ar}</p>` : clue}<div class="picks1">${a.options.map((o, i) => `<button data-pick="${i}">${pick ? `<i>${picture(o.pic)}</i>${o.en}` : `<bdi lang="ar">${o.ar}</bdi>`}</button>`).join("")}</div>`, { said: pick ? w.ar : "" }); if (pick) this.hear(); this.picks(i => then(a.options[i] === w));
  }
  /** All words of the scene together. */
  private sum() {
    const good = this.results.filter(Boolean).length; this.show(`<p class="verdict good">${good} of ${this.results.length} right</p><ul class="sum">${this.asked.map(({ word: w, right }) => `<li class="${right ? "good" : "bad"}"><bdi lang="ar">${w.ar}</bdi><span>${w.en}</span></li>`).join("")}</ul>`, { button: "Go on", go: () => this.finish("done"), note: "These words come back." });
  }
  private finish(how: How) {
    if (!this.alive) return; this.alive = false; if (how === "done" && !this.results.length) for (const w of quietWords(this.o.profile, this.scene)) meet(this.o.profile, w);
    removeEventListener("keydown", this.key, true); try { speechSynthesis.cancel(); } catch { /* no voice on this device */ } this.root.querySelector(".film")?.remove(); this.end(how);
  }
  /** Something else needs the screen now. */
  cut() { this.finish("cut"); }
}
