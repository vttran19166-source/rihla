import { lang, LANGS, LANGUAGES, T, type Lang } from "../lang";
import type { Gauge } from "../core/gauges";
import type { GoodId } from "../content/oasis";
import { chooseLanguage } from "../platform/language";
import { icon } from "./dom";

/** Small pieces that all windows are built from. */
const less = (n: number) => `<em class="${n > 0 ? "up" : "down"}">${n > 0 ? "+" : "−"}${Math.abs(n)}</em>`;
/** Bars with a name and a number. The part that is won is green, the part that is lost red. */
/** Where each letter is on an Arabic keyboard, for whoever has a real one with other letters on it. */
export const BOARD: Record<string, string> = { KeyQ: "ض", KeyW: "ص", KeyE: "ث", KeyR: "ق", KeyT: "ف", KeyY: "غ", KeyU: "ع", KeyI: "ه", KeyO: "خ", KeyP: "ح", BracketLeft: "ج", BracketRight: "د", KeyA: "ش", KeyS: "س", KeyD: "ي", KeyF: "ب", KeyG: "ل", KeyH: "ا", KeyJ: "ت", KeyK: "ن", KeyL: "م", Semicolon: "ك", Quote: "ط", KeyZ: "ئ", KeyX: "ء", KeyC: "ؤ", KeyV: "ر", KeyN: "ى", KeyM: "ة", Comma: "و", Period: "ز", Slash: "ظ", Backquote: "ذ" };
export const bars = (list: Gauge[]) => `<div class="bars">${list.map(g => { const was = g.was ?? g.part, low = Math.min(was, g.part), gap = Math.abs(was - g.part); return `<div><span>${g.name}</span><i role="img" aria-label="${Math.round(g.part * 100)} of 100"><u style="width:${100 * low}%"></u>${gap > 0.004 ? `<s class="${g.part > was ? "won" : "lost"}" style="width:${100 * gap}%"></s>` : ""}</i><b>${g.text}${g.more ? less(g.more) : ""}</b></div>`; }).join("")}</div>`;
/** When a word comes back, in words. */
export const backText = (days: number | null) => (days === null ? "" : days < 1 ? "Comes back today" : days === 1 ? "Comes back tomorrow" : `Comes back in ${days} days`);
export type Money = "gold" | "scrap" | "herbs" | GoodId;
const MONEY: Record<Money, string> = { gold: T("gold"), scrap: T("scrap"), herbs: T("herbs"), wood: T("wood"), seeds: T("seeds"), water: T("water") };
/** Money as a picture and a number. */
export const coins = (kind: Money, n: number | string) => `<span class="coin ${kind}" aria-label="${n.toLocaleString("en")} ${MONEY[kind]}">${icon(kind)}${n.toLocaleString("en")}</span>`;
export const price = (p: Partial<Record<Money, number>>) => `<span class="price">${(["gold", "scrap", "herbs", "wood", "seeds", "water"] as const).filter(k => p[k]).map(k => coins(k, p[k]!)).join("")}</span>`;
export const pips = (n: number, most: number, label = "") => `<i class="pips" role="img" aria-label="${label}${T("{0} of {1}", n, most)}">${Array.from({ length: most }, (_, i) => `<u class="${i < n ? "on" : ""}"></u>`).join("")}</i>`;
/** Tabs that all fit next to each other. */
export const tabs = (attr: string, list: readonly (readonly [string, string])[], now: string) => `<nav class="tabs even">${list.map(([id, t]) => `<button ${attr}="${id}" ${id === now ? 'aria-current="true"' : ""}>${t}</button>`).join("")}</nav>`;
/** The choice of the language that explains the game. Each is called as it calls itself, so that everybody finds theirs. */
export const languagePick = () => `<label class="langs">${icon("globe")}<select data-lang aria-label="${T("Language")}">${LANGS.map(l => `<option value="${l}" lang="${LANGUAGES[l].tag}" ${l === lang() ? "selected" : ""}>${LANGUAGES[l].name}</option>`).join("")}</select></label>`;
export const wireLanguage = (root: HTMLElement) => root.querySelectorAll<HTMLSelectElement>("[data-lang]").forEach(s => (s.onchange = () => chooseLanguage(s.value as Lang)));
