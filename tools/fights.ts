/** What the raiders that ask for friends (GUESTS) change: the same groups fight the same heroes, once as they are and once with a guest among them.
 * Alone (with companions), in a party that helps each other, and in one where everybody only fights the nearest. A bot plays that sees 60% of the hits in time.
 * Usage: npx tsx tools/fights.ts [seeds] [alone|party|all] [guest] */
import { STAGES, type Stage } from "../src/content/acts";
import { FOES, GUESTS } from "../src/content/foes";
import { HEROES, type HeroId } from "../src/content/heroes";
import { BASES } from "../src/content/items";
import { UNITS } from "../src/content/units";
import { Game, noInput, type Area, type FoeState, type Input } from "../src/core/game";
import { pointsFree, raiseSkill, raiseTalent } from "../src/core/hero";
import { baseFor, makeItem } from "../src/core/items";
import { addUnit } from "../src/core/merge";
import { castOf, group, heftOf } from "../src/core/packs";
import type { Player } from "../src/core/player";
import { heroOf, newProfile } from "../src/core/profile";
import { seeded, type Rng } from "../src/core/rng";
import { guestsOf, isIll, makeRoom } from "../src/core/team";
import { clearing } from "../tests/helpers";

const SEEDS = Number(process.argv[2] ?? 3), WHAT = process.argv[3] ?? "all", ONLY = process.argv[4], MOST = 80, dt = 1 / 30;
/** Maps of every region from the first guest on, without the leaders. */
const MAPS = STAGES.filter(s => s.goal !== "boss" && s.level >= 5 && s.index % 2 === 1);
const TRIOS: HeroId[][] = [["breaker", "archer", "guide"], ["wanderer", "archer", "assassin"], ["breaker", "guide", "assassin"], ["wanderer", "guide", "archer"]];
function heroAt(id: HeroId, level: number, units: number) {
  const p = newProfile(); p.hero = id; const h = heroOf(p), rng = seeded(level * 7 + 2); h.level = level;
  for (const slot of new Set(BASES.map(b => b.slot))) { const base = baseFor(id, slot); if (base >= 0) h.worn[slot] = makeItem(level, id, rng, { base, exact: 1 }); }
  for (let k = 0; pointsFree(h) && k < 90; k++) if (k % 2 ? !raiseTalent(h, (["edge", "guard", "haste"] as const)[(k >> 1) % 3]!) : !raiseSkill(h, HEROES.find(x => x.id === id)!.skills[(k >> 1) % 4]!.id)) continue;
  h.tools = []; p.team = UNITS.filter(u => u.region <= (level - 1) / 6).slice(-units).map(u => u.id); for (const u of p.team) addUnit(p, u); return p;
}
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
type Bot = (g: Game, p: Player, rng: Rng, helps: boolean) => Input;
function bot(): Bot {
  const seen = new Map<Area, boolean>(); let strafe = 1;
  return (g, p, rng, helps) => {
    g.me = p; const input = noInput(), h = p.hero; if (h.dead) return input; const archer = g.basic.range! > 4 && !g.near, live = g.foes.filter(f => !f.gone && !f.hidden); if (!live.length) return input;
    const near = (l: FoeState[]) => l.sort((a, b) => far(a, h) - far(b, h))[0], friends = g.players.filter(q => q !== p && !q.hero.dead);
    let foe = near([...live])!; const holder = live.find(f => f.act === "hold" && f.mark === p.id); if (holder) foe = holder;
    else if (helps) foe = near(live.filter(f => f.act === "hold" && f.mark !== p.id && far(f, h) < 10)) ?? near(live.filter(f => f.def.trick === "hunt" && f.mark !== p.id && far(f, h) < 7)) ?? near(live.filter(f => f.def.trick === "keep" && f.guard > 0 && far(f, h) < 6)) ?? near(live.filter(f => f.def.trick === "mend" && far(f, h) < 7)) ?? near(live.filter(f => f.def.trick === "pair" && far(f, h) < 7)) ?? foe;
    const d = far(foe, h), a = Math.atan2(foe.y - h.y, foe.x - h.x), crowd = live.filter(f => far(f, h) < 3).length; input.aim = { x: foe.x, y: foe.y };
    const danger = g.areas.find(a => a.by === "foe" && a.wait - a.t < 0.35 && far(a, h) < a.r + 0.6 && (a.damage > 0 || a.shape === "line")); if (danger && !seen.has(danger)) seen.set(danger, rng() < 0.6);
    if (danger && seen.get(danger)) { const q = danger.shape === "circle" ? Math.atan2(h.y - danger.y, h.x - danger.x) : danger.shape === "ring" ? Math.atan2(danger.y - h.y, danger.x - h.x) : danger.angle + Math.PI / 2; input.x = Math.cos(q); input.y = Math.sin(q); input.dodge = h.dodge <= 0 && h.dodges > 0 && danger.wait - danger.t < 0.2; return input; }
    const ill = helps && friends.find(q => isIll(q.hero) && far(q.hero, h) < 9), guide = g.kind.id === "guide";
    const ready = guide && helps && g.canCast(0) && [p, ...friends].some(q => isIll(q.hero) && far(q.hero, h) < 4.3) ? 0 : [3, 2, 1, 0].find(i => g.canCast(i) && (i === 0 || crowd > 1) && d < (g.kind.skills[i]!.range ?? 3) + 0.5);
    if (ready !== undefined) input.skill = ready; else if (d < g.basic.range! + foe.r) input.attack = true;
    if (archer && d < 3.5) { if (rng() < 0.02) strafe = -strafe; input.x = -Math.cos(a) + Math.sin(a) * strafe * 0.7; input.y = -Math.sin(a) - Math.cos(a) * strafe * 0.7; } else if (d > g.basic.range! * 0.8 + foe.r) { input.x = Math.cos(a); input.y = Math.sin(a); }
    // whoever has nothing better to do goes to the sick friend, and whoever is sick to a friend
    else if ((ill || (helps && isIll(h) && friends.length)) && h.held <= 0) { const to = (ill || friends.sort((a, b) => far(a.hero, h) - far(b.hero, h))[0]!).hero; if (far(to, h) > 2) { const q = Math.atan2(to.y - h.y, to.x - h.x); input.x = Math.cos(q); input.y = Math.sin(q); } }
    return input;
  };
}
/** Seconds until all are beaten, and the health every hero lost as a part of all of it. */
export function fight(stage: Stage, heroes: HeroId[], who: string[], seed: number, helps: boolean) {
  const shared = heroes.length > 1, g = new Game(stage, shared ? null : heroAt(heroes[0]!, stage.level, 3), 0, 3, shared); if (shared) heroes.forEach((id, i) => g.enter(i + 1, heroAt(id, stage.level, heroes.length === 2 ? 2 : 1)));
  const rng = seeded(seed * 77 + 5), at = g.map.arena; g.foes = []; g.shots = []; g.areas = []; g.map.props.length = 0; Object.assign(g.players[0]!.hero, at); clearing(g, 11);
  g.players.forEach((p, i) => { p.hero.x = at.x - (i % 2) * 1.6; p.hero.y = at.y + i * 1.5; p.hero.safe = 0; for (const a of p.allies) { a.x = p.hero.x - 1; a.y = p.hero.y; } });
  who.forEach((foe, i) => { const a = (i / who.length) * 1.8 + rng() * 0.3; g.addFoe({ x: at.x + Math.cos(a) * (6 + rng()), y: at.y + Math.sin(a) * (6 + rng()), foe, pack: 1 }, true); });
  const bots = g.players.map(bot), lost = g.players.map(() => 0); const did = new Set(who.filter(id => GUESTS.some(q => q.id === id))); let t = 0, ails = 0, ill = 0, alive = 0;
  while (g.foes.some(f => !f.gone) && t < MOST) {
    t += dt; g.players.forEach(p => { p.hero.health = p.sheet.health; }); const moves = new Map(g.players.map((p, i) => [p, bots[i]!(g, p, rng, helps)])); g.step(dt, p => moves.get(p) ?? noInput());
    g.players.forEach((p, i) => { lost[i]! += Math.max(0, p.sheet.health - p.hero.health) / p.sheet.health; p.hero.dead = false; }); g.lost = g.finished = false; ails += g.events.filter(e => e.k === "ail").length; g.events.length = 0;
    ill += g.players.filter(p => isIll(p.hero)).length * dt; if (g.foes.some(f => !f.gone && did.has(f.def.id))) alive = t;
  }
  return { t, lost, ails, ill, alive: did.size ? alive / t : 0 };
}
if (process.argv[1]?.endsWith("fights.ts")) {
  const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length), pct = (x: number) => `${Math.round(x * 100)}%`.padStart(5);
  interface Row { guest: string; hero: HeroId; t0: number; t1: number; l0: number; l1: number; ails: number; ill: number; alive: number }
  const table = (title: string, rows: Row[]) => {
    console.log(`\n${title}: with a guest, compared with the same group without one (seconds, health lost)`);
    const line = (name: string, l: Row[]) => { if (!l.length) return; const t0 = mean(l.map(r => r.t0)), t1 = mean(l.map(r => r.t1)), l0 = mean(l.map(r => r.l0)), l1 = mean(l.map(r => r.l1)); console.log(`${name.padEnd(18)} ${t0.toFixed(1)}s to ${t1.toFixed(1)}s (${pct(t1 / t0)})   ${pct(l0)} to ${pct(l1)} (${pct(l1 / l0)})   effort ${pct((t1 / t0 + l1 / l0) / 2)}   sick ${mean(l.map(r => r.ails)).toFixed(1)} times, ${mean(l.map(r => r.ill)).toFixed(1)}s   guest there ${pct(mean(l.map(r => r.alive)))}   n ${l.length}`); };
    for (const q of GUESTS) line(FOES[q.id]!.name, rows.filter(r => r.guest === q.id)); for (const h of HEROES) line(`  ${h.name}`, rows.filter(r => r.hero === h.id)); line("ALL", rows);
  };
  const run = (heroes: HeroId[][], helps: boolean, size: number) => {
    const rows: Row[] = []; for (const s of MAPS) for (const team of heroes) for (let n = 1; n <= SEEDS; n++) {
      const pool = guestsOf(s.level).filter(q => !ONLY || q.id === ONLY); if (!pool.length) continue; const seed = s.index * 50 + n, rng = seeded(seed), who = group(castOf(s), size, heftOf(s), rng); let room: ReturnType<typeof makeRoom> = [];
      for (let k = 0; k < 60 && !(room.length && (!ONLY || room.some(m => m.foe === ONLY))); k++) room = makeRoom(who, who.map((_, i) => i).slice(1), s.level, 1, rng); const guest = room.find(m => m.foe)?.foe; if (!guest || (ONLY && guest !== ONLY)) continue;
      const names = who.map(f => f.id), after = names.map((id, i) => { const m = room.find(m => m.at === i); return m ? m.foe : id; }).filter(id => id !== null), a = fight(s, team, names, seed, helps), b = fight(s, team, after, seed, helps);
      team.forEach((hero, i) => rows.push({ guest, hero, t0: a.t, t1: b.t, l0: a.lost[i]!, l1: b.lost[i]!, ails: b.ails, ill: b.ill, alive: b.alive }));
    }
    return rows;
  };
  if (WHAT === "alone" || WHAT === "all") table("Alone", run(HEROES.map(h => [h.id]), false, 5));
  if (WHAT === "party" || WHAT === "helps" || WHAT === "all") table("Party that helps", run(TRIOS, true, 9));
  if (WHAT === "party" || WHAT === "each" || WHAT === "all") table("Party, everyone alone", run(TRIOS, false, 9));
}
