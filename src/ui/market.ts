import { lang, LANGUAGES, T } from "../lang";
import { COUNT, COUNT_EN, LINES, PHRASES, type Line } from "../content/market";
import { nameOf } from "../core/items";
import { costOf, haggle, inEnglish, understood, type Deal, type Market, type Say } from "../core/market";
import type { Profile } from "../core/profile";
import { pronounce } from "../core/script";
import { speak } from "../platform/device";
import { play } from "../platform/sound";
import { listen, stopListening, voiceOn, whyOff } from "../platform/voice";
import { itemUrl } from "../render/armor";
import { faceOf } from "../render/art";
import { rarityColor } from "../render/shapes";
import { $, esc, icon } from "./dom";
import { price } from "./parts";
import { voiceReady } from "./quiz";

export const SELLER = { art: "trader", name: "Merchant", ar: "بَائِع" };
/** The numbers one can tap. He never sells for less than the smallest of them. */
const TAP = [8, 7, 6, 5, 4, 3];
interface Said { me: boolean; ar: string; en: string; /** What was typed or heard, as it was. */ raw?: boolean; off?: number }

/** Bargaining as in a market: say, write or tap what you think of the price. Everything stays as it is when the window is closed. */
export function runMarket(root: HTMLElement, p: Profile, m: Market, d: Deal, o: { buy: () => boolean; close: () => void }) {
  let help = (p.arabic ?? 0) < 1, note = "", over = false; const log: Said[] = [], him = ([ar, en]: Line, off = 0) => { log.push({ me: false, ar, en, off }); speak(ar); };
  const answer = (say: Say, mine: Said) => {
    log.push(mine); note = ""; const r = haggle(d, say); him(r.line, r.off); play(d.agreed || r.off ? "win" : "click"); over = !!r.gone; paint();
  };
  const phrase = (k: Say): Said => { if (k.k === "offer") return { me: true, ar: COUNT[k.n]!, en: `${COUNT_EN[k.n]!}` }; const x = PHRASES.find(x => x.id === k.k); return { me: true, ar: x?.ar ?? "", en: x?.en ?? "" }; };
  /** A text that was written or heard. */
  const text = (all: string[]) => {
    const raw = all[0]!.trim().slice(0, 60), say = understood(all); if (!raw) return;
    if (say) { const x = phrase(say); answer(say, { me: true, ar: raw, en: x.en, raw: true }); return; }
    log.push({ me: true, ar: raw, en: "", raw: true }); him(LINES.what()); const e = inEnglish(raw), ar = typeof e === "number" ? COUNT[e] : PHRASES.find(x => x.id === e)?.ar;
    note = ar ? `In Arabic: <bdi lang="ar">${ar}</bdi> ${pronounce(ar)}` : "Say a number, or one of the lines below."; play("no"); paint();
  };
  const bubble = (s: Said) => `<div class="bubble ${s.me ? "you" : ""}"><p class="${/[a-z]/i.test(s.ar) ? "typed" : "ar"}" ${/[a-z]/i.test(s.ar) ? "" : 'lang="ar"'}>${esc(s.ar)}</p>${s.raw ? "" : `<p class="tr">${pronounce(s.ar)}</p>`}${help && s.en ? `<p class="en">${esc(s.en)}</p>` : ""}${s.off ? `<b class="off">−${s.off} ${T(s.off === 1 ? "sack" : "sacks")}</b>` : ""}</div>`;
  const paint = () => {
    const cost = costOf(m, d), poor = p.gold < cost, full = p.bag.length >= p.bagSize, chip = (attr: string, ar: string, en: string, used = false) => `<button ${attr} ${used ? 'class="told1"' : ""}><bdi lang="ar">${ar}</bdi>${help ? `<small>${en}</small>` : ""}</button>`;
    const pay = `<div class="row">${over ? "" : `<button class="main" id="pay" ${poor || full ? "disabled" : ""}><span>${full ? "Your bag is full" : poor ? `You have ${p.gold.toLocaleString("en")} gold` : "Pay"}</span>${price({ gold: cost })}</button>`}<button id="back">${over ? "Back to his goods" : "Not now"}</button></div>`;
    root.innerHTML = `<section class="modal talk market1 ${log.length > 1 ? "still" : ""}" role="dialog" aria-label="Bargain with the merchant"><header><span class="face1">${faceOf(SELLER.art, 56)}</span><h2>${SELLER.name} <bdi lang="ar">${SELLER.ar}</bdi></h2><button id="help" aria-pressed="${help}" aria-label="Show English">${LANGUAGES[lang()].short}</button><button class="x" id="leave" aria-label="Back to his goods">${icon("close")}</button></header>
      <div class="ware" style="--c:${rarityColor(d.item.rarity)}"><img src="${itemUrl(d.item)}" alt=""><b>${esc(nameOf(d.item))}</b><span class="now">${d.ask} sacks${price({ gold: cost })}</span></div>
      <div class="asked"><div class="chat1" role="log">${log.slice(-6).map(bubble).join("")}<p class="heard" role="status">${note}</p></div>
      <div>${d.agreed || over ? pay : `<form class="line1">${voiceOn() ? `<button type="button" data-speak class="main">${icon("mic")}<span>Speak</span></button>` : ""}<input id="mine" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" dir="auto" placeholder="غَالٍ, ghali, 6 …" aria-label="Write to the merchant"><button aria-label="Say it">${icon("play")}</button></form>
      <div class="chips1">${PHRASES.map(x => chip(`data-phrase="${x.id}"`, x.ar, x.en, d.said.includes(x.id))).join("")}</div><div class="chips1 nums">${TAP.filter(n => n <= d.ask).map(n => chip(`data-n="${n}"`, COUNT[n]!, String(n))).join("")}</div>`}</div></div></section>`;
    const chat = $(".chat1", root); chat.scrollTop = chat.scrollHeight; $("#help", root).onclick = () => { help = !help; play("click"); paint(); }; const back = () => { stopListening(); play("click"); o.close(); }; $("#leave", root).onclick = back; const b = root.querySelector<HTMLElement>("#back"); if (b) b.onclick = back;
    const buy = root.querySelector<HTMLElement>("#pay"); if (buy) buy.onclick = () => { if (!o.buy()) { play("no"); return; } him(LINES.paid()); over = true; play("level"); paint(); };
    root.querySelectorAll<HTMLElement>("[data-phrase]").forEach(b => (b.onclick = () => { stopListening(); const k = b.dataset.phrase as Exclude<Say["k"], "offer">; answer({ k }, phrase({ k })); }));
    root.querySelectorAll<HTMLElement>("[data-n]").forEach(b => (b.onclick = () => { stopListening(); const s: Say = { k: "offer", n: Number(b.dataset.n) }; answer(s, phrase(s)); }));
    const form = root.querySelector<HTMLFormElement>(".line1"); if (form) form.onsubmit = e => { e.preventDefault(); stopListening(); text([$<HTMLInputElement>("#mine", root).value]); if (matchMedia("(pointer: fine)").matches) root.querySelector<HTMLElement>("#mine")?.focus(); };
    const mic = root.querySelector<HTMLButtonElement>("[data-speak]"); if (!mic) return; const show = (on: boolean) => { mic.classList.toggle("listening", on); $("span", mic).textContent = on ? "Listening" : "Speak"; };
    mic.onclick = () => {
      if (mic.classList.contains("listening")) { stopListening(); show(false); return; } show(true); let all: string[] = [];
      listen(heard => { all = heard; return !!understood(heard); }, how => { if (!mic.isConnected) return; show(false); if (how === "off") { note = `${whyOff()} You can write or tap.`; paint(); } else if (how === "quiet" || !all.length) { note = "Nothing heard. Try again, a little louder."; paint(); } else text(all); }, [...COUNT.slice(1, 11), ...PHRASES.map(x => x.ar)], now => { if (mic.isConnected) $("span", mic).textContent = now; });
    };
  };
  voiceReady(root, () => { him(d.agreed ? LINES.agreed(d.ask) : d.said.length || d.ask < 9 ? LINES.price(d.ask) : LINES.hello(d.ask)); paint(); }, "The merchant bargains with you in Arabic. You can speak, write, or tap what you want to say.");
}
