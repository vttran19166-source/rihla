import { STAGES, type Stage } from "../src/content/acts";
import { Game, noInput, type Area } from "../src/core/game";
import { isRight, streamOf } from "../src/core/lure";
import { ARROWS } from "../src/content/arrows";
import { makeArrows } from "../src/core/arrows";
import { boonsFor, comeAlong } from "../src/core/deep";
import { floorStage } from "../src/content/deep";
import { xpNeeded, powerOf, raiseSkill, raiseTalent, pointsFree, sheetOf } from "../src/core/hero";
import { flood, type Spot } from "../src/core/map";
import { biggerBag, canWear, cookOne, heroOf, repairAll, scrapAll, tooLow, unseal, upgradeItem, wearItem, type Profile } from "../src/core/profile";
import { mergeAllUnits, mergeCost, mergeGroups, mergeItems, mergeNeed, starOf, teamSize } from "../src/core/merge";
import { UNITS } from "../src/content/units";
import { seeded } from "../src/core/rng";
import { GADGET, GADGETS } from "../src/content/gadgets";
import type { TwistId } from "../src/content/twists";
import { choicesOf, craftAt, raiseCraft } from "../src/core/crafts";
import { gadgetLevel, toolPlaces } from "../src/core/gadgets";
import { countPlay, playsLeft } from "../src/core/plays";
import { fits } from "../src/core/items";
import { build, endLesson, greet, harvest, passMap, send, tripSlots } from "../src/core/village";
import { PLOTS } from "../src/content/village";
import { BUILDINGS, OASIS } from "../src/content/oasis";
import { addGood, oasisGives, raise } from "../src/core/oasis";
import { claim, fillBoard, track } from "../src/core/bounties";
import { heroById, TALENTS } from "../src/content/heroes";

