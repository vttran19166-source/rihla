/** How much every type of weapon does to one raider and to a group, and how much of that its passive and its big moment add. Usage: npx tsx tools/feel.ts */
import { BASES } from "../src/content/items";
import { STAGES } from "../src/content/acts";
import { WEAPONS } from "../src/content/weapons";
import { Game, noInput, type GameEvent } from "../src/core/game";
import { heroOf, newProfile } from "../src/core/profile";

const SECONDS = 40;
/** Damage in a second to raiders that never fall for good. n: how many stand around the hero. */
function trial(id: string, n: number, plain: boolean) {
  const w = WEAPONS.find(w => w.id === id)!, p = { ...newProfile(), hero: w.hero, team: [] }; heroOf(p).worn = { weapon: { uid: 1, base: BASES.findIndex(b => b.type === id), level: 5, rarity: 2, stats: { damage: 20 }, up: 0, style: 0 } };
  const g = new Game(STAGES[0]!, p, 0, 3), h = g.hero, far = w.basic.range! > 4 && !w.near ? 3 : 1.4, all = g.foes.filter(f => !f.def.trick).slice(0, n); g.foes = all; g.sheet.health = h.health = 1e7; if (plain) { g.me.armPower = 0; g.me.plain = true; }
  let done = 0, big = 0; const at = { x: h.x, y: h.y }, spots = all.map((_, i) => ({ x: at.x + far + (i % 3) * 0.7, y: at.y + (Math.floor(i / 3) - (n > 1 ? 0.5 : 0)) * 0.9 }));
  for (let t = 0; t < SECONDS; t += 1 / 60) {
    all.forEach((f, i) => { if (f.gone) return; f.health = f.max = 1e9; f.damage = 0; f.guard = 0; f.trait = null; f.state = "walk"; f.stun = Math.max(f.stun, 0.05); f.x = spots[i]!.x; f.y = spots[i]!.y; });
    // a hit now and then, for the weapons that live from it
    if (Math.floor(t / 2.5) !== Math.floor((t - 1 / 60) / 2.5)) { h.safe = 0; g.hurtHero(4e5, all[0]!); h.health = 1e7; }
    h.x = at.x; h.y = at.y; g.step(1 / 60, { ...noInput(), attack: true });
    for (const e of g.events as GameEvent[]) { if (e.k === "hit") done += e.n; if ((e as { k: string }).k === "big") big++; } g.events = [];
  }
  return { rate: done / SECONDS / g.sheet.damage, big: big / SECONDS * 60 };
}
console.log("type        one    with  | group  with  | big moments a minute");
for (const w of WEAPONS) { const a = trial(w.id, 1, true), b = trial(w.id, 1, false), c = trial(w.id, 6, true), d = trial(w.id, 6, false), more = (x: number, y: number) => `+${Math.round((x / y - 1) * 100)}%`.padStart(6); console.log(`${w.hero.slice(0, 4)} ${w.id.padEnd(9)} ${b.rate.toFixed(2)} ${more(b.rate, a.rate)} | ${d.rate.toFixed(2).padStart(5)} ${more(d.rate, c.rate)} | ${b.big.toFixed(0)} ${d.big.toFixed(0)}`); }
