import { describe, expect, it } from "vitest";
import { HEROES, type HeroId } from "../src/content/heroes";
import { STRENGTHS, strengthsOf, type StrengthId } from "../src/core/strengths";

const best = (k: StrengthId) => HEROES.filter(h => strengthsOf(h.id)[k] === 1).map(h => h.id);
describe("strengths on the start screen", () => {
  it("every bar is between a quarter and full, with one class on top", () => { for (const { id } of STRENGTHS) { expect(best(id)).toHaveLength(1); for (const h of HEROES) { const n = strengthsOf(h.id)[id]; expect(n).toBeGreaterThanOrEqual(0.25); expect(n).toBeLessThanOrEqual(1); } } });
  it("they say the same as the descriptions", () => { const top: Record<StrengthId, HeroId> = { health: "breaker", armor: "breaker", strength: "breaker", speed: "assassin", range: "archer", vigor: "assassin", companions: "guide" }; for (const { id } of STRENGTHS) expect(best(id)).toEqual([top[id]]); expect(strengthsOf("breaker").speed).toBe(0.25); expect(strengthsOf("archer").health).toBe(0.25); });
});
