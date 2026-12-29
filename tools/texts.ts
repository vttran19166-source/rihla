/** Finds the English texts in the code, and puts the translations of src/lang in their place while the game is built. See "Languages" in docs/ARCHITECTURE.md. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parseSync, type Plugin } from "vite";

type Node = { type: string; start: number; end: number; [k: string]: unknown };
/** One text in the code. key: the English, with {0}, {1} for what is put in. */
export interface Found { key: string; file: string; line: number }
interface Piece { from: number; to: number; key: string; args: number[] }

/** Tags that belong to a sentence. All others end it. */
const INLINE = /^<\/?(?:b|em|strong|bdi|i|q|br)(?=[\s>/])/;
const TAG = /<\/?[a-zA-Z][^<>]*>/g, SAID = /(?:aria-label|title|placeholder|alt|aria-valuetext)="([^"]*)"/g, MARK = /\u0001(\d+)\u0002/g;
/** Files with texts of another kind: words have a list of their own (words.json), and the test version is only for the owner. */
const LEAVE = [/^src\/lang\//, /^src\/content\/(words|phrases)\.json$/, /^src\/content\/(storywords|order|upper)\.ts$/, /^src\/ui\/(test|icons)\.ts$/, /^src\/core\/testing\.ts$/];
/** Drawings have no texts, apart from these. */
const DRAWN = /^src\/render\/(?!atlas|scene)|^src\/platform\/(?!account|voice|device)/;
export const LANGS = ["fr", "es", "nl", "zh", "tr", "ur"] as const;
/** What is never shown, by the name of its field. */
const HIDDEN = new Set(["tr", "ar", "id", "art", "color", "cast", "props", "pic", "paint", "wood", "shade", "the", "heard", "type", "className", "font", "kind", "code", "href"]);
/** A single small word is only a text in one of these fields: elsewhere it is most often an id. Otherwise write T("word"). */
const SHOWN = new Set(["en", "name", "noun"]);
/** Whether a string looks like something to read. */
function reads(key: string, field: string, file: string): boolean {
  const said = key.replace(TAG, " "); if (HIDDEN.has(field) || key.includes("data-") && !/\p{L} \p{L}/u.test(said) || /[;=]"/.test(said)) return false;
  if (/^(?:#|\.\S|\[)|^(?:rgba?|https?|api|button|input|class|style|type|scale\w?|translate|conic-gradient|maxlength|\d+px|aria-\w+)\b|^\w+:$|Nunito|Lalezar|Noto Naskh|querySelector|\{\d+\}px/.test(key)) return false;
  if (file === "src/content/story.ts" && /^(?:walk|run|turn|hop|strike|hit|burst|take|drop|open|show|fall|shake|flash|sound|wait) /.test(key)) return false;
  // the name of a sound; as a text it is written T("level")
  if (key === "level") return false;
  if (/^(?:Key[A-Z]|Digit\d|Arrow(?:Up|Down|Left|Right)|Tab|Space|ShiftLeft|Rihla)$|Color Emoji|^ghost cell|image-set|^(?:camel jar|point|press|sight|target)$/.test(key) || /^(?:shake|flash);/.test(key)) return false;
  const bare = key.replace(/<bdi[^>]*>[^<]*<\/bdi>/g, " ").replace(TAG, " ").replace(/\{\d+\}/g, " ").replace(/&\w+;/g, " ");
  if (!/\p{Script=Latin}{2,}/u.test(bare)) return false;
  return /(?<![\w])[A-Z][a-z]+(?![A-Z])/.test(bare) || /\p{L}{1,}[,.']? +\p{L}{2,}/u.test(bare) || SHOWN.has(field) || /^[+−]?\{\d+\}\S* \p{L}{2,}|\} (?:left|ready)$|^and \{|^worn|\} of \d|[“”]|(?:level|set:)(?:[ &]|$)|&nbsp;power$|\p{L}{2,} \{\d+\}$/u.test(key);
}

const hasWord = (s: string) => /\p{Script=Latin}{2,}/u.test(s.replace(MARK, " ").replace(/<bdi[^>]*>[^<]*<\/bdi>/g, " ").replace(TAG, " ").replace(/&\w+;/g, " "));
/** Takes spaces and tags that go round the whole text off its ends. */
function trimmed(s: string, from: number, to: number): [number, number] {
  for (;;) {
    while (from < to && /\s/.test(s[from]!)) from++; while (to > from && /\s/.test(s[to - 1]!)) to--;
    const text = s.slice(from, to), open = /^<([a-z]+)[^<>]*>/.exec(text), close = open && `</${open[1]}>`;
    if (!open || !close || !text.endsWith(close) || text.indexOf(close) !== text.length - close.length || text.length < open[0].length + close.length) return [from, to];
    from += open[0].length; to -= close.length;
  }
}
/** The texts in one string. Things that are put in are marked as \u0001number\u0002. */
export function piecesOf(s: string): Piece[] {
  const out: Piece[] = [], put = (a: number, b: number) => { const [from, to] = trimmed(s, a, b), text = s.slice(from, to); if (!hasWord(text)) return; const args: number[] = []; out.push({ from, to, args, key: text.replace(MARK, (_, n) => { args.push(Number(n)); return `{${args.length - 1}}`; }) }); };
  let at = 0;
  for (const m of s.matchAll(TAG)) { if (INLINE.test(m[0]) && !(m[0].match(SAID) ?? []).some(hasWord)) continue; put(at, m.index); at = m.index + m[0].length; for (const a of m[0].matchAll(SAID)) { const from = m.index + a.index + a[0].length - 1 - a[1]!.length; put(from, from + a[1]!.length); } }
  // a string that ends inside a tag
  const rest = s.slice(at), cut = rest.search(/<\/?[a-zA-Z][^<>]*$/); if (cut < 0) put(at, s.length); else { put(at, at + cut); for (const a of rest.slice(cut).matchAll(SAID)) { const from = at + cut + a.index + a[0].length - 1 - a[1]!.length; put(from, from + a[1]!.length); } }
  return out.sort((a, b) => a.from - b.from);
}

/** Goes through all strings of a file. `known` says whether a text is translated; those are replaced by a call. */
export function readCode(code: string, name: string, seen: (key: string, at: number, field: string) => boolean): string | null {
  const { program, errors } = parseSync(name, code); if (errors.length) throw new Error(`${name}: ${errors[0]!.message}`);
  let hit = false, field = "";
  const call = (p: Piece, args: string[]) => { hit = true; return `$T(${[JSON.stringify(p.key), ...p.args.map(i => args[i]!)].join(",")})`; };
  /** The code of a node, with everything inside replaced. */
  const write = (n: Node): string => {
    const parts: [number, number, string][] = []; walk(n, true, parts); parts.sort((a, b) => a[0] - b[0]);
    let out = "", at = n.start; for (const [a, b, s] of parts) { out += code.slice(at, a) + s; at = b; } return out + code.slice(at, n.end);
  };
  const walk = (n: Node, top: boolean, parts: [number, number, string][]) => {
    switch (n.type) {
      case "ImportDeclaration": case "ExportAllDeclaration": case "ImportExpression": case "TSLiteralType": case "TSTemplateLiteralType": case "TaggedTemplateExpression": return;
      case "TSTypeAliasDeclaration": case "TSInterfaceDeclaration": case "TSTypeAnnotation": case "TSTypeParameterInstantiation": return;
      case "ThrowStatement": return;
      case "Literal": {
        if (typeof n.value !== "string") return; const v = n.value, all = piecesOf(v).filter(p => seen(p.key, n.start, field)); if (!all.length) return;
        const bits: string[] = []; let at = 0; for (const p of all) { if (p.from > at) bits.push(JSON.stringify(v.slice(at, p.from))); bits.push(call(p, [])); at = p.to; } if (at < v.length) bits.push(JSON.stringify(v.slice(at)));
        parts.push([n.start, n.end, bits.length > 1 ? `(${bits.join("+")})` : bits[0]!]); return;
      }
      case "TemplateLiteral": {
        const quasis = n.quasis as (Node & { value: { cooked: string } })[], inside = n.expressions as Node[], text = quasis.map((q, i) => q.value.cooked + (i < inside.length ? `\u0001${i}\u0002` : "")).join("");
        const all = piecesOf(text).filter(p => seen(p.key, n.start, field)), args = inside.map(write);
        const plain = (s: string) => s.split(MARK).map((x, i) => (i % 2 ? `\${${args[Number(x)]!}}` : x.replace(/[\\`]|\$(?=\{)/g, "\\$&"))).join("");
        let out = "`", at = 0; for (const p of all) { out += `${plain(text.slice(at, p.from))}\${${call(p, args)}}`; at = p.to; } out += `${plain(text.slice(at))}\``; if (all.length === 1 && all[0]!.from === 0 && all[0]!.to === text.length) out = call(all[0]!, args);
        parts.push([n.start, n.end, out]); return;
      }
      case "BinaryExpression": if (["===", "!==", "in"].includes(n.operator as string)) { for (const k of ["left", "right"]) if ((n[k] as Node).type !== "Literal") walk(n[k] as Node, false, parts); return; } break;
      case "SwitchCase": for (const c of n.consequent as Node[]) walk(c, false, parts); return;
      case "MemberExpression": walk(n.object as Node, false, parts); if (n.computed && (n.property as Node).type !== "Literal") walk(n.property as Node, false, parts); return;
      case "Property": if (n.computed) walk(n.key as Node, false, parts); { const was = field, k = n.key as Node; field = String(k.name ?? k.value ?? ""); walk(n.value as Node, false, parts); field = was; } return;
      case "CallExpression":
        // written as T("…") in the code: always a text
        if (code.slice((n.callee as Node).start, (n.callee as Node).end) === "T") { const [first, ...rest] = n.arguments as Node[]; const all = first?.type === "ConditionalExpression" ? [first.consequent as Node, first.alternate as Node] : first ? [first] : []; for (const x of all) if (x.type === "Literal") seen(String(x.value), n.start, "T"); else walk(x, false, parts); for (const a of rest) walk(a, false, parts); return; } if (/^(?:console\.|document\.|matchMedia|addEventListener|removeEventListener|\$$|art$)/.test(code.slice((n.callee as Node).start, (n.callee as Node).end))) { for (const a of n.arguments as Node[]) if (a.type !== "Literal") walk(a, false, parts); return; } break;
    }
    if (top && n.type === "Program") { /* the whole file */ }
    for (const [k, v] of Object.entries(n)) { if (k === "parent" || k === "loc") continue; for (const c of Array.isArray(v) ? v : [v]) if (c && typeof c === "object" && typeof (c as Node).type === "string") walk(c as Node, false, parts); }
  };
  const parts: [number, number, string][] = []; walk(program as unknown as Node, true, parts); if (!hit) return null;
  parts.sort((a, b) => a[0] - b[0]); let out = "", at = 0; for (const [a, b, s] of parts) { out += code.slice(at, a) + s; at = b; } return out + code.slice(at);
}

const ROOT = join(import.meta.dirname, ".."), files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));
const nameOf = (file: string) => relative(ROOT, file).split(sep).join("/"), ours = (name: string) => /^src\/.*\.ts$/.test(name) && !DRAWN.test(name) && !LEAVE.some(x => x.test(name));
type Book = { texts: Record<string, string>; words: Record<string, string> };
const place = (l: string) => join(ROOT, "src/lang", `${l}.json`);
/** A language as it is now. */
export const bookOf = (l: (typeof LANGS)[number]): Book => (existsSync(place(l)) ? (JSON.parse(readFileSync(place(l), "utf8")) as Book) : { texts: {}, words: {} });
/** Every string of the code that could be a text. */
export function allTexts(): Found[] {
  const out: Found[] = [];
  for (const f of files(join(ROOT, "src")).sort()) { const name = nameOf(f); if (!ours(name)) continue; const code = readFileSync(f, "utf8"); readCode(code, f, (key, at, field) => { if (field !== "T" && !reads(key, field, name)) return false; out.push({ key, file: name, line: code.slice(0, at).split("\n").length }); return false; }); }
  return out;
}
/** What a translation may not have: something put in that the English does not have, or other tags. */
export function faultIn(key: string, text: string): string {
  const holes = (s: string) => new Set([...s.matchAll(/\{(\d+)/g)].map(m => m[1]!)), tags = (s: string) => (s.match(TAG) ?? []).sort().join(""), own = holes(key);
  const odd = [...holes(text)].find(n => !own.has(n)); if (odd) return `{${odd}} is not in the English`;
  if (/[{}]/.test(text.replace(/\{\d+(?:\|[^{}]*)?\}/g, ""))) return "a bracket too many"; return tags(key) === tags(text) ? "" : "other tags than the English";
}
/** Puts the languages in the game. In the tests and on the server the code stays as it is, in English. */
export function translated(): Plugin {
  const known = new Set(LANGS.flatMap(l => Object.keys(bookOf(l).texts))), home = JSON.stringify(join(ROOT, "src/lang/index.ts"));
  return {
    name: "rihla-texts", enforce: "pre", apply: () => !process.env.VITEST,
    transform(code, id) {
      const file = id.split("?")[0]!, name = nameOf(file); if (!ours(name)) return null;
      const out = (readCode(code, file, (key, _, field) => known.has(key) && reads(key, field, name)) ?? code).replace(/(\.toLocale(?:Date|Time)?String\()"en"/g, "$1$locale()"); if (out === code) return null;
      return { code: `${out}\nimport { T as $T, locale as $locale } from ${home};\n`, map: null };
    },
  };
}
/** npm run texts: says what is not translated yet, and takes out what the game no longer says. */
export function tidy(): string[] {
  const found = allTexts(), first = new Map(found.map(f => [f.key, f] as const).reverse()), say: string[] = [];
  for (const l of LANGS) {
    const b = bookOf(l), texts: Book["texts"] = {}; for (const [k, f] of [...first].reverse()) if (Object.hasOwn(b.texts, k)) texts[k] = b.texts[k]!; else say.push(`${l}  ${f.file}:${f.line}  ${k}`);
    writeFileSync(place(l), `${JSON.stringify({ texts, words: b.words }, null, 1)}\n`);
  }
  return say;
}
if (process.argv[1] === import.meta.filename) { const say = tidy(); console.log(say.length ? `${say.join("\n")}\nNot translated: ${say.length}. Add them to src/lang/*.json` : "Every text is translated"); process.exitCode = say.length ? 1 : 0; }
