/** Special arrows of the Archer: made at the smith from what is found on the road, loaded before or in a fight, and gone when they are shot. Never change an id: saves use them. */
export type ArrowId = "pepper" | "lightning";
export interface Arrow { id: ArrowId; name: string; ar: string; tr: string; info: string; color: string; /** Hero level from which the smith makes them. */ level: number; /** How many can be taken to one map. */ carry: number; /** What a bundle costs. */ herbs: number; scrap: number; gold: number }
/** Numbers of the arrows. Damage is a part of the damage of the hero, whatever the weapon, and comes on top of the shot itself. */
export const TIP = {
  /** Seconds between two special arrows; the shots in between are plain ones, so quick and slow weapons get the same out of them. */ every: 0.5,
  burst: 0.9, burstWide: 1.6, burn: 0.3,
  jump: 0.75, jumps: 4, jumpFar: 4, stun: 0.5,
} as const;
/** Arrows in one bundle, and the most of one kind that fits in the store of the camp. */
export const BUNDLE = 6, ARROWS_MAX = 60;
export const ARROWS: Arrow[] = [
  { id: "pepper", name: "Pepper arrows", ar: "سِهَامُ الْفُلْفُل", tr: "sihāmu l-fulful", info: `Burst and burn: ${TIP.burst * 100}% damage all around`, color: "#e2573a", level: 3, carry: 18, herbs: 6, scrap: 0, gold: 12 },
  { id: "lightning", name: "Lightning arrows", ar: "سِهَامُ الْبَرْق", tr: "sihāmu l-barq", info: `Stun, and jump on to ${TIP.jumps} more raiders: ${TIP.jump * 100}% damage`, color: "#2f8fc4", level: 8, carry: 18, herbs: 0, scrap: 4, gold: 20 },
];
export const ARROW = Object.fromEntries(ARROWS.map(a => [a.id, a])) as Record<ArrowId, Arrow>;
/** Prices rise with the hero, because gold does too. */
export const arrowGold = (a: Arrow, level: number) => Math.round(a.gold * (1 + level * 0.35));
