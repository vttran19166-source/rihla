import { at, c, f, FIRE, GOLD, GOLD2, INK, l, LEAF, LEAF2, o, RED, RED2, SAND, SAND2, STEEL, STEEL2, STONE, STONE2, TEAL, TEAL2, WHITE, WOOD, WOOD2 } from "./brush";

const BLUE = "#4aa3e0", BLUE2 = "#2c78b4", PAPER = "#fff6dc", PAPER2 = "#e2d0a4", NIGHT = "#3b2a22";
/** Writing on paper. */
const lines = (x: number, y: number, wide: number, n: number, gap = 8) => l(Array.from({ length: n }, (_, i) => `M${x} ${y + i * gap}H${x + (i === n - 1 ? wide * 0.6 : wide)}`).join(""), "#a08a6a", 3);
const coin = (x: number, y: number, r = 9) => c(x, y, r, GOLD, 3) + c(x, y, r * 0.5, GOLD2, 0);
const paint = (fill: string, shade: string) => c(32, 32, 25, fill) + f("M42 10A23.300 23.300 0 1 1 13 46C34 52 50 34 42 10z", shade);
export const LOAF = o("M10 30C1 27 3 10 20 10H46C61 10 63 27 54 30V54H10z", "#e8a64c") + f("M46 12C59 13 60 26 52 28.500V52H42V30C48 26 50 18 46 12z", "#c47a2c") + l("M21 19L17 27M32 18L28 27M43 19L39 27", PAPER, 4);
export const TARGE = o("M32 4L56 12V30C56 45 45 55 32 61 19 55 8 45 8 30V12z", STEEL) + f("M32 6.500L54 14V30C54 44 44 52.500 32 58.500z", STEEL2) + o("M32 15L46 20V31C46 40 40 46 32 50 24 46 18 40 18 31V20z", BLUE, 3) + f("M32 17L44.500 21.500V31C44.500 39 39 44.500 32 48z", BLUE2);
const door = o("M12 60V18C12 0 52 0 52 18V60z", WOOD) + f("M40 7C47 9 50 13 50 18V58H40z", WOOD2) + l("M25 8V58M39 8V58", INK, 2.4) + l("M13 22H34M13 46H34", STEEL2, 4.500) + c(44, 35, 3.600, GOLD, 2.4);
const book = (cover: string, shade: string) => o("M10 8C10 5 13 4 16 4H52V52H16C13 52 10 54 10 57z", cover) + f("M42 6H50V50H42z", shade) + o("M10 56C10 52 13 51 16 51H52V60H16C12 60 10 59 10 56z", PAPER);
const tree = o("M27 36H37V61H27z", WOOD) + o("M14 44C1 42 1 27 10 24 8 9 24 2 32 8 42 1 57 10 54 24 64 28 62 43 50 44 40 49 24 49 14 44z", LEAF) + f("M49 10C55 14 54 20 52 25 61 29 59 41 50 42 41 46 29 47 22 45 40 42 52 30 49 10z", LEAF2);
const house = o("M12 28H52V60H12z", SAND) + f("M42 30H50V58H42z", SAND2) + o("M32 4L61 30H3z", RED) + f("M32 7L55 28H40z", RED2) + o("M26 40H38V60H26z", WOOD);
const egg = (x: number, y: number, k = 1) => at(x, y, 0, k, o("M0 -23C11 -23 17 -4 17 6 17 16 10 22 0 22 -10 22 -17 16 -17 6 -17 -4 -11 -23 0 -23z", "#fff3dc") + f("M7 -17C13 -9 15 0 15 6 15 15 9 20 0 20 9 14 12 -2 7 -17z", "#e6cfa6"));
const blade = (x: number, turn: number) => at(x, 32, turn, 1, o("M-3 12H3V25H-3z", WOOD) + o("M0 -31L6.500 -22V11H-6.500V-22z", STEEL) + f("M0 -27L4.800 -21V9H0z", STEEL2) + o("M0 8L11 14 8 18 0 14 -8 18 -11 14z", GOLD));
const page = o("M12 4H42L53 15V60H12z", PAPER) + o("M42 4V15H53z", PAPER2, 3);
const tent = o("M32 8L61 58H3z", FIRE) + f("M32 11L58 56H44z", "#d9621c") + o("M32 25L45 58H19z", NIGHT, 3) + l("M32 9L27 3M32 9L37 3", WOOD, 4);
const car = o("M12 32L19 16H43L52 31C61 32 62 36 61 47H3V36C3 33 7 32 12 32z", RED) + f("M44 34H53C58 35 59 38 59 45H40z", RED2) + o("M18 31L23 21H31V31zM35 21H41L47 31H35z", "#cdeaf3", 3) + c(17, 48, 8, NIGHT) + c(47, 48, 8, NIGHT) + c(17, 48, 3, STEEL, 0) + c(47, 48, 3, STEEL, 0);

