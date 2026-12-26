import { readFriends } from "./friends";
import { noBinds, readBinds, type Binds, type WalkMode } from "./keys";
import { needLevel, STAGES } from "../content/acts";
import { DEEP, DEEP_ID } from "../content/deep";
import { STOCK_MAX, SUPPLIES, SUPPLY, supplyGold, type SupplyId } from "../content/supplies";
import { BOUNTIES, BOUNTY_KINDS, type Bounty } from "./bounties";
import { BALANCE, DAILY } from "../content/balance";
import { HEROES, RANK_MAX, TALENTS, type HeroId } from "../content/heroes";
import WORDS from "../content/words.json";
import PHRASES from "../content/phrases.json";
import { UPPER_LINES, UPPER_LIST } from "../content/upper";
import { BASES, POWERS, SLOTS, type Rarity, type Slot } from "../content/items";
import { DYES, STYLES } from "../content/styles";
import { sceneById } from "../content/story";
import { ARABIC } from "../content/arabic";
import { STORY_LIST } from "../content/storywords";
import { OASIS_LIST, type Goods } from "../content/oasis";
import { STARS, UNITS } from "../content/units";
import { newHero, pointsSpent, type HeroSave } from "./hero";
import { GADGET, GADGET_STEPS, GADGETS, TOOL_PLACES, type GadgetId } from "../content/gadgets";
import { starsOf, TWISTS } from "../content/twists";
import { readCrafts } from "./crafts";
import { PLAYS } from "./plays";
import { ARROW, ARROWS, ARROWS_MAX, type ArrowId } from "../content/arrows";
import { readGrammar } from "./grammar";
import { noDaily, type DailySave } from "./daily";
import { readTalks } from "./talks";
import { newVillage, readVillage, type Village } from "./village";
import { newOasis, noGoods, readOasis, type Oasis } from "./oasis";
import { CLASS_ARMOR } from "../content/classarmor";
import { WEAPONS } from "../content/weapons";
import { baseFor, fits, keepUp, levelFor, repairCost, priceOf, scrapFor, slotOf, styleOf, upgradeCost, validItem, type Item } from "./items";

