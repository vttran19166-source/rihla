import { STAGES } from "../content/acts";
import { BALANCE } from "../content/balance";
import { STOCK_MAX } from "../content/supplies";
import { STARS, unitById } from "../content/units";
import { PLOT_LEVELS, plotById, PLOTS, STORE_MAX, TRIPS, VILLAGE, type PlotId, type TripKind } from "../content/village";
import { gainXp, xpNeeded } from "./hero";
import { makeItem, validItem, type Item } from "./items";
import type { Prop } from "./map";
import type { PersonId } from "../content/talks";
import { readSpoke } from "./talks";
import { countOf, starOf } from "./merge";
import { BAG_MAX, collect, heroOf, type Profile } from "./profile";
import type { Rng } from "./rng";
import { knows, lessonOf, metWords } from "./words";
import type { Word } from "./game";

/** A companion on its way. left: maps until it is back; 0 waits to be welcomed. */
export interface Trip { unit: string; star: number; kind: TripKind; left: number }
/** spoke: who already had a conversation since the last beaten map. field and food: what waits to be harvested. lessons: how many wait. met: how many of PLOTS were already welcomed. */
export interface Village { levels: Partial<Record<PlotId, number>>; field: number; food: number; lessons: number; trips: Trip[]; met: number; spoke: PersonId[] }
export const newVillage = (): Village => ({ levels: {}, field: 0, food: 0, lessons: 1, trips: [], met: 0, spoke: [] });

/** Different maps with captured travelers that were beaten. */
export const rescues = (p: Profile) => STAGES.filter(s => s.goal === "rescue" && p.cleared[s.id]).length;
export const lives = (p: Profile, id: PlotId) => rescues(p) >= plotById(id).from;
export const plotLevel = (p: Profile, id: PlotId) => (lives(p, id) ? p.village.levels[id] ?? 0 : 0);
/** Every rescue map lets all places grow one step further. */
export const plotMost = (p: Profile) => Math.min(PLOT_LEVELS, rescues(p));
export const plotCost = (p: Profile, id: PlotId) => { const n = p.village.levels[id] ?? 0; return n < PLOT_LEVELS ? { gold: VILLAGE.gold[n]!, scrap: VILLAGE.scrap[n]! } : null; };
export const canBuild = (p: Profile, id: PlotId) => { const c = plotCost(p, id); return !!c && lives(p, id) && plotLevel(p, id) < plotMost(p) && p.gold >= c.gold && p.scrap >= c.scrap; };
export function build(p: Profile, id: PlotId): boolean { if (!canBuild(p, id)) return false; const c = plotCost(p, id)!; p.gold -= c.gold; p.scrap -= c.scrap; p.village.levels[id] = plotLevel(p, id) + 1; return true; }
/** Who came to live in the camp since the last time. */
export function welcome(p: Profile): PlotId[] { const now = PLOTS.filter(x => lives(p, x.id)), fresh = now.slice(p.village.met).map(x => x.id); p.village.met = Math.max(p.village.met, now.length); return fresh; }

/** After every beaten map: the field grows, a lesson is ready, companions come closer. Gives how many came back. */
export function passMap(p: Profile): number {
  const v = p.village, farm = plotLevel(p, "farm"), herbs = farm ? VILLAGE.herbs[farm - 1]! : 0; let back = 0;
  v.field = Math.max(v.field, Math.min(herbs * VILLAGE.fieldWaits, v.field + herbs)); if (farm >= VILLAGE.foodFrom) v.food = Math.min(VILLAGE.fieldWaits, v.food + 1);
  if (plotLevel(p, "school")) v.lessons = Math.min(VILLAGE.lessonsWait, v.lessons + 1);
  v.spoke = [];
  for (const t of v.trips) if (t.left > 0 && --t.left === 0) back++;
  return back;
}
export function harvest(p: Profile): boolean {
  const v = p.village; if (!v.field && !v.food) return false; p.herbs += v.field; v.field = 0;
  for (; v.food > 0; v.food--) { const id = p.stock.power <= p.stock.guard ? "power" : "guard"; p.stock[id] = Math.min(STOCK_MAX, p.stock[id] + 1); }
  return true;
}

