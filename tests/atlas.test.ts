import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { buildMap } from "../src/core/map";
import { fit, look } from "../src/render/atlas";
import { sx, sy } from "../src/render/iso";

describe("the large map", () => {
  it("shows all land that was seen, on every map and in every window", () => {
    for (const s of STAGES) for (const [w, h] of [[330, 560], [600, 250], [1060, 600]] as const) {
      const m = buildMap(s), seen = new Uint8Array(m.tiles.length); for (const r of m.rooms) look(m, seen, r); const v = fit(m, seen, w, h, 24, 0.2), far = [0, 0];
      for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) if (seen[y * m.width + x] && m.tiles[y * m.width + x]) { far[0] = Math.max(far[0]!, Math.abs((sx(x + 0.5, y + 0.5) - v.x) * v.k)); far[1] = Math.max(far[1]!, Math.abs((sy(x + 0.5, y + 0.5) - v.y) * v.k)); }
      expect(far[0]).toBeLessThanOrEqual(w / 2 - 24); expect(far[1]).toBeLessThanOrEqual(h / 2 - 24);
    }
  });
  it("does not make a small place larger than wanted, and starts at the hero", () => { const m = buildMap(STAGES[0]!), seen = new Uint8Array(m.tiles.length); expect(fit(m, seen, 1000, 600, 24, 0.2)).toMatchObject({ k: 0.2, x: sx(m.start.x, m.start.y) }); look(m, seen, m.start); expect(fit(m, seen, 4000, 3000, 24, 0.2).k).toBe(0.2); });
  it("only what is close to a hero counts as seen", () => { const m = buildMap(STAGES[3]!), seen = new Uint8Array(m.tiles.length); look(m, seen, m.start); const at = (x: number, y: number) => seen[Math.floor(y) * m.width + Math.floor(x)]; expect(at(m.start.x, m.start.y)).toBe(1); expect(at(m.exit.x, m.exit.y)).toBe(0); });
});