/** Everything that is remembered between visits. */
export interface Profile {
  version: 1; hero: HeroId | null; heroes: Record<HeroId, HeroSave>; gold: number; scrap: number; bag: Item[];
  /** Per map: the highest difficulty beaten, plus 1. */
  cleared: Record<string, number>; tier: number;
  /** Arabic words answered right, and how often. */
  words: Record<string, number>;
  /** When a word comes back: the number of the day, and its step in GAPS (core/words.ts). Words from before 0.17 have none until they are answered. */
  review: Record<string, [day: number, step: number]>;
  /** The number of the day where the player is. The page sets it; it is not a part of the save. */
  today: number;
  /** Looks that were ever found, as "base.style". They can be shown over any item. */
  looks: string[];
  /** Arabic words that have to be answered before a new map opens. */
  lesson: string[];
  /** The map where the hero fell last, and how often in a row: each loss gives one more potion for the next try. */
  fell?: { stage: string; n: number };
  /** Every epic and legendary item that was ever opened, for the treasure hall. */
  treasures: Treasure[];
  /** For potions and food: what was gathered, and what was made and not yet used. */
  herbs: number; stock: Record<SupplyId, number>;
  /** Special arrows that were made and not yet shot, and which kind is loaded (null: plain ones). */
  arrows: Record<ArrowId, number>; nock: ArrowId | null;
  /** Places in the bag, and the work on the notice board. */
  bagSize: number; bounties: Bounty[];
  /** Gadgets: how often each was found. Stars: the hardest challenge beaten on each map. Plays: tries on one day. */
  gadgets: Partial<Record<GadgetId, number>>; stars: Record<string, number>; plays: { day: number; n: Record<string, number> };
  /** Who lives in the camp, and what the store there keeps. */
  village: Village; store: Item[];
  /** Wood, seeds and water for the oasis next to the camp, and what was built there. */
  goods: Goods; oasis: Oasis;
  /** Items up to this rarity become scrap at once; -1 keeps everything. */
  autoScrap: number;
  /** Companions: for each kind how many there are with 1 to 5 stars, and who walks along. */
  units: Record<string, number[]>; team: string[];
  /** click: right mouse button walks and attacks, QWER are skills. keys: WASD walks. */
  controls: WalkMode; /** Keys that the player changed. */ binds: Binds; /** The player chose how to walk. */ asked: boolean; sound: boolean; shake: boolean; /** Others may see that this player is online. */ seen: boolean; /** Names of other players, see core/friends.ts. */ friends: string[];
  /** Scenes of the story that were seen, and whether they play by themselves. */
  story: string[]; scenes: boolean;
  /** How much Arabic the player knew at the start, as a place in ARABIC (content/arabic.ts); null: not asked yet. */
  arabic: number | null;
  /** Conversations in the camp: how often each was held. */
  talks: Record<string, number>;
  /** Grammar of the gatekeeper: right answers for each of his rules. */
  grammar: Record<string, number>;
  /** For each weapon that is hard to get: how often its maps were beaten without it. */ hunts: Record<string, number>;
  /** The dungeon of the day that was played last. */ daily: DailySave;
  /** The endless dungeon: the deepest floor that each class has beaten. */ deep: Partial<Record<HeroId, number>>;
}
export interface Treasure { base: number; style: number; rarity: Rarity; level: number; power?: string; /** When, in milliseconds. */ at: number }
export const TREASURES_MAX = 300;
/** Most places a bag can have. */
export const BAG_MAX = 120;
/** Items from this rarity on (Epic) are always kept, also when the bag is full. Only so many can be in a save that it stays small. */
export const KEPT = 3, BAG_HELD = 300;
const bagOf = (items: Item[]) => { let n = 0; return items.filter(i => i.rarity >= KEPT || ++n <= BAG_MAX).slice(0, BAG_HELD); };
export function newProfile(): Profile {
  const p: Profile = ({ version: 1, hero: null, heroes: Object.fromEntries(HEROES.map(h => [h.id, newHero(h.id)])) as Record<HeroId, HeroSave>, gold: 0, scrap: 0, bag: [], cleared: {}, tier: 0, words: {}, review: {}, today: 0, looks: [], lesson: [], treasures: [], herbs: 9, stock: { health: 0, stamina: 0, power: 0, guard: 0 }, arrows: { pepper: 0, lightning: 0 }, nock: null, bagSize: BALANCE.bagStart, bounties: [], gadgets: {}, stars: {}, plays: { day: 0, n: {} }, village: newVillage(), store: [], goods: noGoods(), oasis: newOasis(), autoScrap: -1, units: { slinger: [1, 0, 0, 0, 0] }, team: ["slinger"], controls: "click", binds: noBinds(), asked: false, sound: true, shake: true, seen: true, friends: [], story: [], scenes: true, arabic: null, talks: {}, grammar: {}, hunts: {}, daily: noDaily(), deep: {} });
  for (const h of HEROES) for (const i of Object.values(p.heroes[h.id].worn)) collect(p, i);
  return p;
}

