/** Plays the dungeon of the day with heroes from every part of the story, for a row of days. Usage: npx tsx tools/daily.ts [days] [hero] */
import { HEROES } from "../src/content/heroes";
import { dailySeed, dailyStage, dailyTwists } from "../src/core/daily";
import { heroOf, newProfile, readProfile } from "../src/core/profile";
import { beat, play, STAGES } from "./bot";

const DAYS = Number(process.argv[2] ?? 6), FROM = 20811, AT = [3, 6, 9, 12, 18, 24, 30], rows = new Map<number, { won: boolean; time: number; level: number; day: number; at: number; hero: string; xp: number }[]>(AT.map(n => [n, []]));
for (const { id } of HEROES) {
  if (process.argv[3] && id !== process.argv[3]) continue;
  const p = newProfile(); p.hero = id;
  for (const s of STAGES) {
    beat(s, p, 0.6); if (!rows.has(s.level)) continue;
    for (let day = FROM; day < FROM + DAYS; day++) {
      const q = readProfile(JSON.parse(JSON.stringify(p))), level = heroOf(q).level, r = play(dailyStage(day, level), q, 0.6, dailySeed(day), 1500, dailyTwists(day), day * 13 + s.level); rows.get(s.level)!.push({ won: r.won, time: r.time, level, day, at: s.level, hero: id, xp: heroOf(q).level + heroOf(q).xp / 1e6 - level });
    }
  }
}
const mid = (list: number[]) => [...list].sort((a, b) => a - b)[list.length >> 1] ?? 0, show = (name: string, list: { won: boolean; time: number }[]) => { const w = list.filter(r => r.won).map(r => r.time); console.log(`${name.padEnd(24)} won ${String(Math.round((100 * w.length) / list.length)).padStart(3)}%   fastest ${Math.round(Math.min(...w))}s  middle ${Math.round(mid(w))}s  slowest ${Math.round(Math.max(...w))}s`); };
for (const [n, list] of rows) show(`after map ${n}, level ${mid(list.map(r => r.level))}`, list);
const all = [...rows.values()].flat(); if (process.env.RAW) { console.log(JSON.stringify(all)); process.exit(); } for (const { id, name } of HEROES) if (all.some(r => r.hero === id)) show(name, all.filter(r => r.hero === id));
for (let day = FROM; day < FROM + DAYS; day++) { const s = dailyStage(day, 1); show(`${day} ${s.goal} act ${s.act}`, all.filter(r => r.day === day)); console.log(`   ${s.foes.join(", ")} · ${dailyTwists(day).join(", ")}`); }
