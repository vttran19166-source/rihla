import { LANGS, LANGUAGES, useBook, type Book, type Lang } from "../lang";

/** Each language is a file of its own, so that a player only loads the one they read. */
const BOOKS: Record<Exclude<Lang, "en">, () => Promise<{ default: Book }>> = { fr: () => import("../lang/fr.json"), es: () => import("../lang/es.json"), nl: () => import("../lang/nl.json"), zh: () => import("../lang/zh.json"), tr: () => import("../lang/tr.json"), ur: () => import("../lang/ur.json") };
/** Not from device.ts: that already loads parts of the game. */
const KEY = "rihla-lang", chosen = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };
const isLang = (x: string): x is Lang => (LANGS as readonly string[]).includes(x);
/** The one that was chosen on this device, or the first one of the browser that the game has. */
export function pickLanguage(own: string, wanted: readonly string[]): Lang { return isLang(own) ? own : (wanted.map(w => w.toLowerCase().split("-")[0]!).find(isLang) ?? "en"); }
/** Has to be done before the game is loaded: its texts are made once. */
export async function loadLanguage(): Promise<void> {
  const l = pickLanguage(chosen(), navigator.languages ?? [navigator.language]);
  if (l !== "en") useBook(l, (await BOOKS[l]()).default); const page = document.documentElement; page.lang = LANGUAGES[l].tag; if (!LANGUAGES[l].rtl) return;
  page.dir = "rtl"; await import("../styles/urdu.css"); // the letters have to be there before names are drawn in the world
  await Promise.race([Promise.allSettled(["700 20px Nunito", "400 20px Lalezar"].map(f => document.fonts.load(f, "اردو"))), new Promise(r => setTimeout(r, 3000))]);
}
/** Another language: the page starts anew with it. */
export function chooseLanguage(l: Lang) { try { localStorage.setItem(KEY, l); } catch { /* it stays as it is */ } location.reload(); }