const WORDS_OF: Record<string, true> = Object.fromEntries([...UPPER_LIST.map(w => w[0]), ...UPPER_LINES.map(w => w[0]), ...[...WORDS, ...PHRASES].map(w => w.ar), ...STORY_LIST.map(w => w[0]), ...OASIS_LIST.map(w => w[0])].map(ar => [ar, true]));
/** Words that were written in another way before 0.61, and how they are written now. */
const WRITTEN = new Map([...WORDS, ...PHRASES].flatMap(w => ("was" in w && typeof w.was === "string" ? [[w.was, w.ar] as const] : []))), nowWritten = (ar: string) => WRITTEN.get(ar) ?? ar;
/** What was learned under the old spelling goes on under the new one; the larger number wins. */
const respelled = (words: Record<string, number>) => { const out: Record<string, number> = {}; for (const [ar, n] of Object.entries(words)) out[nowWritten(ar)] = Math.max(n, out[nowWritten(ar)] ?? 0); return out; };
const ALL_LOOKS = new Set(BASES.flatMap((_, b) => STYLES.map((_, s) => `${b}.${s}`)));
const HIDE: Slot[] = ["helmet", "shoulders", "cloak"];
export const canHide = (s: Slot) => HIDE.includes(s);
/** Looks belong to a kind of item: a weapon can look like another one of the same type. */
export const lookBase = (p: Profile, hero: HeroId, slot: Slot) => p.heroes[hero].worn[slot]?.base ?? baseFor(hero, slot);
export const hasLook = (p: Profile, hero: HeroId, slot: Slot, style: number) => p.looks.includes(`${lookBase(p, hero, slot)}.${style}`);
/** Keeps the look of an item for the wardrobe. True when it is a new one. */
export function collect(p: Profile, i: Item): boolean { const k = `${i.base}.${styleOf(i)}`; if (p.looks.includes(k)) return false; p.looks.push(k); return true; }
/** Shows a collected style in a place (-1: nothing, null: what is really worn). */
export function setLook(p: Profile, slot: Slot, style: number | null): boolean {
  const h = heroOf(p);
  if (style === null) { delete h.look[slot]; return true; }
  if (style === -1 ? !canHide(slot) : !hasLook(p, h.id, slot, style)) return false;
  h.look[slot] = style; return true;
}
export function setDye(p: Profile, slot: Slot, dye: number): boolean { if (!DYES[dye]) return false; if (dye) heroOf(p).dye[slot] = dye; else delete heroOf(p).dye[slot]; return true; }

const MOST_STARS = starsOf(TWISTS.map(t => t.id));
type Loose = Record<string, unknown>;
const obj = (x: unknown): Loose => (typeof x === "object" && x !== null && !Array.isArray(x) ? (x as Loose) : {});
const num = (x: unknown, or: number, max = 1e9) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? Math.min(max, Math.floor(x)) : or);
const nums = (x: unknown, max: number) => Object.fromEntries(Object.entries(obj(x)).map(([k, v]) => [k, num(v, 0, max)]));

