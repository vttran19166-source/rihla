/** Every number that decides how hard and how rewarding the game is. After a change: npm run balance. */
export const BALANCE = {
  /** Foes and gear grow by this factor per level. */
  growth: 1.105,
  foeHealth: 36, foeDamage: 16, bossHealth: 2600, bossDamage: 26,
  /** Heroes also grow by levels, points and extra values; foes keep up with this much more per level. */
  foeHealthMore: 0.1, bossHealthMore: 0.22, foeDamageMore: 0.075,
  /** The first map teaches the game. */
  firstMapDamage: 0.6,
  weaponDamage: 9, gearHealth: 8.2, gearArmor: 5.8,
  heroHealthPerLevel: 0.06, heroDamagePerLevel: 0.03,
  /** armor / (armor + this × growth) is taken off every hit, at most armorMax. */
  armorHalf: 75, armorMax: 0.7,
  vigorMax: 100, vigorPerSecond: 5, vigorPerHit: 7,
  dodgeTime: 0.32, dodgeSpeed: 13, dodgeCharges: 2, dodgeRecharge: 2.4,
  potions: 4, potionHeal: 0.45, potionCooldown: 3,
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
