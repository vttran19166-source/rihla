/** The colours and strokes of all flat pictures drawn in code: src/ui/icons.ts for buttons, signs.ts for words. */
export const INK = "#17100c", WHITE = "#fffaf0", STEEL = "#dfe9ee", STEEL2 = "#9db3c1", GOLD = "#ffd04a", GOLD2 = "#e2952a", WOOD = "#c67c3e", WOOD2 = "#96562a", RED = "#e8503c", RED2 = "#b8322a", STONE = "#cfc4ae", STONE2 = "#a09280", SAND = "#f7d592", SAND2 = "#dda553", LEAF = "#86c95a", LEAF2 = "#559a3a", TEAL = "#43c1b6", TEAL2 = "#238b8c", FIRE = "#ff8b34";
/** A shape with the outline, a shape without it, a line. */
export const o = (d: string, fill: string, w = 3.4) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
export const f = (d: string, fill: string) => `<path d="${d}" fill="${fill}" stroke="none"/>`;
export const l = (d: string, color: string, w = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
/** A line with the outline around it, for ropes, straps and streaks. */
export const b = (d: string, color: string, w = 4) => l(d, INK, w + 5) + l(d, color, w);
export const c = (x: number, y: number, r: number, fill: string, w = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${w ? INK : "none"}" stroke-width="${w}"/>`;
/** Moves, turns and sizes a part. */
export const at = (x: number, y: number, turn: number, size: number, s: string) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${s}</g>`;
