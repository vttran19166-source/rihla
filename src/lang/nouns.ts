import { lang, meaning } from "./index";

/** A noun with "a", "the", "two" or "my" in front, as the small sentences of the gatekeeper and the leaders need it. The nouns are words to learn, found by their Arabic. */
const words = (s: string) => new Set(s.split(", "));
/** Which ones are feminine, and in Dutch which ones have "het". All others are masculine, or have "de". */
const SHE = {
  fr: words("maison, porte, clé, montagne, chemise, lampe, bague, couronne, voiture, pomme, rose, horloge, tente, carte, bougie, balle, cuillère, épée, pierre, chaise, corde, assiette, tasse, cloche, chaussure, image, plume, boussole, paire de lunettes, fleur"),
  es: words("casa, puerta, llave, montaña, camisa, lámpara, corona, bicicleta, manzana, rosa, tienda de campaña, vela, pelota, cuchara, espada, piedra, silla, cuerda, taza, campana, computadora, imagen, flor, mochila, cesta, pluma, escoba, brújula, joya"),
  ur: words("چابی, کتاب, چھتری, سائیکل, تلوار, گاڑی, عینک, قمیص, کرسی, گھڑی, ٹوپی, کشتی, انگوٹھی, موم بتی, ریل گاڑی, تصویر, رسی, ہڈی, گیند, پلیٹ, گھنٹی, پیالی, ٹوکری, جھاڑو, ڈھال, روٹی, چٹان, کلہاڑی, چھری, کمان, سیڑھی, زنجیر, بالٹی"),
  nl: words("huis, boek, overhemd, schip, zwaard, brood, schild, bord, slot, bot, cadeau, ei, kompas, touw, juweel"),
};
/** Dutch and Chinese have no rule that always works: the plural, and the word that counts the thing. */
const MANY_NL: Record<string, string> = { huis: "huizen", deur: "deuren", boek: "boeken", sleutel: "sleutels", pen: "pennen", berg: "bergen", overhemd: "overhemden", telefoon: "telefoons", lamp: "lampen", trein: "treinen", brug: "bruggen", ring: "ringen", boot: "boten", kroon: "kronen", boom: "bomen", auto: "auto's", paraplu: "paraplu's", fiets: "fietsen", appel: "appels", roos: "rozen", klok: "klokken", schip: "schepen", tent: "tenten", kaart: "kaarten", kaars: "kaarsen", rugzak: "rugzakken", bal: "ballen", lepel: "lepels" };
const COUNT_ZH: Record<string, string> = { 房子: "座", 门: "扇", 书: "本", 钥匙: "把", 笔: "支", 山: "座", 衬衫: "件", 电话: "部", 灯: "盏", 火车: "列", 桥: "座", 戒指: "枚", 小船: "条", 王冠: "顶", 树: "棵", 汽车: "辆", 雨伞: "把", 自行车: "辆", 玫瑰: "朵", 时钟: "座", 船: "艘", 帐篷: "顶", 地图: "张", 蜡烛: "支", 勺子: "把", 面包: "块", 剑: "把", 盾牌: "面", 石头: "块", 椅子: "把", 绳子: "根", 外套: "件", 锁: "把", 电脑: "台", 骨头: "根", 鞋: "只", 图片: "张", 礼物: "份", 报纸: "份", 花: "朵", 帽子: "顶", 锤子: "把", 眼镜: "副", 羽毛: "根", 扫帚: "把", 头盔: "顶", 宝石: "颗" };
const she = (w: string) => lang() in SHE && SHE[lang() as keyof typeof SHE].has(w), vowel = (w: string) => /^[aeiouhéèêœ]/i.test(w), counted = (w: string) => COUNT_ZH[w] ?? "个";

/** Turkish says "my" and "his" at the end of the word: evim, evi. The vowel follows the last one of the word, and some last letters change. */
const BENT: Record<string, string> = { taç: "tac", kilit: "kilid", resim: "resm" }, SOFT: Record<string, string> = { k: "ğ", ç: "c", p: "b" };
function ownedTr(w: string, my: boolean): string {
  if (w === "sırt çantası") return my ? "sırt çantam" : w; const last = w.split(" ").at(-1)!, v = (last.match(/[aeıioöuü]/g) ?? ["i"]).at(-1)!, i = last === "saat" ? "i" : "aı".includes(v) ? "ı" : "ei".includes(v) ? "i" : "ou".includes(v) ? "u" : "ü";
  if (/[aeıioöuü]$/.test(w)) return my ? `${w}m` : `${w}s${i}`;
  const many = (last.match(/[aeıioöuü]/g) ?? []).length > 1, stem = BENT[w] ?? (many && SOFT[w.at(-1)!] ? w.slice(0, -1) + SOFT[w.at(-1)!]! : w); return `${stem}${i}${my ? "m" : ""}`;
}
/** Urdu: دروازہ and دو دروازے, چابی and دو چابیاں, کتاب and دو کتابیں. */
const manyUr = (w: string) => (w === "جھاڑو" ? w : she(w) ? (w.endsWith("ی") ? `${w}اں` : `${w}یں`) : w.replace(/[اہ]$/, "ے"));

