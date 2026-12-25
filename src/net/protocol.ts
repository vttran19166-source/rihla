import { BALANCE, growth } from "../content/balance";
import { ARROWS } from "../content/arrows";
import { FOES, BOSSES } from "../content/foes";
import type { BoonId } from "../content/deep";
import { readTwists, type TwistId } from "../content/twists";
import type { WareId } from "../content/wayfarers";
import type { Skill } from "../content/heroes";
import { stepCode, type Area, type GameEvent, type Shot } from "../core/game";
import { newHero } from "../core/hero";
import { styleOf, validItem, type Item } from "../core/items";
import { AFFIXES } from "../content/items";
import { dressed, type Look } from "../core/look";
import type { Lure } from "../core/lure";
import type { GameMap } from "../core/map";
import type { Player } from "../core/player";
import { heroOf, readProfile, type Profile } from "../core/profile";

/** Raise this when the messages change: an old page is then asked to load again. */
export const PROTOCOL = 30;
/** Letters and digits that cannot be mistaken for each other, without vowels, so no words come out. */
const LETTERS = "BCDFGHJKLMNPQRSTVWXZ2345679";
export const CODE_LENGTH = 5;
export const newCode = (random: () => number) => Array.from({ length: CODE_LENGTH }, () => LETTERS[Math.floor(random() * LETTERS.length)]).join("");
export const readCode = (x: unknown) => { const c = String(x ?? "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return c.length === CODE_LENGTH && [...c].every(l => LETTERS.includes(l)) ? c : null; };
export const NAME_MAX = 14;
/** Names are letters of any alphabet, digits and spaces. */
export const cleanName = (x: unknown) => (typeof x === "string" ? x : "").normalize("NFC").replace(/[^\p{L}\p{M}\p{N} ]/gu, "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX).trim();

/* ---------- what a player sends ---------- */
/** n: count of steps on the screen of the player. foe: whom the hero was told to attack. */
export interface InputMessage { k: "i"; n: number; x: number; y: number; a: boolean; s: number; d: boolean; p: boolean; /** Stamina potion 1, dates 2, soup 3, or -1. */ q: number; /** Gadget 0 to 2, or -1. */ g: number; /** Loads special arrows: 0 plain, 1 and up a kind, or -1. */ w: number; u: number; aim: [number, number] | null; foe: number }
export type ToServer =
  | InputMessage | { k: "hello"; v: number; name: string; key: string; /** Number of the last finds that arrived on this page, or -1 for a page that was just opened. */ got: number; me: unknown } | { k: "gear"; me: unknown } | { k: "use" } | { k: "word"; a: string } | /** Questions of the gatekeeper that are left. */ { k: "learn"; n: number } | /** Calls a word to the friends, by its number. */ { k: "shout"; n: number }
  | { k: "go"; stage: number | null; tier: number; tw: TwistId[] } | /** Answers the leader who asks. */ { k: "tell"; n: number } | /** The host stops the journey, or says no to a suggestion. */ { k: "wait" } | /** The host takes suggestion n. */ { k: "agree"; n: number } | /** The endless dungeon: what this player takes along from the stairs. */ { k: "pick"; id: string } | /** The host makes someone else the host. */ { k: "host"; id: number } | /** Watches a scene of the story, or is back. */ { k: "story"; on: boolean } | /** Words of the gate that this player still has to answer. */ { k: "words"; n: number } | { k: "ping"; c: number; /** Touched or pressed something since the last one. */ a: boolean; got: number } | /** Puts an item on the ground for anyone. */ { k: "give"; item: Item } | { k: "take"; id: number };
const isNum = (x: unknown, most: number): x is number => typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= most;
const whole = (x: unknown, least: number, most: number, or: number) => (isNum(x, 1e12) && x >= least && x <= most ? Math.floor(x) : or);
/** Nothing that comes in is trusted: anything odd becomes null. */
export function readMessage(raw: unknown): ToServer | null {
  if (typeof raw !== "string" || raw.length > 60_000) return null;
  let m: Record<string, unknown>; try { m = JSON.parse(raw); } catch { return null; }
  if (!m || typeof m !== "object") return null;
  if (m.k !== "hello" && m.k !== "gear" && raw.length > (m.k === "give" ? 2000 : 600)) return null;
  switch (m.k) {
    case "i": {
      if (!isNum(m.x, 1.01) || !isNum(m.y, 1.01)) return null;
      const aim = Array.isArray(m.aim) && isNum(m.aim[0], 1000) && isNum(m.aim[1], 1000) ? ([m.aim[0], m.aim[1]] as [number, number]) : null;
      return { k: "i", n: whole(m.n, 0, 1e12, 0), x: m.x, y: m.y, a: m.a === true, s: whole(m.s, 0, 3, -1), d: m.d === true, p: m.p === true, q: whole(m.q, 1, 3, -1), g: whole(m.g, 0, 2, -1), w: whole(m.w, 0, ARROWS.length, -1), u: whole(m.u, 0, 3, -1), aim, foe: whole(m.foe, 0, 1e9, 0) };
    }
    case "hello": return { k: "hello", v: whole(m.v, 0, 1e6, 0), name: cleanName(m.name), key: typeof m.key === "string" ? m.key.slice(0, 40) : "", got: whole(m.got, 0, 1e9, -1), me: m.me };
    case "gear": return { k: "gear", me: m.me };
    case "use": case "wait": return { k: m.k };
    case "tell": return { k: "tell", n: whole(m.n, 0, 7, 7) };
    case "word": return { k: "word", a: typeof m.a === "string" ? m.a.slice(0, 60) : "" };
    case "learn": return { k: "learn", n: whole(m.n, 0, 9, 9) };
    case "shout": return { k: "shout", n: whole(m.n, 0, 63, 31) };
    case "go": return { k: "go", stage: m.stage === null ? null : whole(m.stage, 0, 1999, 0), tier: whole(m.tier, 0, 2, 0), tw: readTwists(m.tw) };
    case "pick": return typeof m.id === "string" ? { k: "pick", id: m.id.slice(0, 12) } : null;
    case "story": return { k: "story", on: m.on === true };
    case "words": return { k: "words", n: whole(m.n, 0, 99, 0) };
    case "give": { const item = fairItem(m.item); return item && { k: "give", item }; }
    case "agree": return { k: "agree", n: whole(m.n, 0, 1e9, 0) };
    case "host": return { k: "host", id: whole(m.id, 0, 1e9, 0) };
    case "take": return { k: "take", id: whole(m.id, 0, 1e9, 0) };
    case "ping": return isNum(m.c, 1e15) ? { k: "ping", c: m.c, a: m.a === true, got: whole(m.got, 0, 1e9, -1) } : null;
    default: return null;
  }
}
/** The part of a save that friends need: the hero that plays, its companions, and which maps are open. The bag and the other heroes stay at home. */
export const slim = (p: Profile) => ({ hero: p.hero, heroes: p.hero ? { [p.hero]: p.heroes[p.hero] } : {}, units: p.units, team: p.team, cleared: p.cleared, words: p.words, review: p.review, arabic: p.arabic, today: p.today, tier: p.tier, stock: p.stock, arrows: p.arrows, nock: p.nock, bagSize: p.bagSize, gadgets: p.gadgets, stars: p.stars, deep: p.deep, lesson: p.lesson, hunts: p.hunts });
/** Reads the profile of someone else. Values that no found item could have are cut off, so nobody spoils the game for the others. */
export function fairProfile(raw: unknown): Profile {
  const p = readProfile(raw), h = heroOf(p), top = BALANCE.levelMax + BALANCE.tierLevels[2]!; p.bag = [];
  for (const i of Object.values(h.worn)) fair(i, top);
  if (!Object.keys(h.worn).length) h.worn = newHero(h.id).worn;
  return p;
}
/** An item from another player: only what an item can have, and no values that no found item could have. */
export function fairItem(x: unknown): Item | null {
  if (!validItem(x) || !Number.isInteger(x.base) || !Number.isInteger(x.rarity)) return null; const i: Item = { uid: Math.abs(Math.floor(x.uid)), base: x.base, level: Math.floor(x.level), rarity: x.rarity, style: styleOf(x), stats: {}, up: x.up };
  for (const k of ["damage", "health", "armor", ...AFFIXES.map(a => a.id)] as (keyof Item["stats"])[]) if (typeof x.stats[k] === "number") i.stats[k] = x.stats[k]; if (x.power) i.power = x.power; if (x.power2) i.power2 = x.power2; if (x.sealed === true) i.sealed = true; if (typeof x.wear === "number") i.wear = Math.max(0, Math.min(100, Math.floor(x.wear) || 0));
  fair(i, BALANCE.levelMax + BALANCE.tierLevels[2]!); return i;
}
function fair(i: Item, top: number) {
  i.level = Math.max(1, Math.min(top, i.level)); i.up = Math.max(0, Math.min(BALANCE.upgradeMax, Math.floor(i.up))); const k = growth(i.level);
  for (const [id, v] of Object.entries(i.stats) as [keyof Item["stats"], number][]) i.stats[id] = Number.isFinite(v) ? Math.max(0, Math.min(v, id === "damage" ? 40 * k : id === "health" || id === "armor" ? 60 * k : 60)) : 0;
}

/* ---------- what the room sends ---------- */
export type Row = (number | string | null)[];
/** A player as friends see it. */
export interface Member { id: number; name: string; look: Look; level: number; here: boolean; /** Chooses the next map. */ host: boolean; hero: string; /** Attack speed and the like are only needed for pictures. */ arm: string }
/** Everything that everyone sees. Rows are left out when they did not change. */
export interface Shared { t: number; p?: Row[]; f?: Row[]; nf?: Row[]; fx?: number[]; al?: Row[]; ax?: number[]; ar?: Row[]; arx?: number[]; sh?: Row[]; shx?: number[]; u?: number[]; g?: { text: string; have: number; need: number; done: boolean; wave: number; leaving: number; /** Carried for the lost traveler. */ held: WareId | null }; n?: number; /** The leader who asks, when something about it changed. */ lu?: Lure; /** Where the camel with the water is. */ lp?: [number, number]; e?: WireEvent[] }
/** What only one player gets. */
export interface Own { /** Number of the last finds in e. The page says which number it has; what got lost on the way is sent again. */ n?: number; m?: number[]; e?: WireEvent[]; d?: Row[]; dx?: number[] }
export interface WireMap { width: number; height: number; tiles: string; start: GameMap["start"]; arena: GameMap["arena"]; exit: GameMap["exit"]; rooms: GameMap["rooms"]; mains: number; props: GameMap["props"]; things: GameMap["things"]; packs: number }
export type ToClient =
  | { k: "welcome"; id: number; key: string; code: string } | { k: "party"; members: Member[] } | { k: "map"; stage: number | null; tier: number; tw: TwistId[]; map: WireMap; s: Shared; o: Own; over: "finish" | "dead" | null; /** Another number for every journey: a page that comes back knows whether it is still the same one. */ run: number; /** This player was here before. */ back: boolean; /** The map had to begin again, which costs no try. */ again: boolean; /** The endless dungeon: what this player carries from the stairs, and whether the party came down them just now. */ b: BoonId[]; down: boolean }
  | { k: "s"; s: Shared; o: Own } | { k: "travel"; by: number; stage: number | null; stars: number; left: number; /** Who still has words of the gate to answer; until then nobody leaves. */ wait: number[] } | { k: "stay"; by: number } | /** A friend would like to go there; the host decides. */ { k: "wish"; n: number; by: number; stage: number | null; stars: number } | { k: "pong"; c: number } | { k: "no"; why: "full" | "none" | "old" | "idle" | "busy" | "moved" };
/** Events with a skill in them carry its number instead. */
export type WireEvent = Exclude<GameEvent, { k: "cast" }> | (Omit<Extract<GameEvent, { k: "cast" }>, "skill"> & { i: number });
/** Only for the player it is about. */
export const PRIVATE = new Set<GameEvent["k"]>(["loot", "gold", "unit", "say", "place", "word", "lesson", "tell", "picked", "way", "turned", "want", "helped", "xp", "drop", "level", "sign", "gave", "supply", "herb", "good", "arrow", "tired", "gadget", "stars", "hunt", "ready", "learn"]);
/** What a player keeps. It is sent again when the connection broke before it arrived. */
export const KEPT = new Set<GameEvent["k"]>(["loot", "gold", "unit", "xp", "gave", "supply", "herb", "good", "arrow", "gadget", "stars", "hunt"]);
export const SHAPES: Area["shape"][] = ["circle", "cone", "line", "ring"];
export const LOOKS: Area["look"][] = ["warn", "sand", "oil", "rain", "fire", "stones", "smoke", "banner", "rock", "bolt", "keg", "net", "juice", "fruit", "sprout", "kettle", "flag", "catapult", "bees", "light", "tears", "venom", "syrup"];
export const SHOTS: Shot["look"][] = ["arrow", "heavy", "wave", "seed", "spear", "thorn", "stone", "dagger", "camel", "ring", "barrel", "corn", "peel", "juice", "javelin", "mill", "jar", "prick", "gust", "sky", "trap", "disc"];
export const STATES = ["sleep", "walk", "wind", "dash", "rest"] as const;
export const KINDS = [...Object.keys(FOES), ...Object.keys(BOSSES)];
export const r2 = (n: number) => Math.round(n * 100) / 100;
/** Which move of a player a skill is: 0 to 3, or the number of an attack in the chain. */
export const skillIndex = (p: Player, s: Skill) => { const i = p.kind.skills.indexOf(s); return i >= 0 ? i : stepCode(p, s); };
export const skillAt = (p: Player, i: number): Skill | undefined => (i <= -20 ? p.nearSteps[-20 - i] ?? p.basic : i <= -10 ? p.steps[-10 - i] ?? p.basic : p.kind.skills[i]);
export const memberOf = (id: number, name: string, here: boolean, host: boolean, profile: Profile): Member => { const h = heroOf(profile), look = dressed(h); return { id, name, look, level: h.level, here, host, hero: h.id, arm: look.arm }; };
export const packMap = (m: GameMap): WireMap => ({ width: m.width, height: m.height, tiles: m.tiles.join(""), start: m.start, arena: m.arena, exit: m.exit, rooms: m.rooms, mains: m.mains, packs: m.packs, things: m.things, props: m.props.map(p => ({ ...p, x: r2(p.x), y: r2(p.y), size: r2(p.size) })) });
export const unpackMap = (m: WireMap): GameMap => ({ ...m, tiles: Uint8Array.from(m.tiles, Number), foes: [] });