/** Turns anything found in storage into a valid profile. Players must never lose progress when the format grows. */
export function readProfile(raw: unknown): Profile {
  const base = newProfile(), r = obj(raw), heroes = obj(r.heroes);
  for (const { id, skills } of HEROES) {
    const h = obj(heroes[id]), worn = obj(h.worn), hero = base.heroes[id];
    hero.level = Math.max(1, num(h.level, 1, BALANCE.levelMax)); hero.xp = num(h.xp, 0);
    // plain gear for everyone who never set out
    if (heroes[id] && (hero.level > 1 || hero.xp || Object.keys(worn).length)) hero.worn = {};
    for (const s of SLOTS) if (validItem(worn[s]) && slotOf(worn[s] as Item) === s) hero.worn[s] = worn[s] as Item;
    const ranks = nums(h.ranks, RANK_MAX), talents = nums(h.talents, RANK_MAX);
    const practice = nums(h.practice, BALANCE.practice.at(-1)!); for (const s of skills) { if (ranks[s.id]) hero.ranks[s.id] = ranks[s.id]!; if (practice[s.id]) hero.practice[s.id] = practice[s.id]!; }
    for (const t of TALENTS) if (talents[t.id]) hero.talents[t.id] = talents[t.id]!;
    for (const s of SLOTS) { const l = obj(h.look)[s], d = obj(h.dye)[s]; if (typeof l === "number" && (STYLES[l] || (l === -1 && canHide(s)))) hero.look[s] = l; if (typeof d === "number" && d > 0 && DYES[d]) hero.dye[s] = d; }
    readCrafts(hero); hero.tools = [...new Set((Array.isArray(h.tools) ? h.tools : []).filter((x): x is GadgetId => typeof x === "string" && x in GADGET))].slice(0, TOOL_PLACES.length);
    if (pointsSpent(hero) > hero.level - 1) { hero.ranks = {}; hero.talents = {}; }
  }
  const p: Profile = {
    ...base, hero: HEROES.some(h => h.id === r.hero) ? (r.hero as HeroId) : null, gold: num(r.gold, 0), scrap: num(r.scrap, 0), bag: bagOf((Array.isArray(r.bag) ? r.bag : []).filter(validItem)),
    cleared: nums(r.cleared, 3), tier: num(r.tier, 0, 2), words: respelled(nums(r.words, 9999)), autoScrap: typeof r.autoScrap === "number" ? Math.max(-1, Math.min(2, Math.floor(r.autoScrap))) : -1, controls: r.controls === "keys" ? "keys" : "click", binds: readBinds(r.binds), asked: r.asked === true, sound: r.sound !== false, shake: r.shake !== false, seen: r.seen !== false, friends: readFriends(r.friends), scenes: r.scenes !== false, story: [...new Set((Array.isArray(r.story) ? r.story : []).filter((x): x is string => typeof x === "string" && !!sceneById(x)))],
    looks: [...new Set((Array.isArray(r.looks) ? r.looks : []).filter((x): x is string => typeof x === "string" && ALL_LOOKS.has(x)))],
  };
  p.arabic = typeof r.arabic === "number" ? num(r.arabic, 0, ARABIC.length - 1) : null; p.today = num(r.today, 0); for (const [was, x] of Object.entries(obj(r.review))) { const ar = nowWritten(was); if (WORDS_OF[ar] && Array.isArray(x)) p.review[ar] = [num(x[0], 0), num(x[1], 0, 6)]; }
  p.lesson = (Array.isArray(r.lesson) ? r.lesson : []).filter((x): x is string => typeof x === "string").map(nowWritten).filter(x => WORDS_OF[x]).slice(-14);
  // whoever played before the bag had a size keeps all its places
  p.bagSize = typeof r.bagSize === "number" ? Math.max(BALANCE.bagStart, num(r.bagSize, BALANCE.bagStart, BAG_MAX)) : r.hero ? BAG_MAX : BALANCE.bagStart; p.herbs = num(r.herbs, base.herbs, 99999); for (const { id } of SUPPLIES) p.stock[id] = num(obj(r.stock)[id], 0, STOCK_MAX);
  for (const { id } of ARROWS) p.arrows[id] = num(obj(r.arrows)[id], 0, ARROWS_MAX); p.nock = typeof r.nock === "string" && Object.hasOwn(ARROW, r.nock) ? (r.nock as ArrowId) : null;
  p.bounties = (Array.isArray(r.bounties) ? r.bounties : []).map(obj).filter(b => typeof b.kind === "string" && b.kind in BOUNTY_KINDS && num(b.need, 0) > 0 && (b.kind !== "again" || STAGES.some(s => s.id === b.stage))).slice(0, BOUNTIES).map(b => ({ kind: b.kind as Bounty["kind"], have: num(b.have, 0, num(b.need, 1, 999)), need: num(b.need, 1, 999), level: Math.max(1, num(b.level, 1, BALANCE.levelMax)), ...(b.kind === "again" ? { stage: b.stage as string } : {}) }));
  for (const g of GADGETS) { const n = num(obj(r.gadgets)[g.id], 0, GADGET_STEPS.at(-1)!); if (n) p.gadgets[g.id] = n; } for (const { id } of HEROES) p.heroes[id].tools = p.heroes[id].tools.filter(t => p.gadgets[t]).slice(0, TOOL_PLACES.filter(n => p.heroes[id].level >= n).length);
  const plays = obj(r.plays), known = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).filter(([k, v]) => v && (k === DEEP_ID || STAGES.some(s => s.id === k)))); p.stars = known(nums(r.stars, MOST_STARS)); p.plays = { day: num(plays.day, 0), n: known(nums(plays.n, PLAYS)) };
  for (const i of p.bag) delete i.craft;
  for (const i of [...p.bag, ...HEROES.flatMap(h => Object.values(p.heroes[h.id].worn))]) if (i.wear !== undefined) i.wear = num(i.wear, 0, 100);
  const f = r.fell as { stage?: unknown; n?: unknown } | undefined; if (f && STAGES.some(s => s.id === f.stage) && Number(f.n) > 0) p.fell = { stage: f.stage as string, n: Math.min(9, Math.floor(Number(f.n))) };
  p.treasures = (Array.isArray(r.treasures) ? r.treasures : []).map(obj).filter(t => BASES[t.base as number] && STYLES[t.style as number] && (t.rarity === 3 || t.rarity === 4) && typeof t.level === "number").slice(-TREASURES_MAX).map(t => ({ base: t.base as number, style: t.style as number, rarity: t.rarity as Rarity, level: num(t.level, 1), at: num(t.at, 0, 1e15), ...(typeof t.power === "string" && t.power in POWERS ? { power: t.power } : {}) }));
  if (r.units) p.units = Object.fromEntries(UNITS.flatMap(u => { const n = obj(r.units)[u.id]; return Array.isArray(n) ? [[u.id, Array.from({ length: STARS }, (_, s) => num(n[s], 0, 9999))]] : []; }));
  readVillage(p, r.village, r.store); readOasis(p, r.oasis, r.goods); p.talks = readTalks(r.talks); p.grammar = readGrammar(r.grammar); p.hunts = Object.fromEntries(Object.entries(nums(r.hunts, 99)).filter(([k, v]) => v && (WEAPONS.some(w => w.id === k && w.hard) || CLASS_ARMOR.some(g => g.id === k && g.hard))));
  const daily = obj(r.daily); p.daily = { day: num(daily.day, 0), best: num(daily.best, 0), n: num(daily.n, 0, DAILY.tries) };
  for (const { id } of HEROES) { const n = num(obj(r.deep)[id], 0, DEEP.most); if (n) p.deep[id] = n; }
  p.team = [...new Set((Array.isArray(r.team) ? r.team : base.team).filter((x): x is string => typeof x === "string" && !!p.units[x]?.some(n => n > 0)))].slice(0, 3);
  for (const i of [...p.bag, ...HEROES.flatMap(h => Object.values(p.heroes[h.id].worn))]) collect(p, i);
  for (const { id } of HEROES) for (const s of SLOTS) if ((p.heroes[id].look[s] ?? -1) >= 0 && !hasLook(p, id, s, p.heroes[id].look[s]!)) delete p.heroes[id].look[s];
  return p;
}
export const heroOf = (p: Profile): HeroSave => p.heroes[p.hero ?? "wanderer"];
/** Words wait to be answered before a map that was not beaten yet. */
export const mustLearn = (p: Profile, index: number) => p.lesson.length > 0 && !p.cleared[STAGES[index]?.id ?? ""];
/** The road leads there: the map before it was beaten on this difficulty. */
export const isReached = (p: Profile, index: number, tier = p.tier) => tierOpen(p, tier) && (index === 0 || (p.cleared[STAGES[index - 1]!.id] ?? 0) > tier);
/** The level this hero still needs for a map, or 0. Beaten maps are open for every hero. */
export const tooLow = (p: Profile, index: number, tier = p.tier) => { const s = STAGES[index]!, need = Math.min(BALANCE.levelMax, needLevel(s, tier)); return (p.cleared[s.id] ?? 0) > tier || heroOf(p).level >= need ? 0 : need; };
export const isOpen = (p: Profile, index: number, tier = p.tier) => isReached(p, index, tier) && !tooLow(p, index, tier);
export const tierOpen = (p: Profile, tier: number) => tier === 0 || (p.cleared[STAGES.at(-1)!.id] ?? 0) >= tier;
export const nextStage = (p: Profile) => STAGES.find(s => (p.cleared[s.id] ?? 0) <= p.tier) ?? STAGES.at(-1)!;