/* ---------- the teacher ---------- */
export const lessonReady = (p: Profile) => plotLevel(p, "school") > 0 && p.village.lessons > 0;
/** Two new words, and the ones that are known least. */
export function schoolWords(p: Profile, rng: Rng): Word[] { const fresh = lessonOf(p, 2), old = metWords(p).filter(w => !fresh.includes(w)).map(w => ({ w, k: Math.min(4, knows(p, w)) + rng() * 0.9 })).sort((a, b) => a.k - b.k).map(x => x.w); return [...fresh, ...old].slice(0, VILLAGE.words); }
export const lessonPay = (p: Profile) => Math.round(xpNeeded(heroOf(p).level) * VILLAGE.xp[Math.max(1, plotLevel(p, "school")) - 1]!);
/** All words were right. Gives how many levels were gained, or -1. */
export function endLesson(p: Profile): number { if (!lessonReady(p)) return -1; p.village.lessons--; return heroOf(p).level >= BALANCE.levelMax ? 0 : gainXp(heroOf(p), lessonPay(p)); }

/* ---------- the store ---------- */
export const storeSize = (p: Profile) => { const n = plotLevel(p, "wood"); return n ? VILLAGE.store[n - 1]! : 0; };
export function putAway(p: Profile, i: Item): boolean { const at = p.bag.indexOf(i); if (at < 0 || p.store.length >= storeSize(p)) return false; p.bag.splice(at, 1); p.store.push(i); return true; }
export function takeOut(p: Profile, i: Item): boolean { const at = p.store.indexOf(i); if (at < 0 || p.bag.length >= p.bagSize) return false; p.store.splice(at, 1); p.bag.push(i); return true; }

/* ---------- missions ---------- */
export const tripSlots = (p: Profile) => { const n = plotLevel(p, "stable"); return n ? VILLAGE.trips[n - 1]! : 0; };
/** One of this kind can go: the best one of a kind that walks along stays. */
export const canSend = (p: Profile, unit: string, star: number) => p.village.trips.length < tripSlots(p) && countOf(p, unit, star) > (p.team.includes(unit) && star === starOf(p, unit) ? 1 : 0);
export function send(p: Profile, unit: string, star: number, kind: TripKind): boolean { if (!TRIPS[kind] || !canSend(p, unit, star)) return false; p.units[unit]![star - 1]!--; p.village.trips.push({ unit, star, kind, left: TRIPS[kind].maps }); return true; }
export const tripBrings = (p: Profile, star: number, kind: TripKind) => kind === "find" ? 1 : Math.round((TRIPS[kind].amount + heroOf(p).level * 0.4) * (1 + 0.5 * (star - 1)) * VILLAGE.carry[Math.max(1, plotLevel(p, "stable")) - 1]!);
/** A companion is back with what it found; null while it is on its way, or when the bag has no room. */
export function greet(p: Profile, at: number, rng: Rng): { kind: TripKind; n: number; item?: Item } | null {
  const t = p.village.trips[at]; if (!t || t.left > 0 || (t.kind === "find" && p.bag.length >= p.bagSize)) return null;
  const n = tripBrings(p, t.star, t.kind); p.village.trips.splice(at, 1); (p.units[t.unit] ??= [0, 0, 0, 0, 0])[t.star - 1]!++;
  if (t.kind === "herbs") p.herbs += n; else if (t.kind === "scrap") p.scrap += n;
  else { const h = heroOf(p), item = makeItem(h.level, h.id, rng, { bare: true, least: t.star >= 3 ? 2 : 1, fortune: 20 * t.star }); if (item.rarity >= 3) item.sealed = true; collect(p, item); p.bag.push(item); return { kind: t.kind, n, item }; }
  return { kind: t.kind, n };
}
/** Something waits in the camp. */
export const waits = (p: Profile, id: PlotId) => plotLevel(p, id) > 0 && (id === "farm" ? p.village.field > 0 || p.village.food > 0 : id === "school" ? p.village.lessons > 0 : id === "stable" ? p.village.trips.some(t => !t.left) : false) || canBuild(p, id);

/* ---------- saves ---------- */
const obj = (x: unknown) => (typeof x === "object" && x !== null && !Array.isArray(x) ? (x as Record<string, unknown>) : {}), num = (x: unknown, most: number) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? Math.min(most, Math.floor(x)) : 0);
/** Reads the camp from a save. Companions of a mission that is not known go home. Needs p.units and p.cleared. */
export function readVillage(p: Profile, raw: unknown, store: unknown) {
  const r = obj(raw), v = (p.village = newVillage()), top = VILLAGE.herbs[PLOT_LEVELS - 1]! * VILLAGE.fieldWaits;
  for (const { id } of PLOTS) { const n = num(obj(r.levels)[id], PLOT_LEVELS); if (n) v.levels[id] = n; }
  v.field = num(r.field, top); v.food = num(r.food, VILLAGE.fieldWaits); if (r.lessons !== undefined) v.lessons = num(r.lessons, VILLAGE.lessonsWait); v.met = num(r.met, PLOTS.length); v.spoke = readSpoke(r.spoke);
  for (const t of (Array.isArray(r.trips) ? r.trips : []).map(obj)) {
    const star = num(t.star, STARS), unit = String(t.unit); if (!unitById(unit) || !star) continue;
    if (typeof t.kind === "string" && t.kind in TRIPS && v.trips.length < tripSlots(p)) v.trips.push({ unit, star, kind: t.kind as TripKind, left: num(t.left, TRIPS[t.kind as TripKind].maps) }); else (p.units[unit] ??= [0, 0, 0, 0, 0])[star - 1]!++;
  }
  p.store = (Array.isArray(store) ? store : []).filter(validItem).slice(0, STORE_MAX); for (const i of p.store) { delete i.craft; if (i.wear !== undefined) i.wear = num(i.wear, 100); collect(p, i); }
}

