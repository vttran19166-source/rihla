import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/main.css", "utf8"), start = css.indexOf(":root{"), end = css.indexOf("}", start), root = css.slice(start, end), rest = css.slice(end);

describe("one style everywhere", () => {
  it("takes text sizes from --s1 to --s8", () => { expect(rest.match(/font(-size)?:[^;}]*?\d+px(?=[\s/;}!)*,])[^;}]*/g)?.filter(f => /font-size:|font:\d+ (\d|clamp)/.test(f)) ?? []).toEqual([]); });
  it("takes corners from --r1 to --r4", () => { expect(rest.match(/border-radius:[^;}]*[1-9]\d*(\.\d+)?px/g) ?? []).toEqual([]); });
  it("takes colours from the list at the top, besides pure black and white", () => { expect((rest.match(/#[0-9a-f]{3,8}\b(?![^{}]*\{)/gi) ?? []).filter(c => !/^#(fff|000)$/i.test(c))).toEqual([]); });
  it("has a name for every value that is used", () => { const known = new Set([...root.matchAll(/--([a-z0-9]+):/g)].map(m => m[1])), local = new Set(["c", "d", "e", "n", "left", "free"]); expect([...new Set([...rest.matchAll(/var\(--([a-z0-9]+)/g)].map(m => m[1]!))].filter(n => !known.has(n) && !local.has(n))).toEqual([]); });
});