/** Drawn pictures in place of picture signs. The key is the sign without its variant mark. Flat and clear, without faces, like the icons in src/ui/icons.ts. */
export const SIGNS: Record<string, string> = {
  "🍵": l("M23 5C19 10 27 13 23 18M35 5C31 10 39 13 35 18", STEEL2, 3) + l("M46 30H53C61 30 60 45 52 46H44", INK, 9) + l("M46 30H53C58 31 57 44 52 45H44", "#fff3dc", 4) + o("M9 24H48V38C48 50 40 55 28.500 55 17 55 9 50 9 38z", "#fff3dc") + f("M39 26H46V38C46 48 40 52 32 53 38 48 39 42 39 36z", "#e6cfa6") + o("M9 24H48V29H9z", "#a5552a", 3) + o("M5 56H53V60H5z", STEEL, 3),
  "🏠": house, "🚪": door, "🌳": tree, "🍞": LOAF, "⛺": tent, "🚗": car,
  "📖": o("M32 14C24 7 12 7 4 10V52C13 49 24 50 32 57 40 50 51 49 60 52V10C52 7 40 7 32 14z", PAPER) + f("M58 12V49C49 47 40 49 33 54V16C40 9 50 9 58 12z", PAPER2) + l("M32 14V56", INK, 3) + l("M11 20C17 18 21 19 26 22M11 29C17 27 21 28 26 31M11 38C17 36 21 37 26 40M38 22C43 19 47 18 53 20M38 31C43 28 47 27 53 29", "#a08a6a", 3),
  "🔑": at(32, 32, 45, 1, o("M-4 -6H4V31H-4zM4 14H14V20H4zM4 25H12V31H4z", GOLD) + c(0, -17, 14, GOLD) + c(0, -17, 5.500, PAPER, 3)),
  "🖊": at(32, 32, 45, 1, o("M-6 -30H6V16L0 31 -6 16z", BLUE) + f("M1 -28H4.500V15H1z", BLUE2) + o("M-6 14H6L0 31z", SAND) + o("M-6 -30H6V-21H-6z", GOLD)),
  "⛰": o("M2 57L24 12 36 34 43 24 62 57z", STONE) + f("M24 15L36 37 43 27 59 55H32z", STONE2) + o("M24 12L34 31 28 28 24 33 20 28 15 31z", WHITE, 3),
  "👕": o("M22 7C26 14 38 14 42 7L60 17 53 32 47 29V58H17V29L11 32 4 17z", BLUE) + f("M44 10L57 18 52 29 45 26V56H36C41 42 41 24 40 13z", BLUE2),
  "📱": o("M16 3H48V61H16z", NIGHT) + f("M20 10H44V51H20z", "#8fd9ee") + f("M44 10V51H28z", BLUE) + c(32, 56, 2.400, WHITE, 0),
  "💡": l("M32 4V11", INK, 6) + o("M20 13C20 8 44 8 44 13V18H20z", GOLD) + o("M17 18H47L51 48H13z", "#fff0a8") + f("M38 20H45L49 46H40z", GOLD) + o("M10 47H54V57H10z", GOLD) + f("M42 49H52V55H42z", GOLD2) + o("M32 24C39 32 39 41 32 42 25 41 25 32 32 24z", FIRE, 2.6),
  "🚆": o("M13 12C13 4 51 4 51 12V48H13z", RED) + f("M42 8C47 9 49 10 49 13V46H42z", RED2) + o("M19 15H45V30H19z", "#cdeaf3", 3) + c(22, 39, 4, GOLD, 2.6) + c(42, 39, 4, GOLD, 2.6) + l("M19 50L10 62M45 50L54 62M14 57H50", INK, 4),
  "🌉": f("M3 48H61V60H3z", BLUE) + l("M3 54H61", "#a9e4ff", 3) + o("M3 22C18 12 46 12 61 22V50H51C49 28 15 28 13 50H3z", STONE) + f("M40 17C49 18 55 20 59 23V48H53C52 36 48 32 40 28z", STONE2) + l("M23 17V27M32 15V25M41 17V27", INK, 2.4),
  "💍": `<circle cx="32" cy="41" r="17" fill="none" stroke="${INK}" stroke-width="13"/><circle cx="32" cy="41" r="17" fill="none" stroke="${GOLD}" stroke-width="6.500"/>` + o("M21 5H43L50 14 32 29 14 14z", TEAL) + f("M34 7H42L47 14 33 26z", TEAL2),
  "⛵": o("M30 4V42H8z", WHITE) + o("M36 12V42H56z", RED) + l("M33 3V47", INK, 4) + o("M4 46H60C57 56 51 60 44 60H20C12 60 7 56 4 46z", WOOD) + f("M46 48H57C54 55 50 58 44 58H34C41 57 45 54 46 48z", WOOD2),
  "👑": o("M8 50L4 17 19 30 32 9 45 30 60 17 56 50z", GOLD) + f("M57 22L54 48H40C47 42 48 36 46 32z", GOLD2) + o("M8 48H56V58H8z", GOLD2) + c(32, 38, 4.500, RED, 2.6),
  "☂": l("M32 10V52C32 62 45 61 45 52", INK, 8) + l("M32 10V52C32 60 43 59 43 52", WOOD, 3.6) + o("M4 35C4 -2 60 -2 60 35 54 29 47 29 42 35 37 29 27 29 22 35 17 29 10 29 4 35z", RED) + f("M38 9C54 12 58 24 58 31 53 27 47 27 43 32 44 22 42 14 38 9z", RED2),
  "🚲": `<g fill="none" stroke="${INK}" stroke-width="4"><circle cx="14" cy="42" r="11.500"/><circle cx="50" cy="42" r="11.500"/></g>` + l("M14 42L25 23H43L31 42H14M31 42L22 17M50 42L41 15H48", INK, 7.5) + l("M14 42L25 23H43L31 42H14M31 42L22 17M50 42L41 15H48", TEAL, 3.6) + l("M16 16H28", INK, 5),
  "🍎": l("M33 17C32 11 34 7 38 4", WOOD2, 4) + o("M32 17C20 9 5 17 7 34 9 51 21 63 32 57 43 63 55 51 57 34 59 17 44 9 32 17z", RED) + f("M46 15C55 20 58 35 50 47 45 55 38 58 33 55 46 48 52 32 46 15z", RED2) + o("M37 13C40 5 48 3 54 5 52 13 45 16 37 13z", LEAF, 3) + l("M14 32C14 27 16 24 19 22", WHITE, 4),
  "🌹": l("M32 34V61", INK, 7) + l("M32 34V60", LEAF2, 3.4) + o("M32 52C36 42 46 40 54 43 51 52 42 56 32 52zM32 58C28 49 19 46 11 49 14 58 23 61 32 58z", LEAF, 3) + o("M14 14C20 14 22 10 32 4 42 10 44 14 50 14 53 29 45 40 32 40 19 40 11 29 14 14z", RED) + f("M46 16H49C50 28 44 38 33 38 41 33 45 26 46 16z", RED2) + l("M14 16C17 27 25 33 32 39M50 16C48 26 41 33 32 39M36 14C27 9 22 20 30 25 38 27 42 17 35 17", INK, 2.6),
  "🕰": o("M12 60V20L32 4 52 20V60z", WOOD) + f("M44 16L50 21V58H44z", WOOD2) + c(32, 30, 14, WHITE, 3) + l("M32 21V30L39 34", INK, 3.4) + o("M24 48H40V57H24z", GOLD, 2.6),
  "🚢": o("M37 6H46V22H37z", RED) + o("M18 18H52V34H18z", WHITE) + c(26, 26, 2.6, BLUE2, 0) + c(35, 26, 2.6, BLUE2, 0) + c(44, 26, 2.6, BLUE2, 0) + o("M4 33H61L52 53H13z", BLUE2) + f("M50 35H58L51 51H42z", "#1f5785") + l("M3 58C10 53 15 62 22 57 29 53 35 62 42 57 49 53 55 62 61 57", BLUE, 4),
  "🗺": o("M4 14L22 7 42 14 60 7V50L42 57 22 50 4 57z", PAPER) + f("M22 9L41 15.500V55L22 48z", PAPER2) + l("M11 44C16 34 24 42 29 33 33 26 40 32 46 24", RED, 3.6) + l("M47 14L55 22M55 14L47 22", RED2, 4) + l("M22 7V50M42 14V57", INK, 2.2),
  "🕯": o("M22 26H42V54H22z", WHITE) + f("M35 28H40V52H35z", PAPER2) + o("M10 52H54C54 60 48 61 42 61H22C16 61 10 60 10 52z", GOLD) + l("M32 26V20", INK, 3) + o("M32 2C41 11 41 21 32 22 23 21 23 11 32 2z", FIRE, 3) + f("M32 10C36 15 36 19 32 19.500 28 19 28 15 32 10z", GOLD),
  "🎒": l("M22 14C22 1 42 1 42 14", INK, 8) + l("M22 14C22 3 42 3 42 14", WOOD, 3.600) + o("M12 26C12 8 52 8 52 26V58H12z", TEAL) + f("M42 13C47 16 50 20 50 26V56H42z", TEAL2) + o("M19 36H45V52H19z", SAND) + l("M19 42H45", INK, 2.6) + l("M22 22H42", INK, 3),
  "⚽": c(32, 32, 26, WHITE) + f("M44 11A24.300 24.300 0 0 1 20 53C40 54 53 34 44 11z", PAPER2) + o("M32 21L43 29 39 42H25L21 29z", NIGHT, 2) + l("M32 21V7M43 29L56 25M39 42L47 53M25 42L17 53M21 29L8 25", INK, 3),
  "🥄": at(32, 32, 45, 1, o("M-3.500 -4H3.500L4.500 32H-4.500z", STEEL) + o("M0 -34C10 -34 12 -20 11 -14 10 -5 5 -2 0 -2 -5 -2 -10 -5 -11 -14 -12 -20 -10 -34 0 -34z", STEEL) + f("M3 -31C10 -29 10 -18 9 -14 8 -7 4 -4 1 -4 6 -12 7 -22 3 -31z", STEEL2)),
  // asked about in the camp
  "🪓": at(29, 34, 38, 0.93, o("M-4 -28H4V33H-4z", WOOD) + o("M4 -25C10 -25 17 -30 22 -32 28 -20 28 -10 22 1 17 -2 10 -7 4 -7z", STEEL) + f("M21 -29C26 -19 26 -10 21 -2 17 -5 15 -6 14 -6 20 -13 21 -21 21 -29z", STEEL2) + o("M-10 -24H-4V-8H-10z", STEEL)),
  "🗡": blade(32, 30), "🥚": egg(32, 32, 1.2),
  "🍉": o("M4 20C10 62 54 62 60 20L32 26z", LEAF2) + o("M9 21C15 53 49 53 55 21L32 26z", RED) + l("M8.500 25C15 57 49 57 55.500 25", "#d9f0b0", 3) + [[24, 32], [32, 38], [40, 32], [32, 47]].map(([x, y]) => o(`M${x} ${y! - 3}L${x! + 2} ${y! + 2}H${x! - 2}z`, NIGHT, 1.6)).join(""),
  "🟦": o("M8 8H56V56H8z", BLUE) + f("M54 10V54H34C48 46 54 30 48 10z", BLUE2),
  "☀": [0, 45, 90, 135, 180, 225, 270, 315].map(a => at(32, 32, a, 1, o("M-5 -20L0 -31 5 -20z", FIRE, 3))).join("") + c(32, 32, 16, GOLD) + f("M39 19.500A14.300 14.300 0 1 1 20 40C33 43 42 33 39 19.500z", GOLD2),
  "🥕": at(32, 32, 40, 1, o("M-3 -16C-14 -22 -14 -32 -8 -34 -5 -30 -2 -28 0 -36 4 -30 5 -28 9 -33 14 -28 12 -20 3 -16z", LEAF) + o("M-11 -14C-4 -20 5 -20 11 -14 14 0 5 22 0 34 -5 22 -14 0 -11 -14z", FIRE) + f("M7 -15L9 -13C11 0 5 18 1 28 3 12 7 0 7 -15z", "#d9621c") + l("M-9 -3H-2M-7 8H-1", "#d9621c", 3)),
  "🪚": at(32, 34, -28, 0.9, o("M-12 -10L32 -4V6L28 2 24 9 20 3 16 10 12 4 8 11 4 5 0 12 -4 6 -8 13 -12 7z", STEEL) + f("M-10 0L30 1 24 5 -10 5z", STEEL2) + o("M-32 -13C-24 -17 -14 -14 -11 -12V12C-18 17 -28 17 -32 12z", WOOD) + o("M-26 -5H-18V6H-26z", PAPER, 3)),
  "➡": o("M5 23H34V9L60 32 34 55V41H5z", TEAL) + f("M7 32H57L36 51V39H7z", TEAL2),
  // on the boards and gates of the leaders
  "🪨": o("M5 48L12 25 27 11 46 15 59 36 57 54 45 58H14z", STONE) + f("M45 17L57 36 55 52 44 56H18C36 52 46 38 45 17z", STONE2) + l("M20 27L28 21", WHITE, 4),
  "🥖": at(32, 32, 45, 1, o("M-10 -26C-8 -36 8 -36 10 -26V26C8 36 -8 36 -10 26z", "#e8a64c") + f("M3 -31C7 -30 8 -27 8 -25V25C8 28 6 31 3 32 5 14 5 -14 3 -31z", "#c47a2c") + l("M-6 -14L5 -20M-6 -1L5 -7M-6 12L5 6M-6 24L5 18", PAPER, 4)),
  "🛡": TARGE,
  "🪑": o("M15 4H45V34H15z", WOOD) + o("M22 11H38V26H22z", PAPER, 3) + o("M11 33H52V43H11z", WOOD) + o("M12 43H20V61H12zM43 43H51V61H43z", WOOD2),
  "🪣": l("M10 22C10 -4 54 -4 54 22", INK, 8) + l("M10 22C10 -2 54 -2 54 22", STEEL2, 3.6) + o("M8 20H56L49 60H15z", STEEL) + f("M44 22H53.500L47 58H36z", STEEL2) + l("M12 36H52", INK, 3) + `<ellipse cx="32" cy="20" rx="24" ry="6" fill="${BLUE}" stroke="${INK}" stroke-width="3.400"/>`,
  "🪢": l("M12 60C10 36 52 40 50 20 48 4 18 4 16 20 14 38 54 38 52 60", INK, 13) + l("M12 60C10 36 52 40 50 20 48 4 18 4 16 20 14 38 54 38 52 60", SAND2, 7) + l("M20 9L24 14M36 7L34 13M48 13L43 16M14 25L20 26M23 34L27 29M12 50L18 52M46 51L52 50", WOOD2, 2.6),
  "🍽": c(32, 32, 20, WHITE) + `<circle cx="32" cy="32" r="11.500" fill="none" stroke="${PAPER2}" stroke-width="4"/>` + l("M6 6V18C6 26 6 26 6 58M1.900 6V18H10V6", INK, 3.4) + o("M56 5C62 12 62 28 60 35H56V60H53V5z", STEEL, 3),
  "🧥": o("M22 5H42L56 14 61 44H51L48 32V60H16V32L13 44H3L8 14z", TEAL) + f("M43 8L54 15.500 58.500 42H52.500L46 24V58H36C42 42 42 24 40 7z", TEAL2) + o("M22 5L32 20 42 5 45 14 32 30 19 14z", SAND, 3) + l("M32 30V59", INK, 3) + c(38, 38, 2.2, GOLD, 1.6) + c(38, 48, 2.2, GOLD, 1.6),
  "🥤": o("M12 12H46L42 58H16z", BLUE) + f("M37 14H43.500L40 56H31z", BLUE2) + `<path d="M45 21C61 19 61 44 43 43" fill="none" stroke="${INK}" stroke-width="9"/><path d="M45 21C59 20 59 43 43 43" fill="none" stroke="${BLUE}" stroke-width="3"/>` + `<ellipse cx="29" cy="12" rx="17" ry="5" fill="#cdeaf3" stroke="${INK}" stroke-width="3.400"/>`,
  "🔒": l("M18 32V20C18 2 46 2 46 20V32", INK, 12) + l("M18 32V20C18 4 46 4 46 20V32", STEEL, 5.500) + o("M9 28H55V60H9z", GOLD) + f("M44 30H53V58H42z", GOLD2) + o("M32 36C39 36 39 44 35 46V53H29V46C25 44 25 36 32 36z", INK, 1),
  "🔔": o("M32 50C40 50 40 61 32 61 24 61 24 50 32 50z", GOLD2) + c(32, 7, 4.500, GOLD) + o("M32 9C46 9 49 20 49 32 49 42 53 45 57 51H7C11 45 15 42 15 32 15 20 18 9 32 9z", GOLD) + f("M39 13C45 17 47 24 47 32 47 41 50 45 53 49H38C43 38 44 24 39 13z", GOLD2) + l("M23 20C21 24 21 28 21 32", WHITE, 4),
  "💻": o("M11 8H53V44H11z", NIGHT) + f("M15.500 12.500H48.500V39.500H15.500z", "#8fd9ee") + f("M48.500 12.500V39.500H30z", BLUE) + o("M8 44H56L62 56H2z", STEEL) + l("M14 49H50", STEEL2, 3.4),
  "🦴": at(32, 32, 45, 1, o("M-5 -16V16C-15 13 -18 27 -8 28 -7 35 -1 34 0 30 1 34 7 35 8 28 18 27 15 13 5 16V-16C15 -13 18 -27 8 -28 7 -35 1 -34 0 -30 -1 -34 -7 -35 -8 -28 -18 -27 -15 -13 -5 -16z", PAPER) + f("M3 -14V14L8 17C12 18 12 24 6 26 8 30 4 31 2 29V-14z", PAPER2)),
  "👞": o("M5 20C12 26 22 24 27 17 36 30 44 34 54 36 61 38 62 44 61 50H5z", WOOD) + f("M50 37C58 38 60 43 59 48H36C46 47 51 43 50 37z", WOOD2) + o("M4 48H61V56H4z", NIGHT) + l("M30 28L36 23M37 33L43 28", PAPER, 3.6),
  "🖼": o("M4 8H60V56H4z", WOOD) + o("M12 16H52V48H12z", "#8fd9ee", 3) + c(41, 24, 4.500, GOLD, 0) + f("M13.500 46.500V40L25 27 36 40 42 34 50.500 43V46.500z", LEAF2),
  "🎁": o("M9 28H55V60H9z", TEAL) + f("M46 30H53V58H46z", TEAL2) + o("M5 17H59V30H5z", TEAL) + o("M26 17H38V60H26z", GOLD, 3) + o("M32 17C16 18 12 4 21 4 28 4 31 10 32 17 33 10 36 4 43 4 52 4 48 18 32 17z", GOLD, 3),
  "📰": o("M4 8H50V58H10C6 58 4 56 4 52z", WHITE) + o("M50 20H60V52C60 60 50 60 50 52z", PAPER2) + l("M11 17H43", INK, 5) + f("M11 25H26V39H11z", BLUE) + l("M31 27H43M31 36H43M11 46H43", "#a08a6a", 3),
  "🌸": [0, 72, 144, 216, 288].map(a => at(32, 32, a, 1, o("M0 -4C-16 -12 -12 -29 0 -28 12 -29 16 -12 0 -4z", "#f29ab0"))).join("") + c(32, 32, 7.500, GOLD),
  "🧺": l("M14 30C14 -2 50 -2 50 30", INK, 10) + l("M14 30C14 0 50 0 50 30", WOOD, 4.500) + o("M5 28H59L52 60H12z", SAND2) + l("M9 39H55M11 49H53M21 29L23 59M32 29V59M43 29L41 59", WOOD2, 3) + o("M3 25H61V34H3z", WOOD),
  "🧢": o("M8 42C5 12 51 8 52 40z", RED) + f("M37 18C46 21 50 29 50 39H38C41 32 41 24 37 18z", RED2) + o("M7 41C22 34 44 34 62 45 62 52 57 53 52 51 38 45 22 46 8 50z", RED2) + c(29, 17, 3.500, RED, 3),
  "🔨": at(31, 35, 38, 0.92, o("M-4 -14H4V33H-4z", WOOD) + o("M-17 -30H13L19 -24V-12H-17z", STEEL) + f("M-17 -18H19V-13H-15z", STEEL2) + o("M-21 -32H-13V-10H-21z", STEEL2)),
  "👓": `<g fill="#cdeaf3" stroke="${INK}" stroke-width="5"><circle cx="17" cy="37" r="12"/><circle cx="47" cy="37" r="12"/></g>` + l("M29 35C31 32 33 32 35 35M5 34L12 16M59 34L52 16", INK, 5) + l("M11 37C11 33 13 31 16 30M41 37C41 33 43 31 46 30", WHITE, 3),
  "🪶": o("M8 58C4 34 20 8 58 5 60 32 42 50 18 50z", "#8fd9ee") + f("M56 8C57 30 40 47 20 48 38 36 48 24 56 8z", BLUE) + l("M6 61L44 19", INK, 3.4) + l("M29 47L27 38M41 40L38 26", INK, 3),
  "🧹": at(32, 32, 35, 1, o("M-3.500 -34H3.500V6H-3.500z", WOOD) + o("M-7 6H7L16 34H-16z", GOLD) + f("M2 8H6L13.500 32H4z", GOLD2) + l("M-5 18L-8 32M1 18V32", WOOD2, 3) + l("M-9 12H9", RED, 5)),
  "🪖": o("M6 42C4 2 60 2 58 42z", STEEL) + f("M41 14C53 19 56 30 56 40H42C46 31 46 22 41 14z", STEEL2) + o("M3 40H61V50H3z", GOLD) + f("M46 42H59V48H46z", GOLD2) + l("M18 32C18 24 22 18 28 16", WHITE, 4) + l("M12 50L16 60M52 50L48 60", INK, 5),
  "🧭": c(32, 32, 26, GOLD) + c(32, 32, 18.500, WHITE, 3) + at(32, 32, 35, 1, o("M0 -15L5.500 0H-5.500z", RED, 2.4) + o("M0 15L5.500 0H-5.500z", BLUE2, 2.4)),
  "💎": o("M16 8H48L61 25 32 59 3 25z", TEAL) + f("M41 10H47L58.500 25 33 55 44 26z", TEAL2) + l("M5 25H59M16 9L22 25 32 56 42 25 48 9M22 25L32 10 42 25", INK, 2.6),
  "🔴": paint(RED, RED2), "🔵": paint(BLUE, BLUE2), "🟡": paint(GOLD, GOLD2), "🟢": paint(LEAF, LEAF2), "⚪": paint(WHITE, PAPER2), "⚫": paint("#4a3f4c", "#2c2430"),
  // words of the oasis
  "✨": o("M27 6C30 24 36 30 52 33 36 36 30 42 27 60 24 42 18 36 2 33 18 30 24 24 27 6z", "#a9e4ff") + o("M50 3C51 11 54 14 62 15 54 17 51 20 50 28 49 20 46 17 38 15 46 14 49 11 50 3z", WHITE, 3),
  "🌿": o("M8 59C14 44 10 32 3 24 16 27 21 36 22 46 21 30 22 17 32 5 38 18 41 31 41 45 44 34 51 27 61 25 54 35 52 47 56 59z", LEAF) + f("M59 27C52 35 50 47 53 57H36C42 50 43 40 42 46 45 37 51 30 59 27z", LEAF2) + l("M22 56V44M40 56V44", LEAF2, 3),
  "🥐": o("M6 27H58V60H6z", SAND) + f("M48 29H56V58H48z", SAND2) + o("M4 12H60V27H4z", WOOD) + o("M20 60V47C20 34 44 34 44 47V60z", NIGHT, 3) + at(32, 48, 0, 0.4, LOAF.replaceAll('d="M', 'transform="translate(-32 -30)" d="M')) + at(32, 13, 0, 1, o("M-17 -1C-17 -11 17 -11 17 -1 17 6 -17 6 -17 -1z", "#e8a64c", 3) + l("M-7 -5L-10 1M2 -6L-1 1M11 -5L8 1", PAPER, 3)),
  "👌": o("M32 25C22 18 19 13 21 8 23 3 30 4 32 9 34 4 41 3 43 8 45 13 42 18 32 25z", RED, 3) + o("M4 31H60C60 47 51 55 44 58H20C13 55 4 47 4 31z", TEAL) + f("M50 33H58C57 45 50 53 43 56H32C43 52 49 44 50 33z", TEAL2) + `<ellipse cx="32" cy="31" rx="28" ry="6" fill="${GOLD}" stroke="${INK}" stroke-width="3.400"/>`,
  "🧳": l("M22 18V6H42V18", INK, 9) + l("M22 18V7H42V18", WOOD, 4) + o("M5 17H59V57H5z", WOOD) + f("M46 19H57V55H46z", WOOD2) + l("M17 17V57M47 17V57", INK, 9) + l("M17 19V55M47 19V55", GOLD, 4.500) + o("M27 31H37V41H27z", GOLD, 3),
  "🍳": o("M38 38L60 56 55 62 34 45z", WOOD) + c(26, 28, 23, NIGHT) + o("M12 27C10 17 21 11 28 15 37 12 43 22 38 29 39 39 26 42 21 37 14 38 11 33 12 27z", WHITE, 2.6) + c(26, 27, 6.500, GOLD, 2.4),
  "👋🏠": o("M10 60V18C10 0 54 0 54 18V60z", "#fff0a8") + o("M10 60V18C10 9 18 5 24 5V60z", WOOD) + f("M19 7L22 6V58H19z", WOOD2) + c(18, 35, 2.8, GOLD, 2) + o("M29 60L33 47H49L58 60z", RED) + l("M34 53.500H51", GOLD, 3),
  "🏬": o("M9 28H55V60H9z", SAND) + f("M46 30H53V58H46z", SAND2) + o("M15 36H32V50H15z", "#cdeaf3", 3) + o("M38 38H50V60H38z", WOOD) + o("M7 6H57L62 24C62 32 52 32 49 26 46 32 36 32 32 26 28 32 18 32 15 26 12 32 2 32 2 24z", WHITE) + f("M15 8H25L23 27C20 30 16 29 15 25zM37 8H48L49 25C46 30 40 30 37 26z", RED),
  "🏷": o("M4 32L24 10H60V54H24z", GOLD) + f("M58 12V52H42C50 40 52 26 48 12z", GOLD2) + c(20, 32, 4.500, PAPER, 3) + l("M33 25H50M33 33H50M33 41H44", INK, 3.4),
  "📉": coin(18, 47, 12) + o("M36 6H50V34H61L43 59 25 34H36z", LEAF) + f("M44 8H48V36H57L43 56z", LEAF2),
  "📈": coin(17, 52) + coin(17, 42) + coin(17, 32) + coin(17, 22) + coin(17, 12) + o("M37 59H51V31H61L44 5 27 31H37z", RED) + f("M44 57H49V29H57L44 9z", RED2),
  "🧾": o("M13 3H51V60L45 54 38 60 32 54 26 60 19 54 13 60z", WHITE) + f("M44 5H49V55L45 51 40 55z", PAPER2) + lines(20, 14, 22, 3) + coin(33, 42, 7),
  "📚": o("M6 8H20V58H6z", RED) + o("M20 14H33V58H20z", GOLD) + at(47, 36, -12, 1, o("M-8 -25H8V24H-8z", TEAL) + f("M2 -23H6V22H2z", TEAL2) + l("M-8 -15H8M-8 13H8", INK, 2.6)) + f("M14 10H18V56H14z", RED2) + f("M28 16H31V56H28z", GOLD2) + l("M6 18H20M6 48H20M20 24H33M20 48H33", INK, 2.6),
  "📄": page + lines(20, 24, 25, 4),
  "📜": o("M13 9H51V55H13z", PAPER) + f("M43 14H49V50H43z", PAPER2) + lines(20, 23, 22, 3) + o("M6 3H58V13H6zM6 51H58V61H6z", WOOD) + f("M46 5H56V11H46zM46 53H56V59H46z", WOOD2),
  "📝": o("M4 7H60V45H30L17 58V45H4z", WHITE) + f("M58 9V43H46C52 34 53 20 50 9z", PAPER2) + l("M13 20H49M13 31H35", BLUE2, 4.500),
  "🎓": o("M4 5H60V47H4z", WOOD) + o("M9 10H55V42H9z", "#2f6b55", 2.6) + l("M43 17V35M35 27C35 38 17 38 17 26", WHITE, 4) + c(26, 40, 1.6, WHITE, 0) + l("M20 48L14 61M44 48L50 61", INK, 5),
  "📕": book(RED, RED2) + l("M31 16V36", GOLD, 5) + l("M35 9C30 7 27 12 32 12", GOLD, 2.6),
  "🧪": o("M25 5H39V24L57 52C60 58 56 60 52 60H12C8 60 4 58 7 52L25 24z", "#eaf6f7") + f("M19 38H45L55 53C57 57 55 58 52 58H12C9 58 7 57 9 53z", TEAL) + f("M41 38H45L55 53C57 57 55 58 52 58H40C48 54 47 46 41 38z", TEAL2) + c(26, 47, 3.4, WHITE, 0) + c(36, 51, 2.4, WHITE, 0) + o("M21 3H43V10H21z", WOOD),
};
const KNOWN = new RegExp(`(?:${Object.keys(SIGNS).sort((a, z) => z.length - a.length).join("|")})\uFE0F?`, "gu");
/** One drawing as a picture of its own. */
const drawn = (key: string) => `<svg class="drawn sign" viewBox="0 0 64 64" aria-hidden="true">${SIGNS[key]}</svg>`;
/** Draws every sign that has a drawing; others stay as they are. For places where all signs have one: gates, camp talks, the oasis and the leaders. */
export const sign = (pic: string) => pic.replace(KNOWN, k => drawn(k.replace("\uFE0F", "")));
/** The same as the address of an image, for the game world. "" when there is no drawing. */
export const signUrl = (pic: string) => { const s = SIGNS[pic.replace("\uFE0F", "")]; return s ? `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">${s}</svg>`)}` : ""; };
