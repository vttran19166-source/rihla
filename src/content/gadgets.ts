/** Hand-made tools a hero carries, up to three at a time. Found on the road; each works again after a while. Never change an id: saves use them. */
export type GadgetId = "pepper" | "net" | "rope" | "skin" | "shield" | "barrel" | "wind" | "whetstone" | "sand";
export interface Gadget { id: GadgetId; name: string; ar: string; tr: string; color: string; /** Seconds until it works again. */ wait: number; /** Thrown at a place or a raider at most this far away; 0 works around the hero. */ range: number; /** What it does with this strength (1 at level 1). */ info: (k: number) => string }
const p = (n: number) => `${Math.round(n * 100)}%`;
/** Numbers of the gadgets. Damage is a part of the damage of the hero. */
export const TOOL = { pepper: 2.4, pepperBurn: 0.35, net: 0.4, netTime: 2, rope: 0.7, skin: 0.28, shield: 2, barrel: 2.2, fan: 0.8, whetstone: 3.5, sand: 0.18, sandTime: 5 } as const;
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
];
export const GADGET = Object.fromEntries(GADGETS.map(g => [g.id, g])) as Record<GadgetId, Gadget>;
/** Finds needed in all for each level: the first one, then one, two, three and four more. */
export const GADGET_STEPS = [1, 2, 4, 7, 11];
/** Hero levels at which a place for a gadget opens. */
export const TOOL_PLACES = [1, 8, 16];
