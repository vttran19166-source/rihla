/** Every number that decides how hard and how rewarding the game is. After a change: npm run balance. */
/** Weapons that are hard to get: the chance the first time, how much every time without it adds, and what a star of a challenge adds as a part of the whole. On average 9 times without a challenge. least: the rarity it has at least. */
export const HUNT = { first: 0.03, more: 0.015, star: 0.15, least: 3 } as const;
/** Harder play brings rare weapons of later maps to earlier ones: see earlyOn in content/weapons.ts. ahead: how many levels further one step looks (a region). stars: what a challenge needs for one step and for two; Hard counts as one step, Master as two. hard: on top of the levels, raiders (not leaders) have so many times the health and damage for every step that comes from stars. part: of the weapons found then. */
export const EARLY = { ahead: 6, stars: [4, 8], steps: 2, hard: 1.4, part: 0.25 } as const;
/** How many times the rooms of a map a challenge brings: below the first number of stars in EARLY, from it on, and from the second on. */
export const ROOMIER = [1, 1.2, 1.35] as const;
/** The big moments of weapons, see core/moments.ts. Damage is what comes on top, as a part of the attack (or of the damage of the hero, where it hits around); seconds for times. */
export const BIG = {
  /** Until a filled one is lost, and between two of those that need no filling. */ stays: 8, again: 2.5,
  frenzy: 3.5, twin: 0.5, needle: 0.7, great: 1.2, whirl: 2, axe: 0.5, pick: 1.5, pickAround: 1.3, ram: 0.7,
  spear: 0.9, shieldTime: 8, mace: 1.6, tower: 1, towerShell: 0.12,
  crossbow: 0.4, splinter: 0.22, greatbow: 2, daggers: 0.7, knives: 3, buckler: 1.2, longknife: 1.1, hot: 4, hotGround: 0.12, hotSpark: 0.35, storm: 1.1,
} as const;
/** The types of weapon that leave something behind or fly a way of their own. Seconds, steps, and parts of the damage. */
export const ARM = {
  /** How long a high arrow and a thrown trap are in the air. */ skyTime: 0.55, trapTime: 0.3, trapLife: 12, traps: 6, trapHold: 0.9,
  /** Light of the lantern. */ light: 2.2, lightTime: 4, lightBurn: 0.07, harbor: 0.02,
  /** Jumps of the shield, how far, and the most rind it gives. */ jumps: 3, longJumps: 6, jumpFar: 4.5, catch: 0.15,
  /** Darts: how many count, and for how long. */ darts: 5, dartTime: 5,
  /** The crack of the pillar: places, and steps between them. */ cracks: 4, crackStep: 1.5,
} as const;
export const BALANCE = {
  /** Foes and gear grow by this factor per level. */
  growth: 1.105,
  foeHealth: 86, foeDamage: 75, bossHealth: 7200, bossDamage: 70,
  /** Heroes also grow by levels, points and extra values; foes keep up with this much more per level. */
  foeHealthMore: 0.036, bossHealthMore: 0.055, foeDamageMore: 0.006,
  /** The first map teaches the game. */
  firstMapDamage: 0.34,
  weaponDamage: 9, gearHealth: 8.2, gearArmor: 5.8,
  heroHealthPerLevel: 0.06, heroDamagePerLevel: 0.03,
  /** armor / (armor + this × growth) is taken off every hit, at most armorMax. */
  armorHalf: 75, armorMax: 0.7,
  /** Stamina (called vigor in the code): skills and dodging use it, basic hits give a little back. */
  vigorMax: 100, vigorPerSecond: 5, vigorPerHit: 6, dodgeCost: 12, staminaPotion: 60, staminaTime: 8,
  /** Food: for so many seconds, so much more damage or less hurt. */
  foodTime: 15, foodPower: 0.3, foodGuard: 0.3,
  dodgeTime: 0.32, dodgeSpeed: 13, dodgeCharges: 2, dodgeRecharge: 2.4, /** Seconds that a dodge pressed too early is kept. */ dodgeKeep: 0.25,
  /** So many raiders may strike at the same moment; half a raider more with every region. */
  strikers: 4,
  potionHeal: 0.4, potionCooldown: 5,
  /** After each loss on the same map the next try starts with one more potion, up to this many. */
  mercyPotions: 3,
  /** Walking speed in a puddle of juice. */ juice: 0.55,
  eliteHealth: 3.6, eliteDamage: 1.35, championChance: 0.16,
  /** Traps on the ground and raiders that wait in hiding: part of the damage of a raider's hit, and seconds between two times. */
  trapDamage: 0.75, trapEvery: 3.4,
  /** Part of all raiders that has to go before the gate of a road map opens. */
  roadPart: 0.65,
  /** A raider that runs away with a sack: health, speed, seconds until it is gone, and how often it or a leader has a gadget. */
  sackHealth: 2.4, sackSpeed: 3.7, sackTime: 24, gadgetSack: 0.75, gadgetBoss: 0.75,
  /** A keg of pepper, as a part of the hit of a raider. */
  kegDamage: 1.1,
  /** Uses of a skill for each step of practice; every step adds damage and takes off waiting time. */
  practice: [40, 130, 300, 600, 1000], practicePower: 0.06, practiceHaste: 0.04,
  /** Equipment gets worn: for every map won and lost, in percent. Up to wearFree nothing happens, then the main values drop to wearLeast. */
  wearWon: 4, wearLost: 12, wearFree: 50, wearLeast: 0.6,
  /** How far above the hero the level of an item may be. */
  wearAhead: 1,
  /** Places in the bag at the start; more can be bought. */
  bagStart: 24, bagStep: 6, bagGold: 220,
  /** Herbs: how often raiders and jars have some. */
  herbFoe: 0.09, herbJar: 0.35,
  /** So much slower levels come than one for every map: the road asks for work on older maps. */
  xpSlow: 2.85,
  /** The maps are long: an ordinary raider on the way gives so much of the experience, gold and finds of one in a wave. */
  longRoad: 0.8,
  xpBase: 10, xpPerLevel: 2, levelMax: 50,
  /** On a map with rare types of weapon: this part of its weapons is of those types, and one for the own class comes so many times as often as another. */ placeWeapon: 0.5, placeGarb: 0.28, placeOwn: 3,
  dropFoe: 0.115, dropElite: 1, dropBoss: 5, goldFoe: 0.45,
  /** Difficulty tiers after the story: foe levels added, and better loot. */
  tierLevels: [0, 30, 60], tierLoot: [1, 1.6, 2.4],
  upgradeStep: 0.08, upgradeMax: 10,
  /** Price of a companion of the first region. Captains bring one along this often. */
  hireGold: 160, captainUnit: 0.25,
} as const;
export const growth = (level: number) => BALANCE.growth ** (level - 1);
/** Everyone fell in front of a leader: right answers for each player, which count together, health potions they have then at least, and seconds nothing can hurt them. */
export const COMEBACK = { words: 10, potions: 1, safe: 3 } as const;
/** Regions that are harder than their level says, on the first journey. */
export interface Land { /** Health and damage of raiders, not of leaders. */ health: number; damage: number; /** Part of the experience. */ xp: number; /** Hero level asked for, above the level of the map: the same for every map of the region. */ need?: number }
const PLAIN: Land = { health: 1, damage: 1, xp: 1 };
const LANDS: Record<number, Land> = { 1: { health: 1.34, damage: 1.36, xp: 0.36, need: 3 }, 2: { health: 1.48, damage: 1.42, xp: 0.36, need: 3 } };
export const landOf = (act: number | undefined, tier: number): Land => (tier || act === undefined ? PLAIN : LANDS[act] ?? PLAIN);
/** The dungeon of the day. rooms: how many; tries: on one day; after: so many maps of the story have to be beaten first; level: that of the raiders for a hero of this level, about as far behind as in the story, and further for a hero with few skills; gold: for every level, the first time on a day. */
export const DAILY = { rooms: 20, tries: 5, after: 3, level: (hero: number) => Math.max(2, Math.round(Math.min(hero * 0.75, hero * 0.95 - 3.5))), gold: 30 } as const;
/** The endless dungeon: the same for everyone, so how hard a floor is follows from its number alone. xp: part of the experience of an ordinary map. Everything else about it is in content/deep.ts. */
export const DEEP_LAND: Land = { health: 1, damage: 1, xp: 0.22 };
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
  aidShare: 0.7, /** How far they reach friends. */ aidFar: 4.5,
  /** Friends below the level of a map find loot of at most this many levels above their own. */
  lootAhead: 3,
  /** Items of one player that can lie on the ground for the others. */
  gifts: 12,
  /** Seconds for the word of a chest, or without an answer when everyone is down, and until everyone leaves through the gate. */
  wordTime: 60, /** The same for the gatekeeper, from one right answer to the next; his rule has to be read first. */ lessonTime: 150, /** Friends this close are asked along. */ lessonNear: 12, gateTime: 20,
} as const;
/** A leader who can only be hurt after a trick in Arabic, see core/lure.ts. Damage as a part of a hit; seconds for times. */
export const LURE = {
  /** What gets through his skin, and while he sits in the pit. */ hard: 0.12, soft: 2.6, stuck: 7,
  /** How long he waits for an answer, and how many attacks come before he asks again: normally, and after a mistake. */ ask: 9, moves: 3, soon: 1,
  /** He runs after whoever answered: for so long, this fast, and stomps when he is this close. */ follow: 14, speed: 3.6, near: 1.9,
  /** A wrong sentence: so much more damage and speed each time, at most so many times, and each fades after so long. */ might: 0.12, haste: 0.06, most: 3, fades: 20,
  /** How close he has to come to the middle of a pit, and to the middle of running water. */ pit: 0.95, stream: 0.85,
  /** The Citrus Bandit King: seconds of warning before he charges at the thing, steps a second, and the part of his damage for whoever stands in the way. */ aim: 1.3, rush: 14, crash: 1.3,
  /** The camel: steps a second, and how close it has to be to pour. */ walk: 4.6, pour: 4,
} as const;
/** Raiders that ask for friends, see core/team.ts. Seconds, steps, and parts of the full health or of a hit. */
export const TEAM = {
  /** How many groups have one: alone, and with friends. */ alone: 0.16, shared: 0.5, /** Alone, half as many below this level. */ early: 13,
  /** Whoever the Heavy Swordsman hits goes for him, when friends are there. */ taunt: 3,
  /** Lime: how much harder it hits an Archer, a Support or an Assassin, from how far it picks someone, how long a friend's hit stops it, and until that works again. */ huntHurt: 1.4, huntFar: 14, caught: 0.9, caughtWait: 4,
  /** It waits behind the others first, then leaps: how far, how long that is shown, and the pause. */ leapFirst: 1.6, leapFar: 8.5, leapTime: 0.6, leapWait: 4.5,
  /** Cherries: until the other one is up again, and with how much health. */ rise: 3.5, risePart: 0.6,
  /** Garlic: how far, how much, how long it takes, and the pause. */ mendFar: 6, mend: 0.22, mendTime: 1.3, mendWait: 3.2,
  /** Turnip: how far, and what still gets through to the others. */ keepFar: 3.6, keepPart: 0.3,
  /** Zucchini: warning, length of the rope, how long it holds, own hits that tear it, what it hurts, and the pause. */ grabTime: 0.7, grabFar: 6.5, hold: 3.5, tear: 3, holdHurt: 0.35, grabWait: 8,
  /** Poison never takes the last of the health. */ poison: 6, poisonPart: 0.03, poisonLeast: 0.12,
  /** Tears: how far one still sees. */ dark: 5, darkSee: 3.2,
  /** A friend this close cures: everything but the rope passes so many times faster. */ helpNear: 2.6, helpFast: 3,
  /** Syrup: reach, how long, what a basic hit takes off, and the pause. */ syrupFar: 6.5, sticky: 6, shake: 0.7, syrupWait: 5,
  /** Green Tomato: how far it throws, and the pause. */ venomFar: 7, venomWait: 5,
  /** What is thrown: how wide it splashes, how long it is shown first, and how long it stays. */ splash: 1.4, /** The cloud of the Red Onion. */ cloud: 1.9, splashTime: 0.9, splashLife: 2.5,
} as const;