const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Plays a map like a person would. skill (0 to 1) is how often it reacts to an attack in time. */
export function play(stage: Stage, profile: Profile, skill: number, seed: number, limit = 1500, twists: TwistId[] = [], luck?: number, above: Game | null = null) {
  const g = new Game(stage, profile, stage.daily ? 0 : profile.tier, seed, false, undefined, twists, luck), rng = seeded((luck ?? seed) + 5), dt = 1 / 30, m = g.map, seen = new Map<Area, boolean>(), archer = g.basic.range! > 4 && !g.near;
  let way: Int16Array | null = null, wayTo: Spot | null = null, think = 0, potions = 0, stuck = 0, lastX = 0, lastY = 0, strafe = 1, comebacks = 0, reading = 0;
  const input = noInput(), lucky = rng() < 0.7;
  if (above) comeAlong(above, g);
  fillBoard(profile, rng); const hear = () => { for (const e of g.events) track(profile, e, stage.id); g.events.length = 0; };
  while (!g.finished && (!g.hero.dead || g.facing) && g.time < limit) {
    hear();
    // down in front of a leader: ten words, and on it goes
    if (g.hero.dead) { if (g.me.word) { g.answer(g.me.word.word.ar); if (!g.me.word) comebacks++; } g.step(dt, noInput()); continue; }
    const h = g.hero, foe = g.target(archer ? 7.5 : 6), awake = foe && foe.state !== "sleep" && (g.sees(h, foe) || Math.hypot(foe.x - h.x, foe.y - h.y) < 2);
    Object.assign(input, noInput());
    const danger = g.areas.find(a => a.by === "foe" && a.wait - a.t < 0.35 && Math.hypot(a.x - h.x, a.y - h.y) < a.r + 0.6 && (a.damage > 0 || a.shape === "line") && (a.shape !== "ring" || Math.hypot(a.x - h.x, a.y - h.y) > a.r - a.width - 0.5));
    if (danger && !seen.has(danger)) seen.set(danger, rng() < skill);
    if (h.health < g.sheet.health * 0.4) { const before = h.potions; input.potion = true; g.step(0, input); potions += before - h.potions; input.potion = false; }
    if (awake && h.vigor < 30) input.supply = 1; else if (awake && (foe.boss || foe.captain)) input.supply = h.strong > 0 ? 3 : 2;
    if (awake) { const many = g.foes.filter(f => f.state !== "sleep" && Math.hypot(f.x - foe.x, f.y - foe.y) < 3).length, n = many > 2 || foe.trait ? h.quiver.findIndex(n => n > 0) + 1 : 0; input.load = n; }
    if (awake) { const i = g.save.tools.findIndex((id, n) => h.toolWaits[n]! <= 0 && h.vigor >= GADGET[id].cost && (id === "skin" || id === "kettle" ? h.health < g.sheet.health * 0.6 : id === "shield" ? !!danger : Math.hypot(foe.x - h.x, foe.y - h.y) < (GADGET[id].range || 4))); input.tool = i; }
    // the leader who asks: read, answer (often wrong when the player is slow), then lead him over the pit
    const lure = g.lure, lured = lure && g.foes.find(f => f.boss && !f.gone); if (!lure?.open) reading = 0;
    else if ((reading += dt) > 4.5 - skill * 2) { const left = lure.options.map((_, n) => n).filter(n => !(lure.out & (1 << n))), right = left.find(n => isRight(lure, n))!; g.sayTo(rng() < 0.4 + skill * 0.6 ? right : left[Math.floor(rng() * left.length)]!); }
    if (danger && seen.get(danger)) {
      const a = danger.shape === "ring" ? Math.atan2(danger.y - h.y, danger.x - h.x) : danger.shape === "circle" ? Math.atan2(h.y - danger.y, h.x - danger.x) : danger.angle + Math.PI / 2;
      input.x = Math.cos(a); input.y = Math.sin(a); input.dodge = h.dodge <= 0 && h.dodges > 0 && danger.wait - danger.t < 0.2;
    } else if (lure?.phase === "follow" && lured && lure.kind !== "camel" && lure.kind !== "crash") {
      // the middle of the pit, or of the running water
      const it = lure.pits[lure.item]!, end = streamOf(g, it), p = lure.kind === "gate" ? { x: (it.x + end.x * 2) / 3, y: (it.y + end.y * 2) / 3 } : it, away = Math.atan2(p.y - lured.y, p.x - lured.x), behind = Math.hypot(p.x - h.x, p.y - h.y) < 1.2 || Math.hypot(lured.x - h.x, lured.y - h.y) > Math.hypot(lured.x - p.x, lured.y - p.y) + 0.6, x = p.x + (behind ? Math.cos(away) * 1.7 : 0) - h.x, y = p.y + (behind ? Math.sin(away) * 1.7 : 0) - h.y, n = Math.hypot(x, y);
      if (n > 0.2 && Math.hypot(lured.x - h.x, lured.y - h.y) < 6) { input.x = x / n; input.y = y / n; }
    } else if (awake) {
      const d = Math.hypot(foe.x - h.x, foe.y - h.y), a = Math.atan2(foe.y - h.y, foe.x - h.x), crowd = g.foes.filter(f => Math.hypot(f.x - h.x, f.y - h.y) < 3).length;
      const ready = [3, 2, 1, 0].find(i => g.canCast(i) && (i === 0 || crowd > 1 || foe.trait || foe.boss) && d < (g.kind.skills[i]!.range ?? 3) + 0.5);
      if (ready !== undefined) input.skill = ready;
      else if (d < g.basic.range! + foe.r) input.attack = true;
      if (archer ? d < 3.5 : false) { if (rng() < 0.02) strafe = -strafe; input.x = -Math.cos(a) + Math.sin(a) * strafe * 0.7; input.y = -Math.sin(a) - Math.cos(a) * strafe * 0.7; }
      else if (d > g.basic.range! * 0.8 + foe.r) { input.x = Math.cos(a); input.y = Math.sin(a); }
    } else {
      if ((think -= dt) <= 0) {
        think = 1;
        const hunted = g.foes.filter(f => f.captain || f.boss), things = m.things.filter(t => !t.used && (t.type === "chest" || t.type === "wordchest" || (t.type === "teller" && !g.told) || (t.type === "pick" && g.told && t.pick!.right === lucky) || (t.type === "lost" && (!g.asked.lost || !!g.held)) || (t.type === "ware" && g.asked.lost && !g.held && t.ware === m.things.find(t => t.type === "lost")!.ware) || (t.type === "well" && h.health < g.sheet.health * 0.6) || (t.type === "cage" && !g.goal.done)));
        const from = flood(m, h), steps = (s: Spot) => { const d = from[Math.floor(s.y) * m.width + Math.floor(s.x)]!; return d < 0 ? 9999 : d; };
        const near = [...things].sort((a, b) => steps(a) - steps(b)).find((t, _, all) => steps(t) < 30 || t.type === "cage" || all.length === 0), prey = [...hunted].sort((a, b) => steps(a) - steps(b))[0];
        const gate = m.things.find(t => t.type === "keeper" && !t.used); const barred = (s: Spot) => steps(s) === 9999, key = m.things.find(t => !t.used && !barred(t) && t.type === "key"), door = m.things.find(t => !t.used && t.type === "door" && g.hasKey(t.lock!) && NEXT.some(([i, j]) => !barred({ x: t.x + i!, y: t.y + j! })));
        const beside = (t: Spot) => NEXT.some(([i, j]) => !barred({ x: t.x + i! * 0.9, y: t.y + j! * 0.9 })), guide = m.things.find(t => t.type === "guide" && !t.used && !barred(t)), forks = m.things.filter(t => t.type === "fork" && !t.used && beside(t)), fork = forks.find(t => t.right === lucky) ?? forks[0], split = guide && (g.asked.guide ? fork : guide);
        const past = (s: Spot) => barred(s) && !!gate && !barred(gate); const goal: Spot = near && (steps(near) < 30 || near.type === "cage") ? near : prey ?? (stage.goal === "waves" && !g.goal.done ? m.arena : stage.goal === "road" && !g.goal.done ? [...g.foes].sort((a, b) => steps(a) - steps(b))[0] ?? m.exit : m.exit), to: Spot = past(goal) ? gate! : barred(goal) && split ? split : door ?? (barred(goal) || (key && steps(key) < 30) ? key ?? goal : goal);
        if (!wayTo || wayTo.x !== to.x || wayTo.y !== to.y) { wayTo = { x: to.x, y: to.y }; way = flood(m, to); }
      }
      const near = g.nearby();
      if (near && near.type !== "exit" && near.type !== "keg" || (near?.type === "exit" && g.goal.done)) { if (near.type === "teller" ? !g.told : near.type === "guide" ? !g.asked.guide : near.type === "fork" ? wayTo?.x === near.x && wayTo.y === near.y : near.type === "lost" ? !g.asked.lost || !!g.held : near.type === "ware" ? g.asked.lost && !g.held && near.ware === m.things.find(t => t.type === "lost")!.ware : near.type === "pick" ? g.told && near.pick!.right === lucky : true) g.use(); g.learn(0); const w = g.events.find(e => e.k === "word"); if (w?.k === "word") g.answer(rng() < 0.6 ? w.word.ar : "?"); }
      const cx = Math.floor(h.x), cy = Math.floor(h.y); let best = way![cy * m.width + cx]!, tx = wayTo!.x, ty = wayTo!.y;
      if (best > 1) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const d = way![(cy + j) * m.width + cx + i]!; if (d >= 0 && d < best) { best = d; tx = cx + i + 0.5; ty = cy + j + 0.5; } }
      const n = Math.hypot(tx - h.x, ty - h.y); if (n > 0.05) { input.x = (tx - h.x) / n; input.y = (ty - h.y) / n; }
      if (Math.hypot(h.x - lastX, h.y - lastY) < 0.02) stuck++; else stuck = 0;
      if (stuck > 20) { input.x = rng() * 2 - 1; input.y = rng() * 2 - 1; if (stuck > 40) stuck = 0; }
      lastX = h.x; lastY = h.y;
    }
    g.step(dt, input);
  }
  hear(); return { won: g.finished && !g.lost, comebacks, time: g.time, potions, defeated: g.defeated, found: g.found, left: g.hero.health / g.sheet.health, game: g };
}
/** What the oasis gives after a map. The bot does not look for wood: like a person it takes about half of the piles that it passed by. */
function give(p: Profile, g: Game, act: number) {
  addGood(p, "wood", Math.round(g.map.things.filter(t => t.type === "pile" && !t.used).length / 2) * OASIS.pile[act]!);
  const { today } = p; p.today = p.plays.day + 1; oasisGives(p); p.today = today;
}
/** Between maps: wear the best, spend points, visit the smith. */
export function tidy(p: Profile) {
  const h = heroOf(p); for (const i of p.bag) unseal(p, i, 0);
  for (const { id } of PLOTS) if (p.gold > 400) build(p, id); harvest(p); for (const { id } of BUILDINGS) while (raise(p, id)); while (endLesson(p) >= 0); for (let n = p.village.trips.length - 1; n >= 0; n--) greet(p, n, seeded(p.gold + n));
  repairAll(p); for (let n = 0; n < 3; n++) { claim(p, n, seeded(p.gold)); }
  for (const id of ["health", "stamina", "power", "guard"] as const) while (p.stock[id] < (id === "health" ? 6 : id === "stamina" ? 5 : 2) && cookOne(p, id));
  if (!process.env.NO_ARROWS) for (const { id, carry } of ARROWS) while (p.arrows[id] < carry && makeArrows(p, id));
  for (const i of [...p.bag]) if (canWear(p, i) && powerOf(h, i) > powerOf(h)) wearItem(p, i);
  // what is left is merged, and what comes out better is worn
  const rng = seeded(p.gold + 1);
  for (let k = 0; k < 20; k++) { const g = mergeGroups(p).find(g => fits(g[0]!, h.id) && g.length >= mergeNeed(g[0]!) && g[0]!.rarity < 4 && p.gold > mergeCost(g[0]!) * 4); if (!g) break; const made = mergeItems(p, g.slice(0, mergeNeed(g[0]!)), rng)!; if (powerOf(h, made) > powerOf(h)) wearItem(p, made); }
  scrapAll(p, 1); if (p.bag.length > p.bagSize - 10) scrapAll(p, 2); if (p.bag.length > p.bagSize - 6) scrapAll(p, 4); if (p.gold > 1500) biggerBag(p);
  mergeAllUnits(p); p.team = UNITS.filter(u => starOf(p, u.id)).sort((a, b) => starOf(p, b.id) - starOf(p, a.id) || b.region - a.region).slice(0, teamSize(p)).map(u => u.id);
  for (const u of UNITS) for (let s = 1; s < 4; s++) if (p.village.trips.length < tripSlots(p)) send(p, u.id, s, "scrap");
  const skills = heroById(h.id).skills;
  for (let k = 0; pointsFree(h) && k < 60; k++) if (k % 2 ? !raiseTalent(h, TALENTS[(k >> 1) % TALENTS.length]!.id) : !raiseSkill(h, skills[(k >> 1) % 4]!.id)) continue;
  for (const i of Object.values(h.worn)) for (let n = 0; n < choicesOf(i).length; n++) if (!craftAt(i, n)) raiseCraft(h, i, n, 0);
  for (let k = 0; k < 40; k++) if (!Object.values(h.worn).some(i => choicesOf(i).some((_, n) => { const c = craftAt(i, n); return c && c.level < 3 && raiseCraft(h, i, n, c.choice as 0 | 1); }))) break;
  // like a person it carries what it has found most often; what it carries already stays when nothing is better
  h.tools = [...GADGETS].map(g => g.id).filter(id => gadgetLevel(p, id)).sort((a, b) => gadgetLevel(p, b) - gadgetLevel(p, a) || Number(h.tools.includes(b)) - Number(h.tools.includes(a))).slice(0, toolPlaces(h));
  for (let k = 0; k < 60; k++) { const worn = Object.values(h.worn).sort((a, b) => a.up - b.up); if (!worn.some(i => upgradeItem(p, i))) break; }
  return sheetOf(h);
}
/** Beats one map like a patient player: a map that asks for a higher level, or that was lost twice, is prepared for on older ones. Gives how many visits that took. When all tries of a day are used it waits for the next one: p.plays.day counts the days. */
export function beat(stage: Stage, p: Profile, skill: number, most = 40) {
  let visits = 0, lost = 0, last: ReturnType<typeof play> | null = null; const older = () => STAGES.filter(s => s.index < stage.index && (p.cleared[s.id] ?? 0) > p.tier).slice(-4);
  const left = (s: Stage) => playsLeft(p, s.id, p.plays.day), sleep = () => { p.plays = { day: p.plays.day + 1, n: {} }; };
  const go = (s: Stage) => { countPlay(p, s.id, p.plays.day); const r = play(s, p, skill, s.index * 100 + ++visits + p.heroes[p.hero!].level * 7); if (r.won) { give(p, r.game, s.act); passMap(p); } tidy(p); return r; };
  while (visits < most) {
    const list = older(); while (list.length && visits < most && tooLow(p, stage.index)) { const free = STAGES.filter(s => (p.cleared[s.id] ?? 0) > p.tier && left(s)).slice(-4); if (free.length) go(free[visits % free.length]!); else sleep(); }
    if (!left(stage)) sleep();
    last = go(stage); if (last.won) break; if (++lost % 2 === 0 && list.length) go(list[list.length - 1]!);
  }
  return { ...last!, visits, lost };
}
/** Goes down the endless dungeon as far as it can, and takes something from every stairs: bread when it is hurt, otherwise what makes it stronger. */
export function dive(p: Profile, skill: number, seed: number, from: number, most = 200) {
  const rng = seeded(seed), log: { floor: number; time: number; won: boolean; left: number; comebacks: number; xp: number; found: number }[] = []; let above: Game | null = null;
  for (let floor = from; floor < from + most; floor++) {
    const s = sum(p), r = play(floorStage(floor), p, skill, seed + floor * 13, 900, [], undefined, above); log.push({ floor, time: r.time, won: r.won, left: r.left, comebacks: r.comebacks, xp: sum(p) - s, found: r.found });
    if (!r.won) break; const list = boonsFor(rng); r.game.pick(r.left < 0.45 && list[0] === "bread" ? "bread" : list[rng() < 0.6 ? 2 : 1]!); above = r.game;
  }
  return log;
}
/** All experience a hero ever got. */
const sum = (p: Profile) => { const h = heroOf(p); let n = h.xp; for (let l = 1; l < h.level; l++) n += xpNeeded(l); return n; };
export { STAGES };
