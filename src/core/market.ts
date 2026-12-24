import type { Rarity } from "../content/items";
import { LINES, MARKET, type Line, type SayKind } from "../content/market";
import { fits, makeItem, priceOf, type Item } from "./items";
import type { HeroId } from "../content/heroes";
import type { Rng } from "./rng";
import { apart, plain } from "./said";

/** One thing for sale, and how far the talk about it has come. */
export interface Deal { item: Item; /** What he asks for now, in sacks. */ ask: number; /** He never says it, and never goes below it. */ least: number; /** What already made it cheaper: every one works once. */ said: SayKind[]; /** Both agreed on the price. */ agreed: boolean; sold: boolean }
export interface Market { /** Gold in one sack. */ sack: number; deals: Deal[] }
export type Say = { k: SayKind } | { k: "offer"; n: number };
export interface Reply { line: Line; /** The price fell by so many sacks. */ off: number; /** He lets the player go. */ gone?: boolean }

const round = (n: number) => { const step = n < 100 ? 5 : n < 1000 ? 10 : 50; return Math.max(1, Math.round(n / step)) * step; };
/** The goods of one merchant: a weapon of this map, a piece of armor and something else, all of one rarity, so that one sack fits them all. */
export function openMarket(level: number, hero: HeroId, map: number, rng: Rng): Market {
  const exact: Rarity = rng() < MARKET.epic ? 3 : 2, make = (slot?: "weapon" | "armor") => makeItem(level, hero, rng, { exact, map, slot }), weapon = () => { let x = make("weapon"); for (let i = 0; i < 60 && !fits(x, hero); i++) x = make("weapon"); return x; }, items = [weapon(), make("armor")]; let more = make(); for (let i = 0; i < 20 && items.some(x => x.base === more.base); i++) more = make();
  return { sack: round((priceOf(items[0]!) * MARKET.dear) / MARKET.ask), deals: [...items, more].map(item => ({ item, ask: MARKET.ask, least: MARKET.least[Math.floor(rng() * MARKET.least.length)]!, said: [], agreed: false, sold: false })) };
}
export const costOf = (m: Market, d: Deal) => m.sack * d.ask;

/** What the merchant answers. "Too expensive", "please" and walking away each make it cheaper once; a number brings him towards it. Nothing makes it dearer again. */
export function haggle(d: Deal, say: Say): Reply {
  const was = d.ask, down = (n: number) => { d.ask = Math.max(d.least, Math.min(d.ask, n)); }, reply = (line: Line, gone = false): Reply => ({ line, off: was - d.ask, ...(gone && { gone }) }), once = (k: SayKind) => { if (d.said.includes(k)) return false; d.said.push(k); return true; };
  if (d.agreed) return say.k === "bye" ? reply(LINES.bye(), true) : reply(LINES.agreed(d.ask));
  switch (say.k) {
    case "hello": return reply(LINES.hello(d.ask));
    case "price": return reply(LINES.price(d.ask));
    case "yes": d.agreed = true; return reply(LINES.agreed(d.ask));
    case "no": case "thanks": return reply(LINES.again());
    case "dear": case "please": case "bye": {
      if (!once(say.k)) return say.k === "bye" ? reply(LINES.bye(), true) : reply(LINES.again());
      if (d.ask === d.least) return say.k === "bye" ? reply(LINES.bye(), true) : reply(LINES.last(d.ask));
      down(d.ask - 1); return reply((say.k === "bye" ? LINES.wait : LINES[say.k])(d.ask));
    }
    case "offer": {
      const o = say.n;
      // he is honest: nobody pays more than he asks for
      if (o >= d.ask) { d.agreed = true; return reply(o > d.ask ? LINES.honest(d.ask) : LINES.agreed(d.ask)); }
      if (o >= d.least && d.ask - o === 1) { down(o); d.agreed = true; return reply(LINES.agreed(d.ask)); }
      if (d.ask === d.least) return reply(LINES.last(d.ask)); if (o < d.least - 2) return reply(LINES.low(d.ask, o));
      down(Math.min(d.ask - 1, Math.ceil((d.ask + o) / 2))); return reply(LINES.counter(d.ask, o));
    }
  }
}

