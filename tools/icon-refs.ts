/** The icons drawn in code (src/ui/icons.ts) as models for the Art Lab: four on one picture, 512 px, on white.
 *  Usage: npx tsx tools/icon-refs.ts <folder>, then turn the .svg files into .png. The order is the one of the icon page in Qal'a Defense (public/iconlab.html). */
import { mkdirSync, writeFileSync } from "node:fs";
import { PICTURES } from "../src/ui/icons";
export const SHEETS = [["crescent", "dash", "whirl", "hundred"], ["fan", "pierce", "rain", "bolt"], ["slam", "leap", "ward", "crack"], ["aid", "charge", "banner", "herd"], ["step", "knives", "smoke", "tenfold"], ["edge", "guard", "haste", "vigor"], ["breath", "fortune", "bag", "skills"], ["units", "party", "soup", "hundred"], ["dodge", "potion", "vim", "dates"]];
const out = process.argv[2]!; mkdirSync(out, { recursive: true });
/* light shapes without an outline would vanish on white */
const INK = "#17100c", BARE = ["crescent", "hundred", "bolt", "dodge"], onWhite = (id: string) => { const s = PICTURES[id]!; return id === "vigor" ? s.replace(/stroke="[^"]*" stroke-width="7"/g, `stroke="${INK}" stroke-width="12"`) + s : BARE.includes(id) ? s.replaceAll('stroke="none"', `stroke="${INK}" stroke-width="5"`) + s : s; };
SHEETS.forEach((ids, n) => writeFileSync(`${out}/${n + 1}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 160 160" fill="none" stroke-linejoin="round" stroke-linecap="round"><rect width="160" height="160" fill="#fff"/>${ids.map((id, i) => `<g transform="translate(${8 + (i % 2) * 80} ${8 + (i >> 1) * 80})">${onWhite(id)}</g>`).join("")}</svg>`));
