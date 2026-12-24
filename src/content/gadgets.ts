/** Hand-made tools a hero carries, up to three at a time. Found on the road; each works again after a while. Never change an id: saves use them. */
export type GadgetId = "pepper" | "net" | "rope" | "skin" | "shield" | "barrel" | "wind" | "whetstone" | "sand" | "firework" | "oil" | "plates" | "kettle" | "coffee" | "flag" | "catapult";
export interface Gadget { id: GadgetId; name: string; ar: string; tr: string; color: string; /** Seconds until it works again. */ wait: number; /** Thrown at a place or a raider at most this far away; 0 works around the hero. */ range: number; /** What it does with this strength (1 at level 1). */ info: (k: number) => string }
const p = (n: number) => `${Math.round(n * 100)}%`;
/** Numbers of the gadgets. Damage is a part of the damage of the hero. */
export const TOOL = { pepper: 2.4, pepperBurn: 0.35, net: 0.4, netTime: 2, rope: 0.7, skin: 0.28, shield: 2, barrel: 2.2, fan: 0.8, whetstone: 3.5, sand: 0.18, sandTime: 5,
  /** Fireworks: the rocket, and each of the sparks that fall around it. */ rocket: 1.7, spark: 0.8, sparks: 6, sparkFar: 1.9,
  /** Pepper oil: more damage, and the part of each hit that burns on. */ oil: 0.4, oilBurn: 0.3, oilTime: 8,
  /** Iron plates: less hurt, and what comes back to the raider. */ plates: 0.35, platesBack: 0.6, platesTime: 7,
  /** Soup kettle: health in a second for everyone near. */ kettle: 0.06, kettleTime: 8, kettleNear: 2.6,
  /** Coffee pot: faster walking and attacks. */ coffee: 0.35, coffeeTime: 7,
  /** Red flag: seconds, how far away raiders see it, and how much harder they are hit close to it. */ flag: 5, flagFar: 7, flagNear: 2.5, flagHit: 0.3,
  /** Catapult: one stone, seconds between two, how long it stands and how far it throws. */ stone: 1, stoneEvery: 1.2, catapultTime: 8, catapultFar: 7.5 } as const;
export const GADGETS: Gadget[] = [
  { id: "pepper", name: "Pepper pot", ar: "جَرَّة الْفُلْفُل", tr: "jarrat al-fulful", color: "#e2573a", wait: 14, range: 7, info: k => `Bursts where it lands for ${p(TOOL.pepper * k)} damage and leaves the ground hot` },
  { id: "net", name: "Fishing net", ar: "شَبَكَة", tr: "shabakah", color: "#4d9bb8", wait: 16, range: 7, info: k => `Holds everyone under it for ${(TOOL.netTime * (0.8 + k * 0.2)).toFixed(1)} seconds` },
  { id: "rope", name: "Grapple rope", ar: "حَبْل", tr: "ḥabl", color: "#b98a4a", wait: 13, range: 0, info: k => `Pulls all raiders around you close, for ${p(TOOL.rope * k)} damage` },
  { id: "skin", name: "Water skin", ar: "قِرْبَة", tr: "qirbah", color: "#5fc9ef", wait: 28, range: 0, info: k => `You, your companions and friends nearby get ${p(TOOL.skin * k)} health back` },
  { id: "shield", name: "Round shield", ar: "تُرْس", tr: "turs", color: "#8fa6b5", wait: 20, range: 0, info: k => `Nothing can hurt you for ${(TOOL.shield * k).toFixed(1)} seconds` },
  { id: "barrel", name: "Rolling barrel", ar: "بَرْمِيل", tr: "barmīl", color: "#a5682e", wait: 12, range: 7, info: k => `Rolls through everyone in its way for ${p(TOOL.barrel * k)} damage and pushes them aside` },
  { id: "wind", name: "Wind fan", ar: "مِرْوَحَة", tr: "mirwaḥah", color: "#8fd66f", wait: 13, range: 0, info: k => `Blows raiders and everything they throw away from you, for ${p(TOOL.fan * k)} damage` },
  { id: "whetstone", name: "Whetstone", ar: "مِسَنّ", tr: "misann", color: "#f2c14e", wait: 22, range: 0, info: k => `Every hit is critical for ${(TOOL.whetstone * k).toFixed(1)} seconds` },
  { id: "sand", name: "Sack of sand", ar: "كِيس رَمْل", tr: "kīs raml", color: "#d9b25f", wait: 18, range: 7, info: k => `A cloud of sand slows raiders by half for ${TOOL.sandTime} seconds and hurts them` },
  { id: "firework", name: "Fireworks", ar: "أَلْعَاب نَارِيَّة", tr: "alʿāb nāriyyah", color: "#d9488f", wait: 17, range: 8, info: k => `A rocket bursts for ${p(TOOL.rocket * k)} damage, then ${TOOL.sparks} sparks burst around it for ${p(TOOL.spark * k)} each and stun` },
  { id: "oil", name: "Pepper oil", ar: "زَيْت الْفُلْفُل", tr: "zayt al-fulful", color: "#f07a2a", wait: 26, range: 0, info: k => `For ${TOOL.oilTime} seconds you hit ${p(TOOL.oil * k)} harder and everything you hit burns` },
  { id: "plates", name: "Iron plates", ar: "صَفَائِح حَدِيد", tr: "ṣafāʾiḥ ḥadīd", color: "#6f7f92", wait: 26, range: 0, info: k => `For ${TOOL.platesTime} seconds hits hurt you ${p(TOOL.plates * k)} less, and whoever hits you takes ${p(TOOL.platesBack * k)} damage` },
  { id: "kettle", name: "Soup kettle", ar: "قِدْر الْحَسَاء", tr: "qidr al-ḥasāʾ", color: "#5c9e42", wait: 38, range: 0, info: k => `Stands on the ground for ${TOOL.kettleTime} seconds. Everyone near it gets ${(TOOL.kettle * k * 100).toFixed(1)}% health back every second` },
  { id: "coffee", name: "Coffee pot", ar: "دَلَّة الْقَهْوَة", tr: "dallat al-qahwah", color: "#8a5a34", wait: 24, range: 0, info: k => `For ${TOOL.coffeeTime} seconds you walk and attack ${p(TOOL.coffee * k)} faster` },
  { id: "flag", name: "Red flag", ar: "رَايَة حَمْرَاء", tr: "rāyah ḥamrāʾ", color: "#c8372f", wait: 24, range: 7, info: k => `Raiders nearby run to it and strike it instead of you for ${(TOOL.flag * k).toFixed(1)} seconds. They do not look out then: every hit does ${p(TOOL.flagHit)} more. Leaders do not fall for it` },
  { id: "catapult", name: "Small catapult", ar: "مَنْجَنِيق", tr: "manjanīq", color: "#3f7f86", wait: 28, range: 4, info: k => `Stands for ${TOOL.catapultTime} seconds and throws stones by itself, ${p(TOOL.stone * k)} damage each` },
];
export const GADGET = Object.fromEntries(GADGETS.map(g => [g.id, g])) as Record<GadgetId, Gadget>;
/** Finds needed in all for each level: the first one, then one, two, three and four more. */
export const GADGET_STEPS = [1, 2, 4, 7, 11];
/** Hero levels at which a place for a gadget opens. */
export const TOOL_PLACES = [1, 8, 16];
