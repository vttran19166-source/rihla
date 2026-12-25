/** How deep a bot gets in the endless dungeon at each point of the story. Usage: npx tsx tools/deep.ts [hero] [tries] */
import { HEROES, type HeroId } from "../src/content/heroes";
import { startsOf } from "../src/core/deep";
import { heroOf, newProfile, readProfile } from "../src/core/profile";
import { beat, dive, play, STAGES } from "./bot";

const only = process.argv[2] as HeroId | undefined, tries = Number(process.argv[3] ?? 3), skill = 0.6, mid = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1]!;
for (const { id } of HEROES) {
  if (only && id !== only) continue; const p = newProfile(); p.hero = id; console.log(`\n${id}: after map, level, where it starts, floors lost at, minutes, XP a minute there and on the last map`);
  for (const s of STAGES) {
    beat(s, p, skill); if (s.index % 3 !== 2) continue; const copy = () => readProfile(JSON.parse(JSON.stringify(p))), from = startsOf(p).at(-1)!, all = Array.from({ length: tries }, (_, n) => dive(copy(), skill, 50 + n * 1000, from));
    const time = all.map(l => l.reduce((t, f) => t + f.time, 0) / 60), xp = all.map((l, i) => l.reduce((t, f) => t + f.xp, 0) / time[i]!), q = copy(), a = heroOf(q), before = a.xp, lv = a.level, r = play(s, q, skill, 77);
    console.log(`${String(s.level).padStart(2)} L${heroOf(p).level} from ${from}: ${all.map(l => l.at(-1)!.floor).join(" ")} (${mid(time).toFixed(1)} min, ${mid(all.flat().filter(f => f.won).map(f => f.time)).toFixed(0)} s a floor, finds ${mid(all.map(l => l.reduce((t, f) => t + f.found, 0)))}) xp ${mid(xp).toFixed(0)} / ${a.level === lv ? ((a.xp - before) / (r.time / 60)).toFixed(0) : "level"}, map ${(r.time / 60).toFixed(1)} min, finds ${r.found}`);
  }
}
