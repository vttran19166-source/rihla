/** How Arabic with vowel marks is pronounced, in the same letters as content/words.json. */
const LETTERS: Record<string, string> = { ب: "b", ت: "t", ث: "th", ج: "j", ح: "ḥ", خ: "kh", د: "d", ذ: "dh", ر: "r", ز: "z", س: "s", ش: "sh", ص: "ṣ", ض: "ḍ", ط: "ṭ", ظ: "ẓ", ع: "ʿ", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", و: "w", ي: "y", ء: "ʾ", أ: "ʾ", إ: "ʾ", ؤ: "ʾ", ئ: "ʾ" };
const VOWELS: Record<string, string> = { "\u064e": "a", "\u064f": "u", "\u0650": "i", "\u064b": "an", "\u064c": "un", "\u064d": "in" }, SHADDA = "\u0651", SUKUN = "\u0652", LONG: Record<string, string> = { a: "ā", i: "ī", u: "ū" };
/** Written without the long a that is heard. */
const HEARD: [RegExp, string][] = [[/هَؤُلَاء/g, "هَاؤُلَاء"], [/هَذ/g, "هَاذ"], [/ذَلِك/g, "ذَالِك"], [/لَكِن/g, "لَاكِن"]];
/** Words where the first letter belongs to the word and is not "and". */
const WHOLE = /^وَ(احِد|ادِي|رْد|رَق|صَل)/;
interface Sound { letter: string; vowel: string; twice: boolean }
function sounds(word: string): Sound[] {
  const out: Sound[] = [];
  for (const c of word) { const last = out.at(-1); if (c === SHADDA) { if (last) last.twice = true; } else if (c in VOWELS) { if (last) last.vowel = VOWELS[c]!; } else if (c !== SUKUN) out.push({ letter: c, vowel: "", twice: false }); }
  return out;
}
/** One word without what is put before it. */
function plain(word: string): string {
  const s = sounds(word); let out = "";
  s.forEach(({ letter, vowel, twice }, i) => {
    const before = s[i - 1]?.vowel ?? "", end = i === s.length - 1;
    if (letter === "ا" || letter === "ى") { if (i === 0) out += vowel; else if (before === "a" && !vowel) out = out.slice(0, -1) + "ā"; return; }
    if (letter === "آ") { out += i ? "ʾā" : "ā"; return; }
    if (letter === "ة") { out += vowel ? `t${vowel}` : ""; return; }
    if ((letter === "و" && before === "u" || letter === "ي" && before === "i") && !vowel && (!twice || (end && letter === "ي"))) { out = out.slice(0, -1) + LONG[before]!; return; }
    const sound = i === 0 && "أإ".includes(letter) ? "" : LETTERS[letter] ?? ""; out += (twice ? sound + sound : sound) + vowel;
  });
  return out.replace(/(th|dh|sh|kh|gh)\1/g, "$1$1");
}
/** The article: "sh" of "ash-shams" is heard twice, and its a is lost after another vowel. */
function article(rest: string, joined: boolean): string { const first = sounds(rest)[0]!, sun = first.twice, body = plain(sun ? rest.replace(SHADDA, "") : rest); return `${joined ? "" : "a"}${sun ? LETTERS[first.letter] : "l"}-${body}`; }
/** A whole line, with its signs. */
export function pronounce(line: string): string {
  let vowelBefore = false;
  return line.split(" ").map(raw => {
    const mark = /[،؟.!:]+$/.exec(raw)?.[0] ?? ""; let word = raw.slice(0, raw.length - mark.length); for (const [a, b] of HEARD) word = word.replace(a, b);
    let front = "", joined = vowelBefore, out: string;
    if (word.startsWith("وَ") && word.length > 4 && !WHOLE.test(word)) { front = "wa-"; word = word.slice(2); joined = true; } else if (/^فَأَخَذ/.test(word)) { front = "fa-"; word = word.slice(2); }
    if (/^بِ(ال|سُرْع|جَان)/.test(word)) { front += "bi-"; word = word.slice(2); joined = true; }
    if (word.startsWith("لِلْ")) out = `li-l-${plain(word.slice(4))}`;
    else if (/^لِل[^\u064b-\u0652][\u064b-\u0650]?\u0651/.test(word)) out = `li-${article(word.slice(3), true)}`;
    else if (/^ال(\u0652|[^\u064b-\u0652]\u0651)/.test(word) || /^ال[^\u064b-\u0652]\u0651?/.test(word)) out = article(word.replace(/^ال\u0652?/, ""), joined);
    else out = plain(word);
    vowelBefore = !mark && /[aiuāīū]$/.test(out);
    return front + out + mark.replace("؟", "?").replace("،", ",");
  }).join(" ");
}
