/** The world is flat and square; the screen looks at it from a corner. */
export const TX = 52, TY = 26;
export const sx = (x: number, y: number) => (x - y) * TX;
export const sy = (x: number, y: number) => (x + y) * TY;
/** From a place on the screen back to the world. */
export const toWorld = (px: number, py: number) => ({ x: (px / TX + py / TY) / 2, y: (py / TY - px / TX) / 2 });
/** "Up" on the screen is a diagonal in the world. */
export function screenToWorldDir(x: number, y: number) { const wx = x + y, wy = y - x, n = Math.hypot(wx, wy), size = Math.min(1, Math.hypot(x, y)); return n < 0.001 ? { x: 0, y: 0 } : { x: (wx / n) * size, y: (wy / n) * size }; }
