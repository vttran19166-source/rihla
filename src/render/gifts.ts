import type { PowerId } from "../content/items";
import type { FoeState } from "../core/game";
import type { Player } from "../core/player";

/** How the abilities of weapons look in a fight. No screen code here, so a test can go through all of them. */
export type Bit = "drop" | "flake" | "ember" | "bolt" | "streak" | "leaf" | "seed" | "shard" | "star" | "plus" | "ring" | "rind" | "knot" | "wave";
export interface GiftLook { /** What falls from the weapon and flies up at a hit. */ bit: Bit; color: string; /** How it leaves the weapon: falls, rises, or stays behind in the air. */ way: "fall" | "rise" | "hang" }
/** Every ability that can be on any weapon. No two share both the bit and the colour. */
export const GIFTS: Partial<Record<PowerId, GiftLook>> = {
  leech: { bit: "drop", color: "#ff4f74", way: "fall" }, cold: { bit: "flake", color: "#c4f1ff", way: "fall" }, embers: { bit: "ember", color: "#ff9a2e", way: "rise" }, chain: { bit: "bolt", color: "#9fe7ff", way: "hang" },
  rising: { bit: "streak", color: "#fff0a0", way: "hang" }, absorb: { bit: "rind", color: "#6cc24a", way: "fall" }, fist: { bit: "star", color: "#ffd84a", way: "hang" }, twice: { bit: "streak", color: "#ffffff", way: "hang" },
  net: { bit: "knot", color: "#e2bd7c", way: "fall" }, ripe: { bit: "drop", color: "#ffa62e", way: "fall" }, wave: { bit: "wave", color: "#7fd8ff", way: "hang" }, whirl: { bit: "ring", color: "#f3e2bd", way: "hang" },
  giant: { bit: "shard", color: "#ff8a3c", way: "fall" }, hunter: { bit: "shard", color: "#ff5a4a", way: "fall" }, duel: { bit: "shard", color: "#f4e7c4", way: "fall" }, crowd: { bit: "plus", color: "#ffb04a", way: "rise" },
  soft: { bit: "ring", color: "#ff8fc0", way: "hang" }, seeds: { bit: "seed", color: "#e8c060", way: "fall" }, calm: { bit: "leaf", color: "#a8dd72", way: "fall" }, hand: { bit: "star", color: "#c9a6ff", way: "rise" },
  nut: { bit: "seed", color: "#b98048", way: "fall" }, company: { bit: "plus", color: "#8fe07a", way: "rise" }, lungs: { bit: "wave", color: "#67e0cf", way: "rise" },
};
/** The abilities on the weapon of this player that have a look of their own. */
export const giftsOf = (p: Player & { look?: { gifts?: PowerId[] } }, mine: boolean): PowerId[] => { const w = p.save.worn.weapon; return (mine ? [w?.power, w?.power2] : p.look?.gifts ?? []).filter((g): g is PowerId => !!g && !!GIFTS[g]); };

/** How strongly the weapon shines: it gathers strength, or the next attack is the special one. 0 to 1. */
export function chargeOf(p: Player, gifts: PowerId[], time: number): { color: string; part: number } | null {
  const h = p.hero, on = p.stepTime > 0, waited = time - p.lastSwing, next = (n: number) => on && p.blows % n === n - 1, of = (id: PowerId, part: number) => ({ color: GIFTS[id]!.color, part }), has = (id: PowerId) => gifts.includes(id);
  if (h.focus > 0) return { color: "#ffd23f", part: 1 };
  if (has("hand") && p.ready > 0) return of("hand", 1);
  if (has("calm") && waited > 1.5) return of("calm", 1);
  if (has("net") && next(5)) return of("net", 1);
  if (has("whirl") && next(6)) return of("whirl", 1);
  if (has("seeds") && next(5)) return of("seeds", 1);
  if (has("wave") && on && h.combo % 4 === 3) return of("wave", 1);
  if (has("rising") && h.rising > 0) return of("rising", h.rising / 10);
  switch (p.arm.id) {
    case "long": return next(4) ? { color: "#ffd84a", part: 1 } : null;
    case "maul": case "dart": return next(3) ? { color: p.arm.id === "dart" ? "#e2bd7c" : "#ffb45c", part: 1 } : null;
    case "bow": return next(5) ? { color: "#fff0a0", part: 1 } : null;
    case "axe": return p.harvest ? { color: "#ff8a3c", part: p.harvest / 5 } : null;
    case "flail": return on && p.swing ? { color: "#ff8a3c", part: Math.min(1, p.swing / 5) } : null;
    case "greatbow": return on && p.stance ? { color: "#ffe08a", part: p.stance / 4 } : null;
    case "cape": return p.aside > 0 ? { color: "#ff8a6a", part: 1 } : null;
    case "forge": return p.frenzy > 0 ? { color: "#ff7a2c", part: 1 } : p.load > 0 ? { color: "#ff8a3c", part: p.load * 0.6 } : null;
    case "sheath": return waited > 1 ? { color: "#e8f6ff", part: waited > 2 ? 1 : 0.55 } : null;
    default: return p.cheerTime > 0 ? { color: "#ffb84d", part: 0.7 } : null;
  }
}
/** Abilities that only count against some raiders show when they do. */
export const counts = (id: PowerId, p: Player, f: FoeState) => id === "giant" ? !!(f.boss || f.captain || f.trait) : id === "hunter" ? f.health < f.max / 3 : id === "nut" ? f.guard > 0 : id === "duel" || id === "crowd" ? p.press > 1 : false;
