/** Pictures for the abilities, the talents, the buttons of a fight and the menu: one clear thing each, big and bright on a dark slot, flat colours in two shades (docs/ART_GUIDE.md).
 *  Each fills a box of 64 by 64 and has to be clear at 34 px: no speed lines, no sparks, no small parts. No eyes, no horns, and guards of blades slope down. */
const INK = "#17100c", WHITE = "#fffaf0", STEEL = "#dfe9ee", STEEL2 = "#9db3c1", GOLD = "#ffd04a", GOLD2 = "#e2952a", WOOD = "#c67c3e", WOOD2 = "#96562a", RED = "#e8503c", RED2 = "#b8322a", STONE = "#cfc4ae", STONE2 = "#a09280", SAND = "#f7d592", SAND2 = "#dda553", LEAF = "#86c95a", LEAF2 = "#559a3a", TEAL = "#43c1b6", TEAL2 = "#238b8c", FIRE = "#ff8b34";
/** A shape with the outline, a shape without it, a line. */
const o = (d: string, fill: string, w = 3.4) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const f = (d: string, fill: string) => `<path d="${d}" fill="${fill}" stroke="none"/>`;
const l = (d: string, color: string, w = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
/** A line with the outline around it, for ropes, straps and streaks. */
const b = (d: string, color: string, w = 4) => l(d, INK, w + 5) + l(d, color, w);
const c = (x: number, y: number, r: number, fill: string, w = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${w ? INK : "none"}" stroke-width="${w}"/>`;
/** Moves, turns and sizes a part. */
const at = (x: number, y: number, turn: number, size: number, s: string) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${s}</g>`;

/* parts that point up, around their middle */
const arrow = (head = STEEL, shade = STEEL2, feather = RED) => o("M-3.600 -10V20H3.600V-10z", WOOD) + o("M0 9L-8 16V28L0 21 8 28V16z", feather) + o("M0 -29L10 -8 0 -13 -10 -8z", head) + f("M0 -25L7 -11 0 -15z", shade);
const dagger = (grip = RED2) => o("M-3 9H3V23H-3z", grip) + c(0, 25, 3.4, GOLD) + o("M0 -30L6.5 -19V7H-6.500V-19z", STEEL) + f("M0 -26L4.800 -18.500V5H0z", STEEL2) + o("M0 3L11 11 8 15 0 10 -8 15 -11 11z", GOLD);
const saber = o("M-4 8L-9 23 -3 25 3 10z", WOOD) + o("M-6 8C-10 -10 -2 -26 16 -33 14 -18 11 -4 5 9z", STEEL) + f("M12 -28C10 -15 8 -4 3 7L0 7C3 -8 5 -18 12 -28z", STEEL2) + o("M-11 5L-1 4 9 11 7 15 -2 10 -10 11z", GOLD);
/** What a cut leaves in the air: pointed at both ends. */
const slash = f("M-5 29C-12 8 -8 -14 7 -30 4 -10 4 8 -5 29z", WHITE) + f("M-5 29C-6 8 -2 -12 7 -30 4 -10 4 8 -5 29z", GOLD);
const great = o("M-3.500 10H3.500V27H-3.500z", WOOD) + o("M0 -34L9 -24V8H-9V-24z", STEEL) + f("M0 -30L7 -23V6H0z", STEEL2) + o("M0 4L14 11 11 16 0 11 -11 16 -14 11z", GOLD);

/** A round bottle with a cork. */
const flask = (fill: string, shade: string, extra: string) => o("M25 6H39V24C50 28 55 36 55 43 55 53 48 59 40 59H24C16 59 9 53 9 43 9 36 14 28 25 24z", "#eaf6f7") + f("M13 39H51C54 48 48 56 40 56H24C16 56 10 48 13 39z", fill) + f("M43 39H51C54 48 48 56 40 56H33C41 52 45 46 43 39z", shade) + l("M12.500 38.500H51.500", INK, 2.6) + l("M18 33C20 30 23 28 27 27", WHITE, 3) + o("M22 4H42V12H22z", WOOD) + extra;

/** The picture of each: twenty abilities, six talents, the other buttons of a fight, twenty gadgets, three kinds of arrow and four buttons of the menu. */
export const PICTURES: Record<string, string> = {
  /* Swordsman */
  crescent: f("M8 9C40 -3 72 26 51 61 47 38 32 20 8 9z", GOLD) + f("M8 9C40 -3 72 26 51 61 58 34 40 13 8 9z", WHITE),
  dash: f("M6 52L30 26 37 38z", GOLD2) + at(26, 38, 48, 1.04, saber),
  whirl: o("M5 14C5 3 59 3 59 14 59 21 53 24 48 25 54 29 51 36 44 38 48 42 44 48 38 49 40 54 36 60 27 62 30 56 28 52 23 49 16 47 16 41 20 38 12 36 10 29 16 25 9 23 5 19 5 14z", SAND) + f("M57 14C57 20 52 23 45 24 52 29 49 34 41 36.500 46 42 42 46 35 48 38 53 35 57 30 60 33 54 32 50 30 46 38 43 37 40 34 36 44 32 43 28 38 24 50 20 54 18 57 14z", SAND2) + `<ellipse cx="32" cy="13.500" rx="17" ry="4" fill="${WOOD2}"/>`,
  hundred: at(16, 32, 24, 0.86, slash) + at(33, 32, 24, 1, slash) + at(50, 32, 24, 0.86, slash),
  /* Archer */
  fan: at(18, 34, -35, 0.86, arrow()) + at(46, 34, 35, 0.86, arrow()) + at(32, 32, 0, 1, arrow(GOLD, GOLD2)),
  pierce: at(32, 34, 58, 1.08, arrow()) + o("M32 19C44 15 51 24 49 34 47 44 39 49 30 48 20 46 14 39 15 30 17 21 25 17 32 19z", RED) + f("M43 20C49 26 49 37 44 42 39 47 32 47 27 45 39 42 45 32 43 20z", RED2) + o("M31 19C27 13 21 15 19 19 24 19 26 22 27 25 30 22 34 23 37 26 37 21 40 19 42 17 38 13 34 14 31 19z", LEAF, 3) + at(46, 25, 58, 1.08, o("M-2.200 -4V9H2.200V-4z", WOOD) + o("M0 -17L10 4 0 -1 -10 4z", STEEL) + f("M0 -13L7 1 0 -3z", STEEL2)),
  rain: at(13, 28, 180, 0.86, arrow()) + at(51, 28, 180, 0.86, arrow()) + at(32, 34, 180, 1, arrow(GOLD, GOLD2)),
  bolt: f("M38 2L10 37H28L22 62 54 25H36L44 2z", GOLD) + f("M44 2L36 25H54L22 62 28 37 45 30H28L38 2z", GOLD2),
  /* Heavy Swordsman */
  slam: at(40, 26, 205, 0.94, great) + o("M4 54L12 43 21 48 27 44 34 48 43 42 53 46 60 55 52 61H13z", STONE) + f("M58 54L51 59H14L9 56 34 55z", STONE2),
  leap: o("M15 5H38V25L52 33C59 37 59 43 57 48H15z", WOOD) + f("M31 7H36V27L51 35C56 38 56 42 55 46H36C31 36 31 20 31 7z", WOOD2) + o("M12 4H41V15H12z", GOLD) + o("M11 46H60V60H11z", STONE) + f("M58 53V58H13V54z", STONE2),
  ward: o("M32 5L55 13V31C55 45 44 54 32 60 20 54 9 45 9 31V13z", STONE) + f("M32 7L53 14.500V31C53 43 43 52 32 57.500z", STONE2) + l("M10 28L25 25 32 34 54 26M32 34L28 46 34 57", INK, 3),
  crack: o("M4 45L17 35H47L60 45 51 60H13z", STONE) + f("M58 45L50 58H14L10 52 40 50z", STONE2) + o("M31 3C35 13 50 19 47 34 45 45 37 49 31 49 23 49 16 43 17 33 18 26 23 24 23 17 27 19 28 23 28 26 33 19 32 11 31 3z", FIRE) + f("M33 25C38 30 41 34 39 40 38 45 34 47 31 47 26 46 23 43 24 39 25 35 32 33 33 25z", GOLD),
  /* Support */
  aid: o("M37 37C46 35 52 41 60 38V52C52 55 45 49 35 52z", WHITE) + f("M42 45C48 45 53 49 59 46V50C52 53 46 48 38 49z", "#dccfb4") + o("M9 19V44C9 57 47 57 47 44V19z", WHITE) + f("M36 24V52C43 50 45 47 45 44V21z", "#dccfb4") + `<ellipse cx="28" cy="19" rx="19" ry="11" fill="${WHITE}" stroke="${INK}" stroke-width="3.4"/><ellipse cx="28" cy="19" rx="11" ry="6" fill="none" stroke="${INK}" stroke-width="2.4"/><ellipse cx="28" cy="19" rx="4" ry="2" fill="${INK}"/>` + l("M10 33C16 41 38 42 46 35", LEAF2, 4.500),
  charge: at(33, 32, 90, 1.02, o("M-4 -8V32H4V-8z", WOOD)) + o("M20 9C38 7 46 20 46 32 46 44 38 57 20 55 26 42 26 22 20 9z", TEAL) + f("M41 20C47 36 40 52 26 53 34 42 36 32 34 15z", TEAL2) + at(49, 32, 90, 1, o("M0 -14L10 5 0 10 -10 5z", STEEL) + f("M0 -10L7 4 0 7z", STEEL2)),
  banner: o("M10.500 8H18V61H10.500z", WOOD) + c(14.200, 6, 5, GOLD) + o("M18 12C29 6 39 18 57 11L50 25 57 39C39 46 29 34 18 40z", FIRE) + f("M18 32C30 27 39 37 53 32L55 37C39 43 29 32 18 38z", "#d9621c") + l("M18 20C29 15 39 26 52 20", GOLD, 4),
  herd: o("M7 57V31C7 25 13 25 16 21 20 12 28 12 31 21 33 25 38 27 41 22L43 11C43 6 49 4 53 7L60 11C61 15 57 17 53 16L51 31C50 37 46 40 43 41V57H36V43H18V57z", SAND) + f("M51 18L49 30C48 35 45 38 41 39V55H38V41H16V55H13V38C28 39 45 38 47 18z", SAND2) + o("M14 25H34L36 35H11z", RED) + l("M14 31H34", GOLD, 3),
  /* Assassin */
  step: o("M15 5H39V28L54 36C60 40 60 46 59 52H15z", "#a282e0") + f("M32 7H37V30L52 38C57 41 57 45 57 48H36C32 38 31 20 32 7z", "#7a5bbd") + o("M12 4H42V15H12z", SAND) + o("M14 49H60V59H14z", "#5c4190"),
  knives: [0, 60, 120, 180, 240, 300].map(a => at(32, 32, a, 1, at(0, -18.500, 0, 1, o("M0 -11.500L4.800 -3V5H-4.800V-3z", STEEL, 2.8) + f("M0 -8.500L3.400 -2.500V4H0z", STEEL2) + o("M-3 5H3V11H-3z", RED, 2.4)))).join("") + c(32, 32, 5, GOLD, 3),
  smoke: o("M9 34C1 29 5 18 14 19 14 8 28 4 34 12 41 3 56 7 54 19 63 21 62 35 53 36 48 42 14 42 9 34z", "#ece6f2") + f("M54 20C61 23 60 33 52 34 44 39 20 39 14 36 34 36 50 32 54 20z", "#bfb4cc") + l("M20 22C23 17 30 18 31 23M41 17C46 16 49 19 48 23", "#a99db8", 3) + o("M25 33H39V38C52 41 51 60 38 60H26C13 60 12 41 25 38z", RED2) + f("M37 39C48 43 46 57 37 58H32C40 53 42 46 37 39z", "#8a2026") + o("M22 30H42V37H22z", GOLD, 3) + l("M19 48C20 45 21 44 24 43", "#ff9d8a", 3),
  tenfold: `<circle cx="32" cy="32" r="22" fill="none" stroke="${RED}" stroke-width="7"/>` + at(33, 31, 45, 1.1, dagger(TEAL2)),
  /* talents */
  edge: c(29, 35, 23, WHITE) + c(29, 35, 15.500, RED, 0) + c(29, 35, 8.500, WHITE, 0) + c(29, 35, 3.600, RED, 0) + at(43, 21, 225, 0.72, arrow(STEEL, STEEL2, GOLD)),
  guard: o("M17 8L25 12C28 16 36 16 39 12L47 8 58 17 52 28V46C46 56 40 58 32 59 24 58 18 56 12 46V28L6 17z", STEEL) + f("M46 11L55 17.500 50 27V45C45 53 40 56 33 57 42 46 45 30 46 11z", STEEL2) + l("M14 40C24 46 40 46 50 40", GOLD, 4.500) + l("M20 24C24 31 40 31 44 24", INK, 2.8),
  haste: o("M12 38V20C12 14 20 14 20 20V11C20 5 28 5 28 11V8C28 2 36 2 36 8V13C36 8 44 8 44 14V27L49 22C54 17 60 22 56 27L43 45H16z", WOOD) + f("M41 14V32L50 24C53 21 56 23 54 26L42 43H29C37 38 41 28 41 14z", WOOD2) + l("M20 20V30M28 11V29M36 13V29", INK, 2.6) + o("M13 44H46V60H13z", GOLD) + f("M36 46H44V58H33z", GOLD2),
  vigor: l("M7 26H38C51 26 51 8 38 8 30 8 28 15 31 19", WHITE, 7) + l("M7 41H46C60 41 59 58 47 58 40 58 38 51 42 47", "#8fdfe4", 7),
  breath: o("M32 8L60 56H4z", FIRE) + f("M32 8L60 54H46z", "#d9621c") + o("M32 27L46 56H18z", INK, 2) + l("M32 8L28 2M32 8L36 2", WOOD, 4),
  fortune: o("M9 33C11 27 15 24 20 27 22 20 29 19 32 24 35 18 43 19 44 26 50 23 55 28 56 34z", GOLD) + f("M35 26C42 22 45 27 45 32H56V34H28z", GOLD2) + c(32, 25, 3, WHITE, 0) + o("M7 13C8 6 14 4 19 4H45C50 4 56 6 57 13L54 21H10z", WOOD) + f("M44 6C50 6 54 9 55 13L53 19H40z", WOOD2) + o("M6 33H58V58H6z", WOOD) + f("M43 35H56V56H36z", WOOD2) + l("M15 34V57M49 34V57", GOLD, 5) + o("M26 32H38V44H26z", STEEL, 3) + l("M32 36V39", INK, 3),
  /* the other buttons of a fight */
  dodge: f("M8 10H22L38 32 22 54H8L23 32z", "#5cc4f2") + f("M30 10H44L60 32 44 54H30L45 32z", "#a9e4ff"),
  potion: flask(RED, RED2, c(27, 48, 2.6, "#ffb3a4", 0) + c(36, 45, 1.8, "#ffb3a4", 0)),
  vim: flask(TEAL, TEAL2, o("M35 30L23 45H31L28 56 42 41H34L38 30z", GOLD, 2.6)),
  dates: l("M32 5C31 13 30 17 32 24", INK, 8) + l("M32 5C31 13 30 17 32 24", LEAF, 3.6) + at(17, 37, 22, 1, o("M0 -17C9 -17 11 -6 10 3 9 12 5 17 0 17 -5 17 -9 12 -10 3 -11 -6 -9 -17 0 -17z", "#9c5427") + l("M-4 -8C-6 -2 -5 4 -3 8", "#e3a063", 3)) + at(47, 37, -22, 1, o("M0 -17C9 -17 11 -6 10 3 9 12 5 17 0 17 -5 17 -9 12 -10 3 -11 -6 -9 -17 0 -17z", "#7d3f1c") + l("M-4 -8C-6 -2 -5 4 -3 8", "#c98246", 3)) + at(32, 42, 0, 1, o("M0 -18C9 -18 11 -6 10 3 9 13 5 18 0 18 -5 18 -9 13 -10 3 -11 -6 -9 -18 0 -18z", "#b5652f") + l("M-4 -9C-6 -3 -5 4 -3 9", "#f2bd80", 3)),
  soup: b("M22 19C17 14 26 11 21 5M34 19C29 14 38 11 33 5M46 19C41 14 50 11 45 5", WHITE, 2.6) + o("M5 31H59C59 46 51 57 41 59H23C13 57 5 46 5 31z", TEAL) + f("M50 33H57C56 46 49 55 41 57H33C44 52 49 44 50 33z", TEAL2) + `<ellipse cx="32" cy="31" rx="27" ry="7.500" fill="#ffb13d" stroke="${INK}" stroke-width="3.4"/>` + c(23, 30, 2, "#d9621c", 0) + c(33, 32.500, 2, "#d9621c", 0) + c(42, 30, 2, "#d9621c", 0),
  /* gadgets */
  pepper: at(32, 0, 0, 1, o("M-15 20H15L18 27C27 36 26 52 14 60H-14C-26 52 -27 36 -18 27z", RED) + f("M9 28H16C25 37 24 51 13 58H2C14 52 17 40 9 28z", RED2) + o("M-19 12H19V24H-19z", SAND)) + at(32, 42, 0, 1, f("M-2 -9C6 -8 9 -1 4 5 1 9 -4 11 -8 10 -3 6 -3 0 -7 -5z", GOLD) + l("M-3 -8C-3 -11 -1 -12 1 -12", LEAF, 3)),
  net: b("M32 6C14 14 8 36 6 56M32 6C50 14 56 36 58 56M32 6C27 22 24 40 24 58M32 6C37 22 40 40 40 58M17 19C26 25 38 25 47 19M10 36C24 43 40 43 54 36M6 55C22 60 42 60 58 55", "#7ccbe6", 3) + c(32, 7, 5, GOLD),
  rope: `<circle cx="28" cy="38" r="17" fill="none" stroke="${INK}" stroke-width="15"/><circle cx="28" cy="38" r="17" fill="none" stroke="${SAND2}" stroke-width="9"/>` + l("M14 30L20 33M27 18V25M42 28L36 32M46 41H39M37 54L33 48M21 55L23 49M11 43L17 41", WOOD2, 3) + b("M40 26L50 14", SAND2, 6) + o("M42 5C52 1 63 8 61 19 60 23 56 24 54 21 56 14 51 10 45 12z", STEEL),
  skin: o("M40 6L52 12 47 21 37 16z", WOOD2) + o("M34 14L49 21C57 33 57 47 45 55 32 63 13 58 9 44 5 29 21 26 34 14z", "#5fc9ef") + f("M46 21C54 33 54 46 43 53 34 58 22 57 15 51 31 53 44 42 41 19z", "#3595c4") + l("M17 41C17 36 21 34 25 32", WHITE, 4),
  shield: c(32, 32, 26, WOOD) + f("M32 7.700A24.300 24.300 0 0 1 32 56.300C46 46 46 18 32 7.700z", WOOD2) + `<circle cx="32" cy="32" r="21" fill="none" stroke="${STEEL}" stroke-width="6"/>` + c(32, 32, 9, STEEL) + f("M32 24.800A7.200 7.200 0 0 1 32 39.200C36 35 36 29 32 24.800z", STEEL2),
  barrel: o("M15 5H49C59 21 59 43 49 59H15C5 43 5 21 15 5z", WOOD) + f("M39 7H48C57 22 57 42 48 57H39C46 42 46 22 39 7z", WOOD2) + l("M9 20H55M9 44H55", INK, 9) + l("M10 20H54M10 44H54", STEEL2, 4.500),
  wind: o("M28 36H36V61H28z", WOOD) + o("M32 44L5 25C13 -1 51 -1 59 25z", LEAF) + f("M32 42L45 7C51 11 55 17 57 24z", LEAF2) + l("M32 42L18 10M32 42V6M32 42L46 10", INK, 2.6) + c(32, 43, 4.500, GOLD),
  whetstone: o("M5 44L15 35H59L50 44V57H5z", STONE) + f("M50 44L57 37V48L50 55H28L50 50z", STONE2) + at(35, 24, 68, 0.98, dagger(RED2)),
  sand: o("M22 17C8 27 3 46 10 58 22 62 42 62 54 58 61 46 56 27 42 17z", SAND) + f("M41 18C54 28 59 45 53 56.500 47 59 40 60 33 60 49 50 50 32 41 18z", SAND2) + o("M19 5C27 9 37 9 45 5L42 17H22z", SAND) + b("M20 18H44", RED, 4),
  firework: at(32, 32, 40, 1, o("M-3 14H3V34H-3z", WOOD) + o("M-9 -12H9V18H-9z", RED) + f("M3 -10H7V16H3z", RED2) + f("M-9 -2H9V6H-9z", GOLD) + o("M0 -33L14 -11H-14z", GOLD)),
  oil: flask(FIRE, "#d9621c", o("M32 32C33 37 40 40 38 47 37 51 34 53 31 53 27 53 24 50 25 46 26 42 31 40 32 32z", GOLD, 2.6)),
  plates: o("M8 7H56V25H8z", STEEL) + f("M42 9H54V23H36z", STEEL2) + o("M12 24H52V42H12z", STEEL) + f("M40 26H50V40H34z", STEEL2) + o("M17 41H47V58H17z", STEEL) + f("M37 43H45V56H31z", STEEL2),
  kettle: l("M12 25C12 -3 52 -3 52 25", INK, 9) + l("M12 25C12 -3 52 -3 52 25", STEEL2, 4) + o("M6 27H58C60 46 52 60 41 60H23C12 60 4 46 6 27z", "#7fae62") + f("M47 29H56C57 45 50 58 40 58H32C43 53 48 42 47 29z", "#55803f") + o("M3 22H61V31H3z", "#a5cf84"),
  coffee: o("M44 30C60 26 62 50 43 50L44 44C52 44 52 35 43 37z", GOLD2) + o("M22 24L4 17C5 26 11 32 21 36z", GOLD2) + o("M23 24H42L40 34C48 42 48 52 45 59H18C15 52 16 42 24 34z", GOLD) + f("M36 25H40L38 34C46 42 46 51 43.500 57H34C40 48 39 41 34 34z", GOLD2) + o("M20 24C22 14 28 12 32 4 36 12 42 14 44 24z", GOLD),
  flag: o("M8 5H15.500V61H8z", WOOD) + o("M15 9H59V41H15z", RED) + f("M46 11H57V39H34z", RED2),
  catapult: l("M18 34L52 9", INK, 11) + l("M18 34L52 9", WOOD, 5.500) + o("M20 50L33 22 46 50z", WOOD2) + o("M4 44H60V53H4z", WOOD) + c(15, 54, 7.500, SAND2) + c(49, 54, 7.500, SAND2) + c(50, 12, 9.500, STONE) + f("M51 5A7.500 7.500 0 0 1 51 19.500C54 15 54 9 51 5z", STONE2),
  boots: o("M3 17C11 11 19 14 22 21L20 38C12 36 5 28 3 17z", WHITE) + o("M20 6H43V27L56 35C61 39 61 45 60 50H20z", "#57b8a6") + f("M36 8H41V29L55 37C58 40 58 44 58 48H41C36 38 36 22 36 8z", "#328574") + o("M19 48H61V58H19z", SAND),
  bush: o("M27 44H37V60H27z", WOOD) + o("M13 50C2 48 1 34 11 31 7 19 20 11 28 16 34 3 53 8 51 22 63 24 64 43 51 49 40 54 24 54 13 50z", LEAF) + f("M51 24C60 27 60 42 50 47 41 51 28 51 19 49 38 48 50 40 51 24z", LEAF2) + c(21, 32, 3.600, RED, 0) + c(36, 24, 3.600, RED, 0) + c(39, 41, 3.600, RED, 0),
  hive: o("M20 5H44V17H20z", GOLD) + o("M12 16H52V30H12z", GOLD) + o("M7 29H57V43H7z", GOLD) + o("M14 42H50V57H14z", GOLD) + f("M36 7H42V15H36zM42 18H50V28H42zM46 31H55V41H46zM40 44H48V55H40z", GOLD2) + c(28, 37, 6.500, INK, 0),
  whistle: o("M4 14H59V29H46C49 46 41 57 27 57 12 57 4 47 4 36z", "#a47fe0") + f("M57 23V27H44C47 44 39 55 27 55 21 55 15 53 11 49 28 51 38 40 36 23z", "#7a55b8") + c(25, 37, 8, INK, 0) + o("M31 14H42V22H31z", INK, 1),
  /* arrows of the Archer */
  arrowplain: at(32, 32, 45, 1.12, arrow()),
  arrowpepper: at(29, 35, 45, 1.12, o("M-3.600 -6V20H3.600V-6z", WOOD) + o("M0 9L-8 16V28L0 21 8 28V16z", RED)) + o("M52 4C52 12 63 17 60 29 58 37 51 41 44 40 35 39 30 32 32 24 34 18 39 17 40 10 44 12 45 15 45 18 50 14 51 10 52 4z", FIRE) + f("M50 20C54 24 56 28 54 32 52 36 48 37 45 36 40 36 37 32 38 28 40 25 47 25 50 20z", GOLD),
  arrowlightning: at(26, 38, 45, 1, o("M-3.600 -10V20H3.600V-10z", WOOD) + o("M0 9L-8 16V28L0 21 8 28V16z", "#5cc4f2")) + o("M50 2L29 28H41L35 47 60 20H47L56 2z", GOLD) + f("M55 3.500L46 21.500H57L38 42 44 27z", GOLD2),
  /* menu */
  bag: b("M22 19C20 4 44 4 42 19", WOOD2, 4) + o("M14 20H50C58 32 59 47 55 57H9C5 47 6 32 14 20z", WOOD) + f("M43 22H49C56 33 57 46 53.500 55H38C46 46 47 33 43 22z", WOOD2) + o("M11 17H53L55 33C46 42 18 42 9 33z", "#d98a45") + o("M26 34H38V47H26z", GOLD, 3) + l("M32 39V42", INK, 3),
  skills: o("M32 4L40 22 60 24 45 37 50 57 32 46 14 57 19 37 4 24 24 22z", GOLD) + f("M32 8L38.500 24 55 26 43 36.500 47 53 32 43.500z", GOLD2) + l("M29 17L26 24.500 17 26", WHITE, 3),
  units: at(43, 30, 0, 0.84, o("M-17 32C-17 10 17 10 17 32z", LEAF, 4) + c(0, -4, 12, "#e9b27c", 4) + o("M-14 -5C-13 -24 13 -24 14 -5L5 -8 -6 -7z", WOOD2, 4)) + at(23, 32, 0, 1, o("M-18 27C-18 7 18 7 18 27z", TEAL) + f("M6 13C14 16 16 21 16 25.500H8C9 21 8 17 6 13z", TEAL2) + c(0, -4, 12.500, "#f3c391") + o("M-15 -2C-16 -24 16 -24 15 -2L0 -7z", STEEL)),
  party: at(14, 28, 0, 0.72, o("M-17 34C-17 10 17 10 17 34z", LEAF, 4.600) + c(0, -4, 12, "#e9b27c", 4.600) + o("M-14 -5C-13 -24 13 -24 14 -5L5 -8 -6 -7z", WOOD2, 4.600)) + at(50, 28, 0, 0.72, o("M-17 34C-17 10 17 10 17 34z", FIRE, 4.600) + c(0, -4, 12, "#d59a68", 4.600) + o("M-14 -5C-13 -24 13 -24 14 -5L5 -8 -6 -7z", WOOD2, 4.600)) + at(32, 34, 0, 0.94, o("M-19 27C-19 7 19 7 19 27z", TEAL) + f("M6 13C14 16 17 21 17 25.500H8C9 21 8 17 6 13z", TEAL2) + c(0, -4, 12.500, "#f3c391") + o("M-15 -2C-16 -24 16 -24 15 -2L0 -7z", STEEL)),
};
export const emblem = (id: string) => `<svg class="emblem" viewBox="0 0 64 64" aria-hidden="true">${PICTURES[id]}</svg>`;
/** The picture of what is taken along: two of the supplies have the same name as a talent. */
export const SUPPLY_ART = { health: "potion", stamina: "vim", power: "dates", guard: "soup" } as const;
