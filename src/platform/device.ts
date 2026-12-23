import { dayOf } from "../core/plays";
export const canSpeak = () => "speechSynthesis" in window && speechSynthesis.getVoices().some(v => v.lang.startsWith("ar"));
export function speak(text: string) { if (!("speechSynthesis" in window)) return; const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().find(v => v.lang.startsWith("ar")); if (!v) return; u.voice = v; u.lang = v.lang; u.rate = 0.8; speechSynthesis.cancel(); speechSynthesis.speak(u); }
export const buzz = (ms: number) => { try { navigator.vibrate?.(ms); } catch { /* not on this device */ } };
export const isTouch = () => matchMedia("(pointer: coarse)").matches;
/** Small things that belong to this device and not to the save. */
export const recall = (key: string) => { try { return localStorage.getItem(`rihla-${key}`) ?? ""; } catch { return ""; } };
export const forget = (key: string) => { try { localStorage.removeItem(`rihla-${key}`); } catch { /* fine */ } };
export const remember = (key: string, value: string) => { try { localStorage.setItem(`rihla-${key}`, value); } catch { /* fine */ } };

/** The number of today, where the player is. */
export const dayNow = () => dayOf(Date.now(), new Date().getTimezoneOffset());