/** Puts a found item in the bag. "scrap": turned into scrap at once, because the bag is full or the player asked for it. Epic and Legendary items are never scrapped: they go into a full bag too. */
export function takeItem(p: Profile, item: Item): "bag" | "scrap" {
  collect(p, item);
  if (item.rarity < KEPT ? item.rarity <= p.autoScrap || p.bag.length >= p.bagSize : p.bag.length >= BAG_HELD) { p.scrap += scrapFor(item); return "scrap"; }
  p.bag.push(item); return "bag";
}
/** Opened, for this class, and not too far above the level of the hero. */
export const canWear = (p: Profile, i: Item) => !i.sealed && fits(i, heroOf(p).id) && heroOf(p).level >= levelFor(i);
export function wearItem(p: Profile, item: Item): boolean {
  const hero = heroOf(p), at = p.bag.indexOf(item), slot = slotOf(item);
  if (at < 0 || !canWear(p, item)) return false;
  const old = hero.worn[slot];
  if (old && old.base !== item.base) delete hero.look[slot];
  hero.worn[slot] = item; keepUp(item, hero.level);
  // points of craftwork come back when an item is taken off
  if (old) delete old.craft; if (old) p.bag[at] = old; else p.bag.splice(at, 1);
  return true;
}
/** The words were right: the item can be used, and goes into the treasure hall. */
export function unseal(p: Profile, item: Item, at: number): boolean {
  if (!item.sealed) return false;
  delete item.sealed; p.treasures.push({ base: item.base, style: styleOf(item), rarity: item.rarity, level: item.level, at, ...(item.power ? { power: item.power } : {}) }); if (p.treasures.length > TREASURES_MAX) p.treasures.shift(); return true;
}
export function scrapItem(p: Profile, item: Item): boolean {
  const at = p.bag.indexOf(item);
  if (at < 0) return false;
  p.bag.splice(at, 1); p.scrap += scrapFor(item); return true;
}
export const scrapAll = (p: Profile, upTo: Rarity) => p.bag.filter(i => i.rarity <= upTo).filter(i => scrapItem(p, i)).length;
export function upgradeItem(p: Profile, item: Item): boolean {
  const cost = upgradeCost(item);
  if (item.up >= BALANCE.upgradeMax || p.gold < cost.gold || p.scrap < cost.scrap) return false;
  p.gold -= cost.gold; p.scrap -= cost.scrap; item.up++; return true;
}
export function buyItem(p: Profile, item: Item, cost = priceOf(item)): boolean {
  if (p.gold < cost || p.bag.length >= p.bagSize) return false;
  p.gold -= cost; collect(p, item); p.bag.push(item); return true;
}

