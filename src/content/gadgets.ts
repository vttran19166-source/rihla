/** Hand-made tools. A hero takes one along to a map. Found on the road; using one costs stamina, and it works again after a while. Never change an id: saves use them. */
export type GadgetId = "pepper" | "net" | "rope" | "skin" | "shield" | "barrel" | "wind" | "whetstone" | "sand" | "firework" | "oil" | "plates" | "kettle" | "coffee" | "flag" | "catapult" | "boots" | "bush" | "hive" | "whistle";
export interface Gadget { id: GadgetId; name: string; ar: string; tr: string; color: string; /** Seconds until it works again. */ wait: number; /** Stamina it takes. */ cost: number; /** Thrown at a place or a raider at most this far away; 0 works around the hero. */ range: number; /** What it does with this strength (1 at level 1). */ info: (k: number) => string }
const p = (n: number) => `${Math.round(n * 100)}%`;
/** Numbers of the gadgets. Damage is a part of the damage of the hero. */
export const TOOL = { pepper: 3.4, pepperBurn: 0.5, net: 0.6, netTime: 3, rope: 1.2, skin: 0.4, shield: 3, barrel: 3.2, fan: 1.2, whetstone: 6, sand: 0.28, sandTime: 7,
  /** Fireworks: the rocket, and each of the sparks that fall around it. */ rocket: 2.4, spark: 1.1, sparks: 6, sparkFar: 1.9,
  /** Pepper oil: more damage, and the part of each hit that burns on. */ oil: 0.5, oilBurn: 0.4, oilTime: 10,
  /** Iron plates: less hurt, and what comes back to the raider. */ plates: 0.45, platesBack: 0.9, platesTime: 10,
  /** Soup kettle: health in a second for everyone near. */ kettle: 0.07, kettleTime: 9, kettleNear: 2.8,
  /** Coffee pot: faster attacks; skills take no stamina. */ coffee: 0.45, coffeeTime: 9,
  /** Red flag: seconds, how far away raiders see it, and how much harder they are hit close to it. */ flag: 6, flagFar: 7, flagNear: 2.5, flagHit: 0.4,
  /** Catapult: one stone, seconds between two, how long it stands and how far it throws. */ stone: 1.4, stoneEvery: 1.2, catapultTime: 11, catapultFar: 7.5,
  /** Running boots: faster walking, seconds, and what a raider takes who is run over, once every so many seconds. */ boots: 1.1, bootsTime: 6, trample: 1.1, trampleEvery: 1.5,
  /** Bush disguise: seconds at most, and how much harder the first hit out of it is. */ bush: 6, bushHit: 2,
  /** Bee hive: seconds, damage of a sting, how many raiders are stung at once, how far the bees fly, and how much they slow. */ hiveTime: 11, sting: 0.42, stung: 3, hiveFar: 5, stingSlow: 0.3,
  /** Whistle: how long the friend stays. */ friend: 18 } as const;