export function aThing(ar: string, en: string): string {
  const w = meaning(ar, en); switch (lang()) { case "fr": return `${she(w) ? "une" : "un"} ${w}`; case "es": return `${she(w) ? "una" : "un"} ${w}`; case "nl": return `een ${w}`; case "zh": return `一${counted(w)}${w}`; case "tr": return `bir ${w}`; case "ur": return `ایک ${w}`; default: return /^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`; }
}
export function theThing(ar: string, en: string): string {
  const w = meaning(ar, en); switch (lang()) { case "fr": return vowel(w) ? `l'${w}` : `${she(w) ? "la" : "le"} ${w}`; case "es": return `${she(w) ? "la" : "el"} ${w}`; case "nl": return `${she(w) ? "het" : "de"} ${w}`; case "zh": return `那${counted(w)}${w}`; case "tr": return w; case "ur": return w; default: return `the ${w}`; }
}
export function twoThings(ar: string, en: string): string {
  const w = meaning(ar, en); switch (lang()) { case "fr": return `deux ${w.replace(/^\S+/, x => x + (x.endsWith("eau") ? "x" : "s"))}`; case "es": return `dos ${w.replace(/^\S+/, x => (x.endsWith("s") ? x : /[aeiou]$/.test(x) ? `${x}s` : `${x}es`))}`; case "nl": return `twee ${MANY_NL[w] ?? `${w}en`}`; case "zh": return `两${counted(w)}${w}`; case "tr": return `iki ${w}`; case "ur": return `دو ${manyUr(w)}`; default: return `two ${w}s`; }
}
export type Owner = "my" | "his" | "her";
/** French and Spanish have one word for "his" and "her", so it is said who is meant. */
const OWNERS: Record<string, Record<Owner, [word: string, after: string]>> = { en: { my: ["my", ""], his: ["his", ""], her: ["her", ""] }, fr: { my: ["mon", ""], his: ["son", " (à lui)"], her: ["son", " (à elle)"] }, es: { my: ["mi", ""], his: ["su", " (de él)"], her: ["su", " (de ella)"] }, nl: { my: ["mijn", ""], his: ["zijn", ""], her: ["haar", ""] }, zh: { my: ["我的", ""], his: ["他的", ""], her: ["她的", ""] }, tr: { my: ["benim", ""], his: ["onun", " (erkek)"], her: ["onun", " (kadın)"] }, ur: { my: ["میرا", ""], his: ["اس کا", " (مرد)"], her: ["اس کا", " (عورت)"] } };
export const owner = (o: Owner) => OWNERS[lang()]![o].join("");
export function ofOne(ar: string, en: string, o: Owner): string {
  const w = meaning(ar, en), [word, after] = OWNERS[lang()]![o]; if (lang() === "tr") return `${word} ${ownedTr(w, o === "my")}${after}`; if (lang() === "ur") return `${she(w) ? word.replace(/ا$/, "ی") : word} ${w}${after}`; return `${lang() === "fr" && she(w) && !vowel(w) ? `${word[0]}a` : word}${lang() === "zh" ? "" : " "}${w}${after}`;
}
const LIKE: Record<string, Record<string, [he: string, she: string]>> = { fr: { big: ["grand", "grande"], small: ["petit", "petite"], new: ["neuf", "neuve"], beautiful: ["beau", "belle"] }, es: { big: ["grande", "grande"], small: ["pequeño", "pequeña"], new: ["nuevo", "nueva"], beautiful: ["bonito", "bonita"] }, nl: { big: ["groot", "groot"], small: ["klein", "klein"], new: ["nieuw", "nieuw"], beautiful: ["mooi", "mooi"] }, zh: { big: ["很大", "很大"], small: ["很小", "很小"], new: ["很新", "很新"], beautiful: ["很漂亮", "很漂亮"] }, tr: { big: ["büyük", "büyük"], small: ["küçük", "küçük"], new: ["yeni", "yeni"], beautiful: ["güzel", "güzel"] }, ur: { big: ["بڑا", "بڑی"], small: ["چھوٹا", "چھوٹی"], new: ["نیا", "نئی"], beautiful: ["خوبصورت", "خوبصورت"] } };
/** "The house is big" */
export function isLike(ar: string, en: string, like: string): string {
  const w = meaning(ar, en), it = theThing(ar, en), how = LIKE[lang()]?.[like]?.[she(w) ? 1 : 0] ?? like, is = { en: " is ", fr: " est ", es: " es ", nl: " is ", zh: "", tr: " ", ur: " " }[lang()]; return `${it[0]!.toLocaleUpperCase(lang())}${it.slice(1)}${is}${how}${lang() === "ur" ? " ہے" : ""}`;
}
