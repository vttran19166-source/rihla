import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ART from "../src/content/word-art.json";
import { ALL, OASIS_WORDS, STORY_WORDS, UPPER, UPPER_PHRASES } from "../src/core/words";

describe("painted pictures of words", () => {
  const art = ART as Record<string, string>, words = [...ALL, ...STORY_WORDS, ...OASIS_WORDS, ...UPPER, ...UPPER_PHRASES];
  // prayer beads are not painted, on request
  it("has one for every word", () => { for (const w of words) if (w.en !== "prayer beads") expect(art[w.ar] && existsSync(`public/art/words/${art[w.ar]}.webp`), w.en).toBe(true); });
  it("has no two the same, and none that is not used", () => {
    const names = Object.values(art); expect(new Set(names).size).toBe(names.length); expect(readdirSync("public/art/words").sort()).toEqual(names.map(n => `${n}.webp`).sort());
    for (const ar of Object.keys(art)) expect(words.some(w => w.ar === ar), ar).toBe(true);
  });
});
