/** Listening to the player. Not every browser can; the sound may go to the maker of the browser, never to our server. */
import { recall } from "./device";
interface Result { readonly length: number; [i: number]: { transcript: string } }
interface Recognition { lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean; start(): void; abort(): void; onresult: ((e: { results: ArrayLike<Result> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onstart: (() => void) | null; onend: (() => void) | null }
type Maker = new () => Recognition;
const maker = () => { const w = window as unknown as { SpeechRecognition?: Maker; webkitSpeechRecognition?: Maker }; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
/** Brave offers the listening of Chrome but has switched off the service behind it, and its own understands only English. */
export const deafBrowser = () => "brave" in navigator && !!maker();
export const canListen = () => !!maker() && window.isSecureContext && !deafBrowser();
/** yes: understood. no: something else was said. quiet: nothing was heard. off: the microphone or the service cannot be used. */
export type Heard = "yes" | "no" | "quiet" | "off";
let now: (() => void) | null = null;
export const stopListening = () => now?.();
/** Listens for a few seconds, until `right` accepts what was said. `done` is called once, unless it was stopped. */
export function listen(right: (texts: string[]) => boolean, done: (how: Heard, text: string) => void) {
  const Make = maker(); if (!Make) { done("off", ""); return; } stopListening();
  const r = new Make(); let how: Heard = "quiet", text = "", over = false; r.lang = "ar-SA"; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
  const end = (tell = true) => { if (over) return; over = true; clearTimeout(late); now = null; r.onresult = r.onerror = r.onstart = r.onend = null; try { r.abort(); } catch { /* it had already ended */ } if (tell) done(how, text); };
  // the first time the browser asks for the microphone; the seconds to speak begin after the answer
  let late = setTimeout(() => end(), 60_000); r.onstart = () => { clearTimeout(late); late = setTimeout(() => end(), 6000); }; now = () => end(false);
  r.onresult = e => { const all: string[] = []; for (let i = 0; i < e.results.length; i++) for (let k = 0; k < e.results[i]!.length; k++) all.push(e.results[i]![k]!.transcript); if (!all.length) return; text = all[0]!.trim(); if (right(all)) { how = "yes"; end(); } else how = "no"; };
  r.onerror = e => { if (e.error !== "no-speech" && e.error !== "aborted") { how = "off"; broken = true; why = offReason(e.error); } end(); }; r.onend = () => end();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  try { r.start(); } catch { how = "off"; end(); }
}

let broken = false, why = "";
/** What the player can do about it, for each error of the browser. */
export const offReason = (error: string) => error === "not-allowed" ? "The browser does not let the game use the microphone. Allow it next to the address of this page, then load the page again." : error === "audio-capture" ? "No microphone was found. Connect one, then load the page again." : "This browser cannot understand Arabic speech now. Your microphone is not the problem. Check your connection, or try Chrome.";
/** Why speaking stopped working. */
export const whyOff = () => why || offReason("");
/** The player wants to speak, and it works here. */
export const voiceOn = () => canListen() && !broken && recall("voice") === "yes";
/** The player has not been asked yet. */
export const voiceNew = () => deafBrowser() ? !recall("deaf") : canListen() && !broken && !recall("voice");
