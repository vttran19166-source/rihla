import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { newProfile, readProfile } from "../src/core/profile";
import { ALL } from "../src/core/words";

const files = ["src/content", "src/ui", "src/render"].flatMap(d => readdirSync(d).filter(f => /\.(ts|json)$/.test(f)).map(f => `${d}/${f}`));

describe("the Arabic of the game", () => {
  it("gives every word inside a phrase its ending; only the last one, before a pause, may do without", () => {
    const bare: string[] = [];
    for (const f of files) for (const line of readFileSync(f, "utf8").split("\n")) if (!line.includes('"was":')) for (const m of line.matchAll(/([ء-ي\u064b-\u0652]*[ء-ي]\u0651?) (?=[ء-ي])/g)) if (/[\u064b-\u0652]/.test(m[1]!) && !/[اىيو]$/.test(m[1]!)) bare.push(`${f}: ${m[1]}`);
    expect(bare).toEqual([]);
  });
  it("does not use everyday words that good written Arabic avoids", () => { for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(/مَبْرُوك|تَعْبَان|مَعَكَ حَقّ|طُولَ اللَّيْل/); });
  it("keeps what was learned under the old spelling", () => {
    const p = readProfile({ ...newProfile(), hero: "archer", words: { "بَاب أَحْمَر": 4, "بَابٌ أَحْمَر": 2, "قَوْس قُزَح": 1, "بَيْت": 3 }, review: { "بَاب أَحْمَر": [7, 2] }, lesson: ["جَوْز هِنْد", "بَيْت"] });
    expect(p.words).toEqual({ "بَابٌ أَحْمَر": 4, "قَوْسُ قُزَح": 1, "بَيْت": 3 }); expect(p.review).toEqual({ "بَابٌ أَحْمَر": [7, 2] }); expect(p.lesson).toEqual(["جَوْزُ هِنْد", "بَيْت"]);
    expect(readProfile(p).words).toEqual(p.words);
  });
  it("knows every new spelling by one old one", () => { const old = ALL.flatMap(w => (w.was ? [w.was] : [])); expect(old.length).toBe(27); expect(new Set(old).size).toBe(old.length); for (const o of old) expect(ALL.some(w => w.ar === o)).toBe(false); });
});
