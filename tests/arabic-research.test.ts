import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ruleById } from "../src/content/grammar";
import { ROOT_FAMILIES } from "../src/content/roots";
import { ACTORS, sceneById } from "../src/content/story";
import { WARES, WAYS } from "../src/content/wayfarers";
import { askRule } from "../src/core/grammar";
import { keysFor } from "../src/core/lines";
import { newProfile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { pronounce } from "../src/core/script";
import { ALL, familyOf, likeness, meet, PHRASES, questionFor, rootOf, withoutMarks, wordOf, WORDS } from "../src/core/words";

const weak = new Set(["ا", "ى", "و", "ي", "أ", "إ", "آ", "ء", "ئ", "ؤ"]);
const norm = (c: string) => (weak.has(c) ? "W" : c === "ة" ? "ه" : c);

describe("research-backed Arabic pedagogy and scene audit", () => {
  it("maps every root family to real words whose three root consonants appear in order", () => {
    expect(ROOT_FAMILIES.length).toBeGreaterThanOrEqual(40);
    for (const [root, ...ars] of ROOT_FAMILIES) {
      const rads = root.split(" - ");
      expect(rads, root).toHaveLength(3);
      for (const ar of ars) {
        const w = wordOf(ar);
        expect(w, `${root}: ${ar}`).toBeDefined();
        expect(rootOf(w!)).toBe(root);
        // check that all three radicals appear in order (allowing weak vowel shifts and doubled third radical)
        const expanded: string[] = [];
        for (const ch of ar.replace(/^ال/, "")) {
          if (ch === "\u0651" && expanded.length) expanded.push(expanded[expanded.length - 1]!);
          else if (/[\u0621-\u064a]/.test(ch)) expanded.push(norm(ch));
        }
        let pos = 0;
        for (const r of rads.map(norm)) {
          const found = expanded.indexOf(r, pos);
          expect(found, `${root} in ${ar} (${expanded.join("")})`).toBeGreaterThanOrEqual(pos);
          pos = found + 1;
        }
      }
    }
    const p = newProfile(), book = wordOf("كِتَاب")!, lib = wordOf("مَكْتَبَة")!;
    expect(familyOf(p, book)).toContain(lib);
    const key = wordOf("مِفْتَاح")!, open = wordOf("مَفْتُوح")!;
    meet(p, open);
    expect(familyOf(p, key)[0]).toBe(open);
  });

  it("prioritizes emphatic and throat minimal-contrast pairs on keyboards and in distractors", () => {
    const rng = seeded(11);
    expect(keysFor("كِتَاب", 10, rng)).toEqual(expect.arrayContaining(["ك", "ق", "ت", "ط"]));
    expect(keysFor("حَارِس", 10, rng)).toEqual(expect.arrayContaining(["ح", "ه", "س", "ص"]));
    const heart = wordOf("قَلْب")!, dogLike = { ar: "كَلْب", tr: "kalb", en: "hound", pic: "" }, far = wordOf("شُوكُولَاتَة")!;
    expect(likeness(heart, dogLike)).toBeGreaterThan(likeness(heart, far));
  });

  it("asks new words receptively first and productively second across beginner and reader levels", () => {
    const rng = seeded(17), w = WORDS[0]!, ph = PHRASES[0]!;
    for (const arabic of [0, 1, 2]) {
      const p = { ...newProfile(), arabic };
      const first = questionFor(p, w, rng, true, "first");
      expect(["mean", "read", "hear"]).toContain(first.ask);
      p.words[w.ar] = 1;
      const second = questionFor(p, w, rng, true, "second");
      expect(["write", "spell"]).toContain(second.ask);
      const pFirst = questionFor(p, ph, rng, false, "first"), pSecond = questionFor(p, ph, rng, false, "second");
      expect(pFirst.ask).toBe("read");
      expect(pSecond.ask).toBe("spell");
    }
  });

  it("teaches roots and light/heavy sounds at the gatekeeper for both masculine and feminine nouns", () => {
    const rng = seeded(23);
    for (const id of ["roots", "sounds"]) {
      const rule = ruleById(id)!;
      expect(rule).toBeDefined();
      expect(rule.upper).toBeUndefined();
      for (const fem of [false, true]) {
        const q = askRule(rule, rng, fem);
        expect(q.options).toContain(q.right);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(pronounce(q.right + " " + q.ask.ar)).not.toMatch(/[\u0600-\u06ff]/);
      }
    }
  });

  it("keeps wayfarer action commands, actor titles, road signs, and story scenes logical and in full fusha", () => {
    expect(WAYS.length).toBe(6);
    for (const w of WARES) expect(w.wants.length).toBe(4);
    expect(ACTORS.sandgolem!.ar).toBe("حَارِسُ الرَّمْل");
    expect(ACTORS.boss1!.ar).toBe("مَلِكُ اللُّصُوص");
    expect(ACTORS.lemon!.ar).toBe("لِصُّ اللَّيْمُون");
    expect(withoutMarks(sceneById("dunes-6")!.lines[0]![1])).not.toMatch(/^خذ /);
    expect(sceneById("dunes-6")!.lines[0]![1]).toContain("أَحْضَرْتُ لَكَ");
    expect(sceneById("dunes-4")!.cast.length).toBeGreaterThanOrEqual(4);
    expect(sceneById("storm-6")!.cast.some(c => c.startsWith("camel "))).toBe(true);
    // Story signpost passes empty letter and draws a directional arrow instead of an orphan Arabic letter
    expect(readFileSync("src/render/stage.ts", "utf8")).toContain('drawSign(false, "")');
    expect(readFileSync("src/render/shapes.ts", "utf8")).toContain("if (!letter)");
    for (const w of ALL) expect(w.ar).toBeTruthy();
  });
});
