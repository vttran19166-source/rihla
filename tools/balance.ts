/** Plays the whole story with a bot, for each hero and three kinds of players. Usage: npm run balance [hero] */
import { HEROES, type HeroId } from "../src/content/heroes";
import { newProfile } from "../src/core/profile";
import { play, STAGES, tidy } from "./bot";

const only = process.argv[2] as HeroId | undefined, SKILLS = [0.35, 0.6, 0.85];
for (const hero of HEROES) {
  if (only && hero.id !== only) continue;
  console.log(`\n${hero.name}: tries until won / potions / seconds, for a slow, normal and quick player`);
  const runs = SKILLS.map(skill => {
    const p = newProfile(); p.hero = hero.id;
    return STAGES.map(stage => {
      let tries = 0, last;
      do { last = play(stage, p, skill, stage.index * 100 + tries + 1); tries++; tidy(p); } while (!last.won && tries < 8);
      return `${String(tries).padStart(2)} ${last.potions}p ${String(Math.round(last.time)).padStart(3)}s L${String(p.heroes[hero.id].level).padStart(2)}${last.won ? " " : "!"}`;
    });
  });
  STAGES.forEach((s, i) => console.log(`${String(s.level).padStart(2)} ${s.name.padEnd(20)} ${runs.map(r => r[i]).join("  |  ")}`));
}
