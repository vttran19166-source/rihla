import { STAGES } from "../content/acts";
import { ARROWS, ARROWS_MAX } from "../content/arrows";
import { BALANCE } from "../content/balance";
import { GADGET_STEPS, GADGETS } from "../content/gadgets";
import { heroById, HEROES, TALENTS, type HeroId } from "../content/heroes";
import { BASES, POWERS, SLOTS, uniquesFor, type PowerId, type Rarity } from "../content/items";
import { SCENES } from "../content/story";
import { BUILD_LEVELS, BUILDINGS, GOODS, GOODS_MAX } from "../content/oasis";
import { STYLES } from "../content/styles";
import { STOCK_MAX, SUPPLIES } from "../content/supplies";
import { STARS, UNITS } from "../content/units";
import { PLOT_LEVELS, PLOTS } from "../content/village";
import { pointsFree, raiseSkill, raiseTalent, type HeroSave } from "./hero";
import { baseFor, makeItem, slotOf, styleOf, type Item } from "./items";
import { BAG_MAX, collect, heroOf, newProfile, type Profile } from "./profile";
import { PHRASES, WORDS } from "./words";

/* The private test version: a save with everything in it, and equipment made to order. The live game never uses this file. */

export interface Order { base: number; rarity: Rarity; level: number; style?: number; power?: PowerId; power2?: PowerId }
/** Makes exactly this item. A named one brings its own style. */
export function forge(o: Order): Item {
  const item = makeItem(o.level, BASES[o.base]!.hero ?? "wanderer", Math.random, { base: o.base, exact: o.rarity, style: o.style ?? 0, map: STAGES.length });
  delete item.power; item.style = o.style ?? 0;
  if (o.power) { item.power = o.power; item.style = POWERS[o.power].unique?.style ?? item.style; }
  if (o.power2 && o.power2 !== o.power) item.power2 = o.power2;
  return item;
}
/** Puts it on the hero who can use it. What was worn there is gone: it can be made again. Gives whether another hero is playing now. */
export function putOn(p: Profile, item: Item): boolean {
  const was = p.hero; p.hero = BASES[item.base]!.hero ?? was; const h = heroOf(p), slot = slotOf(item); delete h.look[slot]; h.worn[slot] = item; collect(p, item); return p.hero !== was;
}
/** Skills first, then talents, one step after the other, until no point is left. */
function spend(h: HeroSave) {
  for (let more = true; more && pointsFree(h); ) { more = false; for (const s of heroById(h.id).skills) more = raiseSkill(h, s.id) || more; }
  for (let more = true; more && pointsFree(h); ) { more = false; for (const t of TALENTS) more = raiseTalent(h, t.id) || more; }
}
/** Another level, with all points spent and the same equipment made for that level. */
export function setLevel(h: HeroSave, level: number) {
  h.level = Math.max(1, Math.min(BALANCE.levelMax, Math.round(level))); h.xp = 0; h.ranks = {}; h.talents = {}; spend(h);
  for (const s of SLOTS) { const i = h.worn[s]; if (i) h.worn[s] = { ...forge({ base: i.base, rarity: i.rarity, level: h.level, style: styleOf(i), power: i.power, power2: i.power2 }), up: i.up }; }
}
/** Everything that is used up is there again. */
export function refill(p: Profile) {
  p.gold = p.scrap = 999_999; p.herbs = 9999; for (const { id } of GOODS) p.goods[id] = GOODS_MAX; p.plays = { day: 0, n: {} }; for (const { id } of SUPPLIES) p.stock[id] = STOCK_MAX; for (const { id } of ARROWS) p.arrows[id] = ARROWS_MAX;
  for (const h of HEROES) for (const i of Object.values(p.heroes[h.id].worn)) delete i.wear;
}
/** Every map is open on every difficulty: this is the test save, not a journey that was started over. */
export const isFull = (p: Profile) => STAGES.every(s => p.cleared[s.id] === 3);
/** A save in which everything is found, built and open. */
export function everything(hero: HeroId = "wanderer"): Profile {
  const p = newProfile(); p.hero = hero; p.bagSize = BAG_MAX; p.asked = true;
  p.cleared = Object.fromEntries(STAGES.map(s => [s.id, 3])); p.story = SCENES.map(s => s.id); for (const w of [...WORDS, ...PHRASES]) p.words[w.ar] = 1;
  for (const g of GADGETS) p.gadgets[g.id] = GADGET_STEPS.at(-1)!;
  p.units = Object.fromEntries(UNITS.map(u => [u.id, Array.from({ length: STARS }, () => 2)])); p.team = UNITS.slice(0, 3).map(u => u.id);
  for (const { id } of BUILDINGS) p.oasis.built[id] = BUILD_LEVELS; p.village.met = PLOTS.length; for (const x of PLOTS) p.village.levels[x.id] = PLOT_LEVELS;
  p.looks = BASES.flatMap((_, b) => STYLES.map((_, s) => `${b}.${s}`));
  for (const { id } of HEROES) {
    const h = p.heroes[id]; h.tools = [GADGETS[0]!.id];
    for (const s of SLOTS) { const base = baseFor(id, s); h.worn[s] = forge({ base, rarity: 4, level: BALANCE.levelMax, power: uniquesFor(s, BASES[base]!.type)[0] }); }
    setLevel(h, BALANCE.levelMax);
  }
  refill(p); return p;
}
