import { lang, LANGUAGES } from "../lang";
import { picture } from "../content/pictures";
import { sign } from "../content/signs";
import { SUPPLY } from "../content/supplies";
import { personById, type Gift, type PersonId, type Reply, type Talk } from "../content/talks";
import { nameOf } from "../core/items";
import type { Profile } from "../core/profile";
import { saidWhich } from "../core/said";
import { pronounce } from "../core/script";
import { replied, timesHeld, type Got } from "../core/talks";
import { wordOf } from "../core/words";
import { canSpeak, speak } from "../platform/device";
import { play } from "../platform/sound";
import { listen, stopListening, voiceOn, whyOff } from "../platform/voice";
import { faceOf, pictureOf } from "../render/art";
import { itemUrl } from "../render/armor";
import { $, esc, icon } from "./dom";
import { coins } from "./parts";
import { voiceReady } from "./quiz";

/** The face of a person; the smith has no picture yet, so the smithy stands in. */
export const facing = (who: PersonId, size: number) => { const { art } = personById(who); return art.startsWith("hub") ? `<i class="home" style="width:${size}px;height:${size}px">${pictureOf(art, Math.round(size * 0.8))}</i>` : faceOf(art, size); };
/** What the conversation brought, in one line. */
function gotText(g: Got): string {
  const { gift } = g;
  if ("fix" in gift) return g.done ? `<img src="${itemUrl(g.item!)}" alt=""><span>${esc(nameOf(g.item!))} is repaired.</span>` : `<span>Nothing to repair there. You get ${coins("scrap", `+${g.n}`)} instead.</span>`;
  if ("item" in gift) return `<img src="${itemUrl(g.item!)}" alt=""><span><b>${esc(nameOf(g.item!))}</b>, level ${g.item!.level}, is in your bag.</span>`;
  if ("stock" in gift) return `<span>+1 <b>${SUPPLY[gift.stock].name}</b></span>`;
  return gift.kind === "xp" ? `<span>+${g.n.toLocaleString("en")} XP${g.up ? ". You reached a new level!" : ""}</span>` : `<span>${coins(gift.kind, `+${g.n}`)}</span>`;
}

