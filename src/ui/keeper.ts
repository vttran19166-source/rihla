import { lang, LANGUAGES } from "../lang";
import { ruleById, type GateQuestion, type Rule } from "../content/grammar";
import { sign } from "../content/signs";
import { askAgain, gateQuestions, knowsRule, learned } from "../core/grammar";
import type { Profile } from "../core/profile";
import { saidWhich } from "../core/said";
import { pronounce } from "../core/script";
import { canSpeak, speak } from "../platform/device";
import { play } from "../platform/sound";
import { listen, stopListening, voiceOn, whyOff } from "../platform/voice";
import { faceOf } from "../render/art";
import { $, esc, icon } from "./dom";
import { voiceReady } from "./quiz";

export const KEEPER = { art: "u_crossbow", name: "Gatekeeper", ar: "حَارِسُ الْبَاب" }, TELLER = { art: "u_falconer", name: "Treasure keeper", ar: "حَارِسُ الْكَنْز" };
/** Plain text in which **…** is Arabic. */
export const mixed = (text: string) => esc(text).replace(/\*\*(.+?)\*\*/g, '<bdi lang="ar">$1</bdi>');
const say = (ar: string) => (canSpeak() ? `<button class="say" data-say="${ar}" aria-label="Listen">${icon("sound")}</button>` : "");
export const ruleText = (r: Rule) => r.text.map(t => `<p>${mixed(t)}</p>`).join("");

