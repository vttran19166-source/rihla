/** A text on the screen: its middle and its size. */
export interface Box { x: number; y: number; w: number; h: number }
const meets = (a: Box, b: Box) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;
/** How many texts there are at most, before the small ones are left out. */
export const CROWD = 3;

/**
 * Finds a place where a text covers no other one, as close as possible to where it wants to be. ceiling: nothing goes above this line, because names and questions stand there.
 * minor: a text that nobody misses. It is left out (null) when there is no place close by or enough to read already; any other text is always shown.
 */
export function placeFor(want: Box, taken: readonly Box[], ceiling: number, minor = false): Box | null {
  if (minor && taken.length >= CROWD) return null;
  const top = ceiling + want.h / 2, start = { ...want, y: Math.max(want.y, top) }, free = (b: Box) => b.y >= top && !taken.some(t => meets(b, t)); if (free(start)) return start;
  // right above, below or beside each of the others: the closest place of these is the closest of all
  const near: Box[] = []; for (const t of taken) { const up = (t.h + want.h) / 2 + 1, side = (t.w + want.w) / 2 + 1; near.push({ ...start, y: t.y - up }, { ...start, y: t.y + up }, { ...start, x: t.x - side }, { ...start, x: t.x + side }); }
  const far = (b: Box) => Math.hypot(b.x - want.x, b.y - want.y), best = near.filter(free).sort((a, b) => far(a) - far(b))[0];
  if (best && (!minor || far(best) < want.h * 2.5)) return best; if (minor) return null;
  return { ...start, y: Math.max(top, ...taken.map(t => t.y + (t.h + want.h) / 2 + 1)) };
}
