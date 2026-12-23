/** Every number that decides how hard and how rewarding the game is. After a change: npm run balance. */
export const BALANCE = {
  /** Foes and gear grow by this factor per level. */
  growth: 1.105,
  foeHealth: 63, foeDamage: 50, bossHealth: 5200, bossDamage: 51,
  /** Heroes also grow by levels, points and extra values; foes keep up with this much more per level. */
  foeHealthMore: 0.041, bossHealthMore: 0.064, foeDamageMore: 0.006,
  /** The first map teaches the game. */
  firstMapDamage: 0.38,
  weaponDamage: 9, gearHealth: 8.2, gearArmor: 5.8,
  heroHealthPerLevel: 0.06, heroDamagePerLevel: 0.03,
  /** armor / (armor + this × growth) is taken off every hit, at most armorMax. */
  armorHalf: 75, armorMax: 0.7,
  vigorMax: 100, vigorPerSecond: 5, vigorPerHit: 7,
  dodgeTime: 0.32, dodgeSpeed: 13, dodgeCharges: 2, dodgeRecharge: 2.4,
  /** So many raiders may strike at the same moment; half a raider more with every region. */
  strikers: 3.5,
  potions: 3, potionHeal: 0.4, potionCooldown: 5,
  /** After each loss on the same map the next try starts with one more potion, up to this many. */
  mercyPotions: 3,
  eliteHealth: 3.6, eliteDamage: 1.35, championChance: 0.16,
  xpBase: 10, xpPerLevel: 2, levelMax: 50,
  dropFoe: 0.115, dropElite: 1, dropBoss: 5, goldFoe: 0.45,
  /** Difficulty tiers after the story: foe levels added, and better loot. */
  tierLevels: [0, 30, 60], tierLoot: [1, 1.6, 2.4],
  upgradeStep: 0.08, upgradeMax: 10,
  /** Price of a companion of the first region. Captains bring one along this often. */
  hireGold: 160, captainUnit: 0.25,
} as const;
export const growth = (level: number) => BALANCE.growth ** (level - 1);
/** Playing together. */
export const PARTY = {
  max: 6,
  /** For every player after the first: part of the health and damage of raiders that is added. */
  foeHealth: 0.55, bossHealth: 0.75, foeDamage: 0.04,
  /** Companions per player, for 1, 2, 3 and more players: a full party has 6 heroes and 6 companions. */
  companions: [3, 2, 1],
  /** Knocked out: gets up alone after downTime, or sooner with a friend within helpNear for helpTime. */
  downTime: 20, helpTime: 3, helpNear: 1.7,
  /** Part of the guide's aid that friends get. */
  aidShare: 0.7,
  /** Friends below the level of a map find loot of at most this many levels above their own. */
  lootAhead: 3,
  /** Seconds to answer at a word chest, and until everyone leaves through the gate. */
  wordTime: 25, gateTime: 12,
} as const;