export interface KeeperOptions { rule: Rule; /** Played with friends: nobody can leave, and the end waits for the others. */ shared: boolean; /** So many questions are left. */ left: (n: number) => void; /** Everything was answered. */ done: () => void; /** Alone: not now. */ later: () => void }
/** The gatekeeper explains one rule, and asks until every question was answered right. A mistake costs nothing: he says why, and asks about another thing. */
export function runKeeper(root: HTMLElement, p: Profile, o: KeeperOptions) {
  const { rule } = o, first = !knowsRule(p, rule), list = gateQuestions(p, rule, Math.random), all = list.length; let good = 0, help = first || (p.arabic ?? 0) < 1;
  const line = (ar: string, en: string, shown = help) => `<p class="ar" lang="ar">${ar}</p><p class="tr">${pronounce(ar)}</p>${shown ? `<p class="en">${esc(en)}</p>` : ""}`;
  const frame = (body: string, foot: string, again: (() => void) | null) => {
    root.innerHTML = `<section class="modal talk keeper ${o.shared ? "together" : ""}" role="dialog" aria-label="${KEEPER.name}"><header><span class="face1">${faceOf(KEEPER.art, 56)}</span><h2>${KEEPER.name} <bdi lang="ar">${KEEPER.ar}</bdi></h2><button id="help" aria-pressed="${help}" aria-label="Show English" ${again ? "" : "hidden"}>${LANGUAGES[lang()].short}</button>${o.shared ? "" : `<button class="x" id="leave" aria-label="Not now">${icon("close")}</button>`}</header><div class="dots" role="img" aria-label="${good} of ${all}">${Array.from({ length: all }, (_, i) => `<i class="${i < good ? "on" : ""}"></i>`).join("")}</div>${body}<div class="row">${foot}</div>${o.shared ? '<p class="note" id="still"></p>' : ""}</section>`;
    root.querySelectorAll<HTMLElement>("[data-say]").forEach(b => (b.onclick = () => speak(b.dataset.say!))); $("#help", root).onclick = () => { stopListening(); help = !help; play("click"); again?.(); };
    const x = root.querySelector<HTMLElement>("#leave"); if (x) x.onclick = () => { stopListening(); play("click"); o.later(); };
  };
  const explain = (go: () => void, text: string) => {
    frame(`<h3>${esc(rule.name)} <bdi lang="ar">${rule.ar}</bdi></h3><div class="asked"><div class="rule">${ruleText(rule)}</div><div class="shows">${rule.shows.map(s => `<div class="bubble"><p class="pic">${sign(s.pic)}</p>${line(s.ar, s.en, true)}${say(s.ar)}</div>`).join("")}</div></div>`, `<button class="main" id="go">${text}</button>`, null);
    $("#go", root).onclick = () => { play("click"); go(); }; $("#go", root).focus({ preventScroll: true });
  };
  const ask = () => {
    const q = list[0]!, spoken = q.rule !== "the" && !ruleById(q.rule)?.mute && voiceOn();
    frame(`${o.shared && !good ? '<p class="small">The gate opens when all of you have answered.</p>' : ""}<div class="asked"><div class="bubble">${line(q.ask.ar, q.ask.en)}<p class="pic">${sign(q.pic)}</p>${q.mean ? `<p class="mean">“${esc(q.mean)}”</p>` : ""}${say(q.ask.ar)}</div>
      <div><p class="ask">What do you say?</p><div class="replies">${q.options.map((a, i) => `<button data-reply="${i}"><span><bdi lang="ar">${a}</bdi><small>${pronounce(a)}</small></span></button>`).join("")}</div><p class="heard" role="status"></p></div></div>`,
      `${spoken ? `<button data-speak>${icon("mic")}<span>Say it aloud</span></button>` : ""}<button id="rule">The rule</button>`, ask);
    $("#rule", root).onclick = () => { stopListening(); play("click"); explain(ask, "Back to the question"); };
    root.querySelectorAll<HTMLElement>("[data-reply]").forEach(b => (b.onclick = () => { stopListening(); answer(q, q.options[Number(b.dataset.reply)]!); })); wire(q);
  };
  /** Speaking is never a mistake: the browser may have misheard. */
  const wire = (q: GateQuestion) => {
    const mic = root.querySelector<HTMLButtonElement>("[data-speak]"), text = $(".heard", root); if (!mic) return; const show = (on: boolean) => { mic.classList.toggle("listening", on); $("span", mic).textContent = on ? "Listening" : "Say it aloud"; };
    mic.onclick = () => {
      if (mic.classList.contains("listening")) { stopListening(); show(false); return; } show(true); text.textContent = "";
      listen(heard => q.options[saidWhich(heard, q.options)] === q.right, (how, got) => {
        if (!mic.isConnected) return; show(false); if (how === "yes") { answer(q, q.right); return; } play("no");
        if (how === "off") { mic.hidden = true; text.textContent = `${whyOff()} You can tap an answer.`; return; }
        text.innerHTML = how === "quiet" ? "Nothing heard. Try again, a little louder." : `Heard: <bdi lang="ar">${esc(got.slice(0, 40))}</bdi>. Try again, or tap an answer.`;
      }, q.options, now => { if (mic.isConnected) $("span", mic).textContent = now; });
    };
  };
  const answer = (q: GateQuestion, given: string) => {
    const right = given === q.right; list.shift(); if (right) { good++; learned(p, q); } else list.push(askAgain(q, Math.random)); const last = !list.length; play(right ? "win" : "no"); speak(q.whole.ar);
    frame(`<div class="asked">${right ? "" : `<div class="bubble miss" role="status"><p class="small">Not quite</p><p class="why">${mixed(q.why)}</p></div>`}<div class="bubble you"><p class="pic">${sign(q.pic)}</p>${line(q.whole.ar, q.whole.en, true)}${say(q.whole.ar)}</div>${right ? `<p class="why small">${mixed(q.why)}</p>` : ""}</div>`,
      last && o.shared ? "" : `<button class="main" id="go">${last ? "Open the gate" : right ? "Next question" : "Try another one"}</button>`, null);
    // with friends the last answer needs no button: the others may be waiting for it
    if (last && o.shared) { o.done(); return; } o.left(list.length); $("#go", root).onclick = () => { play("click"); if (last) o.done(); else ask(); }; $("#go", root).focus({ preventScroll: true });
  };
  voiceReady(root, () => (first ? explain(ask, "Ask me") : ask()), "The gatekeeper talks Arabic with you. You can say your answer aloud, or tap it.");
}
