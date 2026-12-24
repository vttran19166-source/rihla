/** Coloured pictures for the abilities, the talents and the menu buttons, in the style of the figures: thick dark outline, flat colours, two or three shades (docs/ART_GUIDE.md).
 *  Each fills a box of 64 by 64 and has to be clear at 34 px: one big thing, no small parts. No eyes, no horns, and guards of blades slope down. */
const INK = "#2a1a12", WHITE = "#fffaf0", STEEL = "#dfe9ee", STEEL2 = "#9db3c1", GOLD = "#ffd04a", GOLD2 = "#e2952a", WOOD = "#b06a32", WOOD2 = "#83481f", RED = "#e8503c", RED2 = "#b8322a", STONE = "#cfc4ae", STONE2 = "#a09280", SAND = "#f7d592", SAND2 = "#dda553", LEAF = "#86c95a", LEAF2 = "#559a3a", TEAL = "#43c1b6", TEAL2 = "#238b8c", FIRE = "#ff8b34";
/** A shape with the outline, a shape without it, a line. */
const o = (d: string, fill: string, w = 3.4) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const f = (d: string, fill: string) => `<path d="${d}" fill="${fill}" stroke="none"/>`;
const l = (d: string, color: string, w = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
/** A line with the outline around it, for ropes, straps and streaks. */
const b = (d: string, color: string, w = 4) => l(d, INK, w + 5) + l(d, color, w);
const c = (x: number, y: number, r: number, fill: string, w = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${w ? INK : "none"}" stroke-width="${w}"/>`;
/** Moves, turns and sizes a part. */
const at = (x: number, y: number, turn: number, size: number, s: string) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${s}</g>`;

/** The whole picture a little smaller, for one that reaches over the edge. */
const fit = (size: number, s: string, x = 0, y = 0) => at(32 + x, 32 + y, 0, size, at(-32, -32, 0, 1, s));

/* parts that point up, around their middle */
const arrow = (head = STEEL, shade = STEEL2, feather = RED) => o("M-2 -10V20H2V-10z", WOOD) + o("M0 9L-8 16V28L0 21 8 28V16z", feather) + o("M0 -29L10 -8 0 -13 -10 -8z", head) + f("M0 -25L7 -11 0 -15z", shade);
const dagger = (grip = RED2) => o("M-3 9H3V23H-3z", grip) + c(0, 25, 3.4, GOLD) + o("M0 -30L6.5 -19V7H-6.500V-19z", STEEL) + f("M0 -26L4.800 -18.500V5H0z", STEEL2) + o("M0 3L11 11 8 15 0 10 -8 15 -11 11z", GOLD);
const saber = o("M-4 8L-9 23 -3 25 3 10z", WOOD) + o("M-6 8C-10 -10 -2 -26 16 -33 14 -18 11 -4 5 9z", STEEL) + f("M12 -28C10 -15 8 -4 3 7L0 7C3 -8 5 -18 12 -28z", STEEL2) + o("M-11 5L-1 4 9 11 7 15 -2 10 -10 11z", GOLD);
/** The blade of the saber alone, as the trace that a cut leaves. */
const slash = o("M-6 8C-10 -10 -2 -26 16 -33 14 -18 11 -4 5 9z", GOLD);
const great = o("M-3.500 10H3.500V27H-3.500z", WOOD) + o("M0 -34L9 -24V8H-9V-24z", STEEL) + f("M0 -30L7 -23V6H0z", STEEL2) + o("M0 4L14 11 11 16 0 11 -11 16 -14 11z", GOLD);
const rock = (x: number, y: number, s: number, turn = 0) => at(x, y, turn, s, o("M-9 5L-7 -5 1 -9 9 -4 8 6 -1 9z", STONE, 3.4 / s) + f("M8 -3L7 5 -1 7.500 2 0z", STONE2));

/** Picture and colour of the round button behind it. */
export const PICTURES: Record<string, [tint: string, art: string]> = {
  /* Swordsman */
  crescent: ["#2f6f95", l("M7 24H19M4 34H17M9 44H20", "#bfe6f5", 4) + o("M22 7C48 8 62 26 54 52 53 56 49 58 47 56 48 34 40 20 21 14 17 12 18 7 22 7z", GOLD) + f("M36 13C52 21 57 34 51 52 51 34 47 22 36 13z", GOLD2) + l("M25 10.500C37 12 44 17 48 24", WHITE, 2.4)],
  dash: ["#b5502f", l("M4 22H18M3 33H13M7 44H16", "#ffe3b0", 4) + at(31, 34, 58, 0.92, saber)],
  whirl: ["#2d8a86", o("M8 13C8 5 56 5 56 13 56 19 50 21 46 22 52 25 49 31 43 33 47 36 43 42 38 43 41 47 37 57 29 59 32 53 29 49 25 46 18 44 18 38 21 36 13 34 12 27 17 24 11 21 8 18 8 13z", SAND) + f("M56 13C56 19 50 21 46 22 52 25 49 31 43 33 47 36 43 42 38 43 41 47 37 55 31 57 38 46 32 44 36 36 38 30 40 28 40 21 48 19 53 17 54 11z", SAND2) + l("M14 14C22 19 41 19 49 14M21 27C27 30 36 30 41 27M25 39C28 41 33 41 35 39", INK, 2.8) + c(7, 38, 2.6, SAND, 2.4) + c(55, 45, 2.6, SAND, 2.4)],
  hundred: ["#8b3f70", fit(0.86, `<g opacity=".55">${at(27, 45, -62, 0.95, slash)}</g><g opacity=".8">${at(28, 45, -24, 0.98, slash)}</g>` + at(29, 45, 14, 1, saber) + l("M50 24L58 21M52 34L60 35M49 44L56 49", GOLD, 3.6), 2, -3)],
  /* Archer */
  fan: ["#3f7f3c", at(19, 34, -33, 0.86, arrow()) + at(45, 34, 33, 0.86, arrow()) + at(32, 32, 0, 1, arrow(GOLD, GOLD2))],
  pierce: ["#2f6f95", fit(0.86, at(32, 34, 58, 1.18, arrow()) + o("M32 17C46 13 54 23 52 35 50 47 40 53 30 51 18 49 11 40 13 29 15 19 24 15 32 17z", RED) + f("M45 18C52 25 52 38 46 45 40 51 32 51 26 48 40 45 47 33 45 18z", RED2) + o("M31 18C27 11 20 13 18 17 23 17 25 20 26 24 30 21 34 22 38 25 38 19 41 17 44 15 39 11 34 13 31 18z", LEAF, 3) + at(47, 25, 58, 1.18, o("M-2.200 -4V9H2.200V-4z", WOOD) + o("M0 -17L10 4 0 -1 -10 4z", STEEL) + f("M0 -13L7 1 0 -3z", STEEL2)) + l("M41 38L46 42M35 31L31 28", "#ffd9c9", 3), 0, 0)],
  rain: ["#54549c", at(15, 25, 180, 0.7, arrow()) + at(49, 25, 180, 0.7, arrow()) + at(32, 33, 180, 0.86, arrow(GOLD, GOLD2)) + l("M7 53C11 57 19 57 23 53M41 53C45 57 53 57 57 53", SAND, 3.4)],
  bolt: ["#3b4a86", at(28, 36, 45, 1, arrow(STEEL, STEEL2, TEAL)) + o("M44 26L30 45H39L34 61 55 38H45L52 26z", GOLD) + l("M10 12L15 20 11 21 17 29M37 6L36 12", "#9fe7ff", 3.2)],
  /* Heavy Swordsman */
  slam: ["#a5522a", fit(0.88, at(43, 21, 208, 1, great) + o("M4 52L12 42 21 47 26 43 34 47 42 42 52 45 60 53 51 60H13z", STONE) + f("M58 53L50 58H14L10 55 34 54z", STONE2) + l("M29 46L32 51 29 56", INK, 2.8) + l("M9 36L5 29M17 31L15 24M50 38L57 33", GOLD, 3.8), 0, 3)],
  leap: ["#8a6a2c", l("M8 48C8 28 16 16 28 12", SAND, 4) + rock(9, 55, 0.6) + rock(22, 58, 0.5, 40) + o("M27 11L42 6 47 21 56 27C62 31 61 37 55 40L46 44 37 40 31 28z", WOOD) + o("M32 38L45 48 58 37 60 44 46 55 30 44z", STONE) + o("M25 9L42 4 45 12 28 18z", GOLD) + f("M55 28C59 31 58 35 54 37L48 40 46 30z", WOOD2) + l("M38 24L46 21", INK, 2.6)],
  ward: ["#6b6258", o("M32 5L55 13V31C55 45 44 54 32 60 20 54 9 45 9 31V13z", STONE) + f("M32 7L53 14.500V31C53 43 43 52 32 57.500z", STONE2) + l("M10 25L24 28 32 20 44 25 54 21M24 28L22 41 31 46 42 40 44 25M22 41L15 45M31 46V58M42 40L51 42", INK, 2.8) + l("M15 17L26 13", WHITE, 3)],
  crack: ["#7e3328", o("M4 43L18 33H47L60 43 50 58H13z", STONE) + f("M58 43L49 56H14L10 50 40 48z", STONE2) + o("M29 57L25 47 33 42 27 35 32 32 41 35 38 42 45 47 38 57z", FIRE) + f("M33 56L32 48 38 44 33 37 36 36 38 37 35 42 42 47 36 56z", GOLD) + o("M31 4C34 11 44 15 42 24 41 30 36 32 32 32 26 32 21 28 22 21 23 17 26 16 26 12 28 13 29 15 30 17 32 13 31 8 31 4z", FIRE) + f("M33 17C36 21 38 23 37 26 36 29 34 30 32 30 28 30 26 28 27 25 29 25 33 22 33 17z", GOLD)],
  /* Support */
  aid: ["#3f8a5a", o("M37 37C46 35 52 41 60 38V52C52 55 45 49 35 52z", WHITE) + f("M42 45C48 45 53 49 59 46V50C52 53 46 48 38 49z", "#dccfb4") + o("M9 19V44C9 57 47 57 47 44V19z", WHITE) + f("M36 24V52C43 50 45 47 45 44V21z", "#dccfb4") + `<ellipse cx="28" cy="19" rx="19" ry="11" fill="${WHITE}" stroke="${INK}" stroke-width="3.4"/><ellipse cx="28" cy="19" rx="11" ry="6" fill="none" stroke="${INK}" stroke-width="2.4"/><ellipse cx="28" cy="19" rx="4" ry="2" fill="${INK}"/>` + l("M10 33C16 41 38 42 46 35", LEAF2, 4.500)],
  charge: ["#b5502f", l("M4 20H16M3 32H12M4 44H16", "#ffe3b0", 4) + at(35, 32, 90, 1, o("M-2.500 -8V30H2.500V-8z", WOOD)) + o("M22 13C38 11 44 22 44 32 44 42 38 53 22 51 27 40 27 24 22 13z", TEAL) + f("M41 24C44 36 38 48 28 49 34 40 36 32 35 20z", TEAL2) + at(47, 32, 90, 1, o("M0 -14L9 4 0 9 -9 4z", STEEL) + f("M0 -10L6 3 0 6z", STEEL2))],
  banner: ["#2f6f95", o("M13 8H18V60H13z", WOOD) + c(15.500, 7, 4, GOLD) + o("M18 12C29 6 39 18 57 11L50 25 57 39C39 46 29 34 18 40z", FIRE) + f("M18 32C30 27 39 37 53 32L55 37C39 43 29 32 18 38z", "#d9621c") + l("M18 20C29 15 39 26 52 20", GOLD, 4)],
  herd: ["#a8772c", o("M7 57V31C7 25 13 25 16 21 20 12 28 12 31 21 33 25 38 27 41 22L43 11C43 6 49 4 53 7L60 11C61 15 57 17 53 16L51 31C50 37 46 40 43 41V57H36V43H18V57z", SAND) + f("M51 18L49 30C48 35 45 38 41 39V55H38V41H16V55H13V38C28 39 45 38 47 18z", SAND2) + o("M14 25H34L36 35H11z", RED) + l("M14 31H34", GOLD, 3)],
  /* Assassin */
  step: ["#4c3f74", l("M4 18H17M3 29H13M5 40H15", "#cbbcf0", 4) + `<g opacity=".45">${at(-9, 0, 0, 1, f("M23 8H42V30L55 38C60 41 60 47 59 53H23z", "#1d1530"))}</g>` + o("M23 8H42V30L55 38C60 41 60 47 59 53H23z", "#7a5bb0") + f("M36 10H40V32L54 40C57 42 57 45 57 47H40C36 40 36 24 36 10z", "#5c4190") + o("M23 48H60V56H23z", WOOD2) + o("M20 7H45V17H20z", SAND)],
  knives: ["#8b2f3a", [0, 60, 120, 180, 240, 300].map(a => at(32, 32, a, 1, at(0, -18.500, 0, 1, o("M0 -11.500L4.800 -3V5H-4.800V-3z", STEEL, 2.8) + f("M0 -8.500L3.400 -2.500V4H0z", STEEL2) + o("M-2.200 5H2.200V11H-2.200z", RED, 2.6)))).join("") + c(32, 32, 5, GOLD, 3)],
  smoke: ["#5a5568", o("M9 34C1 29 5 18 14 19 14 8 28 4 34 12 41 3 56 7 54 19 63 21 62 35 53 36 48 42 14 42 9 34z", "#ece6f2") + f("M54 20C61 23 60 33 52 34 44 39 20 39 14 36 34 36 50 32 54 20z", "#bfb4cc") + l("M20 22C23 17 30 18 31 23M41 17C46 16 49 19 48 23", "#a99db8", 3) + o("M25 33H39V38C52 41 51 60 38 60H26C13 60 12 41 25 38z", RED2) + f("M37 39C48 43 46 57 37 58H32C40 53 42 46 37 39z", "#8a2026") + o("M22 30H42V37H22z", GOLD, 3) + l("M19 48C20 45 21 44 24 43", "#ff9d8a", 3)],
  tenfold: ["#7e2233", l("M9 14L21 26M7 28L17 38M43 38L55 50M36 45L48 57M27 7L33 13M52 26L57 31", GOLD, 4) + at(25, 39, 45, 1, dagger(TEAL2))],
  /* talents */
  edge: ["#3f7f3c", c(29, 35, 23, WHITE) + c(29, 35, 15.500, RED, 0) + c(29, 35, 8.500, WHITE, 0) + c(29, 35, 3.600, RED, 0) + at(43, 21, 225, 0.72, arrow(STEEL, STEEL2, GOLD))],
  guard: ["#6b6258", o("M17 8L25 12C28 16 36 16 39 12L47 8 58 17 52 28V46C46 56 40 58 32 59 24 58 18 56 12 46V28L6 17z", STEEL) + f("M46 11L55 17.500 50 27V45C45 53 40 56 33 57 42 46 45 30 46 11z", STEEL2) + l("M14 40C24 46 40 46 50 40", GOLD, 4.500) + l("M20 24C24 31 40 31 44 24", INK, 2.8)],
  haste: ["#b5502f", l("M3 19H16M2 31H12M4 43H15", "#ffe3b0", 4) + o("M22 36V22C22 17 29 17 29 22V13C29 8 36 8 36 13V11C36 6 43 6 43 11V15C43 11 50 11 50 16V28L54 24C58 21 62 25 59 29L49 43H25z", WOOD) + f("M47 16V32L55 26C57 25 58 27 57 28L48 41H36C44 36 47 28 47 16z", WOOD2) + l("M29 22V30M36 13V29M43 15V29", INK, 2.6) + o("M22 42H51V56H22z", GOLD) + f("M41 44H49V54H38z", GOLD2)],
  vigor: ["#2d8a86", b("M6 26H38C50 26 50 10 39 10 32 10 30 16 33 19", WHITE, 5) + b("M10 37H48C61 37 60 54 48 54 41 54 40 47 44 45", "#bdeef0", 5) + b("M4 48H26C34 48 34 58 27 58", WHITE, 4.500)],
  breath: ["#54549c", o("M29 9L56 47H5z", FIRE) + f("M29 9L56 47H40z", "#d9621c") + o("M29 22L39 47H20z", INK, 2) + l("M29 9V3", INK, 3.4) + c(51, 12, 6, GOLD, 0) + c(54, 10, 5.500, "#54549c", 0) + o("M46 38C48 43 55 46 53 53 52 58 40 58 39 53 38 49 42 48 42 45 44 46 45 47 45 48 47 45 46 41 46 38z", GOLD, 3) + b("M36 59L57 59", WOOD, 2.500)],
  fortune: ["#8a5a24", o("M9 33C11 27 15 24 20 27 22 20 29 19 32 24 35 18 43 19 44 26 50 23 55 28 56 34z", GOLD) + f("M35 26C42 22 45 27 45 32H56V34H28z", GOLD2) + c(32, 25, 3, WHITE, 0) + o("M7 13C8 6 14 4 19 4H45C50 4 56 6 57 13L54 21H10z", WOOD) + f("M44 6C50 6 54 9 55 13L53 19H40z", WOOD2) + o("M6 33H58V58H6z", WOOD) + f("M43 35H56V56H36z", WOOD2) + l("M15 34V57M49 34V57", GOLD, 5) + o("M26 32H38V44H26z", STEEL, 3) + l("M32 36V39", INK, 3)],
  /* menu */
  bag: ["", b("M22 19C20 4 44 4 42 19", WOOD2, 4) + o("M14 20H50C58 32 59 47 55 57H9C5 47 6 32 14 20z", WOOD) + f("M43 22H49C56 33 57 46 53.500 55H38C46 46 47 33 43 22z", WOOD2) + o("M11 17H53L55 33C46 42 18 42 9 33z", "#d98a45") + o("M26 34H38V47H26z", GOLD, 3) + l("M32 39V42", INK, 3)],
  skills: ["", o("M32 4L40 22 60 24 45 37 50 57 32 46 14 57 19 37 4 24 24 22z", GOLD) + f("M32 8L38.500 24 55 26 43 36.500 47 53 32 43.500z", GOLD2) + l("M29 17L26 24.500 17 26", WHITE, 3)],
  units: ["", at(43, 30, 0, 0.84, o("M-17 32C-17 10 17 10 17 32z", LEAF, 4) + c(0, -4, 12, "#e9b27c", 4) + o("M-14 -5C-13 -24 13 -24 14 -5L5 -8 -6 -7z", WOOD2, 4)) + at(23, 32, 0, 1, o("M-18 27C-18 7 18 7 18 27z", TEAL) + f("M6 13C14 16 16 21 16 25.500H8C9 21 8 17 6 13z", TEAL2) + c(0, -4, 12.500, "#f3c391") + o("M-15 -2C-16 -24 16 -24 15 -2L0 -7z", STEEL))],
  party: ["", at(14, 28, 0, 0.72, o("M-17 34C-17 10 17 10 17 34z", LEAF, 4.600) + c(0, -4, 12, "#e9b27c", 4.600) + o("M-14 -5C-13 -24 13 -24 14 -5L5 -8 -6 -7z", WOOD2, 4.600)) + at(50, 28, 0, 0.72, o("M-17 34C-17 10 17 10 17 34z", FIRE, 4.600) + c(0, -4, 12, "#c98a58", 4.600) + o("M-14 -5C-13 -24 13 -24 14 -5L5 -8 -6 -7z", INK, 4.600)) + at(32, 34, 0, 0.94, o("M-19 27C-19 7 19 7 19 27z", TEAL) + f("M6 13C14 16 17 21 17 25.500H8C9 21 8 17 6 13z", TEAL2) + c(0, -4, 12.500, "#f3c391") + o("M-15 -2C-16 -24 16 -24 15 -2L0 -7z", STEEL))],
};
/** The colour of the round button, as a style. */
export const tint = (id: string) => (PICTURES[id]?.[0] ? `style="background:${PICTURES[id]![0]}"` : "");
export const emblem = (id: string) => `<svg class="emblem" viewBox="0 0 64 64" aria-hidden="true">${PICTURES[id]![1]}</svg>`;
