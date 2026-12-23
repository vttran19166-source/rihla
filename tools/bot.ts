import { STAGES, type Stage } from "../src/content/acts";
import { Game, noInput, type Area } from "../src/core/game";
import { powerOf, raiseSkill, raiseTalent, pointsFree, sheetOf } from "../src/core/hero";
import { flood, type Spot } from "../src/core/map";
import { heroOf, scrapAll, unseal, upgradeItem, wearItem, type Profile } from "../src/core/profile";
import { mergeAllUnits, mergeCost, mergeGroups, mergeItems, mergeNeed, starOf, teamSize } from "../src/core/merge";
import { UNITS } from "../src/content/units";
import { seeded } from "../src/core/rng";
import { fits } from "../src/core/items";
import { heroById, TALENTS } from "../src/content/heroes";

/** Plays a map like a person would. skill (0 to 1) is how often it reacts to an attack in time. */
export function play(stage: Stage, profile: Profile, skill: number, seed: number, limit = 600) {
  const g = new Game(stage, profile, profile.tier, seed), rng = seeded(seed + 5), dt = 1 / 30, m = g.map, seen = new Map<Area, boolean>(), archer = g.basic.range! > 4 && !g.near;
  let way: Int16Array | null = null, wayTo: Spot | null = null, think = 0, potions = 0, stuck = 0, lastX = 0, lastY = 0, strafe = 1;
  const input = noInput();
  while (!g.finished && !g.hero.dead && g.time < limit) {
    g.events.length = 0;
    const h = g.hero, foe = g.target(archer ? 7.5 : 6), awake = foe && foe.state !== "sleep" && (g.sees(h, foe) || Math.hypot(foe.x - h.x, foe.y - h.y) < 2);
    Object.assign(input, noInput());
    const danger = g.areas.find(a => a.by === "foe" && a.wait - a.t < 0.35 && Math.hypot(a.x - h.x, a.y - h.y) < a.r + 0.6);
    if (danger && !seen.has(danger)) seen.set(danger, rng() < skill);
    if (h.health < g.sheet.health * 0.4) { const before = h.potions; input.potion = true; g.step(0, input); potions += before - h.potions; input.potion = false; }
    if (danger && seen.get(danger)) {
      const a = danger.shape === "circle" ? Math.atan2(h.y - danger.y, h.x - danger.x) : danger.angle + Math.PI / 2;
      input.x = Math.cos(a); input.y = Math.sin(a); input.dodge = h.dodges > 0 && danger.wait - danger.t < 0.2;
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
        const hunted = g.foes.filter(f => f.captain || f.boss), things = m.things.filter(t => !t.used && (t.type === "chest" || t.type === "wordchest" || (t.type === "well" && h.health < g.sheet.health * 0.6) || (t.type === "cage" && !g.goal.done)));
        const from = flood(m, h), steps = (s: Spot) => { const d = from[Math.floor(s.y) * m.width + Math.floor(s.x)]!; return d < 0 ? 9999 : d; };
        const near = [...things].sort((a, b) => steps(a) - steps(b)).find((t, _, all) => steps(t) < 30 || t.type === "cage" || all.length === 0), prey = [...hunted].sort((a, b) => steps(a) - steps(b))[0];
        const to: Spot = near && (steps(near) < 30 || near.type === "cage") ? near : prey ?? (stage.goal === "waves" && !g.goal.done ? m.arena : m.exit);
        if (!wayTo || wayTo.x !== to.x || wayTo.y !== to.y) { wayTo = { x: to.x, y: to.y }; way = flood(m, to); }
      }
      const near = g.nearby();
      if (near && near.type !== "exit" || (near?.type === "exit" && g.goal.done)) { g.use(); const w = g.events.find(e => e.k === "word"); if (w?.k === "word") g.answer(rng() < 0.6 ? w.word.ar : "?"); }
      const cx = Math.floor(h.x), cy = Math.floor(h.y); let best = way![cy * m.width + cx]!, tx = wayTo!.x, ty = wayTo!.y;
      if (best > 1) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const d = way![(cy + j) * m.width + cx + i]!; if (d >= 0 && d < best) { best = d; tx = cx + i + 0.5; ty = cy + j + 0.5; } }
      const n = Math.hypot(tx - h.x, ty - h.y); if (n > 0.05) { input.x = (tx - h.x) / n; input.y = (ty - h.y) / n; }
      if (Math.hypot(h.x - lastX, h.y - lastY) < 0.02) stuck++; else stuck = 0;
      if (stuck > 20) { input.x = rng() * 2 - 1; input.y = rng() * 2 - 1; if (stuck > 40) stuck = 0; }
      lastX = h.x; lastY = h.y;
    }
    g.step(dt, input);
  }
  return { won: g.finished, time: g.time, potions, defeated: g.defeated, found: g.found, left: g.hero.health / g.sheet.health, game: g };
}
/** Between maps: wear the best, spend points, visit the smith. */
export function tidy(p: Profile) {
  const h = heroOf(p); for (const i of p.bag) unseal(p, i, 0);
  for (const i of [...p.bag]) if (powerOf(h, i) > powerOf(h)) wearItem(p, i);
  // what is left is merged, and what comes out better is worn
  const rng = seeded(p.gold + 1);
  for (let k = 0; k < 20; k++) { const g = mergeGroups(p).find(g => fits(g[0]!, h.id) && g.length >= mergeNeed(g[0]!) && g[0]!.rarity < 4 && p.gold > mergeCost(g[0]!) * 4); if (!g) break; const made = mergeItems(p, g.slice(0, mergeNeed(g[0]!)), rng)!; if (powerOf(h, made) > powerOf(h)) wearItem(p, made); }
  scrapAll(p, 1); if (p.bag.length > 30) scrapAll(p, 2); if (p.bag.length > 40) scrapAll(p, 4);
  mergeAllUnits(p); p.team = UNITS.filter(u => starOf(p, u.id)).sort((a, b) => starOf(p, b.id) - starOf(p, a.id) || b.region - a.region).slice(0, teamSize(p)).map(u => u.id);
  const skills = heroById(h.id).skills;
  for (let k = 0; pointsFree(h) && k < 60; k++) if (k % 2 ? !raiseTalent(h, TALENTS[(k >> 1) % TALENTS.length]!.id) : !raiseSkill(h, skills[(k >> 1) % 4]!.id)) continue;
  for (let k = 0; k < 60; k++) { const worn = Object.values(h.worn).sort((a, b) => a.up - b.up); if (!worn.some(i => upgradeItem(p, i))) break; }
  return sheetOf(h);
}
export { STAGES };