export interface TalkOptions { /** Everything was said. Gives what it brought; null when this person gave something before. */ end: (gift: Gift) => Got | null; close: () => void }
/** A conversation in the camp: the person speaks, and the player picks an answer or says it aloud. An answer that does not fit costs nothing. */
export function runTalk(root: HTMLElement, p: Profile, t: Talk, o: TalkOptions) {
  const who = personById(t.who), first = !timesHeld(p, t); let at = 0, help = false, looked = false, off = new Set<Reply>(), list: Reply[] = [];
  const line = (ar: string, en: string, shown: boolean) => `<p class="ar" lang="ar">${ar}</p><p class="tr">${pronounce(ar)}</p>${shown ? `<p class="en">${en}</p>` : ""}`;
  const say = (ar: string) => (canSpeak() ? `<button class="say" data-say="${ar}" aria-label="Listen">${icon("sound")}</button>` : "");
  const frame = (body: string, foot: string) => {
    root.innerHTML = `<section class="modal talk" role="dialog" aria-label="Talk to the ${who.name.toLowerCase()}"><header><span class="face1">${facing(who.id, 56)}</span><h2>${who.name} <bdi lang="ar">${who.ar}</bdi></h2><button id="help" aria-pressed="${help}" aria-label="Show English">${LANGUAGES[lang()].short}</button><button class="x" id="leave" aria-label="Close">${icon("close")}</button></header><div class="dots" role="img" aria-label="Part ${at + 1} of ${t.turns.length}">${t.turns.map((_, i) => `<i class="${i < at ? "on" : ""}"></i>`).join("")}</div>${body}<div class="row">${foot}</div></section>`;
    root.querySelectorAll<HTMLElement>("[data-say]").forEach(b => (b.onclick = () => speak(b.dataset.say!))); $("#leave", root).onclick = () => { stopListening(); play("click"); o.close(); };
  };
  const ask = (wrong?: Reply) => {
    const q = t.turns[at]!, word = (r: Reply) => { const w = first && !q.see && r.word ? wordOf(r.word) : undefined; return w ? `<i>${picture(w.pic)}</i>` : ""; };
    frame(`<div class="asked"><div><div class="bubble">${q.see ? `<p class="pic">${sign(q.see)}</p>` : ""}${line(q.ar, q.en, first || help)}${say(q.ar)}</div>${wrong ? `<div class="bubble miss" role="status"><p class="small">You said: “${wrong.en}”</p>${line(...wrong.back, true)}</div>` : ""}</div>
      <div><p class="ask">What do you say?</p><div class="replies">${list.map((r, i) => `<button data-reply="${i}" ${off.has(r) ? "disabled" : ""}>${word(r)}<span><bdi lang="ar">${r.ar}</bdi><small>${pronounce(r.ar)}</small>${help || off.has(r) ? `<small class="en">${r.en}</small>` : ""}</span></button>`).join("")}</div><p class="heard" role="status"></p></div></div>`,
      voiceOn() ? `<button data-speak>${icon("mic")}<span>Say it aloud</span></button>` : "");
    $("#help", root).onclick = () => { stopListening(); help = !help; looked ||= help; play("click"); ask(wrong); };
    root.querySelectorAll<HTMLElement>("[data-reply]").forEach(b => (b.onclick = () => { stopListening(); pick(list[Number(b.dataset.reply)]!); }));
    const mic = root.querySelector<HTMLButtonElement>("[data-speak]"), text = $(".heard", root); if (!mic) return; const show = (on: boolean) => { mic.classList.toggle("listening", on); $("span", mic).textContent = on ? "Listening" : "Say it aloud"; };
    mic.onclick = () => {
      if (mic.classList.contains("listening")) { stopListening(); show(false); return; } show(true); text.textContent = ""; const open = list.filter(r => !off.has(r)); let n = -1;
      listen(all => (n = saidWhich(all, open.map(r => r.ar))) >= 0, (how, got) => {
        if (!mic.isConnected) return; show(false); if (how === "yes") { pick(open[n]!); return; } play("no");
        if (how === "off") { mic.hidden = true; text.textContent = `${whyOff()} You can tap an answer.`; return; }
        text.innerHTML = how === "quiet" ? "Nothing heard. Try again, a little louder." : `Heard: <bdi lang="ar">${esc(got.slice(0, 40))}</bdi>. Try again, or tap an answer.`;
      }, open.map(r => r.ar), now => { if (mic.isConnected) $("span", mic).textContent = now; });
    };
  };
  const pick = (r: Reply) => {
    const q = t.turns[at]!; speak(r.back[0]); if (!r.fits) { play("no"); off.add(r); ask(r); return; }
    replied(p, q, r, !looked && !off.size); const last = at === t.turns.length - 1, got = last && r.gift ? o.end(r.gift) : null; play(last ? "win" : "pick");
    frame(`<div class="bubble you"><p class="small">You</p>${line(r.ar, r.en, true)}</div><div class="bubble">${line(...r.back, true)}${say(r.back[0])}</div>${got ? `<p class="note got">${gotText(got)}</p>` : last ? `<p class="small">The ${who.name.toLowerCase()} has something for you again after the next map you beat.</p>` : ""}`, `<button class="main" id="go">${last ? "Done" : "Go on"}</button>`);
    $("#help", root).hidden = true; $("#go", root).onclick = () => { play("click"); if (last) o.close(); else { at++; turn(); } }; $("#go", root).focus();
  };
  const turn = () => { const q = t.turns[at]!; off = new Set(); looked = help; list = [...q.replies].sort(() => Math.random() - 0.5); ask(); speak(q.ar); };
  voiceReady(root, turn, "The people in the camp talk Arabic with you. You can say your answer aloud, or tap it.");
}
