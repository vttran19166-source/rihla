import { readFileSync } from "node:fs";
import { afterEach, describe, expect, test } from "vitest";
import { PHRASES, UPPER, UPPER_PHRASES, WORDS } from "../src/core/words";
import { fromServer, listed, T, useBook, type Lang } from "../src/lang";
import { aThing, isLike, ofOne, theThing, twoThings } from "../src/lang/nouns";
import { pickLanguage } from "../src/platform/language";
import { allTexts, bookOf, faultIn, LANGS, piecesOf, readCode } from "../tools/texts";

const speak = (l: Lang) => useBook(l, l === "en" ? null : bookOf(l));
afterEach(() => speak("en"));
const found = allTexts(), keys = new Set(found.map(f => f.key));

describe("the languages that explain the game", () => {
  test.each(LANGS)("%s has every text of the game, and nothing the English does not have", l => {
    const { texts } = bookOf(l);
    expect([...keys].filter(k => !Object.hasOwn(texts, k)), "write these in src/lang, then npm run texts").toEqual([]);
    expect(Object.entries(texts).filter(([k]) => !keys.has(k)).map(([k]) => k), "npm run texts takes these out").toEqual([]);
    expect(Object.entries(texts).flatMap(([k, v]) => { const why = faultIn(k, v); return why ? [`${v}: ${why}`] : []; })).toEqual([]);
  });
  test.each(LANGS)("%s has a meaning for every word and phrase to learn", l => {
    const { words } = bookOf(l), all = [...WORDS, ...PHRASES, ...UPPER, ...UPPER_PHRASES].map(w => w.ar); expect(all.length).toBeGreaterThan(300); expect(all.filter(ar => !words[ar])).toEqual([]);
  });
  test("the first language of the browser that the game has, unless one was chosen", () => {
    expect(pickLanguage("", ["nl-BE", "en"])).toBe("nl"); expect(pickLanguage("", ["de-DE", "fr-CA", "en"])).toBe("fr"); expect(pickLanguage("", ["zh-Hant-TW"])).toBe("zh"); expect(pickLanguage("", ["tr-TR"])).toBe("tr"); expect(pickLanguage("", ["ur-PK"])).toBe("ur"); expect(pickLanguage("", ["de"])).toBe("en"); expect(pickLanguage("es", ["fr"])).toBe("es"); expect(pickLanguage("xx", ["fr"])).toBe("fr");
  });
});

describe("texts that are put together", () => {
  test("English stays as it is written", () => { expect(T("Level {0}", 3)).toBe("Level 3"); expect(T("{0} {1}//item", "Canyon", "Belt")).toBe("Canyon Belt"); expect(listed(["a", "b", "c"])).toBe("a, b and c"); });
  test("one or more", () => {
    useBook("fr", { words: {}, texts: { "{0} maps": "{0} {0|carte|cartes}" } }); expect([0, 1, 2].map(n => T("{0} maps", n))).toEqual(["0 carte", "1 carte", "2 cartes"]);
    useBook("es", { words: {}, texts: { "{0} maps": "{0} {0|mapa|mapas}" } }); expect([0, 1, 2].map(n => T("{0} maps", n))).toEqual(["0 mapas", "1 mapa", "2 mapas"]);
  });
  test("small words run together with what is put in", () => {
    useBook("fr", { words: {}, texts: { a: "le nom de {0}", b: "Va à {0} !" } }); expect(T("a", "le Pont")).toBe("le nom du Pont"); expect(T("b", "les Dunes")).toBe("Va aux Dunes\u00a0!"); expect(T("a", "la Mer")).toBe("le nom de la Mer");
    useBook("es", { words: {}, texts: { a: "el nombre de {0}", b: "ve a {0}" } }); expect(T("a", "el Puente")).toBe("el nombre del Puente"); expect(T("b", "el Puente")).toBe("ve al Puente");
  });
  test("a sentence from the server of the party, which only speaks English", () => { speak("nl"); expect(fromServer("Defeat the raiders nearby first")).toBe("Versla eerst de rovers dichtbij"); expect(fromServer("Pepper calls for help!")).toMatch(/roept om hulp!$/); expect(fromServer("Something of the player")).toBe("Something of the player"); });
  test("nouns with their small words", () => {
    speak("fr"); expect(theThing("شَجَرَة", "tree")).toBe("l'arbre"); expect(aThing("بَيْت", "house")).toBe("une maison"); expect(isLike("بَيْت", "house", "big")).toBe("La maison est grande"); expect(ofOne("بَاب", "door", "his")).toContain("à lui");
    speak("nl"); expect(theThing("بَيْت", "house")).toBe("het huis"); expect(twoThings("بَيْت", "house")).toBe("twee huizen"); speak("es"); expect(twoThings("شَجَرَة", "tree")).toBe("dos árboles"); speak("zh"); expect(aThing("كِتَاب", "book")).toBe("一本书");
    speak("tr"); expect(["بَيْت", "كِتَاب", "شَجَرَة", "قَمِيص", "سَيَّارَة", "سَاعَة"].map(w => ofOne(w, "", "my"))).toEqual(["benim evim", "benim kitabım", "benim ağacım", "benim gömleğim", "benim arabam", "benim saatim"]); expect(ofOne("بَاب", "door", "her")).toBe("onun kapısı (kadın)"); expect(isLike("بَيْت", "house", "big")).toBe("Ev büyük");
    speak("ur"); expect(["بَاب", "كِتَاب", "مِفْتَاح", "بَيْت"].map(w => twoThings(w, ""))).toEqual(["دو دروازے", "دو کتابیں", "دو چابیاں", "دو گھر"]); expect(ofOne("كِتَاب", "book", "my")).toBe("میری کتاب"); expect(isLike("سَيَّارَة", "car", "new")).toBe("گاڑی نئی ہے");
  });
  test("a sign stays in front of its number between letters from right to left", () => { useBook("ur", { words: {}, texts: { "+{0} XP": "+{0} XP" } }); expect(T("+{0} XP", 3)).toBe("\u200e+3 XP"); });
});

describe("finding the texts in the code", () => {
  test("a sentence ends at a tag, but not at a small one", () => { expect(piecesOf('<p>One <b>good</b> day.</p><button aria-label="Close it">x</button>').map(p => p.key)).toEqual(["One <b>good</b> day.", "Close it"]); });
  test("the name of a sound is never translated", () => { const all = allTexts().filter(f => f.key === "level"); expect(all.length).toBeGreaterThan(0); for (const f of all) expect(readFileSync(f.file, "utf8").split("\n")[f.line - 1]).toContain('T("level"'); });
  test("a call is put in the place of a text that is known, and only there", () => {
    const code = readCode('const a = `<p>Level ${n + 1}</p>`, b = "Level", c = x === "Level" ? { Level: 1 } : 0;', "a.ts", k => k === "Level {0}" || k === "Level")!;
    expect(code).toBe('const a = `<p>${$T("Level {0}",n + 1)}</p>`, b = $T("Level"), c = x === "Level" ? { Level: 1 } : 0;');
  });
});