/** Something from a friend, or something of the own that comes back from the ground. It never becomes scrap while the bag has any room at all. */
export function receive(p: Profile, item: Item, uid = Math.floor(Math.random() * 2 ** 48)): "bag" | "scrap" { const i = { ...item, stats: { ...item.stats }, uid }; delete i.craft; collect(p, i); if (p.bag.length < BAG_MAX) { p.bag.push(i); return "bag"; } if (p.store.length < storeSize(p)) { p.store.push(i); return "bag"; } p.scrap += 1; return "scrap"; }

/* ---------- how it looks ---------- */
/** Where each place is in the camp: the middle of the building. Always solid, so the camp is the same for everyone in a party. */
export const PLOT_AT: Record<PlotId, { x: number; y: number; /** Where the person stands. */ who: { x: number; y: number } }> = {
  farm: { x: 27.6, y: 21.4, who: { x: 24.6, y: 21.2 } }, wood: { x: 26.6, y: 13.2, who: { x: 24.3, y: 14.6 } }, school: { x: 21.4, y: 27.6, who: { x: 21.2, y: 24.6 } }, stable: { x: 13.2, y: 26.6, who: { x: 14.6, y: 24.3 } },
};
/** What stands on the places now: more with every level. */
export function villageProps(p: Profile): Prop[] {
  const out: Prop[] = [];
  for (const { id } of PLOTS) {
    const n = plotLevel(p, id), { x, y } = PLOT_AT[id], put = (from: number, type: Prop["type"], dx: number, dy: number, look = 0, size = 1) => { if (n >= from) out.push({ x: x + dx, y: y + dy, type, look, size, solid: false }); };
    if (!n) { out.push({ x, y, type: "log", look: 0, size: 1, solid: false }, { x: x + 0.9, y: y - 0.8, type: "stump", look: 0, size: 1, solid: false }); continue; }
    if (id === "farm") { if (n < 3) put(1, "hay", 0, 0, 0, 1.2); put(3, "hut", 0, 0, 0, 0.9); for (let r = 0; r < Math.min(4, n + 1); r++) for (let c = 0; c < 4; c++) put(1, "crop", -2.6 + c * 0.75, 1.7 + r * 0.8, r % 2); put(2, "fence", 0.8, 2, 0); put(4, "cart", 1.6, 1.2); put(5, "hay", -1.7, -1.2); }
    else if (id === "wood") { if (n < 3) put(1, "crate", 0, 0, 1, 1.25); put(3, "hut", 0, 0, 0, 0.9); put(1, "log", -1.7, -0.6); put(2, "barrel", 1.4, 0.9); put(3, "crate", 0.6, 1.8, 0, 0.9); put(4, "cart", -0.6, -2); put(5, "crate", 1.7, -0.5, 1); }
    else if (id === "school") { if (n < 3) put(1, "stall", 0, 0, 1, 0.9); put(3, "hut", 0, 0, 1, 0.95); put(1, "log", 1.7, -1.4); put(2, "banner", -1.6, 0.6, 1); put(3, "flowers", 1.6, 1.3, 2); put(4, "hedge", 0.2, 1.9, 1); put(5, "lamp", 1.8, 0); put(5, "banner", 1.4, 2, 2); }
    else { if (n < 3) put(1, "hay", 0, 0, 0, 1.2); put(3, "hut", 0, 0, 0, 0.9); put(1, "fence", -1.6, -0.8, 0); put(1, "fence", -1.6, 0.4, 1); put(2, "barrel", 0.8, 1.6); put(3, "hay", 1.7, 0.2); put(4, "crate", -0.8, 1.9, 1); put(5, "cart", 1.9, 1.7); }
  }
  return out;
}