/* ---------- understanding the player ---------- */
/** Numbers as they are said, also in daily speech, without vowel marks. Seven and nine differ in one letter, so numbers are never guessed. */
const NUMBERS: string[][] = [[], ["واحد", "وحده", "wahid", "wahed", "wahad"], ["اثنان", "اثنين", "اتنين", "ithnan", "ithnain", "ithnayn", "itnen"], ["ثلاثه", "ثلاث", "تلاته", "thalatha", "talata", "thalath"], ["اربعه", "اربع", "arba", "arbaa"], ["خمسه", "خمس", "khamsa", "khams", "hamsa"], ["سته", "ست", "sita", "sitta"], ["سبعه", "سبع", "saba", "sabaa", "sab"], ["ثمانيه", "ثمانية", "تمانيه", "ثمان", "ثماني", "thamaniya", "thamania", "tamanya"], ["تسعه", "تسع", "tisa", "tisaa", "tis"], ["عشره", "عشر", "ashara", "ashra", "ashr"]];
const WORDS: [SayKind, string[]][] = [
  ["dear", ["غال", "غالي", "غاليه", "كثير", "كتير", "ghali", "ghalin", "ghaly", "gali", "kathir"]], ["please", ["فضلك", "سمحت", "رجاء", "fadlik", "fadlak", "fadlika", "samaht"]], ["price", ["بكم", "كم", "سعر", "bikam", "kam"]],
  ["bye", ["سلامه", "وداعا", "salama", "wadaan"]], ["thanks", ["شكرا", "shukran"]], ["yes", ["نعم", "موافق", "اتفقنا", "طيب", "حسنا", "تمام", "naam", "muwafiq", "itafaqna", "ittafaqna", "tayib", "tayyib", "hasanan", "tamam"]], ["no", ["لا", "la", "laa"]], ["hello", ["سلام", "مرحبا", "اهلا", "salam", "marhaba", "marhaban", "ahlan"]],
];
/** Numbers that a text can hold as digits, and Latin letters as people type Arabic with them: 3 for ع, 7 for ح. */
const latin = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f'’ʿʾ`-]/g, "").replace(/3/g, "a").replace(/7/g, "h").replace(/2/g, "").replace(/(.)\1+/g, "$1$1");
const tokens = (text: string) => plain(text.toLowerCase().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660))).split(/[^\u0621-\u064a\p{Script=Latin}\p{M}\d'’ʿʾ`-]+/u).filter(Boolean).map(t => (/^\d+$/.test(t) ? t : /[a-z]/i.test(t) ? latin(t) : t));
/** The article and "for" in front of a word: "for five", "the price". */
const bare = (t: string) => [t, ...(t.length > 3 ? [t.replace(/^(بال|ال|ب|و)/, "")] : [])];
const numberIn = (t: string) => { if (/^\d+$/.test(t)) return Number(t) >= 1 && Number(t) <= 10 ? Number(t) : 0; for (const b of bare(t)) { const n = NUMBERS.findIndex(l => l.some(x => plain(x) === b)); if (n > 0) return n; } return 0; };
/** What one text means, or null. A number counts before everything else: "too expensive, five" is an offer. "No, thank you" is a goodbye, "no, expensive" is not. */
export function meaning(text: string): Say | null {
  const list = tokens(text); let offer = 0; for (const t of list) offer = numberIn(t) || offer; if (offer) return { k: "offer", n: offer };
  const has = (k: SayKind) => { const words = WORDS.find(w => w[0] === k)![1]; return list.some(t => bare(t).some(b => words.includes(b) || (b.length >= 5 && words.some(w => w.length >= 5 && apart(w, b) <= 1)))); };
  if (has("thanks") && has("no")) return { k: "bye" }; for (const [k] of WORDS) if (has(k)) return { k }; return null;
}
/** The same for all that the browser thinks it heard: the first that means something. */
export const understood = (texts: readonly string[]): Say | null => { for (const t of texts) { const m = meaning(t); if (m) return m; } return null; };
const ENGLISH: [RegExp, SayKind | number][] = [[/expensive|too much/, "dear"], [/please/, "please"], [/how much|price/, "price"], [/bye|no thank/, "bye"], [/yes|ok|deal|agree/, "yes"], ...["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"].map((w, i): [RegExp, number] => [new RegExp(`\\b${w}\\b`), i + 1])];
/** Someone wrote English: which Arabic they were looking for. */
export const inEnglish = (text: string): SayKind | number | null => ENGLISH.find(([r]) => r.test(text.toLowerCase()))?.[1] ?? null;
