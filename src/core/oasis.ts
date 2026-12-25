import { BALANCE } from "../content/balance";
import { BUILD_LEVELS, buildingById, BUILDINGS, GOODS, GOODS_MAX, OASIS, OASIS_FULL, type BuildId, type GoodId, type Goods } from "../content/oasis";
import { STOCK_MAX } from "../content/supplies";
import type { Word } from "./game";
import { gainXp, xpNeeded } from "./hero";
import type { GameMap, Prop, Spot } from "./map";
import { heroOf, type Profile } from "./profile";
import { flood, tileAt } from "./map";
import { seeded } from "./rng";
import { wordOf } from "./words";

/** dates: maps since the palms last gave some. bread: the day of the last bread. */
export interface Oasis { built: Partial<Record<BuildId, number>>; dates: number; bread: number }
export const newOasis = (): Oasis => ({ built: {}, dates: 0, bread: 0 });
export const noGoods = (): Goods => ({ wood: 0, seeds: 0, water: 0 });
export const addGood = (p: Profile, id: GoodId, n: number) => { p.goods[id] = Math.min(GOODS_MAX, p.goods[id] + n); };

export const builtLevel = (p: Profile, id: BuildId) => p.oasis.built[id] ?? 0;
/** All levels together. */
export const oasisSize = (p: Profile) => BUILDINGS.reduce((n, b) => n + builtLevel(p, b.id), 0);
export const oasisDone = (p: Profile) => oasisSize(p) >= OASIS_FULL;
/** Different maps that were beaten. */
export const mapsBeaten = (p: Profile) => Object.keys(p.cleared).filter(k => p.cleared[k]).length;
/** Different maps that have to be beaten for this level. */
export const mapsFor = (id: BuildId, level: number) => buildingById(id).from + (level - 1) * OASIS.step;
/** The price of the next level; null when it is finished. */
export const raiseCost = (p: Profile, id: BuildId): Goods | null => buildingById(id).cost[builtLevel(p, id)] ?? null;
/** The maps allow it: only wood, seeds or water can still be missing. */
export const mayRaise = (p: Profile, id: BuildId) => builtLevel(p, id) < BUILD_LEVELS && mapsBeaten(p) >= mapsFor(id, builtLevel(p, id) + 1);
export const canRaise = (p: Profile, id: BuildId) => { const cost = raiseCost(p, id); return !!cost && mayRaise(p, id) && GOODS.every(g => p.goods[g.id] >= cost[g.id]); };
export const anyToRaise = (p: Profile) => BUILDINGS.some(b => canRaise(p, b.id));
/** The words that are learned while a level is built. */
export const wordsFor = (id: BuildId, level: number): Word[] => (buildingById(id).words[level - 1] ?? []).map(ar => wordOf(ar)!);
/** Builds one level. The words come before this, so giving up on them costs nothing. */
export function raise(p: Profile, id: BuildId): boolean {
  if (!canRaise(p, id)) return false; const cost = raiseCost(p, id)!;
  for (const g of GOODS) p.goods[g.id] -= cost[g.id]; p.oasis.built[id] = builtLevel(p, id) + 1; return true;
}

/** What the oasis gave after a map. */
export interface Gifts { water: number; dates: number; gold: number; xp: number }
/** Once after every beaten map. */
export function oasisGives(p: Profile): Gifts {
  const at = (id: BuildId, list: readonly number[]) => { const n = builtLevel(p, id); return n ? list[n - 1]! : 0; }, h = heroOf(p), got: Gifts = { water: at("spring", OASIS.water), dates: 0, gold: at("guests", OASIS.gold) * h.level, xp: 0 };
  addGood(p, "water", got.water); p.gold += got.gold;
  const every = at("orchard", OASIS.dates); if (every && ++p.oasis.dates >= every) { p.oasis.dates = 0; if (p.stock.power < STOCK_MAX) { p.stock.power++; got.dates = 1; } }
  const bread = at("bakery", OASIS.bread); if (bread && p.oasis.bread !== p.today) { p.oasis.bread = p.today; if (h.level < BALANCE.levelMax) { got.xp = Math.round(xpNeeded(h.level) * bread); gainXp(h, got.xp); } }
  return got;
}
/** Scrap for a right word at the cook. */
export const wordPay = (p: Profile) => 3 + (OASIS.scrap[builtLevel(p, "library") - 1] ?? 0);
/** How much of one kind the shop takes for one of another; 0 while there is no shop. */
export const swapRate = (p: Profile) => OASIS.swap[builtLevel(p, "shop") - 1] ?? 0;
export const canSwap = (p: Profile, from: GoodId, to: GoodId) => { const n = swapRate(p); return n > 0 && from !== to && p.goods[from] >= n && p.goods[to] < GOODS_MAX; };
export function swap(p: Profile, from: GoodId, to: GoodId): boolean { if (!canSwap(p, from, to)) return false; p.goods[from] -= swapRate(p); addGood(p, to, 1); return true; }

/* ---------- saves ---------- */
const obj = (x: unknown) => (typeof x === "object" && x !== null && !Array.isArray(x) ? (x as Record<string, unknown>) : {}), num = (x: unknown, most: number) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? Math.min(most, Math.floor(x)) : 0);
export function readOasis(p: Profile, raw: unknown, goods: unknown) {
  const r = obj(raw), g = obj(goods); p.oasis = newOasis(); p.goods = noGoods();
  for (const { id } of BUILDINGS) { const n = num(obj(r.built)[id], BUILD_LEVELS); if (n) p.oasis.built[id] = n; }
  p.oasis.dates = num(r.dates, OASIS.dates[0]); p.oasis.bread = num(r.bread, 1e6); for (const { id } of GOODS) p.goods[id] = num(g[id], GOODS_MAX);
}

