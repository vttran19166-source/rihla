/** Which class is good against which raider: every class fights a group of every kind, worth the same, on open ground. A bot plays that sees 60% of the hits in time. Usage: npx tsx tools/matchup.ts [seeds] */
import { STAGES } from "../src/content/acts";
import { BALANCE } from "../src/content/balance";
import { FOES, GUESTS } from "../src/content/foes";
import { HEROES, type HeroId } from "../src/content/heroes";
import { BASES } from "../src/content/items";
import { Game, noInput, type Area } from "../src/core/game";
import { baseFor, makeItem } from "../src/core/items";
import { toll } from "../src/core/packs";
import { heroOf, newProfile } from "../src/core/profile";
import { raiseSkill, raiseTalent, pointsFree } from "../src/core/hero";
import { seeded } from "../src/core/rng";
import { clearing } from "../tests/helpers";

const SEEDS = Number(process.argv[2] ?? 6), LEVEL = 15, MOST = 90, dt = 1 / 30;
function hero(id: HeroId) {
  const p = newProfile(); p.hero = id; p.team = []; const h = heroOf(p), rng = seeded(9); h.level = LEVEL;
  for (const slot of new Set(BASES.map(b => b.slot))) { const base = baseFor(id, slot); if (base >= 0) h.worn[slot] = makeItem(LEVEL, id, rng, { base, exact: 1 }); }
  for (let k = 0; pointsFree(h) && k < 60; k++) if (k % 2 ? !raiseTalent(h, (["edge", "guard", "haste"] as const)[(k >> 1) % 3]!) : !raiseSkill(h, h && HEROES.find(x => x.id === id)!.skills[(k >> 1) % 4]!.id)) continue;
  h.tools = []; return p;
}
/** Seconds until all are beaten, and health lost as a part of all of it. */
export function duel(id: HeroId, foe: string, seed: number) {
  const g = new Game({ ...STAGES[14]!, act: 1 }, hero(id), 0, 3), h = g.hero, rng = seeded(seed * 77 + 5); g.foes = []; g.shots = []; g.map.props.length = 0; Object.assign(h, g.map.arena); clearing(g, 10); h.safe = 0;
  const f0 = FOES[foe]!, n = Math.max(1, Math.round(6 / toll(f0))); for (let i = 0; i < n; i++) { const a = (i / n) * 1.6 + rng() * 0.3; g.addFoe({ x: h.x + Math.cos(a) * (6 + rng()), y: h.y + Math.sin(a) * (6 + rng()), foe, pack: 1 }, true); }
  const archer = g.basic.range! > 4 && !g.near, seen = new Map<Area, boolean>(), input = noInput(); let t = 0, lost = 0, strafe = 1;
  while (g.foes.length && t < MOST) {
    t += dt; Object.assign(input, noInput()); const foe = g.target(9) ?? [...g.foes].sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]!, d = Math.hypot(foe.x - h.x, foe.y - h.y), a = Math.atan2(foe.y - h.y, foe.x - h.x), crowd = g.foes.filter(f => Math.hypot(f.x - h.x, f.y - h.y) < 3).length;
    const danger = g.areas.find(a => a.by === "foe" && a.wait - a.t < 0.35 && Math.hypot(a.x - h.x, a.y - h.y) < a.r + 0.6 && (a.damage > 0 || a.shape === "line")); if (danger && !seen.has(danger)) seen.set(danger, rng() < 0.6);
    if (danger && seen.get(danger)) { const q = danger.shape === "circle" ? Math.atan2(h.y - danger.y, h.x - danger.x) : danger.shape === "ring" ? Math.atan2(danger.y - h.y, danger.x - h.x) : danger.angle + Math.PI / 2; input.x = Math.cos(q); input.y = Math.sin(q); input.dodge = h.dodge <= 0 && h.dodges > 0 && danger.wait - danger.t < 0.2; }
    else {
      const ready = [3, 2, 1, 0].find(i => g.canCast(i) && (i === 0 || crowd > 1) && d < (g.kind.skills[i]!.range ?? 3) + 0.5); if (ready !== undefined) input.skill = ready; else if (d < g.basic.range! + foe.r) input.attack = true;
      if (archer && d < 3.5) { if (rng() < 0.02) strafe = -strafe; input.x = -Math.cos(a) + Math.sin(a) * strafe * 0.7; input.y = -Math.sin(a) - Math.cos(a) * strafe * 0.7; } else if (d > g.basic.range! * 0.8 + foe.r) { input.x = Math.cos(a); input.y = Math.sin(a); }
    }
    h.health = g.sheet.health; g.step(dt, input); lost += Math.max(0, g.sheet.health - h.health) / g.sheet.health; g.events.length = 0; if (h.dead) { h.dead = false; g.lost = g.finished = false; }
  }
  return { t, lost };
}
if (process.argv[1]?.endsWith("matchup.ts")) {
  const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length, ids = Object.keys(FOES).filter(id => FOES[id]!.weight), rows = ids.map(foe => ({ foe, by: HEROES.map(({ id }) => { const all = Array.from({ length: SEEDS }, (_, i) => duel(id, foe, i + 1)); return { t: mean(all.map(r => r.t)), lost: mean(all.map(r => r.lost)) }; }) }));
  // how much of a fight each needs: time and health count the same, compared with what this class needs on average
  const own = HEROES.map((_, i) => ({ t: mean(rows.map(r => r.by[i]!.t)), lost: mean(rows.map(r => r.by[i]!.lost)) })), all = { t: mean(own.map(o => o.t)), lost: mean(own.map(o => o.lost)) };
  console.log(`${"".padEnd(18)}${HEROES.map(h => h.name.padEnd(19)).join("")}   (seconds, health lost, effort: 100 is what this class needs on average)`);
  for (const r of rows) { const raw = r.by.map((x, i) => 50 * (x.t / own[i]!.t + x.lost / own[i]!.lost)); console.log(`${(GUESTS.some(q => q.id === r.foe) ? "* " : "") + FOES[r.foe]!.name}`.padEnd(18) + r.by.map((x, i) => `${x.t.toFixed(0).padStart(3)}s ${(x.lost * 100).toFixed(0).padStart(4)}% ${raw[i]!.toFixed(0).padStart(4)}`.padEnd(19)).join("")); }
  console.log("average".padEnd(18) + own.map(o => `${o.t.toFixed(0).padStart(3)}s ${(o.lost * 100).toFixed(0).padStart(4)}%`.padEnd(19)).join(""), all.t.toFixed(1), all.lost.toFixed(2), BALANCE.foeDamage);
}