/** Back into the bag, without its craftwork. */
export function takeOff(p: Profile, slot: Slot): boolean { const w = heroOf(p).worn, i = w[slot]; if (!i || p.bag.length >= p.bagSize) return false; delete w[slot]; delete i.craft; p.bag.push(i); return true; }
/** Challenges are for maps that were beaten before, on this difficulty. */
export const canTwist = (p: Profile, index: number, tier = p.tier) => (p.cleared[STAGES[index]!.id] ?? 0) > tier;
export const bagPrice = (p: Profile) => Math.round(BALANCE.bagGold * 1.35 ** ((p.bagSize - BALANCE.bagStart) / BALANCE.bagStep));
export function biggerBag(p: Profile): boolean { const cost = bagPrice(p); if (p.bagSize >= BAG_MAX || p.gold < cost) return false; p.gold -= cost; p.bagSize = Math.min(BAG_MAX, p.bagSize + BALANCE.bagStep); return true; }
/** After a map the equipment that was worn is a bit older, after a lost one a lot. */
export function tire(p: Profile, won: boolean, part = 1) { for (const i of Object.values(heroOf(p).worn)) i.wear = Math.min(100, (i.wear ?? 0) + ((won ? BALANCE.wearWon : BALANCE.wearLost) * part)); }
const wornOf = (p: Profile) => Object.values(heroOf(p).worn);
export const repairAllCost = (p: Profile) => wornOf(p).reduce((n, i) => n + repairCost(i), 0);
/** Repairs what can be paid, the most worn first. Gives how many pieces. */
export function repairAll(p: Profile): number { let n = 0; for (const i of wornOf(p).filter(i => i.wear).sort((a, b) => b.wear! - a.wear!)) { const c = repairCost(i); if (p.gold < c) continue; p.gold -= c; delete i.wear; n++; } return n; }
/** The cook makes one potion or meal. */
export function cookOne(p: Profile, id: SupplyId): boolean { const s = SUPPLY[id], gold = supplyGold(s, heroOf(p).level); if (p.stock[id] >= STOCK_MAX || p.herbs < s.herbs || p.gold < gold) return false; p.herbs -= s.herbs; p.gold -= gold; p.stock[id]++; return true; }
/** What a map starts with: the free ones, and more from the store as far as they can be carried. */
export const packed = (p: Profile, id: SupplyId, more = 0) => Math.min(SUPPLY[id].carry + more, SUPPLY[id].free + p.stock[id]);