/* ---------- wood on the maps ---------- */
/** Piles of wood at the edges of rooms, most of them off the main way. Chance of its own: the rest of a map stays as it is. */
export function placeWood(map: GameMap, seed: number) {
  const rng = seeded(seed * 97 + 41), rooms = map.rooms.filter(q => !["start", "goal", "riddle"].includes(q.role)), side = rooms.filter(q => q.root !== map.rooms.indexOf(q)), n = Math.max(OASIS.pilesLeast, Math.round(map.rooms.length / OASIS.pileRooms)), doors = new Set(map.things.flatMap(t => t.shuts ?? []));
  const seen = flood({ ...map, tiles: map.tiles.map((t, i) => (doors.has(i) ? 2 : t)) }, map.start), at = (s: Spot) => Math.floor(s.y) * map.width + Math.floor(s.x);
  for (let k = 0, tries = 0; k < n && tries < 400; tries++) {
    const from = side.length && rng() < 0.65 ? side : rooms.length ? rooms : map.rooms, q = from[Math.floor(rng() * from.length)]!, a = rng() * Math.PI * 2, d = q.r * (0.55 + rng() * 0.35), s = { x: q.x + Math.cos(a) * d, y: q.y + Math.sin(a) * d }, t = tileAt(map, s.x, s.y);
    if ((t !== 1 && t !== 6 && t !== 7) || doors.has(at(s)) || seen[at(s)]! < 0 || map.things.some(o => Math.hypot(o.x - s.x, o.y - s.y) < 1.5) || map.props.some(o => Math.hypot(o.x - s.x, o.y - s.y) < 1)) continue;
    map.things.push({ ...s, type: "pile", used: false }); k++;
  }
}

/* ---------- how it looks ---------- */
/** The middle of the pool. The oasis lies south of the camp and is the same ground for everyone in a party. */
export const POOL = { x: 34, y: 34, r: 2.9, wide: 10.8 } as const;
const around = (deg: number, r: number): Spot => { const a = ((225 + deg) * Math.PI) / 180; return { x: POOL.x + Math.cos(a) * r, y: POOL.y + Math.sin(a) * r }; };
/** Degrees from the way in: high buildings stand at the back, low ones in front. */
const TURN: Record<BuildId, number> = { library: -42, guests: 42, bakery: -84, spring: 84, shop: -127, orchard: 127 };
export const BUILD_AT = Object.fromEntries(BUILDINGS.map(b => [b.id, { ...around(TURN[b.id], 7.5), front: around(TURN[b.id], 5.1) }])) as Record<BuildId, Spot & { /** Where one stands to use it. */ front: Spot }>;
/** Palms at the rim. Until they grow again a stump stands there. */
export const PALMS: Spot[] = [-20, 20, -63, 63, -105, 105, -153, 153, -170, 170].map(d => around(d, 10));
/** Small green things, in the order in which they come back. */
const GREEN: (Spot & { type: Prop["type"]; look: number })[] = (() => {
  const rng = seeded(11), out: (Spot & { type: Prop["type"]; look: number })[] = [], far = (s: Spot, d: number) => out.every(o => Math.hypot(o.x - s.x, o.y - s.y) > d);
  for (const deg of [150, -150, 100, -100, 180, 60, -60, 125, -125]) out.push({ ...around(deg + rng() * 8, POOL.r + 0.25), type: "reeds", look: out.length % 3 });
  for (let i = 0; i < 900 && out.length < 48; i++) { const deg = rng() * 360 - 180, r = 5.6 + rng() * 4.4, s = around(deg, r); if (Math.abs(deg) < 14 || !far(s, 1.25) || PALMS.some(o => Math.hypot(o.x - s.x, o.y - s.y) < 1) || Object.values(BUILD_AT).some(b => Math.hypot(b.x - s.x, b.y - s.y) < 2.7 || Math.hypot(b.front.x - s.x, b.front.y - s.y) < 1.5)) continue; out.push({ ...s, type: i % 3 ? "flowers" : "bush", look: i % 3 }); }
  return out;
})();
/** What stands in the oasis now: more, and greener, with every level. */
export function oasisProps(p: Profile): Prop[] {
  const n = oasisSize(p), part = n / OASIS_FULL, put = (s: Spot, type: Prop["type"], look = 0, size = 1): Prop => ({ x: s.x, y: s.y, type, look, size, solid: false });
  return [
    ...(n < OASIS_FULL ? [put(POOL, "dry", n)] : []), put(POOL, "pool", poolStage(n)),
    ...BUILDINGS.map(b => put(BUILD_AT[b.id], b.id, builtLevel(p, b.id))),
    ...PALMS.map((s, i) => (i < Math.round(PALMS.length * part) ? put(s, "tree", i % 3) : put(s, "stump", 0, 0.8))),
    ...GREEN.slice(0, Math.round(GREEN.length * part)).map(s => put(s, s.type, s.look, 0.9)),
    ...(part >= 0.5 ? [-14, 14].map(d => put(around(d, 6.6), "lamp")) : []),
  ];
}
/** 0: dry. 5: full to the edge. */
export const poolStage = (size: number) => (!size ? 0 : size < 4 ? 1 : size < 8 ? 2 : size < 13 ? 3 : size < OASIS_FULL ? 4 : 5);
