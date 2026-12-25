import { dayOf } from "../core/plays";
export const canSpeak = () => "speechSynthesis" in window && speechSynthesis.getVoices().some(v => v.lang.startsWith("ar"));
let lastVoice = "";
/** The Arabic voices of the device take turns: a word heard from several people is understood better from a new one. A voice that needs the internet is not mixed with one that does not. */
export function nextVoice<V extends { lang: string; localService: boolean; voiceURI: string }>(all: readonly V[], last: string, random = Math.random): V | undefined { const ar = all.filter(v => v.lang.startsWith("ar")), same = ar.filter(v => v.localService === ar[0]!.localService), other = same.filter(v => v.voiceURI !== last); return (other.length ? other : same)[Math.floor(random() * (other.length || same.length))]; }
export function speak(text: string) { if (!("speechSynthesis" in window)) return; const u = new SpeechSynthesisUtterance(text), v = nextVoice(speechSynthesis.getVoices(), lastVoice); if (!v) return; lastVoice = v.voiceURI; u.voice = v; u.lang = v.lang; u.rate = 0.8; speechSynthesis.cancel(); speechSynthesis.speak(u); }
export const buzz = (ms: number) => { try { navigator.vibrate?.(ms); } catch { /* not on this device */ } };
export const isTouch = () => matchMedia("(pointer: coarse)").matches;
/** Small things that belong to this device and not to the save. */
export const recall = (key: string) => { try { return localStorage.getItem(`rihla-${key}`) ?? ""; } catch { return ""; } };
export const forget = (key: string) => { try { localStorage.removeItem(`rihla-${key}`); } catch { /* fine */ } };
export const remember = (key: string, value: string) => { try { localStorage.setItem(`rihla-${key}`, value); } catch { /* fine */ } };

/** How large text is, chosen in the menu for this device. */
export const TEXT_SIZES = [["normal", 1, "Normal"], ["large", 1.15, "Large"], ["largest", 1.3, "Largest"]] as const;
export const textStep = () => Math.max(0, TEXT_SIZES.findIndex(([name]) => name === recall("text").toLowerCase()));
export const textSize = () => TEXT_SIZES[textStep()]![1];
export const applyText = () => { const page = document.documentElement; page.style.setProperty("--t", String(textSize())); page.classList.toggle("big", textStep() > 0); };

/** The number of today, where the player is. */
export const dayNow = () => dayOf(Date.now(), new Date().getTimezoneOffset());

/** The whole screen: Android has it, Safari on an iPhone does not. */
export const canFill = () => isTouch() && !!document.fullscreenEnabled;
export const filled = () => !!document.fullscreenElement;
export async function fillScreen(on: boolean) { try { if (on) await document.documentElement.requestFullscreen({ navigationUI: "hide" }); else if (filled()) await document.exitFullscreen(); } catch { /* the browser refused */ } }
/** The back button, or a swipe from the edge of the screen, first comes here. The answer false lets the next one leave the page. */
export function guardBack(back: () => boolean) {
  let held = false; const hold = () => { if (!held) { held = true; history.pushState({ rihla: 1 }, "", location.href); } };
  // a browser only counts a step that follows a touch
  addEventListener("pointerup", hold); addEventListener("popstate", () => { held = false; if (back()) return; history.back(); });
}
