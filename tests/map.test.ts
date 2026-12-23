import { describe, expect, it } from "vitest";
import { ACTS, STAGES } from "../src/content/acts";
import { FOES } from "../src/content/foes";
import { buildCamp, buildMap, flood, tileAt, walkable, type GameMap } from "../src/core/map";
import ART from "../src/content/art.json";

const reach = (m: GameMap) => { const d = flood(m, m.start); return (x: number, y: number) => d[Math.floor(y) * m.width + Math.floor(x)]! >= 0; };
describe("maps", () => {
  it("has five regions of six maps, and every raider and leader has a picture", () => {
    expect(STAGES).toHaveLength(30); expect(new Set(STAGES.map(s => s.id)).size).toBe(30);
    for (const a of ACTS) { expect(a.maps.at(-1)!.goal).toBe("boss"); expect(a.boss in ART).toBe(true); for (const f of a.foes) expect(FOES[f]!.art in ART).toBe(true); }
  });
  it.each(ACTS.map((a, i) => [a.name, i] as const))("everything on 1200 random maps can be reached: %s", (_, act) => {
    for (const s of STAGES.filter(s => s.act === act)) for (let seed = 0; seed < 40; seed++) {
      const m = buildMap(s, seed * 977 + s.index), ok = reach(m), where = `${s.name} ${seed}`;
      expect(walkable(tileAt(m, m.start.x, m.start.y)), where).toBe(true);
      if (![m.exit, m.arena, ...m.things, ...m.foes].every(t => ok(t.x, t.y))) throw new Error(`cannot be reached: ${where}`);
      const n = (t: string) => m.things.filter(x => x.type === t).length; expect(n("exit"), where).toBe(1); if (s.goal === "rescue") expect(n("cage"), where).toBe(3); if (s.goal === "hunt") expect(m.foes.filter(f => f.captain).length, where).toBe(3); if (s.goal === "boss") expect(m.foes.filter(f => f.boss).length, where).toBe(1);
    }
  }, 20_000);
  it("the same seed gives the same map, another seed another one", () => { const t = (n: number) => buildMap(STAGES[3]!, n).tiles.join(""); expect(t(5)).toBe(t(5)); expect(t(5)).not.toBe(t(6)); });
  it("everyone in the camp can be reached", () => { const m = buildCamp(), ok = reach(m); for (const t of m.things) expect(ok(t.x, t.y), t.type).toBe(true); });
});