export const GADGETS: Gadget[] = [
  { id: "pepper", name: "Pepper pot", ar: "جَرَّةُ الْفُلْفُل", tr: "jarratu l-fulful", color: "#e2573a", wait: 28, cost: 35, range: 7, info: k => `Bursts where it lands for ${p(TOOL.pepper * k)} damage and leaves the ground hot` },
  { id: "net", name: "Fishing net", ar: "شَبَكَة", tr: "shabakah", color: "#4d9bb8", wait: 34, cost: 35, range: 7, info: k => `Holds everyone under it for ${(TOOL.netTime * (0.8 + k * 0.2)).toFixed(1)} seconds` },
  { id: "rope", name: "Grapple rope", ar: "حَبْل", tr: "ḥabl", color: "#b98a4a", wait: 28, cost: 30, range: 0, info: k => `Pulls all raiders around you close, for ${p(TOOL.rope * k)} damage` },
  { id: "skin", name: "Water skin", ar: "قِرْبَة", tr: "qirbah", color: "#5fc9ef", wait: 50, cost: 40, range: 0, info: k => `You, your companions and friends nearby get ${p(TOOL.skin * k)} health back` },
  { id: "shield", name: "Round shield", ar: "تُرْس", tr: "turs", color: "#8fa6b5", wait: 42, cost: 40, range: 0, info: k => `Nothing can hurt you for ${(TOOL.shield * k).toFixed(1)} seconds` },
  { id: "barrel", name: "Rolling barrel", ar: "بَرْمِيل", tr: "barmīl", color: "#a5682e", wait: 26, cost: 35, range: 7, info: k => `Rolls through everyone in its way for ${p(TOOL.barrel * k)} damage and pushes them aside` },
  { id: "wind", name: "Wind fan", ar: "مِرْوَحَة", tr: "mirwaḥah", color: "#8fd66f", wait: 28, cost: 30, range: 0, info: k => `Blows raiders and everything they throw away from you, for ${p(TOOL.fan * k)} damage` },
  { id: "whetstone", name: "Whetstone", ar: "مِسَنّ", tr: "misann", color: "#f2c14e", wait: 42, cost: 40, range: 0, info: k => `Every hit is critical for ${(TOOL.whetstone * k).toFixed(1)} seconds` },
  { id: "sand", name: "Sack of sand", ar: "كِيسُ رَمْل", tr: "kīsu raml", color: "#d9b25f", wait: 36, cost: 35, range: 7, info: k => `A cloud of sand slows raiders by half for ${TOOL.sandTime} seconds and hurts them` },
  { id: "firework", name: "Fireworks", ar: "أَلْعَابٌ نَارِيَّة", tr: "alʿābun nāriyyah", color: "#d9488f", wait: 36, cost: 45, range: 8, info: k => `A rocket bursts for ${p(TOOL.rocket * k)} damage, then ${TOOL.sparks} sparks burst around it for ${p(TOOL.spark * k)} each and stun` },
  { id: "oil", name: "Pepper oil", ar: "زَيْتُ الْفُلْفُل", tr: "zaytu l-fulful", color: "#f07a2a", wait: 45, cost: 40, range: 0, info: k => `For ${TOOL.oilTime} seconds you hit ${p(TOOL.oil * k)} harder and everything you hit burns` },
  { id: "plates", name: "Iron plates", ar: "صَفَائِحُ حَدِيد", tr: "ṣafāʾiḥu ḥadīd", color: "#6f7f92", wait: 45, cost: 40, range: 0, info: k => `For ${TOOL.platesTime} seconds hits hurt you ${p(TOOL.plates * k)} less, and whoever hits you takes ${p(TOOL.platesBack * k)} damage` },
  { id: "kettle", name: "Soup kettle", ar: "قِدْرُ الْحَسَاء", tr: "qidru l-ḥasāʾ", color: "#5c9e42", wait: 60, cost: 45, range: 0, info: k => `Stands on the ground for ${TOOL.kettleTime} seconds. Everyone near it gets ${(TOOL.kettle * k * 100).toFixed(1)}% health back every second` },
  { id: "coffee", name: "Coffee pot", ar: "دَلَّةُ الْقَهْوَة", tr: "dallatu l-qahwah", color: "#8a5a34", wait: 50, cost: 30, range: 0, info: k => `For ${TOOL.coffeeTime} seconds you attack ${p(TOOL.coffee * k)} faster, and skills take no stamina` },
  { id: "flag", name: "Red flag", ar: "رَايَةٌ حَمْرَاء", tr: "rāyatun ḥamrāʾ", color: "#c8372f", wait: 42, cost: 35, range: 7, info: k => `Raiders nearby run to it and strike it instead of you for ${(TOOL.flag * k).toFixed(1)} seconds. They do not look out then: every hit does ${p(TOOL.flagHit)} more. Leaders do not fall for it` },
  { id: "catapult", name: "Small catapult", ar: "مَنْجَنِيق", tr: "manjanīq", color: "#3f7f86", wait: 46, cost: 45, range: 4, info: k => `Stands for ${TOOL.catapultTime} seconds and throws stones by itself, ${p(TOOL.stone * k)} damage each` },
  { id: "boots", name: "Running boots", ar: "حِذَاءُ الْجَرْي", tr: "ḥidhāʾu l-jary", color: "#3f8fd2", wait: 34, cost: 30, range: 0, info: k => `For ${TOOL.bootsTime} seconds you run ${p(TOOL.boots * (0.9 + k * 0.1))} faster and knock over every raider in your way, for ${p(TOOL.trample * k)} damage` },
  { id: "bush", name: "Bush disguise", ar: "شُجَيْرَة", tr: "shujayrah", color: "#4c8f3c", wait: 40, cost: 35, range: 0, info: k => `Raiders lose you for ${(TOOL.bush * (0.8 + k * 0.2)).toFixed(1)} seconds. Your first hit ends it and does ${p(TOOL.bushHit * k)} more. Leaders are not fooled` },
  { id: "hive", name: "Bee hive", ar: "خَلِيَّةُ النَّحْل", tr: "khaliyyatu n-naḥl", color: "#e0a21e", wait: 44, cost: 40, range: 0, info: k => `Bees fly with you for ${TOOL.hiveTime} seconds. Twice a second they sting up to ${TOOL.stung} raiders for ${p(TOOL.sting * k)} damage and slow them` },
  { id: "whistle", name: "Whistle", ar: "صَفَّارَة", tr: "ṣaffārah", color: "#8a5cc2", wait: 60, cost: 50, range: 0, info: k => `A strong companion who is not in your team comes running and fights beside you for ${TOOL.friend} seconds. Every time it can be another one, with ${friendStars(k)} stars` },
];
/** Stars of the friend that comes when the whistle is blown: 2 at level 1, up to 5. */
export function friendStars(k: number) { return Math.min(5, 1 + Math.round((k - 1) / 0.2 + 1)); }
export const GADGET = Object.fromEntries(GADGETS.map(g => [g.id, g])) as Record<GadgetId, Gadget>;
/** Finds needed in all for each level: the first one, then one, two, three and four more. */
export const GADGET_STEPS = [1, 2, 4, 7, 11];
/** Hero levels at which a place for a gadget opens: one, from the start. */
export const TOOL_PLACES = [1];
