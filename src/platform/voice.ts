/** Listening to the player. Some browsers understand Arabic; the sound may then go to the maker of the browser. In all others the game listens itself, on the device (listener.ts). Never on our server. */
import { recall, remember } from "./device";
import { canLoad, prepare, understand } from "./listener";
import { hasMic, record } from "./mic";
interface Result { readonly length: number; [i: number]: { transcript: string } }
interface Recognition { lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean; start(): void; abort(): void; onresult: ((e: { results: ArrayLike<Result> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onstart: (() => void) | null; onend: (() => void) | null }
type Maker = new () => Recognition;
const maker = () => { const w = window as unknown as { SpeechRecognition?: Maker; webkitSpeechRecognition?: Maker }; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
/** A page without a server, such as the private test version, stands inside another page that keeps the microphone. */
export const NO_MIC = !!import.meta.env.VITE_ALONE;
/** Brave offers the listening of Chrome but has switched off the service behind it, and its own understands only English. Others are found out by trying (`ears`). */
const deafBrowser = () => !maker() || "brave" in navigator || recall("ears") === "own";
const canOwn = () => hasMic() && canLoad();
/** The game listens itself, because this browser cannot. */
export const ownEars = () => !NO_MIC && deafBrowser() && canOwn();
export const canListen = () => !NO_MIC && window.isSecureContext && (!deafBrowser() || canOwn());
/** yes: understood. no: something else was said. quiet: nothing was heard. off: the microphone or the service cannot be used. */
export type Heard = "yes" | "no" | "quiet" | "off";
let now: (() => void) | null = null;
export const stopListening = () => now?.();
/** Listens for a few seconds, until `right` accepts what was said. `done` is called once, unless it was stopped. hints: what the game waits for, which the listener of the game needs. tell: what happens now, for the button. missed: how often this word was already said and not understood; the listener of the game is then a little less strict. */
export function listen(right: (texts: string[]) => boolean, done: (how: Heard, text: string) => void, hints: readonly string[] = [], tell: (text: string) => void = () => {}, missed = 0) {
  stopListening(); if ("speechSynthesis" in window) speechSynthesis.cancel(); if (ownEars()) { listenHere(right, done, hints, tell, missed); return; }
  const Make = maker(); if (!Make) { done("off", ""); return; }
  const r = new Make(); let how: Heard = "quiet", text = "", over = false; r.lang = "ar-SA"; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
  const end = (tell = true) => { if (over) return; over = true; clearTimeout(late); now = null; r.onresult = r.onerror = r.onstart = r.onend = null; try { r.abort(); } catch { /* it had already ended */ } if (tell) done(how, text); };
  // when it is the browser and not the microphone, the game listens itself from now on
  const off = (error: string) => { how = "off"; if (deafError(error) && canOwn()) { remember("ears", "own"); why = "This browser cannot understand Arabic speech. From the next question on, Rihla listens itself."; } else { broken = true; why = offReason(error); } };
  // the first time the browser asks for the microphone; the seconds to speak begin after the answer. Some browsers never say anything at all
  let late = setTimeout(() => { off("silent"); end(); }, 40_000); r.onstart = () => { clearTimeout(late); late = setTimeout(() => end(), 6000); }; now = () => end(false);
  r.onresult = e => { const all: string[] = []; for (let i = 0; i < e.results.length; i++) for (let k = 0; k < e.results[i]!.length; k++) all.push(e.results[i]![k]!.transcript); if (!all.length) return; text = all[0]!.trim(); if (right(all)) { how = "yes"; end(); } else how = "no"; };
  r.onerror = e => { if (e.error !== "no-speech" && e.error !== "aborted") off(e.error); end(); }; r.onend = () => end();
  try { r.start(); } catch { off("start"); end(); }
}
/** The same with the listener of the game. */
function listenHere(right: (texts: string[]) => boolean, done: (how: Heard, text: string) => void, hints: readonly string[], tell: (text: string) => void, missed: number) {
  let over = false, stop = () => {}; const end = (how: Heard, text = "") => { if (over) return; over = true; stop(); now = null; done(how, text); }; now = () => { over = true; stop(); now = null; };
  const off = (error: string, forever = true) => { broken ||= forever; why = offReason(error); end("off"); };
  void prepare(part => { if (!over) tell(`Getting ready ${Math.round(part * 100)}%`); }).then(() => {
    if (over) return; tell("One moment"); stop = record({
      open: () => { if (!over) tell("Listening"); }, level: () => {},
      done: (sound, error) => { if (over) return; if (error) { off(error, error !== "ended"); return; } if (!sound) { end("quiet"); return; } tell("One moment"); void understand(sound, hints, missed).then(all => { if (!all.length) end("quiet"); else end(right(all) ? "yes" : "no", all[0]); }, () => off("load", false)); },
    });
  }, () => off("load", false));
}
/** The player is about to speak: gets the listener ready, when it is needed. */
export const warmEars = () => { if (voiceOn() && ownEars()) prepare().catch(() => 0); };

let broken = false, why = "";
/** The browser cannot do it, whatever the player allows. */
export const deafError = (error: string) => !["not-allowed", "audio-capture"].includes(error);
/** What the player can do about it, for each error of the browser. */
export function offReason(error: string) {
  if (error === "not-allowed" || error === "NotAllowedError" || error === "SecurityError") return "The browser does not let the game use the microphone. Allow it next to the address of this page, then load the page again. On a phone, the browser itself also needs the microphone in the settings of the phone.";
  if (error === "audio-capture" || error === "NotFoundError") return "No microphone was found. Connect one, then load the page again."; if (error === "NotReadableError" || error === "AbortError") return "The microphone is used by something else. Close other programs that listen, then load the page again.";
  if (error === "load") return "The listener could not be loaded. Check your connection, then try again."; return "This browser cannot understand Arabic speech now. Your microphone is not the problem. Check your connection, or try another browser.";
}
/** Why speaking stopped working. */
export const whyOff = () => why || offReason("");
/** The player wants to speak, and it works here. */
export const voiceOn = () => canListen() && !broken && recall("voice") === "yes" && (!ownEars() || recall("listener") === "yes");
/** The player has not been asked yet. The listener of the game asks once more, because it has to be loaded. */
export const voiceNew = () => NO_MIC ? !!import.meta.env.VITE_TEST && !recall("deaf") : canListen() && !broken && (!recall("voice") || (recall("voice") === "yes" && ownEars() && !recall("listener")));
/** The player has decided. */
export function useVoice(on: boolean) { remember("voice", on ? "yes" : "no"); if (on && ownEars()) { remember("listener", "yes"); warmEars(); } }
