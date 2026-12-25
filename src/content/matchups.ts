import type { HeroId } from "./heroes";
/** The two classes that have the least trouble with each raider, measured in duels with tools/matchup.ts against what the class needs on average. Measure again after changing raiders or classes. */
export const GOOD: Record<string, [HeroId, HeroId]> = {
  tomato: ["assassin", "breaker"], blueberry: ["archer", "wanderer"], carrot: ["breaker", "guide"], eggplant: ["wanderer", "breaker"], pumpkin: ["archer", "assassin"],
  potato: ["assassin", "breaker"], pineapple: ["assassin", "archer"], melon: ["assassin", "wanderer"], sandgolem: ["breaker", "archer"], lemon: ["assassin", "archer"],
  orange: ["assassin", "wanderer"], radish: ["assassin", "archer"], onion: ["archer", "guide"], beet: ["wanderer", "breaker"], sweetpotato: ["archer", "assassin"],
  redgolem: ["guide", "archer"], chili: ["guide", "wanderer"], pepper: ["archer", "breaker"], corn: ["assassin", "breaker"], broccoli: ["breaker", "archer"],
  bluegolem: ["archer", "breaker"], coconut: ["archer", "assassin"], artichoke: ["wanderer", "breaker"], durian: ["assassin", "guide"], pumpkinknight: ["assassin", "archer"],
  darkgolem: ["archer", "breaker"], lime: ["assassin", "wanderer"], cherry: ["assassin", "archer"], greentomato: ["archer", "wanderer"], garlic: ["assassin", "wanderer"],
  zucchini: ["assassin", "archer"], turnip: ["breaker", "guide"], redonion: ["guide", "wanderer"], date: ["breaker", "assassin"],
};
