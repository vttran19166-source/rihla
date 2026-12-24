/** Plays the whole story with a bot, for each hero and three kinds of players. Usage: npm run balance [hero] */
import { HEROES, type HeroId } from "../src/content/heroes";
import { newProfile } from "../src/core/profile";
import { beat, STAGES } from "./bot";

const only = process.argv[2] as HeroId | undefined, SKILLS = [0.35, 0.6, 0.85];
for (const hero of HEROES) {
  if (only && hero.id !== only) continue;
  console.log(`\n${hero.name}: visits needed / of those lost / potions / seconds, level, for a slow, normal and quick player`);
  const days: number[] = [], runs = SKILLS.map(skill => {
    const p = newProfile(); p.hero = hero.id;
    const all = STAGES.map(stage => {
      const last = beat(stage, p, skill); if (process.env.GEAR && skill === 0.6) console.error(stage.level, "gold", p.gold, "herbs", p.herbs, "scrap", p.scrap, "bag", p.bag.length, "/", p.bagSize, JSON.stringify(p.stock), "practice", Object.values(p.heroes[hero.id].practice).join());
      return `${String(last.visits).padStart(2)}/${last.lost} ${last.potions}p ${String(Math.round(last.time)).padStart(3)}s L${String(p.heroes[hero.id].level).padStart(2)}${last.won ? " " : "!"}${last.comebacks ? `+${last.comebacks}` : ""}`;
    });
    days.push(p.plays.day + 1); return all;
  });
  console.log("days:", days.join(" "));
  STAGES.forEach((s, i) => console.log(`${String(s.level).padStart(2)} ${s.name.padEnd(20)} ${runs.map(r => r[i]).join("  |  ")}`));
}
