import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import SHEET from "../src/content/art.json";
import ART from "../src/content/items-art.json";
import { BOSSES } from "../src/content/foes";
import { BASES, POWERS } from "../src/content/items";
import { STYLES } from "../src/content/styles";
import { WEAPONS } from "../src/content/weapons";
import { dressed } from "../src/core/look";
import { newProfile } from "../src/core/profile";
import type { Item } from "../src/core/items";

const art = ART as unknown as Record<string, number[]>;
describe("pictures of the items", () => {
  it("has one for every kind and style", () => {
    for (const set of ["curved", "long", "great", "maul", "axe", "spear", "mace", "sling", "dagger", "ring", "shield", "bow", "crossbow", "helmet", "torso", "glove", "shoulder", "cloak", "belt", "boots", "legs"]) for (let s = 0; s < STYLES.length; s++) expect(art[`${set}_${s}`], `${set}_${s}`).toBeDefined();
    for (const [name, e] of Object.entries(art)) { expect(e.slice(0, 8).every(Number.isFinite), name).toBe(true); expect(Math.min(e[2]!, e[3]!, e[4]!, e[5]!), name).toBeGreaterThan(0); }
    for (const [name, e] of Object.entries(art)) if (/^(cross)?bow_/.test(name)) expect(e.length, name).toBe(10);
  });
  it("has one for every named item, except for the weapons that are drawn in code", () => { const drawn = WEAPONS.filter(w => w.maps).map(w => w.id), named = ["u-champion", "u-evening", "u-valley", "u-eddy", "u-strings", "u-wings", "u-breeze", "u-wood", "u-anvil", "u-cloud", "u-goodbye", "u-pendulum"]; for (const [id, p] of Object.entries(POWERS)) if (p.unique && !drawn.includes(p.unique.type!) && !named.includes(id)) expect(art[id], id).toBeDefined(); });
  it("shows a named item only when it is not sealed and no other look is chosen", () => {
    const h = newProfile().heroes.wanderer, base = BASES.findIndex(b => b.type === "curved"), item: Item = { uid: 1, base, level: 5, rarity: 4, style: 3, stats: {}, up: 0, power: "u-crescent" };
    h.worn.weapon = item; expect(dressed(h).pieces.weapon!.named).toBe("u-crescent");
    h.look.weapon = 2; expect(dressed(h).pieces.weapon!.named).toBeUndefined(); expect(dressed(h).pieces.weapon!.style).toBe(2);
    delete h.look.weapon; h.worn.weapon = { ...item, sealed: true }; expect(dressed(h).pieces.weapon!.named).toBeUndefined();
  });
  it("has a four-pose WebP sheet for every leader", () => {
    const sheets = SHEET as Record<string, { n: number; w: number; h: number; ax: number; ay: number; tall: number }>;
    for (const id of Object.keys(BOSSES)) {
      const s = sheets[id]!, buf = readFileSync(`public/art/${id}.webp`);
      expect(s, id).toBeDefined();
      expect(s.n, id).toBe(4);
      expect(s.h, id).toBe(300);
      expect(s.w, id).toBeGreaterThan(200);
      expect(s.ax, id).toBeGreaterThan(0.3); expect(s.ax, id).toBeLessThan(0.7);
      expect(s.ay, id).toBeGreaterThan(0.95); expect(s.ay, id).toBeLessThanOrEqual(1);
      expect(s.tall, id).toBeGreaterThan(240); expect(s.tall, id).toBeLessThanOrEqual(300);
      expect(buf.subarray(0, 4).toString("ascii"), id).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii"), id).toBe("WEBP");
    }
  });
});
